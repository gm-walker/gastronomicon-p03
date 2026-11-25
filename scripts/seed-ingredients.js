import { drizzle } from 'drizzle-orm/postgres-js';
import { inArray } from 'drizzle-orm';
import postgres from 'postgres';
import {
	ingredient,
	ingredientSeason,
	ingredientTaste
} from '../src/lib/server/db/schema.js';

const sampleIngredients = [
	{
		name: 'Apple',
		volume: 'moderate',
		weight: 'light-medium',
		region: 'Temperate',
		tastes: ['sweet', 'sour'],
		seasons: ['autumn']
	},
	{
		name: 'Lemon',
		volume: 'low',
		weight: 'light',
		region: 'Mediterranean',
		tastes: ['sour', 'bitter'],
		seasons: ['winter', 'spring']
	},
	{
		name: 'Tomato',
		volume: 'moderate-heavy',
		weight: 'medium',
		region: 'South America',
		tastes: ['sweet', 'sour', 'umami'],
		seasons: ['summer']
	},
	{
		name: 'Basil',
		volume: 'low-moderate',
		weight: 'light',
		region: 'Mediterranean',
		tastes: ['sweet', 'bitter'],
		seasons: ['summer']
	},
	{
		name: 'Mushroom',
		volume: 'moderate',
		weight: 'medium',
		region: 'Global',
		tastes: ['umami', 'bitter'],
		seasons: ['autumn']
	},
	{
		name: 'Rice',
		volume: 'heavy',
		weight: 'heavy',
		region: 'East Asia',
		tastes: ['sweet'],
		seasons: ['summer', 'autumn']
	},
	{
		name: 'Salmon',
		volume: 'moderate-heavy',
		weight: 'heavy',
		region: 'North Pacific',
		tastes: ['salty', 'umami'],
		seasons: ['spring', 'summer']
	},
	{
		name: 'Chili pepper',
		volume: 'low',
		weight: 'light',
		region: 'Central America',
		tastes: ['bitter'],
		seasons: ['summer', 'autumn']
	},
	{
		name: 'Potato',
		volume: 'heavy',
		weight: 'heavy',
		region: 'Andes',
		tastes: ['sweet', 'umami'],
		seasons: ['autumn', 'winter']
	},
	{
		name: 'Olive',
		volume: 'low-moderate',
		weight: 'light-medium',
		region: 'Mediterranean',
		tastes: ['salty', 'bitter'],
		seasons: ['autumn']
	}
];

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');

const client = postgres(databaseUrl);
const db = drizzle({ client });

try {
	const insertedCount = await db.transaction(async (tx) => {
		const names = sampleIngredients.map(({ name }) => name);
		const existing = await tx
			.select()
			.from(ingredient)
			.where(inArray(ingredient.name, names));
		const ingredientsByName = new Map(
			existing.map((entry) => [entry.name, entry])
		);
		let insertedCount = 0;

		for (const sample of sampleIngredients) {
			let savedIngredient = ingredientsByName.get(sample.name);

			if (!savedIngredient) {
				[savedIngredient] = await tx
					.insert(ingredient)
					.values({
						name: sample.name,
						volume: sample.volume,
						weight: sample.weight,
						region: sample.region
					})
					.returning();
				ingredientsByName.set(sample.name, savedIngredient);
				insertedCount += 1;
			}

			await tx
				.insert(ingredientTaste)
				.values(
					sample.tastes.map((taste) => ({
						ingredientId: savedIngredient.id,
						taste
					}))
				)
				.onConflictDoNothing();
			await tx
				.insert(ingredientSeason)
				.values(
					sample.seasons.map((season) => ({
						ingredientId: savedIngredient.id,
						season
					}))
				)
				.onConflictDoNothing();
		}

		return insertedCount;
	});

	console.info(
		`Seeded ${insertedCount} new ingredients and their taste/season data.`
	);
} finally {
	await client.end();
}
