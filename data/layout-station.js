import { walkinStock } from './walkin-stock.js';
// STATION LAYOUT, taken from the real photos and the map view.
// The store is about 25% bigger than real life so it feels roomy to walk around in.
//
// Everything is in meters. The highway is at the front.
//   x = left/right (Crabs to Stay is on the minus side, the ice boxes on the plus side)
//   z = front/back (the store front is z 0, the highway is plus, the back road is minus)
// 'turn' rotates a thing: 0 faces the highway, 1 faces the ice boxes, 2 the back road, 3 Crabs to Stay.
// Walls and coolers run between two points: from [x, z] to [x, z].
// To move something, change its numbers. To remove it, delete its line.

const names = {
  station: 'RACEAWAY',      // on the canopies and the door mat
  neighbor: 'CRABS TO STAY',
};
const canopyA = -1.3, canopyB = 20, pumpRow = 7.9;

// The curbs on the right side of the lot, copied from the aerial photo: between them is the way to the back road
const backCurb = [[47, -6.9], [59.4, -5.5], [60.3, -6.2], [60.6, -8.5], [60.3, -11], [59.4, -13.4], [58.6, -14.6]];
const eastCurb = [[71.2, -14.6], [69.6, -13.4], [68.6, -11.5], [68.2, -8], [67.8, -3], [67, 1], [65.6, 4.6], [63.2, 7.4], [60, 9.2], [56.6, 10.2], [54.8, 11], [54.3, 12], [54.9, 13], [66.6, 20.6]];

export const stationLayout = {
  colors: {
    red: '#c4252b', orange: '#e4492d', darkred: '#8e1a22', pale: '#c9d3d6', blue: '#22409a',
    white: '#eef0ee', siding: '#d3d7d7', inside: '#eceae4', ceiling: '#d9d6cf', roof: '#262b35', black: '#1d1e22',
    asphalt: '#575a60', concrete: '#c6c1b4', road: '#6b6d71', grass: '#79a04a', curb: '#d6d3c9',
    metal: '#a4abaf', steel: '#8b9195', wood: '#96694a', counter: '#7a3f22', yellow: '#eec31f', mint: '#d5e0da', block: '#e3e4df', card: '#b98d5c', gold: '#a88a4a',
  },

  start: { x: 7, z: 14.8, facing: 0 },
  // Where customers go. Each place is [x, z, turn], and turn says which way they look, like in 'things'
  places: {
    line: [[11.55, -5.3, 1], [10.6, -5.3, 1], [9.7, -5.3, 1], [8.8, -5.3, 1]],   // waiting at the register, first in line first
    coffee: [7.9, -6.05, 2], soda: [6.6, -6.05, 2], hotdog: [8.7, -6.05, 2], chips: [9.7, -3.55, 0], energy: [4.93, -3.45, 0],
    cola: [1.65, -10, 2], tea: [3, -10, 2], singles: [0.22, -10, 2], mead: [-1.2, -10, 2], wine: [1, -4.75, 0],
    beer: [-7.4, -5.75, 2], beerend: [-11.2, -3.1, 3],
  },
  // What can break besides the pumps. spot: where you stand to fix it. places: what customers cannot buy meanwhile
  // x, y, z, size: the glass that goes dark. side 1 faces the highway, -1 faces the back
  // The BE BACK SOON! signs: over the OPEN light in the window, and a stand by the front door
  closed: { window: [1.7, 1.95, -0.13], stand: [9.1, 0.14, 0.75] },
  // The hot dog roller. stand: you. dogs: the middle of the back row. eye and look: the view while you make one
  roller: { stand: [8.32, -6.05], dogs: [8.31, 1.45, -7.075], eye: [8.32, 1.98, -6.42], look: [8.32, 1.42, -6.97] },
  // Filling propane at the cage. stand: you. wait: the customer and which way they look. drop: where they stand to set it down. tank: where it is filled. hose: where the hose starts
  propane: { stand: [-17.35, -11.2], wait: [-16.7, -9.3, 2], drop: [-17.75, -11.2], tank: [-18.7, 0.13, -11.2], hose: [-19.3, 1.32, -11.2], eye: [-17.42, 1.12, -10.85], look: [-18.9, 0.42, -11.2] },
  mirror: [13.45, -10.45],   // stand here to change how you look
  breakable: {
    coolers: [
      { name: 'energy drink cooler', places: ['energy'], spot: [4.93, -3.45, 0], x: 4.93, y: 1.27, z: -2.79, side: -1, size: [0.7, 1.42] },
      { name: 'tea and water cooler', places: ['tea'], spot: [3, -10, 2], x: 3.08, y: 1.25, z: -10.55, side: 1, size: [1.26, 1.6] },
    ],
    power: [10.65, -10.7, 2],   // the breaker box in the office
  },
  // The electric bike, parked beside the ice machines. yaw: which way it points
  bike: { x: 16.05, y: 0.14, z: -8.6, yaw: -Math.PI / 2 + 0.25, color: '#1fa3c9' },
  // The night haunting. cold: the walk-in, where the lights flicker. ghosts: where something may stand, [x, z]
  // bottles: from is the shelf it falls off [x, y, z], to is where it lands [x, z]
  haunt: {
    cold: { rects: [{ x0: -14.9, x1: -4.2, z0: -11.4, z1: -6.88 }, { x0: -14.9, x1: -12.4, z0: -6.9, z1: -0.1 }, { x0: -12.5, x1: -11, z0: -6.9, z1: -5.6 }], x: -4.2, front: -6.5, side: -12, glass: [0.38, 2.3, -4.7, -1.05], corner: [-12, -4.95, -10.55, -6.5] },
    ghosts: [[-6.2, -9.3], [-8.6, -9.2], [-11, -9.1], [-13.3, -8.8], [-13.6, -6], [-13.6, -3.2]],
    hands: [-6.85, 1.5, -6.47],
    bottles: [
      { name: 'in the wine aisle', from: [0.9, 1.4, -4.2], to: [0.9, -4.85] },
      { name: 'by the front window', from: [0.3, 0.86, -0.62], to: [0.3, -1.6] },
      { name: 'in the beer room', from: [-8.4, 1.42, -0.62], to: [-8.4, -1.3] },
      { name: 'in the walk-in', from: [-7, 1.42, -7.5], to: [-7, -8.3], floor: 0.162 },
    ],
  },
  // The antlered thing. parts: which lamps go out together. box: the outside breakers, and where you stand to flip them
  // spots: where it can stand [x, z], and which spots it can walk to from there. panes: windows you can see it through
  stalker: {
    parts: { left: { name: 'pumps 5 to 8', lamps: [0] }, right: { name: 'pumps 1 to 4', lamps: [1] }, front: { name: 'the front of the store', lamps: [2, 3] } },
    box: { spot: [9, -12.4], bulb: [9.16, 1.92, -11.72] },
    spots: {
      west: { at: [-24, -31], to: ['backwest', 'back'] }, east: { at: [25, -29], to: ['backeast', 'back'] },
      back: { at: [6, -22], to: ['west', 'east', 'backeast', 'backwest'] },
      backwest: { at: [-27, -15.5], to: ['west', 'back', 'sidewest'] }, backeast: { at: [21, -15], to: ['east', 'back', 'sideeast'] },
      sidewest: { at: [-22, -2], to: ['backwest', 'lotwest'] }, sideeast: { at: [24.5, -5.5], to: ['backeast', 'loteast'] },
      lotwest: { at: [-15.5, 7], to: ['sidewest', 'pumpsleft', 'road'] }, loteast: { at: [32.5, 6], to: ['sideeast', 'pumpsright', 'road'] },
      road: { at: [9.3, 18.5], to: ['lotwest', 'loteast', 'pumpsleft', 'pumpsright'] },
      pumpsleft: { at: [-3, 4], to: ['lotwest', 'road', 'windowleft', 'pumpsright'] }, pumpsright: { at: [18, 4], to: ['loteast', 'road', 'windowright', 'pumpsleft'] },
      windowleft: { at: [-0.5, 1.85], to: ['pumpsleft'], window: 1.35, breath: 1.3 }, windowright: { at: [12.9, 1.85], to: ['pumpsright'], window: 1.02, breath: 1.68 },   // window: how far it bends down
    },
    // Hiding: where you stand to do it, where you are then (eye: how high), which way you look, and where it comes to sniff around
    hides: [
      { label: 'Hide under the counter', spot: [13.6, -4.9], at: [13.1, -6.2], eye: 0.72, yaw: Math.PI, peek: [13.5, -2.4] },
      { label: 'Hide behind the shelf', spot: [5.2, -9.3], at: [4.75, -10.2], eye: 1.15, yaw: Math.PI, peek: [5.33, -6.32] },
      { label: 'Hide in the back', spot: [10, -9.3], at: [9.75, -10.3], eye: 0.95, yaw: Math.PI, peek: [9.85, -6.15] },
      { label: 'Hide in the corner', spot: [13.4, -9.3], at: [12.7, -9.6], eye: 1.0, yaw: -2.7, peek: [13.77, -6.2] },
    ],
    // Where it looks for you inside
    search: [[7, -3.6], [10.4, -5.2], [4.6, -5.4], [0.5, -6.2], [0.5, -2.6], [-3, -5], [-6, -5], [-9.4, -4.8], [-6.4, -2], [2, -8.8], [-2.6, -9.2], [13.7, -4]],
    panes: [{ a: -3.6, b: -1.8 }, { a: -1.4, b: 0.4 }, { a: 0.8, b: 2.6 }, { a: 3.6, b: 10.4 }, { a: 11.8, b: 14 }, { side: true, a: -7, b: -4.6 }],
  },
  // The cashier's side of the counter. Stand inside 'area' to use the register
  register: { area: { x0: 12.86, x1: 14.6, z0: -6.9, z1: -2.95 }, eye: [13.72, 1.86, -5.2], look: [11.6, 1.16, -5.2], items: { x: 12.42, y: 1.122, z: -5.4 }, coin: { x: 12.6, y: 1.122, z: -5.2 } },
  // side 1 is the highway side of the pump, -1 is the store side. Cars all drive toward the minus x end
  pumps: [[1, canopyB + 3, 1], [2, canopyB + 3, -1], [3, canopyB - 3, 1], [4, canopyB - 3, -1], [5, canopyA + 3, 1], [6, canopyA + 3, -1], [7, canopyA - 3, 1], [8, canopyA - 3, -1]]
    .map(([number, x, side]) => ({ number, x, z: pumpRow, side })),
  drive: { gap: 2.1, around: 3.8, enter: [[440, 23.6], [260, 23.6], [150, 23.6], [80, 23.6], [54, 23.6], [47, 21.8], [43, 17.6], [38.5, 13.2]], exit: [[-14, 8.5], [-19.5, 11.5], [-23, 16], [-27, 21.4], [-34, 23.6], [-70, 23.6], [-150, 23.6], [-260, 23.6], [-440, 23.6]] },
  // Parts of the map that are drawn separately. A room with a door is only drawn while its door is open
  zones: [
    { name: 'closet', x0: 4.0, x1: 6.3, z0: -11.4, z1: -7.49, door: [5.33, -7.4] },
    { name: 'office', x0: 7.6, x1: 11.7, z0: -11.4, z1: -7.49, door: [9.85, -7.4] },
    { name: 'bathroom', x0: 11.86, x1: 14.9, z0: -11.4, z1: -7.49, door: [13.77, -7.4] },
    // The walk-in is two boxes joined in an L. Being inside these is what will make you cold later
    { name: 'walkin', door: [-4, -9.5], sealed: true, rects: [{ x0: -14.9, x1: -4.2, z0: -11.4, z1: -6.88 }, { x0: -14.9, x1: -12.4, z0: -6.9, z1: -0.1 }, { x0: -12.5, x1: -11, z0: -6.9, z1: -5.6 }] },
    { name: 'beer', x0: -15, x1: -4, z0: -11.5, z1: 0 },
    { name: 'coolers', x0: -4, x1: 3.9, z0: -11.5, z1: -7.4 },
    { name: 'wine', x0: -4, x1: 5.5, z0: -7.4, z1: 0 },
    { name: 'register', x0: 5.5, x1: 15, z0: -7.49, z1: 0 },
  ],
  sunTarget: { x: 4, z: -1 },
  // The store is always lit. Lamps come on outside after dark: each lights a box this wide and deep, and fades out around it
  lights: {
    inside: { x0: -15, x1: 15, z0: -11.5, z1: 0 }, alcove: { x: 7, half: 1.6, depth: 1.9, slant: 0.947 },
    lamps: [{ x: canopyA, z: pumpRow, w: 9, d: 7.5, power: 0.95 }, { x: canopyB, z: pumpRow, w: 9, d: 7.5, power: 0.95 }, { x: 3, z: 0.4, w: 22, d: 0.8, power: 0.5 }, { x: 7, z: -0.7, w: 3, d: 1.6, power: 0.4 }],
  },

  things: [
    // ---- The lot. The grass and the roads are in layout-roads.js ----
    { kind: 'flat', color: 'asphalt', top: 0, points: [[-49, -12.8], [17.4, -12.8], [17.4, -9.5], [21, -9.9], ...backCurb, [58.4, -15.15], [71.4, -15.15], ...eastCurb, [67, 21], [42, 21], [30, 12.2], [-17, 12.2], [-18, 21], [-29, 21], [-31, 12.2], [-49, 12.2]] },
    { kind: 'flat', color: 'concrete', top: 0.012, points: [[-7, 3.8], [25.5, 3.8], [25.5, 12.2], [-7, 12.2]] },
    { kind: 'edge', color: 'curb', points: [[-18, 20], [-17.2, 13], [-16, 12.3], [30, 12.3], [41, 20.4]] },
    { kind: 'guardrail', from: [-16, 20.6], to: [41, 20.6] },
    { kind: 'redwall', from: [-37, -13.1], to: [4, -13.1] },
    // Beside the ice machines, copied from the aerial photo: the striped zone, one handicap space, four regular spaces, and the pad over the fuel tanks
    { kind: 'edge', color: 'white', points: [[17.4, -9.5], [21, -9.9], ...backCurb] },
    // The way out to the road behind the store, on the right, and the wide opening at the highway. The patch hides the highway's white line there
    { kind: 'edge', color: 'white', points: eastCurb },
    { kind: 'flat', color: 'road', top: -0.012, points: [[42, 20.9], [67, 20.9], [69, 23.2], [44, 23.2]] },
    { kind: 'paintlines', color: 'white', lines: [
      [[17.45, -2], [21.6, -1.35]], [[20.35, -9.7], [21.6, -1.35]],   // around the striped zone
      [[17.5, -6.35], [20.6, -8.2]], [[17.5, -4.2], [20.9, -6.2]], [[17.5, -2.1], [21.2, -4.25]], [[19.7, -1.75], [21.45, -2.75]],
      ...[[23.65, -9.5], [27.1, -9.1], [30.6, -8.7], [34, -8.3], [37.4, -7.9]].map(([x, z]) => [[x, z], [x + 0.95, -2.75]]) ] },
    { kind: 'wheelchair', x: 22.9, z: -3.1, w: 1.7, h: 1.9 },
    { kind: 'flat', color: 'concrete', top: 0.012, points: [[25.6, -2.7], [42.1, -2.7], [43.1, -1.8], [43.1, 2.6], [42.1, 3.5], [25.5, 3.5], [25.5, 3.8], [23.8, 3.8], [23.8, -1.3]] },
    ...[[27.4, 0.1, 0.17], [28.1, 0.1, 0.14, 'red'], [28.75, 0.15, 0.18], [30.5, 0.35, 0.5], [31.8, 0.5, 0.15], [36.3, 0.9, 0.14], [37.1, 0.9, 0.18], [39, 1.2, 0.5], [40.7, 1.35, 0.2]].map(([x, z, r, color]) => ({ kind: 'tankcover', x, z, r, color })),
    // The fire lane along the front of the store
    { kind: 'paintlines', color: '#d9b93a', lines: [
      [[-8.8, 0.25], [-8.8, 3.75]], [[17.2, 1.85], [17.2, 3.75]],
      ...[-8.6, -6.9, -5.2, -3.5, -1.8].map(x => [[x, 0.35], [x + 1.75, 3.7]]), ...[0.45, 2.15, 3.85, 12.75, 14.45].map(x => [[x, 1.9], [x + 1, 3.7]]), [[16.1, 1.9], [17.1, 3.7]] ] },
    { kind: 'stripes', x: -21.5, z: -6.5, w: 11, d: 5, lines: 5 },
    { kind: 'paint', x: 9.6, z: 2.7, w: 5.5, h: 1.1, text: 'NO PARKING' },

    // ---- Store: outside walls ----
    { kind: 'ground', x: 0, z: -5.75, w: 30, d: 11.5, top: 0.14, color: 'concrete' },
    { kind: 'sidewalk', x: 9.1, z: 0.8, w: 16.2, d: 1.6 },
    { kind: 'sidewalk', x: 16.1, z: -4.6, w: 2.2, d: 9.2, side: true },
    { kind: 'wall', from: [-15, 0], to: [3.6, 0], siding: true, gaps: [
      { a: 11.4, b: 13.2, sill: 0.45, top: 2.4, glass: true }, { a: 13.6, b: 15.4, sill: 0.45, top: 2.4, glass: true },
      { a: 15.8, b: 17.6, sill: 0.45, top: 2.4, glass: true }] },
    // The front door sits in an alcove with a slanted window wall on each side
    { kind: 'wall', from: [3.6, 0], to: [5.4, -1.9], siding: true, gaps: [{ a: 0.55, b: 1.95, sill: 0.45, top: 2.4, glass: true }] },
    { kind: 'wall', from: [5.4, -1.9], to: [8.6, -1.9], siding: true, gaps: [{ a: 0.6, b: 2.6, top: 2.45, door: { style: 'glass', reach: 2.8 } }] },
    { kind: 'wall', from: [8.6, -1.9], to: [10.4, 0], siding: true, gaps: [{ a: 0.65, b: 2.05, sill: 0.45, top: 2.4, glass: true }] },
    { kind: 'wall', from: [10.4, 0], to: [15, 0], siding: true, gaps: [{ a: 1.4, b: 3.6, sill: 1.35, top: 2.4, glass: true, split: true }] },
    { kind: 'wall', from: [15, 0], to: [15, -11.5], siding: true, gaps: [{ a: 4.6, b: 7, sill: 1.7, top: 2.5, glass: true }] },
    { kind: 'wall', from: [15, -11.5], to: [-15, -11.5], siding: true },
    { kind: 'wall', from: [-15, -11.5], to: [-15, 0], siding: true },
    ...[[3.6, 0], [5.4, -1.9], [8.6, -1.9], [10.4, 0]].map(([x, z]) => ({ kind: 'corner', x, z })),
    { kind: 'roof', x0: -15, x1: -5, front: 0, back: -11.5, wallTop: 3.35, rise: 2.6, wall: 'white', color: 'roof' },
    { kind: 'roof', x0: -5, x1: 15, front: 0, back: -11.5, wallTop: 3.35, rise: 2.2, wall: 'white', color: 'roof' },
    { kind: 'eave', x0: -5.35, x1: 15.4, y: 3.16, z: 0.52 },
    { kind: 'porch', points: [[3.6, 0.4], [3.6, 0], [5.4, -1.9], [8.6, -1.9], [10.4, 0], [10.4, 0.4]], y: 2.95, lights: [[4.8, -0.5], [7, -0.6], [9.2, -0.5]] },
    { kind: 'cupola', x: 5, z: -5.75, y: 5.4 },

    // ---- Store: inside walls and ceiling ----
    { kind: 'woodfloor', x0: -12.2, x1: 14.9, z0: -11.4, z1: -0.1, alcove: { left: 3.6, right: 10.4, slant: 1.8, depth: 1.9 } },
    { kind: 'ceiling', x0: -4, x1: 14.9, z0: -11.4, z1: -0.1, y: 3.2,
      lights: [[-2.6, -8.6], [0.8, -8.6], [-2, -5.4], [1.4, -5.4], [4.8, -5.4], [8.2, -5.4], [11, -4], [11, -6.6], [13.8, -5.4], [12.6, -1]],
      vents: [[3.0, -5.4], [0.2, -6.8]], stains: [[-1.2, -7.4, 0.35], [2.2, -9.8, 0.28], [1.6, -7.2, 0.2]] },
    { kind: 'lowceiling', y: 2.7, points: [[-3.85, -1.9], [5.3, -1.9], [3.55, -0.05], [-3.85, -0.05]], lights: [[-2.8, -1.1], [-0.9, -1.1], [1, -1.1], [2.9, -1.1]] },
    { kind: 'ceiling', plain: true, x0: -14.9, x1: -4, z0: -11.4, z1: -0.1, y: 3.2, hatch: [-6.35, -4.6],
      lights: [[-5, -4.6], [-7.7, -4.6], [-9.4, -4.6], [-11, -4.6], [-5.4, -1.6], [-7.2, -1.6], [-9, -1.6], [-10.8, -1.6]] },
    // Store / back rooms
    { kind: 'wall', from: [3.9, -7.4], to: [14.9, -7.4], h: 3.2, color: 'inside', gaps: [
      { a: 0.98, b: 1.88, top: 2.2, door: { style: 'panel', hinge: 'left', swing: 'back', reach: 1.25, text: 'EMPLOYEES ONLY' } },     // supply closet
      { a: 5.45, b: 6.45, top: 2.2, door: { style: 'louver', hinge: 'right', swing: 'back', reach: 1.5 } },     // office
      { a: 9.4, b: 10.35, top: 2.2, door: { style: 'plain', hinge: 'left', swing: 'back', reach: 1.4 } }] },    // bathroom
    { kind: 'wall', from: [3.9, -11.4], to: [3.9, -7.32], h: 3.2, color: 'inside' },
    // Wine room / beer room, with the walk-in cooler door in the thick part
    { kind: 'wall', from: [-4, -11.4], to: [-4, -6.3], h: 3.2, color: 'inside', thick: 0.45, gaps: [
      { a: 1.35, b: 2.4, top: 2.3, door: { style: 'steel', hinge: 'left', swing: 'back', reach: 1.7 } }] },
    { kind: 'wall', from: [-4, -2.6], to: [-4, -0.1], h: 3.2, color: 'inside', thick: 0.3 },
    { kind: 'beam', from: [-4, -6.3], to: [-4, -2.6], y: 2.75, top: 3.2 },
    // Beam and short walls in line with the front door
    { kind: 'beam', from: [-3.85, -1.9], to: [4.5, -1.9], y: 2.7, top: 3.2 },
    { kind: 'wall', from: [4.5, -1.9], to: [5.4, -1.9], h: 3.2, color: 'inside' },
    { kind: 'wall', from: [8.6, -1.9], to: [11.6, -1.9], h: 3.2, color: 'inside', thick: 0.24 },
    { kind: 'beam', from: [11.6, -1.9], to: [14.9, -1.9], y: 2.6, top: 3.2 },

    // ---- Register end ----
    // The counter runs from the back wall almost to the front one, like the real store.
    // It is scaled up with the building, and the only way behind it is the small gap at the end.
    { kind: 'counter', x: 12.42, z: -5.095, length: 4.45, height: 0.98, turn: 3 },
    { kind: 'cigarettes', x: 14.68, z: -5.35, length: 3.3, turn: 3 },
    { kind: 'slatwall', x: 11.975, z: -7.3, length: 2.45 },
    { kind: 'icecream', x: 11.27, z: -6.86 },
    { kind: 'accesspanel', x: 10.55, z: -7.3 },
    { kind: 'wallbox', x: 14.85, z: -3.35, y: 1.1, w: 0.42, h: 1.0, color: 'steel', turn: 3 },
    { kind: 'label', x: 14.88, y: 2.4, z: -3.35, w: 0.5, h: 0.5, text: ['SAVE', 'TODAY'], turn: 3, bg: 'red', fg: 'white' },
    { kind: 'chiprack', x: 9.75, z: -2.3, turn: 2, w: 1.8 },
    { kind: 'chiprack', x: 10.88, z: -2.3, turn: 1, w: 0.5 },
    { kind: 'coat', x: 11.62, z: -1.9, turn: 1 },
    { kind: 'mat', x: 7, z: -3, text: names.station },
    { kind: 'energycooler', x: 4.93, z: -2.4, turn: 2 },
    // Nook with the desk under the front window
    { kind: 'backdesk', x: 12.95, z: -0.45, length: 3.0, turn: 2 },
    { kind: 'stool', x: 13.4, z: -1.35 },
    { kind: 'whiteshelf', x: 10.45, z: -1.0, turn: -0.48 },
    { kind: 'barrier', x0: 9.1, x1: 10.2, z0: -2.05, z1: -0.9 },   // the gap behind the chip rack

    // ---- Coffee, soda and hot dogs ----
    { kind: 'foodbar', x: 7.35, z: -6.93, length: 2.7 },
    { kind: 'icetub', x: 9.0, z: -6.95 },
    { kind: 'cornercooler', x: 4.3, z: -6.93 },
    { kind: 'wetfloor', x: 4.83, z: -6.72, turn: 0.35 },
    { kind: 'stepstool', x: 5.93, z: -6.78, turn: 3 },
    { kind: 'thermostat', x: 6.05, z: -7.31, y: 2.35 },

    // ---- Supply closet, behind the EMPLOYEES ONLY door ----
    { kind: 'room', x0: 4.0, x1: 6.3, z0: -11.4, z1: -7.49, y: 3.0, wall: '#e6dfc8', floor: '#8a6844', ceiling: '#d8d1bd', lights: [] },
    { kind: 'closet', x0: 4.0, x1: 6.3, z0: -11.4, z1: -7.49 },

    // ---- Office ----
    { kind: 'room', x0: 7.6, x1: 11.7, z0: -11.4, z1: -7.49, y: 3.0, wall: 'block', floor: '#4d4440', ceiling: '#9a9483', lights: [[9.2, -9.8]] },
    { kind: 'syruprack', x: 7.98, z: -8.05, turn: 1 },
    { kind: 'icemaker', x: 8.1, z: -9.4, turn: 1 },
    { kind: 'cases', x: 8.85, z: -11.1, w: 0.42, d: 0.42, h: 1.08, colors: ['card'] },
    { kind: 'filecabinet', x: 9.6, z: -11.05 },
    { kind: 'barrier', x0: 8.45, x1: 8.95, z0: -10.95, z1: -10.45 },   // behind the boxes
    { kind: 'highshelf', x: 9.7, z: -11.2, length: 2 },
    { kind: 'breakers', x: 10.65, z: -11.35 },
    { kind: 'officedesk', x: 11.3, z: -9.95, turn: 3 },
    { kind: 'officechair', x: 10.45, z: -9.95, turn: 1 },
    { kind: 'corkboard', x: 11.15, z: -7.51, turn: 2 },

    // ---- Bathroom ----
    { kind: 'room', x0: 11.86, x1: 14.9, z0: -11.4, z1: -7.49, y: 3.0, wall: 'mint', floor: '#696b69', ceiling: 'ceiling', lights: [[13.4, -9.9]] },
    { kind: 'toilet', x: 12.4, z: -10.95 },
    { kind: 'sink', x: 13.45, z: -11.15 },
    { kind: 'bucket', x: 12.92, z: -11.1, color: 'white' },
    { kind: 'mopbucket', x: 14.3, z: -10.9 },
    { kind: 'supplyshelf', x: 12.08, z: -8.25, turn: 1 },

    // ---- Big cold drinks and wine ----
    { kind: 'drinkcooler', x: 3.08, z: -10.98, w: 1.4, stock: 'tea' },
    { kind: 'drinkcooler', x: 1.65, z: -10.98, w: 1.4, stock: 'cola', top: ['card', '#b08a5c', 'card', '#a37f52'] },
    { kind: 'drinkcooler', x: 0.22, z: -10.98, w: 1.4, stock: 'singles' },
    { kind: 'drinkcooler', x: -1.21, z: -10.98, w: 1.4, stock: 'mead', sliding: true, top: ['#c9b48a', '#7a2f3c', '#c9b48a', '#3a5a34', '#c9b48a'] },
    { kind: 'wineboxes', x: -2.3, z: -11.1, w: 0.52, d: 0.5, layers: ['#a5784a', '#7f9a3c', '#a5784a', '#b03a55'] },
    { kind: 'wineboxes', x: -2.9, z: -11.1, w: 0.52, d: 0.5, layers: ['#7f9a3c', '#a5784a', '#b03a55', '#a5784a', '#7f9a3c'] },
    { kind: 'foamfree', x: 3.53, z: -8.3, turn: 3 },
    { kind: 'dome', x: 3.4, z: -9.6, y: 3.2 }, { kind: 'dome', x: 4.0, z: -3.2, y: 3.2 },
    { kind: 'gondola', x: 0.5, z: -3.75, length: 5 },
    { kind: 'emblemcases', x: -1.55, z: -4.42, turn: 2 },
    { kind: 'winesteps', from: [3.35, -0.1], to: [-3.1, -0.1], prices: ['$12.99', 'NEW', '$9.99', '$12.99', 'NEW', '$9.99'] },
    { kind: 'winesteps', from: [5.2, -1.86], to: [3.72, -0.3], rows: 2, prices: ['$9.99', 'NEW'] },
    { kind: 'neon', x: -2.7, z: -0.13, y: 1.95, w: 1.2, h: 0.42, text: 'WINE', color: '#e0305a', edge: '#8a4ae0' },
    { kind: 'neon', x: -0.5, z: -0.13, y: 1.95, w: 1.4, h: 0.42, text: 'COLD BEER', color: '#2f7ae8', edge: '#e0305a' },
    { kind: 'neon', x: 1.7, z: -0.13, y: 1.95, w: 1.2, h: 0.42, text: 'OPEN', color: '#e8402f', edge: '#2f7ae8' },
    { kind: 'rack', x: -3.52, z: -1.0, turn: 1, length: 1.35, bays: ['boxwine'] },
    { kind: 'garland', from: [-3.83, -2.6], to: [-3.83, -6.3], y: 3.02, loops: 3 },
    { kind: 'garland', from: [4.4, -2.07], to: [0.35, -2.07], y: 3.0, loops: 3, colors: ['#5a0f18', '#8a1a26', '#1d1214', '#6f1420'] },
    { kind: 'garland', from: [0.35, -2.07], to: [-3.7, -2.07], y: 3.0, loops: 3 },

    // ---- Beer room: six doors on the right, two on the angle, four on the end wall ----
    { kind: 'golddoors', from: [-10.55, -6.5], to: [-4.2, -6.5], pad: [0.15, 0.5], stock: ['lite', 'imports', 'ipa', 'craft', 'tea', 'seltzer'], id: [2, 5] },
    { kind: 'golddoors', from: [-12, -4.95], to: [-10.55, -6.5], pad: [0.11, 0.11], stock: ['blue', 'ultra'] },
    { kind: 'golddoors', from: [-12, -0.1], to: [-12, -4.95], pad: [0.95, 0.1], stock: ['green', 'imports', 'gold', 'lite'], id: [3] },
    { kind: 'rack', x: -8.75, z: -0.42, length: 5.4, turn: 2, bays: ['wine', 'mixed', 'beer'] },
    { kind: 'cases', x: -11.68, z: -0.4, w: 0.36, d: 0.45, h: 1.35, colors: ['#2f8a3c', '#a3283a', '#2f8a3c', '#3a63b8'] },
    { kind: 'beerpile', x: -8.1, z: -3.6, turn: 1 },
    { kind: 'pouchrack', x: -5.72, z: -0.5 },
    { kind: 'cases', x: -5.28, z: -0.36, w: 0.4, d: 0.4, h: 0.54, colors: ['card'] },
    { kind: 'bucket', x: -4.6, z: -0.5, color: 'black', big: true },
    { kind: 'handtruck', x: -4.75, z: -1.3, turn: 3 },
    { kind: 'dome', x: -11.6, z: -0.7, y: 3.2 }, { kind: 'dome', x: -4.6, z: -6.1, y: 3.2 },

    // ---- Walk-in cooler ----
    { kind: 'flat', color: 'concrete', top: 0.153, points: [[-12.45, -4.95], [-12.3, -5.2], [-10.75, -6.8], [-10.4, -6.95], [-12.45, -6.95]] },
    { kind: 'walkin', x0: -14.9, x1: -4.23, z0: -11.4, z1: -0.1, across: 4.52, down: 2.5, y: 2.9, door: [-10.05, -9], bend: [[-12.4, -5.1], [-10.72, -6.88]], zone: 'walkin' },
    { kind: 'wireshelf', x: -7.6, z: -7.25, turn: 2, length: 6, bays: ['seltzer', 'tea', 'craft', 'imports', 'mexican'], zone: 'walkin' },
    { kind: 'wireshelf', x: -11.764, z: -6.183, turn: -1.479, length: 1.9, depth: 0.56, bays: ['ultra', 'biglight'], zone: 'walkin' },
    { kind: 'wireshelf', x: -12.77, z: -2.7, turn: 3, length: 3.9, bays: ['york', 'rocky', 'nature'], zone: 'walkin' },
    ...walkinStock,

    { kind: 'baubles', x0: -3, x1: 11, z0: -6.8, z1: -2.6, y: 3.2 },

    // ---- Pumps: two canopies, each a pump, a post and another pump in a row ----
    { kind: 'canopy', x: canopyA, z: pumpRow, w: 9.6, d: 8, h: 4.6, name: names.station, numbers: ['5  6', '8  7'] },
    { kind: 'canopy', x: canopyB, z: pumpRow, w: 9.6, d: 8, h: 4.6, name: names.station, numbers: ['1  2', '4  3'] },
    { kind: 'pump', x: canopyB + 3, z: pumpRow, front: 1, back: 2, posts: 1 },
    { kind: 'pump', x: canopyB - 3, z: pumpRow, front: 3, back: 4, posts: -1 },
    { kind: 'pump', x: canopyA + 3, z: pumpRow, front: 5, back: 6, posts: 1 },
    { kind: 'pump', x: canopyA - 3, z: pumpRow, front: 7, back: 8, posts: -1 },

    // ---- Around the store ----
    { kind: 'icebox', x: 15.75, z: -4, turn: 1 },
    { kind: 'icebox', x: 15.75, z: -6.5, turn: 1 },
    { kind: 'label', x: 15.75, y: 0.95, z: -2.8, w: 0.55, h: 0.75, text: 'ICE', bg: 'white', fg: '#1b86cf' },
    { kind: 'label', x: 15.16, y: 2.98, z: -5.8, w: 3.8, h: 0.66, text: 'BEER & WINE', turn: 1, bg: 'black', fg: '#e8433f' },
    ...[-2.4, -4.2, -6, -7.8].map(z => ({ kind: 'bollard', x: 16.9, z })),
    { kind: 'firewood', x: 9.45, z: -0.35, length: 1.8, turn: -0.52 },
    { kind: 'firewood', x: 12, z: 0.42, length: 2.4 },
    { kind: 'firewood', x: 14, z: 0.42, length: 1.2 },
    { kind: 'cone', x: 15.7, z: -2.2 },
    { kind: 'newsbox', x: 3.85, z: 0.45, turn: 0.52, color: '#2563a6' },
    { kind: 'newsbox', x: 4.4, z: -0.05, turn: 0.52, color: '#2f7d4a', small: true },
    { kind: 'newsbox', x: 4.95, z: -0.6, turn: 0.52, color: 'black' },
    { kind: 'bucket', x: 5.6, z: -1.45, color: 'white' },
    { kind: 'wallbox', x: 10.75, z: 0.14, y: 1.5, w: 0.3, h: 0.7, color: 'red' },
    { kind: 'wallbox', x: 14.4, z: 0.12, y: 1.35, w: 0.18, h: 0.26, color: 'yellow' },
    { kind: 'lightbox', x: 9, z: -11.62, turn: 2 },   // the breakers for the lights outside
    { kind: 'portapotty', x: -14.2, z: -12.2, turn: 3 },
    { kind: 'acunit', x: -9, z: -12.1 }, { kind: 'acunit', x: -1, z: -12.1 },
    { kind: 'bollard', x: -17.9, z: -9.75 },
    { kind: 'bigsign', x: -14.7, z: 13.2, name: names.neighbor, lines: ['SEAFOOD MARKET', 'BEER - WINE'], screen: ['FILL', 'PROPANE', 'TANKS HERE!'] },
    { kind: 'planter', x: 11.2, z: 13.2 },
    { kind: 'pole', x: 12, z: 12.8, h: 10 }, { kind: 'pole', x: -46, z: 12.8, h: 10 }, { kind: 'pole', x: 66, z: 12.8, h: 10 },
    { kind: 'wires', from: -46, to: 66, z: 12.8, y: 8.6 },
    { kind: 'pole', x: 7, z: -13.9, h: 8 },
    { kind: 'propanetank', x: -23, z: -11.2 }, 
    { kind: 'propanecage', x: -19.05, z: -11.2, turn: 1 },

    // ---- Crabs to Stay: outside only for now ----
    { kind: 'barn', x: -39.5, z: -5, w: 13, d: 9, name: names.neighbor },

    // ---- Trees across the back road ----
    ...[[-40, -30, 1.7], [-28, -36, 1.5], [-15, -40, 1.8], [2, -38, 1.6], [16, -33, 1.4], [22, -36, 1.9], [30, -31, 1.6], [37, -35, 1.8], [46, -29, 1.5], [54, -34, 1.9], [66, -28, 1.7]]
      .map(([x, z, size]) => ({ kind: 'tree', x, z, size })),
    ...[-60, -42, -24, -7, 12, 28, 47, 63].map((x, i) => ({ kind: 'tree', x, z: 72 + (i % 3) * 5, size: 1.5 + (i % 2) * 0.4 })),
  ],
};
