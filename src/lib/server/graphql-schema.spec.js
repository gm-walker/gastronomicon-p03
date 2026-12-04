import { graphql } from 'graphql';
import { expect, test } from 'vitest';
import {
	ingredient,
	ingredientTaste,
	ingredientThread,
	thread as threadTable
} from './db/schema.js';
import { schema } from './graphql-schema.js';

test('queries ingredient enum values and their associated tastes and seasons', async () => {
	/** @param {object} table */
	const rowsFor = (table) => {
		if (table === ingredient) {
			return [
				{
					id: 1,
					name: 'Tomato',
					volume: 'moderate',
					weight: 'light-medium',
					region: 'Mediterranean'
				}
			];
		}
		if (table === ingredientTaste) return [{ value: 'sour' }];
		return [{ value: 'summer' }];
	};
	/** @param {object} table */
	const from = (table) => ({
		orderBy: () => rowsFor(table),
		where: () => rowsFor(table)
	});
	const db = {
		select: () => ({ from })
	};

	const result = await graphql({
		schema,
		source: '{ ingredients { name volume weight tastes seasons } }',
		contextValue: { db }
	});

	expect(result.errors).toBeUndefined();
	expect(result.data).toEqual({
		ingredients: [
			{
				name: 'Tomato',
				volume: 'MODERATE',
				weight: 'LIGHT_MEDIUM',
				tastes: ['SOUR'],
				seasons: ['SUMMER']
			}
		]
	});
});

test('requires a signed-in user to create a thread', async () => {
	const result = await graphql({
		schema,
		source: 'mutation { createThread(content: "Hello", ingredientIds: [1, 2]) { id } }',
		contextValue: { db: {}, session: null }
	});

	expect(result.errors?.[0]?.message).toBe('Authentication required');
	expect(result.errors?.[0]?.extensions.code).toBe('UNAUTHENTICATED');
});

test('resolves related threads and ingredients through ingredientThread links', async () => {
	const tomato = {
		id: 1,
		name: 'Tomato',
		volume: 'moderate',
		weight: 'light-medium',
		region: 'Mediterranean'
	};
	const thread = { id: 'thread-1', content: 'Tomato and basil' };
	const db = {
		select: () => ({
			from: (/** @type {object} */ table) => ({
				where: () => ({
					limit: () => (table === ingredient ? [tomato] : [thread])
				}),
				innerJoin: (/** @type {object} */ joinedTable) => ({
					where: () => {
						if (table === ingredientThread && joinedTable === threadTable) {
							return [{ thread }];
						}
						return [{ ingredient: tomato }];
					}
				})
			})
		})
	};

	const result = await graphql({
		schema,
		source: `
			{
				ingredient(id: 1) { threads { id } }
				thread(id: "thread-1") { ingredients { id name } }
			}
		`,
		contextValue: { db }
	});

	expect(result.errors).toBeUndefined();
	expect(result.data).toEqual({
		ingredient: { threads: [{ id: 'thread-1' }] },
		thread: { ingredients: [{ id: 1, name: 'Tomato' }] }
	});
});

test('returns threads linked to both ingredients, including threads with additional ingredients', async () => {
	const matchingThread = {
		id: 'thread-with-three-ingredients',
		content: 'Tomato, basil, and olive'
	};
	/** @type {string[]} */
	const querySteps = [];
	const queryBuilder = {
		where: () => {
			querySteps.push('where');
			return queryBuilder;
		},
		groupBy: () => {
			querySteps.push('groupBy');
			return queryBuilder;
		},
		having: () => {
			querySteps.push('having');
			return queryBuilder;
		},
		orderBy: async () => {
			querySteps.push('orderBy');
			return [{ thread: matchingThread }];
		}
	};
	const db = {
		select: (/** @type {object} */ selection) => {
			expect(selection).toEqual({ thread: threadTable });
			return {
				from: (/** @type {object} */ table) => {
					expect(table).toBe(ingredientThread);
					return {
						innerJoin: (/** @type {object} */ joinedTable) => {
							expect(joinedTable).toBe(threadTable);
							return queryBuilder;
						}
					};
				}
			};
		}
	};

	const result = await graphql({
		schema,
		source: `
			{
				threadsForPairing(firstIngredientId: 1, secondIngredientId: 2) {
					id
					content
				}
			}
		`,
		contextValue: { db }
	});

	expect(result.errors).toBeUndefined();
	expect(result.data).toEqual({
		threadsForPairing: [
			{ id: 'thread-with-three-ingredients', content: 'Tomato, basil, and olive' }
		]
	});
	expect(querySteps).toEqual(['where', 'groupBy', 'having', 'orderBy']);
});

test('rejects pairing queries with duplicate ingredient IDs', async () => {
	const result = await graphql({
		schema,
		source: `
			{
				threadsForPairing(firstIngredientId: 1, secondIngredientId: 1) { id }
			}
		`,
		contextValue: { db: {} }
	});

	expect(result.errors?.[0]?.message).toBe(
		'A pairing requires two distinct positive ingredient IDs'
	);
	expect(result.errors?.[0]?.extensions.code).toBe('BAD_USER_INPUT');
});

test('returns threads linked to every ingredient in a group', async () => {
	const matchingThread = {
		id: 'thread-with-four-ingredients',
		content: 'Tomato, basil, olive, and garlic'
	};
	/** @type {string[]} */
	const querySteps = [];
	const queryBuilder = {
		where: () => {
			querySteps.push('where');
			return queryBuilder;
		},
		groupBy: () => {
			querySteps.push('groupBy');
			return queryBuilder;
		},
		having: () => {
			querySteps.push('having');
			return queryBuilder;
		},
		orderBy: async () => {
			querySteps.push('orderBy');
			return [{ thread: matchingThread }];
		}
	};
	const db = {
		select: (/** @type {object} */ selection) => {
			expect(selection).toEqual({ thread: threadTable });
			return {
				from: (/** @type {object} */ table) => {
					expect(table).toBe(ingredientThread);
					return {
						innerJoin: (/** @type {object} */ joinedTable) => {
							expect(joinedTable).toBe(threadTable);
							return queryBuilder;
						}
					};
				}
			};
		}
	};

	const result = await graphql({
		schema,
		source: `
			{
				threadsForIngredientGroup(ingredientIds: [1, 2, 3]) {
					id
					content
				}
			}
		`,
		contextValue: { db }
	});

	expect(result.errors).toBeUndefined();
	expect(result.data).toEqual({
		threadsForIngredientGroup: [
			{ id: 'thread-with-four-ingredients', content: 'Tomato, basil, olive, and garlic' }
		]
	});
	expect(querySteps).toEqual(['where', 'groupBy', 'having', 'orderBy']);
});

test('rejects ingredient group queries with duplicate IDs', async () => {
	const result = await graphql({
		schema,
		source: `
			{
				threadsForIngredientGroup(ingredientIds: [1, 2, 2]) { id }
			}
		`,
		contextValue: { db: {} }
	});

	expect(result.errors?.[0]?.message).toBe(
		'A pairing requires at least two distinct positive ingredient IDs'
	);
	expect(result.errors?.[0]?.extensions.code).toBe('BAD_USER_INPUT');
});

test('requires two distinct ingredients to create a thread', async () => {
	const result = await graphql({
		schema,
		source: `
			mutation {
				createThread(content: "Hello", ingredientIds: [1, 1]) { id }
			}
		`,
		contextValue: { db: {}, session: { user: { id: 'user-1' } } }
	});

	expect(result.errors?.[0]?.message).toBe(
		'A thread must link to at least two distinct ingredients'
	);
	expect(result.errors?.[0]?.extensions.code).toBe('BAD_USER_INPUT');
});

test('creates a thread and its ingredient links in one transaction', async () => {
	const createdThread = { id: 'thread-1', content: 'Tomato and basil' };
	/** @type {{ ingredientId: number, threadId: string }[]} */
	const insertedLinks = [];
	const tx = {
		insert: (/** @type {object} */ table) => ({
			values: (/** @type {unknown} */ values) => {
				if (table === threadTable) {
					return { returning: async () => [createdThread] };
				}
				if (Array.isArray(values)) {
					insertedLinks.push(
						.../** @type {{ ingredientId: number, threadId: string }[]} */ (values)
					);
				}
				return Promise.resolve();
			}
		})
	};
	const db = {
		transaction: async (
			/** @type {(transaction: typeof tx) => Promise<unknown>} */ callback
		) => callback(tx)
	};

	const result = await graphql({
		schema,
		source: `
			mutation {
				createThread(content: "Tomato and basil", ingredientIds: [1, 2]) { id }
			}
		`,
		contextValue: { db, session: { user: { id: 'user-1' } } }
	});

	expect(result.errors).toBeUndefined();
	expect(result.data).toEqual({ createThread: { id: 'thread-1' } });
	expect(insertedLinks).toEqual([
		{ ingredientId: 1, threadId: 'thread-1' },
		{ ingredientId: 2, threadId: 'thread-1' }
	]);
});
