import { asc, countDistinct, desc, eq, inArray } from 'drizzle-orm';
import {
	GraphQLEnumType,
	GraphQLError,
	GraphQLID,
	GraphQLInt,
	GraphQLList,
	GraphQLNonNull,
	GraphQLObjectType,
	GraphQLSchema,
	GraphQLString
} from 'graphql';
import {
	ingredient as ingredientTable,
	ingredientSeason,
	ingredientTaste,
	ingredientThread,
	reply as replyTable,
	season as seasonEnum,
	taste as tasteEnum,
	thread as threadTable,
	user,
	volume as volumeEnum,
	weight as weightEnum
} from './db/schema.js';

/** @param {string} name @param {string[]} values */
const enumType = (name, values) =>
	new GraphQLEnumType({
		name,
		values: Object.fromEntries(
			values.map((value) => [
				value.replaceAll('-', '_').toUpperCase(),
				{ value }
			])
		)
	});

const Season = enumType('Season', seasonEnum.enumValues);
const Taste = enumType('Taste', tasteEnum.enumValues);
const Volume = enumType('Volume', volumeEnum.enumValues);
const Weight = enumType('Weight', weightEnum.enumValues);

const User = new GraphQLObjectType({
	name: 'User',
	fields: {
		id: { type: new GraphQLNonNull(GraphQLID) },
		name: { type: new GraphQLNonNull(GraphQLString) }
	}
});

/** @type {GraphQLObjectType} */
const Ingredient = new GraphQLObjectType({
	name: 'Ingredient',
	fields: () => ({
		id: { type: new GraphQLNonNull(GraphQLInt) },
		name: { type: new GraphQLNonNull(GraphQLString) },
		volume: { type: new GraphQLNonNull(Volume) },
		weight: { type: new GraphQLNonNull(Weight) },
		region: { type: new GraphQLNonNull(GraphQLString) },
		tastes: {
			type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Taste))),
			resolve: async ({ id }, _args, { db }) => {
				/** @type {{ value: string }[]} */
				const rows = await db
					.select({ value: ingredientTaste.taste })
					.from(ingredientTaste)
					.where(eq(ingredientTaste.ingredientId, id));
				return rows.map(({ value }) => value);
			}
		},
		seasons: {
			type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Season))),
			resolve: async ({ id }, _args, { db }) => {
				/** @type {{ value: string }[]} */
				const rows = await db
					.select({ value: ingredientSeason.season })
					.from(ingredientSeason)
					.where(eq(ingredientSeason.ingredientId, id));
				return rows.map(({ value }) => value);
			}
		},
		threads: {
			type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Thread))),
			resolve: async ({ id }, _args, { db }) => {
				/** @type {{ thread: typeof threadTable.$inferSelect }[]} */
				const rows = await db
					.select({ thread: threadTable })
					.from(ingredientThread)
					.innerJoin(threadTable, eq(ingredientThread.threadId, threadTable.id))
					.where(eq(ingredientThread.ingredientId, id));
				return rows.map(({ thread }) => thread);
			}
		}
	})
});

const Reply = new GraphQLObjectType({
	name: 'Reply',
	fields: {
		id: { type: new GraphQLNonNull(GraphQLID) },
		threadId: { type: GraphQLID },
		author: {
			type: User,
			resolve: async ({ authorId }, _args, { db }) => {
				if (!authorId) return null;
				const [author] = await db
					.select({ id: user.id, name: user.name })
					.from(user)
					.where(eq(user.id, authorId))
					.limit(1);
				return author ?? null;
			}
		},
		publishedDate: {
			type: GraphQLString,
			resolve: ({ publishedDate }) => publishedDate?.toISOString() ?? null
		},
		content: { type: GraphQLString }
	}
});

/** @type {GraphQLObjectType} */
const Thread = new GraphQLObjectType({
	name: 'Thread',
	fields: {
		id: { type: new GraphQLNonNull(GraphQLID) },
		author: {
			type: User,
			resolve: async ({ authorId }, _args, { db }) => {
				if (!authorId) return null;
				const [author] = await db
					.select({ id: user.id, name: user.name })
					.from(user)
					.where(eq(user.id, authorId))
					.limit(1);
				return author ?? null;
			}
		},
		publishedDate: {
			type: GraphQLString,
			resolve: ({ publishedDate }) => publishedDate?.toISOString() ?? null
		},
		content: { type: GraphQLString },
		rating: { type: GraphQLInt },
		ingredients: {
			type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Ingredient))),
			resolve: async ({ id }, _args, { db }) => {
				/** @type {{ ingredient: typeof ingredientTable.$inferSelect }[]} */
				const rows = await db
					.select({ ingredient: ingredientTable })
					.from(ingredientThread)
					.innerJoin(ingredientTable, eq(ingredientThread.ingredientId, ingredientTable.id))
					.where(eq(ingredientThread.threadId, id));
				return rows.map(({ ingredient }) => ingredient);
			}
		},
		replies: {
			type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Reply))),
			resolve: async ({ id }, _args, { db }) =>
				db.select().from(replyTable).where(eq(replyTable.threadId, id))
		}
	}
});

/** @param {{ session?: { user?: { id?: string } } | null }} context */
function requireUser(context) {
	const userId = context.session?.user?.id;
	if (!userId) {
		throw new GraphQLError('Authentication required', {
			extensions: { code: 'UNAUTHENTICATED' }
		});
	}
	return userId;
}

export const schema = new GraphQLSchema({
	query: new GraphQLObjectType({
		name: 'Query',
		fields: {
			ingredients: {
				type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Ingredient))),
				args: { region: { type: GraphQLString } },
				resolve: (_source, { region }, { db }) => {
					const query = db
						.select()
						.from(ingredientTable)
						.orderBy(asc(ingredientTable.name));
					return region ? query.where(eq(ingredientTable.region, region)) : query;
				}
			},
			ingredient: {
				type: Ingredient,
				args: { id: { type: new GraphQLNonNull(GraphQLInt) } },
				resolve: async (_source, { id }, { db }) => {
					const [result] = await db
						.select()
						.from(ingredientTable)
						.where(eq(ingredientTable.id, id))
						.limit(1);
					return result ?? null;
				}
			},
			threads: {
				type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Thread))),
				resolve: (_source, _args, { db }) =>
					db.select().from(threadTable).orderBy(desc(threadTable.publishedDate))
			},
			threadsForPairing: {
				type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Thread))),
				args: {
					firstIngredientId: { type: new GraphQLNonNull(GraphQLInt) },
					secondIngredientId: { type: new GraphQLNonNull(GraphQLInt) }
				},
				resolve: async (_source, { firstIngredientId, secondIngredientId }, { db }) => {
					if (
						firstIngredientId <= 0 ||
						secondIngredientId <= 0 ||
						firstIngredientId === secondIngredientId
					) {
						throw new GraphQLError('A pairing requires two distinct positive ingredient IDs', {
							extensions: { code: 'BAD_USER_INPUT' }
						});
					}

					/** @type {{ thread: typeof threadTable.$inferSelect }[]} */
					const matchingRows = await db
						.select({ thread: threadTable })
						.from(ingredientThread)
						.innerJoin(threadTable, eq(ingredientThread.threadId, threadTable.id))
						.where(
							inArray(ingredientThread.ingredientId, [
								firstIngredientId,
								secondIngredientId
							])
						)
						.groupBy(threadTable.id)
						.having(eq(countDistinct(ingredientThread.ingredientId), 2))
						.orderBy(desc(threadTable.publishedDate));

					return matchingRows.map(({ thread }) => thread);
				}
			},
			threadsForIngredientGroup: {
				type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(Thread))),
				args: {
					ingredientIds: {
						type: new GraphQLNonNull(
							new GraphQLList(new GraphQLNonNull(GraphQLInt))
						)
					}
				},
				resolve: async (
					_source,
					/** @type {{ ingredientIds: number[] }} */ args,
					{ db }
				) => {
					const { ingredientIds } = args;
					if (
						ingredientIds.length < 2 ||
						ingredientIds.some((ingredientId) => ingredientId <= 0) ||
						new Set(ingredientIds).size !== ingredientIds.length
					) {
						throw new GraphQLError(
							'A pairing requires at least two distinct positive ingredient IDs',
							{ extensions: { code: 'BAD_USER_INPUT' } }
						);
					}

					/** @type {{ thread: typeof threadTable.$inferSelect }[]} */
					const matchingRows = await db
						.select({ thread: threadTable })
						.from(ingredientThread)
						.innerJoin(threadTable, eq(ingredientThread.threadId, threadTable.id))
						.where(inArray(ingredientThread.ingredientId, ingredientIds))
						.groupBy(threadTable.id)
						.having(eq(countDistinct(ingredientThread.ingredientId), ingredientIds.length))
						.orderBy(desc(threadTable.publishedDate));

					return matchingRows.map(({ thread }) => thread);
				}
			},
			thread: {
				type: Thread,
				args: { id: { type: new GraphQLNonNull(GraphQLID) } },
				resolve: async (_source, { id }, { db }) => {
					const [result] = await db
						.select()
						.from(threadTable)
						.where(eq(threadTable.id, id))
						.limit(1);
					return result ?? null;
				}
			}
		}
	}),
	mutation: new GraphQLObjectType({
		name: 'Mutation',
		fields: {
			createThread: {
				type: new GraphQLNonNull(Thread),
				args: {
					content: { type: new GraphQLNonNull(GraphQLString) },
					ingredientIds: {
						type: new GraphQLNonNull(
							new GraphQLList(new GraphQLNonNull(GraphQLInt))
						)
					},
					rating: { type: GraphQLInt }
				},
				resolve: async (_source, { content, ingredientIds, rating }, context) => {
					const authorId = requireUser(context);
					/** @type {number[]} */
					const ids = ingredientIds;
					if (new Set(ids).size < 2) {
						throw new GraphQLError('A thread must link to at least two distinct ingredients', {
							extensions: { code: 'BAD_USER_INPUT' }
						});
					}

					return context.db.transaction(async (
						/** @type {import('drizzle-orm/postgres-js').PostgresJsTransaction<typeof import('./db/relations.js').relations>} */
						tx
					) => {
						const [result] = await tx
							.insert(threadTable)
							.values({ authorId, content, rating: rating ?? null })
							.returning();
						await tx.insert(ingredientThread).values(
							ids.map((ingredientId) => ({
								ingredientId,
								threadId: result.id
							}))
						);
						return result;
					});
				}
			},
			createReply: {
				type: new GraphQLNonNull(Reply),
				args: {
					threadId: { type: new GraphQLNonNull(GraphQLID) },
					content: { type: new GraphQLNonNull(GraphQLString) }
				},
				resolve: async (_source, { threadId, content }, context) => {
					const authorId = requireUser(context);
					const [result] = await context.db
						.insert(replyTable)
						.values({ threadId, authorId, content })
						.returning();
					return result;
				}
			}
		}
	})
});
