<script>
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { requestGraphQL } from '#lib/graphql-client.js';
	import { averageThreadRating } from '#lib/pairing-threads.js';

	/** @typedef {{ id: number, name: string }} PairingIngredient */
	/** @typedef {{ id: string, content: string | null, publishedDate: string | null, author: { id: string, name: string } | null }} PairingReply */
	/** @typedef {{ id: string, content: string | null, rating: number | null, publishedDate: string | null, author: { id: string, name: string } | null, ingredients: PairingIngredient[], replies: PairingReply[] }} PairingThread */
	/** @typedef {Record<string, PairingIngredient | PairingThread[] | null> & { threadsForIngredientGroup: PairingThread[] }} IngredientGroupResponse */
	/**
	 * @typedef {{
	 *   ingredients: PairingIngredient[],
	 *   threads: PairingThread[],
	 *   isLoading: boolean,
	 *   errorMessage: string
	 * }} IngredientGroupPageState
	 */

	/** @type {IngredientGroupPageState} */
	let ingredientGroupPageState = $state({
		ingredients: [],
		threads: [],
		isLoading: true,
		errorMessage: ''
	});
	let currentRequestId = 0;
	let averageRating = $derived(averageThreadRating(ingredientGroupPageState.threads));

	$effect(() => {
		const ingredientIdsParameter = page.params.ingredientIds;
		if (!browser) return;

		const requestId = ++currentRequestId;
		const ingredientIdStrings = ingredientIdsParameter?.split(',') ?? [];
		const ingredientIds = ingredientIdStrings.map(Number);
		if (
			ingredientIdStrings.length < 3 ||
			ingredientIdStrings.some((idString) => !/^[1-9]\d*$/.test(idString)) ||
			ingredientIds.some(
				(ingredientId) =>
					!Number.isSafeInteger(ingredientId) || ingredientId > 2_147_483_647
			) ||
			new Set(ingredientIds).size !== ingredientIds.length
		) {
			ingredientGroupPageState = {
				ingredients: [],
				threads: [],
				isLoading: false,
				errorMessage: 'A pairing needs at least three distinct, valid ingredients.'
			};
			return;
		}

		const canonicalIngredientIds = [...ingredientIds]
			.sort((firstId, secondId) => firstId - secondId)
			.join(',');
		if (ingredientIdsParameter !== canonicalIngredientIds) {
			const canonicalPairingPath = resolve('/pairings/group/[ingredientIds]', {
				ingredientIds: canonicalIngredientIds
			});
			void goto(canonicalPairingPath, { replace: true });
			return;
		}

		ingredientGroupPageState = {
			ingredients: [],
			threads: [],
			isLoading: true,
			errorMessage: ''
		};
		void loadIngredientGroupPage(ingredientIds, requestId);

		return () => {
			currentRequestId += 1;
		};
	});

	/**
	 * @param {number[]} ingredientIds
	 * @param {number} requestId
	 */
	async function loadIngredientGroupPage(ingredientIds, requestId) {
		try {
			const ingredientAliases = ingredientIds
				.map(
					(ingredientId, index) =>
						`selectedIngredient${index}: ingredient(id: ${ingredientId}) { id name }`
				)
				.join('\n');
			/** @type {IngredientGroupResponse} */
			const pairingData = await requestGraphQL(`
				query IngredientGroupThreads {
					${ingredientAliases}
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

			/** @type {PairingIngredient[]} */
			const selectedIngredients = [];
			for (let ingredientIndex = 0; ingredientIndex < ingredientIds.length; ingredientIndex += 1) {
				const selectedIngredient = pairingData[`selectedIngredient${ingredientIndex}`];
				if (!selectedIngredient || Array.isArray(selectedIngredient)) {
					ingredientGroupPageState.errorMessage =
						'One or more ingredients could not be found.';
					return;
				}
				selectedIngredients.push(selectedIngredient);
			}

			ingredientGroupPageState.ingredients = selectedIngredients;
			ingredientGroupPageState.threads = pairingData.threadsForIngredientGroup;
		} catch (error) {
			if (requestId !== currentRequestId) return;
			ingredientGroupPageState.errorMessage =
				error instanceof Error ? error.message : 'Could not load threads for this pairing.';
		} finally {
			if (requestId === currentRequestId) {
				ingredientGroupPageState.isLoading = false;
			}
		}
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
	<title>
		{ingredientGroupPageState.ingredients.length
			? ingredientGroupPageState.ingredients.map(({ name }) => name).join(' + ')
			: 'Ingredient group'} | Gastronomicon
	</title>
</svelte:head>

<main>
	<a class="back-link" href={resolve('/')}>← Back to ingredient graph</a>

	{#if ingredientGroupPageState.isLoading}
		<p class="status-message" role="status">Loading threads for this pairing...</p>
	{:else if ingredientGroupPageState.errorMessage}
		<p class="status-message error-message" role="alert">
			{ingredientGroupPageState.errorMessage}
		</p>
	{:else}
		<header class="page-header">
			<p class="eyebrow">Ingredient pairing</p>
			<h1>
				{#each ingredientGroupPageState.ingredients as ingredient, index (ingredient.id)}
					{#if index > 0}<span aria-hidden="true">+</span>{/if}
					{ingredient.name}
				{/each}
			</h1>
			<p class="thread-count">
				{ingredientGroupPageState.threads.length}
				{ingredientGroupPageState.threads.length === 1
					? 'thread contains all these ingredients'
					: 'threads contain all these ingredients'}
			</p>
			{#if averageRating !== null}
				<p class="average-rating">Average rating: {averageRating.toFixed(1)}</p>
			{/if}
		</header>

		{#if ingredientGroupPageState.threads.length === 0}
			<p class="empty-state">No threads contain all of these ingredients yet.</p>
		{:else}
			<ol class="thread-list">
				{#each ingredientGroupPageState.threads as threadRecord (threadRecord.id)}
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
	.empty-state {
		color: #58675e;
		text-align: center;
	}

	.thread-count {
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
