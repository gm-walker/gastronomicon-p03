import { 
    integer,
    pgEnum,
    pgTable,
    primaryKey,
    text,
    timestamp,
    uuid,
    varchar
} from 'drizzle-orm/pg-core';
import { user } from './auth.schema.js';

export const season = pgEnum('seasonality', [
    'spring',
    'summer',
    'autumn',
    'winter',
]);

export const weight = pgEnum('weight', [
    'light',
    'light-medium',
    'medium',
    'medium-heavy',
    'heavy',
]);

export const volume = pgEnum('volume', [
    'low',
    'low-moderate',
    'moderate',
    'moderate-heavy',
    'heavy',
]);

export const taste = pgEnum('taste', [
    'sweet',
    'salty',
    'bitter',
    'sour',
    'umami',
]);

export const ingredient = pgTable('ingredient', {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    name: varchar('name').notNull(),
    volume: volume('volume').notNull(),
    weight: weight('weight').notNull(),
    region: varchar('region').notNull(),
});

export const thread = pgTable('thread', {
    id: uuid('id').primaryKey().defaultRandom(),
    authorId: text('author_id').references(() => user.id),
    publishedDate: timestamp('publishedDate').defaultNow(),
    content: text('content'),
    rating: integer('rating'),
});

export const reply = pgTable('reply', {
    id: uuid('id').primaryKey().defaultRandom(),
    threadId: uuid('thread_id').references(() => thread.id),
    authorId: text('author_id').references(() => user.id),
    publishedDate: timestamp('publishedDate').defaultNow(),
    content: text('content'),
});

export const ingredientTaste = pgTable('ingredient_tastes', {
    ingredientId: integer('ingredient_id').notNull().references(() => ingredient.id, { onDelete: 'cascade' }),
    taste: taste('taste').notNull(),
}, (table) => [
    primaryKey({ columns: [ table.ingredientId, table.taste ]}),
]);

export const ingredientSeason = pgTable('ingredient_season', {
    ingredientId: integer('ingredient_id').notNull().references(() => ingredient.id, { onDelete: 'cascade' }),
    season: season('season').notNull(),
}, (table) => [
    primaryKey({ columns: [ table.ingredientId, table.season ]}),
]);

export const ingredientThread = pgTable('ingredient_thread', {
    ingredientId: integer('ingredient_id').notNull().references(() => ingredient.id, { onDelete: 'cascade' }),
    threadId: uuid('thread_id').notNull().references(() => thread.id, { onDelete: 'cascade' }),
}, (table) => [
    primaryKey({ columns: [ table.ingredientId, table.threadId ]}),
]);

export * from './auth.schema.js';
