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
	return (bool) ( preg_match( '/^pdf:(\d+)$/', $key, $m ) && chcs_rec_get( 'noteForms', (int) $m[1] ) );
}

function chcs_note_label( $key, $fallback = 'Visit Note' ) {
	$types = chcs_note_types();
	if ( isset( $types[ $key ] ) ) {
		return $types[ $key ];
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

function chcs_note_pub( $n ) {
	$n['userName']       = chcs_user_name( $n['userId'] );
	$n['designation']    = (string) get_user_meta( $n['userId'], 'chcs_designation', true );
	$n['noteTypeLabel']  = chcs_note_label( $n['noteKey'] ?? '', $n['noteType'] ?? 'Visit Note' );
	$n['reviewedByName'] = ! empty( $n['reviewedBy'] ) ? chcs_user_name( $n['reviewedBy'] ) : '';
	$submitted           = substr( (string) $n['createdAt'], 0, 10 );
	$n['late']           = $n['visitDate'] && $submitted && strtotime( $submitted ) - strtotime( $n['visitDate'] ) > DAY_IN_SECONDS; // more than 24 h after the visit day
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
	return strlen( (string) $json ) > 400000 ? array() : $data;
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
				$f = chcs_rec_get( 'noteFiles', (int) ( $n['fileId'] ?? 0 ) );
				if ( ! $f ) {
					return chcs_err( 404, 'The PDF for this note is missing.' );
				}
				chcs_audit( $me, 'notes.file_view', $n['patientName'] . ' · ' . $n['visitDate'] );
				return array( 'name' => $f['name'], 'mime' => $f['mime'], 'data' => $f['data'] );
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
				if ( $back && ! $comment ) {
					return chcs_err( 400, 'Say what needs to be corrected.' );
				}
				$n = chcs_rec_update( 'progressNotes', $n['id'], array( 'status' => $back ? 'returned' : 'reviewed', 'reviewedBy' => $me, 'reviewedAt' => chcs_now_iso(), 'reviewComment' => $comment ) );
				chcs_notify( $n['userId'], 'note', ( $back ? 'Correction needed: ' : 'Note reviewed: ' ) . $n['patientName'], $comment ? $comment : $n['visitDate'], '#/notes' );
				chcs_audit( $me, $back ? 'notes.return' : 'notes.review', $n['patientName'] . ' · ' . $n['visitDate'] );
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

		/* ---- templates: personal, or shared with every nurse; one list per note type */
		chcs_route(
			'GET',
			'/notes/templates',
			array( 'assessment', 'notes_assign' ),
			function ( $req, $me ) {
				$key = (string) $req['type'];
				$all = chcs_can( $me, 'notes_assign' ) || chcs_can_review_notes( $me );
				$out = array();
				foreach ( chcs_rec_query( 'noteTemplates', array(), 2000 ) as $t ) {
					if ( ( (int) $t['userId'] === $me || ! empty( $t['shared'] ) || $all ) && ( ! $key || $t['noteKey'] === $key ) ) {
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
				if ( ! $data ) {
					return chcs_err( 400, 'The template is empty or too large.' );
				}
				$t = chcs_rec_insert( 'noteTemplates', array( 'userId' => $me, 'name' => $name, 'noteKey' => $key, 'shared' => ! empty( $req['shared'] ), 'data' => $data ) );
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
				if ( isset( $params['shared'] ) ) {
					$set['shared'] = ! empty( $params['shared'] );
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
