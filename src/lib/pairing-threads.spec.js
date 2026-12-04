import { expect, test } from 'vitest';
import { prioritizeExactPairThreads } from './pairing-threads.js';

test('prioritizes threads containing exactly the pair and preserves order within groups', () => {
	const newerThreadWithExtraIngredient = {
		id: 'thread-with-extra-ingredient',
		ingredients: [{ id: 1 }, { id: 2 }, { id: 3 }]
	};
	const olderExactPairThread = {
		id: 'older-exact-pair-thread',
		ingredients: [{ id: 1 }, { id: 2 }]
	};
	const newerExactPairThread = {
		id: 'newer-exact-pair-thread',
		ingredients: [{ id: 2 }, { id: 1 }]
	};
	const threads = [newerThreadWithExtraIngredient, olderExactPairThread, newerExactPairThread];

	const prioritizedThreads = prioritizeExactPairThreads(threads, 1, 2);

	expect(prioritizedThreads).toEqual([
		olderExactPairThread,
		newerExactPairThread,
		newerThreadWithExtraIngredient
	]);
	expect(threads[0]).toBe(newerThreadWithExtraIngredient);
});
