<?php
/**
 * Office management: staff credentials with expiry reminders, and the staff directory.
 *
 * @package chcs-portal
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Credential kinds a home care agency tracks (NYS DOH personnel file items). */
function chcs_credential_kinds() {
	return array( 'Nursing license (RN / LPN)', 'HHA / PCA certificate', 'CPR / BLS', 'Annual health assessment', 'PPD / TB test', 'Flu vaccine (or declination)', 'Driver\'s license', 'Auto insurance', 'I-9 work authorization', 'Background check (CHRC)', 'Annual performance evaluation', 'Other' );
}

function chcs_credential_pub( $c ) {
	$c['userName']    = chcs_user_name( $c['userId'] );
	$c['designation'] = (string) get_user_meta( $c['userId'], 'chcs_designation', true );
	$c['daysLeft']    = $c['expires'] ? (int) floor( ( strtotime( $c['expires'] . ' 12:00:00' ) - strtotime( chcs_today() . ' 12:00:00' ) ) / DAY_IN_SECONDS ) : null;
	return $c;
}

function chcs_credential_input( $req ) {
	$d    = function ( $v ) {
		return preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $v ) ? (string) $v : '';
	};
	$kind = chcs_str( $req['kind'], 80 );
	if ( ! $kind ) {
		return chcs_err( 400, 'Choose what kind of credential this is.' );
	}
	return array(
		'kind'    => $kind,
		'number'  => chcs_str( $req['number'], 80 ),
		'issued'  => $d( $req['issued'] ),
		'expires' => $d( $req['expires'] ),
		'notes'   => chcs_str( $req['notes'], 500 ),
	);
}

/** Daily: remind the employee and the people who manage credentials at 30, 14, 7 and 1 day(s) before, and on the day it expires. */
function chcs_credential_reminders() {
	$today    = chcs_today();
	$managers = chcs_users_with( 'credentials' );
	$digest   = array();
	foreach ( chcs_rec_query( 'credentials', array( 'to' => wp_date( 'Y-m-d', time() + 31 * DAY_IN_SECONDS ) ), 5000 ) as $c ) {
		$c = chcs_credential_pub( $c );
		if ( null === $c['daysLeft'] || ! in_array( $c['daysLeft'], array( 30, 14, 7, 1, 0 ), true ) ) {
			continue;
		}
		$when = 0 === $c['daysLeft'] ? 'expires today' : 'expires in ' . $c['daysLeft'] . ' day' . ( 1 === $c['daysLeft'] ? '' : 's' ) . ' (' . $c['expires'] . ')';
		chcs_notify( $c['userId'], 'credential', 'Your ' . $c['kind'] . ' ' . $when, 'Please bring the renewed document to the office.', '#/profile' );
		$u = get_userdata( $c['userId'] );
		if ( $u ) {
			chcs_mail( 'credential_reminder', $u->user_email, 'Your ' . $c['kind'] . ' ' . $when, "Hi {$u->display_name},\n\nYour {$c['kind']} {$when}. Please renew it and bring or send the new document to the office.\n\nComplete Home Care Services" );
		}
		$digest[] = '• ' . $c['userName'] . ': ' . $c['kind'] . ' ' . $when;
	}
	if ( $digest ) {
		foreach ( $managers as $mid ) {
			chcs_notify( $mid, 'credential', count( $digest ) . ' staff credential' . ( count( $digest ) > 1 ? 's' : '' ) . ' expiring', mb_substr( implode( '; ', $digest ), 0, 200 ), '#/credentials' );
			$m = get_userdata( $mid );
			if ( $m ) {
				chcs_mail( 'credential_reminder', $m->user_email, 'Staff credentials expiring', "Hi {$m->display_name},\n\nThese staff credentials are expiring:\n\n" . implode( "\n", $digest ) . "\n\n" . chcs_portal_url( 'credentials' ) );
			}
		}
	}
}
add_action( 'chcs_daily', 'chcs_credential_reminders' );

add_action(
	'rest_api_init',
	function () {
		/* ---- credentials */
		chcs_route(
			'GET',
			'/credentials',
			'user',
			function ( $req, $me ) {
				$all = 'all' === $req['scope'];
				if ( $all && ! chcs_can( $me, 'credentials' ) ) {
					return chcs_err( 403, 'No access.' );
				}
				$list = chcs_rec_query( 'credentials', $all ? array() : array( 'owner' => $me ), 5000 );
				$list = array_map( 'chcs_credential_pub', $list );
				usort(
					$list,
					function ( $a, $b ) {
						return strcmp( $a['expires'] ? $a['expires'] : '9999', $b['expires'] ? $b['expires'] : '9999' );
					}
				);
				return $list;
			}
		);
		chcs_route(
			'POST',
			'/credentials',
			'credentials',
			function ( $req, $me ) {
				$uid = (int) $req['userId'];
				if ( ! $uid || ! chcs_is_portal_user( $uid ) ) {
					return chcs_err( 400, 'Choose the employee.' );
				}
				$in = chcs_credential_input( $req );
				if ( is_wp_error( $in ) ) {
					return $in;
				}
				$c = chcs_rec_insert( 'credentials', array_merge( $in, array( 'userId' => $uid, 'createdBy' => $me ) ) );
				chcs_audit( $me, 'credentials.create', chcs_user_name( $uid ) . ' · ' . $in['kind'] );
				return chcs_credential_pub( $c );
			}
		);
		chcs_route(
			'PATCH',
			'/credentials/(?P<id>\d+)',
			'credentials',
			function ( $req, $me ) {
				$c = chcs_rec_get( 'credentials', (int) $req['id'] );
				if ( ! $c ) {
					return chcs_err( 404, 'Not found.' );
				}
				$in = chcs_credential_input( $req );
				if ( is_wp_error( $in ) ) {
					return $in;
				}
				$c = chcs_rec_update( 'credentials', $c['id'], $in );
				chcs_audit( $me, 'credentials.update', chcs_user_name( $c['userId'] ) . ' · ' . $in['kind'] );
				return chcs_credential_pub( $c );
			}
		);
		chcs_route(
			'DELETE',
			'/credentials/(?P<id>\d+)',
			'credentials',
			function ( $req, $me ) {
				$c = chcs_rec_get( 'credentials', (int) $req['id'] );
				if ( ! $c ) {
					return chcs_err( 404, 'Not found.' );
				}
				chcs_rec_delete( 'credentials', $c['id'] );
				chcs_audit( $me, 'credentials.delete', chcs_user_name( $c['userId'] ) . ' · ' . $c['kind'] );
				return array( 'ok' => true );
			}
		);

		/* ---- staff directory: office sees everyone; field staff see the office (same rule as chat) */
		chcs_route(
			'GET',
			'/directory',
			'user',
			function ( $req, $me ) {
				$field = 'field' === chcs_user_type( $me );
				$out   = array();
				foreach ( chcs_portal_users( 'active' ) as $id ) {
					$t = chcs_user_type( $id );
					if ( 'applicant' === $t || ( $field && ! in_array( $t, array( 'office', 'admin' ), true ) ) ) {
						continue;
					}
					$u     = get_userdata( $id );
					$out[] = array(
						'id'          => (int) $id,
						'name'        => $u->display_name,
						'type'        => $t,
						'designation' => 'admin' === $t ? ( get_user_meta( $id, 'chcs_designation', true ) ?: 'Administrator' ) : (string) get_user_meta( $id, 'chcs_designation', true ),
						'email'       => $u->user_email,
						'phone'       => (string) get_user_meta( $id, 'chcs_phone', true ),
					);
				}
				usort(
					$out,
					function ( $a, $b ) {
						return strcasecmp( $a['name'], $b['name'] );
					}
				);
				return $out;
			}
		);
	}
);
