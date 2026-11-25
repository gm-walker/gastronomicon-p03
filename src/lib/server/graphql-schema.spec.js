import { graphql } from 'graphql';
import { expect, test } from 'vitest';
import { ingredient, ingredientTaste } from './db/schema.js';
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
		source: 'mutation { createThread(content: "Hello") { id } }',
		contextValue: { db: {}, session: null }
	});

	expect(result.errors?.[0]?.message).toBe('Authentication required');
	expect(result.errors?.[0]?.extensions.code).toBe('UNAUTHENTICATED');
});
