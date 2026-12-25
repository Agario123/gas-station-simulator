// Things in the back country: the dirt road, the pond, corn, pumpkins and a few odd leftovers.
import * as THREE from './three.js';

const deco = { solid: false }, TAU = Math.PI * 2;
let seed = 5; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const shore = (t, k, more = 0) => { const a = k * TAU, r = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5 + 2.2); return [t.x + Math.cos(a) * (t.rx * r + more), t.z + Math.sin(a) * (t.rz * r + more)]; };
export const shoreline = (t, more, n = 44) => Array.from({ length: n }, (_, i) => shore(t, i / n, more));

export const countryProps = {
  // Two wheel tracks with grass in the middle
  dirtroad(b, t) {
    const line = new THREE.CatmullRomCurve3(t.points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); line.arcLengthDivisions = 600; b.at(0, 0);
    const n = Math.ceil(line.getLength() / 4), at = Array.from({ length: n + 1 }, (_, i) => { const p = line.getPointAt(i / n), d = line.getTangentAt(i / n); return [p.x, p.z, -d.z, d.x]; }), h = t.w / 2;
    for (const [a, c, y, color] of [[-h, h, -0.043, '#93774d'], [-h + 0.35, -0.5, -0.036, '#a98b5e'], [0.5, h - 0.35, -0.036, '#a98b5e'], [-0.4, 0.4, -0.033, '#86924a']]) for (let i = 0; i < n; i++) {
      const p = at[i], q = at[i + 1], on = ([x, z, nx, nz], k) => [x + nx * k, z + nz * k]; b.flat([on(p, a), on(p, c), on(q, c), on(q, a)], y, color, { look: 'earth' });
    }
  },
  pond(b, t) {
    b.at(0, 0); b.flat(shoreline(t, 1.7), -0.045, '#7d6a42', { look: 'earth' }); b.flat(shoreline(t, 0.5), -0.038, '#5d5236', { look: 'earth' }); b.flat(shoreline(t, 0), -0.03, '#3f6f78'); b.flat(shoreline(t, -2.6), -0.022, '#366470');
    for (let i = 0; i < 26; i++) { const [x, z] = shore(t, random(), -2 - random() * 8), w = 0.7 + random() * 1.6; b.flat([[x - w, z], [x, z - 0.05], [x + w, z], [x, z + 0.05]], -0.014, '#7fa9ad'); }   // light on the water
    for (let i = 0; i < 22; i++) { const [x, z] = shore(t, 0.52 + random() * 0.3, -1 - random() * 3.5), r = 0.18 + random() * 0.22, s = random() * 6; b.flat(Array.from({ length: 9 }, (_, k) => k ? [x + Math.cos(s + k * 0.72) * r, z + Math.sin(s + k * 0.72) * r] : [x, z]), -0.008, i % 3 ? '#5b8a3c' : '#6f9b46'); if (i % 7 === 0) b.blob(x, 0.04, z, 0.09, 0.07, 0.09, '#e9c7d4'); }
    const reeds = (x, z) => { for (let i = 0; i < 6; i++) { const h = 0.8 + random() * 0.8, a = random() * 6, r = random() * 0.35, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; b.add(new THREE.ConeGeometry(0.022, h, 3).translate(X, h / 2 - 0.05, Z), i % 2 ? '#6f8a3c' : '#8a9a4a', 'solid'); if (i < 2) b.tube(X, h * 0.8, Z, 0.035, 0.2, '#5f3f28', { ...deco, sides: 5 }); } };
    for (let i = 0; i < 34; i++) { const [x, z] = shore(t, random(), 0.1 + random() * 0.7); if (Math.abs(x - t.dock.x) > 2.4 || z < t.z) reeds(x, z); }
    // You can not walk into the water. The dock leaves a gap
    const line = shoreline(t, -0.1, 90), { dock } = t;
    for (let z = t.z - t.rz * 1.25; z < t.z + t.rz * 1.25; z += 1) {
      const xs = line.flatMap(([x, y], i) => { const [X, Y] = line[(i + 1) % 90]; return (y > z + 0.5) !== (Y > z + 0.5) ? [x + (z + 0.5 - y) / (Y - y) * (X - x)] : []; }).sort((p, q) => p - q);
      if (xs.length < 2) continue; const x0 = xs[0], x1 = xs.at(-1), cut = z + 1 > dock.to && z < dock.from;
      for (const [a, c] of cut ? [[x0, dock.x - 1.05], [dock.x + 1.05, x1]] : [[x0, x1]]) if (c > a) b.colliders.push({ x0: a, x1: c, z0: z, z1: z + 1, y0: -0.1, y1: 9, water: true });
    }
    // The dock
    const L = dock.from - dock.to, mid = (dock.from + dock.to) / 2; b.at(dock.x, mid);
    for (let i = 0; i < L / 0.34; i++) b.box((random() - 0.5) * 0.06, 0.12, L / 2 - 0.17 - i * 0.34, 2, 0.06, 0.3, ['#96734f', '#8a6846', '#a07d58'][i % 3], deco);
    b.collide(0, 0, 0, 2, 0.18, L); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) b.tube(s * 1.02, -0.06, L / 2 - 0.3 - i * (L - 0.6) / 4, 0.08, 0.62, '#6f5238', { ...deco, sides: 7 }); }
  },
  corn(b, t) {
    b.apart = 'corn';
    b.box(0, -0.1, 0, t.w, 0.07, t.d, '#6f5a3a', { solid: false, look: 'earth' });
    for (let z = -t.d / 2 + 0.6; z < t.d / 2; z += 1.25) for (let x = -t.w / 2 + 0.5; x < t.w / 2; x += 0.8) {
      const X = x + (random() - 0.5) * 0.35, Z = z + (random() - 0.5) * 0.3, h = 1.95 + random() * 0.5; if (Math.abs(X + t.lane) < 1.1 && Z > -1 || Math.hypot(X + t.lane, Z) < t.clearing) continue;
      const green = ['#5f8a37', '#6d9640', '#7a9c48'][Math.floor(random() * 3)], turn = random() * 3, pos = [];
      for (let i = 0; i < 7; i++) { const a = turn + i * 2.5, y = h * (0.12 + i * 0.12), c = Math.cos(a), s = Math.sin(a), n = 0.075, A = [s * n, y, -c * n], B = [-s * n, y + 0.08, c * n], C = [c * 0.66, y + (i % 2 ? 0.34 : 0.12), s * 0.66]; pos.push(...A, ...B, ...C, ...B, ...A, ...C); }
      const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); b.add(b.place(g, X, 0, Z), green, 'solid');
      b.add(b.place(new THREE.ConeGeometry(0.035, h, 3, 1, true), X, h / 2 - 0.05, Z), green, 'solid'); b.add(b.place(new THREE.ConeGeometry(0.05, 0.34, 4, 1, true), X, h + 0.02, Z), '#cdb46a', 'solid');
      if (random() < 0.3) b.add(b.place(new THREE.ConeGeometry(0.05, 0.26, 4).rotateZ(0.4), X + 0.06, h * 0.5, Z), '#e0bc4a', 'solid');
    }
    b.apart = '';
  },
  pumpkins(b, t) {
    for (let i = 0; i < t.count; i++) {
      const x = (random() - 0.5) * (t.w - 2), z = (Math.floor(random() * 9) - 4) * (t.d - 4) / 8 + (random() - 0.5) * 0.8, r = 0.17 + random() * 0.2; for (const s of [-1, 0, 1]) b.blob(x + s * r * 0.45, r * 0.7 - 0.04, z, r * 0.68, r * 0.78, r, s ? '#d9782a' : '#e08a34');
      b.box(x, r * 1.4 - 0.05, z, 0.04, 0.1, 0.04, '#5f7a35', deco); for (let k = 0; k < 3; k++) b.blob(x + Math.cos(i + k * 2) * r * 1.7, 0.05, z + Math.sin(i + k * 2) * r * 1.7, 0.2, 0.06, 0.16, k % 2 ? '#5c8437' : '#4f7532'); if (r > 0.3) b.collide(x, 0, z, r * 1.6, r * 1.5, r * 1.6);
    }
  },
  // Two wooden ramps back to back with a gap between them. Colliders with 'slope' are higher at one end
  bikejump(b, t) {
    const { w, l, h, gap, run } = t, long = Math.hypot(l, h), tilt = Math.atan2(h, l); let n = 0;
    const strip = (x0, x1, k, y, color) => b.flat([[x0, -k], [x0 + 0.6, k * 0.9], [x1 - 0.8, k], [x1, -k * 0.8]].map(([x, z]) => b.spot(x, z)), y, color, { look: 'earth' }), end = gap / 2 + l; strip(-end - run, end + run, w * 0.42, -0.04, '#93774d'); strip(-end - run + 1, end + run - 1.4, w * 0.24, -0.034, '#a98b5e');
    for (const s of [-1, 1]) {
      const mid = s * (gap / 2 + l / 2), put = (g, color) => b.add(b.place(g.rotateZ(-s * tilt), mid, h / 2, 0), color, 'solid'), boards = Math.round(long / 0.3);
      for (let i = 0; i < boards; i++) put(new THREE.BoxGeometry(long / boards - 0.015, 0.05, w - (i * 7 % 3) * 0.03).translate((i + 0.5) / boards * long - long / 2, -0.025, 0), ['#b08a5c', '#a37e51', '#b99669', '#9a764b'][n++ * 5 % 4]);
      for (const z of [-1, 1]) { put(new THREE.BoxGeometry(long, 0.14, 0.07).translate(0, -0.11, z * (w / 2 - 0.12)), '#7d5a3a'); for (const k of [0.1, 0.55]) { const x = s * (gap / 2 + l * k), y = h * (1 - k) - 0.12; b.box(x, -0.06, z * (w / 2 - 0.12), 0.1, y + 0.06, 0.1, '#7d5a3a', deco); } }
      b.box(s * (gap / 2 + 0.1), h * 0.45, 0, 0.05, 0.12, w - 0.3, '#7d5a3a', deco); b.box(s * (gap / 2 + 0.05), h - 0.14, 0, 0.06, 0.1, w, '#d8433a', deco);
      const [x, z] = b.spot(mid, 0), [ax, az] = b.spot(mid - s, 0), up = Math.round(ax - x + az - z), side = Math.abs(ax - x) > 0.5, W = (side ? l : w) / 2, D = (side ? w : l) / 2; b.colliders.push({ x0: x - W, x1: x + W, z0: z - D, z1: z + D, y0: 0, y1: h, slope: up, axis: side ? 'x' : 'z' });   // slope: which way is up
    }
  },
  woodsign(b, t) { for (const x of [-0.72, 0.72]) b.box(x, -0.06, 0, 0.1, 1.55, 0.1, 'wood'); b.box(0, 0.8, 0.03, 1.9, 0.72, 0.05, '#7d5a3a', deco); b.sign(0, 1.16, 0.062, 1.8, 0.62, t.text, { bg: '#8a6744', fg: '#f3ead2' }); },
  rowboat(b) {
    const side = (s, x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), g = new THREE.BoxGeometry(0.05, 0.42, L + 0.04).rotateZ(-s * 0.3).rotateY(Math.atan2(x1 - x0, z1 - z0)); b.add(b.place(g, (x0 + x1) / 2, 0.2, (z0 + z1) / 2), '#b9b2a0', 'solid'); };
    for (const s of [-1, 1]) { side(s, s * 0.5, 1.25, s * 0.62, 0); side(s, s * 0.62, 0, s * 0.42, -0.9); side(s, s * 0.42, -0.9, 0, -1.55); }
    b.box(0, 0.0, 1.25, 1, 0.42, 0.06, '#b9b2a0', deco); b.box(0, 0, 0.1, 0.95, 0.05, 2.2, '#8a7658', deco); for (const z of [0.6, -0.4]) b.box(0, 0.24, z, 1.1, 0.05, 0.24, '#96734f', deco); b.box(0.25, 0.3, 0.1, 0.05, 0.04, 2, '#96734f', deco); b.box(0.25, 0.3, -0.95, 0.18, 0.03, 0.45, '#96734f', deco); b.collide(0, 0, 0, 1.2, 0.45, 1.6);
  },
  // Someone sits here sometimes
  lawnchair(b) {
    for (const x of [-0.24, 0.24]) { b.box(x, 0, 0.22, 0.03, 0.62, 0.03, '#c9ced0', deco); b.box(x, 0, -0.22, 0.03, 0.9, 0.03, '#c9ced0', deco); b.box(x, 0.6, 0, 0.05, 0.03, 0.5, '#c9ced0', deco); }
    for (let i = 0; i < 5; i++) { b.box(0, 0.4, -0.18 + i * 0.09, 0.46, 0.015, 0.075, i % 2 ? '#eef0ee' : '#3f8a6a', deco); b.box(0, 0.47 + i * 0.09, -0.21, 0.46, 0.075, 0.015, i % 2 ? '#eef0ee' : '#3f8a6a', deco); } b.collide(0, 0, 0, 0.5, 0.45, 0.5);
  },
};
