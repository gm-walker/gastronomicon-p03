import { HeaderMap } from '@apollo/server';
import { apollo } from '#lib/server/graphql.js';
import { auth } from '#lib/server/auth.js';
import { db } from '#lib/server/db/index.js';

await apollo.start();
/** @param {import('@sveltejs/kit').RequestEvent} event */
async function handle({ request }) {
    const headers = new HeaderMap();
    request.headers.forEach((value, key) => {
        headers.set(key.toLowerCase(), value);
    });

    let body;
    if (request.method === 'POST') {
        try {
            body = await request.json();
        } catch {
            return new Response('Invalid JSON body', { status: 400 });
        }
    }

    const result = await apollo.executeHTTPGraphQLRequest({
        httpGraphQLRequest: {
            method: request.method,
            headers,
            search: new URL(request.url).search,
            body,
        },
        context: async () => ({
            db,
            session: await auth.api.getSession({ headers: request.headers }),
        }),
    });

    const responseHeaders = new Headers();
    result.headers.forEach((value, key) => responseHeaders.set(key, value));
    
    if (result.body.kind !== 'complete') {
        return new Response('Streaming GraphQL responses are not supported by this route', { status: 501, });
    }

    return new Response(result.body.string, {
        status: result.status ?? 200,
        headers: responseHeaders,
    });
}

export const GET = handle;
export const POST = handle;