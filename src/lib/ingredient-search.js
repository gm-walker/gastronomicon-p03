/**
 * @typedef {{ id: number, name: string, volume: string, weight: string, region: string }} Ingredient
 */

/**
 * @param {string} searchTerm
 * @param {Ingredient[]} availableIngredients
 * @param {number[]} selectedIngredientIds
 * @returns {{ ingredients: Ingredient[], errorMessage: string }}
 */
export function ingredientsToAdd(searchTerm, availableIngredients, selectedIngredientIds) {
	const names = searchTerm
		.split(',')
		.map((name) => name.trim())
		.filter(Boolean);
	if (names.length === 0) return { ingredients: [], errorMessage: '' };

	const ingredients = names.map((name) =>
		availableIngredients.find(
			(ingredient) => ingredient.name.toLocaleLowerCase() === name.toLocaleLowerCase()
		)
	);
	const missingNames = names.filter((_name, index) => !ingredients[index]);
	if (missingNames.length > 0) {
		return {
			ingredients: [],
			errorMessage: `Choose ingredients from the available names: ${missingNames.join(', ')}.`
		};
	}

	/** @type {Set<number>} */
	const seenIngredientIds = new Set();
	for (const ingredient of ingredients) {
		if (!ingredient) continue;
		if (seenIngredientIds.has(ingredient.id)) {
			return {
				ingredients: [],
				errorMessage: `${ingredient.name} is listed more than once.`
			};
		}
		if (selectedIngredientIds.includes(ingredient.id)) {
			return {
				ingredients: [],
				errorMessage: `${ingredient.name} is already in the graph.`
			};
		}
		seenIngredientIds.add(ingredient.id);
	}

	return {
		ingredients: ingredients.filter((ingredient) => ingredient !== undefined),
		errorMessage: ''
	};
}
