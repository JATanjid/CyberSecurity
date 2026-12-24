<?php
/**
 * Submitted visit notes (the menus are "Visit Note" and "Submitted Notes"): notes submitted from the portal,
 * reviewed and co-signed by the nursing supervisor. Also note templates and "start from the last note".
 *
 * @package chcs-portal
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** The built-in notes (each has its own templates) and the other visit types. Uploaded PDF forms use the key "pdf:<id>". */
function chcs_note_types() {
	return array(
		'optum'       => 'Optum Visit Note',
		'infusion'    => 'Infusion',
		'wound_care'  => 'Wound Care',
		'respiratory' => 'Respiratory',
		'nurse_visit' => 'Nurse Visit',
		'soc'         => 'Start of Care',
		'reassess'    => 'Reassessment',
		'child'       => 'Child Visit Note',
		'recert'      => 'Recertification',
		'homebound'   => 'Homebound',
	);
}

/** A note key the portal knows: a built-in note, or an uploaded PDF form that still exists. */
function chcs_note_key_ok( $key ) {
	$key = (string) $key;
	if ( array_key_exists( $key, chcs_note_types() ) ) {
		return true;
	}
	if ( preg_match( '/^form:(\d+)$/', $key, $m ) ) {   // a form made in the Form Builder
		return (bool) chcs_rec_get( 'formDefs', (int) $m[1] );
	}
	return (bool) ( preg_match( '/^pdf:(\d+)$/', $key, $m ) && chcs_rec_get( 'noteForms', (int) $m[1] ) );
}

function chcs_note_label( $key, $fallback = 'Visit Note' ) {
	$types = chcs_note_types();
	if ( isset( $types[ $key ] ) ) {
		return $types[ $key ];
	}
	if ( preg_match( '/^form:(\d+)$/', (string) $key, $m ) ) {
		$f = chcs_rec_get( 'formDefs', (int) $m[1] );
		return $f ? $f['name'] : $fallback;
	}
	if ( preg_match( '/^pdf:(\d+)$/', (string) $key, $m ) ) {
		$f = chcs_rec_get( 'noteForms', (int) $m[1] );
		return $f ? $f['name'] : $fallback;
	}
	return $fallback;
}

function chcs_can_review_notes( $uid ) {
	return chcs_can( $uid, 'notes_review' );
}

/** Visit start / end time of a note ("HH:MM"). Required for notes made with the step-by-step screens. */
function chcs_note_times( $req ) {
	$s = (string) $req['visitStart'];
	$e = (string) $req['visitEnd'];
	if ( ! preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', $s ) || ! preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', $e ) ) {
		return chcs_err( 400, 'Enter the visit start and end time.' );
	}
	return array( 'startTime' => $s, 'endTime' => $e );
}

function chcs_note_pub( $n ) {
	if ( ! empty( $n['startTime'] ) && ! empty( $n['endTime'] ) ) {
		$n['minutes'] = chcs_duty_minutes( $n['startTime'], $n['endTime'] );
	}
	$n['userName']       = chcs_user_name( $n['userId'] );
	$n['designation']    = (string) get_user_meta( $n['userId'], 'chcs_designation', true );
	$n['noteTypeLabel']  = chcs_note_label( $n['noteKey'] ?? '', $n['noteType'] ?? 'Visit Note' );
	$n['reviewedByName'] = ! empty( $n['reviewedBy'] ) ? chcs_user_name( $n['reviewedBy'] ) : '';
	$submitted           = substr( (string) $n['createdAt'], 0, 10 );
	$n['late']           = $n['visitDate'] && $submitted && strtotime( $submitted ) - strtotime( $n['visitDate'] ) > DAY_IN_SECONDS; // more than 24 h after the visit day
	$n['editable']       = ! empty( $n['data'] );
	$n['editedByName']   = ! empty( $n['editedBy'] ) ? chcs_user_name( $n['editedBy'] ) : '';
	$n['versions']       = array_map(
		function ( $v ) {
			$v['byName'] = chcs_user_name( $v['by'] ?? 0 );
			return $v;
		},
		isset( $n['versions'] ) && is_array( $n['versions'] ) ? $n['versions'] : array()
	);
	unset( $n['data'] );
	return $n;
}

/** Find the patient's case by name (case-insensitive) so notes appear on the case page. */
function chcs_case_for_patient( $name ) {
	$name = strtolower( trim( (string) $name ) );
	if ( ! $name ) {
		return 0;
	}
	foreach ( chcs_rec_query( 'cases', array(), 3000 ) as $c ) {
		if ( strtolower( trim( (string) $c['patientName'] ) ) === $name ) {
			return (int) $c['id'];
		}
	}
	return 0;
}

/** Form data snapshot (values of the note's pages), stored for "start from the last note". */
function chcs_note_data( $data ) {
	if ( ! is_array( $data ) ) {
		return array();
	}
	$json = wp_json_encode( $data );
	return strlen( (string) $json ) > 1500000 ? array() : $data; // answers and the signature images
}

add_action(
	'rest_api_init',
	function () {

		chcs_route(
			'GET',
			'/notes',
			'user',
			function ( $req, $me ) {
				$where = array();
				if ( 'all' === $req['scope'] ) {
					if ( ! chcs_can_review_notes( $me ) ) {
						return chcs_err( 403, 'No access.' );
					}
				} elseif ( $req['caseId'] ) {
					if ( ! chcs_can_review_notes( $me ) && ! chcs_can( $me, 'intake' ) ) {
						return chcs_err( 403, 'No access.' );
					}
					$where['ref'] = (int) $req['caseId'];
				} else {
					$where['owner'] = $me;
				}
				if ( $req['from'] ) {
					$where['from'] = chcs_str( $req['from'], 10 );
				}
				if ( $req['to'] ) {
					$where['to'] = chcs_str( $req['to'], 10 );
				}
				if ( in_array( $req['status'], array( 'submitted', 'reviewed', 'returned' ), true ) ) {
					$where['status'] = $req['status'];
				}
				$list = chcs_rec_query( 'progressNotes', $where, 3000 );
				if ( function_exists( 'chcs_note_access_ok' ) ) {
					$list = array_values( array_filter( $list, function ( $n ) use ( $me ) { return (int) $n['userId'] === $me || chcs_note_access_ok( (string) ( $n['noteKey'] ?? '' ), $me, 'view' ); } ) );
				}
				usort(
					$list,
					function ( $a, $b ) {
						return strcmp( $b['visitDate'] . $b['createdAt'], $a['visitDate'] . $a['createdAt'] );
					}
				);
				return array_map( 'chcs_note_pub', $list );
			}
		);

		chcs_route(
			'POST',
			'/notes',
			'assessment',
			function ( $req, $me ) {
				$patient = chcs_str( $req['patientName'], 100 );
				$date    = (string) $req['visitDate'];
				if ( ! $patient ) {
					return chcs_err( 400, 'Enter the patient\'s name.' );
				}
				if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
					$date = chcs_today();
				}
				$key   = chcs_note_key_ok( $req['noteKey'] ) ? (string) $req['noteKey'] : '';
				$asg   = null;
				if ( $req['assignmentId'] ) {
					$asg = chcs_rec_get( 'noteAssignments', (int) $req['assignmentId'] );
					if ( ! $asg || (int) $asg['userId'] !== $me ) {
						$asg = null;
					}
				}
				$files = (array) $req['files'];
				if ( ! $files ) {
					return chcs_err( 400, 'The signed PDF is missing.' );
				}
				$bin = chcs_file_bytes( $files[0], $me );
				if ( is_wp_error( $bin ) ) {
					return $bin;
				}
				if ( 0 !== strpos( $bin, '%PDF' ) || strlen( $bin ) > 25 * MB_IN_BYTES ) {
					return chcs_err( 400, 'The signed PDF could not be saved.' );
				}
				$params = (array) $req->get_json_params();
				if ( function_exists( 'chcs_note_access_ok' ) && ! chcs_note_access_ok( (string) $req['noteKey'], $me, 'write' ) ) {
					return chcs_err( 403, 'You don\'t have access to write this note. Ask an administrator.' );
				}
				$times = $req['classic'] ? array() : chcs_note_times( $req );   // the old paper-style form has no visit times
				if ( is_wp_error( $times ) ) {
					return $times;
				}
				$case   = chcs_case_for_patient( $patient );
				$n      = chcs_rec_insert(
					'progressNotes',
					array(
						'userId'      => $me,
						'caseId'      => $case,
						'patientName' => $patient,
						'mrn'         => chcs_str( $req['mrn'], 40 ),
						'visitDate'   => $date,
						'noteKey'     => $key,
						'noteType'    => chcs_str( $req['noteType'], 80 ),
						'pages'       => max( 1, (int) $req['pages'] ),
						'status'      => 'submitted',
						'startTime'   => $times['startTime'] ?? '',
						'endTime'     => $times['endTime'] ?? '',
						'data'        => chcs_note_data( $params['data'] ?? array() ),
					)
				);
				$f = chcs_rec_insert( 'noteFiles', array( 'userId' => $me, 'noteId' => (int) $n['id'], 'name' => sanitize_file_name( chcs_str( $files[0]['name'] ?? 'Progress_Note.pdf', 150 ) ), 'mime' => 'application/pdf', 'size' => strlen( $bin ), 'data' => base64_encode( $bin ) ) );
				$n = chcs_rec_update( 'progressNotes', $n['id'], array( 'fileId' => (int) $f['id'], 'size' => strlen( $bin ) ) );
				$label = chcs_note_pub( $n )['noteTypeLabel'];
				if ( $asg ) {
					chcs_rec_update( 'noteAssignments', $asg['id'], array( 'status' => 'done', 'noteId' => (int) $n['id'], 'doneAt' => chcs_now_iso() ) );
					$n = chcs_rec_update( 'progressNotes', $n['id'], array( 'assignmentId' => (int) $asg['id'] ) );
					if ( (int) $asg['assignedBy'] !== $me ) {
						chcs_notify( $asg['assignedBy'], 'note', 'Assigned note done: ' . $patient, $label . ' · by ' . chcs_user_name( $me ), '#/notes' );
					}
				}
				foreach ( chcs_users_with( 'notes_review' ) as $rid ) {
					if ( (int) $rid !== $me ) {
						chcs_notify( $rid, 'note', 'New visit note: ' . $patient, $label . ' · ' . $date . ' · by ' . chcs_user_name( $me ), '#/notes' );
					}
				}
				if ( (int) $req['draftId'] ) {
					$dr = chcs_rec_get( 'noteDrafts', (int) $req['draftId'] );
					if ( $dr && (int) $dr['userId'] === $me ) {
						chcs_rec_delete( 'noteDrafts', $dr['id'] );
					}
				}
				chcs_audit( $me, 'notes.submit', $patient . ' · ' . $label . ' · ' . $date );
				return chcs_note_pub( $n );
			}
		);

		chcs_route(
			'GET',
			'/notes/(?P<id>\d+)/file',
			'user',
			function ( $req, $me ) {
				$n = chcs_rec_get( 'progressNotes', (int) $req['id'] );
				if ( ! $n || ( (int) $n['userId'] !== $me && ! chcs_can_review_notes( $me ) && ! chcs_can( $me, 'intake' ) ) ) {
					return chcs_err( 404, 'Note not found.' );
				}
				$fid = (int) ( $n['fileId'] ?? 0 );
				if ( $req['version'] ) {
					$ok = false;
					foreach ( (array) ( $n['versions'] ?? array() ) as $v ) {
						$ok = $ok || (int) $v['fileId'] === (int) $req['version'];
					}
					if ( ! $ok ) {
						return chcs_err( 404, 'That version was not found.' );
					}
					$fid = (int) $req['version'];
				}
				$f = chcs_rec_get( 'noteFiles', $fid );
				if ( ! $f ) {
					return chcs_err( 404, 'The PDF for this note is missing.' );
				}
				chcs_audit( $me, 'notes.file_view', $n['patientName'] . ' · ' . $n['visitDate'] );
				return array( 'name' => $f['name'], 'mime' => $f['mime'], 'data' => $f['data'] );
			}
		);

		/* ---- editing a submitted note: reviewers any note; the nurse their own note until it is reviewed */
		$can_edit = function ( $n, $me ) {
			if ( chcs_can_review_notes( $me ) ) {
				return true;
			}
			return (int) $n['userId'] === $me && in_array( $n['status'], array( 'submitted', 'returned' ), true ) && chcs_can( $me, 'assessment' );
		};
		chcs_route(
			'GET',
			'/notes/(?P<id>\d+)/data',
			'user',
			function ( $req, $me ) use ( $can_edit ) {
				$n = chcs_rec_get( 'progressNotes', (int) $req['id'] );
				$template = 'template' === $req['for'] && $n && ( (int) $n['userId'] === $me || chcs_can_review_notes( $me ) || chcs_can( $me, 'notes_assign' ) );
				if ( ! $n || ( ! $template && ! $can_edit( $n, $me ) ) ) {
					return chcs_err( 404, 'Note not found.' );
				}
				if ( empty( $n['data'] ) ) {
					return chcs_err( 400, 'This note was made with the classic form, so a template can\'t be made from it.' );
				}
				return array( 'id' => (int) $n['id'], 'noteKey' => $n['noteKey'], 'patientName' => $n['patientName'], 'visitDate' => $n['visitDate'], 'status' => $n['status'], 'userName' => chcs_user_name( $n['userId'] ), 'startTime' => $n['startTime'] ?? '', 'endTime' => $n['endTime'] ?? '', 'data' => $n['data'] );
			}
		);
		chcs_route(
			'POST',
			'/notes/(?P<id>\d+)/edit',
			'user',
			function ( $req, $me ) use ( $can_edit ) {
				$n = chcs_rec_get( 'progressNotes', (int) $req['id'] );
				if ( ! $n || ! $can_edit( $n, $me ) ) {
					return chcs_err( 404, 'Note not found.' );
				}
				$files = (array) $req['files'];
				if ( ! $files ) {
					return chcs_err( 400, 'The PDF is missing.' );
				}
				$bin = chcs_file_bytes( $files[0], $me );
				if ( is_wp_error( $bin ) ) {
					return $bin;
				}
				if ( 0 !== strpos( $bin, '%PDF' ) || strlen( $bin ) > 25 * MB_IN_BYTES ) {
					return chcs_err( 400, 'The PDF could not be saved.' );
				}
				$params   = (array) $req->get_json_params();
				$patient  = chcs_str( $req['patientName'], 100 );
				$date     = preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $req['visitDate'] ) ? (string) $req['visitDate'] : $n['visitDate'];
				$versions = isset( $n['versions'] ) && is_array( $n['versions'] ) ? $n['versions'] : array();
				$versions[] = array( 'fileId' => (int) $n['fileId'], 'at' => $n['editedAt'] ?? $n['createdAt'], 'by' => (int) ( $n['editedBy'] ?? $n['userId'] ) );
				$f        = chcs_rec_insert( 'noteFiles', array( 'userId' => (int) $n['userId'], 'noteId' => (int) $n['id'], 'name' => sanitize_file_name( chcs_str( $files[0]['name'] ?? 'Visit_Note.pdf', 150 ) ), 'mime' => 'application/pdf', 'size' => strlen( $bin ), 'data' => base64_encode( $bin ) ) );
				$owner    = (int) $n['userId'] === $me;
				$set      = array(
					'fileId'    => (int) $f['id'],
					'size'      => strlen( $bin ),
					'pages'     => max( 1, (int) $req['pages'] ),
					'data'      => chcs_note_data( $params['data'] ?? array() ),
					'editedBy'  => $me,
					'editedAt'  => chcs_now_iso(),
					'versions'  => array_slice( $versions, -20 ),
				);
				$times = chcs_note_times( $req );
				if ( is_wp_error( $times ) ) {
					return $times;
				}
				$set = array_merge( $set, $times );
				if ( $patient ) {
					$set['patientName'] = $patient;
					$set['caseId']      = chcs_case_for_patient( $patient );
				}
				$set['visitDate'] = $date;
				if ( $owner && 'returned' === $n['status'] ) {
					$set['status'] = 'submitted'; // corrected and sent again
				}
				$n     = chcs_rec_update( 'progressNotes', $n['id'], $set );
				$label = chcs_note_pub( $n )['noteTypeLabel'];
				if ( ! $owner ) {
					chcs_notify( $n['userId'], 'note', 'Your note was edited: ' . $n['patientName'], $label . ' · edited by ' . chcs_user_name( $me ), '#/notes?tab=mine' );
				} else {
					foreach ( chcs_users_with( 'notes_review' ) as $rid ) {
						if ( (int) $rid !== $me ) {
							chcs_notify( $rid, 'note', 'Note corrected: ' . $n['patientName'], $label . ' · ' . $n['visitDate'] . ' · by ' . chcs_user_name( $me ), '#/notes' );
						}
					}
				}
				chcs_audit( $me, 'notes.edit', $n['patientName'] . ' · ' . $label . ' · ' . $n['visitDate'] );
				return chcs_note_pub( $n );
			}
		);

		chcs_route(
			'POST',
			'/notes/(?P<id>\d+)/review',
			'notes_review',
			function ( $req, $me ) {
				$n = chcs_rec_get( 'progressNotes', (int) $req['id'] );
				if ( ! $n ) {
					return chcs_err( 404, 'Note not found.' );
				}
				$back    = 'return' === $req['action'];
				$comment = chcs_str( $req['comment'], 1000 );
				$admin   = 'admin' === chcs_user_type( $me );
				if ( 'returned' === $n['status'] && 'return' !== $req['action'] ) {
					// a sent-back note: only an administrator can still confirm it, or take the send-back back
					if ( ! $admin ) {
						return chcs_err( 403, 'This note was sent back. It waits for the nurse\'s correction; an administrator can still confirm it.' );
					}
					if ( 'reopen' === $req['action'] ) {
						$n = chcs_rec_update( 'progressNotes', $n['id'], array( 'status' => 'submitted', 'reviewedBy' => 0, 'reviewedAt' => '', 'reviewComment' => '' ) );
						chcs_notify( $n['userId'], 'note', 'No correction needed: ' . $n['patientName'], 'The send-back was withdrawn. You don\'t need to change the note.', '#/notes' );
						chcs_audit( $me, 'notes.reopen', $n['patientName'] . ' · ' . $n['visitDate'] );
						return chcs_note_pub( $n );
					}
					$n = chcs_rec_update( 'progressNotes', $n['id'], array( 'status' => 'reviewed', 'reviewedBy' => $me, 'reviewedAt' => chcs_now_iso(), 'reviewComment' => $comment ) );
					chcs_notify( $n['userId'], 'note', 'Note reviewed, no correction needed: ' . $n['patientName'], $comment ? $comment : 'You don\'t need to change the note.', '#/notes' );
					chcs_audit( $me, 'notes.review', $n['patientName'] . ' · ' . $n['visitDate'] . ' (confirmed after sending back)' );
					return chcs_note_pub( $n );
				}
				if ( $back && ! $comment ) {
					return chcs_err( 400, 'Say what needs to be corrected.' );
				}
				$n = chcs_rec_update( 'progressNotes', $n['id'], array( 'status' => $back ? 'returned' : 'reviewed', 'reviewedBy' => $me, 'reviewedAt' => chcs_now_iso(), 'reviewComment' => $comment ) );
				chcs_notify( $n['userId'], 'note', ( $back ? 'Correction needed: ' : 'Note reviewed: ' ) . $n['patientName'], $comment ? $comment : $n['visitDate'], '#/notes' );
				chcs_audit( $me, $back ? 'notes.return' : 'notes.review', $n['patientName'] . ' · ' . $n['visitDate'] );
				return chcs_note_pub( $n );
			}
		);

		/* ---- change only the visit times, from Submitted Notes (reviewers; the nurse while it is not reviewed) */
		chcs_route(
			'PATCH',
			'/notes/(?P<id>\d+)/times',
			'user',
			function ( $req, $me ) {
				$n = chcs_rec_get( 'progressNotes', (int) $req['id'] );
				if ( ! $n || ! ( chcs_can_review_notes( $me ) || ( (int) $n['userId'] === $me && 'reviewed' !== $n['status'] ) ) ) {
					return chcs_err( 404, 'Note not found.' );
				}
				$times = chcs_note_times( $req );
				if ( is_wp_error( $times ) ) {
					return $times;
				}
				$n = chcs_rec_update( 'progressNotes', $n['id'], $times );
				chcs_audit( $me, 'notes.times', $n['patientName'] . ' · ' . $n['visitDate'] . ' ' . $times['startTime'] . '-' . $times['endTime'] );
				if ( (int) $n['userId'] !== $me ) {
					chcs_notify( $n['userId'], 'note', 'Visit time changed: ' . $n['patientName'], $n['visitDate'] . ' ' . $times['startTime'] . '–' . $times['endTime'] . ' (by ' . chcs_user_name( $me ) . ')', '#/notes' );
				}
				return chcs_note_pub( $n );
			}
		);
		chcs_route(
			'DELETE',
			'/notes/(?P<id>\d+)',
			'delete_records',
			function ( $req, $me ) {
				$n = chcs_rec_get( 'progressNotes', (int) $req['id'] );
				if ( ! $n ) {
					return chcs_err( 404, 'Note not found.' );
				}
				if ( ! empty( $n['fileId'] ) ) {
					chcs_rec_delete( 'noteFiles', (int) $n['fileId'] );
				}
				foreach ( (array) ( $n['versions'] ?? array() ) as $v ) {
					chcs_rec_delete( 'noteFiles', (int) $v['fileId'] );
				}
				chcs_rec_delete( 'progressNotes', $n['id'] );
				chcs_audit( $me, 'notes.delete', $n['patientName'] . ' · ' . $n['visitDate'] );
				return array( 'ok' => true );
			}
		);

		/* The latest note for this patient (same note type), to start a follow-up from it. */
		chcs_route(
			'GET',
			'/notes/last',
			'assessment',
			function ( $req, $me ) {
				$name = strtolower( trim( (string) $req['patient'] ) );
				$key  = (string) $req['type'];
				if ( ! $name ) {
					return null;
				}
				foreach ( chcs_rec_query( 'progressNotes', array(), 3000 ) as $n ) {
					if ( strtolower( trim( $n['patientName'] ) ) === $name && ( ! $key || ( $n['noteKey'] ?? '' ) === $key ) && ! empty( $n['data'] ) ) {
						return array( 'id' => (int) $n['id'], 'visitDate' => $n['visitDate'], 'noteKey' => $n['noteKey'], 'userName' => chcs_user_name( $n['userId'] ), 'data' => $n['data'] );
					}
				}
				return null;
			}
		);

		chcs_route(
			'GET',
			'/notes/nurses',
			array( 'assessment', 'notes_assign' ),
			function () {
				$out = array();
				foreach ( chcs_portal_users( 'active' ) as $id ) {
					if ( chcs_can( $id, 'assessment' ) ) {
						$out[] = array( 'id' => (int) $id, 'name' => chcs_user_name( $id ), 'designation' => (string) get_user_meta( $id, 'chcs_designation', true ) );
					}
				}
				return $out;
			}
		);
		/* ---- notes in progress: saved on the server as they are filled in, so nothing is lost; removed when submitted */
		$draft_pub = function ( $d, $full = false ) {
			$o = array( 'id' => (int) $d['id'], 'noteKey' => $d['noteKey'], 'noteLabel' => chcs_note_label( $d['noteKey'] ), 'patientName' => $d['patientName'] ?? '', 'assignmentId' => (int) ( $d['assignmentId'] ?? 0 ), 'createdAt' => $d['createdAt'], 'updatedAt' => $d['updatedAt'] ?? $d['createdAt'] );
			if ( $full ) {
				$o['data'] = $d['data'] ?? array();
			}
			return $o;
		};
		$draft_in = function ( $req ) {
			$params = (array) $req->get_json_params();
			$data   = chcs_note_data( $params['data'] ?? array() );
			if ( ! $data && ! empty( $params['data'] ) ) {
				return chcs_err( 400, 'The note is too large to save in progress.' );
			}
			return array( 'patientName' => chcs_str( $req['patientName'], 100 ), 'data' => $data, 'assignmentId' => (int) $req['assignmentId'] );
		};
		chcs_route(
			'GET',
			'/notes/drafts',
			'assessment',
			function ( $req, $me ) use ( $draft_pub ) {
				$list = array_map( $draft_pub, chcs_rec_query( 'noteDrafts', array( 'owner' => $me ), 200 ) );
				usort( $list, function ( $a, $b ) { return strcmp( $b['updatedAt'], $a['updatedAt'] ); } );
				return $list;
			}
		);
		chcs_route(
			'GET',
			'/notes/drafts/(?P<id>\d+)',
			'assessment',
			function ( $req, $me ) use ( $draft_pub ) {
				$d = chcs_rec_get( 'noteDrafts', (int) $req['id'] );
				return $d && (int) $d['userId'] === $me ? $draft_pub( $d, true ) : chcs_err( 404, 'This note in progress was not found. It may have been submitted or discarded.' );
			}
		);
		chcs_route(
			'POST',
			'/notes/drafts',
			'assessment',
			function ( $req, $me ) use ( $draft_pub, $draft_in ) {
				if ( ! chcs_note_key_ok( (string) $req['noteKey'] ) ) {
					return chcs_err( 400, 'Unknown note.' );
				}
				$in = $draft_in( $req );
				if ( is_wp_error( $in ) ) {
					return $in;
				}
				return $draft_pub( chcs_rec_insert( 'noteDrafts', array_merge( $in, array( 'userId' => $me, 'noteKey' => (string) $req['noteKey'] ) ) ) );
			}
		);
		chcs_route(
			'PATCH',
			'/notes/drafts/(?P<id>\d+)',
			'assessment',
			function ( $req, $me ) use ( $draft_pub, $draft_in ) {
				$d = chcs_rec_get( 'noteDrafts', (int) $req['id'] );
				if ( ! $d || (int) $d['userId'] !== $me ) {
					return chcs_err( 404, 'This note in progress was not found.' );
				}
				$in = $draft_in( $req );
				if ( is_wp_error( $in ) ) {
					return $in;
				}
				return $draft_pub( chcs_rec_update( 'noteDrafts', $d['id'], $in ) );
			}
		);
		chcs_route(
			'DELETE',
			'/notes/drafts/(?P<id>\d+)',
			'assessment',
			function ( $req, $me ) {
				$d = chcs_rec_get( 'noteDrafts', (int) $req['id'] );
				if ( $d && (int) $d['userId'] === $me ) {
					chcs_rec_delete( 'noteDrafts', $d['id'] );
				}
				return array( 'ok' => true );
			}
		);
		/* ---- templates: personal, shared with every nurse, or with the nurses picked; one list per note type */
		chcs_route(
			'GET',
			'/notes/templates',
			array( 'assessment', 'notes_assign' ),
			function ( $req, $me ) {
				$key = (string) $req['type'];
				$all = chcs_can( $me, 'notes_assign' ) || chcs_can_review_notes( $me );
				$out = array();
				foreach ( chcs_rec_query( 'noteTemplates', array(), 2000 ) as $t ) {
					if ( ( (int) $t['userId'] === $me || ! empty( $t['shared'] ) || in_array( (int) $me, array_map( 'intval', (array) ( $t['sharedWith'] ?? array() ) ), true ) || $all ) && ( ! $key || $t['noteKey'] === $key ) ) {
						$out[] = chcs_template_pub( $t, $me );
					}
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
		chcs_route(
			'POST',
			'/notes/templates',
			array( 'assessment', 'notes_assign' ),
			function ( $req, $me ) {
				$name = chcs_str( $req['name'], 80 );
				$key  = (string) $req['noteKey'];
				if ( ! $name ) {
					return chcs_err( 400, 'Give the template a name.' );
				}
				if ( ! chcs_note_key_ok( $key ) ) {
					return chcs_err( 400, 'Choose the note (for example Optum Visit Note, Infusion or Wound Care) first.' );
				}
				$params = (array) $req->get_json_params();
				$data   = chcs_note_data( $params['data'] ?? array() );
				if ( ! $data && empty( $params['allowEmpty'] ) ) {
					return chcs_err( 400, 'The template is empty or too large.' );
				}
				$t = chcs_rec_insert( 'noteTemplates', array_merge( array( 'userId' => $me, 'name' => $name, 'noteKey' => $key, 'data' => $data ), chcs_template_share( $req ) ) );
				chcs_audit( $me, 'notes.template_save', $name . ' · ' . $key );
				return chcs_template_pub( $t, $me );
			}
		);
		chcs_route(
			'GET',
			'/notes/templates/(?P<id>\d+)',
			array( 'assessment', 'notes_assign' ),
			function ( $req, $me ) {
				$t = chcs_rec_get( 'noteTemplates', (int) $req['id'] );
				if ( ! $t || ! chcs_template_visible( $t, $me ) ) {
					return chcs_err( 404, 'Template not found.' );
				}
				return chcs_template_pub( $t, $me );
			}
		);
		chcs_route(
			'PATCH',
			'/notes/templates/(?P<id>\d+)',
			array( 'assessment', 'notes_assign' ),
			function ( $req, $me ) {
				$t = chcs_rec_get( 'noteTemplates', (int) $req['id'] );
				if ( ! $t || ( (int) $t['userId'] !== $me && ! chcs_can_review_notes( $me ) && ! chcs_can( $me, 'notes_assign' ) ) ) {
					return chcs_err( 404, 'Template not found.' );
				}
				$params = (array) $req->get_json_params();
				$set    = array();
				if ( isset( $params['name'] ) ) {
					$set['name'] = chcs_str( $params['name'], 80 );
					if ( ! $set['name'] ) {
						return chcs_err( 400, 'Give the template a name.' );
					}
				}
				if ( isset( $params['shared'] ) || isset( $params['sharedWith'] ) ) {
					$set = array_merge( $set, chcs_template_share( $req ) );
				}
				if ( isset( $params['data'] ) ) {
					$set['data'] = chcs_note_data( $params['data'] );
					if ( ! $set['data'] ) {
						return chcs_err( 400, 'The template is empty or too large.' );
					}
				}
				$t = chcs_rec_update( 'noteTemplates', $t['id'], $set );
				chcs_audit( $me, 'notes.template_update', $t['name'] );
				return chcs_template_pub( $t, $me );
			}
		);
		chcs_route(
			'DELETE',
			'/notes/templates/(?P<id>\d+)',
			array( 'assessment', 'notes_assign' ),
			function ( $req, $me ) {
				$t = chcs_rec_get( 'noteTemplates', (int) $req['id'] );
				if ( ! $t || ( (int) $t['userId'] !== $me && ! chcs_can_review_notes( $me ) && ! chcs_can( $me, 'notes_assign' ) ) ) {
					return chcs_err( 404, 'Template not found.' );
				}
				chcs_rec_delete( 'noteTemplates', $t['id'] );
				chcs_audit( $me, 'notes.template_delete', $t['name'] );
				return array( 'ok' => true );
			}
		);
	}
);
