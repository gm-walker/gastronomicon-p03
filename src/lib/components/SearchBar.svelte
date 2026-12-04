<script>
	import { Plus } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { requestGraphQL } from '#lib/graphql-client.js';

	/** @typedef {{ id: number, name: string, volume: string, weight: string, region: string }} Ingredient */

	/** @type {{ onIngredientSelected: (ingredient: Ingredient) => void, selectedIngredientIds: number[] }} */
	let { onIngredientSelected, selectedIngredientIds = [] } = $props();

	/** @type {Ingredient[]} */
	let availableIngredients = $state([]);
	let searchTerm = $state('');
	let isLoadingIngredients = $state(true);
	let errorMessage = $state('');

	onMount(async () => {
		try {
			/** @type {{ ingredients: Ingredient[] }} */
			const data = await requestGraphQL(`
				query SearchableIngredients {
					ingredients { id name volume weight region }
				}
			`);
			availableIngredients = data.ingredients;
		} catch (error) {
			errorMessage =
				error instanceof Error ? error.message : 'Could not load ingredients';
		} finally {
			isLoadingIngredients = false;
		}
	});

	/** @param {SubmitEvent} event */
	function handleSubmit(event) {
		event.preventDefault();
		errorMessage = '';

		const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase();
		if (!normalizedSearchTerm) return;

		const selectedIngredient = availableIngredients.find(
			(ingredient) => ingredient.name.toLocaleLowerCase() === normalizedSearchTerm
		);

		if (!selectedIngredient) {
			errorMessage = 'Choose an ingredient from the available names.';
			return;
		}
		if (selectedIngredientIds.includes(selectedIngredient.id)) {
			errorMessage = `${selectedIngredient.name} is already in the graph.`;
			return;
		}

		onIngredientSelected(selectedIngredient);
		searchTerm = '';
	}
</script>

<search class="search-panel">
	<form onsubmit={handleSubmit}>
		<label class="visually-hidden" for="ingredient-search">Add an ingredient</label>
		<input
			bind:value={searchTerm}
			list="available-ingredients"
			id="ingredient-search"
			name="ingredient-search"
			type="search"
			placeholder="Add ingredient..."
			autocomplete="off"
			disabled={isLoadingIngredients || availableIngredients.length === 0}
		/>
		<datalist id="available-ingredients">
			{#each availableIngredients as ingredient (ingredient.id)}
				<option value={ingredient.name}></option>
			{/each}
		</datalist>
		<button
			id="ingredient-submit"
			type="submit"
			aria-label="Add ingredient to graph"
			disabled={isLoadingIngredients || availableIngredients.length === 0}
		>
			<Plus size={24} aria-hidden="true" />
		</button>
	</form>
	{#if isLoadingIngredients}
		<p class="status-message" role="status">Loading ingredients...</p>
	{:else if errorMessage}
		<p class="status-message error-message" role="alert">{errorMessage}</p>
	{/if}
</search>

<style>
	.search-panel {
		width: min(100%, 34rem);
	}

	form {
		display: flex;
		gap: 0.65rem;
	}

	#ingredient-search {
		min-width: 0;
		flex: 1;
		padding: 0.9rem 1.15rem;
		border: 1px solid #d5d9d3;
		border-radius: 999px;
		background: white;
		color: #23332d;
		font: inherit;
		box-shadow: 0 3px 14px rgb(34 50 42 / 9%);
	}

	#ingredient-search::placeholder {
		color: #747d76;
	}

	#ingredient-submit {
		display: grid;
		width: 3.25rem;
		height: 3.25rem;
		flex: 0 0 auto;
		place-items: center;
		border: 0;
		border-radius: 50%;
		background: #315c45;
		color: white;
		cursor: pointer;
		box-shadow: 0 3px 14px rgb(34 50 42 / 13%);
	}

	#ingredient-submit:hover:not(:disabled) {
		background: #244a36;
	}

	#ingredient-submit:disabled {
		cursor: not-allowed;
		opacity: 0.55;
	}

	.status-message {
		margin: 0.5rem 1rem 0;
		color: #56655c;
		font-size: 0.875rem;
	}

	.error-message {
		color: #a42e2e;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		clip-path: inset(50%);
	}
</style>
