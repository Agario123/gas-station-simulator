// The walk-in cooler: cold steel room, wire shelves behind the beer doors, and stacks of beer.
// What goes where is in data/walkin-stock.js. All beers are made up.
import { deco, glow, F } from './props.js';
import { vessel } from './props-drinks.js';
import { walkinShelves } from '../data/walkin-stock.js';

// name, box color, letters, then a stripe at the bottom, a picture and its color
const beers = {
  wave: ['WHITE WAVE', '#f2f3f1', '#1d1e22', '#c23b3b', 'ring', '#1d1e22'], realseltzer: ['REAL FIZZ', '#26282c', '#f2f2ee', '#3a8fd0', 'ring', '#d9508a'],
  lemonade: ["MACK'S", '#ecc22e', '#f7f3e4', '#1d1e22', 'oval', '#1d1e22'], orchard: ['ORCHARD', '#7fa8d6', '#f7f7f4', '#4f8a3c', 'dot', '#c4303a'],
  redapple: ['RED APPLE', '#b8242e', '#f7f3ea', '#8a1a22', 'dot', '#f0c8a0'], tea: ['HARD TEA', '#f0d420', '#16356e', '#16356e', 'dot', '#d9672e'],
  limeice: ['ICE LIME', '#a9cf3a', '#ffffff', '#c4252b', 'dot', '#dff0a0'], orangeice: ['ICE ORANGE', '#ec8a2c', '#ffffff', '#c4252b', 'dot', '#f7d08a'],
  nectar: ['NECTAR IPA', '#dfe3e0', '#3a4a3c', '#7a8a7c', 'hop', '#5a8a4a'], hopwizard: ['HOP WIZARD', '#1f3f8a', '#f2b632', '#e0672a', 'hop', '#8fcf5a'], greenshark: ['60 HOPS', '#2f9a4a', '#f4f6ee', '#1d5a2c', 'ring', '#1d1e22'],
  bluemoose: ['BLUE MOOSE', '#1a2f66', '#f2f2ee', '#e08a3c', 'moon', '#a9cdf0'], tropic: ['TROPIC 6', '#e8702a', '#fff3d8', '#b0481a', 'dot', '#f2c84a'],
  sol: ['CLARITA', '#f4f3ec', '#16244f', '#16244f', 'crown', '#c9a24a'], sollight: ['CLARITA LT', '#f6f3ea', '#16244f', '#eca22c', 'crown', '#c9a24a'], solprem: ['CLARITA', '#dcdedf', '#4a4d55', '#b3b7ba', 'crown', '#8d9296'],
  morelia: ['MORENO', '#b98d5c', '#2a2320', '#a5784a', 'ring', '#4a3a2c'], moreliablue: ['MORENO', '#3f74d0', '#101c3c', '#2a52a8', 'crown', '#e2c24a'], chelada: ['CHELADA', '#efe9e0', '#1d1e22', '#cc2f2f', 'ring', '#cc2f2f'],
  dorado: ['TIBURON', '#ecc820', '#1d1e22', '#c9a010', 'wave', '#1d1e22'], stripe: ['RED STRIKE', '#f1efe8', '#b8242e', '#b8242e', 'dot', '#b8242e'], equis: ['DOBLE X', '#2f7a44', '#e9d9a8', '#c4252b', 'ring', '#c4252b'],
  stellan: ['STELLAN', '#f3f2ee', '#b8242e', '#e3dfd2', 'oval', '#b8242e'], holland: ['HOLLANDER', '#1f8a3a', '#ffffff', '#166a2c', 'star', '#d92a2a'], hollandkraft: ['HOLLANDER', '#b98d5c', '#1f6a3a', '#1f7a3c', 'star', '#1f6a3a'],
  hopkraft: ['FOUR PACKS', '#b0875a', '#1a2f66', '#1a2f66', 'none', ''], perugia: ['PERUGIA', '#f3f4f2', '#a3282c', '#16407a', 'crown', '#c9a24a'], openbox: ['', '#b0875a', '#5a4632', '#a5784a', 'none', ''],
  kingston: ['KINGSTON', '#c61f2c', '#ffffff', '#a01522', 'crown', '#f2f2ee'], kingston30: ['KINGSTON', '#c61f2c', '#ffffff', '#f2f2ee', 'ring', '#f2f2ee'],
  biglight: ['BIG LIGHT', '#2148b8', '#ffffff', '#183690', 'frame', '#6f96ea'], limelight: ['LIME LIGHT', '#4fae3c', '#ffffff', '#3a8a2c', 'frame', '#b5e08a'], ultra: ['ULTRALITE', '#f4f5f5', '#223a86', '#223a86', 'ribbon', '#c4252b'],
  lott: ['LOTT', '#191c28', '#f4f4f0', '#c9ccd0', 'ring', '#c9a24a'], lott30: ['LOTT LITE', '#eceded', '#16204a', '#b8bcc0', 'ring', '#8a2c22'],
  rocky: ['ROCKIES LT', '#b5d0e6', '#c4202b', '#8fb4d2', 'peak', '#f4f8fb'], rockygold: ['ROCKIES', '#e6cf74', '#3a2a14', '#d0b450', 'peak', '#f4e8b8'],
  hightime: ['HIGH TIMES', '#efe8cc', '#c4202b', '#dccfa4', 'ribbon', '#c4202b'], york: ['YORKTOWN', '#f0efe9', '#5a1a26', '#7a1f30', 'wave', '#8a6a3a'], yorklight: ['YORKTOWN LT', '#eef2f2', '#1f5a7a', '#2f7a9a', 'wave', '#1f5a7a'],
  buck: ['BUCK LIGHT', '#5b86b4', '#f4f7fa', '#24406e', 'peak', '#dbe7f2'], nature: ['NATURE LT', '#f6f6f3', '#2148a8', '#2148a8', 'ribbon', '#c4303a'], naturebottle: ['NATURE LT', '#f6f6f3', '#2148a8', '#b08a5c', 'ribbon', '#a8682c'], natureice: ['NATURE ICE', '#15171e', '#3f9ae0', '#0c0e14', 'peak', '#2a3a5a'],
  greenrock: ['GREEN ROCK', '#167a3c', '#ffffff', '#0f5a2c', 'frame', '#f2f2ee'], ribbon: ['RIBBON', '#f4f3ef', '#1f3f9a', '#c4252b', 'ribbon', '#1f3f9a'], zero: ['0.0%', '#a9c6e0', '#1f3a7a', '#dfe9f2', 'peak', '#f4f8fb'],
};

function art([name, , ink, stripe, pic, picColor], bg) {
  return (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = stripe; g.fillRect(0, H * 0.84, W, H * 0.16);
    g.fillStyle = g.strokeStyle = picColor || ink; g.lineWidth = H * 0.05;
    const x = W * 0.5, y = H * 0.27, r = H * 0.17, path = (...p) => { g.beginPath(); p.forEach(([a, b]) => g.lineTo(a * W, b * H)); g.closePath(); g.fill(); };
    if (pic === 'ring' || pic === 'moon') { g.beginPath(); g.arc(x, y, r, 0, 7); pic === 'ring' ? g.stroke() : g.fill(); if (pic === 'ring') { g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); } }
    if (pic === 'dot') for (const s of [-1, 0, 1]) { g.beginPath(); g.arc(x + s * r * 1.5, y, r * (s ? 0.6 : 0.9), 0, 7); g.fill(); }
    if (pic === 'oval') { g.beginPath(); g.ellipse(x, H * 0.52, W * 0.46, H * 0.3, 0, 0, 7); g.fill(); }
    if (pic === 'hop') for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + (i % 2 ? 1 : -1) * r * 0.35, y - r * 0.7 + i * r * 0.4, r * 0.6, r * 0.35, i, 0, 7); g.fill(); }
    if (pic === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.55 : r * 1.35; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
    if (pic === 'crown') path([0.4, 0.38], [0.38, 0.14], [0.45, 0.25], [0.5, 0.08], [0.55, 0.25], [0.62, 0.14], [0.6, 0.38]);
    if (pic === 'peak') { path([0, 0.62], [0.2, 0.2], [0.32, 0.4], [0.52, 0.08], [0.72, 0.42], [0.84, 0.24], [1, 0.62]); }
    if (pic === 'ribbon') path([0.45, 0.02], [0.55, 0.02], [0.55, 0.4], [0.5, 0.32], [0.45, 0.4]);
    if (pic === 'frame') g.strokeRect(W * 0.1, H * 0.14, W * 0.8, H * 0.6);
    if (pic === 'wave') { g.beginPath(); g.moveTo(0, H * 0.3); g.bezierCurveTo(W * 0.3, 0, W * 0.6, H * 0.5, W, H * 0.12); g.stroke(); }
    g.fillStyle = pic === 'oval' && name === 'STELLAN' ? '#ffffff' : ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${H * (name.length > 8 ? 0.27 : 0.34)}px Overpass, Arial, sans-serif`;
    g.fillText(name, W / 2, H * 0.59, W * 0.9);
  };
}

// A printed face of a carton. The same picture is shared by every carton of that beer
const face = (b, beer, x, y, z, w, h, turn, tint) => b.picture(x, y + h / 2, z, w, h, art(beers[beer], beers[beer][1]), { turn, tint, key: 'beer ' + beer, shape: [168, 112] });

// One carton with its front toward +z
function crate(b, beer, x, y, z, w, h, d, { sides = [-1, 1], back = false } = {}) {
  b.box(x, y, z, w, h, d, beers[beer][1], deco);
  if (!beers[beer][0]) return;
  face(b, beer, x, y, z + d / 2 + 0.002, w, h, 0, 0.93);
  if (back) face(b, beer, x, y, z - d / 2 - 0.002, w, h, 2, 0.8);
  for (const s of sides) face(b, beer, x + s * (w / 2 + 0.002), y, z, d, h, s, 0.8);
}

// A carrier with six bottles. back: also seen from behind
function sixpack(b, beer, x, y, z, w) {
  const [, bg, ink] = beers[beer], glass = /holland|york|greenrock/.test(beer) ? '#2a6a3a' : /sol|morelia/.test(beer) ? '#d8b25a' : /biglight/.test(beer) ? '#24408a' : '#4a2a18';
  b.box(x, y, z, w - 0.015, 0.15, 0.26, bg, deco); face(b, beer, x, y, z + 0.132, w - 0.015, 0.15, 0, 0.93); for (const s of [-1, 1]) face(b, beer, x + s * (w / 2 - 0.0055), y, z, 0.26, 0.15, s, 0.8);
  for (const s of [-1, 0, 1]) for (const k of [0.075, -0.045]) b.round(x + s * w * 0.29, y + 0.15, z + k, [[0.03, 0], [0.013, 0.055, glass], [0.015, 0.105, ink === '#ffffff' ? bg : ink]]);
}

const T = 0.255; // height of one layer of cartons
const tray = (b, x, y, z, w, d) => b.box(x, y, z, w, 0.055, d, '#a5784a', deco);

export const walkinProps = {
  // ---------- The room ----------
  walkin(b, t) {
    const { x0, x1, z0, z1, y } = t, zi = z0 + t.across, xi = x0 + t.down, wall = '#969c9f', seam = '#7b8184', under = '#8e9395';
    const panel = (from, to, bottom = 0, top = y) => { const L = b.along(from, to); b.box(0, bottom, 0.012, L, top - bottom, 0.024, wall, deco); if (!bottom) for (let s = 1.15; s < L - 0.2; s += 1.15) b.box(s - L / 2, 0, 0.026, 0.014, top, 0.006, seam, deco); };
    // Walls, seen from inside. The door is in the first one
    const [d0, d1] = t.door;
    panel([x1, z0], [x1, d0]); panel([x1, d1], [x1, zi]); panel([x1, d0], [x1, d1], 2.3);
    panel([x0, z0], [x1, z0]); panel([x0, z1], [x0, z0]); panel([xi, z1], [x0, z1]);
    panel([x1, zi], [t.bend[1][0], zi]); panel([t.bend[1][0], zi], [xi, t.bend[0][1]]); panel([xi, t.bend[0][1]], [xi, z1]);
    b.at(0, 0);
    const shape = [[x0, z0], [x1, z0], [x1, zi], [t.bend[1][0], zi], [xi, t.bend[0][1]], [xi, z1], [x0, z1]];
    b.flat(shape, F + 0.014, '#a59f92'); b.flat(shape, y, under, { down: true, look: 'glow' });
    b.collide((x0 + x1) / 2, y, (z0 + zi) / 2, x1 - x0, 0.2, zi - z0); b.collide((x0 + xi) / 2, y, (zi + z1) / 2, xi - x0, 0.2, z1 - zi);
    // Seams and dark damp spots on the ceiling, cracks and tape on the floor
    for (let x = x0 + 1.2; x < x1; x += 1.8) b.box(x, y - 0.006, (z0 + zi) / 2, 0.018, 0.006, zi - z0, '#757a7c', glow);
    b.box((x0 + x1) / 2, y - 0.006, z0 + 2.2, x1 - x0, 0.006, 0.018, '#757a7c', glow); for (let z = zi + 0.6; z < z1; z += 1.8) b.box((x0 + xi) / 2, y - 0.006, z, xi - x0, 0.006, 0.018, '#757a7c', glow);
    for (let i = 0; i < 46; i++) { const r = 0.02 + (i * 7 % 5) * 0.012; b.blob([-5.2, -7.4, -9.9, -12.2][i % 4] + ((i * 37) % 19 - 9) * 0.06, y - 0.002, -9.2 + ((i * 53) % 17 - 8) * 0.07, r * 1.6, 0.003, r, i % 3 ? '#7f8486' : '#6f7476', { look: 'glow', detail: 0 }); }
    for (const [x, z, w, d] of [[-7.4, -9.3, 0.9, 0.012], [-8.2, -9.24, 0.75, 0.012], [-13.5, -4.2, 0.012, 1.0], [-13.44, -3.3, 0.012, 0.85]]) b.box(x, F + 0.014, z, w, 0.004, d, '#7d776b', deco);
    b.box(-9.0, F + 0.014, -8.9, 0.06, 0.003, 0.04, '#e6e4de', deco); b.box(-12.95, F + 0.014, -4.6, 0.7, 0.003, 0.05, '#3f7fd0', deco);
    // Long double light tubes and one caged bulb
    const tubes = (x, z, turn) => { b.at(x, z, turn).box(0, y - 0.06, 0, 1.9, 0.06, 0.2, '#e6e8e8', glow); for (const s of [-0.05, 0.05]) b.box(0, y - 0.095, s, 1.8, 0.035, 0.04, '#ffffff', glow); };
    tubes(-6.6, -8.95, 0); tubes(-9.6, -8.95, 0); tubes(-13.65, -4.9, 1); tubes(-13.65, -2.4, 1);
    b.at(-12.4, -9.5); b.tube(0, y - 0.08, 0, 0.1, 0.08, '#4a4d50', { solid: false }); b.blob(0, y - 0.2, 0, 0.06, 0.11, 0.06, '#ffffff', { look: 'glow' }); for (let i = 0; i < 4; i++) b.box(Math.cos(i * 1.57) * 0.075, y - 0.33, Math.sin(i * 1.57) * 0.075, 0.008, 0.26, 0.008, '#c3c6c8', deco); for (const h of [0.14, 0.33]) b.tube(0, y - h, 0, 0.082, 0.012, '#c3c6c8', { solid: false });
    b.at(-11.6, -8.9, 0.5).box(0, y - 0.07, 0, 0.24, 0.07, 0.24, '#f0f0ec', deco);
    // Fan units hanging from the ceiling, with black hoses and drain pipes. Fans face the shelves
    const unit = (x, z, turn, fans, w) => {
      b.at(x, z, turn).box(0, y - 0.62, 0, w, 0.52, 0.52, '#c3c7c9'); b.box(0, y - 0.66, 0.02, w + 0.02, 0.05, 0.56, '#aeb3b5', deco); for (const s of [-1, 1]) b.box(s * (w / 2 - 0.08), y - 0.1, 0, 0.03, 0.1, 0.03, '#5a5e63', deco);
      for (let i = 0; i < fans; i++) { const fx = (i - (fans - 1) / 2) * 0.48; b.tube(fx, y - 0.57, 0.27, 0.205, 0.03, '#2a2c2f', { solid: false, axis: 'z', sides: 16 }); for (const r of [0.19, 0.13, 0.07]) b.tube(fx, y - 0.365 - r, 0.29 + (0.2 - r) * 0.12, r, 0.008, r === 0.13 ? '#4a4d50' : '#8d9296', { solid: false, axis: 'z', sides: 14 }); for (const k of [0, 1, 2]) b.at(...b.at(x, z, turn).spot(fx, 0.312), turn).box(0, y - 0.55, 0, 0.012, 0.37, 0.006, '#c9ccce', deco); b.at(x, z, turn).box(fx, y - 0.371, 0.314, 0.37, 0.012, 0.006, '#c9ccce', deco); }
      const hx = w / 2 + 0.07; b.tube(hx, y - 0.62, -0.18, 0.028, 0.62, '#17181b', { solid: false, sides: 7 }); b.tube(hx - 0.04, y - 0.66, -0.18, 0.028, 0.14, '#17181b', { solid: false, axis: 'x', sides: 7 });
    };
    unit(-5.9, -10.72, 0, 2, 1.05); unit(-8.6, -10.72, 0, 2, 1.05); unit(-14.3, -9.6, 1, 2, 1.15); unit(-14.35, -2.4, 1, 2, 1.05);
    for (const dz of [-0.13, 0.13]) { b.at(-13.75, -9.6 + dz).tube(0, y - 0.13, 0, 0.065, 0.13, '#eef0ee', { solid: false }); b.blob(0, y - 0.14, 0, 0.055, 0.05, 0.055, '#17181b'); }
    // White drain pipe around the walls
    const pipe = '#dedbd0';
    b.at((x0 + x1) / 2, z0 + 0.09).tube(0, 1.86, 0, 0.026, x1 - x0, pipe, { solid: false, axis: 'x', sides: 7 }); b.at(x0 + 0.09, (z0 + z1) / 2).tube(0, 1.86, 0, 0.026, z1 - z0, pipe, { solid: false, axis: 'z', sides: 7 });
    for (const x of [-6.2, -8.9]) { b.at(x, 0).tube(0, y - 0.8, z0 + 0.6, 0.026, 0.14, pipe, { solid: false, sides: 7 }); b.tube(0, y - 0.82, z0 + 0.34, 0.026, 0.54, pipe, { solid: false, axis: 'z', sides: 7 }); b.tube(0, 1.88, z0 + 0.09, 0.026, y - 0.8 - 1.86, pipe, { solid: false, sides: 7 }); }
    b.at(-7.35, z0 + 0.05).box(0, 2.05, 0, 0.14, 0.34, 0.08, '#6b7073', deco);
    // Sticky notes that say what goes where, and a photo of how the doors should look
    const notes = ['SINGLES', '12 PACK', '18 PACK', '30 PACK', 'BOTTLES', 'CANS'], paper = ['#f0dc4a', '#f0a3b4', '#a9e0cf', '#a3cdee'];
    const note = i => b.picture(0, 2.12 + (i * 3 % 4) * 0.025, 0.03, 0.17, 0.12, (g, W, H) => { g.fillStyle = paper[i % 4]; g.fillRect(0, 0, W, H); g.fillStyle = '#3a3d42'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${H * 0.34}px "Comic Sans MS", cursive`; g.fillText(notes[i % 6], W / 2, H * 0.52, W * 0.86); }, { key: 'note ' + i % 12, shape: [68, 48], tint: 0.92 });
    for (let i = 0; i < 12; i++) { b.at(-4.9 - i * 0.62 - (i > 8 ? 0.7 : 0), z0 + 0.004); note(i); }
    for (let i = 0; i < 14; i++) { const z = -10.9 + i * 0.68; b.at(x0 + 0.004, z, 1); if (Math.abs(z + 9.6) > 0.6) note(i + 2); }
    b.at(-13.35, z1 - 0.004, 2).picture(0, 1.75, 0.03, 0.36, 0.25, (g, W, H) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, W, H); for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) { g.fillStyle = ['#2148b8', '#c61f2c', '#2a2c31', '#b5d0e6', '#e6cf74'][(i * 3 + r * 2) % 5]; g.fillRect(W * (0.06 + i * 0.074), H * (0.1 + r * 0.16), W * 0.06, H * 0.12); } });
  },

  // Wire shelves on steel posts. Stock comes from walkinShelves
  wireshelf(b, t) {
    const n = t.bays.length, w = t.length / n, D = t.depth ?? 0.62, H = 2.25, L = t.length, turn = b.turn, [cx, cz] = [b.ox, b.oz];
    b.collide(0, F, 0, L, H, D);
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { b.box(-L / 2 + i * w, F, s * (D / 2 - 0.02), 0.05, H, 0.04, '#9ba1a4', deco); }
    for (let i = 0; i <= n; i++) { b.box(-L / 2 + i * w, F + 0.05, -D / 2 - 0.02, 0.045, 2.1, 0.03, '#fffbe0', glow); }   // light coming through from the beer doors
    t.bays.forEach((name, i) => {
      const x = -L / 2 + (i + 0.5) * w;
      walkinShelves[name].forEach((shelf, r, all) => {
        const lvl = all.length - 1 - r, y = F + (lvl ? 0.06 + lvl * 0.375 : 0.012);
        if (lvl) {
          for (let k = 0; k < 7; k++) b.box(x, y - 0.014, -D / 2 + 0.05 + k * (D - 0.1) / 6, w - 0.05, 0.01, 0.01, '#e9e9e2', deco);
          for (const s of [-1, 0, 1]) b.box(x + s * (w / 2 - 0.05), y - 0.024, 0, 0.012, 0.01, D - 0.06, '#d9d9d2', deco);
          b.box(x, y - 0.034, D / 2 - 0.03, w - 0.05, 0.014, 0.014, '#e9e9e2', deco); b.box(x + (i % 2 ? 0.2 : -0.24), y - 0.04, D / 2 - 0.021, 0.16, 0.034, 0.008, '#3f86d6', deco); // blue tape
        }
        let sx = x - w / 2 + 0.04;
        for (const [type, list, share] of shelf) {
          const room = share * (w - 0.08), each = { box: 0.27, six: 0.2, cans: 0.078 }[type], m = Math.max(1, Math.floor(room / each)), cw = Math.min(room / m, each * 1.25);
          for (let k = 0; k < m; k++) {
            const px = sx + (k + 0.5) * cw, beer = list[Math.floor(k * list.length / m)];
            if (type === 'box') for (let v = 0; v < (lvl ? 1 : 1 + (k + i) % 2); v++) crate(b, beer, px, y + v * 0.2, 0.02 + ((k * 5 + r) % 3) * 0.012, cw - 0.012, lvl ? 0.225 + ((k + r) % 2) * 0.025 : 0.2, D - 0.14, { sides: k === m - 1 && k === 0 ? [-1, 1] : k === 0 ? [-1] : k === m - 1 ? [1] : [] });
            else if (type === 'six') { sixpack(b, beer, px, y, 0.13, cw); b.box(px, y, -0.14, cw - 0.015, 0.2, 0.26, beers[beer][1], deco); }
            else { const c = list[(k >> 1) % list.length]; for (const v of [0, 0.182]) vessel(b, 'tall', c, px, y + v, 0.2); vessel(b, 'tall', c, px, y, 0.09, { sides: 1 }); }
          }
          sx += room;
        }
      });
    });
    b.at(cx, cz, turn);
  },

  // A stack of cartons with the front toward +z
  beerstack(b, t) {
    const w = 0.46, d = 0.36, deep = t.deep ?? 1, list = t.items.flatMap(([beer, n]) => Array(n).fill(beer));
    b.collide(0, F, (deep - 1) * d / 2, w, list.length * T, d * deep);
    list.forEach((beer, j) => {
      const dx = t.tidy ? 0 : ((j * 7 + list.length * 3) % 5 - 2) * 0.006, y = F + j * T;
      for (let k = 0; k < deep; k++) {
        const less = k && j >= list.length - 2; if (less) continue;                      // the front row is a bit lower
        if (beer === 'openbox') { b.box(dx, y, 0, w, 0.15, d, '#b0875a', deco); for (let i = 0; i < 3; i++) vessel(b, 'tall', '#5b86b4/#f2f2ee', (i - 1) * 0.12, y + 0.05, 0.06, { full: true }); continue; }
        crate(b, beer, dx, y + 0.003, k * d + (j % 3) * 0.006, w - 0.008, T - 0.005, d - 0.008, { back: Math.abs(b.turn % 1) > 0.01 });
        if (/morelia$|york|sollight|naturebottle|dorado|stripe/.test(beer)) tray(b, dx, y, k * d + (j % 3) * 0.006, w + 0.004, d + 0.004);
      }
    });
  },

  // One opened carton with the cans showing. on: another carton underneath
  opencase(b, t) {
    const y = F + (t.on ? T : 0); b.collide(0, F, 0, 0.46, y - F + 0.42, 0.36);
    if (t.on) crate(b, t.on, 0, F, 0, 0.45, T - 0.004, 0.35, { back: true });
    crate(b, t.beer, 0, y, 0, 0.42, 0.28, 0.32, { back: true });
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) vessel(b, 'tall', t.cans, (i - 1.5) * 0.095, y + 0.2, (k - 1) * 0.09, { full: k === 0 });
  },

  // Cardboard trays of tall cans in plastic, one on top of the other
  cantrays(b, t) {
    const w = 0.42, d = 0.38, h = 0.225;
    b.collide(0, F, 0, w, t.cans.length * h, d);
    t.cans.forEach((c, j) => {
      const y = F + j * h, last = j === t.cans.length - 1, dx = ((j * 5) % 3 - 1) * 0.01;
      if (!last) b.box(dx, y, 0, w - 0.05, h - 0.02, d - 0.05, c.split('/')[0], deco);
      for (let i = 0; i < 4; i++) for (let k = 0; k < (last ? 3 : 1); k++) vessel(b, 'tall', c, dx + (i - 1.5) * 0.1, y + 0.02, 0.145 - k * 0.12, { full: last });
      for (const s of [-1, 1]) if (!last) for (let k = 0; k < 3; k++) { const p = b.spot(dx + s * 0.165, 0.1 - k * 0.11), keep = [b.ox, b.oz, b.turn]; b.at(...p, keep[2] + s); vessel(b, 'tall', c, 0, y + 0.02, 0); b.at(...keep); }
      tray(b, dx, y, 0, w, d);
      b.box(dx, y + 0.055, 0, w - 0.005, h - 0.06, d - 0.005, '#eef4f6', { look: 'glass', solid: false });
    });
  },

  // Black wire rack of loose single cans, with a hand-written note on it
  singlesrack(b) {
    const W = 0.95, D = 0.5, H = 1.32, colors = ['#7a2f6a/#1d1e22', '#e8cf2a/#1d1e22', '#1d1e22/#3a7fd0', '#e0672a/#f2f2ee', '#2f56b8/#8fcf5a', '#d94a3a/#f2f2ee', '#c9a24a/#c4252b'];
    b.collide(0, F, 0, W, H + 0.3, D);
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * (W / 2 - 0.02), F, z * (D / 2 - 0.02), 0.04, H, 0.04, '#17181b', deco);
    [0.12, 0.6, 1.08].forEach((h, r) => {
      const y = F + h;
      for (let k = 0; k < 6; k++) b.box(0, y - 0.01, (k - 2.5) * 0.08, W - 0.04, 0.008, 0.008, '#17181b', deco);
      for (const q of [0, 0.07]) { for (const s of [-1, 1]) b.box(0, y + q, s * (D / 2 - 0.01), W, 0.012, 0.012, '#17181b', deco); for (const s of [-1, 1]) b.box(s * (W / 2 - 0.01), y + q, 0, 0.012, 0.012, D, '#17181b', deco); }
      for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) vessel(b, 'tall', colors[(i >> 1) + r * 2 + (k >> 1) & 7] ?? colors[(i + r) % 7], (i - 4) * 0.098, y, (1 - k) * 0.13, k ? { sides: 3 } : { full: true });
    });
    b.box(0.1, F + 1.27, 0, 0.42, 0.08, 0.38, '#a5784a', deco); for (let i = 0; i < 4; i++) for (const k of [-1, 0, 1]) vessel(b, 'tall', '#6a1f3a/#c9ccd0', 0.1 + (i - 1.5) * 0.1, F + 1.29, k * 0.11, { full: true });
    b.picture(-0.28, F + 1.06, D / 2 + 0.008, 0.2, 0.13, (g, w, h) => { g.fillStyle = '#f6f4d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#26282c'; g.textAlign = 'center'; g.font = `700 ${h * 0.3}px "Comic Sans MS", cursive`; g.fillText('USE THIS', w / 2, h * 0.42, w * 0.9); g.fillText('SHELF FIRST!', w / 2, h * 0.8, w * 0.9); }, { px: 90 });
  },
};
