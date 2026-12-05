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
