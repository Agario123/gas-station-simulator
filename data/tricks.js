// BIKE TRICKS: how long each one takes, what it is worth, and who is watching. The bike itself is in js/bike.js.
// time: seconds from start to finish. Land before it is done and you fall. Two or more tricks before you roll on again make a combo.
export const tricks = {
  hands: { name: 'No hands', time: 0.5, points: 100, how: 'No stick' },
  fly: { name: 'Superman', time: 0.6, points: 150, how: 'Stick forward' },
  spin: { name: '360 spin', time: 0.65, points: 200, how: 'Stick left or right' },
  flip: { name: 'Backflip', time: 0.8, points: 300, how: 'Stick back' },
  wheelie: { name: 'Wheelie', points: 60, how: 'On the ground, tap and hold' },       // points for every second
  nose: { name: 'Nose stop', points: 120, how: 'On the ground, while braking' },
};
export const rules = {
  early: 0.85,        // this much of a trick done is good enough to land
  sloppy: 0.6,        // how much of the points you get for that
  again: 0.5,         // the same trick again in one combo is worth less
  air: { over: 1.3, points: 100 },      // a long jump, in seconds
  bank: 0.9,          // seconds of plain rolling before the combo counts
  tip: [0.85, 1.2],   // wheelie: how far back is risky, and how far is falling over
  push: 2,            // a landed trick makes you this much faster, in meters a second
  hurt: 3, down: 1.3, // falling: health lost, and seconds on the ground
  judge: 400,         // from this many points on, somebody has an opinion
  prize: 2500,        // once, for landing every trick there is
};
export const words = {
  first: 'New: tap Trick in the air. The stick picks which one. Hold Trick on the ground for a wheelie.',
  tip: 'Too far back! Let go!',
  fell: ['You landed on your face. Nobody saw. Somebody saw.', 'The ground won that one.', 'Your bike is fine. It asked us to say that.', 'Ow. In the distance, one slow clap.'],
  // Little ones, good ones, and very good ones
  judges: [
    ['The scarecrow gives it a 6. It has not blinked.', 'The cows would have clapped. There are no cows.', 'A lawn chair somewhere creaks in approval.', 'Artex saw that. Artex is not impressed.'],
    ['The scarecrow gives it an 8. It is facing the other way.', 'Somebody honks. There is no car.', 'Three crows hold up a 7, a 9 and a fork.', 'The porch light across the field blinks twice. That means good.'],
    ['Every crow in the county goes quiet.', 'The scarecrow gives it a 10. It is standing a bit closer now.', 'The radio in the store says your name. Just the once.'],
  ],
  best: 'New best trick: {n} points!',
  prize: 'You have landed every trick. There is $25 in your pocket, and a drawing of you, from above.',
};
// The line in the menu
export const trickList = (landed, best) => `Tricks, with the Trick button. ${Object.values(tricks).map(t => `${t.name}: ${t.how.toLowerCase()}`).join('. ')}. Landed ${landed} of ${Object.keys(tricks).length}. Best: ${best ?? 0} points.`;
