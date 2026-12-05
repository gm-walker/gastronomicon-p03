import { describe, expect, test } from 'vitest';
import {
	canonicalPairingNames,
	canonicalPairingIds,
	buildPairingUrl,
	parsePairingSearch
} from './pairing-routes.js';

describe('pairing query routes', () => {
	test('builds repeated percent-encoded name parameters', () => {
		expect(buildPairingUrl('ingredient', ['Chili pepper', 'Tomato'])).toBe(
			'/pairing?ingredient=Chili%20pepper&ingredient=Tomato'
		);
	});

	test('canonically sorts names and IDs', () => {
		expect(canonicalPairingNames(['Tomato', 'Chili pepper', 'Olive']))
			.toEqual(['Chili pepper', 'Olive', 'Tomato']);
		expect(canonicalPairingIds([12, 3, 7])).toEqual([3, 7, 12]);
	});

	test('parses repeated name and ID parameters', () => {
		expect(parsePairingSearch(new URLSearchParams([
			['ingredient', 'Tomato'],
			['ingredient', 'Basil']
		]))).toEqual({ type: 'names', values: ['Tomato', 'Basil'] });
		expect(parsePairingSearch(new URLSearchParams([
			['ingredientId', '12'],
			['ingredientId', '3']
		]))).toEqual({ type: 'ids', values: [12, 3] });
	});

	test('rejects mixed, duplicate, and incomplete parameters', () => {
		expect(parsePairingSearch(new URLSearchParams([
			['ingredient', 'Tomato'],
			['ingredientId', '1']
		])).type).toBe('invalid');
		expect(parsePairingSearch(new URLSearchParams([
			['ingredient', 'Tomato'],
			['ingredient', 'Tomato']
		])).type).toBe('invalid');
		expect(parsePairingSearch(new URLSearchParams([
			['ingredientId', '1']
		])).type).toBe('invalid');
	});
});
