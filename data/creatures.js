// CREATURES. Each one lives here, so more can be added without touching the rest of the game.
// 'cures' are the pocket items (data/pocket-items.js) that send it away. 'calms' only buy some time.
// Any other item does nothing, and the item is not used up.
export const creatures = {
  coldone: {
    name: 'The Cold One',
    about: 'Something that lives in the walk-in cooler. It dims the lights, breaks bottles, and stands there when the lights go out.',
    hours: [2, 4], chance: 0.5,      // rolled once a night: it starts at some moment between these hours
    seconds: 18,                     // real seconds before the first bottle, and between bottles
    bottles: 4, price: 900,          // how many it breaks if nobody stops it, and what each costs in cents
    music: 0.62,                     // how fast the store music plays while it is here. 1 is normal
    calm: 25,                        // real seconds of quiet from an item that calms it
    reward: 1000,                    // cents it leaves behind when it is sent away
    cures: ['salt', 'bell'], calms: ['flashlight', 'duck'],
    start: 'The lights in the walk-in are flickering.',
    quiet: 'The walk-in went quiet again. For now.',
    left: 'It left. There is a frozen ten dollar bill on the floor.',
    says: {
      seen: ['...', 'Close the door.', 'We are out of ice.', 'Cold enough?'],
      salt: 'Ow! Ow. Salt? Really? Fine. I am going.',
      bell: 'Oh, closing time? Sorry. Did not see the hour.',
      flashlight: 'Turn that off. I am not dressed.',
      duck: '...Hee hee.',
      nothing: ['No, thank you.', 'What is that?', 'I have one already.'],
    },
    look: { skin: '#cfe6ef', hair: '#eaf6fa', brow: '#a9c8d6', hairStyle: 'long', pupil: 0.017, tired: true, shirt: '#b4d2de', trim: '#93b8c8', top: 'tee', pants: '#9dbfce', shoes: '#86a9ba', mouth: 'flat', lids: 0.12, shadow: '#6f94a8', blush: '#b8d6e2',
      body: { shoulders: 0.94, width: 0.86, belly: -0.01, hips: 0.88 }, shape: { wide: 0.9, jaw: 0.86, tall: 1.16 }, arms: 1.0, size: 1.17 },
  },
  antlered: {
    name: 'The antlered thing',
    about: 'It stands at the tree line. It walks only in the dark, and only when nobody looks at it.',
    after: 1,                        // the first nights are safe: it can come from night 2 on
    hours: [0, 1.5], chance: 0.33,   // it starts at some moment between these hours, about one night in three
    music: 0.5,
    first: 22, every: 27,            // real seconds until the first lights fail, and between the next ones if you do nothing
    waves: [1, 2, 3], gap: 6,        // how many parts of the lot go dark each time it comes, and the seconds between them. Bring the lights back every time and it gives up
    fixed: 1.6,                      // the lights hold this much longer if Eric fixed something that day
    pace: [3.2, 5],                  // real seconds between its steps while you are not looking
    grace: 3.2,                      // once it is right behind you, this long to turn around
    stare: 4.2,                      // stare at it this long from close by and it backs off for a moment
    doom: 40,                        // seconds to get a light back on once everything is dark
    // Inside the store. Speeds in meters a second: you walk at 4.4
    warn: 7,                         // seconds between the store going dark and it coming in
    inside: { listen: 2.2, seen: 1.5, chase: 3.7, search: 2.1, sight: 16, hear: 11, linger: 6, hide: 17, most: 80, again: 28 },   // listen: how long it stands in the door first. seen: while you look at it. hide: seconds you must stay hidden before it leaves. again: seconds until it comes back in
    ride: { ahead: 62, every: [8, 14] },   // on the bike it waits for you this far ahead, this many seconds apart
    flip: 1.1,                       // seconds for each breaker
    rest: 20,                        // seconds of quiet between the waves
    calm: 14,                        // seconds the flashlight stops it
    reward: 2500,                    // cents it leaves when you beat it
    hit: 60, stun: 3.5,              // each hit takes this much health. If you are still standing, it needs this many seconds before it moves again
    takes: 0.5, least: 2000,         // when it gets you: this share of what you sold since 8 PM is gone, but at least this many cents
    cures: ['whistle'], calms: ['flashlight'], calls: ['bell'],
    start: 'The crickets stopped.',
    hint: 'Do not look away from it.',
    door: 'Every light outside is out. It is coming in. Hide, or get to the breakers.',
    entered: 'It is in the store.',
    spotted: 'It saw you hide.',
    gone: 'It went back outside. The lights are still out.',
    back: ['It backed away. It is not done.', 'It is angry now.'],
    left: 'It is gone. There are 25 dollars in old, wet bills on the breaker box.',
    dawn: 'The sun is coming up. It is gone.',
    says: {
      whistle: 'You blew it and heard nothing. It heard something. It ran.',
      flashlight: 'It is staring into the light. It is not moving. Go.',
      bell: 'It heard that. It is closer now.',
    },
  },
};
