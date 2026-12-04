import { defineRelations } from 'drizzle-orm';
import * as schema from './schema.js';

export const relations = defineRelations(schema, (r) => ({
    // Account Relations
    account: {
        user: r.one.user({
            from: r.account.userId,
            to: r.user.id,
        }),
    },
    // User Relations
    user: {
        sessions: r.many.session(),
        accounts: r.many.account(),
        threads: r.many.thread(),
        replies: r.many.reply(),
    },
    // Session Relations
    session: {
        user: r.one.user({
            from: r.session.userId,
            to: r.user.id,
        }),
    },
    // Ingredient Relations
    ingredient: {
        tastes: r.many.ingredientTaste(),
        season: r.many.ingredientSeason(),
        ingredientThreads: r.many.ingredientThread(),
    },
    ingredientTaste: {
        ingredient: r.one.ingredient({
            from: r.ingredientTaste.ingredientId,
            to: r.ingredient.id,
        }),
    },
    ingredientSeason: {
        ingredient: r.one.ingredient({
            from: r.ingredientSeason.ingredientId,
            to: r.ingredient.id,
        }),
    },
    ingredientThread: {
        ingredient: r.one.ingredient({
            from: r.ingredientThread.ingredientId,
            to: r.ingredient.id,
        }),
        thread: r.one.thread({
            from: r.ingredientThread.threadId,
            to: r.thread.id,
        }),
    },
    // Thread Relations
    thread: {
        author: r.one.user({
            from: r.thread.authorId,
            to: r.user.id,
        }),
        replies: r.many.reply(),
        ingredientThreads: r.many.ingredientThread(),
    },
    // Reply Relations
    reply: {
        thread: r.one.thread({
            from: r.reply.threadId,
            to: r.thread.id,
        }),
        author: r.one.user({
            from: r.reply.authorId,
            to: r.user.id,
        }),
    }
}))