// CHARACTERS. The main people of the story. Backstories and abilities are planned in GAME_DESIGN.md
// and get added here in the stage that builds them. Everyday locals are in customers.js.
//
// HOW A LOOK WORKS (also for customers.js). Leave out anything you don't need.
//   skin, hair, shirt, trim, pants, shoes, cap: colors        size: 1 is normal height
//   hairStyle: short, buzz, bun, bob, long, curly, swept             beard: full, short, scruff, stubble, goatee, mustache
//   hat: cap, beanie, cowboy    hatPaint: camo, straw         glasses: thin, thick, cat, shades
//   top: tee, polo, button, flannel, hoodie, scrubs, vest, tank, work, blouse
//   sleeves: long (or short if left out)                      legs: jeans, cargo, sweats, shorts, skirt
//   lids: 0 wide awake, 0.5 sleepy                            mouth: smile, smirk, grin, frown, flat
//   body: { shoulders, width, belly, hips, bust }             shape: { wide, jaw, tall } of the head
export const characters = {
  slade: {
    name: 'Slade',
    player: true,
    // Look is still to be decided. Change any color here.
    look: { skin: '#d09a74', hair: '#3a2a22', hairStyle: 'short', cap: '#1d1e22', shirt: '#c4252b', trim: '#8e1a22', top: 'polo', pants: '#2f3947', shoes: '#1d1d20', beard: 'stubble', tired: true, lids: 0.38, mouth: 'flat' },
  },

  // The friends. 'visits' are the hours they show up each day (within 3 and a half hours). 'friends' says who they talk about when both are here
  sergey: {
    name: 'Sergey', age: 41, about: 'Delivers pizza down the street. Will bet on anything, even which raindrop wins.',
    regular: true,   // never needs an ID check, and sometimes asks for a discount
    deal: { ask: ["Yei Yei! For your best customer, a small discount, yes?", "Manishma! I bring you luck. You bring me discount?"], yes: "Yei Yei! Now this is a store!" },
    likes: ['starla', 'energy'], always: 'starla', car: ['midsize', '#f1f2f0', 'pizza'], pays: 1, visits: [0.5, 20.3], pose: 'hip',   // only between 8 PM and 4 AM
    hello: ["Manishma!", "Yei Yei!", "Trevor? Ten years I know him. He has not aged one day. He says it is cardio.", "Manishma! I bet you five dollars it rains.", "Yei Yei! Only one pizza got lost today.", "Manishma! You work too much. Me, I work also too much.",
      "Yei Yei! At night, my friend, you keep the lights on.", { about: 'starla', say: "Manishma! The Starla is not for driving. Is for after." }],
    // Said when something is coming later that night
    omen: {   // what he says when something is coming tonight
      coldone: "Manishma. Your big fridge, it hums a bad song tonight. Keep something from Danny in the pocket.",
      antlered: "Tonight I saw a tree with eyes. Listen to me. If the lights go, do not turn your back to it.",
    },
    thanks: "Yei Yei!",
    // DOUBLE OR NOTHING. When you total his things he offers a coin flip. {sum} is what he owes.
    // Every win doubles what he pays, up to this many wins in a row. One loss and he pays nothing
    bet: {
      wins: 2,
      offer: ["Yei Yei! {sum}? Double or nothing. You call it!", "Manishma! {sum}... let the coin decide?", "{sum}? I have a feeling tonight. Double or nothing!"],
      no: "Boring! Okay, okay.",
      flip: ["Watch the coin, my friend...", "Up, up, up...", "Come on, coin!"],
      win: ["Ahh! You win. Again! Double or nothing!", "No! How?! Okay, one more time?"],
      top: "Twice! You are a lucky devil. Take it, take it.",
      lose: ["Yei Yei! Tonight luck is with ME!", "Ha! The coin, she loves Sergey!"],
      paid: "I win it back next time. Yei Yei!", free: "Thank you for the present, my friend. Yei Yei!",
    },
    look: { skin: '#e2ab8c', hair: '#a98262', brow: '#7a5a40', hairStyle: 'buzz', shirt: '#34363a', trim: '#1d1e22', top: 'tee', logo: 'skyline', loose: 0.018, pants: '#1b1c20', legs: 'sweats', baggy: 0.018, shoes: '#17181b', sole: '#efece2',
      lids: 0.42, mouth: 'smirk', foreheadLines: true, ears: 1.35, nose: 1.1, neck: 1.25, blush: '#c4584a', body: { shoulders: 1.16, width: 1.14, belly: 0.018, hips: 1.08 }, shape: { wide: 1.06, jaw: 1.14, tall: 0.97 }, arms: 1.14, size: 1.02 },
  },
  eric: {
    name: 'Eric', age: 30, about: 'Fixes boats at the shop nearby. If it has an engine, he has already taken it apart.',
    regular: true,   // never needs an ID check, and sometimes asks for a discount
    deal: { ask: ["Any chance of the regular's discount?", "I'm in here twice a day. That's gotta be worth something off."], yes: "Appreciate that. You're alright." },
    likes: ['rockies', 'jerky', 'coffee'], always: 'rockies', car: ['crewcab', '#f1f2f0'], pays: 0.6, visits: [12, 17], friend: 'Danny',
    hello: ["Hey man. Boat's running. Mostly.", "I looked at Trevor's car once. No engine in it. Ran great.", "If it rattles, I can fix it.", "Propane's no problem. Just holler.", { about: 'rockies', say: "Banquet dinner. In a can." }],
    together: "Danny's paying. He just doesn't know it yet.",
    thanks: "Alright. Holler if something breaks.",
    // QUICK FIX. While something is broken you can ask him to fix it, one thing per visit. His 'always' drink is on the house for it
    fix: {
      seconds: 9,
      notice: "Heard something's busted. Want me to look?",
      yes: "Yep. Twelve pack's on you, and it's done.",
      start: "Alright. Let me see it.",
      work: ["Yep. There's your problem.", "Who put this together?", "Hold on... almost.", "Just like a boat. Drier.", "That's not supposed to be loose."],
      done: "Good as new. Mostly.", none: "Huh. Already running. Free beer, then.", deal: "No beer, no fix. Fair's fair.",
    },
    look: { skin: '#e8b08e', hair: '#b08850', beardColor: '#a87a45', brow: '#8a6638', hairStyle: 'long', beard: 'short', beardLong: 0.045, hat: 'cowboy', cap: '#e8c65a', hatPaint: 'straw', hatBand: '#3a2a1a', glasses: 'shades',
      shirt: '#5f7f9c', trim: '#3f5a74', top: 'work', badge: 'ERIC', rolled: true, pants: '#232936', legs: 'cargo', baggy: 0.01, shoes: '#4a3526', tattoo: true, mouth: 'flat', lids: 0.32, nose: 1.25, neck: 1.2, blush: '#c4584a',
      body: { shoulders: 1.14, width: 1.08, belly: 0.012, hips: 1.02 }, shape: { wide: 1.0, jaw: 1.06, tall: 1.03 }, arms: 1.12, size: 1.05 },
  },
  danny: {
    name: 'Danny', age: 27, about: 'Does odd jobs at the boat shop. His pockets are full of things that might be useful.',
    regular: true,   // never needs an ID check, and sometimes asks for a discount
    deal: { ask: ["Dude, is it discount day? It feels like discount day.", "Got a regular's discount, man? I'm super regular."], yes: "No way! You're a legend, dude!" },
    likes: ['rockies', 'chips', 'pretzels', 'hotdog'], always: 'rockies', car: ['offroad', '#3f6f3c'], pays: 0.8, visits: [12.1, 18.6], friend: 'Eric',
    hello: ["Dude! Guess what I found in my pocket.", "Found Trevor's watch in my pocket once. He was still wearing it.", "Hey hey! Best store in the county.", "I fixed a thing today. Not sure what it was.", { about: 'rockies', say: "It's the good stuff, man. Yellow box." }],
    together: "Eric says I'm paying. I said flip for it.",
    thanks: "You're the man! Later!",
    // ODDS AND ENDS. Once per visit he hands over something from his pockets. {item} is what it is, {back} what he takes back
    odds: { give: ["{item}! Knew I had it. Take it, man.", "Whoa. {item}. All yours, dude.", "Here. {item}. Don't ask."], trade: "Your pockets are full, dude. I'll take the {back} back. Here: {item}!",
      duo: "And this one's from Eric's truck. {item}!" },   // when Eric is there too, he gives two
    look: { skin: '#e6b096', hair: '#5a3e2c', beardColor: '#6e4228', brow: '#4a3222', hairStyle: 'long', beard: 'full', beardLong: 0.09, hat: 'cap', cap: '#a9a888', hatPaint: 'camo', hatWords: ['TWO CREEKS', 'DEER CAMP'], hatInk: '#c85a2a', trim: '#8d8f78', under2: '#b9552a', glasses: 'thin', frame: '#c9c4bc',
      shirt: '#3a3b3e', plaid: ['#3a3b3e', '#17181a', '#75777a', '#e9e6dd'], top: 'flannel', under: '#22242a', sleeves: 'long', tag: true, loose: 0.02, pants: '#3a4f73', shoes: '#6a4a30', mouth: 'grin', mouthWide: 0.05, lids: 0.18, blush: '#d0604a',
      body: { shoulders: 1.08, width: 1.1, belly: 0.01, hips: 1.0 }, shape: { wide: 1.03, jaw: 1.04, tall: 1.0 }, arms: 1.05, size: 1.03 },
  },
  // GRANDMA THERESA. Keeps the town's animals. Won Artex in a card game in the mid 90s. She rides him to the store, nobody else does.
  // What she says about how you treat him, her cookies and her bag are in data/theresa.js
  theresa: {
    name: 'Grandma Theresa', age: 68, about: "Has kept this town's animals for 40 years. Including a few that are not in any book.",
    regular: true, rides: true,   // rides: comes on Artex, not in a car
    deal: { ask: ["I'd like the senior discount. For him. He's older than both of us.", "Is there a discount for bringing my own parking?"], yes: "Well, aren't you raised right." },
    likes: ['tea', 'coffee', 'water', 'jerky'], always: 'pretzels', pays: 0.9, visits: [10, 19.5],
    hello: ["The pretzels are for him. The attitude is for everybody.", "I parked at the pump. He's full, thank you.", "He doesn't bite. He edits.", "I won Artex in a card game in 1995. He was already old. Don't do the math, honey.",
      "You look tired. Not good tired. Haunted tired.", "If he's in here eating your chips, he's shopping. If he sits down, he's thinking.", "I had a dog like that Rooster once. Also right about everything.", "Forty years with animals. People are easier. They only bite when they're hungry.",
      { about: 'night', say: "I don't mind the dark. It minds me." }, { about: 'morning', say: "Been up since four. The goat under the field wanted his paper." }],
    omen: {
      coldone: "Your cooler's got company tonight. He's shy. So was my first raccoon, and he took a door off.",
      antlered: "The big one's out tonight. He's a baby, really. Look him in the eye and don't you dare feed him.",
    },
    thanks: "Be good. And if you can't, be quick.",
    look: { skin: '#eebfa8', hair: '#cdab72', hairTop: '#d2ccc0', brow: '#b59a74', hairStyle: 'long', glasses: 'cat', frame: '#33262a', shirt: '#f1efe8', trim: '#8f938f', top: 'tee', logo: 'forest', strap: '#a9b8a2', loose: 0.03, pants: '#4d79b0', legs: 'shorts', baggy: 0.012, shoes: '#eceae4', sole: '#cfcbc0',
      mouth: 'smirk', lids: 0.26, blush: '#d9705c', body: { shoulders: 1.04, width: 1.14, belly: 0.03, hips: 1.12, bust: 0.03 }, shape: { wide: 1.05, jaw: 1.04, tall: 0.97 }, arms: 1.08, size: 0.96 },
  },
  trevor: {
    // Hours, drink, age and lines are placeholders until the owner says more about him
    name: 'Trevor', age: 40, about: 'Always out and about. Knows what time it is without being asked.',
    regular: true,   // never needs an ID check, and sometimes asks for a discount
    deal: { ask: ["Hey, any discount for a regular today?", "You guys do a regular's discount?"], yes: "Oh, nice. Thanks, man." },
    likes: ['cola', 'jerky', 'chips', 'hotdog'], always: 'cola', car: ['hatch', '#b7bdc1', 'open'], pays: 0.5, visits: [14, 19],
    hello: ["Hey, how's it going?", "Busy today?", "Just passing through.", { about: 'night', say: "Quiet night. I like it." }, "If you ever have a minute, I've got a little errand."],
    thanks: "Appreciate it. Take it easy!",
    look: { skin: '#e8b096', hair: '#8a6a48', beardColor: '#a9804f', brow: '#9a7650', hairStyle: 'swept', beard: 'scruff', shirt: '#a3a39d', trim: '#83837d', top: 'tee', heather: true, pocket: true, loose: 0.012,
      pants: '#a8977a', legs: 'cargo', baggy: 0.016, shoes: '#3a3632', watch: true, mouth: 'flat', lids: 0.32, foreheadLines: true, nose: 1.15, ears: 1.15, neck: 1.35, blush: '#d0604a',
      body: { shoulders: 1.2, width: 1.26, belly: 0.075, hips: 1.18 }, shape: { wide: 1.13, jaw: 1.36, tall: 0.99 }, arms: 1.25, size: 1.05 },
  },
};
// The ones who come by as customers
export const friends = Object.values(characters).filter(c => c.visits);
