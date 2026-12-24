// THE ROADS AROUND THE STATION, and the countryside. Same map and same directions as layout-station.js:
//   x = left/right, z = front/back. The station is in the middle, the highway is plus z, the country is minus z.
// The two side roads and the country road are one long road that starts and ends at the highway.

const SIDE = 150;                      // how far the side roads are from the station
const country = [[-SIDE, 21], [-SIDE, -5], [-SIDE, -40], [-SIDE, -70], [-130, -108], [-72, -128], [0, -117], [72, -130], [130, -108], [SIDE, -70], [SIDE, -40], [SIDE, -5], [SIDE, 21]];

// Trees are scattered by a recipe, so they always end up in the same places
let seed = 41;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const trees = (count, x0, x1, z0, z1, skip = () => false) => {
  const list = [];
  for (let tries = 0; list.length < count && tries < count * 20; tries++) {
    const x = Math.round(x0 + random() * (x1 - x0)), z = Math.round(z0 + random() * (z1 - z0));
    if (!skip(x, z) && list.every(t => Math.hypot(t.x - x, t.z - z) > 6)) list.push({ kind: 'tree', x, z, size: 1.3 + random() * 0.8, shade: true });
  }
  return list;
};
const row = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

export const roadLayout = {
  // How far you can go. The land and the highway keep going into the haze after that
  limits: { minX: -236, maxX: 236, minZ: -146, maxZ: 64 },
  // Out of this box you are away from the store, and no new customers come until you are back
  nearStore: { x0: -75, x1: 75, z0: -45, z1: 62 },

  // Cars that just drive by. Each highway lane is [z, direction]: -1 goes toward minus x, 1 toward plus x.
  // The lane closest to the station is left free for customers
  traffic: {
    lanes: [[28.2, -1], [31.7, -1], [48.5, 1], [51.8, 1]], perLane: 1, speed: 21,
    // Two locals drive around the country road and back along the road behind the store
    loop: { points: country.slice(2, -2), back: -18, side: 1.65, cars: 2, speed: 12.5 },
    kinds: [['sedan', '#8b3a3a'], ['pickup', '#3f5d7a'], ['suv', '#d8d4c8'], ['sedan', '#2f3338'], ['suv', '#4a6b52'], ['pickup', '#b5732f']],
  },

  things: [
    { kind: 'ground', x: 0, z: -40, w: 1000, d: 700, top: -0.06, color: 'grass' },
    ...row(-450, 450, 90).flatMap(x => [{ kind: 'highway', x, z: 27.5, w: 90, d: 13.4 }, { kind: 'highway', x, z: 51, w: 90, d: 12 }]),
    { kind: 'road', points: [[-SIDE + 3, -18], [SIDE - 3, -18]], w: 6.6 },     // behind the station
    { kind: 'road', points: country, w: 6.6 },
    ...[-SIDE, SIDE].flatMap(x => [
      { kind: 'road', points: [[x, 34], [x, 45.2]], w: 6.6 },                                     // between the two sides of the highway
      ...[[20.6, 23.4], [32.6, 34.4], [44.8, 47.4]].map(([a, b]) => ({ kind: 'flat', color: 'road', top: 0.004, points: [[x - 3.3, a], [x + 3.3, a], [x + 3.3, b], [x - 3.3, b]] })),
      { kind: 'flat', color: 'road', top: 0.004, points: [[x - Math.sign(x) * 3.6, -21.1], [x - Math.sign(x) * 2.6, -21.1], [x - Math.sign(x) * 2.6, -14.9], [x - Math.sign(x) * 3.6, -14.9]].sort((p, q) => p[1] - q[1] || p[0] - q[0]).map((p, i, l) => l[[0, 1, 3, 2][i]]) },
      { kind: 'roadsign', x: x - 4.6, z: 18.6, turn: 2, style: 'stop' },
      { kind: 'roadsign', x: x - Math.sign(x) * 6.5, z: -18 + Math.sign(x) * 4.4, turn: x > 0 ? 3 : 1, style: 'stop' },
      { kind: 'roadsign', x: x - 4.8, z: -26, turn: 0, style: 'name', text: x > 0 ? 'EAST LOOP RD' : 'WEST LOOP RD' },
    ]),

    // ---- Along the highway ----
    { kind: 'roadsign', x: 122, z: 19.4, turn: 1, style: 'limit', text: '50' }, { kind: 'roadsign', x: -110, z: 58.6, turn: 3, style: 'limit', text: '50' },
    { kind: 'billboard', x: 100, z: 14.5, turn: 1, text: ['RACEAWAY', 'GAS  ·  ICE  ·  BEER & WINE'] },
    { kind: 'billboard', x: -112, z: 63, turn: 3, text: ['CRABS TO STAY', 'TURN AROUND, YOU MISSED IT!'] },
    ...[122, 178, 234, 290, -102, -158, -214, -270].map(x => ({ kind: 'pole', x, z: 12.8, h: 10 })),
    ...[66, 122, 178, 234, -102, -158, -214, -270].map(x => ({ kind: 'wires', from: x, to: x + 56, z: 12.8, y: 8.6 })),

    // ---- Inside the loop: a pasture with hay, and a field ----
    { kind: 'field', x: -34, z: -78, w: 58, d: 42, color: '#949850' },
    { kind: 'fence', from: [-63, -57], to: [-40, -57] }, { kind: 'fence', from: [-32, -57], to: [-5, -57] }, { kind: 'fence', from: [-63, -99], to: [-5, -99] },
    { kind: 'fence', from: [-63, -99], to: [-63, -57] }, { kind: 'fence', from: [-5, -99], to: [-5, -57] },
    ...[[-52, -68], [-40, -76], [-22, -66], [-50, -91], [-13, -80]].map(([x, z], i) => ({ kind: 'haybale', x, z, turn: i % 2 })),
    { kind: 'field', x: 62, z: -78, w: 78, d: 40, color: '#7a5f3f', rows: 15 },

    // ---- Where Trevor's errands go (data/trevor.js) ----
    { kind: 'bootpost', x: -44, z: -56.1 }, { kind: 'mailbox', x: -145, z: -36, turn: 3 }, { kind: 'scarecrow', x: 60, z: -78 }, { kind: 'picnic', x: 18, z: -104 }, { kind: 'gnomering', x: -176, z: -90 }, { kind: 'lonedoor', x: 226.5, z: 14 },

    // ---- Trees ----
    ...trees(18, -132, -76, -98, -34),
    ...trees(7, 112, 136, -92, -34),
    ...trees(46, -225, 225, -190, -147),                              // past the country road
    ...trees(20, 163, 240, -138, 4), ...trees(20, -240, -163, -138, 4),
    ...trees(36, -240, 240, 69, 100, x => Math.abs(x) < 72),          // past the highway
  ],
};
