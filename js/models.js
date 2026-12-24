// Cars, and the small things people buy. Each one is a single mesh so it is cheap to draw.
import * as THREE from './three.js';
import { Builder } from './builder.js';
import { dayMaterial } from './daylight.js';

const deco = { solid: false }, paint = dayMaterial(new THREE.MeshLambertMaterial({ vertexColors: true }));

// Everything the callback builds becomes one mesh
export function merged(make) {
  const b = new Builder({}); make(b);
  return new THREE.Mesh(b.buckets['-1|solidfalse'].geometry(), paint);
}

export const carSize = { length: 4.3, width: 1.7 };

// Headlights, tail lights and the light they throw on the road, for after dark
export const lampLook = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const makeLamps = (hx = 0.6, hw = 0.17, hy = 0.55) => {
  const pos = [], col = [];
  const quad = (points, colors) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...points[i]); col.push(...colors[i]); } };
  for (const s of [-1, 1]) {
    const lamp = (x, z, w, turn, c, y = 0.55) => { const p = [[x - w * turn, y, z], [x + w * turn, y, z], [x + w * turn, y + 0.15, z], [x - w * turn, y + 0.15, z]]; quad(p, [c, c, c, c]); };
    lamp(s * hx, -2.19, hw, -1, [1, 0.95, 0.75], hy); lamp(s * 0.62, 2.19, 0.15, 1, [0.9, 0.05, 0.05]);
    const on = [0.5, 0.46, 0.34], off = [0, 0, 0];
    quad([[s * 0.6 - 0.3, 0.05, -2.2], [s * 0.6 + 0.3, 0.05, -2.2], [s * 0.9 + 1.2, 0.05, -8.5], [s * 0.9 - 1.2, 0.05, -8.5]], [on, on, off, off]);
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
};

// A closed body made of rings, bottom first: [height at the front, height at the back, front z, back z, half width]
function hull(b, color, rings) {
  const at = ([f, k, z0, z1, w]) => [[-w, f, z0], [w, f, z0], [w, k, z1], [-w, k, z1]], pos = [], face = (p, q, r, s) => pos.push(...p, ...q, ...r, ...p, ...r, ...s);
  rings.slice(1).forEach((ring, i) => { const lo = at(rings[i]), hi = at(ring); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; face(lo[k], hi[k], hi[n], lo[n]); } });
  const top = at(rings.at(-1)); face(top[0], top[3], top[2], top[1]);
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); b.add(g, color, 'solid');
}
// The same bar on both sides, between two points
function bars(b, color, [x0, y0, z0], [x1, y1, z1], w = 0.08) {
  for (const s of [-1, 1]) {
    const p = new THREE.Vector3(s * x0, y0, z0), q = new THREE.Vector3(s * x1, y1, z1), g = new THREE.BoxGeometry(0.05, w, p.distanceTo(q));
    b.add(g.applyMatrix4(new THREE.Matrix4().lookAt(q, p, new THREE.Vector3(0, 0, -1)).setPosition(p.add(q).multiplyScalar(0.5))), color, 'solid');
  }
}
const wheels = (b, r, arch, rim = '#b9bdc0') => { for (const x of [-1, 1]) for (const z of [-1.35, 1.35]) { if (arch) b.tube(x * 0.765, -0.06, z, r + 0.04, 0.2, '#1a1b1e', { solid: false, axis: 'x', sides: 16 }); b.tube(x * 0.78, 0, z, r, 0.22, '#1d1e22', { solid: false, axis: 'x', sides: 16 }); b.tube(x * 0.8, r - 0.6 * r, z, r * 0.6, 0.2, rim, { solid: false, axis: 'x', sides: 10 }); } };
const both = (b, x, ...rest) => { for (const s of [-1, 1]) b.box(s * x, ...rest, deco); };

// The friends' own cars
const special = {
  // A smooth family sedan
  midsize(b, color) {
    const dark = '#1d1e22', seam = '#8f9496';
    hull(b, color, [[0.24, 0.24, -2.05, 2.08, 0.79], [0.4, 0.4, -2.15, 2.15, 0.85], [0.68, 0.74, -2.12, 2.14, 0.85], [0.76, 0.86, -1.96, 2.08, 0.81]]);
    hull(b, '#27323c', [[0.77, 0.83, -1.02, 1.62, 0.735], [1.35, 1.35, -0.25, 0.86, 0.6]]);
    hull(b, color, [[1.33, 1.33, -0.32, 0.93, 0.615], [1.4, 1.4, -0.16, 0.76, 0.52]]);
    bars(b, color, [0.74, 0.77, -1.0], [0.605, 1.36, -0.27]); bars(b, color, [0.74, 0.82, 1.6], [0.605, 1.36, 0.87], 0.12); bars(b, color, [0.735, 0.79, 0.3], [0.61, 1.35, 0.3]);
    for (const z of [-0.78, 0.3, 1.02]) both(b, 0.845, 0.34, z, 0.02, 0.4, 0.014, seam);
    for (const z of [0.12, 0.88]) both(b, 0.85, 0.64, z, 0.03, 0.03, 0.17, seam);
    both(b, 0.9, 0.82, -0.78, 0.16, 0.11, 0.1, color); wheels(b, 0.33, true);
    both(b, 0.6, 0.55, -2.13, 0.36, 0.13, 0.09, '#fff4cf'); both(b, 0.62, 0.55, 2.12, 0.36, 0.15, 0.08, '#c4252b');
    b.box(0, 0.57, -2.14, 0.8, 0.06, 0.05, '#8d9296', deco); b.box(0, 0.3, -2.13, 1.1, 0.2, 0.06, dark, deco); b.box(0, 0.4, 2.13, 0.42, 0.16, 0.06, '#dfe3e0', deco);
  },
  // A pickup with four doors and a short bed
  crewcab(b, color) {
    const dark = '#1d1e22', seam = '#8f9496';
    hull(b, color, [[0.36, 0.36, -2.08, 0.98, 0.8], [0.5, 0.5, -2.14, 0.98, 0.85], [0.86, 0.9, -2.13, 0.98, 0.85], [0.95, 0.98, -2.0, 0.98, 0.79]]);
    hull(b, '#27323c', [[0.95, 0.97, -1.0, 0.97, 0.745], [1.55, 1.55, -0.5, 0.88, 0.65]]);
    hull(b, color, [[1.53, 1.53, -0.56, 0.95, 0.665], [1.61, 1.61, -0.42, 0.84, 0.58]]);
    bars(b, color, [0.75, 0.96, -0.98], [0.655, 1.56, -0.52]); bars(b, color, [0.75, 0.97, 0.14], [0.66, 1.55, 0.14]); bars(b, color, [0.75, 0.97, 0.92], [0.655, 1.55, 0.86], 0.14);
    b.box(0, 0.36, 1.55, 1.6, 0.36, 1.16, color, deco); b.box(0, 0.72, 1.55, 1.5, 0.02, 1.14, '#33363b', deco); both(b, 0.79, 0.5, 1.55, 0.12, 0.5, 1.16, color); b.box(0, 0.5, 2.09, 1.7, 0.5, 0.09, color, deco);
    for (const z of [-0.88, 0.14, 0.96]) both(b, 0.845, 0.44, z, 0.02, 0.46, 0.014, seam);
    for (const z of [-0.02, 0.76]) both(b, 0.85, 0.76, z, 0.03, 0.035, 0.18, dark);
    both(b, 0.93, 0.98, -0.8, 0.17, 0.18, 0.1, dark); both(b, 0.86, 0.32, 0.03, 0.12, 0.05, 1.7, dark); wheels(b, 0.38, true);
    both(b, 0.64, 0.55, -2.13, 0.32, 0.24, 0.06, '#fff4cf'); both(b, 0.78, 0.55, 2.11, 0.14, 0.3, 0.07, '#c4252b');
    b.box(0, 0.54, -2.13, 0.94, 0.28, 0.05, dark, deco); for (const y of [0.6, 0.7]) b.box(0, y, -2.16, 0.94, 0.03, 0.03, '#c3c8ca', deco);
    b.box(0, 0.34, -2.13, 1.7, 0.14, 0.12, '#b4babd', deco); b.box(0, 0.36, 2.14, 1.7, 0.12, 0.1, '#b4babd', deco); b.box(0, 0.6, 2.14, 0.42, 0.16, 0.02, '#dfe3e0', deco);
    // His boat tools
    b.box(0, 0.86, 1.22, 1.44, 0.24, 0.34, '#b9bfc3', deco); b.box(0, 1.1, 1.22, 1.48, 0.03, 0.38, '#8d9296', deco);
    b.box(-0.3, 0.74, 1.66, 0.36, 0.5, 0.32, '#27323c', deco); b.box(-0.3, 1.24, 1.64, 0.26, 0.09, 0.4, '#d8702e', deco); b.tube(0.34, 0.74, 1.74, 0.14, 0.36, '#c4252b', { solid: false });
  },
  // A small upright hatchback with a tall roof
  hatch(b, color, open) {
    const dark = '#1d1e22', seam = '#7b8185';
    hull(b, color, [[0.27, 0.27, -1.88, 1.8, 0.79], [0.42, 0.42, -1.97, 1.88, 0.85], [0.84, 0.94, -1.96, 1.88, 0.85], [0.97, 1.05, -1.8, 1.85, 0.79]]);
    if (open) { hull(b, '#27323c', [[0.97, 1.01, -1.2, 0.08, 0.75], [1.64, 1.63, -0.62, 0.08, 0.69]]); b.box(0, 1.02, 0.95, 1.46, 0.04, 1.72, '#3a3d42', deco); }   // the back is see-through, so you can see what he brought
    else hull(b, '#27323c', [[0.97, 1.04, -1.2, 1.83, 0.75], [1.64, 1.62, -0.62, 1.72, 0.69]]);
    hull(b, color, [[1.62, 1.6, -0.7, 1.86, 0.705], [1.72, 1.68, -0.52, 1.8, 0.63]]);
    bars(b, dark, [0.755, 0.99, -1.17], [0.695, 1.64, -0.65]); bars(b, dark, [0.755, 1.02, 0.1], [0.7, 1.63, 0.1]); bars(b, color, [0.755, 1.03, open ? 0.62 : 1.22], [0.7, 1.62, open ? 0.62 : 1.3], open ? 0.1 : 0.24);
    bars(b, '#c4252b', [0.73, 1.0, 1.86], [0.68, 1.58, 1.75], 0.11);
    for (const z of [-0.95, 0.1, 1.02]) both(b, 0.845, 0.4, z, 0.02, 0.52, 0.014, seam);
    for (const z of [-0.07, 0.84]) both(b, 0.85, 0.85, z, 0.03, 0.035, 0.17, seam);
    both(b, 0.92, 1.0, -0.98, 0.17, 0.14, 0.1, color); both(b, 0.84, 0.27, 0, 0.05, 0.1, 1.8, dark); wheels(b, 0.37, true);
    both(b, 0.62, 0.55, -1.95, 0.34, 0.24, 0.08, '#fff4cf'); both(b, 0.62, 0.55, 1.87, 0.26, 0.1, 0.06, '#c4252b');
    b.box(0, 0.68, -1.965, 0.86, 0.05, 0.05, dark, deco); b.box(0, 0.3, -1.965, 1.16, 0.24, 0.06, dark, deco); b.box(0, 0.28, 1.87, 1.3, 0.14, 0.06, dark, deco); b.box(0, 0.66, 1.885, 0.42, 0.16, 0.03, '#dfe3e0', deco);
  },
  // A square family SUV: flat hood, body color roof with a rack, black trim along the bottom
  offroad(b, color) {
    const dark = '#1d1e22', seam = '#26402a';
    hull(b, color, [[0.4, 0.4, -2.08, 2.06, 0.79], [0.52, 0.52, -2.12, 2.08, 0.82], [0.86, 0.9, -2.11, 2.08, 0.82], [0.92, 0.96, -2.02, 2.05, 0.77]]);
    hull(b, '#27323c', [[0.92, 0.95, -0.98, 2.02, 0.735], [1.44, 1.44, -0.5, 1.8, 0.65]]);
    hull(b, color, [[1.42, 1.42, -0.56, 1.88, 0.665], [1.5, 1.5, -0.44, 1.8, 0.6]]);
    bars(b, color, [0.74, 0.94, -0.96], [0.655, 1.45, -0.52]); bars(b, color, [0.74, 0.95, 0.1], [0.66, 1.44, 0.1]); bars(b, color, [0.74, 0.95, 0.92], [0.66, 1.44, 0.92], 0.12); bars(b, color, [0.74, 0.95, 1.98], [0.655, 1.44, 1.78], 0.12);
    for (const z of [-0.86, 0.1, 0.9]) both(b, 0.815, 0.46, z, 0.02, 0.44, 0.014, seam);
    for (const z of [-0.06, 0.74]) both(b, 0.82, 0.78, z, 0.03, 0.035, 0.16, dark);
    both(b, 0.82, 0.5, 0, 0.03, 0.08, 1.8, dark);
    for (const s of [-1, 1]) for (const z of [-1.35, 1.35]) { b.box(s * 0.8, 0.75, z, 0.13, 0.05, 0.56, dark, deco); for (const k of [-1, 1]) b.add(new THREE.BoxGeometry(0.13, 0.05, 0.3).rotateX(k * 1.05).translate(s * 0.8, 0.65, z + k * 0.35), dark, 'solid'); }
    both(b, 0.9, 0.95, -0.78, 0.16, 0.14, 0.09, dark); wheels(b, 0.35, true);
    both(b, 0.6, 0.6, -2.1, 0.28, 0.17, 0.05, '#fff4cf'); both(b, 0.77, 0.6, -2.1, 0.06, 0.17, 0.05, '#e08a2c');
    b.box(0, 0.6, -2.1, 0.88, 0.18, 0.045, color, deco); for (let i = -3; i <= 3; i++) b.box(i * 0.115, 0.615, -2.115, 0.06, 0.15, 0.03, dark, deco);
    both(b, 0.72, 0.56, 2.06, 0.17, 0.3, 0.06, '#c4252b'); b.box(0, 0.6, 2.085, 0.42, 0.16, 0.02, '#dfe3e0', deco);
    b.box(0, 0.36, -2.12, 1.66, 0.15, 0.13, dark, deco); b.box(0, 0.36, 2.09, 1.66, 0.15, 0.13, dark, deco);
    both(b, 0.52, 1.54, 0.75, 0.04, 0.04, 1.8, dark); for (const z of [-0.05, 0.75, 1.55]) b.box(0, 1.53, z, 1.04, 0.03, 0.05, dark, deco);
    for (const z of [-0.12, 1.62]) both(b, 0.52, 1.48, z, 0.04, 0.07, 0.05, dark);
  },
};
const lampShape = makeLamps(), lampsFor = { crewcab: makeLamps(0.64, 0.16, 0.6), offroad: makeLamps(0.6, 0.14, 0.61) };

// The front of a car points to -z, just like people
// extra: 'pizza' is a light-up sign on the roof, special types are above
function pizzaSign() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = '#f6e9c8'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#c4252b'; g.fillRect(0, 0, 256, 12); g.fillRect(0, 84, 256, 12);
  g.font = '800 62px Overpass, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PIZZA', 128, 52, 230);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const pos = [], uv = [], a = [-0.42, -0.42 + 0.84], y = [0, 0.32];
  for (const s of [1, -1]) for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { pos.push(s * (0.1 - j * 0.05), 1.42 + y[j], -s * a[i]); uv.push(i, j); }   // read from both sides
  for (const e of [-1, 1]) for (const [x, j] of [[-0.1, 0], [0.1, 0], [0.05, 1], [-0.1, 0], [0.05, 1], [-0.05, 1]]) { pos.push(x, 1.42 + y[j], e * 0.42); uv.push(0.03, 0.2 + j * 0.6); }   // closed ends
  const g2 = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })); m.position.z = 0.2; return m;
}
export function makeCar([type, color, extra]) {
  const glass = '#27323c', dark = '#1d1e22';
  const car = merged(b => {
    if (extra === 'pizza') b.box(0, 1.36, 0.2, 0.3, 0.06, 0.9, '#c4252b', deco);
    if (special[type]) { special[type](b, color, extra === 'open'); return; }
    b.box(0, 0.32, 0, 1.7, 0.5, 4.3, color, deco); b.box(0, 0.24, 0, 1.6, 0.12, 4.1, dark, deco);
    if (type === 'pickup') {
      b.box(0, 0.82, -0.35, 1.56, 0.66, 1.5, glass, deco); b.box(0, 1.44, -0.35, 1.58, 0.07, 1.42, color, deco);
      for (const x of [-1, 1]) for (const z of [-1.07, -0.35, 0.37]) b.box(x * 0.76, 0.82, z, 0.07, 0.64, 0.09, color, deco);
      b.box(0, 0.8, 1.28, 1.42, 0.03, 1.62, '#33363b', deco); for (const x of [-1, 1]) b.box(x * 0.78, 0.8, 1.27, 0.12, 0.26, 1.72, color, deco); b.box(0, 0.8, 2.09, 1.6, 0.26, 0.1, color, deco);
    } else {
      const suv = type === 'suv', z = suv ? 0.45 : 0.2, len = suv ? 2.9 : 2.1, h = suv ? 0.7 : 0.54;
      b.box(0, 0.82, z, 1.52, h, len, glass, deco); b.box(0, 0.82 + h - 0.05, z, 1.54, 0.08, len - 0.16, color, deco);
      for (const x of [-1, 1]) for (const k of [-0.5, 0.06, 0.5]) b.box(x * 0.74, 0.82, z + k * (len - 0.1), 0.07, h, 0.1, color, deco);
    }
    for (const x of [-1, 1]) {
      b.box(x * 0.6, 0.55, -2.16, 0.34, 0.15, 0.03, '#fff4cf', deco); b.box(x * 0.62, 0.55, 2.16, 0.3, 0.15, 0.03, '#c4252b', deco);
      b.box(x * 0.92, 0.86, -0.85, 0.16, 0.12, 0.1, color, deco);
      for (const z of [-1.35, 1.35]) { b.tube(x * 0.78, 0, z, 0.34, 0.22, dark, { solid: false, axis: 'x', sides: 14 }); b.tube(x * 0.8, 0.15, z, 0.19, 0.2, '#b9bdc0', { solid: false, axis: 'x', sides: 10 }); }
    }
    b.box(0, 0.42, -2.17, 0.7, 0.12, 0.02, dark, deco); b.box(0, 0.42, 2.17, 0.42, 0.16, 0.02, '#f3f1e6', deco); b.box(0, 0.3, -2.14, 1.72, 0.12, 0.12, '#8d9296', deco); b.box(0, 0.3, 2.14, 1.72, 0.12, 0.12, '#8d9296', deco);
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 4.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25, depthWrite: false }));
  shadow.position.y = 0.03; car.add(shadow);
  if (extra === 'pizza') car.add(pizzaSign());
  if (extra === 'open') {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.6, 1.66).translate(0, 1.33, 0.93), new THREE.MeshLambertMaterial({ color: '#a9bcc8', transparent: true, opacity: 0.2, depthWrite: false }));
    car.userData.back = new THREE.Group(); car.userData.back.position.set(0, 1.06, 1.22); car.add(car.userData.back, pane);
  }
  car.userData.lamps = new THREE.Mesh(lampsFor[type] ?? lampShape, lampLook); car.userData.lamps.visible = false; car.add(car.userData.lamps);
  return car;
}

// One product, standing on y 0. Returns the mesh and how wide it is
export function makeItem({ shape, color, label = '#f3f1ea' }) {
  const width = { can: 0.08, bottle: 0.09, bag: 0.2, box: 0.16, cup: 0.1, pack: 0.36, dog: 0.18 }[shape];
  const mesh = merged(b => {
    const full = { full: true };
    if (shape === 'can') b.round(0, 0, 0, [[0.034, 0], [0.034, 0.05, color], [0.034, 0.11, label], [0.034, 0.165, color], [0.027, 0.18, '#c3c8cc']], full);
    if (shape === 'bottle') b.round(0, 0, 0, [[0.038, 0], [0.038, 0.06, color], [0.038, 0.14, label], [0.036, 0.19, color], [0.014, 0.25, color], [0.016, 0.285, label]], full);
    if (shape === 'cup') b.round(0, 0, 0, [[0.034, 0], [0.042, 0.05, color], [0.044, 0.09, '#8a5a36'], [0.047, 0.14, color], [0.05, 0.15, '#26282c'], [0.04, 0.165, '#26282c']], full);
    if (shape === 'bag') { b.box(0, 0, 0, 0.19, 0.25, 0.07, color, deco); b.box(0, 0.25, 0, 0.19, 0.02, 0.02, '#f3f1ea', deco); b.box(0, 0.07, 0, 0.12, 0.1, 0.075, label, deco); }
    if (shape === 'dog') { b.box(0, 0, 0, 0.17, 0.045, 0.075, '#e0b070', deco); b.box(0, 0.035, 0, 0.19, 0.03, 0.035, '#a8452f', deco); b.box(0, 0.064, 0, 0.15, 0.006, 0.01, '#e9c63a', deco); }
    if (shape === 'pack') { b.box(0, 0, 0, 0.36, 0.2, 0.24, color, deco); b.box(0, 0.06, 0, 0.24, 0.08, 0.246, label, deco); b.box(0, 0.06, 0, 0.366, 0.08, 0.14, label, deco); }
    if (shape === 'box') { b.box(0, 0, 0, 0.17, 0.3, 0.12, '#b98d5c', deco); b.box(0, 0.3, 0, 0.17, 0.012, 0.12, '#8a6238', deco); }
  });
  return { mesh, width };
}
// Eric's wrench
export const makeWrench = () => merged(b => { b.box(0, 0, 0, 0.035, 0.26, 0.018, '#c3c8cc', deco); b.box(0, 0.24, 0, 0.09, 0.035, 0.022, '#c3c8cc', deco); for (const x of [-0.034, 0.034]) b.box(x, 0.27, 0, 0.024, 0.045, 0.022, '#c3c8cc', deco); b.box(0, -0.02, 0, 0.045, 0.14, 0.028, '#c4252b', deco); });
// A broken bottle: a puddle and pieces of glass, made with the bottle's color
export const makeSmash = color => merged(b => {
  for (const [x, z, r] of [[0, 0, 0.24], [0.2, 0.08, 0.15], [-0.17, 0.12, 0.13], [-0.05, -0.2, 0.12]]) b.tube(x, 0, z, r, 0.004 + r * 0.004, '#8a2f45', { solid: false, sides: 14 });
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.05 + (i * 7 % 11) * 0.034, s = 0.02 + (i * 5 % 4) * 0.012; b.box(Math.cos(a) * r, 0.004, Math.sin(a) * r, s, 0.012 + (i % 3) * 0.014, s * 0.6, i % 4 ? color : '#dfeee8', deco); }
  b.round(0.1, 0.006, -0.05, [[0.038, 0], [0.038, 0.05, color], [0.03, 0.07, color]], { full: true });
});
export const makeBag = () => makeItem({ shape: 'box' }).mesh;
