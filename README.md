# sv

For Docker setup and database commands, see [DOCKER.md](DOCKER.md).

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@1.7.0 create --template minimal --types jsdoc --add eslint vitest="usages:unit,component" tailwindcss="plugins:typography" sveltekit-adapter="adapter:node" drizzle="database:postgresql+postgresql:postgres.js+docker:yes" better-auth="demo:password" --install npm p03
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## GraphQL API

The API is available at `/api/graphql`. It exposes `ingredients(region)`, `ingredient(id)`, `threads`, and `thread(id)` queries. Ingredient results include tastes and seasons; enum values with hyphens use underscores in GraphQL (for example, `LIGHT_MEDIUM`).

The `createThread(content, rating)` and `createReply(threadId, content)` mutations require a signed-in user. The API exposes user IDs and names for thread authors, but not authentication tables or account details.

## Seeding sample data

After setting `DATABASE_URL` and applying the database schema, run:

```sh
npm run db:seed
```

The script inserts sample ingredients with taste and season data, along with sample users, threads, and replies. It can be run again without duplicating existing sample records.

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.
