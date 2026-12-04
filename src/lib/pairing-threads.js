/**
 * Put threads containing exactly the specified pair before threads that include
 * the pair alongside additional ingredients, preserving the input order in each group.
 * @template {{ ingredients: { id: number }[] }} T
 * @param {T[]} threads
 * @param {number} firstIngredientId
 * @param {number} secondIngredientId
 * @returns {T[]}
 */
export function prioritizeExactPairThreads(threads, firstIngredientId, secondIngredientId) {
	/** @type {T[]} */
	const exactPairThreads = [];
	/** @type {T[]} */
	const otherThreads = [];

	for (const thread of threads) {
		const ingredientIds = thread.ingredients.map(({ id }) => id);
		const hasExactPair =
			ingredientIds.length === 2 &&
			ingredientIds.includes(firstIngredientId) &&
			ingredientIds.includes(secondIngredientId);
		(hasExactPair ? exactPairThreads : otherThreads).push(thread);
	}

	return [...exactPairThreads, ...otherThreads];
}

/**
 * @template {{ rating: number | null }} T
 * @param {T[]} threads
 * @returns {number | null}
 */
export function averageThreadRating(threads) {
	const ratedThreads = threads.filter(({ rating }) => rating !== null);
	if (ratedThreads.length === 0) return null;

	return (
		ratedThreads.reduce((total, { rating }) => total + (rating ?? 0), 0) / ratedThreads.length
	);
}
