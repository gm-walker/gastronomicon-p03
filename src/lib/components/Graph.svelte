<script>
	import * as d3 from 'd3';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { requestGraphQL } from '#lib/graphql-client.js';
	import { buildPairingUrl } from '#lib/pairing-routes.js';

	/** @typedef {{ id: number, name: string, volume: string, weight: string, region: string }} Ingredient */
	/** @typedef {Ingredient & import('d3').SimulationNodeDatum & { isSelected: boolean }} GraphNode */
	/** @typedef {{ id: string, ingredients: Ingredient[] }} ThreadRecord */
	/** @typedef {import('d3').SimulationLinkDatum<GraphNode> & { source: number | GraphNode, target: number | GraphNode }} GraphLink */

	/** @type {{ selectedIngredients: Ingredient[], onIngredientSelected: (ingredient: Ingredient) => void }} */
	let { selectedIngredients = [], onIngredientSelected } = $props();

	/** @type {ThreadRecord[]} */
	let threadRecords = $state([]);
	/** @type {SVGSVGElement} */
	let graphSvgElement;
	/** @type {HTMLDivElement} */
	let graphContainer;
	/** @type {import('d3').Simulation<GraphNode, GraphLink> | undefined} */
	let forceSimulation;
	let graphWidth = $state(800);
	let graphHeight = $state(560);
	let isLoadingThreads = $state(true);
	let graphError = $state('');

	onMount(() => {
		const resizeObserver = new ResizeObserver(() => {
			graphWidth = graphContainer.clientWidth || 800;
			graphHeight = graphContainer.clientHeight || 560;
		});
		resizeObserver.observe(graphContainer);

		async function loadThreadRecords() {
			try {
				/** @type {{ threads: ThreadRecord[] }} */
				const data = await requestGraphQL(`
					query IngredientConnections {
						threads {
							id
							ingredients { id name volume weight region }
						}
					}
				`);
				threadRecords = data.threads;
			} catch (error) {
				graphError =
					error instanceof Error ? error.message : 'Could not load ingredient connections';
			} finally {
				isLoadingThreads = false;
			}
		}

		void loadThreadRecords();

		return () => {
			resizeObserver.disconnect();
			forceSimulation?.stop();
		};
	});

	$effect(() => {
		renderGraph(selectedIngredients, threadRecords, graphWidth, graphHeight);
	});

	/**
	 * @param {Ingredient[]} selectedIngredientList
	 * @param {ThreadRecord[]} allThreadRecords
	 * @returns {{ nodes: GraphNode[], links: GraphLink[] }}
	 */
	function getVisibleGraphData(selectedIngredientList, allThreadRecords) {
		const selectedIngredientIds = selectedIngredientList.map((ingredient) => ingredient.id);
		const connectedThreads = allThreadRecords.filter((threadRecord) =>
			threadRecord.ingredients.some((ingredient) =>
				selectedIngredientIds.includes(ingredient.id)
			)
		);
		/** @type {Ingredient[]} */
		const ingredientsInGraph = [];
		for (const ingredient of selectedIngredientList) {
			ingredientsInGraph.push(ingredient);
		}

		for (const threadRecord of connectedThreads) {
			for (const ingredient of threadRecord.ingredients) {
				if (!ingredientsInGraph.some(({ id }) => id === ingredient.id)) {
					ingredientsInGraph.push(ingredient);
				}
			}
		}

		const graphNodes = ingredientsInGraph.map((ingredient) => ({
			...ingredient,
			isSelected: selectedIngredientIds.includes(ingredient.id)
		}));
		/** @type {GraphLink[]} */
		const graphLinks = [];
		/** @type {string[]} */
		const existingIngredientPairKeys = [];

		for (const threadRecord of connectedThreads) {
			const ingredientIdsInThread = threadRecord.ingredients.map(
				(ingredient) => ingredient.id
			);
			const connectedIngredientIds = ingredientIdsInThread.filter(
				(ingredientId, index) => ingredientIdsInThread.indexOf(ingredientId) === index
			);

			for (let sourceIndex = 0; sourceIndex < connectedIngredientIds.length; sourceIndex += 1) {
				for (
					let targetIndex = sourceIndex + 1;
					targetIndex < connectedIngredientIds.length;
					targetIndex += 1
				) {
					const sourceId = connectedIngredientIds[sourceIndex];
					const targetId = connectedIngredientIds[targetIndex];
					const ingredientPairKey = [sourceId, targetId].sort((a, b) => a - b).join(':');

					if (!existingIngredientPairKeys.includes(ingredientPairKey)) {
						existingIngredientPairKeys.push(ingredientPairKey);
						graphLinks.push({
							source: sourceId,
							target: targetId
						});
					}
				}
			}
		}

		return {
			nodes: graphNodes,
			links: graphLinks
		};
	}

	/**
	 * @param {Ingredient[]} selectedIngredientList
	 * @param {ThreadRecord[]} allThreadRecords
	 * @param {number} width
	 * @param {number} height
	 */
	function renderGraph(selectedIngredientList, allThreadRecords, width, height) {
		if (!graphSvgElement) return;

		forceSimulation?.stop();
		const graphSvg = d3.select(graphSvgElement);
		graphSvg.selectAll('*').remove();

		const { nodes: graphNodes, links: graphLinks } = getVisibleGraphData(
			selectedIngredientList,
			allThreadRecords
		);

		if (graphNodes.length === 0) return;

		const graphGroup = graphSvg.append('g');
		const zoomBehavior = /** @type {import('d3').ZoomBehavior<SVGSVGElement, unknown>} */ (
			/** @type {unknown} */ (
				d3
					.zoom()
					.scaleExtent([0.35, 3])
					.on('zoom', (event) => {
						graphGroup.attr('transform', event.transform.toString());
					})
			)
		);
		graphSvg.call(zoomBehavior);

		const pairingLinkGroups = /** @type {import('d3').Selection<SVGGElement, GraphLink, any, any>} */ (
			/** @type {unknown} */ (
				graphGroup
					.append('g')
					.selectAll('g')
					.data(graphLinks)
					.join('g')
					.attr('class', 'pairing-link')
					.attr('role', 'link')
					.attr('tabindex', 0)
					.attr('aria-label', (link) => {
						const sourceIngredientId = getIngredientId(link.source);
						const targetIngredientId = getIngredientId(link.target);
						const sourceIngredient = graphNodes.find(
							(ingredient) => ingredient.id === sourceIngredientId
						);
						const targetIngredient = graphNodes.find(
							(ingredient) => ingredient.id === targetIngredientId
						);
						return `View threads for ${sourceIngredient?.name ?? 'ingredient'} and ${targetIngredient?.name ?? 'ingredient'}`;
					})
					.on('click', (_event, link) => openPairingPage(link))
					.on('keydown', (event, link) => {
						if (event.key !== 'Enter' && event.key !== ' ') return;
						event.preventDefault();
						openPairingPage(link);
					})
			)
		);
		const linkHitAreaSelection = pairingLinkGroups
			.append('line')
			.attr('class', 'pairing-link-hit-area')
			.attr('stroke', 'transparent')
			.attr('stroke-width', 16);
		const linkSelection = pairingLinkGroups
			.append('line')
			.attr('class', 'pairing-link-line')
			.attr('stroke', '#82958a')
			.attr('stroke-opacity', 0.65)
			.attr('stroke-width', 2)
			.attr('pointer-events', 'none');

		const nodeDragBehavior = /** @type {import('d3').DragBehavior<SVGGElement, GraphNode, GraphNode>} */ (
			/** @type {unknown} */ (
				d3
					.drag()
					.on('start', (event, /** @type {GraphNode} */ ingredient) => {
						if (!event.active) forceSimulation?.alphaTarget(0.3).restart();
						ingredient.fx = ingredient.x;
						ingredient.fy = ingredient.y;
					})
					.on('drag', (event, /** @type {GraphNode} */ ingredient) => {
						ingredient.fx = event.x;
						ingredient.fy = event.y;
					})
					.on('end', (event, /** @type {GraphNode} */ ingredient) => {
						if (!event.active) forceSimulation?.alphaTarget(0);
						ingredient.fx = null;
						ingredient.fy = null;
					})
			)
		);

		/** @type {import('d3').Selection<SVGGElement, GraphNode, any, any>} */
		const nodeSelection = /** @type {import('d3').Selection<SVGGElement, GraphNode, any, any>} */ (
			/** @type {unknown} */ (
				graphGroup
					.append('g')
					.selectAll('g')
					.data(graphNodes, (/** @type {GraphNode} */ ingredient) => ingredient.id)
					.join('g')
					.attr('class', 'ingredient-node')
					.attr('role', 'button')
					.attr('tabindex', 0)
					.attr('aria-label', (ingredient) => `Add ${ingredient.name} to the graph`)
					.attr('aria-disabled', (ingredient) => ingredient.isSelected)
					.on('click', (_event, ingredient) => {
						if (!ingredient.isSelected) onIngredientSelected(ingredient);
					})
					.on('keydown', (event, ingredient) => {
						if (event.key !== 'Enter' && event.key !== ' ') return;
						event.preventDefault();
						if (!ingredient.isSelected) onIngredientSelected(ingredient);
					})
			)
		);
		nodeSelection.call(nodeDragBehavior);

		nodeSelection
			.append('circle')
			.attr('r', (ingredient) => (ingredient.isSelected ? 33 : 27))
			.attr('fill', (ingredient) => (ingredient.isSelected ? '#315c45' : '#f1f5ee'))
			.attr('stroke', (ingredient) => (ingredient.isSelected ? '#244a36' : '#a9b9ad'))
			.attr('stroke-width', 2);

		nodeSelection
			.append('text')
			.attr('text-anchor', 'middle')
			.attr('dy', '0.35em')
			.attr('fill', (ingredient) => (ingredient.isSelected ? 'white' : '#29382f'))
			.attr('pointer-events', 'none')
			.text((ingredient) => ingredient.name);

		const ingredientLinkForce = /** @type {import('d3').ForceLink<GraphNode, GraphLink>} */ (
			/** @type {unknown} */ (d3.forceLink(graphLinks))
		);
		ingredientLinkForce.id((ingredient) => ingredient.id).distance(130).strength(0.25);
		const linkForce = /** @type {import('d3').Force<GraphNode, GraphLink>} */ (
			ingredientLinkForce
		);
		const chargeForce = /** @type {import('d3').Force<GraphNode, GraphLink>} */ (
			d3.forceManyBody().strength(-380)
		);
		const centerForce = /** @type {import('d3').Force<GraphNode, GraphLink>} */ (
			d3.forceCenter(width / 2, height / 2)
		);
		const ingredientCollisionForce = /** @type {import('d3').ForceCollide<GraphNode>} */ (
			/** @type {unknown} */ (d3.forceCollide())
		);
		ingredientCollisionForce.radius((ingredient) => (ingredient.isSelected ? 47 : 40));
		const collisionForce = /** @type {import('d3').Force<GraphNode, GraphLink>} */ (
			ingredientCollisionForce
		);
		const graphSimulation = /** @type {import('d3').Simulation<GraphNode, GraphLink>} */ (
			d3.forceSimulation(graphNodes)
		);
		forceSimulation = graphSimulation
			.force('link', linkForce)
			.force('charge', chargeForce)
			.force('center', centerForce)
			.force('collision', collisionForce)
			.on('tick', () => {
				for (const linkLineSelection of [linkHitAreaSelection, linkSelection]) {
					linkLineSelection
						.attr('x1', (link) =>
							typeof link.source === 'object' ? (link.source.x ?? 0) : 0
						)
						.attr('y1', (link) =>
							typeof link.source === 'object' ? (link.source.y ?? 0) : 0
						)
						.attr('x2', (link) =>
							typeof link.target === 'object' ? (link.target.x ?? 0) : 0
						)
						.attr('y2', (link) =>
							typeof link.target === 'object' ? (link.target.y ?? 0) : 0
						);
				}

				nodeSelection.attr(
					'transform',
					(ingredient) =>
						`translate(${ingredient.x ?? width / 2}, ${ingredient.y ?? height / 2})`
				);
			});
	}

	/** @param {number | GraphNode | string} endpoint */
	function getIngredientId(endpoint) {
			if (typeof endpoint === 'object') return endpoint.id;
			return typeof endpoint === 'number' ? endpoint : Number(endpoint);
	}

	/** @param {number | GraphNode | string} endpoint */
	function getIngredientName(endpoint) {
			if (typeof endpoint === 'object') return endpoint.name;
			const ingredient = threadRecords
				.flatMap((threadRecord) => threadRecord.ingredients)
				.find((candidate) => candidate.id === Number(endpoint));
			return ingredient?.name ?? '';
	}

	function openIngredientGroupPage() {
		const selectedIngredientIds = [
			...new Set(selectedIngredients.map((ingredient) => ingredient.id))
		].sort((firstId, secondId) => firstId - secondId);
		if (selectedIngredientIds.length < 3) return;

		const selectedNames = selectedIngredients.map((ingredient) => ingredient.name);
		const useIds = new Set(selectedNames).size !== selectedNames.length;
		const ingredientGroupPath = useIds
			? buildPairingUrl('ingredientId', selectedIngredientIds)
			: buildPairingUrl(
					'ingredient',
					[...selectedNames].sort((firstName, secondName) =>
						firstName.localeCompare(secondName)
					)
				);
		void goto(ingredientGroupPath);
	}

	/** @param {GraphLink} link */
	function openPairingPage(link) {
			const sourceIngredientName = getIngredientName(link.source);
			const targetIngredientName = getIngredientName(link.target);
			const [firstIngredientName, secondIngredientName] = [
				sourceIngredientName,
				targetIngredientName
			].sort((firstName, secondName) => firstName.localeCompare(secondName));
			const useIds = firstIngredientName === secondIngredientName;
			const pairingPath = useIds
				? buildPairingUrl('ingredientId', [
						getIngredientId(link.source),
						getIngredientId(link.target)
					])
				: buildPairingUrl('ingredient', [
						firstIngredientName,
						secondIngredientName
					]);
			void goto(pairingPath);
	}
</script>

<section class="graph-panel" aria-label="Ingredient connection graph" aria-busy={isLoadingThreads}>
	<div class="graph-actions">
		<button
			type="button"
			onclick={openIngredientGroupPage}
			disabled={selectedIngredients.length < 3}
		>
			View pairing for {selectedIngredients.length} ingredients
		</button>
		{#if selectedIngredients.length < 3}
			<p>Add at least three ingredients to view their shared threads.</p>
		{/if}
	</div>
	<div class="graph-frame" bind:this={graphContainer}>
		<svg bind:this={graphSvgElement} role="group" aria-label="Interactive ingredient graph"></svg>
		{#if !isLoadingThreads && selectedIngredients.length === 0}
			<p class="graph-hint">Add an ingredient to explore its connections.</p>
		{/if}
	</div>
	{#if isLoadingThreads}
		<p class="graph-status" role="status">Loading ingredient connections...</p>
	{:else if graphError}
		<p class="graph-status error-message" role="alert">{graphError}</p>
	{/if}
</section>

<style>
	.graph-panel {
		width: 100%;
	}

	.graph-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		margin: 0 0 1rem;
	}

	.graph-actions button {
		padding: 0.65rem 1rem;
		border: 1px solid #315c45;
		border-radius: 999px;
		background: #315c45;
		color: white;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	.graph-actions button:disabled {
		border-color: #cbd5cc;
		background: #e7ece7;
		color: #68756c;
		cursor: not-allowed;
	}

	.graph-actions p {
		margin: 0;
		color: #58675e;
		font-size: 0.875rem;
	}

	.graph-frame {
		position: relative;
		width: 100%;
		height: min(68vh, 46rem);
		min-height: 28rem;
		overflow: hidden;
		border: 1px solid #e0e6df;
		border-radius: 1.25rem;
		background:
			radial-gradient(ellipse at center, rgb(255 255 255 / 90%), rgb(243 247 240 / 96%)),
			#f3f7f0;
		box-shadow: 0 12px 40px rgb(34 50 42 / 7%);
	}

	svg {
		display: block;
		width: 100%;
		height: 100%;
		cursor: grab;
		touch-action: none;
	}

	svg:active {
		cursor: grabbing;
	}

	:global(.ingredient-node) {
		cursor: grab;
	}

	:global(.ingredient-node:active) {
		cursor: grabbing;
	}

	:global(.ingredient-node circle) {
		transition: r 120ms ease, filter 120ms ease;
	}

	:global(.ingredient-node:hover circle) {
		filter: drop-shadow(0 3px 4px rgb(30 45 34 / 22%));
	}

	:global(.pairing-link) {
		cursor: pointer;
	}

	:global(.pairing-link-hit-area) {
		pointer-events: stroke;
	}

	:global(.pairing-link:focus .pairing-link-line) {
		stroke: #263b2f;
		stroke-opacity: 1;
		stroke-width: 4;
	}

	:global(.ingredient-node text) {
		font-family: system-ui, sans-serif;
		font-size: 0.75rem;
		font-weight: 600;
		user-select: none;
	}

	.graph-hint {
		position: absolute;
		inset: 50% auto auto 50%;
		width: min(90%, 24rem);
		margin: 0;
		color: #627168;
		text-align: center;
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	.graph-status {
		margin: 0.75rem 0 0;
		color: #56655c;
		font-size: 0.875rem;
	}

	.error-message {
		color: #a42e2e;
	}

	@media (max-width: 40rem) {
		.graph-frame {
			height: 62vh;
			min-height: 24rem;
		}
	}
</style>
