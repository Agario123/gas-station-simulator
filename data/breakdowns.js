// THINGS THAT BREAK. Where they are is in layout-station.js under 'breakable'.
export const breakdowns = {
  // When something may break: from this hour (give or take an hour), chance from 0 to 1, and which kinds. The very first one is always a pump
  times: [
    { from: 10, chance: 0.85, kinds: ['pump', 'cooler', 'power'] },
    { from: 14.5, chance: 0.6, kinds: ['pump', 'cooler', 'power'] },
    { from: 21.5, chance: 0.3, kinds: ['power'] },
  ],
  most: 2,                                  // broken at the same time
  repairman: { cost: 6000, hours: 2 },      // cents, and game hours until it is fixed
  warm: ["It's warm in there. No thanks.", 'Ugh, that cooler is dead.', 'Warm? Never mind.'],
  dark: ['Did you forget the power bill?', 'Is this place even open?', 'I can barely see you.', "It's kind of spooky in here."],
};
