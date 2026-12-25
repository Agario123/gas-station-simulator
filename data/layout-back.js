// THE BACK COUNTRY: everything past the country road. A dirt road, a pond, corn, pumpkins and woods.
// Same map and same directions as layout-roads.js: minus z is farther away from the station.
import { makeTrees } from './trees.js';
import { barnLayout } from './layout-barn.js';

const trees = makeTrees(97);
// The dirt road leaves the country road, goes all the way around, and comes back to it
const dirt = [[-72, -128], [-74, -150], [-106, -182], [-118, -222], [-82, -260], [-10, -272], [60, -264], [112, -236], [110, -190], [76, -154], [72, -130]];
const pond = { kind: 'pond', x: -18, z: -196, rx: 25, rz: 15, dock: { x: -18, from: -179.5, to: -191 } };
const corn = { kind: 'corn', x: 62, z: -212, w: 44, d: 40, lane: 6, clearing: 4 };    // lane: how far left of the middle you can walk in
const patch = { kind: 'field', x: -82, z: -218, w: 34, d: 36, color: '#7a5f3f' };

// Is this spot too close to something to put a tree on?
const toRoad = (x, z) => Math.min(...dirt.slice(1).map(([bx, bz], i) => { const [ax, az] = dirt[i], dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * k, z - az - dz * k); }));
const inBox = (t, x, z, more) => Math.abs(x - t.x) < t.w / 2 + more && Math.abs(z - t.z) < t.d / 2 + more;
const within = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
export const busy = (x, z) => within(barnLayout.box, x, z) || within(barnLayout.path, x, z) || toRoad(x, z) < 9 || Math.hypot((x - pond.x) / (pond.rx + 6), (z - pond.z) / (pond.rz + 6)) < 1 || inBox(corn, x, z, 5) || inBox(patch, x, z, 5);

export const back = {
  edge: -310,      // how far back you can go
  things: [
    { kind: 'dirtroad', points: dirt, w: 3.8 },
    { kind: 'roadsign', x: -78.5, z: -133.6, turn: 0, style: 'name', text: 'OLD MILL RD' }, { kind: 'roadsign', x: 78, z: -135.6, turn: 0, style: 'name', text: 'OLD MILL RD' },
    { kind: 'woodsign', x: -67.2, z: -137, turn: 0, text: ['THERE IS NO MILL', 'PLEASE STOP ASKING'] },

    // Jumps for the bike, side by side between the hay field and the crop rows. You can ride them both ways
    { kind: 'bikejump', x: 2.5, z: -78, turn: 1, w: 3, l: 2.6, h: 0.75, gap: 2, run: 9 }, { kind: 'bikejump', x: 12.5, z: -78, turn: 1, w: 3.6, l: 4.6, h: 1.5, gap: 4.5, run: 12 },
    { kind: 'woodsign', x: 7.5, z: -57, turn: 0, text: ['BIKE JUMPS', 'NOBODY BUILT THESE'] },

    pond, { kind: 'woodsign', x: -13.2, z: -178.6, turn: 0, text: ['NO SWIMMING', 'IT WAS HERE FIRST'] }, { kind: 'rowboat', x: -29.5, z: -178.3, turn: 0.7 },
    corn, { kind: 'lawnchair', x: 56, z: -212, turn: 3 },
    patch, { kind: 'pumpkins', x: patch.x, z: patch.z, w: patch.w, d: patch.d, count: 46 },
    { kind: 'fence', from: [-99, -200], to: [-65, -200] }, { kind: 'fence', from: [-65, -200], to: [-65, -236] }, { kind: 'fence', from: [-99, -236], to: [-65, -236] },

    ...barnLayout.things,

    // ---- Woods: left, right, along the back, and past the edge of the map ----
    ...trees(62, -236, -128, -306, -150, busy), ...trees(56, 124, 236, -306, -150, busy), ...trees(26, -126, 122, -306, -282, busy), ...trees(6, -60, 40, -262, -222, busy),
    ...trees(40, -270, 270, -350, -314),
  ],
};
