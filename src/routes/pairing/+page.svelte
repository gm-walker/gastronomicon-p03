<script>
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { requestGraphQL } from '#lib/graphql-client.js';
	import { averageThreadRating } from '#lib/pairing-threads.js';
	import {
		buildPairingUrl,
		canonicalPairingIds,
		canonicalPairingNames,
		parsePairingSearch
	} from '#lib/pairing-routes.js';

	/** @typedef {{ id: number, name: string }} PairingIngredient */
	/** @typedef {{ id: string, content: string | null, rating: number | null, publishedDate: string | null, author: { id: string, name: string } | null, ingredients: PairingIngredient[], replies: { id: string, content: string | null, publishedDate: string | null, author: { id: string, name: string } | null }[] }} PairingThread */
	/**
	 * @typedef {{
	 *   ingredients: PairingIngredient[],
	 *   threads: PairingThread[],
	 *   isLoading: boolean,
	 *   errorMessage: string
	 * }} PairingPageState
	 */

	/** @type {PairingPageState} */
	let pairingPageState = $state({
		ingredients: [],
		threads: [],
		isLoading: true,
		errorMessage: ''
	});
	let currentRequestId = 0;
	let averageRating = $derived(averageThreadRating(pairingPageState.threads));

	$effect(() => {
		if (!browser) return;

		const requestId = ++currentRequestId;
		const parsed = parsePairingSearch(page.url.searchParams);
		if (parsed.type === 'invalid') {
			pairingPageState = {
				ingredients: [],
				threads: [],
				isLoading: false,
				errorMessage: parsed.message
			};
			return;
		}

		const canonicalValues =
			parsed.type === 'names'
				? canonicalPairingNames(parsed.values)
				: canonicalPairingIds(parsed.values);
		const canonicalUrl =
			parsed.type === 'names'
				? buildPairingUrl('ingredient', canonicalValues)
				: buildPairingUrl('ingredientId', canonicalValues);
		if (
			canonicalValues.some((value, index) => parsed.values[index] !== value)
		) {
			void goto(canonicalUrl, { replace: true });
			return;
		}

		pairingPageState = {
			ingredients: [],
			threads: [],
			isLoading: true,
			errorMessage: ''
		};
		if (parsed.type === 'names') {
			void loadNamePairing(parsed.values, requestId);
		} else {
			void loadIdPairing(parsed.values, requestId);
		}

		return () => {
			currentRequestId += 1;
		};
	});

	/** @param {string[]} names @param {number} requestId */
	async function loadNamePairing(names, requestId) {
		try {
			const aliases = names
				.map(
					(name, index) =>
						`selectedIngredient${index}: ingredientByName(name: ${JSON.stringify(name)}) { id name }`
				)
				.join('\n');
			const lookup = await requestGraphQL(
				`query PairingIngredientLookup { ${aliases} }`
			);
			if (requestId !== currentRequestId) return;

			const ingredients = [];
			const ingredientIds = [];
			for (let index = 0; index < names.length; index += 1) {
				const ingredient = lookup[`selectedIngredient${index}`];
				if (!ingredient) {
					pairingPageState.errorMessage = 'One or more ingredients could not be found.';
					return;
				}
				ingredients.push(ingredient);
				ingredientIds.push(ingredient.id);
			}
			await loadThreads(ingredients, ingredientIds, requestId);
		} catch (error) {
			if (requestId !== currentRequestId) return;
			pairingPageState.errorMessage =
				error instanceof Error ? error.message : 'Could not load this pairing.';
		} finally {
			if (requestId === currentRequestId) pairingPageState.isLoading = false;
		}
	}

	/** @param {number[]} ids @param {number} requestId */
	async function loadIdPairing(ids, requestId) {
		try {
			const aliases = ids
				.map(
					(id, index) =>
						`selectedIngredient${index}: ingredient(id: ${id}) { id name }`
				)
				.join('\n');
			const lookup = await requestGraphQL(
				`query PairingIngredientLookup { ${aliases} }`
			);
			if (requestId !== currentRequestId) return;

			const ingredients = [];
			for (let index = 0; index < ids.length; index += 1) {
				const ingredient = lookup[`selectedIngredient${index}`];
				if (!ingredient) {
					pairingPageState.errorMessage = 'One or more ingredients could not be found.';
					return;
				}
				ingredients.push(ingredient);
			}
			await loadThreads(ingredients, ids, requestId);
		} catch (error) {
			if (requestId !== currentRequestId) return;
			pairingPageState.errorMessage =
				error instanceof Error ? error.message : 'Could not load this pairing.';
		} finally {
			if (requestId === currentRequestId) pairingPageState.isLoading = false;
		}
	}

	/** @param {PairingIngredient[]} ingredients @param {number[]} ingredientIds @param {number} requestId */
	async function loadThreads(ingredients, ingredientIds, requestId) {
		const threadData = await requestGraphQL(`
			query PairingThreads {
				threadsForIngredientGroup(ingredientIds: [${ingredientIds.join(',')}]) {
					id
					content
					rating
					publishedDate
					author { id name }
					ingredients { id name }
					replies {
						id
						content
						publishedDate
						author { id name }
					}
				}
			}
		`);
		if (requestId !== currentRequestId) return;
		pairingPageState.ingredients = ingredients;
		pairingPageState.threads = threadData.threadsForIngredientGroup;
	}

	/** @param {string | null} publishedDate */
	function formatPublishedDate(publishedDate) {
		if (!publishedDate) return 'Date unavailable';
		const parsedDate = new Date(publishedDate);
		if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable';
		return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsedDate);
	}
</script>

<svelte:head>
	<title>{pairingPageState.ingredients.map(({ name }) => name).join(' + ') || 'Pairing'} | Gastronomicon</title>
</svelte:head>

<main>
	<a class="back-link" href="/">← Back to ingredient graph</a>

	{#if pairingPageState.isLoading}
		<p class="status-message" role="status">Loading threads for this pairing...</p>
	{:else if pairingPageState.errorMessage}
		<p class="status-message error-message" role="alert">{pairingPageState.errorMessage}</p>
	{:else}
		<header class="page-header">
			<p class="eyebrow">Ingredient pairing</p>
			<h1>
				{#each pairingPageState.ingredients as ingredient, index (ingredient.id)}
					{#if index > 0}<span aria-hidden="true">+</span>{/if}
					{ingredient.name}
				{/each}
			</h1>
			<p class="thread-count">
				{pairingPageState.threads.length}
				{pairingPageState.threads.length === 1
					? 'thread connects these ingredients'
					: 'threads connect these ingredients'}
			</p>
			{#if averageRating !== null}
				<p class="average-rating">Average rating: {averageRating.toFixed(1)}</p>
			{/if}
		</header>

		{#if pairingPageState.threads.length === 0}
			<p class="empty-state">No threads connect this pairing yet.</p>
		{:else}
			<ol class="thread-list">
				{#each pairingPageState.threads as threadRecord (threadRecord.id)}
					<li>
						<article class="thread-card">
							<h2>{threadRecord.content || 'Untitled thread'}</h2>
							<p class="thread-meta">
								{threadRecord.author?.name ?? 'Community member'}
								<span aria-hidden="true">·</span>
								{formatPublishedDate(threadRecord.publishedDate)}
								{#if threadRecord.rating !== null}
									<span aria-hidden="true">·</span>
									Rating {threadRecord.rating}
								{/if}
							</p>

							<p class="linked-ingredients">
								<span>Ingredients:</span>
								{threadRecord.ingredients.map(({ name }) => name).join(', ')}
							</p>

							{#if threadRecord.replies.length > 0}
								<ul class="reply-list" aria-label="Replies">
									{#each threadRecord.replies as replyRecord (replyRecord.id)}
										<li>
											<p>{replyRecord.content || 'Empty reply'}</p>
											<span>
												{replyRecord.author?.name ?? 'Community member'}
												·
												{formatPublishedDate(replyRecord.publishedDate)}
											</span>
										</li>
									{/each}
								</ul>
							{/if}
						</article>
					</li>
				{/each}
			</ol>
		{/if}
	{/if}
</main>

<style>
	main {
		width: min(100% - 2rem, 68rem);
		margin: 0 auto;
		padding: 2rem 0 4rem;
	}

	.back-link {
		color: #315c45;
		font-weight: 600;
		text-decoration: none;
	}

	.back-link:hover {
		text-decoration: underline;
	}

	.page-header {
		margin: 3rem 0 2rem;
		text-align: center;
	}

	.eyebrow {
		margin: 0 0 0.75rem;
		color: #557761;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.13em;
		text-transform: uppercase;
	}

	h1 {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		margin: 0;
		color: #263b2f;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(2.2rem, 6vw, 3.75rem);
		font-weight: 500;
		letter-spacing: -0.035em;
	}

	h1 span {
		color: #78917f;
	}

	.thread-count,
	.status-message,
	.empty-state,
	.average-rating {
		color: #58675e;
		text-align: center;
	}

	.thread-count,
	.average-rating {
		margin: 0.75rem 0 0;
	}

	.status-message,
	.empty-state {
		margin: 3rem auto;
	}

	.error-message {
		color: #a42e2e;
	}

	.thread-list {
		display: grid;
		gap: 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.thread-card {
		padding: clamp(1.1rem, 3vw, 1.75rem);
		border: 1px solid #e0e6df;
		border-radius: 1rem;
		background: white;
		box-shadow: 0 8px 26px rgb(34 50 42 / 6%);
	}

	.thread-card h2 {
		margin: 0;
		color: #263b2f;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 1.4rem;
		font-weight: 500;
		line-height: 1.35;
	}

	.thread-meta,
	.linked-ingredients {
		color: #58675e;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.thread-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		margin: 0.65rem 0 0;
	}

	.linked-ingredients {
		margin: 1rem 0 0;
	}

	.linked-ingredients span {
		color: #344a3c;
		font-weight: 700;
	}

	.reply-list {
		display: grid;
		gap: 0.65rem;
		margin: 1rem 0 0;
		padding: 0.9rem 0 0 1.25rem;
		border-top: 1px solid #e8ece7;
		color: #56655c;
	}

	.reply-list p {
		margin: 0;
		color: #344a3c;
	}

	.reply-list span {
		font-size: 0.8rem;
	}

	@media (max-width: 40rem) {
		main {
			width: min(100% - 1.25rem, 68rem);
			padding-top: 1.5rem;
		}

		.page-header {
			margin-top: 2.25rem;
		}
	}
</style>
