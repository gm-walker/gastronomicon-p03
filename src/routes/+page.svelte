<script>
	import Graph from '#lib/components/Graph.svelte';
	import SearchBar from '#lib/components/SearchBar.svelte';

	/** @typedef {{ id: number, name: string, volume: string, weight: string, region: string }} Ingredient */

	/** @type {Ingredient[]} */
	let selectedIngredients = $state([]);

	/** @param {Ingredient} ingredient */
	function addIngredientToGraph(ingredient) {
		if (selectedIngredients.some(({ id }) => id === ingredient.id)) return;
		selectedIngredients = [...selectedIngredients, ingredient];
	}
</script>

<svelte:head>
	<title>Gastronomicon | Ingredient connections</title>
	<meta
		name="description"
		content="Explore ingredient connections and discover combinations through community threads."
	/>
</svelte:head>

<main>
	<header class="page-header">
		<p class="eyebrow">Explore flavor connections</p>
		<h1>Gastronomicon</h1>
		<p class="intro">
			Add an ingredient to discover how it connects to others in the community.
		</p>
		<SearchBar
			onIngredientSelected={addIngredientToGraph}
			selectedIngredientIds={selectedIngredients.map(({ id }) => id)}
		/>
	</header>

	<Graph {selectedIngredients} onIngredientSelected={addIngredientToGraph} />
</main>

<style>
	main {
		width: min(100% - 2rem, 76rem);
		margin: 0 auto;
		padding: 3rem 0 2rem;
	}

	.page-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.9rem;
		margin-bottom: 1.75rem;
		text-align: center;
	}

	.eyebrow {
		margin: 0;
		color: #557761;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.13em;
		text-transform: uppercase;
	}

	h1 {
		margin: 0;
		color: #263b2f;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(2.5rem, 6vw, 4rem);
		font-weight: 500;
		letter-spacing: -0.045em;
	}

	.intro {
		max-width: 35rem;
		margin: 0 0 0.45rem;
		color: #58675e;
		line-height: 1.6;
	}

	@media (max-width: 40rem) {
		main {
			width: min(100% - 1.25rem, 76rem);
			padding-top: 2rem;
		}

		.page-header {
			margin-bottom: 1.2rem;
		}
	}
</style>
