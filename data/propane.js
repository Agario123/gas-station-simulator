// PROPANE. Prices, rules and what people say. Money is in cents. The place itself is under 'propane' in layout-station.js.
export const propane = {
  price: 400,              // for one gallon
  full: 4.5,               // gallons in a full tank
  most: 5.2,               // it can not hold more than this
  tooOld: 12,              // tanks older than this many years may not be filled
  hours: [7, 21],          // people come for propane between these hours
  chance: 0.09,            // how often a stranger wants propane instead of shopping
  speed: 0.8,              // gallons a second
  green: [-0.12, 0.08],    // how far off the mark still counts as perfect, in gallons
  light: 500,              // what you take off the price when a tank is too light
  spray: 200,              // lost when the hose comes off with the valve open
  fine: 5000,              // for filling a tank you should have turned down
  over: 2500,              // for handing back a tank that is too full
  tips: [200, 300, 400, 500],
  patience: 150,           // seconds they wait beside the cage
};
// For everyone who has no words of their own. {n} is how many gallons
export const words = {
  ask: ['Can I get a propane tank filled?', 'Do you fill propane? I got a tank in the car.', 'Need a propane fill. Cookout tonight.'],
  some: ['Can I get {n} gallons of propane? Not the whole tank.', "Just {n} gallons of propane, please. That's all I need."],
  two: ['Can I get two propane tanks filled?'],
  yes: "Great, I'll grab it and meet you out there.", yes2: "Great, I'll grab them and meet you out there.", no: 'Alright. Maybe next time.',
  waiting: ['Here you go.', "It's all yours."], nag: 'Is somebody coming to fill this?', gone: "Forget it. I'll go somewhere else.",
  perfect: 'Perfect. See you inside.', fine: 'Thanks. See you inside.', light: 'Feels a little light...', heavy: "That's more than I asked for. I'm not paying extra.",
  bad: "Really? Huh. I guess I'll get a new one.", wrong: "What? There's nothing wrong with it!", pay: 'Just the propane.', shop: 'The propane, and this.',
};
// The regulars. often: how likely on each visit. tanks: how many. bad: how often a tank is no good
export const regulars = {
  Eric: { often: 0.35, tanks: [1, 2, 2], bad: 0.04, tips: [400, 500, 600], ask: ['Need a propane tank filled. For the boat.'], two: ['Two propane tanks. Shop goes through it fast.'], yes: "Yep. Meet you at the cage.", yes2: "Yep. Meet you at the cage.", waiting: ["Take your time. Do it right."], perfect: "Dead on. That's how you do it.", light: "Little light. I can tell.", no: "Fair enough. I'd have said the same.", wrong: "That tank's fine. I checked it myself." },
  Danny: { often: 0.35, tanks: [1, 1, 2], bad: 0.45, tips: [200, 300, 400], ask: ["Dude, can you fill my propane tank? It's vintage."], two: ["Two propane tanks, my man! One of them's a classic."], yes: "Sweet! Last one there's a rotten egg!", yes2: "Sweet! Last one there's a rotten egg!", waiting: ["She's a beauty, right?", "Found it behind the boat shop."], perfect: "Whoa. Perfect. You're an artist, dude.", light: "Feels light, dude. Or I got stronger.", no: "Aw, man. It was my grandpa's.", wrong: "Dude! That's the good one!" },
};
// chance of each problem, for strangers together
export const bad = 0.18;
export const flaws = {
  old: 'That tank was {years} years old. Good call.', rust: 'That tank was rusted through. Good call.', dent: 'That tank had a big dent. Good call.',
};
