import { buildSchema } from 'drizzle-graphql';
import { ApolloServer } from '@apollo/server';
import { db } from '#lib/server/db/index.js';

const { schema } = buildSchema(db);

export const apollo = new ApolloServer({ schema });