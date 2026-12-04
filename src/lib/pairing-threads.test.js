import { describe, expect, it } from 'vitest';
import { averageThreadRating } from './pairing-threads.js';

describe('averageThreadRating', () => {
	it('averages rated threads and excludes unrated threads', () => {
		expect(
			averageThreadRating([{ rating: 4 }, { rating: null }, { rating: 3 }])
		).toBe(3.5);
	});

	it('returns null when no threads are rated', () => {
		expect(averageThreadRating([{ rating: null }, { rating: null }])).toBeNull();
	});
});
