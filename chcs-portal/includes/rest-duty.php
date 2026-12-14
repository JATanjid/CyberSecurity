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

/** Email the link a caregiver outside the portal uses to fill in an assigned timesheet (a new link each time). */
function chcs_timesheet_send_link( $a ) {
	$token = bin2hex( random_bytes( 20 ) );
	chcs_rec_update( 'dutyAssignments', $a['id'], array( 'tokenHash' => hash( 'sha256', $token ), 'linkSentAt' => chcs_now_iso() ) );
	$when = wp_date( 'l, F j', strtotime( $a['visitDate'] . ' 12:00:00' ) ) . ( ! empty( $a['start'] ) ? ', ' . $a['start'] . '–' . $a['end'] : '' );
	return chcs_mail( 'timesheet_assigned', $a['guestEmail'], 'Timesheet to fill in: ' . $a['patientName'] . ' on ' . $a['visitDate'], "Hello,\n\nComplete Home Care Services has a timesheet for your visit with {$a['patientName']} on {$when}" . ( ! empty( $a['caregiverCode'] ) ? " (caregiver code {$a['caregiverCode']})" : '' ) . ".\n\nOpen this link at the visit, " . ( empty( $a['start'] ) ? 'enter the visit times, ' : '' ) . "tick the duties you did, sign it and have the patient sign. No account is needed.\n\n" . chcs_portal_url( 'ts/' . $token ) . "\n\nThe link works once, until the timesheet is submitted." );
}

/** The open assignment behind an emailed link. */
function chcs_timesheet_by_token( $token ) {
	$h = hash( 'sha256', (string) $token );
	foreach ( chcs_rec_query( 'dutyAssignments', array( 'owner' => 0 ), 5000 ) as $a ) {
		if ( ! empty( $a['tokenHash'] ) && hash_equals( $a['tokenHash'], $h ) ) {
			return 'assigned' === $a['status'] ? $a : chcs_err( 410, 'This timesheet was already submitted.' );
		}
	}
	return chcs_err( 404, 'This link is not valid any more. It may have been cancelled or replaced by a newer link; ask the office.' );
}

function chcs_decorate_duty( $d, $with_signatures = false ) {
	$d['userName']    = $d['userId'] ? chcs_user_name( $d['userId'] ) : ( $d['guestName'] ?? 'Caregiver' );
	$d['designation'] = $d['userId'] ? (string) get_user_meta( $d['userId'], 'chcs_designation', true ) : 'Not in the portal' . ( ! empty( $d['caregiverCode'] ) ? ' · code ' . $d['caregiverCode'] : '' );
	$d['isGuest']     = ! $d['userId'];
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
					$keys = empty( $asg['start'] ) ? array( 'visitDate', 'patientName', 'patientNumber', 'caseId' ) : array( 'visitDate', 'start', 'end', 'patientName', 'patientNumber', 'caseId' );
					foreach ( $keys as $k ) {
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
					chcs_rec_update( 'dutyAssignments', $asg['id'], array( 'status' => 'signed', 'dutySheetId' => (int) $d['id'], 'signedAt' => chcs_now_iso(), 'start' => $start, 'end' => $end, 'minutes' => $mins ) );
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
			$none  = '' === $start && '' === $end;   // no schedule yet: the caregiver enters it on the timesheet
			if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) || ( ! $none && ( ! preg_match( '/^\d{2}:\d{2}$/', $start ) || ! preg_match( '/^\d{2}:\d{2}$/', $end ) ) ) ) {
				return chcs_err( 400, 'Enter the visit date, and both the start and end time (or neither).' );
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
				'minutes'       => $none ? 0 : chcs_duty_minutes( $start, $end ),
				'duties'        => array_values( array_slice( array_filter( array_map( function ( $x ) { return chcs_str( $x, 120 ); }, (array) $req['duties'] ) ), 0, 80 ) ),
				'notes'         => chcs_str( $req['notes'], 300 ),
			);
		};
		$asg_pub = function ( $a ) {
			unset( $a['tokenHash'] );
			$a['isGuest']        = ! $a['userId'];
			$a['userName']       = $a['userId'] ? chcs_user_name( $a['userId'] ) : ( $a['guestEmail'] ?? '' );
			$a['designation']    = $a['userId'] ? (string) get_user_meta( $a['userId'], 'chcs_designation', true ) : 'Not in the portal · link emailed';
			if ( $a['userId'] && empty( $a['caregiverCode'] ) ) {
				$a['caregiverCode'] = (string) get_user_meta( $a['userId'], 'chcs_caregiver_code', true );
			}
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
				if ( ! $uid && $req['guestEmail'] ) {   // someone outside the portal: they get an email link
					if ( ! is_email( $req['guestEmail'] ) ) {
						return chcs_err( 400, 'Enter a valid email.' );
					}
					$in = $asg_input( $req );
					if ( is_wp_error( $in ) ) {
						return $in;
					}
					$a = chcs_rec_insert( 'dutyAssignments', array_merge( $in, array( 'userId' => 0, 'guestEmail' => sanitize_email( $req['guestEmail'] ), 'guestName' => chcs_str( $req['guestName'], 100 ), 'caregiverCode' => chcs_str( $req['caregiverCode'], 40 ), 'assignedBy' => $me, 'status' => 'assigned' ) ) );
					chcs_timesheet_send_link( $a );
					chcs_audit( $me, 'dutysheets.assign', $a['guestEmail'] . ' · ' . $in['visitDate'] );
					return $asg_pub( chcs_rec_get( 'dutyAssignments', $a['id'] ) );
				}
				if ( ! $uid || ! chcs_is_portal_user( $uid ) ) {
					return chcs_err( 400, 'Choose the employee, or send it by email.' );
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
				$resend = false;
				if ( ! $a['userId'] && $req['guestEmail'] && strtolower( (string) $req['guestEmail'] ) !== strtolower( $a['guestEmail'] ?? '' ) ) {
					if ( ! is_email( $req['guestEmail'] ) ) {
						return chcs_err( 400, 'Enter a valid email.' );
					}
					$in['guestEmail'] = sanitize_email( $req['guestEmail'] );
					$resend           = true;
				}
				$a = chcs_rec_update( 'dutyAssignments', $a['id'], $in );
				if ( $a['userId'] ) {
					chcs_notify( $a['userId'], 'timesheet', 'Timesheet updated: ' . $in['patientName'], $in['visitDate'] . ' ' . $in['start'] . '–' . $in['end'], '#/timesheet' );
				} elseif ( $resend ) {
					chcs_timesheet_send_link( $a );
				}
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
					if ( ! chcs_can( $me, 'delete_records' ) ) {
						return chcs_err( 403, 'It was already signed. Deleting a signed timesheet needs Delete records access.' );
					}
					if ( ! empty( $a['dutySheetId'] ) ) {
						chcs_rec_delete( 'dutySheets', (int) $a['dutySheetId'] );
					}
					chcs_rec_delete( 'dutyAssignments', $a['id'] );
					chcs_audit( $me, 'dutysheets.delete', ( $a['userId'] ? chcs_user_name( $a['userId'] ) : ( $a['guestName'] ?? $a['guestEmail'] ?? '' ) ) . ' ' . $a['visitDate'] );
					return array( 'ok' => true );
				}
				chcs_rec_delete( 'dutyAssignments', $a['id'] );   // a guest's link stops working with it
				if ( $a['userId'] ) {
					chcs_notify( $a['userId'], 'timesheet', 'Timesheet cancelled: ' . $a['patientName'], $a['visitDate'], '#/timesheet' );
				}
				chcs_audit( $me, 'dutysheets.assign_cancel', '#' . $a['id'] );
				return array( 'ok' => true );
			}
		);

		/* ---- Timesheet Center: import from Excel. Each row: patient, caregiver code, visit date, schedule (optional), email.
		   A caregiver code that belongs to a portal user puts the timesheet in their account; otherwise a link is emailed. */
		chcs_route(
			'POST',
			'/timesheets/import',
			'timesheet_assign',
			function ( $req, $me ) use ( $asg_input, $asg_pub ) {
				$rows = array_slice( (array) $req['rows'], 0, 1000 );
				$out  = array();
				foreach ( $rows as $i => $row ) {
					$row  = (array) $row;
					$fake = new WP_REST_Request();
					foreach ( array( 'patientName', 'visitDate', 'start', 'end', 'notes' ) as $k ) {
						$fake->set_param( $k, (string) ( $row[ $k ] ?? '' ) );
					}
					$in = $asg_input( $fake );
					if ( is_wp_error( $in ) ) {
						$out[] = array( 'row' => $i, 'status' => 'error', 'message' => $in->get_error_message() );
						continue;
					}
					$code  = chcs_str( $row['caregiverCode'] ?? '', 40 );
					$email = sanitize_email( (string) ( $row['email'] ?? '' ) );
					$uid   = $code ? chcs_user_by_caregiver_code( $code ) : 0;
					if ( $uid && ( 'active' !== chcs_user_status( $uid ) || ! chcs_can( $uid, 'timesheet' ) ) ) {
						$uid = 0;   // in the portal but can't use Timesheet: send the link instead
					}
					if ( ! $uid && ! is_email( $email ) ) {
						$out[] = array( 'row' => $i, 'status' => 'error', 'message' => $code ? 'Caregiver code ' . $code . ' is not in the portal and there is no email.' : 'No caregiver code and no email.' );
						continue;
					}
					foreach ( chcs_rec_query( 'dutyAssignments', array( 'owner' => $uid, 'status' => 'assigned', 'from' => $in['visitDate'], 'to' => $in['visitDate'] ), 200 ) as $x ) {
						if ( strtolower( $x['patientName'] ) === strtolower( $in['patientName'] ) && ( $uid || strtolower( $x['guestEmail'] ?? '' ) === strtolower( $email ) ) && ( $x['start'] ?? '' ) === $in['start'] ) {
							$out[] = array( 'row' => $i, 'status' => 'skipped', 'message' => 'Already assigned.' );
							continue 2;
						}
					}
					$extra = array( 'userId' => $uid, 'assignedBy' => $me, 'status' => 'assigned', 'caregiverCode' => $code, 'source' => 'import' );
					if ( ! $uid ) {
						$extra['guestEmail'] = $email;
						$extra['guestName']  = chcs_str( $row['caregiverName'] ?? '', 100 );   // empty: they type it on the timesheet
					}
					$a    = chcs_rec_insert( 'dutyAssignments', array_merge( $in, $extra ) );
					$when = wp_date( 'D, M j', strtotime( $in['visitDate'] . ' 12:00:00' ) ) . ( $in['start'] ? ' ' . $in['start'] . '–' . $in['end'] : '' );
					if ( $uid ) {
						chcs_notify( $uid, 'timesheet', 'Timesheet to sign: ' . $in['patientName'], $when, '#/timesheet' );
						$u = get_userdata( $uid );
						if ( $u ) {
							chcs_mail( 'timesheet_assigned', $u->user_email, 'Timesheet ready for you to sign', "Hi {$u->display_name},\n\nThe office prepared a duty sheet for your visit with {$in['patientName']} on {$when}. Open the CHCS Portal → Timesheet, tick the duties you did, sign it and have the patient sign.\n\n" . chcs_portal_url( 'timesheet' ) );
						}
						$out[] = array( 'row' => $i, 'status' => 'assigned', 'name' => chcs_user_name( $uid ), 'id' => (int) $a['id'] );
					} else {
						chcs_timesheet_send_link( $a );
						$out[] = array( 'row' => $i, 'status' => 'emailed', 'email' => $email, 'id' => (int) $a['id'] );
					}
				}
				chcs_audit( $me, 'dutysheets.import', count( $rows ) . ' row(s)' );
				return $out;
			}
		);
		chcs_route(
			'POST',
			'/dutysheets/assigned/(?P<id>\d+)/resend',
			'timesheet_assign',
			function ( $req, $me ) use ( $asg_pub ) {
				$a = chcs_rec_get( 'dutyAssignments', (int) $req['id'] );
				if ( ! $a || $a['userId'] || 'assigned' !== $a['status'] ) {
					return chcs_err( 400, 'Only an open timesheet for someone outside the portal has a link.' );
				}
				chcs_timesheet_send_link( $a );
				chcs_audit( $me, 'dutysheets.resend', '#' . $a['id'] );
				return $asg_pub( chcs_rec_get( 'dutyAssignments', $a['id'] ) );
			}
		);
		/* ---- The emailed link: open to anyone with it, no account. */
		chcs_route(
			'GET',
			'/timesheets/guest/(?P<token>[a-f0-9]{40})',
			null,
			function ( $req ) {
				$a = chcs_timesheet_by_token( $req['token'] );
				if ( is_wp_error( $a ) ) {
					return $a;
				}
				return array( 'patientName' => $a['patientName'], 'patientNumber' => $a['patientNumber'] ?? '', 'visitDate' => $a['visitDate'], 'start' => $a['start'] ?? '', 'end' => $a['end'] ?? '', 'duties' => $a['duties'] ?? array(), 'notes' => $a['notes'] ?? '', 'caregiverCode' => $a['caregiverCode'] ?? '', 'caregiverName' => $a['guestName'] ?? '' );
			}
		);
		chcs_route(
			'POST',
			'/timesheets/guest/(?P<token>[a-f0-9]{40})',
			null,
			function ( $req ) {
				$a = chcs_timesheet_by_token( $req['token'] );
				if ( is_wp_error( $a ) ) {
					return $a;
				}
				$name  = chcs_str( $req['caregiverName'], 100 );
				$start = empty( $a['start'] ) ? (string) $req['start'] : $a['start'];
				$end   = empty( $a['start'] ) ? (string) $req['end'] : $a['end'];
				if ( ! $name ) {
					return chcs_err( 400, 'Enter your full name.' );
				}
				if ( ! preg_match( '/^\d{2}:\d{2}$/', $start ) || ! preg_match( '/^\d{2}:\d{2}$/', $end ) ) {
					return chcs_err( 400, 'Enter the start and end time of the visit.' );
				}
				$aide   = chcs_signature( $req['aideSignature'] );
				$client = chcs_signature( $req['clientSignature'] );
				if ( ! $aide || ! $client ) {
					return chcs_err( 400, 'Both you and the client must sign.' );
				}
				$d = chcs_rec_insert(
					'dutySheets',
					array(
						'userId'          => 0,
						'guestName'       => $name,
						'guestEmail'      => $a['guestEmail'] ?? '',
						'caregiverCode'   => $a['caregiverCode'] ?? '',
						'caseId'          => (int) ( $a['caseId'] ?? 0 ),
						'patientName'     => $a['patientName'],
						'patientNumber'   => $a['patientNumber'] ?? '',
						'visitDate'       => $a['visitDate'],
						'start'           => $start,
						'end'             => $end,
						'minutes'         => chcs_duty_minutes( $start, $end ),
						'duties'          => array_values( array_slice( array_filter( array_map( function ( $x ) { return chcs_str( $x, 120 ); }, (array) $req['duties'] ) ), 0, 80 ) ),
						'other'           => chcs_str( $req['other'], 200 ),
						'clientName'      => chcs_str( $req['clientName'], 100 ),
						'aideSignature'   => $aide,
						'clientSignature' => $client,
						'status'          => 'submitted',
						'assignmentId'    => (int) $a['id'],
					)
				);
				chcs_rec_update( 'dutyAssignments', $a['id'], array( 'status' => 'signed', 'dutySheetId' => (int) $d['id'], 'signedAt' => chcs_now_iso(), 'guestName' => $name, 'start' => $start, 'end' => $end ) );
				chcs_notify( $a['assignedBy'], 'timesheet', $name . ' signed the timesheet for ' . $a['patientName'], $a['visitDate'] . ' ' . $start . '–' . $end, '#/dutysheets' );
				chcs_audit( 0, 'dutysheets.guest_submit', $name . ' · ' . $a['visitDate'] );
				return array( 'ok' => true, 'minutes' => (int) $d['minutes'] );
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
				if ( ! empty( $d['assignmentId'] ) ) {
					chcs_rec_delete( 'dutyAssignments', (int) $d['assignmentId'] );
				}
				chcs_audit( $me, 'dutysheets.delete', chcs_user_name( $d['userId'] ) . ' ' . $d['visitDate'] );
				return array( 'ok' => true );
			}
		);
	}
);
