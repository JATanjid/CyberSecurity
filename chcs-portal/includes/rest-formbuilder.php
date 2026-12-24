<?php
/**
 * Form Builder (administrators): forms made in the portal ("form:ID" notes), edited versions of the built-in designed
 * notes, and who may write each note type and see its submitted notes.
 *
 * @package chcs-portal
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Built-in notes whose questions the builder may change (their PDF is drawn from the questions). */
function chcs_builder_editable() {
	return array( 'soc', 'reassess', 'child', 'nurse_visit' );
}

function chcs_is_admin_user( $uid ) {
	return 'admin' === chcs_user_type( $uid );
}

/** A form definition from the builder, with its steps kept as given (validated for size and shape only). */
function chcs_builder_steps( $steps ) {
	if ( ! is_array( $steps ) || ! $steps ) {
		return chcs_err( 400, 'Add at least one step with a question.' );
	}
	$json = wp_json_encode( $steps );
	if ( strlen( (string) $json ) > 400000 ) {
		return chcs_err( 400, 'The form is too large.' );
	}
	foreach ( $steps as $st ) {
		if ( ! is_array( $st ) || ! isset( $st['items'] ) || ! is_array( $st['items'] ) ) {
			return chcs_err( 400, 'Each step needs a list of questions.' );
		}
	}
	return array_values( $steps );
}

/** Who may write / see each note type: { key: { write: [designations], view: [designations] } }; empty list = everyone allowed. */
function chcs_note_access() {
	$a = get_option( 'chcs_note_access', array() );
	return is_array( $a ) ? $a : array();
}

function chcs_note_access_ok( $key, $uid, $what ) {
	if ( chcs_is_admin_user( $uid ) ) {
		return true;
	}
	$a    = chcs_note_access();
	$list = isset( $a[ $key ][ $what ] ) ? (array) $a[ $key ][ $what ] : array();
	if ( ! $list ) {
		return true;
	}
	return in_array( (string) get_user_meta( $uid, 'chcs_designation', true ), $list, true );
}

function chcs_formdef_pub( $f ) {
	return array(
		'id'        => (int) $f['id'],
		'key'       => 'form:' . (int) $f['id'],
		'name'      => $f['name'],
		'desc'      => $f['desc'] ?? '',
		'steps'     => $f['steps'] ?? array(),
		'active'    => ! isset( $f['active'] ) || ! empty( $f['active'] ),
		'updatedAt' => $f['updatedAt'] ?? $f['createdAt'],
		'byName'    => ! empty( $f['userId'] ) ? chcs_user_name( $f['userId'] ) : '',
	);
}

add_action(
	'rest_api_init',
	function () {
		/* everything the note screens need: built forms, edited built-in notes, access rules */
		chcs_route(
			'GET',
			'/forms/builder',
			'user',
			function ( $req, $me ) {
				$ov = get_option( 'chcs_form_overrides', array() );
				return array(
					'forms'     => array_map( 'chcs_formdef_pub', chcs_rec_query( 'formDefs', array(), 500 ) ),
					'overrides' => is_array( $ov ) ? $ov : array(),
					'access'    => chcs_note_access(),
					'editable'  => chcs_builder_editable(),
				);
			}
		);
		$admin_only = function ( $me ) {
			return chcs_is_admin_user( $me ) ? null : chcs_err( 403, 'Only administrators can use the Form Builder.' );
		};
		chcs_route(
			'POST',
			'/forms/builder',
			'user',
			function ( $req, $me ) use ( $admin_only ) {
				$no = $admin_only( $me );
				if ( $no ) {
					return $no;
				}
				$name = chcs_str( $req['name'], 80 );
				if ( ! $name ) {
					return chcs_err( 400, 'Give the form a name.' );
				}
				$params = (array) $req->get_json_params();
				$steps  = chcs_builder_steps( $params['steps'] ?? array() );
				if ( is_wp_error( $steps ) ) {
					return $steps;
				}
				$f = chcs_rec_insert( 'formDefs', array( 'userId' => $me, 'name' => $name, 'desc' => chcs_str( $req['desc'], 300 ), 'steps' => $steps, 'active' => true ) );
				chcs_audit( $me, 'forms.create', $name );
				return chcs_formdef_pub( $f );
			}
		);
		chcs_route(
			'PATCH',
			'/forms/builder/(?P<id>\d+)',
			'user',
			function ( $req, $me ) use ( $admin_only ) {
				$no = $admin_only( $me );
				if ( $no ) {
					return $no;
				}
				$f = chcs_rec_get( 'formDefs', (int) $req['id'] );
				if ( ! $f ) {
					return chcs_err( 404, 'Form not found.' );
				}
				$params = (array) $req->get_json_params();
				$set    = array( 'userId' => $me );
				if ( isset( $params['name'] ) ) {
					$set['name'] = chcs_str( $params['name'], 80 );
					if ( ! $set['name'] ) {
						return chcs_err( 400, 'Give the form a name.' );
					}
				}
				if ( isset( $params['desc'] ) ) {
					$set['desc'] = chcs_str( $params['desc'], 300 );
				}
				if ( isset( $params['active'] ) ) {
					$set['active'] = ! empty( $params['active'] );
				}
				if ( isset( $params['steps'] ) ) {
					$steps = chcs_builder_steps( $params['steps'] );
					if ( is_wp_error( $steps ) ) {
						return $steps;
					}
					$set['steps'] = $steps;
				}
				$f = chcs_rec_update( 'formDefs', $f['id'], $set );
				chcs_audit( $me, 'forms.update', $f['name'] );
				return chcs_formdef_pub( $f );
			}
		);
		chcs_route(
			'DELETE',
			'/forms/builder/(?P<id>\d+)',
			'user',
			function ( $req, $me ) use ( $admin_only ) {
				$no = $admin_only( $me );
				if ( $no ) {
					return $no;
				}
				$f = chcs_rec_get( 'formDefs', (int) $req['id'] );
				if ( $f ) {
					chcs_rec_delete( 'formDefs', $f['id'] );
					chcs_audit( $me, 'forms.delete', $f['name'] );
				}
				return array( 'ok' => true );
			}
		);
		/* edited questions of a built-in note (save), or back to the original (delete) */
		chcs_route(
			'PUT',
			'/forms/overrides/(?P<key>[a-z_]+)',
			'user',
			function ( $req, $me ) use ( $admin_only ) {
				$no = $admin_only( $me );
				if ( $no ) {
					return $no;
				}
				$key = (string) $req['key'];
				if ( ! in_array( $key, chcs_builder_editable(), true ) ) {
					return chcs_err( 400, 'This note prints on a fixed form, so its questions can\'t be changed here.' );
				}
				$params = (array) $req->get_json_params();
				$steps  = chcs_builder_steps( $params['steps'] ?? array() );
				if ( is_wp_error( $steps ) ) {
					return $steps;
				}
				$ov         = get_option( 'chcs_form_overrides', array() );
				$ov         = is_array( $ov ) ? $ov : array();
				$ov[ $key ] = array( 'steps' => $steps, 'updatedAt' => chcs_now_iso(), 'byName' => chcs_user_name( $me ) );
				update_option( 'chcs_form_overrides', $ov, false );
				chcs_audit( $me, 'forms.override', $key );
				return $ov[ $key ];
			}
		);
		chcs_route(
			'DELETE',
			'/forms/overrides/(?P<key>[a-z_]+)',
			'user',
			function ( $req, $me ) use ( $admin_only ) {
				$no = $admin_only( $me );
				if ( $no ) {
					return $no;
				}
				$ov = get_option( 'chcs_form_overrides', array() );
				if ( is_array( $ov ) && isset( $ov[ (string) $req['key'] ] ) ) {
					unset( $ov[ (string) $req['key'] ] );
					update_option( 'chcs_form_overrides', $ov, false );
					chcs_audit( $me, 'forms.override_reset', (string) $req['key'] );
				}
				return array( 'ok' => true );
			}
		);
		/* who may write each note type and see its submitted notes */
		chcs_route(
			'PUT',
			'/notes/access',
			'user',
			function ( $req, $me ) use ( $admin_only ) {
				$no = $admin_only( $me );
				if ( $no ) {
					return $no;
				}
				$params = (array) $req->get_json_params();
				$out    = array();
				foreach ( (array) ( $params['access'] ?? array() ) as $key => $rule ) {
					if ( ! chcs_note_key_ok( (string) $key ) ) {
						continue;
					}
					$clean = function ( $l ) {
						return array_values( array_unique( array_filter( array_map( function ( $x ) { return chcs_str( $x, 60 ); }, (array) $l ) ) ) );
					};
					$out[ (string) $key ] = array( 'write' => $clean( $rule['write'] ?? array() ), 'view' => $clean( $rule['view'] ?? array() ) );
				}
				update_option( 'chcs_note_access', $out, false );
				chcs_audit( $me, 'notes.access' );
				return $out;
			}
		);
	}
);
