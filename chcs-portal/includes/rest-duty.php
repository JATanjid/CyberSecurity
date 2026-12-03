<?php
/**
 * Daily duty sheets (field staff timesheet): one visit per sheet, saved in the database.
 *
 * @package chcs-portal
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Who can see everyone's duty sheets. */
function chcs_can_review_duty( $uid ) {
	return chcs_can( $uid, 'intake' ) || chcs_can( $uid, 'payroll' ) || chcs_can( $uid, 'approvals' ) || chcs_can( $uid, 'delete_records' );
}

function chcs_duty_minutes( $start, $end ) {
	list( $h1, $m1 ) = array_map( 'intval', explode( ':', $start ) );
	list( $h2, $m2 ) = array_map( 'intval', explode( ':', $end ) );
	$a = $h1 * 60 + $m1;
	$b = $h2 * 60 + $m2;
	if ( $b <= $a ) {
		$b += 1440; // overnight visit.
	}
	return $b - $a;
}

/** Signature images: small PNG/JPEG data URIs only. */
function chcs_signature( $v ) {
	$v = (string) $v;
	// Accept web-safe base64 (sent that way so firewalls don't mistake "////" runs for attacks) and store standard base64.
	if ( preg_match( '~^(data:image/(?:png|jpeg);base64,)(.*)$~s', $v, $m ) ) {
		$v = $m[1] . strtr( $m[2], '-_', '+/' );
	}
	if ( ! preg_match( '~^data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+$~', $v ) || strlen( $v ) > 400000 ) {
		return '';
	}
	return $v;
}

function chcs_decorate_duty( $d, $with_signatures = false ) {
	$d['userName']    = chcs_user_name( $d['userId'] );
	$d['designation'] = (string) get_user_meta( $d['userId'], 'chcs_designation', true );
	if ( ! $with_signatures ) {
		$d['hasClientSignature'] = ! empty( $d['clientSignature'] );
		$d['hasAideSignature']   = ! empty( $d['aideSignature'] );
		unset( $d['clientSignature'], $d['aideSignature'] );
	}
	return $d;
}

add_action(
	'rest_api_init',
	function () {

		chcs_route(
			'GET',
			'/dutysheets',
			'user',
			function ( $req, $me ) {
				$where = array();
				if ( 'all' === $req['scope'] ) {
					if ( ! chcs_can_review_duty( $me ) ) {
						return chcs_err( 403, 'No access.' );
					}
					if ( $req['userId'] ) {
						$where['owner'] = (int) $req['userId'];
					}
				} else {
					$where['owner'] = $me;
				}
				if ( $req['from'] ) {
					$where['from'] = chcs_str( $req['from'], 10 );
				}
				if ( $req['to'] ) {
					$where['to'] = chcs_str( $req['to'], 10 );
				}
				$list = chcs_rec_query( 'dutySheets', $where, 1000 );
				usort(
					$list,
					function ( $a, $b ) {
						return strcmp( $b['visitDate'] . $b['start'], $a['visitDate'] . $a['start'] );
					}
				);
				return array_map( 'chcs_decorate_duty', $list );
			}
		);

		chcs_route(
			'GET',
			'/dutysheets/(?P<id>\d+)',
			'user',
			function ( $req, $me ) {
				$d = chcs_rec_get( 'dutySheets', (int) $req['id'] );
				if ( ! $d || ( (int) $d['userId'] !== $me && ! chcs_can_review_duty( $me ) ) ) {
					return chcs_err( 404, 'Duty sheet not found.' );
				}
				return chcs_decorate_duty( $d, true );
			}
		);

		chcs_route(
			'POST',
			'/dutysheets',
			'timesheet',
			function ( $req, $me ) {
				$date  = (string) $req['visitDate'];
				$start = (string) $req['start'];
				$end   = (string) $req['end'];
				if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) || ! preg_match( '/^\d{2}:\d{2}$/', $start ) || ! preg_match( '/^\d{2}:\d{2}$/', $end ) ) {
					return chcs_err( 400, 'Enter the visit date, start time and end time.' );
				}
				if ( $date > wp_date( 'Y-m-d', time() + DAY_IN_SECONDS ) ) {
					return chcs_err( 400, 'The visit date cannot be in the future.' );
				}
				$patient = chcs_str( $req['patientName'], 100 );
				if ( ! $patient ) {
					return chcs_err( 400, 'Enter the patient\'s name.' );
				}
				$duties = array_values( array_slice( array_filter( array_map( function ( $x ) { return chcs_str( $x, 120 ); }, (array) $req['duties'] ) ), 0, 80 ) );
				$aide   = chcs_signature( $req['aideSignature'] );
				$client = chcs_signature( $req['clientSignature'] );
				if ( ! $aide || ! $client ) {
					return chcs_err( 400, 'Both you and the client must sign.' );
				}
				$mins = chcs_duty_minutes( $start, $end );
				$d    = chcs_rec_insert(
					'dutySheets',
					array(
						'userId'          => $me,
						'caseId'          => (int) $req['caseId'],
						'patientName'     => $patient,
						'patientNumber'   => chcs_str( $req['patientNumber'], 40 ),
						'visitDate'       => $date,
						'start'           => $start,
						'end'             => $end,
						'minutes'         => $mins,
						'duties'          => $duties,
						'other'           => chcs_str( $req['other'], 200 ),
						'clientName'      => chcs_str( $req['clientName'], 100 ),
						'aideSignature'   => $aide,
						'clientSignature' => $client,
						'status'          => 'submitted',
					)
				);
				chcs_audit( $me, 'dutysheets.submit', $date . ' ' . $start . '-' . $end );
				return chcs_decorate_duty( $d );
			}
		);

		chcs_route(
			'DELETE',
			'/dutysheets/(?P<id>\d+)',
			'delete_records',
			function ( $req, $me ) {
				$d = chcs_rec_get( 'dutySheets', (int) $req['id'] );
				if ( ! $d ) {
					return chcs_err( 404, 'Duty sheet not found.' );
				}
				chcs_rec_delete( 'dutySheets', $d['id'] );
				chcs_audit( $me, 'dutysheets.delete', chcs_user_name( $d['userId'] ) . ' ' . $d['visitDate'] );
				return array( 'ok' => true );
			}
		);
	}
);
