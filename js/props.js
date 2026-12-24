// How each kind of thing in a layout file is built. Add a new kind here, then use it in a layout.
import * as THREE from './three.js';
// The white person in a wheelchair, for the handicap space
const wheelchair = (g, W, H) => {
  const s = Math.min(W, H) / 100; g.save(); g.translate(W / 2 - 50 * s, H / 2 - 50 * s); g.scale(s, s); g.strokeStyle = g.fillStyle = '#f2f3ef'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 7.5;
  g.beginPath(); g.arc(42, 21, 6.5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(43, 33); g.lineTo(45, 56); g.lineTo(64, 56); g.lineTo(73, 77); g.lineTo(80, 74); g.stroke(); g.beginPath(); g.moveTo(44, 43); g.lineTo(60, 43); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.arc(46, 64, 19, -2.05, 0.75, true); g.stroke(); g.restore();
};
export const deco = { solid: false };
export const glow = { solid: false, look: 'glow' };
export const F = 0.14; // height of the store floor

const palette = {
  wine: ['#2a1a22', '#1f2d22', '#5a1622', '#c9c27a', '#23304f', '#8fa56a', '#1d1e22'],
  snacks: ['#d9483b', '#f2b632', '#3f7fc1', '#58a35a', '#e98a3c', '#7b4a9a', '#eef0ee'],
  cans: ['#c8372d', '#2f8f5b', '#e7b93c', '#2f62a8', '#e8e4da', '#d66f2c', '#55b7cf'],
  packs: ['#eef0ee', '#c4252b', '#eef0ee', '#d8b45a', '#2f6e4c', '#eef0ee', '#2c3f77', '#1d1e22'],
  cases: ['#2f62b8', '#eceae2', '#c4252b', '#e2c62e', '#23304f', '#9cc4e2', '#3d8a4c'],
};
// type: [gap between items, item width, item height, item depth]
const sizes = { wine: [0.125, 0.08, 0.2, 0.08], snacks: [0.24, 0.21, 0.24, 0.12], cans: [0.1, 0.075, 0.19, 0.075], packs: [0.068, 0.06, 0.105, 0.05], cases: [0.42, 0.38, 0.26, 0.26] };

// A row of products standing side by side
function goods(b, type, x, y, z, width, seed = 0) {
  const [gap, w, h, d] = sizes[type], colors = palette[type], n = Math.floor(width / gap);
  for (let i = 0; i < n; i++) {
    const c = colors[((type === 'packs' ? i >> 2 : type === 'cans' || type === 'wine' ? i >> 1 : i) * 3 + seed * 5) % colors.length], px = x + (i - (n - 1) / 2) * gap;
    b.box(px, y, z, w, h, d, c, deco);
    if (type === 'wine') b.box(px, y + h, z, 0.03, 0.09, 0.03, c, deco);
  }
}

// ---------- Beer room stock. Made-up colors only, no real brands ----------
// What is behind each cooler door, top shelf first: [type, colors]
const beerDoors = {
  seltzer: [['case', ['#d9433f', '#e98a45', '#d95560']], ['case', ['#7cc3de', '#f2f2ee', '#f2f2ee', '#e9e6a8']], ['case', ['#f2f2ee', '#f2f2ee', '#a9adb0', '#c23b3b']], ['case', ['#f2f2ee', '#eef0ee', '#f2f2ee']], ['case', ['#f2f2ee', '#7fcdb4', '#e2cf4a', '#a8713d']], ['case', ['#26282c', '#3a63b8', '#24357f', '#b9bdc0']]],
  tea: [['case', ['#eceae2', '#7c2430', '#3f8ed0', '#3f8ed0', '#c4252b']], ['case', ['#e8b72c', '#c23b3b', '#c23b3b', '#d9673f', '#e8d72c']], ['bottles', ['#e8d72c', '#e8d72c', '#3a63b8']], ['bottles', ['#cfe0c0', '#d9433f', '#f2d0a0', '#d9433f']], ['bottles', ['#f0d5d8', '#b45a72', '#7a6fc0']], ['case', ['#e8d72c', '#e2cf2a', '#e8d72c']]],
  craft: [['cans', ['#c25a34', '#3a3d44', '#c79a35', '#5a7a3c']], ['case', ['#e08a3c', '#4db1a8', '#3b3f8a', '#3b8f4c']], ['cans', ['#e9b52c', '#e9b52c', '#d8d4c8', '#c9ccd0']], ['cans', ['#e8d72c', '#2f8fb0', '#2c4b8a', '#9cc4e2']], ['cans', ['#7a4a34', '#8a2c2c', '#d9672e']], ['case', ['#7a99a0', '#2f6e4c', '#e9e4d8']]],
  ipa: [['case', ['#2a3f6e', '#6d7f94', '#2a3f6e']], ['case', ['#e2cf4a', '#d9c23a', '#8fae4a', '#c9ccd0']], ['case', ['#7a5a9e', '#e9d9b0', '#eceae2']], ['bottles', ['#5fb3d6', '#3f8ed0', '#5fb3d6']], ['case', ['#cfd84a', '#3b8f4c', '#4d9a6a']], ['case', ['#2f6e8c', '#3b7f4c', '#2a3f8c']]],
  imports: [['cans', ['#c9ccd0', '#3b7f4c', '#eceae2']], ['case', ['#f2f2ee', '#c9ccd0', '#f2f2ee']], ['case', ['#eceae2', '#d9c78a', '#f2f2ee']], ['bottles', ['#3b7f4c', '#3b7f4c', '#c9a24a']], ['case', ['#f2f2ee', '#2f6e4c', '#c9ccd0']], ['case', ['#2f7a3c', '#2f7a3c', '#c4252b']]],
  green: [['cans', ['#2a4f3c', '#9aa0a5', '#2a4f3c']], ['cans', ['#3b8f4c', '#3b8f4c', '#c9ccd0']], ['case', ['#2f7a3c', '#2f7a3c', '#dfe3e0']], ['case', ['#f2f2ee', '#2a4f8c']], ['case', ['#8fb4cf', '#dfe3e6', '#8fb4cf']], ['case', ['#f2f2ee', '#f2f2ee', '#2a4f8c']]],
  gold: [['cans', ['#c9ccd0', '#e2c24a', '#c9ccd0']], ['bottles', ['#c9a24a', '#eceae2']], ['case', ['#e9d23a', '#f2f2ee', '#e9d23a']], ['case', ['#c79a35', '#e9e4d8']], ['case', ['#c9ccd0', '#3f6fae', '#c9ccd0']], ['case', ['#dfe3e6', '#6f9ac0']]],
  lite: [['cans', ['#26282c', '#dfe3e6', '#c9a24a']], ['bottles', ['#5d2a22', '#eceae2', '#5d2a22']], ['case', ['#f2f2ee', '#f2f2ee', '#2a4f8c']], ['case', ['#eceae2', '#2a2c31', '#8a2c2c']], ['case', ['#2a2c31', '#eceae2']], ['case', ['#f2f2ee', '#c9ccd0', '#26282c']]],
  blue: [['cans', ['#2446a0', '#2f56b8']], ['case', ['#2446a0', '#2f56b8', '#2446a0']], ['case', ['#2f56b8', '#2446a0']], ['case', ['#b8242e', '#f2f2ee', '#b8242e']], ['case', ['#2446a0', '#2f56b8']], ['case', ['#c3202b', '#a51b25', '#c3202b']]],
  ultra: [['bottles', ['#2a4a9a', '#dfe3e6', '#c4252b']], ['case', ['#f2f2ee', '#2a4a9a', '#f2f2ee']], ['case', ['#f2f2ee', '#f2f2ee', '#dfe3e6']], ['bottles', ['#2446a0', '#6bb53c']], ['case', ['#2a3f9e', '#dfe3e6']], ['case', ['#f2f2ee', '#f2f2ee', '#2a4a9a']]],
};
export const darkWine = ['#1f2a22', '#3a1520', '#1b1c22', '#24303f', '#2a1a18'], whiteWine = ['#c9c56a', '#a9b458', '#3a1520', '#d8c98a', '#7f9a4a', '#2b4a7a'];
// The three shelving bays along the front wall, top shelf first
export const rackBays = {
  wine: [[['wine', whiteWine, 1]], [['wine', darkWine, 1]], [['wine', [...darkWine, '#7f9a4a'], 1]], [['case', ['#e9e4d8'], 0.15], ['wine', darkWine, 0.85]], [['case', ['#e0672a', '#eceae2', '#e0672a'], 0.42], ['wine', ['#9fb46a', '#a53a3a', '#7a2f4a'], 0.58]]],
  mixed: [[['case', ['#2f8a3c', '#24407f', '#1d1e22', '#6fae7a', '#d9606a'], 1]], [['case', ['#eceeee', '#dfe3e6', '#eceeee'], 0.62], ['case', ['#ecd62e'], 0.38]], [['case', ['#dfe6ea'], 0.4], ['bottles', ['#2446a0', '#e8d72c'], 0.6]], [['wine', ['#1f2a22', '#1b1c22', '#3a5a34'], 0.55], ['case', ['#7a2f5a', '#5d2a4c'], 0.45]], [['wine', darkWine, 0.42], ['case', ['#5d4bb0', '#7a62c4', '#a9cf3a'], 0.58]]],
  beer: [[['case', ['#c23b4a', '#eceeee', '#dfe3e6', '#3f9fd0'], 1]], [['case', ['#a5784a', '#26282c', '#f2f2ee', '#26282c', '#3f7fc0'], 1]], [['case', ['#e2cf2a', '#d9606a', '#eceeee', '#7a3a2a', '#e0672a'], 1]], [['bottles', ['#2f8a4c', '#d8dde0'], 0.4], ['case', ['#7cb0d6', '#eceeee', '#8a3a4a'], 0.6]], [['case', ['#e9b52c', '#e9b52c'], 0.35], ['cans', ['#c23b3b', '#e9d9b0'], 0.65]]],
};

// One shelf of stock, front edge toward +z. deep adds a second row behind for open shelves
export function stockRow(b, type, colors, x, y, z, width, deep = false, seed = 0) {
  const each = { case: 0.2, bottles: 0.19, cans: 0.078, wine: 0.098 }[type], n = Math.max(1, Math.floor(width / each)), w = width / n;
  for (let i = 0; i < n; i++) {
    const c = colors[(type === 'cans' ? i >> 1 : i + seed) % colors.length], px = x + (i - (n - 1) / 2) * w;
    if (type === 'case') {
      const h = 0.215 + ((i * 5 + seed) % 3) * 0.018, d = deep ? 0.34 : 0.25, zz = deep ? z - 0.06 : z, pale = parseInt(c.slice(1, 3), 16) > 200 && parseInt(c.slice(5, 7), 16) > 200;
      b.box(px, y, zz, w - 0.01, h, d, c, deco);
      b.box(px, y + h * 0.35, zz + d / 2, w * 0.62, h * 0.34, 0.006, pale ? ['#2a4a9a', '#1d1e22', '#c4303a'][(i + colors.length) % 3] : '#f5f3ea', deco);
      b.box(px, y + 0.012, zz + d / 2, w * 0.7, 0.02, 0.006, pale ? '#9aa0a5' : '#2a2c31', deco);
    } else if (type === 'bottles') {
      b.box(px, y, z, w - 0.012, 0.125, 0.17, c, deco); b.box(px, y + 0.035, z + 0.085, w * 0.5, 0.05, 0.005, '#f5f3ea', deco);
      for (const s of [-1, 0, 1]) { b.box(px + s * w * 0.28, y + 0.125, z + 0.04, 0.034, 0.06, 0.034, '#4a2c18', deco); b.box(px + s * w * 0.28, y + 0.185, z + 0.04, 0.02, 0.04, 0.02, c, deco); }
    } else if (type === 'cans') {
      b.box(px, y, z + 0.05, w - 0.012, 0.15, 0.06, c, deco); b.box(px, y + 0.15, z + 0.05, w - 0.022, 0.008, 0.05, '#c9ccd0', deco);
    } else for (const row of deep ? [0, 1] : [0]) {
      const col = colors[(i * 3 + seed + row * 2 >> 1) % colors.length], h = 0.19 + ((i + seed) % 3) * 0.012, pz = z + 0.08 - row * 0.15;
      b.box(px, y, pz, 0.072, h, 0.072, col, deco); b.box(px, y + h, pz, 0.028, 0.095, 0.028, (i + seed) % 4 ? col : '#8a2c34', deco);
      if (!row) b.box(px, y + 0.05, pz + 0.037, 0.056, 0.085, 0.004, i % 5 ? '#f3eee0' : '#2b2320', deco);
    }
  }
}

// One beer carton with a label. Trays are the cardboard strip along the bottom
function carton(b, x, y, z, w, h, d, color, label, { band, sides = 2, front = true, tray = false } = {}) {
  b.box(x, y, z, w, h, d, color, deco);
  if (band) b.box(x, y + h * 0.02, z, w + 0.003, h * 0.34, d + 0.003, band, deco);
  if (front) { b.box(x - w * 0.12, y + h * 0.42, z + d / 2, w * 0.56, h * 0.34, 0.005, label, deco); b.box(x + w * 0.34, y + h * 0.2, z + d / 2, w * 0.2, h * 0.56, 0.005, band ? color : label, deco); }
  for (const s of [-1, 1]) if (sides === 2 || sides === s) b.box(x + s * w / 2, y + h * 0.4, z, 0.005, h * 0.36, d * 0.6, label, deco);
  if (tray) b.box(x, y - 0.002, z, w + 0.008, h * 0.17, d + 0.008, '#a5784a', deco);
}

function checkers(g, x, y, w, h, nx, ny) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    g.fillStyle = (i + j) % 2 ? '#f1f2ef' : '#1d1e22';
    g.fillRect(x + i * w / nx, y + j * h / ny, w / nx + 0.5, h / ny + 0.5);
  }
}

// A very long stripe, cut into short pieces. One huge thin shape can flicker through walls
export function stripe(b, y, z, w, h, d, color) {
  const n = Math.ceil(w / 13);
  for (let i = 0; i < n; i++) b.box((i + 0.5) * w / n - w / 2, y, z, w / n, h, d, color, deco);
}

export const props = {
  // ---------- Ground ----------
  ground(b, t) { b.box(0, t.top - 0.3, 0, t.w, 0.3, t.d, t.color, { solid: t.top > 0, look: t.color === 'grass' ? 'earth' : 'solid' }); },
  flat(b, t) { b.flat(t.points, t.top, t.color, { look: 'earth' }); },
  edge(b, t) {
    for (let i = 1; i < t.points.length; i++) {
      const L = b.along(t.points[i - 1], t.points[i]);
      b.box(0, -0.05, 0, L + 0.1, 0.17, 0.2, t.color);
    }
  },
  highway(b, t) {
    b.box(0, -0.33, 0, t.w, 0.3, t.d, 'road', { solid: false, look: 'earth' });
    for (const z of [-t.d / 2 + 2, t.d / 2 - 1]) stripe(b, -0.03, z, t.w, 0.012, 0.16, 'white');
    for (const k of [0.33, 0.62]) for (let x = -t.w / 2; x < t.w / 2; x += 9) b.box(x, -0.03, -t.d / 2 + 1 + t.d * k, 3, 0.012, 0.16, 'white', deco);
  },
  // A country road through a list of points, with a yellow middle and white edges
  road(b, t) {
    const line = new THREE.CatmullRomCurve3(t.points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); line.arcLengthDivisions = 600;
    const n = Math.ceil(line.getLength() / 5), at = Array.from({ length: n + 1 }, (_, i) => { const p = line.getPointAt(i / n), d = line.getTangentAt(i / n); return [p.x, p.z, -d.z, d.x]; });
    const strip = (a, c, y, color) => { for (let i = 0; i < n; i++) { const p = at[i], q = at[i + 1], on = ([x, z, nx, nz], k) => [x + nx * k, z + nz * k]; b.flat([on(p, a), on(p, c), on(q, c), on(q, a)], y, color, { look: color === 'road' ? 'earth' : 'solid' }); } };
    const h = t.w / 2; strip(-h, h, -0.02, 'road');
    for (const s of [-1, 1]) { strip(s * 0.12 - 0.05, s * 0.12 + 0.05, -0.004, 'yellow'); strip(s * (h - 0.3) - 0.06, s * (h - 0.3) + 0.06, -0.004, 'white'); }
  },
  roadsign(b, t) {
    b.tube(0, -0.06, 0, 0.04, t.style === 'name' ? 2.7 : 2.3, 'steel', { sides: 6 });
    if (t.style === 'stop') { b.tube(0, 2.2, 0.055, 0.42, 0.03, 'white', { solid: false, axis: 'z', sides: 8 }); b.tube(0, 2.2, 0.07, 0.38, 0.03, 'red', { solid: false, axis: 'z', sides: 8 }); b.sign(0, 2.2, 0.09, 0.56, 0.2, 'STOP', { bg: 'red' }); }
    if (t.style === 'limit') { b.box(0, 1.5, 0.05, 0.66, 0.86, 0.02, 'black', deco); b.sign(0, 1.93, 0.065, 0.62, 0.82, ['SPEED', 'LIMIT', t.text], { bg: 'white', fg: 'black' }); }
    if (t.style === 'name') for (const s of [0, 2]) b.sign(0, 2.5, s ? -0.05 : 0.05, 1.3, 0.26, t.text, { bg: '#2c6b45', turn: s });
  },
  billboard(b, t) {
    for (const x of [-2.2, 2.2]) b.box(x, -0.06, 0, 0.24, 3, 0.24, 'wood');
    b.box(0, 2.6, 0, 7, 3, 0.2, 'wood', deco); b.sign(0, 4.55, 0.115, 6.7, 1.6, t.text[0], { bg: 'red' }); b.sign(0, 3.2, 0.115, 6.7, 0.95, t.text[1], { bg: '#f0e3c2', fg: 'black' });
  },
  fence(b, t) {
    const L = b.along(t.from, t.to), n = Math.round(L / 3);
    for (let i = 0; i <= n; i++) b.box((i / n - 0.5) * L, -0.06, 0, 0.13, 1.1, 0.13, 'wood', deco);
    for (let i = 0; i < n; i++) for (const y of [0.35, 0.8]) b.box(((i + 0.5) / n - 0.5) * L, y, 0, L / n, 0.13, 0.05, 'wood', deco);
    b.collide(0, 0, 0, L, 0.95, 0.13);
  },
  haybale(b, t) { b.tube(0, -0.04, 0, 0.78, 1.3, '#c9a94f', { solid: false, axis: 'x', sides: 14 }); for (const s of [-1, 1]) b.tube(s * 0.655, 0.32, 0, 0.42, 0.01, '#b08f3c', { solid: false, axis: 'x', sides: 12 }); for (let i = 0; !b.loose && i < 14; i++) { const a = i * 2.4 + t.x, r = 0.8 + (i * 7 % 5) * 0.11; b.add(b.place(new THREE.BoxGeometry(0.34, 0.015, 0.025).rotateY(a * 1.9), Math.cos(a) * r, -0.015, Math.sin(a) * r), i % 2 ? '#d2b260' : '#a5873b', 'solid'); }
    for (let i = 0; !b.loose && i < 34; i++) { const s = i % 2 ? 1 : -1, k = (i * 7 % 17) / 16 - 0.5, h = 0.16 + (i * 5 % 7) * 0.03, end = i % 4 > 1; b.add(b.place(new THREE.ConeGeometry(0.02, h, 3).rotateZ(((i * 3 % 5) - 2) * 0.13), end ? s * 0.7 : k * 1.3, h / 2 - 0.03, end ? k * 0.9 : s * (0.42 + (i % 3) * 0.06)), ['#8f9440', '#b0a84e', '#7b8638'][i % 3], 'solid'); }   // grass that grows up against it
    b.collide(0, 0, 0, 1.3, 1.45, 1.3); },
  // Bare ground, with rows of small plants if it has rows
  field(b, t) {
    b.box(0, -0.1, 0, t.w, 0.075, t.d, t.color, { solid: false, look: 'earth' });
    for (let i = 0; i < (t.rows ?? 0); i++) for (let x = -t.w / 2 + 1.5; x < t.w / 2 - 1; x += 6) b.box(x + 2.5, -0.03, (i + 0.5 - t.rows / 2) * t.d / t.rows, 4.9, 0.34, 0.6, i % 2 ? '#6f9a3f' : '#648d39', { solid: false, look: 'earth' });
  },
  guardrail(b, t) {
    const L = b.along(t.from, t.to);
    b.box(0, 0.42, 0, L, 0.32, 0.08, 'metal'); b.box(0, 0.55, 0.05, L, 0.06, 0.04, 'steel', deco);
    for (let x = -L / 2 + 0.5; x < L / 2; x += 2) b.box(x, -0.05, -0.1, 0.14, 0.75, 0.14, 'steel', deco);
  },
  redwall(b, t) { b.box(0, 0, 0, b.along(t.from, t.to), 0.55, 0.32, '#c0394a'); },
  // Painted lines on the ground, each from [x, z] to [x, z]
  paintlines(b, t) {
    for (const [[x0, z0], [x1, z1]] of t.lines) { const l = Math.hypot(x1 - x0, z1 - z0), k = (t.wide ?? 0.12) / 2 / l, nx = -(z1 - z0) * k, nz = (x1 - x0) * k; b.flat([[x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x0 - nx, z0 - nz]], 0.022, t.color, { look: 'earth' }); }
  },
  wheelchair(b, t) { b.picture(0, 0.024, 0, t.w, t.h, (g, W, H) => { g.fillStyle = '#2458a8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f2f3ef'; g.lineWidth = W * 0.045; g.strokeRect(W * 0.05, W * 0.05, W * 0.9, H - W * 0.1); wheelchair(g, W, H); }, { flat: true, px: 256 }); },
  tankcover(b, t) { b.tube(0, 0, 0, t.r + 0.05, 0.02, 'steel', { solid: false, sides: 16 }); b.tube(0, 0, 0, t.r, 0.028, t.color ?? '#2a2b2e', { solid: false, sides: 16 }); },
  stripes(b, t) { for (let i = 0; i <= t.lines; i++) b.box((i / t.lines - 0.5) * t.w, -0.005, 0, 0.1, 0.02, t.d, 'white', deco); },
  sidewalk(b, t) {
    b.box(0, 0, 0, t.w, F - 0.005, t.d, 'concrete');
    if (!t.side) b.box(0, 0, t.d / 2 + 0.06, t.w + 0.24, F, 0.12, 'red', deco);
    b.box(t.w / 2 + 0.06, 0, 0, 0.12, F, t.d, 'red', deco);
  },

  // ---------- Building ----------
  wall(b, t) {
    const L = b.along(t.from, t.to), h = t.h ?? 3.35, T = t.thick ?? 0.18, color = t.color ?? 'white';
    let x = 0;
    const solid = (a, c, y, top) => { if (c - a > 0.01 && top - y > 0.01) b.box((a + c) / 2 - L / 2, y, 0, c - a, top - y, T, color); };
    for (const g of t.gaps ?? []) {
      solid(x, g.a, 0, h); solid(g.a, g.b, g.top, h); solid(g.a, g.b, 0, g.sill ?? 0);
      const m = (g.a + g.b) / 2 - L / 2, w = g.b - g.a;
      if (g.glass) {
        b.box(m, g.sill, 0, w, g.top - g.sill, 0.03, '#bfe3e6', { look: 'glass' });
        for (const s of [-1, 1]) b.box(m + s * (w / 2 - 0.03), g.sill, 0, 0.07, g.top - g.sill, T + 0.05, 'black', deco);
        for (const y of [g.sill, g.top - 0.06]) b.box(m, y, 0, w, 0.06, T + 0.05, 'black', deco);
        if (g.split) b.box(m, g.sill, 0, 0.07, g.top - g.sill, T + 0.02, 'white', deco);
      }
      if (g.door) b.door(m, 0, w, g.top, g.door);
      x = g.b;
    }
    solid(x, L, 0, h);
    if (t.siding) {
      for (let s = 0.3; s < L; s += 0.4) if (!(t.gaps ?? []).some(g => s > g.a - 0.05 && s < g.b + 0.05)) b.box(s - L / 2, 0.2, T / 2, 0.035, h - 0.2, 0.012, 'siding', deco);
      if (!(t.gaps ?? []).some(g => g.door)) b.box(0, 0.16, T / 2, L, 0.05, 0.02, 'black', deco);
    }
  },
  beam(b, t) { b.box(0, t.y, 0, b.along(t.from, t.to), t.top - t.y, 0.3, 'inside'); },
  corner(b) { b.tube(0, 0, 0, 0.13, 3.35, 'white', { sides: 8 }); },
  // Black gutter with a string of lights. z is the edge of the roof
  eave(b, t) {
    const x = (t.x0 + t.x1) / 2, w = t.x1 - t.x0;
    b.box(x, t.y - 0.32, 0, w, 0.46, 0.12, 'black', deco);
    for (let i = 0; i < w / 0.35; i++) b.box(t.x0 + i * 0.35, t.y + 0.02 - (i * 7 % 5) * 0.05, 0.09, 0.03, 0.05, 0.03, '#fff6d8', glow);
  },
  porch(b, t) {
    b.flat(t.points, t.y, 'white', { down: true, look: 'glow' });
    for (const [x, z] of t.lights) { b.box(x, t.y - 0.03, z, 0.34, 0.03, 0.34, 'pale', deco); b.box(x, t.y - 0.04, z, 0.26, 0.03, 0.26, '#fff3cf', glow); }
  },
  paint(b, t) {
    b.picture(0, 0.02, 0, t.w, t.h, (g, W, H) => {
      g.fillStyle = '#d9c678'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `800 ${H * 0.95}px Overpass, Arial, sans-serif`; g.fillText(t.text, W / 2, H * 0.56, W);
    }, { flat: true, clear: true });
  },
  roof(b, t) {
    const x = (t.x0 + t.x1) / 2, w = t.x1 - t.x0, mid = (t.front + t.back) / 2, over = 0.5, half = t.front - mid;
    const drop = t.rise * over / half, y = t.wallTop, wide = w + 0.7;
    b.slope(x, wide, y - drop + 0.08, t.front + over, y + t.rise + 0.08, mid, 0.14, t.color);
    b.slope(x, wide, y - drop + 0.08, t.back - over, y + t.rise + 0.08, mid, 0.14, t.color);
    for (let i = 0; i <= w / 0.8; i++) for (const e of [t.front + over, t.back - over])
      b.slope(t.x0 + i * 0.8, 0.05, y - drop + 0.17, e, y + t.rise + 0.17, mid, 0.05, '#39404d');
    b.triangle(t.x1 + 0.08, y, t.front, t.back, t.rise, 1, t.wall); b.triangle(t.x0 - 0.08, y, t.front, t.back, t.rise, -1, t.wall);
    for (const s of [1, -1]) b.box(s > 0 ? t.x1 + 0.1 : t.x0 - 0.1, y + t.rise * 0.45, mid, 0.05, 0.5, 0.35, 'siding', deco);
    b.collide(x, y, mid, w, t.rise * 0.8, t.front - t.back);
  },
  cupola(b, t) {
    b.box(0, t.y, 0, 0.8, 0.8, 0.8, 'white', deco); b.box(0, t.y + 0.35, 0, 0.55, 0.3, 0.84, 'siding', deco);
    b.tube(0, t.y + 0.8, 0, 0.75, 0.45, 'roof', { solid: false, sides: 4, top: 0.02 });
  },
  woodfloor(b, t) {
    const shades = ['#a5764b', '#94663f', '#b08355', '#8b5e3a', '#9d7048'];
    // The floor follows the slanted walls of the front door alcove
    const k = t.alcove, lean = z => Math.max(0, Math.min(1, -z / k.depth)) * k.slant;
    const strip = (z, d, left, right, row) => {
      const mid = z + d / 2;
      for (let x = t.x0 - (row * 0.83) % 2.4, i = 0; x < t.x1; x += 2.4, i++) {
        const cut = zz => [Math.max(x, left(zz)), Math.min(x + 2.4, right(zz))];
        const [a, c] = cut(z), [a2, c2] = cut(z + d), [am, cm] = cut(mid);
        if (cm > am) b.flat([[Math.min(a, c), z], [c, z], [c2, z + d], [Math.min(a2, c2), z + d]], F + 0.006, shades[(row * 2 + i * 3) % 5]);
      }
    };
    let row = 0;
    for (let z = t.z0; z < t.z1 - 0.01; row++) {
      let end = Math.min(z + 0.22, t.z1);
      if (z < -k.depth - 0.001 && end > -k.depth) end = -k.depth;
      if (z >= -k.depth - 0.001) {
        strip(z, end - z, () => t.x0, zz => k.left + lean(zz), row);
        strip(z, end - z, zz => k.right - lean(zz), () => t.x1, row);
      } else strip(z, end - z, () => t.x0, () => t.x1, row);
      z = end;
    }
  },
  ceiling(b, t) {
    const w = t.x1 - t.x0, d = t.z1 - t.z0, x = (t.x0 + t.x1) / 2, z = (t.z0 + t.z1) / 2;
    b.box(x, t.y, z, w, 0.05, d, t.plain ? '#d2cec6' : 'ceiling', glow);
    b.collide(x, t.y, z, w, 0.15, d);
    if (t.plain) { // smooth ceiling with long lights across the room, and an attic hatch
      for (const [lx, lz] of t.lights) { b.box(lx, t.y - 0.03, lz, 0.6, 0.03, 1.85, '#eceae4', glow); b.box(lx, t.y - 0.04, lz, 0.46, 0.03, 1.7, '#ffffff', glow); }
      const [hx, hz] = t.hatch;
      b.box(hx, t.y - 0.012, hz, 1.05, 0.012, 1.05, '#a9a59d', glow); b.box(hx, t.y - 0.018, hz, 0.96, 0.012, 0.96, '#c4c0b8', glow);
      return;
    }
    for (let i = t.x0 + 1.2; i < t.x1; i += 1.2) b.box(i, t.y - 0.008, z, 0.03, 0.01, d, '#c2beb5', glow);
    for (let i = t.z0 + 0.6; i < t.z1; i += 1.2) b.box(x, t.y - 0.008, i, w, 0.01, 0.03, '#c2beb5', glow);
    for (const [vx, vz] of t.vents ?? []) { b.box(vx, t.y - 0.012, vz, 1.14, 0.012, 1.14, '#6f6a63', glow); b.blob(vx, t.y - 0.014, vz, 0.2, 0.012, 0.2, '#8d8880', glow); }
    for (const [sx, sz, r] of t.stains ?? []) { b.blob(sx, t.y, sz, r, 0.004, r * 0.7, '#cbbb9f', glow); b.blob(sx, t.y, sz, r * 0.85, 0.006, r * 0.56, '#d6ccb9', glow); }
    for (const [lx, lz] of t.lights)
      b.box(lx, t.y - 0.03, lz, 1.2, 0.03, 0.55, '#ffffff', glow);
  },

  // Inside of a small back room: painted walls, floor and ceiling, without covering the doorway
  room(b, t) {
    const w = t.x1 - t.x0, d = t.z1 - t.z0, x = (t.x0 + t.x1) / 2, z = (t.z0 + t.z1) / 2, h = t.y - F;
    b.box(x, F, z, w, 0.012, d, t.floor, deco); b.box(x, t.y, z, w, 0.04, d, t.ceiling, glow);
    b.box(x, F, t.z0 + 0.015, w, h, 0.03, t.wall, deco);
    for (const [e, k] of [[t.x0, 1], [t.x1, -1]]) { b.box(e + k * 0.015, F, z, 0.03, h, d, t.wall, deco); b.collide(e - k * 0.06, 0, z, 0.14, 3.2, d); }
    for (const [lx, lz] of t.lights) b.box(lx, t.y - 0.05, lz, 1.2, 0.05, 0.3, '#ffffff', glow);
  },

  // ---------- Register ----------
  // Seen from the customer side, left (the wall) to right (the open end), so -x is the wall.
  // Front: a plain panel by the freezer, then two bays of candy. Back: five cubbies for the cashier.
  counter(b, t) {
    const L = t.length, H = t.height, half = L / 2, D = 0.86, plain = 0.75, bays = (L - plain - 0.09) / 2;
    const wood = (x, y, z, w, h, d) => b.box(x, y, z, w, h, d, 'counter', deco), white = '#eeede8';
    b.collide(0, F, 0, L, H, D);
    b.box(0, F, 0, L - 0.06, 0.09, D - 0.14, 'black', deco);                                     // toe kick
    wood(0, F + 0.09, 0.06, L, H - 0.13, 0.03);                                                   // spine
    b.box(0, F + H - 0.05, 0, L + 0.06, 0.05, D + 0.08, '#f4f4f1', deco);                         // white top
    b.box(0, F + H - 0.053, 0, L + 0.064, 0.02, D + 0.084, '#b9b7b0', deco);
    wood(-half + plain / 2, F + 0.09, 0.25, plain, H - 0.14, D / 2 - 0.09);
    for (const x of [-half + plain, -half + plain + bays + 0.03]) wood(x, F + 0.09, 0.24, 0.03, H - 0.14, D / 2 - 0.05);
    wood(half - 0.015, F, 0, 0.03, H - 0.05, D);                                                  // open end

    // Candy, by shelf from the top down: donuts and gum, pastries and chocolate, bars, sour candy
    const rows = [
      [['#2456b0', '#f0f0ec', '#2456b0', '#3f8ed0'], ['#2f8a4c', '#5d3d9a', '#2c5fb8', '#e0c92f', '#c23a4a', '#3f9b58']],
      [['#2456b0', '#e9d9b0', '#2456b0', '#b02a30', '#2a3f8c'], ['#b8242a', '#b8242a', '#4a2a20', '#4a2a20', '#c08a2c', '#e8cf2c']],
      [['#e0702a', '#7cc0dc', '#e8e2cf', '#7cc0dc', '#e0702a'], ['#e9e2d6', '#3a2a5c', '#6d7486', '#ec7d22', '#ec7d22', '#e8a52c']],
      [['#e3d22c', '#c22f6a', '#4d9ad0', '#8ec33f', '#c4252b'], ['#8a1f26', '#e8c22c', '#e8c22c', '#6b3a22', '#c4252b', '#c4252b']],
    ];
    const gap = (H - 0.16) / 4;
    rows.forEach((row, r) => row.forEach((colors, side) => {
      const x0 = -half + plain + 0.02 + side * (bays + 0.03), y = F + 0.1 + (3 - r) * gap, n = 9, w = (bays - 0.04) / n;
      b.box(x0 + bays / 2 - 0.01, y - 0.012, 0.245, bays, 0.018, 0.34, '#94532f', deco);
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * w, c = colors[i % colors.length];
        b.box(x, y + 0.006, 0.27, w - 0.012, 0.07, 0.25, c, deco);                                // open box
        b.box(x, y + 0.075, 0.23, w - 0.035, 0.03 + (i * 3 % 4) * 0.008, 0.17, colors[(i + 1) % colors.length], deco); // candy inside
        b.box(x, y + 0.02, 0.397, w * 0.55, 0.03, 0.004, '#f3efe2', deco);                        // label
      }
    }));

    // ---- Cashier side. Bays from the open end to the wall: cabinet, cash drawer, bags, microwave, small shelves ----
    const edge = [0, 0.195, 0.415, 0.665, 0.875, 1].map(p => half - p * L), zb = -0.19, zd = 0.44, front = -D / 2;
    const mid = i => (edge[i] + edge[i + 1]) / 2, wide = i => edge[i] - edge[i + 1] - 0.05;
    b.box(0, F + 0.09, 0.035, L - 0.06, H - 0.15, 0.02, '#d9d7cf', deco);                          // white backing
    b.box(0, F + 0.09, zb, L - 0.04, 0.03, zd, white, deco);                                      // bottom shelf
    for (let i = 1; i < 6; i++) { const x = edge[i] + (i === 5 ? 0.015 : 0); b.box(x, F + 0.09, zb, 0.045, H - 0.14, zd, white, deco); wood(x, F + 0.09, front + 0.005, 0.05, H - 0.14, 0.02); }
    const shelf = (i, y) => { b.box(mid(i), F + y, zb, wide(i), 0.025, zd - 0.02, white, deco); wood(mid(i), F + y - 0.003, front + 0.012, wide(i), 0.031, 0.012); };
    // 1. Cabinet door with an open cubby above it
    wood(mid(0), F + 0.04, front + 0.01, wide(0) + 0.04, 0.68, 0.035); shelf(0, 0.72);
    b.box(edge[0] - 0.13, F + 0.5, front - 0.025, 0.02, 0.13, 0.03, 'metal', deco);
    b.box(mid(0) + 0.22, F + 0.75, -0.24, 0.2, 0.08, 0.2, '#2f86c9', deco); b.tube(mid(0) + 0.02, F + 0.75, -0.26, 0.05, 0.11, '#dfe8ee', { solid: false });
    for (let i = 0; i < 3; i++) b.box(mid(0) - 0.2, F + 0.75 + i * 0.022, -0.22, 0.24 - i * 0.05, 0.02, 0.2 - i * 0.03, i % 2 ? '#2f7a4c' : '#d9672e', deco);
    // 2. Cash drawer, the pump control box, plastic drawers and a lock box
    const c = mid(1);
    b.box(c + 0.1, F + 0.7, -0.2, 0.62, 0.17, 0.42, '#17181b', deco); b.box(c + 0.1, F + 0.72, -0.415, 0.58, 0.11, 0.01, '#26282c', deco); b.tube(c + 0.02, F + 0.775, -0.425, 0.014, 0.01, 'metal', { solid: false, axis: 'z' });
    b.box(c + 0.1, F + 0.54, -0.23, 0.62, 0.14, 0.42, '#1d1f23', deco); b.box(c + 0.1, F + 0.675, -0.235, 0.63, 0.015, 0.43, 'metal', deco);
    b.box(c + 0.35, F + 0.62, -0.442, 0.03, 0.03, 0.006, '#3a7dff', glow); b.box(c - 0.1, F + 0.56, -0.442, 0.14, 0.022, 0.006, '#8be03a', glow);
    for (let i = 0; i < 5; i++) b.box(c + 0.24 - i * 0.05, F + 0.61, -0.442, 0.02, 0.012, 0.006, i === 3 ? '#ffb43a' : '#6a6f77', glow);
    shelf(1, 0.5); b.box(c - 0.33, F + 0.53, -0.2, 0.17, 0.3, 0.3, '#111216', deco); b.box(c - 0.33, F + 0.66, -0.352, 0.02, 0.02, 0.005, '#54e36a', glow);
    for (const [x, n, w] of [[c + 0.24, 3, 0.36], [c - 0.21, 2, 0.4]]) for (let i = 0; i < n; i++) { b.box(x, F + 0.125 + i * 0.12, -0.2, w, 0.11, 0.36, '#dde2e4', deco); b.box(x + 0.06, F + 0.16 + i * 0.12, -0.384, 0.15, 0.045, 0.004, '#c9a878', deco); }
    b.box(c - 0.21, F + 0.37, -0.22, 0.32, 0.11, 0.26, '#141519', deco); b.box(c + 0.025, F + 0.12, -0.22, 0.04, 0.3, 0.3, 'red', deco);
    // 3. Paper and plastic bags
    const g = mid(2); shelf(2, 0.74); shelf(2, 0.47);
    for (let i = 0; i < 4; i++) b.box(g + 0.36 - i * 0.24, F + 0.765, -0.23, 0.21, 0.05 - i * 0.008, 0.3, i % 2 ? '#a5784a' : 'card', deco);
    for (let i = 0; i < 6; i++) b.box(g + 0.3, F + 0.495 + i * 0.028, -0.2, 0.36, 0.024, 0.34, i % 2 ? '#a5784a' : '#96683d', deco);
    b.box(g - 0.17, F + 0.495, -0.24, 0.52, 0.16, 0.32, 'card', deco); b.box(g - 0.17, F + 0.53, -0.403, 0.34, 0.07, 0.004, '#6d4a2a', deco);
    b.blob(g - 0.12, F + 0.67, -0.26, 0.22, 0.05, 0.15, '#fbfbfa'); b.box(g + 0.12, F + 0.56, -0.415, 0.14, 0.13, 0.02, '#fbfbfa', deco);
    b.box(g + 0.29, F + 0.12, -0.22, 0.36, 0.33, 0.36, '#ad8152', deco); b.box(g + 0.29, F + 0.3, -0.403, 0.36, 0.012, 0.004, '#8a6238', deco);
    for (let i = 0; i < 4; i++) b.box(g - 0.06 - i * 0.12, F + 0.12, -0.2, 0.09, 0.28 - i * 0.04, 0.36, i % 2 ? '#a5784a' : '#b98d5c', deco);
    // 4. Microwave, baskets and a bin
    const m = mid(3); shelf(3, 0.47);
    b.box(m, F + 0.495, -0.2, 0.72, 0.34, 0.4, '#43464a', deco); b.box(m + 0.1, F + 0.54, -0.403, 0.44, 0.24, 0.006, '#17181b', deco); b.box(m - 0.27, F + 0.52, -0.403, 0.13, 0.29, 0.006, '#c4303a', deco);
    b.box(m + 0.18, F + 0.12, -0.22, 0.4, 0.17, 0.34, '#f4f4f2', deco); b.box(m + 0.18, F + 0.29, -0.22, 0.42, 0.13, 0.3, '#ffffff', deco); b.box(m + 0.18, F + 0.17, -0.393, 0.14, 0.08, 0.004, '#c9a878', deco);
    for (let i = 0; i < 6; i++) b.box(m + 0.02 + i * 0.064, F + 0.32, -0.373, 0.03, 0.06, 0.005, '#c9ccca', deco);
    b.box(m - 0.21, F + 0.12, -0.22, 0.3, 0.13, 0.34, '#ecebe6', deco); b.box(m - 0.21, F + 0.25, -0.22, 0.3, 0.13, 0.3, 'card', deco); b.tube(m - 0.25, F + 0.36, -0.25, 0.035, 0.07, '#2b4fa8', { solid: false });
    // 5. Small shelves by the wall
    const e = mid(4); shelf(4, 0.47);
    for (let i = 0; i < 3; i++) b.box(e + 0.16 - i * 0.045, F + 0.495, -0.2, 0.035, 0.29, 0.26, i === 1 ? '#5b5e66' : '#1d1e22', deco);
    b.box(e - 0.09, F + 0.495, -0.22, 0.2, 0.1, 0.26, 'card', deco); b.tube(e - 0.07, F + 0.55, -0.26, 0.04, 0.1, 'white', { solid: false });
    b.box(e + 0.1, F + 0.12, -0.24, 0.2, 0.24, 0.3, '#3c6b3a', deco); b.box(e - 0.12, F + 0.12, -0.26, 0.22, 0.16, 0.34, 'card', deco);

    b.box(-0.05, F, -0.98, 2.9, 0.02, 0.85, '#2b2e31', deco); b.box(-0.05, F + 0.02, -0.98, 2.76, 0.004, 0.71, '#3a3e42', deco); // floor mat

    // ---- On top, from the wall to the open end ----
    const y = F + H;
    const tiers = (x, z, w, n, step, type, seed, frame) => {
      for (let i = 0; i < n; i++) { b.box(x, y + i * step, z - i * 0.035, w, 0.02, 0.16, frame, deco); goods(b, type, x, y + 0.02 + i * step, z - i * 0.035, w, seed + i); }
      for (const s of [-1, 1]) b.box(x + s * w / 2, y, z - 0.05, 0.012, n * step + 0.08, 0.2, frame, deco);
    };
    b.box(-1.98, y, 0.12, 0.24, 0.22, 0.24, '#2f7fb8', deco); b.box(-1.98, y + 0.15, 0.13, 0.2, 0.14, 0.2, 'black', deco);
    b.tube(-1.98, y, -0.24, 0.045, 0.17, '#d9c93a', { solid: false }); b.tube(-1.98, y + 0.17, -0.24, 0.02, 0.05, '#2f8a5c', { solid: false }); b.box(-1.98, y + 0.22, -0.26, 0.04, 0.05, 0.12, '#2f8a5c', deco); // spray bottle
    tiers(-1.58, 0.05, 0.5, 3, 0.15, 'packs', 1, '#d9d9d6');                                      // cough drops
    b.tube(-1.42, y, 0.3, 0.1, 0.19, '#e8b7b9', { solid: false }); b.tube(-1.42, y + 0.19, 0.3, 0.105, 0.015, '#f2eeee', { solid: false });
    b.tube(-1.55, y, -0.25, 0.06, 0.21, '#eef3f4', { solid: false }); b.tube(-1.55, y + 0.04, -0.25, 0.062, 0.11, '#3c93b8', { solid: false }); // wipes
    b.box(-1.36, y, -0.22, 0.13, 0.14, 0.1, '#2f6e4c', deco); b.box(-1.36, y + 0.03, -0.272, 0.1, 0.07, 0.004, '#efe7d6', deco);
    b.box(-1.1, y, 0.12, 0.2, 0.44, 0.18, 'black', deco);                                        // lighters
    for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) b.box(-1.18 + k * 0.032, y + 0.06 + i * 0.13, 0.22, 0.022, 0.09, 0.02, palette.snacks[(i + k) % 7], deco);
    for (let k = 0; k < 7; k++) b.box(-1.18 + k * 0.027, y + 0.44, 0.1, 0.018, 0.06, 0.05, palette.snacks[(k * 2) % 7], deco);
    b.box(-1.02, y, 0.35, 0.2, 0.09, 0.13, 'red', deco);
    b.box(-0.9, y, 0.05, 0.16, 0.36, 0.16, '#d5e6ea', { look: 'glass', solid: false }); for (let i = 0; i < 3; i++) b.box(-0.9, y + 0.02 + i * 0.11, 0.05, 0.13, 0.05, 0.12, ['#4a3a33', '#7a5a36', '#2c2d32'][i], deco);
    b.tube(-0.72, y, -0.06, 0.075, 0.23, '#cfdfe2', { solid: false }); b.tube(-0.72, y + 0.02, -0.06, 0.077, 0.14, '#5a3322', { solid: false }); b.tube(-0.72, y + 0.23, -0.06, 0.065, 0.03, 'metal', { solid: false });
    // The worn spot where everything gets slid across
    for (const [x, z, w, d, col] of [[-0.24, 0.0, 0.66, 0.66, '#e3dccf'], [-0.25, -0.02, 0.5, 0.54, '#cbb79e'], [-0.24, -0.03, 0.36, 0.4, '#b39a7d']])
      b.flat([[-w / 2, -d / 3], [-w / 5, -d / 2], [w / 3, -d / 2.3], [w / 2, -d / 8], [w / 2.3, d / 3], [w / 8, d / 2], [-w / 3, d / 2.4]].map(([px, pz]) => b.spot(x + px, z + pz)), y + 0.002 + (0.66 - d) * 0.02, col);
    b.box(0.2, y, -0.2, 0.13, 0.02, 0.17, 'black', deco); b.box(0.2, y + 0.02, -0.21, 0.035, 0.15, 0.035, 'black', deco); b.box(0.2, y + 0.16, -0.16, 0.07, 0.06, 0.17, 'black', deco); // scanner
    b.tube(0.52, y, 0.24, 0.07, 0.1, 'black', { solid: false }); b.slope(0.52, 0.14, y + 0.1, 0.34, y + 0.19, 0.15, 0.03, '#3b3e44'); b.slope(0.52, 0.1, y + 0.15, 0.24, y + 0.2, 0.17, 0.02, '#c9d6dc'); // card reader
    // Register: the screen faces the cashier. The button colors follow the real one
    const rx = 0.72, gridColors = ['ggyrrrr', 'yyyyrgg', 'yyyrygg', 'yyyyygg', 'gbbbrdg'], ink = { g: '#4cc556', y: '#e9df3a', r: '#dd4038', b: '#4fb4dc', d: '#2f55d8' };
    b.box(rx, y, -0.2, 0.44, 0.05, 0.26, 'black', deco); b.box(rx, y + 0.05, -0.14, 0.12, 0.12, 0.07, 'black', deco); b.box(rx, y + 0.14, -0.17, 0.62, 0.4, 0.04, 'black', deco);
    b.box(rx, y + 0.16, -0.193, 0.58, 0.35, 0.005, '#333b45', glow);
    gridColors.forEach((row, k) => [...row].forEach((letter, i) => b.box(rx + 0.165 - i * 0.055, y + 0.365 - k * 0.043, -0.198, 0.05, 0.038, 0.004, ink[letter], glow)));
    b.box(rx + 0.12, y + 0.46, -0.198, 0.26, 0.02, 0.004, '#dfe7ea', glow); b.box(rx - 0.17, y + 0.45, -0.198, 0.2, 0.03, 0.004, '#dfe7ea', glow);
    b.box(rx + 0.12, y + 0.05, -0.335, 0.3, 0.12, 0.006, '#eceeec', deco); b.box(rx - 0.14, y + 0.05, -0.335, 0.16, 0.14, 0.006, '#e6e9e4', deco); // price cards
    b.sign(0.5, y + 0.37, -0.14, 0.2, 0.24, ['UNDER 21', 'WE CARD'], { bg: 'yellow', fg: '#b3161c' });
    b.box(1.17, y, -0.2, 0.2, 0.15, 0.24, '#2a2c31', deco); b.box(1.17, y + 0.15, -0.14, 0.17, 0.03, 0.12, '#3b3e44', deco); b.box(1.17, y + 0.04, -0.323, 0.1, 0.1, 0.004, '#efe07a', deco); // receipt printer
    // Cashier's own things at the open end
    b.tube(1.9, y, -0.14, 0.065, 0.29, '#fbfbf9', { solid: false }); b.tube(1.68, y, -0.1, 0.04, 0.12, '#bfe0cf', { solid: false }); b.tube(1.68, y + 0.12, -0.1, 0.015, 0.05, 'white', { solid: false });
    b.box(1.57, y, -0.26, 0.2, 0.05, 0.05, '#1d1e22', deco); b.box(1.4, y, -0.26, 0.09, 0.02, 0.14, '#2a2c31', deco); b.box(1.62, y, -0.36, 0.24, 0.006, 0.1, '#f7f7f4', deco); b.box(1.96, y, -0.33, 0.15, 0.005, 0.12, '#e7ecf2', deco); b.box(1.15, y, -0.4, 0.09, 0.006, 0.07, '#efe07a', deco);
    // Displays facing the customers
    b.box(0.98, y, 0.26, 0.16, 0.5, 0.17, '#4b3b32', deco); b.box(0.98, y + 0.12, 0.347, 0.12, 0.24, 0.004, '#efe7d6', deco);   // cookies
    for (let i = 0; i < 4; i++) for (const z of [0.2, 0.32]) b.blob(1.17, y + 0.07 + i * 0.12, z, 0.06, 0.063, 0.055, ['#3f9fd0', '#8fd12f', '#e4682a', '#e9dfbf'][(i + (z > 0.25 ? 1 : 0)) % 4], { detail: 0 });
    b.box(1.17, y + 0.52, 0.26, 0.17, 0.15, 0.2, 'yellow', deco); for (const x of [1.075, 1.265]) b.box(x, y, 0.18, 0.012, 0.68, 0.012, 'black', deco);
    b.box(1.44, y, 0.15, 0.32, 0.54, 0.02, 'black', deco);                                       // little purple bottles
    for (let i = 0; i < 3; i++) { b.box(1.44, y + i * 0.17, 0.25, 0.32, 0.015, 0.2, 'black', deco); for (let k = 0; k < 5; k++) { const col = ['#8f2f8a', '#4b3aa0', '#d6556a'][i]; b.box(1.316 + k * 0.062, y + 0.015 + i * 0.17, 0.29, 0.048, 0.09, 0.048, col, deco); b.box(1.316 + k * 0.062, y + 0.105 + i * 0.17, 0.29, 0.022, 0.035, 0.022, '#e2c46a', deco); } }
    b.box(1.44, y + 0.12, 0.13, 0.13, 0.2, 0.012, '#ff2f78', deco); b.blob(1.44, y + 0.46, 0.13, 0.17, 0.2, 0.012, '#ff2f78');   // back of the pink bulb sign
    b.box(1.86, y, 0.24, 0.36, 0.22, 0.26, '#e8a321', deco); b.box(1.86, y, 0.1, 0.4, 0.66, 0.02, '#e4602a', deco); b.box(1.93, y + 0.33, 0.114, 0.2, 0.28, 0.004, '#2a2430', deco); // meat sticks
    b.box(1.86, y + 0.36, 0.086, 0.42, 0.42, 0.012, '#a97f52', deco); b.box(1.93, y + 0.58, 0.077, 0.2, 0.14, 0.004, '#f2f2ee', deco); b.box(1.76, y + 0.2, 0.077, 0.2, 0.26, 0.004, '#1d1e22', deco); // its cardboard back, with notes
    for (let i = 0; i < 10; i++) b.box(1.71 + i * 0.033, y + 0.2, 0.18 + (i % 3) * 0.06, 0.02, 0.15 + (i * 5 % 3) * 0.02, 0.02, ['#c4252b', '#e8c22c', '#2f8a4c', '#1d1e22'][i % 4], deco);
    b.sign(1.2, y - 0.03, D / 2 + 0.05, 0.16, 0.1, 'SALE', { bg: '#e4ee3a', fg: 'black' });
  },
  cigarettes(b, t) {
    const L = t.length, w = L / 2 - 0.02;
    b.collide(0, F, 0, L, 2.3, 0.4);
    b.box(0, F, 0, L, 0.42, 0.4, 'steel', deco); b.box(0, F + 0.42, -0.14, L, 1.6, 0.1, '#26282e', deco);
    for (const s of [-1, 1]) {
      const x = s * L / 4;
      for (const k of [-1, 1]) { b.box(x + k * w / 4, F + 0.06, 0.203, w / 2 - 0.03, 0.32, 0.01, '#7b8086', deco); b.box(x + k * w / 2, F + 0.42, -0.02, 0.025, 1.6, 0.2, '#3a3d44', deco); }
      for (let r = 0; r < 9; r++) {
        const y = F + 0.46 + r * 0.168, lean = 0.05 - r * 0.008;
        b.box(x, y - 0.018, lean - 0.04, w, 0.014, 0.17, 'metal', deco);
        if (r === 5) for (const [k, c] of [[-1, s < 0 ? 'red' : '#2f6e4c'], [1, s < 0 ? '#c79a35' : '#e06a2b']]) { b.box(x + k * w / 4, y, lean + 0.02, w / 2 - 0.02, 0.13, 0.02, c, deco); b.box(x + k * w / 4 + 0.16, y + 0.03, lean + 0.032, 0.16, 0.08, 0.004, 'black', deco); }
        else if (s > 0 && r > 5) { goods(b, 'packs', x - w / 4, y, lean, w / 2 - 0.04, r); for (let i = 0; i < 4; i++) { b.box(x + 0.09 + i * 0.14, y, lean, 0.13, 0.11, 0.08, '#e8662a', glow); b.box(x + 0.09 + i * 0.14, y + 0.03, lean + 0.042, 0.08, 0.06, 0.004, '#e6eef4', glow); } }
        else goods(b, 'packs', x, y, lean, w - 0.06, r * 2 + (s > 0 ? 1 : 0));
      }
      b.box(x, F + 2.02, 0.02, w, 0.27, 0.16, 'metal', deco); b.box(x, F + 2.04, 0.105, w - 0.06, 0.22, 0.01, '#33405e', glow);
      b.box(x + (s < 0 ? 0.35 : -0.35), F + 2.05, 0.112, 0.42, 0.2, 0.006, s < 0 ? '#c9752c' : '#51618a', glow);
    }
  },
  // Left part: hanging snacks for customers. Right part, behind the counter: camera screen and clipboards
  slatwall(b, t) {
    const L = t.length, split = L / 2 - 1.05, left = -L / 2, w = split - left, x = (left + split) / 2;
    for (let r = 0; r < 21; r++) b.box(0, F + 0.12 + r * 0.11, 0.01, L, 0.08, 0.03, 'white', deco);
    for (let r = 0; r < 2; r++) goods(b, 'snacks', x, F + 1.0 + r * 0.33, 0.12, w, r);
    // Small bags hanging on hooks
    const n = Math.floor(w / 0.13);
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++)
      b.box(x + (i - (n - 1) / 2) * 0.13, F + 1.72 + r * 0.27, 0.1, 0.1, 0.17, 0.12, [['#23305e', '#23305e', '#c79a35', '#23305e', '#3a4a86'], ['#2f8a4c', '#2f7fb8', '#c4304a', '#c4304a', '#d9c02f']][r][r ? Math.floor(i / 2.3) % 5 : i % 5], deco);
    b.sign(x, F + 2.55, 0.13, 0.8, 0.3, 'POUCHES', { bg: 'black', fg: '#67b8ee' });
    for (let i = 0; i < 3; i++) b.box(split + 0.1 + i * 0.12, F + 2.2, 0.08, 0.1, 0.2, 0.06, '#e6cf2c', deco);
    const s = L / 2 - 0.52;
    b.box(s, F + 1.55, 0.09, 1.0, 0.58, 0.05, 'black', deco);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i + j * 4 !== 3) b.box(s - 0.36 + i * 0.24, F + 1.58 + j * 0.132, 0.118, 0.23, 0.124, 0.005, ['#5b6bc0', '#8a7a6a', '#4b57a8', '#7d8794', '#a08a68'][(i * 2 + j * 3) % 5], glow);
    for (const k of [-0.03, 0, 0.03]) b.box(s - 0.1 + k, F + 2.13, 0.04, 0.012, 0.85, 0.012, k ? 'black' : 'yellow', deco);
    for (const k of [-0.06, 0, 0.05]) b.box(s - 0.2 + k, F + 1.05, 0.05, 0.012, 0.5, 0.012, 'black', deco);
    // Tape guns and clipboards on the strip past the counter
    const e = L / 2 - 0.17;
    b.tube(e - 0.07, F + 1.33, 0.12, 0.07, 0.06, '#c9b48a', { solid: false, axis: 'z' }); b.box(e + 0.07, F + 1.32, 0.12, 0.14, 0.1, 0.07, 'red', deco); b.box(e + 0.09, F + 1.22, 0.12, 0.05, 0.12, 0.05, 'black', deco);
    for (let i = 0; i < 3; i++) { b.box(e + 0.02 + i * 0.025, F + 0.82, 0.06 + (2 - i) * 0.03, 0.24, 0.34, 0.012, '#1f5a44', deco); b.box(e + 0.02 + i * 0.025, F + 0.83, 0.068 + (2 - i) * 0.03, 0.21, 0.29, 0.006, '#f7f7f4', deco); }
    // Trash can
    b.tube(e, F, 0.24, 0.12, 0.46, '#d5d8d6', { top: 0.16 }); b.tube(e, F + 0.455, 0.24, 0.13, 0.01, '#8d9293', { solid: false });
  },
  // A work jacket hanging on the end of the wall
  coat(b) {
    b.box(0, F + 0.75, 0.09, 0.42, 0.75, 0.16, '#1f2740', deco); b.box(0, F + 1.45, 0.08, 0.3, 0.16, 0.14, '#1f2740', deco);
    for (const s of [-1, 1]) b.box(s * 0.24, F + 0.8, 0.09, 0.11, 0.66, 0.13, '#283252', deco);
    b.box(0, F + 1.52, 0.1, 0.22, 0.14, 0.18, '#b9b2a4', deco); b.box(0, F + 0.55, 0.08, 0.36, 0.22, 0.12, '#17181d', deco);
  },
  // Runs along the wall. Long side faces the store, one end faces the office door
  icecream(b) {
    b.collide(0, F, 0, 1.3, 0.9, 0.72);
    b.box(0, F + 0.05, 0, 1.28, 0.36, 0.7, '#f0c62f', deco); b.box(0, F + 0.41, 0, 1.28, 0.38, 0.7, '#2a7fd0', deco);
    b.slope(0, 1.32, F + 0.8, 0.37, F + 0.9, -0.37, 0.07, 'metal'); b.slope(0, 1.18, F + 0.835, 0.3, F + 0.925, -0.3, 0.02, '#dcecf0');
    b.slope(0, 0.04, F + 0.845, 0.34, F + 0.935, -0.34, 0.02, 'metal');
    for (let i = 0; i < 9; i++) b.slope(-0.52 + i * 0.13, 0.012, F + 0.85, 0.26, F + 0.93, -0.26, 0.008, '#9fb7c2');
    b.sign(0, F + 0.62, 0.356, 1.15, 0.24, 'ICE CREAM', { bg: '#2a7fd0' }); b.sign(-0.646, F + 0.62, 0, 0.62, 0.17, 'ICE CREAM', { bg: '#2a7fd0', turn: -1 });
    const treat = (x, z, end) => { // an ice cream sandwich painted on the side
      const o = { solid: false };
      for (const [dy, h, c] of [[0, 0.07, '#8a5227'], [0.07, 0.07, '#f7f1e4'], [0.14, 0.07, '#8a5227']]) end ? b.box(x, F + 0.12 + dy, z, 0.012, h, 0.3, c, o) : b.box(x, F + 0.12 + dy, z, 0.32, h, 0.012, c, o);
    };
    treat(-0.38, 0.352); treat(0.32, 0.352); treat(-0.642, 0, true);
    for (const x of [-0.55, 0.55]) for (const z of [-0.28, 0.28]) b.box(x, F, z, 0.05, 0.05, 0.05, 'black', deco);
  },
  accesspanel(b) { b.box(0, F + 0.95, 0.01, 0.3, 0.8, 0.03, 'white', deco); b.box(0, F + 0.99, 0.025, 0.24, 0.72, 0.012, '#f7f7f4', deco); },
  chiprack(b, t) {
    const w = t.w ?? 1.1;
    for (const x of [-w / 2, w / 2]) b.box(x, F, 0, 0.04, 1.8, 0.4, 'black', deco);
    b.collide(0, F, 0, w, 1.8, 0.45);
    for (let r = 0; r < 5; r++) { b.box(0, F + 0.4 + r * 0.32, 0, w, 0.02, 0.42, 'black', deco); goods(b, 'snacks', 0, F + 0.42 + r * 0.32, 0.12, w, r); }
  },
  backdesk(b, t) {
    const L = t.length;
    b.box(0, F, 0, L, 0.9, 0.62, 'counter'); b.box(0, F + 0.9, 0.02, L + 0.06, 0.05, 0.7, '#efe9da', deco);
    for (let i = 1; i < 4; i++) b.box(-L / 2 + i * L / 4, F + 0.08, 0.315, 0.02, 0.76, 0.01, 'black', deco);
    const y = F + 0.95;
    b.box(-0.45, y, 0.05, 0.36, 0.02, 0.26, 'black', deco); b.box(-0.45, y + 0.02, -0.08, 0.36, 0.25, 0.02, 'black', deco); b.box(-0.45, y + 0.04, -0.066, 0.32, 0.2, 0.01, '#4a4f8f', glow);
    b.blob(0.95, y + 0.14, 0, 0.24, 0.17, 0.17, '#4b513c'); b.tube(-0.1, y, 0.1, 0.045, 0.12, 'white', { solid: false });
    goods(b, 'wine', -1.1, y, -0.1, 0.4, 0);
  },
  stool(b) {
    b.tube(0, F + 0.7, 0, 0.2, 0.08, 'red', { solid: false });
    for (const x of [-0.13, 0.13]) for (const z of [-0.13, 0.13]) b.box(x, F, z, 0.03, 0.7, 0.03, 'steel', deco);
    b.collide(0, F, 0, 0.32, 0.75, 0.32);
  },
  whiteshelf(b) {
    for (const x of [-0.42, 0.42]) b.box(x, F, 0, 0.04, 1.35, 0.3, 'pale', deco);
    b.collide(0, F, 0, 0.88, 1.35, 0.3);
    for (let r = 0; r < 5; r++) b.box(0, F + 0.08 + r * 0.3, 0, 0.84, 0.03, 0.32, 'white', deco);
    goods(b, 'cans', 0, F + 1.31, 0, 0.8, 2); goods(b, 'snacks', 0, F + 0.41, 0, 0.8, 1);
  },
  bucket(b, t) { const r = t.big ? 0.27 : 0.16, h = t.big ? 0.75 : 0.4; b.tube(0, F, 0, r * 0.82, h, t.color, { top: r }); b.tube(0, F + h, 0, r, 0.02, t.big ? 'steel' : 'blue', { solid: false }); },
  handtruck(b) {
    for (const x of [-0.18, 0.18]) { b.box(x, F + 0.1, 0, 0.04, 1.2, 0.04, 'metal', deco); b.tube(x * 1.5, F, 0, 0.12, 0.07, 'black', { solid: false, axis: 'x' }); }
    for (const y of [0.4, 0.7, 1, 1.3]) b.box(0, F + y, 0, 0.4, 0.04, 0.04, 'metal', deco);
    b.box(0, F + 0.05, 0.15, 0.4, 0.03, 0.26, 'metal', deco); b.collide(0, F, 0.05, 0.45, 1.3, 0.35);
  },

  // ---------- Office ----------
  syruprack(b) {
    for (const x of [-0.24, 0.24]) b.box(x, F, 0, 0.04, 2.2, 0.45, 'black', deco);
    b.collide(0, F, 0, 0.55, 2.2, 0.5);
    for (let r = 0; r < 7; r++) {
      b.box(0, F + 0.05 + r * 0.31, 0, 0.5, 0.03, 0.45, 'black', deco); b.box(0, F + 0.08 + r * 0.31, 0, 0.42, 0.24, 0.42, 'card', deco);
      b.box(0.02, F + 0.16 + r * 0.31, 0.23, 0.07, 0.07, 0.05, '#2f8f5b', deco); b.box(0.1, F + 0.1 + r * 0.31, 0.215, 0.12, 0.14, 0.01, 'white', deco);
    }
    for (const [x, c] of [[-0.05, '#a8603f'], [0.05, 'black'], [0.12, '#c9c02f']]) b.box(x, F + 0.25, 0.28, 0.025, 1.8, 0.025, c, deco);
    b.tube(0.0, F, 0.5, 0.11, 0.55, 'metal', { solid: false }); b.tube(0, F + 0.55, 0.5, 0.11, 0.25, '#1f3fc0', { solid: false, top: 0.05 });
  },
  icemaker(b) {
    b.box(0, F, 0, 1.0, 0.75, 0.8, 'steel'); b.box(0, F + 1.15, -0.05, 0.95, 0.9, 0.7, 'metal'); b.box(0, F + 0.75, -0.15, 1.0, 0.4, 0.5, 'steel', deco);
    b.slope(0, 0.98, F + 0.72, 0.42, F + 1.18, 0.05, 0.05, '#3a3835');
    b.box(-0.15, F + 2.05, -0.05, 0.6, 0.45, 0.5, 'card', deco); b.box(0.32, F + 2.05, -0.05, 0.3, 0.32, 0.45, '#c79a62', deco);
  },
  filecabinet(b) { b.box(0, F, 0, 0.55, 1.3, 0.6, '#b9b5a0'); for (let i = 0; i < 4; i++) { b.box(0, F + 0.05 + i * 0.31, 0.305, 0.49, 0.28, 0.01, '#c4c0ac', deco); b.box(0, F + 0.18 + i * 0.31, 0.32, 0.14, 0.03, 0.02, 'steel', deco); } b.box(0, F + 1.3, 0, 0.4, 0.22, 0.35, 'card', deco); },
  highshelf(b, t) {
    b.box(0, F + 1.95, 0, t.length, 0.05, 0.35, 'white', deco);
    for (let i = 0; i < 9; i++) b.box(0.35 + i * 0.055, F + 2, 0, 0.04, 0.28 + (i % 3) * 0.02, 0.22, palette.cases[i % 7], deco);
    b.box(-0.3, F + 2, 0, 0.45, 0.06, 0.25, 'black', deco); b.box(-0.35, F + 1.35, -0.12, 0.6, 0.45, 0.08, 'black', deco);
    for (let i = 0; i < 6; i++) b.box(-0.55 + i * 0.08, F + 1.4 + (i % 3) * 0.12, -0.07, 0.02, 0.02, 0.01, i % 2 ? '#67e07a' : '#ffb43a', glow);
  },
  lightbox(b) {
    b.box(0, 0.85, 0.06, 0.62, 0.95, 0.14, 'steel', deco); b.box(0, 0.93, 0.135, 0.5, 0.79, 0.01, 'black', deco);
    for (let i = 0; i < 3; i++) { b.box(0, 1.02 + i * 0.22, 0.15, 0.3, 0.13, 0.03, '#3b3d42', deco); b.box(0.06, 1.05 + i * 0.22, 0.18, 0.07, 0.07, 0.05, 'orange', glow); }
    b.box(0, 1.8, 0.05, 0.07, 1.4, 0.07, 'metal', deco); b.sign(0, 2.12, 0.1, 0.62, 0.2, 'LOT LIGHTS', { bg: 'yellow', fg: 'black' });
  },
  breakers(b) {
    b.box(0, F + 0.95, 0.06, 0.45, 1.0, 0.12, 'steel', deco); b.box(0.05, F + 1.05, 0.125, 0.22, 0.75, 0.01, 'black', deco);
    for (let i = 0; i < 8; i++) for (const x of [0, 0.1]) b.box(x, F + 1.1 + i * 0.08, 0.135, 0.07, 0.04, 0.02, '#3b3d42', deco);
    b.box(-0.1, F + 1.95, 0.06, 0.05, 1, 0.05, 'metal', deco); b.box(0.1, F + 1.95, 0.06, 0.05, 1, 0.05, 'metal', deco);
  },
  officedesk(b) {
    b.box(0, F + 0.7, 0, 1.6, 0.05, 0.7, '#33241f'); for (const x of [-0.77, 0.77]) b.box(x, F, 0, 0.05, 0.7, 0.66, '#33241f', deco);
    b.collide(0, F, 0, 1.6, 0.7, 0.7);
    const y = F + 0.75;
    b.box(0, y, 0.12, 0.4, 0.03, 0.28, 'black', deco); b.box(-0.5, y, -0.05, 0.38, 0.25, 0.35, '#3a3c40', deco);
    for (const [x, z] of [[0.35, 0.15], [0.5, -0.05], [-0.15, 0.22]]) b.box(x, y, z, 0.2, 0.008, 0.27, 'white', deco);
    b.box(0.55, y, -0.2, 0.2, 0.22, 0.12, palette.cases[4], deco);
    // Wall screen showing the store cameras
    b.box(0.1, F + 1.3, -0.33, 1.2, 0.7, 0.05, 'black', deco);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.box(-0.33 + i * 0.287, F + 1.34 + j * 0.215, -0.3, 0.27, 0.195, 0.01, ['#4b57a8', '#5b6bc0', '#3c4687', '#6d6fb5'][(i + j * 3) % 4], glow);
    b.box(-0.2, F + 2.15, -0.35, 0.3, 0.24, 0.02, 'wood', deco); b.box(0.35, F + 2.1, -0.35, 0.55, 0.4, 0.02, 'wood', deco); b.box(0.35, F + 2.16, -0.335, 0.43, 0.28, 0.01, '#7f9a5b', deco);
  },
  officechair(b) {
    b.box(0, F + 0.42, 0, 0.55, 0.12, 0.52, 'black', deco); b.box(0, F + 0.5, -0.25, 0.52, 0.72, 0.1, 'black', deco);
    for (const x of [-0.29, 0.29]) b.box(x, F + 0.62, 0, 0.06, 0.06, 0.4, 'black', deco);
    b.tube(0, F + 0.08, 0, 0.03, 0.35, 'metal', { solid: false }); b.box(0, F + 0.03, 0, 0.5, 0.05, 0.06, 'black', deco); b.box(0, F + 0.03, 0, 0.06, 0.05, 0.5, 'black', deco);
    b.collide(0, F, 0, 0.45, 1.1, 0.45);
  },
  corkboard(b) {
    b.box(0, F + 1.1, 0.02, 1.0, 0.75, 0.03, '#b98a4e', deco);
    for (let i = 0; i < 9; i++) b.box(-0.38 + (i % 5) * 0.19, F + 1.18 + (i > 4 ? 0.36 : 0), 0.04, 0.14, 0.2, 0.005, ['white', '#f3e08a', '#e59a94', '#a9d3e0'][i % 4], deco);
  },

  // ---------- Bathroom ----------
  toilet(b) {
    b.box(0, F, 0.05, 0.3, 0.3, 0.5, '#ffffff'); b.tube(0, F + 0.3, 0.12, 0.2, 0.12, '#ffffff', { solid: false, top: 0.24, sides: 12 }); b.tube(0, F + 0.42, 0.12, 0.17, 0.01, '#a9c3c9', { solid: false });
    b.box(0, F + 0.44, -0.14, 0.42, 0.5, 0.04, '#f7f6ee', deco); b.box(-0.42, F + 0.4, -0.38, 0.08, 2.4, 0.08, 'white', deco);
  },
  sink(b) {
    b.box(0, F + 0.7, 0, 0.55, 0.16, 0.42, '#ffffff'); b.box(0, F + 0.85, 0.02, 0.4, 0.012, 0.27, '#b9c9cc', deco); b.tube(0, F + 0.86, -0.15, 0.02, 0.14, 'metal', { solid: false });
    b.box(0, F + 1.0, -0.21, 0.6, 1.0, 0.02, 'white', deco); b.tube(-0.12, F, 0, 0.13, 0.45, '#c9ccc9', { solid: false });
    for (const [r, z, c] of [[0.25, -0.19, 'metal'], [0.23, -0.18, '#bcd6dd']]) b.tube(0, F + 1.4, z, r, 0.02, c, { solid: false, axis: 'z', sides: 16 });
  },
  mopbucket(b) {
    b.box(0, F + 0.08, 0, 0.38, 0.42, 0.5, 'yellow'); b.box(0, F + 0.5, -0.08, 0.3, 0.22, 0.24, 'yellow', deco); b.box(0.05, F + 0.4, 0.08, 0.03, 1.4, 0.03, 'wood', deco);
    for (const x of [-0.15, 0.15]) for (const z of [-0.2, 0.2]) b.box(x, F, z, 0.05, 0.08, 0.05, 'black', deco);
  },
  supplyshelf(b) {
    for (const x of [-0.4, 0.4]) b.box(x, F, 0, 0.03, 1.8, 0.35, 'black', deco);
    b.box(0, F, -0.16, 0.8, 1.8, 0.02, 'black', deco); b.collide(0, F, 0, 0.85, 1.8, 0.38);
    for (let r = 0; r < 5; r++) { b.box(0, F + 0.04 + r * 0.43, 0, 0.8, 0.03, 0.35, 'black', deco); if (r < 4) goods(b, r % 2 ? 'cans' : 'snacks', 0, F + 0.07 + r * 0.43, 0.05, 0.7, r); }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) b.tube(-0.3 + i * 0.15, F + 1.8 + j * 0.27, 0, 0.07, 0.26, 'white', { solid: false, sides: 8 });
  },

  mat(b, t) {
    b.picture(0, F + 0.02, 0, 1.9, 1.3, (g, W, H) => {
      g.fillStyle = '#26272b'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#6d7178'; g.fillRect(W * 0.03, H * 0.04, W * 0.94, H * 0.92);
      checkers(g, W * 0.2, H * 0.45, W * 0.24, H * 0.36, 6, 5); checkers(g, W * 0.56, H * 0.45, W * 0.24, H * 0.36, 6, 5);
      g.fillStyle = '#1d1e22'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `800 ${H * 0.22}px Overpass, Arial, sans-serif`; g.fillText(t.text, W / 2, H * 0.26, W * 0.85);
    }, { flat: true, px: 256 });
  },

  // ---------- Coffee, soda, hot dogs. Left to right: soda, coffee, hot dogs ----------
  icetub(b) { b.box(0, F, 0, 0.55, 0.8, 0.6, 'black'); b.box(0, F + 0.8, 0, 0.48, 0.03, 0.52, '#dfeef2', deco); goods(b, 'cans', 0, F + 0.76, 0.1, 0.4, 1); },

  // ---------- Shelves and coolers ----------
  // A run of glass beer doors set into a white wall. pad = plain wall on the left and right of the doors.
  // stock lists what is behind each door, left to right, using the names in beerDoors
  golddoors(b, t) {
    const L = b.along(t.from, t.to), [padL, padR] = t.pad, top = 2.2, base = 0.22, W = L - padL - padR, x0 = -L / 2 + padL, w = W / t.stock.length;
    b.collide(0, 0, -0.18, L, 3.2, 0.34);
    b.box(0, F, -0.18, L, base, 0.36, 'inside', deco); b.box(0, F + top, -0.18, L, 3.2 - top, 0.36, 'inside', deco);
    b.box(-L / 2 + padL / 2, F + base, -0.18, padL, top - base, 0.36, 'inside', deco); b.box(L / 2 - padR / 2, F + base, -0.18, padR, top - base, 0.36, 'inside', deco);
    b.box(0, F, 0.02, L, 0.11, 0.03, 'white', deco); b.box(0, F + 0.11, 0.012, L, 0.02, 0.02, 'white', deco);       // baseboard
    b.box(x0 + W / 2, F + base, -0.31, W, top - base, 0.02, '#dfe6d6', glow); b.box(0, F, -0.345, L, 2.8, 0.03, 'steel', deco);
    const rows = 6, gap = (top - base - 0.14) / rows;
    t.stock.forEach((name, i) => {
      const x = x0 + (i + 0.5) * w, shelves = beerDoors[name];
      for (let r = 0; r < rows; r++) {
        const y = F + base + 0.09 + (rows - 1 - r) * gap, [type, colors] = shelves[r];
        b.box(x, y - 0.014, -0.16, w - 0.06, 0.014, 0.28, 'white', deco); b.box(x, y - 0.028, -0.018, w - 0.1, 0.03, 0.006, '#fbfbf6', deco);
        for (let k = 0; k < 2; k++) b.box(x + (k - 0.5) * 0.4, y - 0.022, -0.013, 0.07, 0.02, 0.003, '#c4303a', deco);   // price tags
        stockRow(b, type, colors, x + 0.02, y, -0.13, w - 0.18);
      }
      b.box(x - w / 2 + 0.075, F + base + 0.07, -0.05, 0.028, top - base - 0.16, 0.03, '#fffbe0', glow);                 // light tube
      b.box(x, F + base + 0.06, 0.004, w - 0.12, top - base - 0.12, 0.012, '#cfe6ea', { look: 'glass', solid: false });
      // Gold door frame with a dark line around it, and a handle with an ad on it
      for (const s of [-1, 1]) { b.box(x + s * (w / 2 - 0.045), F + base + 0.03, 0.012, 0.065, top - base - 0.06, 0.045, 'gold', deco); b.box(x + s * (w / 2 - 0.006), F + base + 0.03, 0.01, 0.012, top - base - 0.06, 0.04, '#2a2316', deco); }
      for (const y of [base + 0.03, top - 0.095]) b.box(x, F + y, 0.012, w - 0.05, 0.065, 0.045, 'gold', deco);
      b.box(x - w / 2 + 0.05, F + 0.86, 0.06, 0.05, 0.42, 0.045, '#17181b', deco); b.box(x - w / 2 + 0.05, F + 0.9, 0.085, 0.085, 0.34, 0.006, ['#e8d72c', '#2f4fa8', '#f2f2ee', '#3b3226', '#2f8fd0'][(i * 2 + t.stock.length) % 5], deco);
      if (t.id?.includes(i)) b.sign(x - w / 2 + 0.2, F + top - 0.2, 0.024, 0.24, 0.12, 'WE ID', { bg: 'black' });
    });
    for (const y of [base - 0.03, top - 0.035]) b.box(x0 + W / 2, F + y, 0.02, W + 0.1, 0.065, 0.07, '#a98232', deco);
    for (const x of [x0 - 0.025, x0 + W + 0.025]) b.box(x, F + base - 0.03, 0.02, 0.06, top - base + 0.06, 0.07, '#a98232', deco);
  },
  // Black metal shelving. Each bay is a list of shelves from the top down, each shelf a list of [type, colors, share of the width]
  rack(b, t) {
    const n = t.bays.length, w = t.length / n, D = 0.56, H = 2.0;
    b.collide(0, F, 0, t.length, H, D);
    for (let i = 0; i <= n; i++) for (const z of [-D / 2 + 0.025, D / 2 - 0.025]) b.box(-t.length / 2 + i * w, F, z, 0.055, H, 0.05, '#17181b', deco);
    t.bays.forEach((name, i) => rackBays[name].forEach((shelf, r) => {
      const y = F + 0.12 + (4 - r) * 0.4, x0 = -t.length / 2 + i * w + 0.04, inner = w - 0.08;
      b.box(x0 + inner / 2, y - 0.025, 0, inner, 0.025, D - 0.06, '#cdbb9d', deco);
      for (const z of [-1, 1]) b.box(x0 + inner / 2, y - 0.055, z * (D / 2 - 0.02), inner, 0.055, 0.03, '#17181b', deco);
      let x = x0;
      for (const [type, colors, share] of shelf) { const sw = share * inner; stockRow(b, type, colors, x + sw / 2, y, 0.1, sw - 0.03, true, r + i); x += sw; }
    }));
  },
  // The pile of beer in the middle of the room. Front faces the doorway
  beerpile(b, t) {
    const E = 0.375, H = 0.2, G = 0.32;
    // A block of 12 packs: nx wide, nz deep, ny high. Every other layer sits in a cardboard tray
    const block = (x, z, nx, nz, ny, main, label, { w = E, h = H, d = G, band } = {}) => {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
        const px = x + (i + 0.5) * w, pz = z - (k + 0.5) * d;
        carton(b, px, F + 0.02 + j * h, pz, w - 0.008, h - 0.006, d - 0.008, main, label, { band, sides: i === 0 ? -1 : i === nx - 1 ? 1 : 0, front: k === 0, tray: k === 0 || i === 0 || i === nx - 1 });
      }
    };
    const loose = (x, y, z, turn, ...rest) => { const [ox, oz, a] = [b.ox, b.oz, b.turn], [cx, cz] = b.spot(x, z); b.at(cx, cz, a + turn); carton(b, 0, F + y, 0, ...rest); b.at(ox, oz, a); };
    const blue = '#2f6fc4', lite = '#f2f2ee', red = '#c3202b', navy = '#20357f';
    b.box(0, F, 0.1, 1.5, 0.02, 2.5, '#8a6238', deco);
    block(-0.77, 1.3, 2, 2, 5, blue, lite); block(0.01, 1.3, 2, 2, 5, lite, red, { band: red });
    loose(-0.55, 1.03, 1.0, 0.07, 0.4, 0.3, 0.24, blue, lite); loose(-0.16, 1.03, 0.92, -0.05, 0.4, 0.3, 0.24, blue, lite);
    loose(0.22, 1.03, 0.98, 0.16, 0.4, 0.3, 0.24, lite, red, { band: red }); loose(0.58, 1.03, 1.02, -0.1, 0.4, 0.3, 0.24, lite, red, { band: red });
    block(0.01, 0.64, 2, 2, 6, lite, navy, { band: '#e0b93a' });                                  // white and gold
    block(-0.77, 0.64, 2, 1, 4, lite, navy, { band: navy }); block(-0.77, 0.3, 2, 2, 6, lite, navy, { band: navy });
    block(-0.77, -0.36, 2, 2, 9, lite, navy, { band: navy });                                      // tall white and blue
    block(-0.02, -0.02, 1, 1, 5, red, lite, { w: 0.5, h: 0.3, d: 0.36 }); block(-0.02, -0.4, 1, 1, 6, red, lite, { w: 0.5, h: 0.3, d: 0.36 }); // tall red
    block(0.49, -0.1, 1, 3, 5, red, lite, { w: 0.36 });
    b.box(0.2, F, -0.95, 0.55, 1.2, 0.3, red, deco);
    loose(-0.42, 1.83, -0.66, 0.04, 0.55, 0.24, 0.34, '#2a3f9e', lite);
    // Little lit house on a post
    b.box(0.42, F + 1.2, -0.88, 0.05, 0.3, 0.05, '#17181b', deco); b.box(0.42, F + 1.5, -0.8, 0.46, 0.34, 0.16, '#8a5b2c', deco); b.box(0.42, F + 1.55, -0.715, 0.3, 0.22, 0.01, '#ffca6b', glow);
    for (const x of [0.32, 0.42, 0.52]) b.box(x, F + 1.55, -0.708, 0.015, 0.22, 0.01, '#5d3b1b', deco); b.box(0.42, F + 1.65, -0.708, 0.3, 0.015, 0.01, '#5d3b1b', deco);
    for (let i = 0; i < 5; i++) b.box(0.42, F + 1.84 + i * 0.045, -0.8, 0.52 - i * 0.11, 0.05, 0.2, i < 4 ? '#f4f6f8' : '#dfe6ec', deco);
    for (const x of [-0.42, 0.36]) { b.box(x, F + 0.4, 1.315, 0.4, 0.46, 0.01, 'white', deco); b.sign(x, F + 0.755, 1.325, 0.38, 0.17, 'BEER SALE', { bg: 'black', fg: '#f0cf3c' }); b.sign(x, F + 0.565, 1.325, 0.38, 0.19, '$18.99', { bg: 'white', fg: '#b3161c' }); b.sign(x, F + 0.435, 1.325, 0.36, 0.07, '12 PACK CANS', { bg: 'white', fg: 'black' }); }
    b.collide(0, F, 0.72, 1.56, 1.35, 1.2); b.collide(0, F, -0.5, 1.7, 2.1, 1.3);
  },
  // White rolling display of boxed wine
  winecart(b, t) {
    const L = t.length, D = 0.62;
    b.collide(0, F, 0, L, 1.7, D);
    b.box(0, F + 0.1, 0, L, 0.05, D, 'white', deco); b.box(0, F + 0.1, 0, L, 1.35, 0.04, 'white', deco);
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.tube(x * (L / 2 - 0.08), F, z * (D / 2 - 0.08), 0.045, 0.1, '#2a2c31', { solid: false });
    for (const [r, c] of [[0, '#e9b52c'], [1, '#b23a86'], [2, '#c8385a']]) for (const s of [-1, 1]) {
      const y = F + 0.16 + r * 0.45; b.box(0, y - 0.02, s * 0.17, L, 0.03, 0.3, 'white', deco);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * L / 4.2; b.box(x, y + 0.01, s * 0.16, 0.2, 0.32, 0.22, i % 2 ? c : '#f5f1ec', deco); b.blob(x, y + 0.15, s * 0.272, 0.055, 0.1, 0.004, i % 2 ? '#f5f1ec' : c, { detail: 0 }); }
    }
    for (const s of [-1, 1]) b.box(s * (L / 2 + 0.02), F + 0.1, 0, 0.04, 1.5, D, 'white', deco);
    b.box(L / 2 + 0.045, F + 0.22, 0, 0.01, 1.15, D - 0.08, '#efb01f', deco); b.sign(L / 2 + 0.053, F + 1.49, 0, D - 0.02, 0.18, 'BOX WINE', { bg: 'white', fg: 'black', turn: 1 }); b.sign(L / 2 + 0.056, F + 0.95, 0, D - 0.12, 0.42, ['MORE', 'WINE'], { bg: '#efb01f', fg: 'black', turn: 1 });
    for (const [x, c] of [[-0.25, '#6d1f2c'], [0.25, '#efb01f']]) { b.box(x, F + 1.5, 0, 0.44, 0.3, 0.03, c, deco); b.box(x, F + 1.56, 0.017, 0.2, 0.18, 0.005, '#f5f1ec', deco); }
  },
  // Trays of boxed wine piled up, one color per layer from the floor up
  wineboxes(b, t) {
    b.collide(0, F, 0, t.w, t.layers.length * 0.34, t.d);
    t.layers.forEach((c, j) => {
      const y = F + j * 0.34, n = Math.round(t.w / 0.17);
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
        const x = (i - (n - 1) / 2) * t.w / n, h = j === t.layers.length - 1 && i % 3 === 1 ? 0.29 : 0.32;
        b.box(x, y + 0.01, s * t.d / 4, t.w / n - 0.008, h, t.d / 2 - 0.01, c, deco); b.box(x, y + h + 0.01, s * t.d / 4, t.w / n - 0.03, 0.004, t.d / 2 - 0.05, '#f5f1ec', deco); b.box(x, y + 0.17, s * (t.d / 2 - 0.004), t.w / n - 0.05, 0.1, 0.004, '#f5f1ec', deco);
      }
      for (const s of [-1, 1]) { b.box(s * t.w / 2, y + 0.02, 0, 0.004, 0.29, t.d - 0.03, '#f5f1ec', deco); b.blob(s * (t.w / 2 + 0.003), y + 0.17, 0, 0.004, 0.09, 0.1, c); }
      b.box(0, y, 0, t.w + 0.015, 0.09, t.d + 0.015, 'card', deco);
    });
  },
  pouchrack(b) {
    b.tube(0, F, 0, 0.24, 0.06, '#17181b', { solid: false, top: 0.08, sides: 14 }); b.tube(0, F, 0, 0.018, 1.75, '#17181b', { solid: false, sides: 6 }); b.collide(0, F, 0, 0.4, 1.7, 0.4);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + r * 0.5, x = Math.cos(a) * 0.23, z = Math.sin(a) * 0.23, y = F + 0.72 + r * 0.42;
      b.box(x / 2, y + 0.26, z / 2, Math.abs(x) + 0.015, 0.012, Math.abs(z) + 0.015, '#17181b', deco);
      b.box(x, y, z, 0.12, 0.25, 0.1, (i + r) % 3 ? '#cf3340' : '#3f8fcb', deco); b.box(x, y + 0.19, z, 0.125, 0.04, 0.105, 'white', deco);
    }
  },
  // Silver tinsel in loops along a beam
  garland(b, t) {
    const L = b.along(t.from, t.to), n = Math.round(L / 0.04);
    for (let i = 0; i <= n; i++) {
      const p = i / n * t.loops, sag = Math.sin((p % 1) * Math.PI);
      for (let k = 0; k < 2; k++) b.box(-L / 2 + i / n * L + (k - 0.5) * 0.02, t.y - sag * 0.24 + ((i * 7 + k * 3) % 5) * 0.012, 0.02 + ((i * 3 + k) % 4) * 0.012, 0.012 + (i % 3) * 0.012, 0.03 + ((i + k) % 3) * 0.03, 0.03 + ((i + k) % 2) * 0.03, (t.colors ?? ['#aeb4bb', '#e9edf0', '#8d949c', '#cfd5da'])[(i * 3 + k) % 4], deco);
    }
  },
  dome(b, t) { b.tube(0, t.y - 0.05, 0, 0.1, 0.05, 'white', { solid: false, sides: 12 }); b.blob(0, t.y - 0.06, 0, 0.075, 0.07, 0.075, '#17181b'); },
  shelf(b, t) {
    const L = t.length, rows = Math.max(2, Math.round((t.h - 0.1) / 0.36)), D = t.sides === 2 ? 0.8 : 0.45;
    b.collide(0, F, 0, L, t.h, D);
    b.box(0, F, 0, L, 0.1, D, 'black', deco);
    const back = t.sides === 2 ? 0 : -D / 2 + 0.02;
    b.box(0, F + 0.1, back, L, t.h - 0.25, 0.03, '#2c2d32', deco);
    for (const s of t.sides === 2 ? [-1, 1] : [1]) for (let r = 0; r < rows; r++) {
      const y = F + 0.1 + r * (t.h - 0.1) / rows, z = t.sides === 2 ? s * 0.2 : 0;
      if (r) b.box(0, y - 0.02, z, L, 0.02, 0.38, 'black', deco);
      const type = t.goods === 'mixed' ? (r < 2 ? 'cases' : 'wine') : t.goods;
      goods(b, type, 0, y, z + s * 0.08, L - 0.08, r + s + 1);
    }
    for (const s of [-1, 1]) b.box(s * L / 2, F, 0, 0.03, t.h, D, 'black', deco);
    if (t.sign) for (const s of [0, 2]) b.sign(0, F + t.h + 0.32, s ? -0.03 : 0.03, 1.1, 0.3, t.sign, { bg: '#22262a', fg: '#efb3b8', turn: s });
    if (t.sign) for (const x of [-0.6, 0.6]) b.box(x, F + t.h - 0.2, 0, 0.03, 0.7, 0.03, 'black', deco);
  },
  // A stack of boxes. The top layer is left a bit uneven
  cases(b, t) {
    const nx = Math.max(1, Math.round(t.w / 0.42)), nz = Math.max(1, Math.round(t.d / 0.42)), ny = Math.max(1, Math.round(t.h / 0.27));
    b.collide(0, F, 0, t.w, t.h, t.d);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) for (let j = 0; j < ny - ((i + k * 2) % 3 === 1 ? 1 : 0); j++)
      b.box((i + 0.5) / nx * t.w - t.w / 2, F + j * 0.27, (k + 0.5) / nz * t.d - t.d / 2, t.w / nx - 0.02, 0.26, t.d / nz - 0.02, t.colors[(i + (j >> 1) + k) % t.colors.length], deco);
  },
  walkin(b, t) {
    const zc = t.z0 + t.across / 2, xc = t.x0 + t.down / 2, w = t.x1 - t.x0, d = t.z1 - t.z0, zm = (t.z0 + t.z1) / 2, xm = (t.x0 + t.x1) / 2;
    b.box(xm, 0, zc, w, F + 0.012, t.across, 'concrete', deco); b.box(xc, 0, zm, t.down, F + 0.013, d, 'concrete', deco);
    b.box(xm, t.y, zc, w, 0.04, t.across, '#8f9496', glow); b.box(xc, t.y + 0.001, zm, t.down, 0.04, d, '#8f9496', glow);
    b.box(xm, 0, t.z0 + 0.02, w, t.y, 0.03, 'steel', deco); b.box(t.x0 + 0.02, 0, zm, 0.03, t.y, d, 'steel', deco);
    // Lights and the big fan units
    for (const x of [-7, -10.5]) b.box(x, t.y - 0.05, zc, 1.2, 0.05, 0.12, '#ffffff', glow);
    b.box(xc, t.y - 0.05, zm + 1, 0.12, 0.05, 1.2, '#ffffff', glow);
    for (const x of [-6.2, -9.4]) { b.box(x, 2.38, t.z0 + 0.35, 0.8, 0.45, 0.5, 'metal'); for (const s of [-0.2, 0.2]) b.box(x + s, 2.46, t.z0 + 0.61, 0.28, 0.28, 0.02, 'black', deco); }
  },
  // Nothing to see, but nobody can get in. For gaps you could jump into and never leave
  barrier(b, t) { b.collide((t.x0 + t.x1) / 2, 0, (t.z0 + t.z1) / 2, t.x1 - t.x0, 3.2, t.z1 - t.z0); },
  baubles(b, t) {
    for (let x = t.x0, i = 0; x <= t.x1; x += 1.2, i++) for (let z = t.z0 + (i % 2) * 0.6, j = 0; z <= t.z1; z += 1.3, j++) {
      b.box(x, t.y - 0.14, z, 0.006, 0.14, 0.006, 'white', deco);
      b.blob(x, t.y - 0.18, z, 0.045, 0.05, 0.045, (i + j) % 2 ? 'red' : '#d9c27a', { detail: 0 });
    }
  },

  // ---------- Pumps ----------
  canopy(b, t) {
    const H = 1.1, y = t.h;
    b.box(0, y, 0, t.w, H, t.d, 'white');
    b.box(0, y + H, 0, t.w + 0.1, 0.06, t.d + 0.1, 'darkred', deco);
    b.box(0, y - 0.15, 0, t.w * 0.9, 0.15, 0.3, 'pale', deco);
    b.box(0, 0, 0, 0.38, y, 0.38, 'steel'); b.box(0, 0, 0, 1.6, 0.18, 1, 'concrete');
    for (const x of [-3, 0, 3]) for (const z of [-2.2, 2.2]) { b.box(x, y - 0.04, z, 0.7, 0.05, 0.7, 'pale', deco); b.box(x, y - 0.06, z, 0.4, 0.04, 0.4, '#fffbe6', glow); }
    // Long sides: pale with the flag and a blue name, fading into red shapes. Short sides: red with a white name
    const face = long => (g, W, h, color) => {
      const shape = (c, ...p) => { g.fillStyle = color(c); g.beginPath(); p.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](px * W, py * h)); g.fill(); };
      g.fillStyle = color(long ? 'pale' : 'red'); g.fillRect(0, 0, W, h);
      if (long) { shape('red', [0.5, 0], [1, 0], [1, 1], [0.62, 0.55]); shape('orange', [0.46, 1], [0.7, 0.45], [1, 1]); shape('darkred', [0.62, 0.3], [0.8, 0], [0.86, 0.7]); }
      else { shape('pale', [1, 0], [1, 1], [0.9, 1], [0.74, 0.45]); shape('darkred', [0.5, 0.2], [0.76, 0.42], [0.6, 0.7]); shape('orange', [0.48, 1], [0.72, 0.5], [0.94, 1]); }
      g.fillStyle = color(long ? 'blue' : 'white'); g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = `800 ${h * 0.56}px Overpass, Arial, sans-serif`;
      if (long) checkers(g, W * 0.035, h * 0.26, W * 0.07, h * 0.48, 5, 4);
      g.fillText(t.name, W * (long ? 0.125 : 0.05), h * 0.54, W * (long ? 0.34 : 0.42));
    };
    for (const s of [0, 2]) b.picture(0, y + H / 2, s ? -t.d / 2 - 0.02 : t.d / 2 + 0.02, t.w, H, face(true), { turn: s });
    for (const s of [1, -1]) b.picture(s * (t.w / 2 + 0.02), y + H / 2, 0, t.d, H, face(false), { turn: s });
    b.sign(0.21, 2.7, 0, 0.9, 0.36, t.numbers[0], { bg: 'white', fg: 'black', turn: 1 }); b.sign(-0.21, 2.7, 0, 0.9, 0.36, t.numbers[1], { bg: 'white', fg: 'black', turn: -1 });
    b.box(0, 2.52, 0, 0.4, 0.36, 0.92, 'red', deco);
    b.box(0.95, 0.02, 0.1, 0.5, 0.75, 0.5, 'black');
  },
  pump(b, t) {
    b.box(0, 0, 0, 1.9, 0.18, 1.1, 'concrete');
    b.box(0, 0.18, 0, 1.15, 1.75, 0.62, 'pale');
    for (const [s, n] of [[1, t.front], [-1, t.back]]) {
      const z = s * 0.32;
      b.box(-0.12 * s, 0.25, z, 0.8, 0.6, 0.03, 'red', deco); b.box(-0.12 * s, 0.85, z, 0.8, 0.85, 0.05, 'black', deco);
      b.box(-0.25 * s, 1.35, z * 1.1, 0.4, 0.22, 0.03, '#b9e6cf', glow); b.box(0.12 * s, 1.35, z * 1.1, 0.2, 0.22, 0.03, 'steel', deco);
      for (let i = 0; i < 3; i++) b.box((-0.36 + i * 0.2) * s, 1.16, z * 1.1, 0.15, 0.1, 0.03, i ? 'white' : 'yellow', deco);
      b.box(0.38 * s, 0.8, z * 1.25, 0.1, 0.36, 0.14, 'black', deco); b.box(0.38 * s, 0.3, z * 1.2, 0.04, 0.5, 0.04, 'black', deco);
      b.sign(0, 2.1, s * 0.37, 1.28, 0.3, `PUMP ${n}`, { turn: s > 0 ? 0 : 2 });
    }
    b.box(0, 1.93, 0, 1.3, 0.34, 0.72, 'red');
    for (const z of [-0.4, 0.4]) props.bollard(b, {}, t.posts * 1.15, z);
  },

  // ---------- Outside ----------
  bollard(b, t, x = 0, z = 0) { b.tube(x, 0, z, 0.09, 1.15, 'yellow', { sides: 8 }); b.tube(x, 0.95, z, 0.095, 0.05, 'red', { solid: false, sides: 8 }); },
  label(b, t) { b.sign(0, t.y, 0, t.w, t.h, t.text, t.bg ? { bg: t.bg, fg: t.fg } : {}); },
  icebox(b) {
    b.box(0, F, 0, 2.35, 0.85, 1.05, 'white'); b.box(0, F + 0.85, -0.2, 2.35, 0.6, 0.6, 'white');
    b.slope(0, 2.33, F + 0.87, 0.5, F + 1.45, 0.08, 0.05, 'white');
    for (const x of [-0.55, 0.55]) b.slope(x, 0.9, F + 0.95, 0.5, F + 1.42, 0.16, 0.05, 'steel');
    b.sign(0, F + 0.45, 0.535, 1.5, 0.4, 'ICE', { bg: 'white', fg: '#1b86cf' });
  },
  firewood(b, t) {
    for (let r = 0; r < 5; r++) for (let i = 0; i < t.length / 0.2 - r; i++) b.tube((i - (t.length / 0.2 - r - 1) / 2) * 0.2, F + r * 0.17, 0, 0.1, 0.42, ['#b98a52', '#a4753f', '#c79a62'][(i + r * 2) % 3], { solid: false, axis: 'z', sides: 6 });
    b.collide(0, F, 0, t.length, 0.9, 0.45);
  },
  wallbox(b, t) { b.box(0, t.y, 0, t.w, t.h, 0.12, t.color, deco); },
  cone(b) { b.box(0, F, 0, 0.36, 0.04, 0.36, 'black', deco); b.tube(0, F + 0.04, 0, 0.14, 0.6, '#ef5a1f', { top: 0.03, sides: 8 }); },
  newsbox(b, t) { b.box(0, F, 0, 0.42, t.small ? 1.25 : 1.05, 0.4, t.color); b.box(0, F + 0.62, 0.21, 0.32, 0.3, 0.01, 'white', deco); },
  portapotty(b) { b.box(0, 0, 0, 1.15, 2.05, 1.15, '#17463c'); b.box(0, 2.05, 0, 1.2, 0.2, 1.2, 'white', deco); b.box(0, 0.1, 0.58, 0.8, 1.85, 0.03, '#0f352d', deco); b.box(0, 1.6, 0.6, 0.3, 0.16, 0.01, 'white', deco); },
  acunit(b) { b.box(0, 0, 0, 0.9, 0.9, 0.7, 'metal'); b.box(0, 0.15, -0.36, 0.7, 0.6, 0.02, 'steel', deco); },
  bigsign(b, t) {
    b.box(0, 0, 0, 0.55, 2.6, 1.1, 'red');
    b.box(0, 2.6, 0, 0.5, 3.7, 2.9, 'black');
    for (const s of [1, -1]) {
      b.sign(s * 0.27, 3.45, 0, 2.7, 1.55, t.screen, { bg: '#35b4e0', fg: '#fff', turn: s });
      b.sign(s * 0.27, 5.75, 0, 2.7, 0.75, t.name, { bg: '#7c1f2a', turn: s }); b.sign(s * 0.27, 4.85, 0, 2.7, 0.9, t.lines, { bg: 'white', fg: '#7c1f2a', turn: s });
    }
  },
  planter(b) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; b.tube(Math.cos(a) * 2, -0.06, Math.sin(a) * 0.75, 0.13, 0.36 + (i % 3) * 0.06, '#5d5548', { solid: false, sides: 6 }); }
    b.collide(0, 0, 0, 4, 0.4, 1.5);
    for (let i = 0; i < 26; i++) b.blob(Math.sin(i * 2.4) * 1.6, 0.12, Math.cos(i * 3.7) * 0.5, 0.18, 0.12, 0.15, i % 2 ? '#d9d6cd' : '#b9b5aa', { detail: 0 });
  },
  pole(b, t) { b.tube(0, -0.1, 0, 0.16, t.h, '#8a7355', { sides: 7, top: 0.11 }); },
  wires(b, t) { b.at((t.from + t.to) / 2, t.z); for (const y of [0, 0.35, 0.9]) stripe(b, t.y + y, 0, t.to - t.from, 0.03, 0.03, 'black'); },
  propanetank(b) {
    b.box(0, 0, 0, 5.2, 0.12, 1.8, 'concrete');
    for (const x of [-1.4, 1.4]) b.box(x, 0.12, 0, 0.3, 0.6, 0.9, 'steel');
    b.tube(0, 0.5, 0, 0.6, 3.8, '#f7f7f2', { axis: 'x', sides: 12 });
    for (const s of [-1, 1]) { b.blob(s * 1.9, 1.1, 0, 0.35, 0.6, 0.6, '#f7f7f2'); props.bollard(b, {}, s * 2.5, 1.2); }
    b.sign(0, 1.15, 0.62, 1.6, 0.34, 'PROPANE', { bg: 'white', fg: 'red' });
  },
  // The cage beside the big tank where small tanks are filled. The open side is its front
  propanecage(b) {
    const w = 1.9, d = 1.7, h = 2.15, y = 0.13;
    b.box(0, 0, 0, w + 0.2, y, d + 0.2, 'concrete'); 
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) b.box(x, y, z, 0.07, h, 0.07, 'steel');
    for (const z of [-d / 2, d / 2]) b.box(0, y + h - 0.05, z, w, 0.06, 0.06, 'steel', deco); for (const x of [-w / 2, w / 2]) b.box(x, y + h - 0.05, 0, 0.06, 0.06, d, 'steel', deco);
    // Chain link, back and sides
    for (let i = 1; i < 14; i++) { b.box((i / 14 - 0.5) * w, y, -d / 2, 0.012, h, 0.012, 'metal', deco); for (const x of [-w / 2, w / 2]) if (i < 13) b.box(x, y, (i / 13 - 0.5) * d, 0.012, h, 0.012, 'metal', deco); }
    for (let i = 1; i < 12; i++) { b.box(0, y + i / 12 * h, -d / 2, w, 0.012, 0.012, 'metal', deco); for (const x of [-w / 2, w / 2]) b.box(x, y + i / 12 * h, 0, 0.012, 0.012, d, 'metal', deco); }
    b.collide(0, y, -d / 2, w, h, 0.08); for (const x of [-w / 2, w / 2]) b.collide(x, y, 0, 0.08, h, d);
    b.box(0, y + h, 0, w + 0.3, 0.05, d + 0.3, 'white', deco);
    // The filler: a meter on a stand, a pipe from the big tank, and the scale the small tank stands on
    b.box(0, y, -0.5, 0.5, 1.45, 0.34, '#e8e9e4'); b.box(0, y + 0.95, -0.32, 0.38, 0.34, 0.02, 'black', deco); b.box(0, y + 1.1, -0.305, 0.3, 0.12, 0.01, '#ffd34d', deco);
    b.tube(0.42, y + 0.25, -0.62, 0.035, 1.0, 'steel', { ...deco, sides: 8 }); b.tube(0, y + 1.15, -0.3, 0.03, 0.12, 'steel', { ...deco, axis: 'z', sides: 8 }); b.tube(0.42, y + 1.25, -0.62, 0.09, 0.03, 'red', { ...deco, sides: 10 });
    b.tube(0.42, 0.3, -1.3, 0.035, 1.3, 'steel', { ...deco, axis: 'z', sides: 8 });
    b.box(0, y - 0.01, 0.35, 0.46, 0.012, 0.46, 'steel', deco);
    b.sign(0, y + h - 0.2, d / 2 + 0.06, 1.7, 0.3, 'PROPANE FILL', { bg: 'white', fg: 'red' }); b.sign(-0.62, y + 1.5, -d / 2 + 0.03, 0.5, 0.3, ['NO', 'SMOKING'], { bg: 'red' }); b.sign(0.62, y + 1.5, -d / 2 + 0.03, 0.5, 0.3, ['$4.00', 'A GALLON'], { bg: '#e8c23a', fg: 'black' });
  },
  barn(b, t) {
    const w = t.w, d = t.d;
    b.box(0, 0, 0, w, 3, d, 'red'); b.collide(0, 3, 0, w, 2, d);
    b.triangle(w / 2 + 0.01, 3, d / 2, -d / 2, 3.2, 1, 'red'); b.triangle(-w / 2 - 0.01, 3, d / 2, -d / 2, 3.2, -1, 'red');
    for (const s of [1, -1]) b.slope(0, w + 0.8, 2.7, s * (d / 2 + 0.5), 6.3, 0, 0.16, '#7d8588');
    for (const z of [-2.8, 0, 2.8]) { b.box(w / 2, 1.1, z, 0.08, 1.1, 1.4, 'white', deco); b.box(w / 2 + 0.03, 1.18, z, 0.06, 0.94, 1.24, '#54656d', deco); }
    b.box(w / 2, 4.6, 0, 0.08, 0.7, 1, 'white', deco); b.box(w / 2 + 0.03, 4.68, 0, 0.06, 0.54, 0.84, '#54656d', deco);
    b.sign(w / 2 + 0.06, 3.5, 0, 3.6, 0.8, t.name, { bg: '#f0e3c2', fg: 'darkred', turn: 1 });
    b.box(1, 0, d / 2, 1.1, 2.2, 0.08, 'white', deco); b.sign(0, 2.75, d / 2 + 0.05, 4, 0.5, t.name, { bg: '#f0e3c2', fg: 'darkred' });
    b.box(0, 6, 0, 0.9, 0.9, 0.9, 'white', deco); b.tube(0, 6.9, 0, 0.8, 0.5, '#7d8588', { solid: false, sides: 4, top: 0.02 });
  },
  tree(b, t) {
    const s = t.size;
    if (t.shade) b.flat(Array.from({ length: 12 }, (_, i) => [t.x + Math.cos(i * 0.5236) * 2 * s, t.z + Math.sin(i * 0.5236) * 2 * s]), -0.03, '#658a3c', { look: 'earth' });   // the sun's shadows only reach around the station
    b.tube(0, -0.06, 0, 0.28 * s, 1.8 * s, '#6f5440', { sides: 6 });
    b.blob(0, 3.2 * s, 0, 1.9 * s, 1.6 * s, 1.9 * s, '#56803f'); b.blob(0.8 * s, 4.5 * s, 0.3, 1.4 * s, 1.2 * s, 1.4 * s, '#668f49'); b.blob(-0.9 * s, 4.1 * s, -0.4, 1.2 * s, 1.1 * s, 1.2 * s, '#4b7238');
  },
};
