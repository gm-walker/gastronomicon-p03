import { asc, desc, eq } from 'drizzle-orm';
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

const Ingredient = new GraphQLObjectType({
	name: 'Ingredient',
	fields: {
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
		}
	}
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
					rating: { type: GraphQLInt }
				},
				resolve: async (_source, { content, rating }, context) => {
					const authorId = requireUser(context);
					const [result] = await context.db
						.insert(threadTable)
						.values({ authorId, content, rating: rating ?? null })
						.returning();
					return result;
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
