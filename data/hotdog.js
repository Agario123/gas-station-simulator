// THE HOT DOG ROLLER. Making a hot dog for yourself, and how much health it gives.
export const roller = {
  seconds: 70,                                    // real seconds from raw to just right, about. The front rollers are hotter
  heat: [0.8, 0.86, 0.98, 1.04, 1.18, 1.26],      // back to front, two in a row
  gone: 1.7,                                      // past this somebody throws it out and puts a new one on
  // Up to this far along it counts as...
  grades: [
    { to: 0.45, name: 'raw', heal: -10, words: 'It was cold in the middle. Your stomach did not like that.' },
    { to: 0.7, name: 'lukewarm', heal: 15, words: 'It could have used another minute.' },
    { to: 1.06, name: 'golden', heal: 30, words: 'Cooked just right.' },
    { to: 1.36, name: 'well done', heal: 20, words: 'A bit chewy.' },
    { to: 9, name: 'burnt', heal: 8, words: 'It crunched. Hot dogs should not crunch.' },
  ],
  colors: [[0, '#e8b8ab'], [0.45, '#d98d78'], [0.8, '#b9552f'], [1.06, '#9c4526'], [1.36, '#54281a'], [1.7, '#1d1412']],
  neat: 20,                                       // the most you get for dressing it nicely
  lots: 5,                                        // more sauce than this many dog lengths drowns it
  toppings: { ketchup: { name: 'Ketchup', color: '#c4202b' }, mustard: { name: 'Mustard', color: '#f0c028' }, relish: { name: 'Relish', color: '#6f9a34', bits: true }, onions: { name: 'Onions', color: '#f4f0e2', bits: true } },
};
