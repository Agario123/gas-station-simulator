// GRANDMA THERESA'S BARN. An old chicken barn that became a horse barn: concrete down the middle, stalls on both sides.
// Same map and same directions as layout-roads.js. The barn runs front to back: its front (plus z) has the metal sliding doors,
// its back (minus z) opens to the pasture. Everything in stalls is counted from the front.
const x = -150, z = -250, w = 11.6, d = 40;      // the middle of the barn, how wide and how long
const front = z + d / 2, rear = z - d / 2;

export const barnLayout = {
  box: { x0: -172, x1: -128, z0: -306, z1: -194 },              // no trees in here
  path: { x0: -163, x1: -151, z0: -215, z1: -128 },             // and none on the way Artex walks to the store
  things: [
    { kind: 'dirtroad', points: [[-117, -213], [-128, -211], [-141, -213], [-149, -220], [-150, front + 1]], w: 3.4 },
    { kind: 'horsebarn', x, z, w, d, bay: 3.6, aisle: 3.8, door: 3, eave: 2.4, ridge: 4.3,
      // From front to back, on each side: open = a storage space, stall = a horse stall, shut = a boarded wall painted white
      left: ['open', 'open', 'stall', 'stall', 'stall', 'stall', 'stall', 'stall', 'shut', 'shut', 'shut'],
      right: ['open', 'open', 'stall', 'stall', 'stall', 'stall', 'stall', 'stall', 'shut', 'shut', 'shut'],
      loose: 'left7',                                             // this door is made by mender.js, because it can come off its track
      ajar: { left: [3, 6], right: [2, 5] },                      // stalls with the door open
      names: { left: { 2: 'BISCUIT', 3: 'DUKE (RETIRED)', 4: 'OCCUPIED', 5: ['NOT A HORSE', 'LIKES OATMEAL'], 6: 'GUEST ROOM', 7: 'PEARL' }, right: { 2: ['ARTEX', 'MANAGEMENT'], 3: 'PENNY', 4: 'HAY ONLY', 5: 'BUTTONS', 6: ['DO NOT OPEN', 'HE IS SULKING'], 7: 'BUTTONS, AGAIN' } } },
    // In the storage spaces at the front
    { kind: 'quad', x: x - 3.7, z: front - 2.6, turn: 1.1 }, { kind: 'scooter', x: x - 3.3, z: front - 5.4, turn: 0.85 },
    { kind: 'strawbales', x: x + 4.4, z: front - 3.4, rows: 3, cols: 4 }, { kind: 'feedcart', x: x + 3, z: front - 6.3, turn: 3.2 },
    // Around the front: stones along the wall, an old stump, and the cars nobody came back for
    { kind: 'stones', x: x + 4.1, z: front + 0.35 }, { kind: 'stones', x: x - 4.2, z: front + 0.3 },
    // Around the back, by the pasture
    { kind: 'farmgate', x: x - 3.9, z: rear - 0.35, turn: 2, lean: true }, { kind: 'trough', x: x + 3.9, z: rear - 1.2 }, { kind: 'feedcart', x: x - 5, z: rear - 3, turn: 2.6 },
    { kind: 'fence', from: [x - w / 2, rear], to: [-168, rear] }, { kind: 'fence', from: [-168, rear], to: [-168, -302] }, { kind: 'fence', from: [-168, -302], to: [-132, -302] },
    { kind: 'fence', from: [-132, -302], to: [-132, -290] }, { kind: 'fence', from: [-132, -287], to: [-132, rear] }, { kind: 'fence', from: [-132, rear], to: [x + w / 2, rear] }, { kind: 'trough', x: -163, z: -288, turn: 1 }, { kind: 'strawbales', x: -137, z: -296, rows: 1, cols: 2 },
    { kind: 'woodsign', x: -120.5, z: -208.4, turn: 1, text: ["THERESA'S BARN", 'HE BITES. SO DO I.'] },
  ],
  // Old cars in the weeds beside the barn: [kind, color], x, z, which way
  cars: [[['suv', '#d8d9d4'], -139.5, -238, 0.1], [['pickup', '#4d5a62'], -139.2, -247, 3.2], [['sedan', '#8d8a80'], -139.8, -255.5, 0.05]],
};
