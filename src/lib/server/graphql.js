import { ApolloServer } from '@apollo/server';
import { schema } from './graphql-schema.js';

export const apollo = new ApolloServer({ schema });