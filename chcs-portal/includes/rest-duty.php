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
	return chcs_can( $uid, 'intake' ) || chcs_can( $uid, 'payroll' ) || chcs_can( $uid, 'approvals' ) || chcs_can( $uid, 'delete_records' ) || chcs_can( $uid, 'timesheet_assign' );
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
				$asg = null;
				if ( $req['assignmentId'] ) {
					// A duty sheet the office prepared: patient, date and times come from the assignment, not the phone.
					$asg = chcs_rec_get( 'dutyAssignments', (int) $req['assignmentId'] );
					if ( ! $asg || (int) $asg['userId'] !== $me ) {
						return chcs_err( 404, 'This assigned timesheet was not found.' );
					}
					if ( 'assigned' !== $asg['status'] ) {
						return chcs_err( 400, 'This assigned timesheet was already signed or cancelled.' );
					}
					foreach ( array( 'visitDate', 'start', 'end', 'patientName', 'patientNumber', 'caseId' ) as $k ) {
						$req->set_param( $k, $asg[ $k ] ?? '' );
					}
				}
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
						'assignmentId'    => $asg ? (int) $asg['id'] : 0,
					)
				);
				if ( $asg ) {
					chcs_rec_update( 'dutyAssignments', $asg['id'], array( 'status' => 'signed', 'dutySheetId' => (int) $d['id'], 'signedAt' => chcs_now_iso() ) );
					chcs_notify( $asg['assignedBy'], 'timesheet', chcs_user_name( $me ) . ' signed the timesheet for ' . $patient, $date . ' ' . $start . '–' . $end, '#/dutysheets?tab=assigned' );
				}
				chcs_audit( $me, 'dutysheets.submit', $date . ' ' . $start . '-' . $end . ( $asg ? ' (assigned #' . $asg['id'] . ')' : '' ) );
				return chcs_decorate_duty( $d );
			}
		);

		/* ---- Assigned timesheets: the office fills in the patient, date and times; the employee ticks duties and signs with the patient. */
		$asg_input = function ( $req ) {
			$date  = (string) $req['visitDate'];
			$start = (string) $req['start'];
			$end   = (string) $req['end'];
			if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) || ! preg_match( '/^\d{2}:\d{2}$/', $start ) || ! preg_match( '/^\d{2}:\d{2}$/', $end ) ) {
				return chcs_err( 400, 'Enter the visit date, start time and end time.' );
			}
			$patient = chcs_str( $req['patientName'], 100 );
			if ( ! $patient ) {
				return chcs_err( 400, 'Enter the patient\'s name.' );
			}
			return array(
				'patientName'   => $patient,
				'patientNumber' => chcs_str( $req['patientNumber'], 40 ),
				'caseId'        => (int) $req['caseId'],
				'visitDate'     => $date,
				'start'         => $start,
				'end'           => $end,
				'minutes'       => chcs_duty_minutes( $start, $end ),
				'duties'        => array_values( array_slice( array_filter( array_map( function ( $x ) { return chcs_str( $x, 120 ); }, (array) $req['duties'] ) ), 0, 80 ) ),
				'notes'         => chcs_str( $req['notes'], 300 ),
			);
		};
		$asg_pub = function ( $a ) {
			$a['userName']       = chcs_user_name( $a['userId'] );
			$a['designation']    = (string) get_user_meta( $a['userId'], 'chcs_designation', true );
			$a['assignedByName'] = chcs_user_name( $a['assignedBy'] );
			return $a;
		};

		chcs_route(
			'GET',
			'/dutysheets/assigned',
			'user',
			function ( $req, $me ) use ( $asg_pub ) {
				if ( 'all' === $req['scope'] ) {
					if ( ! chcs_can( $me, 'timesheet_assign' ) ) {
						return chcs_err( 403, 'No access.' );
					}
					$where = array();
					if ( $req['from'] ) {
						$where['from'] = chcs_str( $req['from'], 10 );
					}
					if ( $req['to'] ) {
						$where['to'] = chcs_str( $req['to'], 10 );
					}
					$list = chcs_rec_query( 'dutyAssignments', $where, 2000 );
				} else {
					$list = chcs_rec_query( 'dutyAssignments', array( 'owner' => $me, 'status' => 'assigned' ), 200 );
				}
				usort(
					$list,
					function ( $a, $b ) {
						return strcmp( $a['visitDate'] . $a['start'], $b['visitDate'] . $b['start'] );
					}
				);
				return array_map( $asg_pub, $list );
			}
		);

		chcs_route(
			'POST',
			'/dutysheets/assigned',
			'timesheet_assign',
			function ( $req, $me ) use ( $asg_input, $asg_pub ) {
				$uid = (int) $req['userId'];
				if ( ! $uid || ! chcs_is_portal_user( $uid ) ) {
					return chcs_err( 400, 'Choose the employee.' );
				}
				if ( ! chcs_can( $uid, 'timesheet' ) ) {
					return chcs_err( 400, chcs_user_name( $uid ) . ' does not have Timesheet access. Turn it on in Users & access first.' );
				}
				$in = $asg_input( $req );
				if ( is_wp_error( $in ) ) {
					return $in;
				}
				$a = chcs_rec_insert( 'dutyAssignments', array_merge( $in, array( 'userId' => $uid, 'assignedBy' => $me, 'status' => 'assigned' ) ) );
				$when = wp_date( 'D, M j', strtotime( $in['visitDate'] . ' 12:00:00' ) ) . ' ' . $in['start'] . '–' . $in['end'];
				chcs_notify( $uid, 'timesheet', 'Timesheet to sign: ' . $in['patientName'], $when, '#/timesheet' );
				$u = get_userdata( $uid );
				if ( $u ) {
					chcs_mail( 'timesheet_assigned', $u->user_email, 'Timesheet ready for you to sign', "Hi {$u->display_name},\n\nThe office prepared a duty sheet for your visit on {$when}. At the visit, open the CHCS Portal → Timesheet, tick the duties you did, sign it and have the patient sign.\n\n" . chcs_portal_url( 'timesheet' ) );
				}
				chcs_audit( $me, 'dutysheets.assign', chcs_user_name( $uid ) . ' · ' . $in['visitDate'] . ' ' . $in['start'] . '-' . $in['end'] );
				return $asg_pub( $a );
			}
		);

		chcs_route(
			'PATCH',
			'/dutysheets/assigned/(?P<id>\d+)',
			'timesheet_assign',
			function ( $req, $me ) use ( $asg_input, $asg_pub ) {
				$a = chcs_rec_get( 'dutyAssignments', (int) $req['id'] );
				if ( ! $a ) {
					return chcs_err( 404, 'Not found.' );
				}
				if ( 'assigned' !== $a['status'] ) {
					return chcs_err( 400, 'It was already signed, so it can no longer be changed.' );
				}
				$in = $asg_input( $req );
				if ( is_wp_error( $in ) ) {
					return $in;
				}
				$a = chcs_rec_update( 'dutyAssignments', $a['id'], $in );
				chcs_notify( $a['userId'], 'timesheet', 'Timesheet updated: ' . $in['patientName'], $in['visitDate'] . ' ' . $in['start'] . '–' . $in['end'], '#/timesheet' );
				chcs_audit( $me, 'dutysheets.assign_update', '#' . $a['id'] );
				return $asg_pub( $a );
			}
		);

		chcs_route(
			'DELETE',
			'/dutysheets/assigned/(?P<id>\d+)',
			'timesheet_assign',
			function ( $req, $me ) {
				$a = chcs_rec_get( 'dutyAssignments', (int) $req['id'] );
				if ( ! $a ) {
					return chcs_err( 404, 'Not found.' );
				}
				if ( 'assigned' !== $a['status'] ) {
					return chcs_err( 400, 'It was already signed. Delete the signed duty sheet instead (needs Delete records).' );
				}
				chcs_rec_delete( 'dutyAssignments', $a['id'] );
				chcs_notify( $a['userId'], 'timesheet', 'Timesheet cancelled: ' . $a['patientName'], $a['visitDate'], '#/timesheet' );
				chcs_audit( $me, 'dutysheets.assign_cancel', '#' . $a['id'] );
				return array( 'ok' => true );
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
