<?php
/**
 * Visit Note templates and forms: uploaded PDF forms (filled on the phone, printed on the original PDF),
 * and template assignments (the office sends a note, with a template and the patient, to a nurse).
 *
 * @package chcs-portal
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function chcs_template_visible( $t, $me ) {
	if ( (int) $t['userId'] === $me || ! empty( $t['shared'] ) || in_array( (int) $me, array_map( 'intval', (array) ( $t['sharedWith'] ?? array() ) ), true ) || chcs_can_review_notes( $me ) || chcs_can( $me, 'notes_assign' ) ) {
		return true;
	}
	foreach ( chcs_rec_query( 'noteAssignments', array( 'owner' => $me ), 500 ) as $a ) {
		if ( (int) ( $a['templateId'] ?? 0 ) === (int) $t['id'] ) {
			return true;
		}
	}
	return false;
}

function chcs_template_pub( $t, $me ) {
	$t['userName']  = chcs_user_name( $t['userId'] );
	$t['mine']      = (int) $t['userId'] === (int) $me;
	$t['noteLabel'] = chcs_note_label( $t['noteKey'] );
	$t['sharedWith']  = array_values( array_map( 'intval', (array) ( $t['sharedWith'] ?? array() ) ) );
	$t['sharedNames'] = array_map( 'chcs_user_name', $t['sharedWith'] );
	return $t;
}

/** Template sharing: nobody else, every nurse, or the nurses picked (portal users who write visit notes). */
function chcs_template_share( $req ) {
	$ids = array_values( array_unique( array_filter( array_map( 'intval', (array) $req['sharedWith'] ), function ( $id ) {
		return $id && chcs_is_portal_user( $id ) && chcs_can( $id, 'assessment' );
	} ) ) );
	return array( 'shared' => ! $ids && ! empty( $req['shared'] ), 'sharedWith' => $ids );
}

function chcs_form_pub( $f ) {
	unset( $f['data'] );
	$f['userName'] = chcs_user_name( $f['userId'] );
	$f['key']      = 'pdf:' . $f['id'];
	return $f;
}

function chcs_assignment_pub( $a ) {
	$a['userName']       = chcs_user_name( $a['userId'] );
	$a['assignedByName'] = chcs_user_name( $a['assignedBy'] );
	$a['noteLabel']      = chcs_note_label( $a['noteKey'] );
	$t                   = ! empty( $a['templateId'] ) ? chcs_rec_get( 'noteTemplates', (int) $a['templateId'] ) : null;
	$a['templateName']   = $t ? $t['name'] : '';
	return $a;
}

/** Field list of an uploaded form, as read in the browser: name, type, label, page, rect, options, step. */
function chcs_form_schema( $s ) {
	if ( ! is_array( $s ) ) {
		return array();
	}
	$json = wp_json_encode( $s );
	return strlen( (string) $json ) > 300000 ? array() : $s;
}

add_action(
	'rest_api_init',
	function () {

		/* ---- uploaded PDF forms */
		chcs_route(
			'GET',
			'/notes/forms',
			array( 'assessment', 'notes_assign', 'notes_review' ),
			function ( $req, $me ) {
				$list = array_map( 'chcs_form_pub', chcs_rec_query( 'noteForms', array(), 500 ) );
				usort(
					$list,
					function ( $a, $b ) {
						return strcasecmp( $a['name'], $b['name'] );
					}
				);
				return $list;
			}
		);
		chcs_route(
			'GET',
			'/notes/forms/(?P<id>\d+)/file',
			array( 'assessment', 'notes_assign', 'notes_review' ),
			function ( $req, $me ) {
				$f = chcs_rec_get( 'noteForms', (int) $req['id'] );
				if ( ! $f ) {
					return chcs_err( 404, 'Form not found.' );
				}
				$file = chcs_rec_get( 'noteFormFiles', (int) ( $f['fileId'] ?? 0 ) );
				if ( ! $file ) {
					return chcs_err( 404, 'The PDF for this form is missing.' );
				}
				return array( 'name' => $f['fileName'], 'mime' => 'application/pdf', 'data' => $file['data'] );
			}
		);
		chcs_route(
			'POST',
			'/notes/forms',
			'notes_assign',
			function ( $req, $me ) {
				$name = chcs_str( $req['name'], 100 );
				if ( ! $name ) {
					return chcs_err( 400, 'Give the form a name.' );
				}
				$file = (array) $req['file'];
				$bin  = chcs_file_bytes( $file, $me );
				if ( is_wp_error( $bin ) ) {
					return $bin;
				}
				if ( 0 !== strpos( $bin, '%PDF' ) || strlen( $bin ) > 8 * MB_IN_BYTES ) {
					return chcs_err( 400, 'Upload a PDF file (8 MB or smaller).' );
				}
				$params = (array) $req->get_json_params();
				$f      = chcs_rec_insert(
					'noteForms',
					array(
						'userId'   => $me,
						'name'     => $name,
						'desc'     => chcs_str( $req['desc'], 300 ),
						'fileName' => sanitize_file_name( chcs_str( $file['name'] ?? 'form.pdf', 150 ) ),
						'size'     => strlen( $bin ),
						'pages'    => max( 1, (int) $req['pages'] ),
						'schema'   => chcs_form_schema( $params['schema'] ?? array() ),
					)
				);
				$file   = chcs_rec_insert( 'noteFormFiles', array( 'userId' => $me, 'formId' => (int) $f['id'], 'data' => base64_encode( $bin ) ) );
				$f      = chcs_rec_update( 'noteForms', $f['id'], array( 'fileId' => (int) $file['id'] ) );
				chcs_audit( $me, 'notes.form_upload', $name );
				return chcs_form_pub( $f );
			}
		);
		chcs_route(
			'PATCH',
			'/notes/forms/(?P<id>\d+)',
			'notes_assign',
			function ( $req, $me ) {
				$f = chcs_rec_get( 'noteForms', (int) $req['id'] );
				if ( ! $f ) {
					return chcs_err( 404, 'Form not found.' );
				}
				$params = (array) $req->get_json_params();
				$set    = array();
				if ( isset( $params['name'] ) ) {
					$set['name'] = chcs_str( $params['name'], 100 );
					if ( ! $set['name'] ) {
						return chcs_err( 400, 'Give the form a name.' );
					}
				}
				if ( isset( $params['desc'] ) ) {
					$set['desc'] = chcs_str( $params['desc'], 300 );
				}
				if ( isset( $params['schema'] ) ) {
					$set['schema'] = chcs_form_schema( $params['schema'] );
				}
				$f = chcs_rec_update( 'noteForms', $f['id'], $set );
				chcs_audit( $me, 'notes.form_update', $f['name'] );
				return chcs_form_pub( $f );
			}
		);
		chcs_route(
			'DELETE',
			'/notes/forms/(?P<id>\d+)',
			'notes_assign',
			function ( $req, $me ) {
				$f = chcs_rec_get( 'noteForms', (int) $req['id'] );
				if ( ! $f ) {
					return chcs_err( 404, 'Form not found.' );
				}
				$key = 'pdf:' . $f['id'];
				foreach ( chcs_rec_query( 'noteTemplates', array( 'status' => $key ), 2000 ) as $t ) {
					chcs_rec_delete( 'noteTemplates', $t['id'] );
				}
				foreach ( chcs_rec_query( 'noteAssignments', array( 'status' => 'assigned' ), 2000 ) as $a ) {
					if ( $a['noteKey'] === $key ) {
						chcs_rec_delete( 'noteAssignments', $a['id'] );
					}
				}
				if ( ! empty( $f['fileId'] ) ) {
					chcs_rec_delete( 'noteFormFiles', (int) $f['fileId'] );
				}
				chcs_rec_delete( 'noteForms', $f['id'] );
				chcs_audit( $me, 'notes.form_delete', $f['name'] );
				return array( 'ok' => true );
			}
		);

		/* ---- assignments: a note (with an optional template) for a nurse to complete */
		chcs_route(
			'GET',
			'/notes/assignments',
			'user',
			function ( $req, $me ) {
				if ( 'all' === $req['scope'] ) {
					if ( ! chcs_can( $me, 'notes_assign' ) ) {
						return chcs_err( 403, 'No access.' );
					}
					$list = chcs_rec_query( 'noteAssignments', array(), 2000 );
				} else {
					$list = chcs_rec_query( 'noteAssignments', array( 'owner' => $me ), 500 );
				}
				usort(
					$list,
					function ( $a, $b ) {
						return strcmp( ( 'assigned' === $a['status'] ? '0' : '1' ) . $a['visitDate'], ( 'assigned' === $b['status'] ? '0' : '1' ) . $b['visitDate'] );
					}
				);
				return array_map( 'chcs_assignment_pub', $list );
			}
		);
		chcs_route(
			'POST',
			'/notes/assignments',
			'notes_assign',
			function ( $req, $me ) {
				$key = (string) $req['noteKey'];
				if ( ! chcs_note_key_ok( $key ) ) {
					return chcs_err( 400, 'Choose the note.' );
				}
				$tid = (int) $req['templateId'];
				if ( $tid ) {
					$t = chcs_rec_get( 'noteTemplates', $tid );
					if ( ! $t || $t['noteKey'] !== $key ) {
						return chcs_err( 400, 'That template belongs to a different note.' );
					}
				}
				$users = array_values( array_unique( array_map( 'intval', (array) $req['userIds'] ) ) );
				$users = array_filter(
					$users,
					function ( $u ) {
						return chcs_is_portal_user( $u ) && chcs_can( $u, 'assessment' );
					}
				);
				if ( ! $users ) {
					return chcs_err( 400, 'Choose who should complete the note (staff who can write visit notes).' );
				}
				$d     = function ( $v ) {
					return preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $v ) ? (string) $v : '';
				};
				$date  = $d( $req['visitDate'] ) ? $d( $req['visitDate'] ) : chcs_today();
				$label = chcs_note_label( $key );
				$out   = array();
				foreach ( $users as $uid ) {
					$a     = chcs_rec_insert(
						'noteAssignments',
						array(
							'userId'       => $uid,
							'assignedBy'   => $me,
							'noteKey'      => $key,
							'templateId'   => $tid,
							'patientName'  => chcs_str( $req['patientName'], 100 ),
							'visitDate'    => $date,
							'dueDate'      => $d( $req['dueDate'] ),
							'instructions' => chcs_str( $req['instructions'], 500 ),
							'status'       => 'assigned',
						)
					);
					$out[] = chcs_assignment_pub( $a );
					chcs_notify( $uid, 'note', 'Visit note assigned: ' . $label, ( $a['patientName'] ? $a['patientName'] . ' · ' : '' ) . $date, '#/assessment' );
					$u = get_userdata( $uid );
					if ( $u ) {
						chcs_mail( 'note_assigned', $u->user_email, 'Visit note assigned to you', "Hi {$u->display_name},\n\n" . chcs_user_name( $me ) . " assigned you a {$label}" . ( $a['patientName'] ? " for {$a['patientName']}" : '' ) . " (visit {$date}" . ( $a['dueDate'] ? ", due {$a['dueDate']}" : '' ) . ").\n\n" . ( $a['instructions'] ? $a['instructions'] . "\n\n" : '' ) . 'Open the CHCS Portal → Visit Note to complete it: ' . chcs_portal_url( 'assessment' ) );
					}
				}
				chcs_audit( $me, 'notes.assign', $label . ' → ' . implode( ', ', array_map( 'chcs_user_name', $users ) ) );
				return $out;
			}
		);
		chcs_route(
			'DELETE',
			'/notes/assignments/(?P<id>\d+)',
			'user',
			function ( $req, $me ) {
				$a = chcs_rec_get( 'noteAssignments', (int) $req['id'] );
				if ( ! $a || ( ! chcs_can( $me, 'notes_assign' ) ) ) {
					return chcs_err( 404, 'Assignment not found.' );
				}
				chcs_rec_delete( 'noteAssignments', $a['id'] );
				if ( 'assigned' === $a['status'] ) {
					chcs_notify( $a['userId'], 'note', 'Visit note assignment removed', chcs_note_label( $a['noteKey'] ) . ( $a['patientName'] ? ' · ' . $a['patientName'] : '' ), '#/assessment' );
				}
				chcs_audit( $me, 'notes.assign_delete', chcs_note_label( $a['noteKey'] ) . ' · ' . chcs_user_name( $a['userId'] ) );
				return array( 'ok' => true );
			}
		);
	}
);
