// ARTEX. A miniature black horse. Old, stubborn, and he bites. He lives in and around Theresa's barn, far behind the store.
// Everyone in town treats him like an important local businessman.
export const artex = {
  name: 'Artex',
  colors: { coat: '#2b272c', shade: '#211e23', mane: '#17151a', gray: '#8b8587', hoof: '#4d463f' },
  ridden: 1.15,                       // with Grandma Theresa on his back. He would deny it
  pace: 0.75,                         // meters a second. He has no other speed
  // Where he lives. The yard in front of the barn, the aisle through it, and the pasture behind it. He walks through the barn on the line x = middle
  field: { x0: -166, x1: -131, z0: -301, z1: -201 },
  home: { middle: -150, yard: { x0: -163, x1: -134, z0: -226, z1: -205 }, aisle: { x0: -150.7, x1: -149.3, z0: -267, z1: -233 }, pasture: { x0: -165, x1: -135, z0: -299, z1: -274 }, out: [-227.4, -272.6], share: [0.42, 0.33], night: [0.12, 0.76] },   // share: how much of the time in the yard and the aisle, the rest in the pasture
  rides: 0.3,                         // how often Grandma Theresa gets on for a round of the place
  graze: [9, 26],                     // real seconds before he bothers to move again
  // ---- Biting. First his ears go flat. That is your warning ----
  bite: { hurts: 5, warning: 0.95, reach: 0.95, rest: 9, chance: 0.42, tame: 0.02 },   // chance: per second while you stand in front of his face. tame: the same, once he trusts you
  pet: { bites: 0.6, tame: 0.15 },    // how often he bites when you pet him
  // ---- Snacks and trust ----
  bag: 3,                             // pretzels in a bag
  trust: { full: 10, daily: 3, follows: 6 },   // one point for each pretzel, so many a day. From 'follows' he walks along with you in the field, if it was his idea
  follow: [35, 70],
  // ---- Artex is in the store ----
  store: {
    first: 2, again: [2, 4],          // the first day he can do it, and how many days until the next time
    hours: [8, 22], patience: 75,     // if you stay inside this many seconds he just walks in while you watch
    spot: [9.15, -3.75], yaw: Math.PI, rack: [9.75, -3.0], door: [7, 1.6], hall: [7, -3.3], from: [20.5, -10.4],
    way: [[20.5, -23], [-40, -25], [-100, -26], [-157, -31], [-157, -140], [-157, -200], [-150, -218]],   // the walk home
    step: [1.7, 2.5],                 // how far he walks for one pretzel
    eats: { every: 16, cost: 250, most: 6 },   // what he eats while you do nothing. After that he is full and leaves
    reward: 1000,
  },
  words: {
    meet: 'This is Artex. He is not lost. He likes pretzels, and he bites.',
    inside: 'There is a horse in the store. He likes pretzels, and they are on the chip rack.',
    bag: ['You took a bag of pretzels. Mark never counts them.', 'Another bag. Mark still never counts them.'],
    ate: ['Artex ate a bag of chips.', 'Artex ate another bag. And the clip.', 'Artex is trying the hot ones.'],
    full: 'Artex is full. He leaves, and does not pay.',
    out: 'Artex left the store. He wants you to know he was leaving anyway. Somebody put $10 on the counter for him.',
    bit: ['Artex bit you.', 'He bit you. You were warned. By his ears.', 'Artex bit you and looked away, as if it was somebody else.'],
    finger: 'He took the pretzel, and a little bit of finger.',
    dodged: 'He missed. He will remember that.',
    snack: ['He takes the pretzel. He does not say thank you.', 'He eats it slowly, looking right at you.', 'He chews. He considers. He takes one step for nobody.', 'Crunch. That is all you get.'],
    enough: 'He eats it, but he is not going to like you any more than this today.',
    lead: ['He takes a few steps. Then he stops to think about it.', 'He was going that way anyway.', 'Some progress. Do not thank him.', 'He walks. He would like it noted that you did not make him.'],
    push: ['You push. He sits down.', 'He is a very small horse. He is also a wall. He sits down.', 'You pushed Artex. He sat down, and the shelf looks sorry for you.'],
    up: 'He gets up. That pretzel was for getting up. Walking is extra.',
    pet: ['Artex allows it.', 'He leans on you. He is heavier than he looks.', 'You pet him. A little dust comes off.', 'He closes his eyes. This never happened.'],
    follow: 'Artex is walking the same way as you. This was his idea.',
    none: 'He smells your empty hands and is not impressed. The pretzels are on the chip rack in the store.',
    away: 'Those are for Artex. He is probably at the barn, far behind the store.',
  },
  // Customers in the store with him
  locals: ['Morning, Artex.', 'Is he in line?', "After you, sir.", 'Does he work here now?', "I'll come back when he's done.", 'He sold me my house.', 'Last time he only bought gum.', 'He looks tired. Business must be good.'],
  squeeze: ['Excuse me, Artex.', 'Sorry, sir. Just getting by.', 'Pardon me. Lovely mane.'],
  bitten: ['Ow! He bit me! What an honor.', 'Ow! My fault. I looked at him.', 'Ow! He remembers me!'],
};
