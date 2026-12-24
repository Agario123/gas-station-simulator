// THE BAR AT THE LAST BALE. Mix two or three things. Known mixes have a name and do something odd to you.
// strong: how much alcohol is in it. color: how it looks in the glass
export const shelf = {
  whiskey: { name: 'Whiskey', color: '#b5651d', strong: 1 }, gin: { name: 'Gin', color: '#d7e6e4', strong: 1 }, rum: { name: 'Rum', color: '#7a3b1a', strong: 1 }, vodka: { name: 'Vodka', color: '#e9eef0', strong: 1 }, tequila: { name: 'Tequila', color: '#e3c465', strong: 1 },
  lemon: { name: 'Lemon', color: '#f2dc4e' }, honey: { name: 'Honey', color: '#e09a1f' }, ginger: { name: 'Ginger beer', color: '#e8d39a' }, coffee: { name: 'Coffee', color: '#3b2114' }, cola: { name: 'Cola', color: '#4a2016' }, cream: { name: 'Cream', color: '#f7eedd' }, mint: { name: 'Mint', color: '#6fb36a' },
  hot: { name: 'Hot sauce', color: '#cf3a1c' }, glow: { name: 'Green stuff', color: '#7dff5a' },
};

// seconds: how long it lasts, in real seconds. color: the little tag on screen
export const effects = {
  moon: { name: 'Moon Boots', seconds: 120, color: '#8fb8ff', about: 'You weigh almost nothing. Jump!' },
  spring: { name: 'Spring Legs', seconds: 120, color: '#ffd76a', about: 'You jump much higher.' },
  zoom: { name: 'Lightning Legs', seconds: 120, color: '#ffb03a', about: 'You run a lot faster.' },
  tiny: { name: 'Pocket Size', seconds: 100, color: '#9df0c0', about: 'Everything got very big. Or did you get small?' },
  brain: { name: 'Big Thinker', seconds: 120, color: '#ffb7c8', about: 'So many thoughts. So little hat. Switch to third person to see.' },
  charm: { name: 'Silver Tongue', seconds: 300, color: '#ffe08a', about: 'Customers tip double, once you are back at work.' },
  cat: { name: 'Cat Eyes', seconds: 240, color: '#c9ff7a', about: 'You can see in the dark.' },
  dragon: { name: 'Dragon Breath', seconds: 90, color: '#ff7a3a', about: 'Uh oh. You feel a burp coming.' },
  hiccups: { name: 'Hiccups', seconds: 75, color: '#d6c2ff', about: 'Hic!' },
  film: { name: 'Old Timer', seconds: 90, color: '#d8c9a8', about: 'It is 1923 and everything is fine.' },
};

// gives: one effect or more. strong comes from what is in it. hint: shown in the recipe book until you find it
export const recipes = [
  { mix: ['rum', 'mint', 'lemon'], name: 'The Moonjito', gives: ['moon'], words: 'Tastes like a leap for mankind.', hint: 'A sailor\'s drink with leaves in it. Light as air.' },
  { mix: ['gin', 'lemon', 'honey'], name: "The Bee's Knees", gives: ['spring'], words: 'Your knees are buzzing.', hint: 'What a bee would order. Good for the knees.' },
  { mix: ['vodka', 'ginger', 'lemon'], name: 'The Runaway Mule', gives: ['zoom'], words: 'It kicks.', hint: 'Clear, sour and gingery. Stubborn animals love it.' },
  { mix: ['gin', 'mint', 'glow'], name: "Alice's Mistake", gives: ['tiny'], words: 'The label only says DRINK ME.', hint: 'Garden leaves, a clear spirit, and something she should not have touched.' },
  { mix: ['whiskey', 'coffee', 'honey'], name: 'The Professor', gives: ['brain'], words: 'You suddenly understand taxes.', hint: 'Wide awake, a little sweet, very well read.' },
  { mix: ['whiskey', 'lemon', 'honey'], name: 'The Silver Tongue', gives: ['charm'], words: 'Smooth. And now, so are you.', hint: 'What a salesman drinks for a sore throat.' },
  { mix: ['vodka', 'coffee', 'cream'], name: 'The Night Shift', gives: ['cat'], words: 'You know this shift well.', hint: 'Black and white, for people who work late.' },
  { mix: ['tequila', 'hot', 'lemon'], name: "Dragon's Breakfast", gives: ['dragon'], words: 'Please point your face away from the curtains.', hint: 'From the desert. Red, sour and a bad idea.' },
  { mix: ['rum', 'cola', 'lemon'], name: 'The Fizzy Crab', gives: ['hiccups'], words: 'It walks sideways on the way down.', hint: 'The neighbors\' favorite. Brown bubbles and a sour twist.' },
  { mix: ['whiskey', 'cola'], name: 'The Old Regular', gives: ['film'], words: 'The same order since 1923.', hint: 'Only two things in it. Your grandfather had one.' },
  { mix: ['coffee', 'cream', 'honey'], name: 'The Designated Driver', gives: [], sober: true, words: 'No alcohol at all. Your head is clear again.', hint: 'Nothing strong in it. Clears your head.' },
  { mix: ['coffee', 'hot', 'glow'], name: 'The Last Bale', gives: ['moon', 'zoom', 'cat', 'dragon'], strong: 1, words: 'The house special. The lights dim. Somewhere, a goat nods.', hint: 'The house special. Somebody wrote it down, but not in here.' },
];
export const swamp = { name: 'Swamp Water', words: ['That was not a recipe.', 'Tastes like the bottom of a boot.', 'The cat left the room.', 'Bold. Wrong, but bold.'], seconds: 30 };

// Notes on the board behind the bookcase, read one at a time
export const boardNotes = [
  'The cold one in the cooler: hates salt. Leaves if it thinks we are closing.',
  'Pump 6 rang at 3 AM again. Nobody was there. The nozzle was warm.',
  'It has antlers. It stands at the tree line. Closer when the outside lights are off.',
  'If you smell boiling water, do not go and look for the kettle.',
  'My best drink, so I never forget: something BLACK, something HOT, something that GLOWS.',
  'If you are reading this, you moved the bale. Welcome. Feed the cat. - The Colonel',
];
