/**
 * @param {string[]} names
 * @returns {string[]}
 */
export function canonicalPairingNames(names) {
	return [...names].sort((firstName, secondName) =>
		firstName.localeCompare(secondName)
	);
}

/**
 * @param {number[]} ids
 * @returns {number[]}
 */
export function canonicalPairingIds(ids) {
	return [...ids].sort((firstId, secondId) => firstId - secondId);
}

/**
 * @param {'ingredient' | 'ingredientId'} parameterName
 * @param {string[] | number[]} values
 * @returns {string}
 */
export function buildPairingUrl(parameterName, values) {
	const query = values
		.map((value) => `${parameterName}=${encodeURIComponent(String(value))}`)
		.join('&');
	return query ? `/pairing?${query}` : '/pairing';
}

/**
 * @param {{ getAll(name: string): string[] }} searchParams
 * @returns {{ type: 'names', values: string[] } | { type: 'ids', values: number[] } | { type: 'invalid', message: string }}
 */
export function parsePairingSearch(searchParams) {
	const names = searchParams.getAll('ingredient');
	const ids = searchParams.getAll('ingredientId');

	if (names.length > 0 && ids.length > 0) {
		return {
			type: 'invalid',
			message: 'Use either ingredient names or ingredient IDs, not both.'
		};
	}

	const values = names.length > 0 ? names : ids;
	if (values.length < 2) {
		return {
			type: 'invalid',
			message: 'A pairing needs at least two ingredients.'
		};
	}

	if (names.length > 0) {
		if (new Set(names).size !== names.length) {
			return {
				type: 'invalid',
				message: 'A pairing needs distinct ingredient names.'
			};
		}
		return { type: 'names', values: names };
	}

	const parsedIds = ids.map((id) => Number(id));
	if (
		ids.some((id) => !/^[1-9]\d*$/.test(id)) ||
		parsedIds.some(
			(id) => !Number.isSafeInteger(id) || id > 2_147_483_647
		) ||
		new Set(parsedIds).size !== parsedIds.length
	) {
		return {
			type: 'invalid',
			message: 'A pairing needs distinct, valid ingredient IDs.'
		};
	}
	return { type: 'ids', values: parsedIds };
}
