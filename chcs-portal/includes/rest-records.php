<?php
/**
 * Deleting records, clearing a person's data and deleting users.
 * Everything here needs the "Delete records" permission (administrators have it), and is written to the audit log.
 * The audit log itself is never deleted.
 *
 * @package chcs-portal
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** What "Clear data" can remove for one person: group => [ label, [ [ type, index column ], ... ] ]. */
function chcs_person_data_groups() {
	return array(
		'personal' => array(
			'Time clock punches, leave requests, shifts, tasks assigned to them, notifications and their chat messages',
			array( array( 'time', 'owner' ), array( 'leave', 'owner' ), array( 'shifts', 'owner' ), array( 'tasks', 'owner' ), array( 'notifications', 'owner' ), array( 'messages', 'owner' ), array( 'noteAssignments', 'owner' ), array( 'noteDrafts', 'owner' ) ),
		),
		'training' => array(
			'In-service results and PDFs, in-service assignments, orientation sign-offs and their job application',
			array( array( 'inserviceResults', 'owner' ), array( 'inserviceFiles', 'owner' ), array( 'inserviceAssignments', 'owner' ), array( 'orientationProgress', 'owner' ), array( 'applications', 'owner' ) ),
		),
		'care'     => array(
			'Patient-care records they entered: duty sheets, case notes and calls they logged',
			array( array( 'dutySheets', 'owner' ), array( 'caseNotes', 'owner' ), array( 'calls', 'ref' ) ),
		),
	);
}

function chcs_person_data_counts( $uid ) {
	global $wpdb;
	$t   = chcs_table();
	$out = array();
	foreach ( chcs_person_data_groups() as $g => $def ) {
		$n = 0;
		foreach ( $def[1] as $pair ) {
			$col = 'ref' === $pair[1] ? 'ref_id' : 'owner_id';
			$n  += (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$t} WHERE type = %s AND {$col} = %d", $pair[0], $uid ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
		$out[ $g ] = array( 'label' => $def[0], 'count' => $n );
	}
	return $out;
}

function chcs_clear_person_data( $uid, array $groups ) {
	global $wpdb;
	$t     = chcs_table();
	$defs  = chcs_person_data_groups();
	$total = 0;
	foreach ( $groups as $g ) {
		if ( ! isset( $defs[ $g ] ) ) {
			continue;
		}
		foreach ( $defs[ $g ][1] as $pair ) {
			$col    = 'ref' === $pair[1] ? 'ref_id' : 'owner_id';
			$total += (int) $wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE type = %s AND {$col} = %d", $pair[0], $uid ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
	}
	if ( in_array( 'personal', $groups, true ) ) {
		// Take them out of chats; drop direct chats that no longer have two people.
		foreach ( chcs_rec_query( 'conversations' ) as $c ) {
			$members = array_map( 'intval', (array) $c['members'] );
			if ( ! in_array( (int) $uid, $members, true ) ) {
				continue;
			}
			$left = array_values( array_diff( $members, array( (int) $uid ) ) );
			if ( 'direct' === ( $c['type'] ?? '' ) || count( $left ) < 2 ) {
				$wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE type = 'messages' AND ref_id = %d", $c['id'] ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				chcs_rec_delete( 'conversations', $c['id'] );
			} else {
				chcs_rec_update( 'conversations', $c['id'], array( 'members' => $left ) );
			}
		}
	}
	return $total;
}

/** A portal user that $me is allowed to clear or delete. */
function chcs_check_deletable_user( $uid, $me ) {
	if ( ! $uid || ! chcs_is_portal_user( $uid ) ) {
		return chcs_err( 404, 'User not found.' );
	}
	if ( $uid === $me ) {
		return chcs_err( 400, 'You cannot clear or delete your own account here.' );
	}
	if ( user_can( $uid, 'manage_options' ) ) {
		return chcs_err( 403, 'WordPress administrators are managed in WordPress → Users.' );
	}
	if ( 'admin' === chcs_user_type( $uid ) && 'admin' !== chcs_user_type( $me ) ) {
		return chcs_err( 403, 'Only an administrator can clear or delete another administrator.' );
	}
	if ( ! chcs_can( $me, 'users' ) ) {
		return chcs_err( 403, 'You need Users & access to do this.' );
	}
	return true;
}

add_action(
	'rest_api_init',
	function () {

		/* ---- chat */
		chcs_route(
			'DELETE',
			'/chat/messages/(?P<id>\d+)',
			'chat',
			function ( $req, $me ) {
				$m = chcs_rec_get( 'messages', (int) $req['id'] );
				if ( ! $m ) {
					return chcs_err( 404, 'Message not found.' );
				}
				$c = chcs_rec_get( 'conversations', (int) $m['convId'] );
				if ( ! $c || ( ! in_array( $me, array_map( 'intval', (array) $c['members'] ), true ) && ! chcs_can( $me, 'delete_records' ) ) ) {
					return chcs_err( 404, 'Message not found.' );
				}
				if ( (int) $m['userId'] !== $me && ! chcs_can( $me, 'delete_records' ) ) {
					return chcs_err( 403, 'You can delete only your own messages.' );
				}
				// Keep the slot (so read ticks stay right) but remove the text.
				chcs_rec_update( 'messages', $m['id'], array( 'body' => '', 'deleted' => true, 'deletedBy' => $me ) );
				// Remember it on the conversation so everyone's open chat removes it on the next refresh tick.
				$gone   = array_map( 'intval', (array) ( $c['deletedIds'] ?? array() ) );
				$gone[] = (int) $m['id'];
				chcs_rec_update( 'conversations', $c['id'], array( 'deletedIds' => array_slice( array_values( array_unique( $gone ) ), -300 ) ) );
				chcs_audit( $me, 'chat.message_delete', '#' . $m['id'] . ' in chat #' . $c['id'] );
				return array( 'ok' => true );
			}
		);

		chcs_route(
			'DELETE',
			'/chat/conversations/(?P<id>\d+)',
			'delete_records',
			function ( $req, $me ) {
				global $wpdb;
				$c = chcs_rec_get( 'conversations', (int) $req['id'] );
				if ( ! $c ) {
					return chcs_err( 404, 'Conversation not found.' );
				}
				$n = (int) $wpdb->query( $wpdb->prepare( 'DELETE FROM ' . chcs_table() . " WHERE type = 'messages' AND ref_id = %d", $c['id'] ) ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
				chcs_rec_delete( 'conversations', $c['id'] );
				chcs_audit( $me, 'chat.conversation_delete', '#' . $c['id'] . ' (' . $n . ' messages)' );
				return array( 'ok' => true, 'messages' => $n );
			}
		);

		/* ---- simple record deletes */
		// DELETE /records/cases/12, /records/calls/12, /records/leave/12, /records/time/12
		$simple = array(
			'cases' => array( 'cases', 'Case' ),
			'calls' => array( 'calls', 'Call' ),
			'leave' => array( 'leave', 'Leave request' ),
			'time'  => array( 'time', 'Time entry' ),
		);
		foreach ( $simple as $path => $def ) {
			chcs_route(
				'DELETE',
				'/records/' . $path . '/(?P<id>\d+)',
				'delete_records',
				function ( $req, $me ) use ( $def ) {
					global $wpdb;
					$r = chcs_rec_get( $def[0], (int) $req['id'] );
					if ( ! $r ) {
						return chcs_err( 404, $def[1] . ' not found.' );
					}
					if ( 'cases' === $def[0] ) {
						$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . chcs_table() . " WHERE type IN ('caseNotes','notes') AND ref_id = %d", $r['id'] ) ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
					}
					chcs_rec_delete( $def[0], $r['id'] );
					$what = $r['patientName'] ?? ( $r['callerName'] ?? ( $r['date'] ?? ( $r['from'] ?? '' ) ) );
					chcs_audit( $me, $def[0] . '.delete', $def[1] . ' #' . $r['id'] . ( 'cases' === $def[0] ? '' : ' ' . $what ) . ( isset( $r['userId'] ) ? ' of ' . chcs_user_name( $r['userId'] ) : '' ) );
					return array( 'ok' => true );
				}
			);
		}

		/* ---- people */
		chcs_route(
			'GET',
			'/users/(?P<id>\d+)/data',
			array( 'users' ),
			function ( $req, $me ) {
				$uid = (int) $req['id'];
				if ( ! chcs_is_portal_user( $uid ) ) {
					return chcs_err( 404, 'User not found.' );
				}
				return chcs_person_data_counts( $uid );
			}
		);

		chcs_route(
			'POST',
			'/users/(?P<id>\d+)/clear',
			'delete_records',
			function ( $req, $me ) {
				$uid = (int) $req['id'];
				$ok  = chcs_check_deletable_user( $uid, $me );
				if ( true !== $ok ) {
					return $ok;
				}
				$groups = array_values( array_intersect( (array) $req['groups'], array_keys( chcs_person_data_groups() ) ) );
				if ( ! $groups ) {
					return chcs_err( 400, 'Choose what to clear.' );
				}
				$n = chcs_clear_person_data( $uid, $groups );
				chcs_audit( $me, 'users.clear_data', chcs_user_name( $uid ) . ': ' . implode( ', ', $groups ) . ' (' . $n . ' records)' );
				return array( 'ok' => true, 'deleted' => $n );
			}
		);

		chcs_route(
			'DELETE',
			'/users/(?P<id>\d+)',
			'delete_records',
			function ( $req, $me ) {
				$uid = (int) $req['id'];
				$ok  = chcs_check_deletable_user( $uid, $me );
				if ( true !== $ok ) {
					return $ok;
				}
				$params = (array) $req->get_json_params();
				$groups = array( 'personal', 'training' );
				if ( ! empty( $params['includeCare'] ) ) {
					$groups[] = 'care';
				}
				$name  = chcs_user_name( $uid );
				$email = get_userdata( $uid )->user_email;
				$n     = chcs_clear_person_data( $uid, $groups );
				require_once ABSPATH . 'wp-admin/includes/user.php';
				if ( ! wp_delete_user( $uid ) ) {
					return chcs_err( 500, 'The account could not be deleted.' );
				}
				chcs_audit( $me, 'users.delete', $name . ' <' . $email . '> (' . $n . ' records removed)' );
				return array( 'ok' => true, 'deleted' => $n );
			}
		);
	}
);
