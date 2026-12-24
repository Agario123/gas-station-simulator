// HEALTH: how much you have, and what takes it away. 100 is full.
export const health = {
  full: 100,
  low: 30,            // under this the edges of the screen turn red
  waking: 60,         // how much you wake up with after passing out
  safe: 1.5,          // seconds after a knock when little things can not hurt you again
  glass: 6,           // stepping on broken glass
  crash: { over: 8, each: 2.5 },   // riding head on into something. Counts for every meter a second above 'over'
  fall: { over: 9, each: 9 },      // landing hard
  car: { over: 3, each: 4, most: 70 },
  words: {
    glass: 'Ouch. You stepped on broken glass. Sweep it up.', crash: 'Ouch! That was a hard crash.', fall: 'Ouch. That was a long way down.', car: 'A car hit you!',
    out: 'You passed out. An hour later you woke up on the store floor.', low: 'You are badly hurt. A hot dog from the roller would help.', hit: 'It hit you! Run!',
  },
};
