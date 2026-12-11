import { describe, expect, test } from 'vitest';
import { ingredientsToAdd } from './ingredient-search.js';

const availableIngredients = [
	{ id: 1, name: 'Tomato', volume: 'moderate', weight: 'medium', region: 'South America' },
	{ id: 2, name: 'Basil', volume: 'low', weight: 'light', region: 'Mediterranean' }
];

describe('ingredient search', () => {
	test('resolves comma-separated names with whitespace and case ignored', () => {
		expect(ingredientsToAdd(' tomato,  BASIL ', availableIngredients, [])).toEqual({
			ingredients: availableIngredients,
			errorMessage: ''
		});
	});

	test('rejects unknown or duplicate names without returning partial results', () => {
		expect(ingredientsToAdd('Tomato, Unknown', availableIngredients, [])).toEqual({
			ingredients: [],
			errorMessage: 'Choose ingredients from the available names: Unknown.'
		});
		expect(ingredientsToAdd('Tomato, tomato', availableIngredients, [])).toEqual({
			ingredients: [],
			errorMessage: 'Tomato is listed more than once.'
		});
	});

	test('rejects ingredients already selected and ignores empty list items', () => {
		expect(ingredientsToAdd('Tomato, , Basil,', availableIngredients, [1])).toEqual({
			ingredients: [],
			errorMessage: 'Tomato is already in the graph.'
		});
		expect(ingredientsToAdd(' , ', availableIngredients, [])).toEqual({
			ingredients: [],
			errorMessage: ''
		});
	});
});
