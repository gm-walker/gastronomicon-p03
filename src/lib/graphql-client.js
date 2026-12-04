/**
 * @template ResponseData
 * @param {string} query
 * @returns {Promise<ResponseData>}
 */
export async function requestGraphQL(query) {
	const response = await fetch('/api/graphql', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ query })
	});

	/** @type {{ data?: ResponseData, errors?: { message: string }[] }} */
	const result = await response.json();

	if (!response.ok) {
		throw new Error(`GraphQL request failed with status ${response.status}`);
	}
	if (result.errors?.length) {
		throw new Error(result.errors.map(({ message }) => message).join('; '));
	}
	if (!result.data) {
		throw new Error('GraphQL response did not contain data');
	}

	return result.data;
}
