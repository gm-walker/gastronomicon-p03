import { drizzle } from 'drizzle-orm/postgres-js';
import { eq, inArray } from 'drizzle-orm';
import postgres from 'postgres';
import {
	ingredient,
	ingredientSeason,
	ingredientTaste,
	ingredientThread,
	reply,
	thread,
	user
} from '../src/lib/server/db/schema.js';

const sampleIngredients = [
	{
		name: 'Apple',
		volume: 'moderate',
		weight: 'light-medium',
		region: 'Temperate',
		tastes: ['sweet', 'sour'],
		seasons: ['autumn']
	},
	{
		name: 'Lemon',
		volume: 'low',
		weight: 'light',
		region: 'Mediterranean',
		tastes: ['sour', 'bitter'],
		seasons: ['winter', 'spring']
	},
	{
		name: 'Tomato',
		volume: 'moderate-heavy',
		weight: 'medium',
		region: 'South America',
		tastes: ['sweet', 'sour', 'umami'],
		seasons: ['summer']
	},
	{
		name: 'Basil',
		volume: 'low-moderate',
		weight: 'light',
		region: 'Mediterranean',
		tastes: ['sweet', 'bitter'],
		seasons: ['summer']
	},
	{
		name: 'Mushroom',
		volume: 'moderate',
		weight: 'medium',
		region: 'Global',
		tastes: ['umami', 'bitter'],
		seasons: ['autumn']
	},
	{
		name: 'Rice',
		volume: 'heavy',
		weight: 'heavy',
		region: 'East Asia',
		tastes: ['sweet'],
		seasons: ['summer', 'autumn']
	},
	{
		name: 'Salmon',
		volume: 'moderate-heavy',
		weight: 'heavy',
		region: 'North Pacific',
		tastes: ['salty', 'umami'],
		seasons: ['spring', 'summer']
	},
	{
		name: 'Chili pepper',
		volume: 'low',
		weight: 'light',
		region: 'Central America',
		tastes: ['bitter'],
		seasons: ['summer', 'autumn']
	},
	{
		name: 'Potato',
		volume: 'heavy',
		weight: 'heavy',
		region: 'Andes',
		tastes: ['sweet', 'umami'],
		seasons: ['autumn', 'winter']
	},
	{
		name: 'Olive',
		volume: 'low-moderate',
		weight: 'light-medium',
		region: 'Mediterranean',
		tastes: ['salty', 'bitter'],
		seasons: ['autumn']
	}
];

const additionalIngredients = [
	{
		name: 'Pear',
		volume: 'moderate',
		weight: 'light-medium',
		region: 'Temperate',
		tastes: ['sweet', 'sour'],
		seasons: ['autumn', 'winter']
	},
	{
		name: 'Peach',
		volume: 'moderate',
		weight: 'light-medium',
		region: 'East Asia',
		tastes: ['sweet', 'sour'],
		seasons: ['summer']
	},
	{
		name: 'Strawberry',
		volume: 'low-moderate',
		weight: 'light',
		region: 'Europe',
		tastes: ['sweet', 'sour'],
		seasons: ['spring', 'summer']
	},
	{
		name: 'Blueberry',
		volume: 'low-moderate',
		weight: 'light',
		region: 'North America',
		tastes: ['sweet', 'sour'],
		seasons: ['summer']
	},
	{
		name: 'Orange',
		volume: 'moderate',
		weight: 'light-medium',
		region: 'Southeast Asia',
		tastes: ['sweet', 'sour', 'bitter'],
		seasons: ['winter']
	},
	{
		name: 'Garlic',
		volume: 'low',
		weight: 'light',
		region: 'Central Asia',
		tastes: ['bitter', 'umami'],
		seasons: ['summer', 'autumn']
	},
	{
		name: 'Ginger',
		volume: 'low-moderate',
		weight: 'light',
		region: 'East Asia',
		tastes: ['sweet', 'bitter'],
		seasons: ['autumn', 'winter']
	},
	{
		name: 'Onion',
		volume: 'moderate',
		weight: 'medium',
		region: 'Central Asia',
		tastes: ['sweet', 'bitter'],
		seasons: ['spring', 'autumn']
	},
	{
		name: 'Carrot',
		volume: 'moderate',
		weight: 'medium',
		region: 'Central Asia',
		tastes: ['sweet', 'bitter'],
		seasons: ['autumn', 'winter']
	},
	{
		name: 'Beet',
		volume: 'moderate-heavy',
		weight: 'heavy',
		region: 'Mediterranean',
		tastes: ['sweet', 'umami'],
		seasons: ['autumn', 'winter']
	},
	{
		name: 'Spinach',
		volume: 'low-moderate',
		weight: 'light',
		region: 'Persia',
		tastes: ['bitter', 'umami'],
		seasons: ['spring', 'autumn']
	},
	{
		name: 'Kale',
		volume: 'low-moderate',
		weight: 'medium',
		region: 'Mediterranean',
		tastes: ['bitter', 'umami'],
		seasons: ['spring', 'winter']
	},
	{
		name: 'Fennel',
		volume: 'low-moderate',
		weight: 'light-medium',
		region: 'Mediterranean',
		tastes: ['sweet', 'bitter'],
		seasons: ['spring', 'autumn']
	},
	{
		name: 'Cucumber',
		volume: 'moderate',
		weight: 'light',
		region: 'South Asia',
		tastes: ['sweet', 'bitter'],
		seasons: ['summer']
	},
	{
		name: 'Avocado',
		volume: 'moderate-heavy',
		weight: 'heavy',
		region: 'Central America',
		tastes: ['sweet', 'umami'],
		seasons: ['spring', 'summer']
	},
	{
		name: 'Corn',
		volume: 'moderate-heavy',
		weight: 'medium-heavy',
		region: 'Central America',
		tastes: ['sweet', 'umami'],
		seasons: ['summer', 'autumn']
	},
	{
		name: 'Black pepper',
		volume: 'low',
		weight: 'light',
		region: 'South India',
		tastes: ['bitter'],
		seasons: ['summer', 'winter']
	},
	{
		name: 'Cumin',
		volume: 'low',
		weight: 'light',
		region: 'Eastern Mediterranean',
		tastes: ['bitter', 'umami'],
		seasons: ['summer', 'autumn']
	},
	{
		name: 'Yogurt',
		volume: 'moderate',
		weight: 'medium',
		region: 'Central Asia',
		tastes: ['sour', 'sweet'],
		seasons: ['spring', 'summer']
	},
	{
		name: 'Honey',
		volume: 'low-moderate',
		weight: 'medium',
		region: 'Global',
		tastes: ['sweet'],
		seasons: ['summer', 'autumn']
	}
];

const sampleThreads = [
	{
		content: 'Tomato, basil, and olive make a bright summer combination.',
		rating: 5,
		authorId: 'seed-user-1',
		ingredientNames: ['Tomato', 'Basil', 'Olive'],
		replies: [
			{ content: 'Add a little lemon to sharpen the flavors.', authorId: 'seed-user-4' },
			{ content: 'This is especially good with ripe summer tomatoes.', authorId: 'seed-user-5' }
		]
	},
	{
		content: 'Apple, lemon, and basil bring a fresh sweet-tart balance to autumn dishes.',
		rating: 4,
		authorId: 'seed-user-2',
		ingredientNames: ['Apple', 'Lemon', 'Basil'],
		replies: [
			{ content: 'The lemon keeps the apple from tasting too sweet.', authorId: 'seed-user-3' },
			{ content: 'Works nicely in a warm salad, too.', authorId: 'seed-user-4' }
		]
	},
	{
		content: 'Mushroom, potato, and chili pepper add depth to a hearty meal.',
		rating: 5,
		authorId: 'seed-user-3',
		ingredientNames: ['Mushroom', 'Potato', 'Chili pepper'],
		replies: [
			{ content: 'Roast the potatoes first for extra texture.', authorId: 'seed-user-5' },
			{ content: 'A little olive brings the whole dish together.', authorId: 'seed-user-1' }
		]
	},
	{
		content: 'Tomato and basil make a simple, fragrant summer pairing.',
		rating: 5,
		authorId: 'seed-user-4',
		ingredientNames: ['Tomato', 'Basil'],
		replies: []
	},
	{
		content: 'Apple and lemon balance sweetness with a clean tart finish.',
		rating: 4,
		authorId: 'seed-user-5',
		ingredientNames: ['Apple', 'Lemon'],
		replies: []
	},
	{
		content: 'Mushroom and potato make a hearty, savory combination.',
		rating: 5,
		authorId: 'seed-user-1',
		ingredientNames: ['Mushroom', 'Potato'],
		replies: []
	},
	{
		content: 'Rice and salmon pair well for a satisfying, savory meal.',
		rating: 4,
		authorId: 'seed-user-2',
		ingredientNames: ['Rice', 'Salmon'],
		replies: []
	},
	{
		content: 'Chili pepper and olive bring warmth and a briny edge.',
		rating: 4,
		authorId: 'seed-user-3',
		ingredientNames: ['Chili pepper', 'Olive'],
		replies: []
	}
];

const sampleUsers = [
	{ id: 'seed-user-1', name: 'Alex Rivera', email: 'alex.rivera@example.test' },
	{ id: 'seed-user-2', name: 'Jordan Lee', email: 'jordan.lee@example.test' },
	{ id: 'seed-user-3', name: 'Morgan Patel', email: 'morgan.patel@example.test' },
	{ id: 'seed-user-4', name: 'Riley Chen', email: 'riley.chen@example.test' },
	{ id: 'seed-user-5', name: 'Casey Brooks', email: 'casey.brooks@example.test' }
];

const additionalThreads = [
	{
		content: 'Pear, ginger, and honey make a warming autumn dessert.',
		rating: 5,
		authorId: 'seed-user-1',
		ingredientNames: ['Pear', 'Ginger', 'Honey'],
		replies: [
			'Poaching the pears keeps their texture delicate.',
			'A little lemon brightens the honey.',
			'Fresh ginger gives this a pleasant warmth.',
			'Serve it with yogurt for a cool contrast.'
		]
	},
	{
		content: 'Peach, strawberry, yogurt, and honey make an easy summer bowl.',
		rating: 4,
		authorId: 'seed-user-2',
		ingredientNames: ['Peach', 'Strawberry', 'Yogurt', 'Honey'],
		replies: [
			'Choose ripe peaches so the fruit needs very little sweetener.',
			'The yogurt balances the berries nicely.',
			'Chill the bowl before serving.',
			'Orange zest would be good here too.'
		]
	},
	{
		content: 'Strawberry, blueberry, orange, and yogurt balance sweet and tart.',
		rating: 5,
		authorId: 'seed-user-3',
		ingredientNames: ['Strawberry', 'Blueberry', 'Orange', 'Yogurt'],
		replies: [
			'Segments of fresh orange add a juicy texture.',
			'Blueberries make the flavor rounder.',
			'Plain yogurt lets the fruit stand out.',
			'A short rest helps the juices mingle.'
		]
	},
	{
		content: 'Orange, carrot, ginger, and honey bring brightness to a winter soup.',
		rating: 5,
		authorId: 'seed-user-4',
		ingredientNames: ['Orange', 'Carrot', 'Ginger', 'Honey'],
		replies: [
			'Roast the carrots first for a deeper flavor.',
			'Add the orange near the end to keep it fresh.',
			'Ginger gives the soup a gentle heat.',
			'Use just a touch of honey to soften the citrus.'
		]
	},
	{
		content: 'Garlic, onion, mushroom, and tomato build a savory pan sauce.',
		rating: 5,
		authorId: 'seed-user-5',
		ingredientNames: ['Garlic', 'Onion', 'Mushroom', 'Tomato'],
		replies: [
			'Brown the mushrooms before adding the tomato.',
			'Slowly cooked onion makes the sauce sweeter.',
			'Garlic is best added after the onion softens.',
			'Basil would be a natural finish.'
		]
	},
	{
		content: 'Ginger, carrot, potato, and black pepper make a hearty mash.',
		rating: 4,
		authorId: 'seed-user-1',
		ingredientNames: ['Ginger', 'Carrot', 'Potato', 'Black pepper'],
		replies: [
			'Keep some potato cooking water for a smoother mash.',
			'Carrots add color as well as sweetness.',
			'Freshly ground pepper keeps the finish lively.',
			'A small amount of ginger is enough.'
		]
	},
	{
		content: 'Onion, tomato, basil, and garlic make a reliable quick sauce.',
		rating: 5,
		authorId: 'seed-user-2',
		ingredientNames: ['Onion', 'Tomato', 'Basil', 'Garlic'],
		replies: [
			'Let the onion soften before adding the garlic.',
			'Ripe tomatoes make this taste much brighter.',
			'Stir in the basil just before serving.',
			'Olive brings a nice savory note.'
		]
	},
	{
		content: 'Beet, yogurt, fennel, and orange make a crisp, tangy salad.',
		rating: 4,
		authorId: 'seed-user-3',
		ingredientNames: ['Beet', 'Yogurt', 'Fennel', 'Orange'],
		replies: [
			'Roasted beets work well if raw beet is too earthy.',
			'Thinly sliced fennel adds crunch.',
			'Orange helps lift the sweetness of the beet.',
			'Season the yogurt with a little black pepper.'
		]
	},
	{
		content: 'Spinach, strawberry, avocado, and lemon make a fresh lunch salad.',
		rating: 5,
		authorId: 'seed-user-4',
		ingredientNames: ['Spinach', 'Strawberry', 'Avocado', 'Lemon'],
		replies: [
			'Add the avocado at the last minute.',
			'The lemon keeps the fruit from feeling too sweet.',
			'Baby spinach has a mild flavor for this combination.',
			'A few basil leaves would fit right in.'
		]
	},
	{
		content: 'Kale, apple, lemon, and honey create a sweet-tart winter salad.',
		rating: 4,
		authorId: 'seed-user-5',
		ingredientNames: ['Kale', 'Apple', 'Lemon', 'Honey'],
		replies: [
			'Massage the kale with lemon to soften it.',
			'Use a crisp apple for extra crunch.',
			'A small drizzle of honey rounds out the dressing.',
			'Pear would make a nice variation.'
		]
	},
	{
		content: 'Fennel, salmon, orange, and olive make a bright savory pairing.',
		rating: 5,
		authorId: 'seed-user-1',
		ingredientNames: ['Fennel', 'Salmon', 'Orange', 'Olive'],
		replies: [
			'Roast the fennel alongside the salmon.',
			'Orange cuts through the richness of the fish.',
			'Use a little olive rather than overwhelming the dish.',
			'Add the citrus zest after cooking.'
		]
	},
	{
		content: 'Cucumber, yogurt, basil, and lemon make a cooling summer side.',
		rating: 4,
		authorId: 'seed-user-2',
		ingredientNames: ['Cucumber', 'Yogurt', 'Basil', 'Lemon'],
		replies: [
			'Drain the cucumber briefly so the yogurt stays thick.',
			'Fresh basil gives it a garden-like aroma.',
			'Lemon juice keeps the dressing lively.',
			'Chill it for a few minutes before serving.'
		]
	},
	{
		content: 'Avocado, corn, chili pepper, and tomato make a colorful bowl.',
		rating: 5,
		authorId: 'seed-user-3',
		ingredientNames: ['Avocado', 'Corn', 'Chili pepper', 'Tomato'],
		replies: [
			'Char the corn for a little smoky sweetness.',
			'Add chili gradually to keep the avocado in balance.',
			'Tomato brings enough acidity to brighten the bowl.',
			'Lemon is a good substitute when lime is not on hand.'
		]
	},
	{
		content: 'Corn, potato, cumin, and chili pepper turn into a warming stew.',
		rating: 4,
		authorId: 'seed-user-4',
		ingredientNames: ['Corn', 'Potato', 'Cumin', 'Chili pepper'],
		replies: [
			'Toast the cumin briefly before adding liquid.',
			'Cut the potatoes evenly so they cook at the same pace.',
			'Corn adds sweetness against the spice.',
			'Finish with a spoonful of yogurt.'
		]
	},
	{
		content: 'Black pepper, mushroom, garlic, and potato make a deep savory skillet.',
		rating: 5,
		authorId: 'seed-user-5',
		ingredientNames: ['Black pepper', 'Mushroom', 'Garlic', 'Potato'],
		replies: [
			'Give the mushrooms space in the pan to brown.',
			'Cracked pepper brings out their earthy flavor.',
			'Parboil the potatoes for a quicker finish.',
			'Add garlic after the mushrooms release their moisture.'
		]
	},
	{
		content: 'Cumin, rice, tomato, and yogurt make a comforting savory bowl.',
		rating: 4,
		authorId: 'seed-user-1',
		ingredientNames: ['Cumin', 'Rice', 'Tomato', 'Yogurt'],
		replies: [
			'Cook the cumin with the rice for an even aroma.',
			'Tomato makes a simple sauce for the grains.',
			'Cool yogurt gives the bowl a pleasant contrast.',
			'Add black pepper for a little extra warmth.'
		]
	},
	{
		content: 'Yogurt, honey, peach, and blueberry make a simple fruit dessert.',
		rating: 5,
		authorId: 'seed-user-2',
		ingredientNames: ['Yogurt', 'Honey', 'Peach', 'Blueberry'],
		replies: [
			'Grilled peaches would add a caramelized note.',
			'Blueberries bring a little tartness.',
			'Stir honey into the yogurt before topping.',
			'This also works well as a quick breakfast.'
		]
	},
	{
		content: 'Honey, apple, pear, and ginger make a fragrant baked fruit mix.',
		rating: 4,
		authorId: 'seed-user-3',
		ingredientNames: ['Honey', 'Apple', 'Pear', 'Ginger'],
		replies: [
			'Cut the fruit into similar-sized pieces.',
			'Ginger keeps the baked fruit from tasting flat.',
			'Use ripe pears and reduce the honey slightly.',
			'Serve warm with plain yogurt.'
		]
	},
	{
		content: 'Garlic, spinach, salmon, and lemon make a quick skillet dinner.',
		rating: 5,
		authorId: 'seed-user-4',
		ingredientNames: ['Garlic', 'Spinach', 'Salmon', 'Lemon'],
		replies: [
			'Wilt the spinach after the salmon is nearly done.',
			'Lemon brings out the clean flavor of the fish.',
			'Keep the garlic on gentle heat so it does not burn.',
			'Rice makes an easy base for the pan juices.'
		]
	},
	{
		content: 'Onion, carrot, tomato, and potato make a flexible vegetable stew.',
		rating: 4,
		authorId: 'seed-user-5',
		ingredientNames: ['Onion', 'Carrot', 'Tomato', 'Potato'],
		replies: [
			'Start with the onion and carrot for a sweeter base.',
			'Add the potato early enough to become tender.',
			'Tomato gives the broth a pleasant tang.',
			'Black pepper is a good finishing seasoning.'
		]
	},
	{
		content: 'Beet, orange, ginger, and yogurt balance earthy and bright flavors.',
		rating: 5,
		authorId: 'seed-user-1',
		ingredientNames: ['Beet', 'Orange', 'Ginger', 'Yogurt'],
		replies: [
			'Roast the beets until a knife slides in easily.',
			'Orange and ginger make a lively dressing.',
			'Serve the yogurt on the side to preserve its tang.',
			'This combination is good warm or chilled.'
		]
	},
	{
		content: 'Fennel, cucumber, basil, and lemon make a crisp green salad.',
		rating: 4,
		authorId: 'seed-user-2',
		ingredientNames: ['Fennel', 'Cucumber', 'Basil', 'Lemon'],
		replies: [
			'Slice the fennel as thinly as possible.',
			'Cucumber keeps the salad refreshing.',
			'Add basil just before tossing.',
			'Lemon juice is enough dressing for these flavors.'
		]
	},
	{
		content: 'Avocado, rice, salmon, and cucumber bring creamy and crisp textures.',
		rating: 5,
		authorId: 'seed-user-3',
		ingredientNames: ['Avocado', 'Rice', 'Salmon', 'Cucumber'],
		replies: [
			'Cool the rice slightly before assembling.',
			'Cucumber adds crunch alongside the creamy avocado.',
			'Lemon is a simple way to season the salmon.',
			'Keep the ingredients in separate sections for serving.'
		]
	},
	{
		content: 'Strawberry, honey, lemon, and basil make a fragrant fruit topping.',
		rating: 5,
		authorId: 'seed-user-4',
		ingredientNames: ['Strawberry', 'Honey', 'Lemon', 'Basil'],
		replies: [
			'Let the berries sit briefly with lemon.',
			'Basil adds an unexpected but gentle herbal note.',
			'Use honey sparingly if the fruit is already ripe.',
			'This is excellent over yogurt.'
		]
	},
	{
		content: 'Blueberry, peach, pear, and yogurt make a mellow fruit combination.',
		rating: 4,
		authorId: 'seed-user-5',
		ingredientNames: ['Blueberry', 'Peach', 'Pear', 'Yogurt'],
		replies: [
			'Choose firm pears so they keep their shape.',
			'Peach and blueberry are especially good together.',
			'Yogurt ties the different fruit textures together.',
			'A little orange zest would add brightness.'
		]
	},
	{
		content: 'Kale, carrot, potato, and cumin make a filling roasted plate.',
		rating: 4,
		authorId: 'seed-user-1',
		ingredientNames: ['Kale', 'Carrot', 'Potato', 'Cumin'],
		replies: [
			'Roast the potatoes and carrots until their edges brown.',
			'Add kale later so it does not overcook.',
			'Cumin complements the sweetness of the vegetables.',
			'Yogurt makes a quick cooling sauce.'
		]
	},
	{
		content: 'Corn, tomato, chili pepper, and olive make a savory summer relish.',
		rating: 5,
		authorId: 'seed-user-2',
		ingredientNames: ['Corn', 'Tomato', 'Chili pepper', 'Olive'],
		replies: [
			'Use fresh corn when it is in season.',
			'Olive adds a salty counterpoint to sweet corn.',
			'Chop the chili finely for an even distribution.',
			'Let the relish rest before serving.'
		]
	},
	{
		content: 'Ginger, orange, salmon, and rice create a bright weeknight meal.',
		rating: 4,
		authorId: 'seed-user-3',
		ingredientNames: ['Ginger', 'Orange', 'Salmon', 'Rice'],
		replies: [
			'Grate the ginger finely so it blends into the sauce.',
			'Orange juice makes a quick glaze for the salmon.',
			'Cook the rice while the fish roasts.',
			'Add a little black pepper at the table.'
		]
	},
	{
		content: 'Garlic, mushroom, onion, and potato make a satisfying roast.',
		rating: 5,
		authorId: 'seed-user-4',
		ingredientNames: ['Garlic', 'Mushroom', 'Onion', 'Potato'],
		replies: [
			'Cut the potato smaller than the mushrooms so they finish together.',
			'Onion becomes sweet as it roasts.',
			'Add the garlic partway through to prevent scorching.',
			'Fresh black pepper is a nice final touch.'
		]
	},
	{
		content: 'Pear, beet, spinach, and yogurt make a colorful autumn salad.',
		rating: 4,
		authorId: 'seed-user-5',
		ingredientNames: ['Pear', 'Beet', 'Spinach', 'Yogurt'],
		replies: [
			'Use cooked beets for a softer contrast with fresh pear.',
			'Spinach keeps the salad tender rather than bitter.',
			'Season the yogurt with lemon before dressing.',
			'The sweet pear balances the earthy beet.'
		]
	},
	{
		content: 'Peach, orange, honey, and ginger make a fragrant warm compote.',
		rating: 5,
		authorId: 'seed-user-1',
		ingredientNames: ['Peach', 'Orange', 'Honey', 'Ginger'],
		replies: [
			'Simmer gently so the peaches hold their shape.',
			'Orange peel adds aroma without extra sweetness.',
			'Ginger gives the compote a warming finish.',
			'Serve it with yogurt or over rice pudding.'
		]
	},
	{
		content: 'Cucumber, avocado, spinach, and yogurt make a cool green bowl.',
		rating: 4,
		authorId: 'seed-user-2',
		ingredientNames: ['Cucumber', 'Avocado', 'Spinach', 'Yogurt'],
		replies: [
			'Blend part of the cucumber into the yogurt for a dressing.',
			'Keep some cucumber pieces whole for crunch.',
			'Avocado makes the bowl feel more substantial.',
			'Lemon helps keep the avocado bright.'
		]
	},
	{
		content: 'Onion, cumin, corn, and tomato make a versatile savory filling.',
		rating: 5,
		authorId: 'seed-user-3',
		ingredientNames: ['Onion', 'Cumin', 'Corn', 'Tomato'],
		replies: [
			'Toast cumin with the onion to release its aroma.',
			'Let the tomato cook down before adding the corn.',
			'The filling works well with rice or potatoes.',
			'Add chili pepper if you want more heat.'
		]
	},
	{
		content: 'Carrot, fennel, orange, and honey make a bright roasted side.',
		rating: 4,
		authorId: 'seed-user-4',
		ingredientNames: ['Carrot', 'Fennel', 'Orange', 'Honey'],
		replies: [
			'Cut the vegetables on a diagonal for more browned edges.',
			'Orange juice helps glaze the carrots.',
			'Fennel becomes sweeter as it roasts.',
			'Finish with orange zest rather than extra honey.'
		]
	}
];

const allSampleIngredients = [...sampleIngredients, ...additionalIngredients];
const allSampleThreads = [
	...sampleThreads,
	...additionalThreads.map(({ replies, ...sample }, threadIndex) => ({
		...sample,
		replies: replies.map((content, replyIndex) => ({
			content,
			authorId:
				sampleUsers[(threadIndex + replyIndex + 1) % sampleUsers.length].id
		}))
	}))
];

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');

const client = postgres(databaseUrl);
const db = drizzle({ client });

try {
	const {
		insertedCount,
		insertedUserCount,
		insertedThreadCount,
		insertedReplyCount
	} =
		await db.transaction(async (tx) => {
			const names = allSampleIngredients.map(({ name }) => name);
		const existing = await tx
			.select()
			.from(ingredient)
			.where(inArray(ingredient.name, names));
		const ingredientsByName = new Map(
			existing.map((entry) => [entry.name, entry])
		);
		let insertedCount = 0;

		for (const sample of allSampleIngredients) {
			let savedIngredient = ingredientsByName.get(sample.name);

			if (!savedIngredient) {
				[savedIngredient] = await tx
					.insert(ingredient)
					.values({
						name: sample.name,
						volume: sample.volume,
						weight: sample.weight,
						region: sample.region
					})
					.returning();
				ingredientsByName.set(sample.name, savedIngredient);
				insertedCount += 1;
			}

			await tx
				.insert(ingredientTaste)
				.values(
					sample.tastes.map((taste) => ({
						ingredientId: savedIngredient.id,
						taste
					}))
				)
				.onConflictDoNothing();
			await tx
				.insert(ingredientSeason)
				.values(
					sample.seasons.map((season) => ({
						ingredientId: savedIngredient.id,
						season
					}))
				)
				.onConflictDoNothing();
		}

		const userIds = sampleUsers.map(({ id }) => id);
		const existingUsers = await tx
			.select()
			.from(user)
			.where(inArray(user.id, userIds));
		const usersById = new Map(existingUsers.map((entry) => [entry.id, entry]));
		let insertedUserCount = 0;

		for (const sample of sampleUsers) {
			if (usersById.has(sample.id)) continue;

			const [savedUser] = await tx.insert(user).values(sample).returning();
			usersById.set(sample.id, savedUser);
			insertedUserCount += 1;
		}

		const threadContents = allSampleThreads.map(({ content }) => content);
		const existingThreads = await tx
			.select()
			.from(thread)
			.where(inArray(thread.content, threadContents));
		const threadsByContent = new Map(
			existingThreads.map((entry) => [entry.content, entry])
		);
		let insertedThreadCount = 0;
		let insertedReplyCount = 0;

		for (const sample of allSampleThreads) {
			let savedThread = threadsByContent.get(sample.content);
			const author = usersById.get(sample.authorId);
			if (!author) throw new Error(`Missing seeded user: ${sample.authorId}`);

			if (!savedThread) {
				[savedThread] = await tx
					.insert(thread)
					.values({
						authorId: author.id,
						content: sample.content,
						rating: sample.rating
					})
					.returning();
				threadsByContent.set(sample.content, savedThread);
				insertedThreadCount += 1;
			} else {
				await tx
					.update(thread)
					.set({ authorId: author.id })
					.where(eq(thread.id, savedThread.id));
			}

			await tx
				.insert(ingredientThread)
				.values(
					sample.ingredientNames.map((name) => {
						const linkedIngredient = ingredientsByName.get(name);
						if (!linkedIngredient) {
							throw new Error(`Missing seeded ingredient: ${name}`);
						}
						return {
							ingredientId: linkedIngredient.id,
							threadId: savedThread.id
						};
					})
				)
				.onConflictDoNothing();

			const existingReplies = await tx
				.select({ id: reply.id, content: reply.content })
				.from(reply)
				.where(eq(reply.threadId, savedThread.id));
			const existingRepliesByContent = new Map(
				existingReplies.map((entry) => [entry.content, entry])
			);

			for (const sampleReply of sample.replies) {
				const replyAuthor = usersById.get(sampleReply.authorId);
				if (!replyAuthor) {
					throw new Error(`Missing seeded user: ${sampleReply.authorId}`);
				}

				const existingReply = existingRepliesByContent.get(sampleReply.content);
				if (existingReply) {
					await tx
						.update(reply)
						.set({ authorId: replyAuthor.id })
						.where(eq(reply.id, existingReply.id));
				} else {
					await tx.insert(reply).values({
						threadId: savedThread.id,
						authorId: replyAuthor.id,
						content: sampleReply.content
					});
					insertedReplyCount += 1;
				}
			}
		}

		return {
			insertedCount,
			insertedUserCount,
			insertedThreadCount,
			insertedReplyCount
		};
	});

	console.info(
		`Seeded ${insertedCount} new ingredients, ${insertedUserCount} new users, ${insertedThreadCount} new threads, and ${insertedReplyCount} new replies.`
	);
} finally {
	await client.end();
}
