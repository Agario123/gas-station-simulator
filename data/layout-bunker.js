// THE SECRET BUNKER under the hay field. Its own little map, measured from the middle of the big room.
//   x = left/right: the lounge is on the minus side, the bar on the plus side, the ladder past the bar
//   z = front/back. 'turn' rotates a thing: 0 faces plus z, 1 plus x, 2 minus z, 3 minus x.
// Nothing here is drawn unless you are down there.
const H = 3.4;
const paper = { lounge: '#2f5243', bar: '#5a2230' };

export const bunkerLayout = {
  // Outside: which hay bale hides the hatch, how far it rolls, and where the periscope sticks out of the field
  secret: { x: -28, z: -88, roll: 2.7, scope: [-25.9, -90.1] },
  limits: { minX: -9, maxX: 12.1, minZ: -9.4, maxZ: 6 },
  ladder: { x: 11.62, z: 0, top: 4.3 },
  colors: {
    wood: '#5b3420', dark: '#3a2015', oak: '#8a5a34', brass: '#c79a3f', red: '#a3262c', white: '#eee9dc', black: '#1d1b1c', leather: '#6e2f22', green: '#2e6b4a',
    steel: '#8b9195', metal: '#a4abaf', concrete: '#8f8b83', gold: '#d9b04a', card: '#b98d5c', stone: '#8d857a', cream: '#e8dcc0', yellow: '#eec31f',
  },
  // Pools of light: x, y, z, how fast it fades, then red, green, blue. The first one is the fire and flickers
  lamps: [
    [-8.1, 0.75, 0, 0.34, 1.5, 0.72, 0.28], [-4.7, 2.6, 0, 0.2, 0.95, 0.74, 0.48], [-7.6, 1.75, -3.6, 0.7, 0.75, 0.55, 0.32], [-2.6, 1.9, 4.9, 0.6, 0.8, 0.6, 0.36],
    [4.6, 2.3, -5.1, 0.4, 1.0, 0.68, 0.34], [4.6, 2.5, -2.6, 0.32, 0.8, 0.6, 0.4], [4.6, 1.95, 3.1, 0.42, 1.0, 0.9, 0.66], [10.6, 2.7, 0.9, 0.35, 0.95, 0.42, 0.32],
    [0.1, 1.5, 3.7, 0.7, 0.18, 0.62, 0.8], [-5.2, 1.45, -8.6, 0.42, 0.75, 0.85, 0.5],
  ],
  // What you can use. at: stand near here [x, z]
  bar: { area: { x0: 1.2, x1: 8, z0: -5.3, z1: -1.9 }, eye: [4.6, 1.66, -1.95], look: [4.6, 1.3, -4], glass: [4.6, 1.105, -3.4] },
  // yaw: which way you face. out: where you stand up. high: how much higher than an armchair. turn: where the outside view looks from
  seats: [
    { x: -6.1, z: -1.98, yaw: Math.PI, out: [-6.1, -0.95] }, { x: -6.1, z: 1.98, yaw: 0, out: [-6.1, 0.95], turn: -2.5 },
    ...[-0.65, 0, 0.65].map(z => ({ x: -4.15, z, yaw: Math.PI / 2, out: [-5.02, z] })),
    ...[2.3, 3.45, 5.75, 6.9].map(x => ({ x, z: -2.5, yaw: 0, out: [x, -1.85], high: 0.32, stool: true, turn: 0.75 })),
  ],
  record: { x: -4.8, y: 0.985, z: 5.42 }, cat: { x: -7.35, z: 0.1 }, scope: { x: 7.9, z: 4.6 }, clock: { x: -8.25, z: 5.72 },
  table: { x: 4.6, z: 3.1, w: 2.5, d: 1.27, bed: 0.85 }, tank: { x: 0, y: 1.02, z0: 2.5, z1: 5.1 },
  shelf: { x: -5.2, z: -5.8, w: 1.4 }, board: { x: -5.1, z: -9.1 }, picture: { x: -7.18, y: 1.62, z: -8.35, w: 0.76, h: 0.57 },

  things: [
    // ---- Floors, walls and ceilings ----
    { kind: 'parquet', x0: -9, x1: 0, z0: -6, z1: 6 }, { kind: 'checker', x0: 0, x1: 9.3, z0: -6, z1: 6, size: 0.75 },
    { kind: 'slab', x: 10.8, z: 0, w: 3.2, d: 3.4, y: -0.1, h: 0.1, color: 'concrete' }, { kind: 'slab', x: -5.1, z: -7.8, w: 4.4, d: 3.6, y: -0.1, h: 0.1, color: '#6b625a' },
    { kind: 'slab', x: 0, z: -0.0, w: 18.6, d: 12.6, y: H, h: 0.3, color: '#4a3a30' },
    ...[-7.5, -5, -2.5, 2.5, 5, 7.5].map(x => ({ kind: 'slab', x, z: 0, w: 0.22, d: 12, y: H - 0.18, h: 0.18, color: 'dark' })),
    { kind: 'slab', x: -7.6, z: -6.15, w: 3.4, d: 0.3, y: 0, h: H, color: paper.lounge }, { kind: 'slab', x: 2.4, z: -6.15, w: 13.8, d: 0.3, y: 0, h: H, color: 'dark' }, { kind: 'slab', x: -5.2, z: -6.15, w: 1.4, d: 0.3, y: 2.45, h: H - 2.45, color: paper.lounge },
    { kind: 'slab', x: 0, z: 6.15, w: 18.6, d: 0.3, y: 0, h: H, color: 'dark' }, { kind: 'slab', x: -9.15, z: 0, w: 0.3, d: 12.6, y: 0, h: H, color: 'dark' },
    { kind: 'slab', x: 9.15, z: -3.55, w: 0.3, d: 5.1, y: 0, h: H, color: 'concrete' }, { kind: 'slab', x: 9.15, z: 3.55, w: 0.3, d: 5.1, y: 0, h: H, color: 'concrete' }, { kind: 'slab', x: 9.15, z: 0, w: 0.3, d: 2, y: 2.5, h: H - 2.5, color: 'concrete' },
    // between the lounge and the bar, with the fish tank in it
    { kind: 'slab', x: 0, z: -3.95, w: 0.36, d: 4.1, y: 0, h: H, color: 'dark' }, { kind: 'slab', x: 0, z: 0, w: 0.36, d: 3.8, y: 2.65, h: H - 2.65, color: 'wood' },
    { kind: 'slab', x: 0, z: 2.2, w: 0.36, d: 0.6, y: 0, h: H, color: 'dark' }, { kind: 'slab', x: 0, z: 5.55, w: 0.36, d: 0.9, y: 0, h: H, color: 'dark' }, { kind: 'slab', x: 0, z: 3.8, w: 0.36, d: 2.6, y: 0, h: 0.95, color: 'wood' }, { kind: 'slab', x: 0, z: 3.8, w: 0.36, d: 2.6, y: 2.05, h: H - 2.05, color: 'wood' },
    { kind: 'panel', from: [-8.99, 6], to: [-8.99, -6], paper: paper.lounge }, { kind: 'panel', from: [0, 5.99], to: [-9, 5.99], paper: paper.lounge }, { kind: 'panel', from: [-0.19, -6], to: [-0.19, -1.9], paper: paper.lounge }, { kind: 'panel', from: [-9, -5.99], to: [-5.9, -5.99], paper: paper.lounge }, { kind: 'panel', from: [-4.5, -5.99], to: [-0.2, -5.99], paper: paper.lounge },
    { kind: 'panel', from: [9, 5.99], to: [0, 5.99], paper: paper.bar }, { kind: 'panel', from: [8.99, -6], to: [8.99, -1], paper: paper.bar }, { kind: 'panel', from: [8.99, 1], to: [8.99, 6], paper: paper.bar }, { kind: 'panel', from: [0.19, -1.9], to: [0.19, -6], paper: paper.bar }, { kind: 'panel', from: [0.2, -5.99], to: [9, -5.99], paper: paper.bar },

    // ---- The way in: concrete, a ladder and supplies for the end of the world ----
    { kind: 'slab', x: 10.8, z: -1.75, w: 3.3, d: 0.3, y: 0, h: H, color: 'concrete' }, { kind: 'slab', x: 10.8, z: 1.75, w: 3.3, d: 0.3, y: 0, h: H, color: 'concrete' }, { kind: 'slab', x: 12.45, z: 0, w: 0.3, d: 3.8, y: 0, h: 6.6, color: 'concrete' },
    { kind: 'slab', x: 10.05, z: 0, w: 1.9, d: 3.4, y: H, h: 0.3, color: 'concrete' }, { kind: 'slab', x: 11.65, z: -1.2, w: 1.3, d: 1, y: H, h: 3.2, color: 'concrete' }, { kind: 'slab', x: 11.65, z: 1.2, w: 1.3, d: 1, y: H, h: 3.2, color: 'concrete' }, { kind: 'slab', x: 10.95, z: 0, w: 0.12, d: 1.4, y: H, h: 3.2, color: 'concrete' }, { kind: 'slab', x: 11.65, z: 0, w: 1.3, d: 1.4, y: 6.6, h: 0.1, color: '#0c0c0d' },
    { kind: 'ladder', x: 12.2, z: 0, h: 6.4 }, { kind: 'vaultdoor', x: 9.32, z: 0 }, { kind: 'supplies', x: 10.3, z: -1.35 }, { kind: 'bulkhead', x: 10.6, z: 1.59 },
    { kind: 'words', x: 9.32, y: 2.88, z: 0, turn: 1, w: 1.9, h: 0.34, text: 'STAY AWHILE', bg: '#2d2a28', fg: '#e8c36a' },
    { kind: 'words', x: 11.5, y: 1.65, z: 1.59, turn: 2, w: 0.95, h: 1.05, text: ['BUNKER RULES', '1. No shop talk', '2. The goat is always right', '3. Do not wake the cat', '4. Last one out', 'moves the hay bale back'], bg: 'cream', fg: 'black' },

    // ---- The bar ----
    { kind: 'counter2', x: 4.6, z: -3.5, w: 5.6 }, { kind: 'backbar', x: 4.6, z: -5.72, w: 5.8 }, ...[2.3, 3.45, 5.75, 6.9].map(x => ({ kind: 'stool', x, z: -2.55 })),
    { kind: 'neon', x: 4.6, y: 3.05, z: -5.5, text: 'THE LAST BALE' }, { kind: 'pendant', x: 3, z: -3.3, y: 2.35 }, { kind: 'pendant', x: 6.2, z: -3.3, y: 2.35 }, { kind: 'barrel', x: 0.75, z: -5.4 }, { kind: 'barrel', x: 0.75, z: -4.6 },
    { kind: 'pooltable', x: 4.6, z: 3.1, w: 2.5, d: 1.27, bed: 0.85 }, { kind: 'cues', x: 4.4, z: 5.94, turn: 2 }, { kind: 'scope', x: 7.9, z: 4.6, h: H },
    { kind: 'painting', x: 8.95, y: 1.85, z: -3, turn: 3, w: 1.15, h: 1.45, art: 'crab' }, { kind: 'painting', x: 1.9, y: 1.9, z: 5.95, turn: 2, w: 1.5, h: 1.05, art: 'station' }, { kind: 'painting', x: 6.7, y: 1.9, z: 5.95, turn: 2, w: 0.9, h: 1.15, art: 'moth' },
    { kind: 'fern', x: 8.4, z: -5.5 }, { kind: 'fern', x: 0.7, z: 1.6 },

    // ---- The lounge ----
    { kind: 'hearth', x: -8.95, z: 0, turn: 1 }, { kind: 'jackalope', x: -8.9, y: 2.35, z: 0, turn: 1 }, { kind: 'carpet', x: -5.9, z: 0, w: 4.6, d: 5.2 },
    { kind: 'wingchair', x: -6.1, z: -2.1, turn: 0 }, { kind: 'wingchair', x: -6.1, z: 2.1, turn: 2 }, { kind: 'chesterfield', x: -4.05, z: 0, turn: 3 }, { kind: 'chesstable', x: -5.95, z: 0 },
    { kind: 'books', x: -7.05, z: -5.8, w: 2.1 }, { kind: 'books', x: -2.45, z: -5.8, w: 3.9 }, { kind: 'armour', x: -8.5, z: -5.35 }, { kind: 'globe', x: -8.2, z: 3.4 }, { kind: 'grandclock', x: -8.25, z: 5.72, turn: 2 },
    { kind: 'gramophone', x: -4.8, z: 5.42, turn: 2 }, { kind: 'trolley', x: -2.6, z: 5.3, turn: 2 }, { kind: 'floorlamp', x: -7.75, z: -3.7 }, { kind: 'floorlamp', x: -2, z: -4.9 },
    { kind: 'chandelier', x: -4.7, z: 0, y: H }, { kind: 'painting', x: -6.6, y: 2.05, z: 5.95, turn: 2, w: 1.3, h: 1.7, art: 'goat' }, { kind: 'painting', x: -3.35, y: 2.1, z: 5.95, turn: 2, w: 1.0, h: 0.75, art: 'bale' }, { kind: 'painting', x: -8.95, y: 1.95, z: -3.1, turn: 1, w: 1.0, h: 1.25, art: 'lady' },
    { kind: 'pipes', x: -8.62, z: -1.55, turn: 1 }, { kind: 'fern', x: -0.75, z: 5.4 }, { kind: 'umbrellas', x: -0.6, z: -2.35 },

    // ---- Behind the bookcase ----
    { kind: 'slab', x: -7.35, z: -7.85, w: 0.3, d: 3.3, y: 0, h: 2.8, color: '#4b453f' }, { kind: 'slab', x: -2.85, z: -7.85, w: 0.3, d: 3.3, y: 0, h: 2.8, color: '#4b453f' }, { kind: 'slab', x: -5.1, z: -9.55, w: 4.8, d: 0.3, y: 0, h: 2.8, color: '#4b453f' }, { kind: 'slab', x: -5.1, z: -7.85, w: 4.8, d: 3.4, y: 2.8, h: 0.2, color: '#352f2b' },
    { kind: 'corkboard', x: -5.1, y: 1.75, z: -9.38 }, { kind: 'studydesk', x: -5.1, z: -9 }, { kind: 'crates', x: -3.4, z: -8.9 }, { kind: 'crates', x: -6.85, z: -6.8 },
  ],
};
