<?php
/**
 * Uploads in small pieces. Firewalls and hosts in front of WordPress (chcsny.com uses Sucuri) refuse
 * request bodies over about 1 MB, so the app sends each file as base64 chunks of ~300 KB and then
 * refers to it by its upload key.
 *
 * @package chcs-portal
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Reassemble an upload (and remove its pieces). Returns the file bytes or WP_Error. */
function chcs_take_upload( $key, $uid ) {
	global $wpdb;
	$key = preg_replace( '/[^a-f0-9]/', '', strtolower( (string) $key ) );
	if ( strlen( $key ) < 16 ) {
		return chcs_err( 400, 'Upload not found. Please try again.' );
	}
	$chunks = array_values(
		array_filter(
			chcs_rec_query( 'uploadChunks', array( 'owner' => (int) $uid ), 500, 'ASC' ),
			function ( $c ) use ( $key ) {
				return ( $c['key'] ?? '' ) === $key;
			}
		)
	);
	if ( ! $chunks ) {
		return chcs_err( 400, 'Upload not found. Please try again.' );
	}
	usort(
		$chunks,
		function ( $a, $b ) {
			return (int) $a['index'] - (int) $b['index'];
		}
	);
	$total = (int) $chunks[0]['total'];
	if ( count( $chunks ) !== $total ) {
		return chcs_err( 400, 'Part of the upload is missing. Please try again.' );
	}
	$b64 = '';
	foreach ( $chunks as $i => $c ) {
		if ( (int) $c['index'] !== $i ) {
			return chcs_err( 400, 'Part of the upload is missing. Please try again.' );
		}
		$b64 .= $c['data'];
	}
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . chcs_table() . " WHERE type = 'uploadChunks' AND id IN (" . implode( ',', array_fill( 0, count( $chunks ), '%d' ) ) . ')', wp_list_pluck( $chunks, 'id' ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
	$bin = base64_decode( strtr( $b64, '-_', '+/' ), true ); // the app sends web-safe base64.
	return false === $bin || '' === $bin ? chcs_err( 400, 'The upload was damaged. Please try again.' ) : $bin;
}

/** File bytes from a request file entry: { upload: key } (pieces) or { data: base64 } (small files). */
function chcs_file_bytes( $f, $uid ) {
	if ( ! empty( $f['upload'] ) ) {
		return chcs_take_upload( $f['upload'], $uid );
	}
	$bin = base64_decode( strtr( preg_replace( '/^data:[^,]*,/', '', (string) ( $f['data'] ?? '' ) ), '-_', '+/' ), true );
	return false === $bin || '' === $bin ? chcs_err( 400, 'The file could not be read.' ) : $bin;
}

add_action(
	'rest_api_init',
	function () {
		chcs_route(
			'POST',
			'/uploads',
			'user',
			function ( $req, $me ) {
				global $wpdb;
				$key   = preg_replace( '/[^a-f0-9]/', '', strtolower( (string) $req['key'] ) );
				$index = (int) $req['index'];
				$total = (int) $req['total'];
				$data  = (string) $req['data'];
				if ( strlen( $key ) < 16 || $index < 0 || $total < 1 || $total > 60 || $index >= $total || '' === $data || strlen( $data ) > 700000 || ! preg_match( '~^[A-Za-z0-9+/_=-]+$~', $data ) ) {
					return chcs_err( 400, 'Upload piece rejected.' );
				}
				if ( 0 === $index ) {
					// Forget pieces of uploads that were never finished (older than 6 hours).
					$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . chcs_table() . " WHERE type = 'uploadChunks' AND owner_id = %d AND created_at < %s", $me, gmdate( 'Y-m-d H:i:s', time() - 6 * HOUR_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
				}
				chcs_rec_insert( 'uploadChunks', array( 'userId' => $me, 'key' => $key, 'index' => $index, 'total' => $total, 'data' => $data ) );
				return array( 'ok' => true );
			}
		);
	}
);
