// The barn and the things in it. Where they stand is in data/layout-barn.js. The light inside is in daylight.js.
import * as THREE from './three.js';

const no = { solid: false };
let seed = 23; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = l => l[Math.floor(random() * l.length)];
const PLANK = ['#7d5c3f', '#86643f', '#735239', '#8d6b48'], RUST = ['#7c4029', '#8a4a2f', '#6e3825', '#96583a', '#83452c'], WHITE = ['#c9c5b8', '#bdb9ac', '#d2cfc3'], OLD = ['#6b4035', '#75483b', '#5f3a31', '#7a5145'];

// A flat piece through four corners. The side you see: corners go around counterclockwise
function sheet(b, corners, color) {
  const [p, q, r, s] = corners, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...p, ...q, ...r, ...p, ...r, ...s], 3)); g.computeVertexNormals(); b.add(b.place(g, 0, 0, 0), color, 'solid');
}
const beam = (b, [x0, y0, z0], [x1, y1, z1], w, h, color) => { const A = new THREE.Vector3(x0, y0, z0), B = new THREE.Vector3(x1, y1, z1), L = A.distanceTo(B), g = new THREE.BoxGeometry(w, h, L).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), B.clone().sub(A).normalize())); const m = A.add(B).multiplyScalar(0.5); b.add(b.place(g, m.x, m.y, m.z), color, 'solid'); };

// The door of a stall. q: -1 on the left side of the aisle, 1 on the right
export function stallDoor(b, x, z, q, w, color) {
  b.box(x, 0.06, z, 0.04, 1.2, w - 0.16, color, no); for (const y of [0.04, 1.24, 2.1]) b.box(x, y, z, 0.07, 0.1, w, '#94703f', no); for (const e of [-1, 1]) b.box(x, 0.04, z + e * (w / 2 - 0.05), 0.07, 2.16, 0.1, '#94703f', no);
  for (let k = -w / 2 + 0.15; k < w / 2 - 0.1; k += 0.115) b.box(x, 1.34, z + k, 0.018, 0.78, 0.018, '#8d9294', no); b.box(x - q * 0.055, 1.1, z + w / 2 - 0.14, 0.05, 0.05, 0.22, '#4a4f52', no);
}

export const barnProps = {
  horsebarn(b, t) {
    b.apart = 'barn'; const hw = t.w / 2, hd = t.d / 2, s = (t.ridge - t.eave) / hw, top = x => t.eave + (hw - Math.abs(x)) * s, ha = t.aisle / 2, dw = t.door / 2, bays = t.left.length, bay = (t.d - 0.4) / bays, at = i => hd - 0.2 - i * bay;
    // Floors: concrete down the middle, dirt and straw in the stalls
    b.box(0, -0.2, 0, t.aisle + 0.2, 0.175, t.d + 1.2, '#a39a8c', { solid: false, look: 'earth' });
    for (const q of [-1, 1]) b.box(q * (ha + hw) / 2, -0.2, 0, hw - ha, 0.17, t.d - 0.1, '#8f7646', { solid: false, look: 'earth' });
    for (let i = 0; i < 26; i++) { const x = (random() - 0.5) * 3, z = (random() - 0.5) * t.d * 0.95, r = 0.1 + random() * 0.3; b.flat(Array.from({ length: 7 }, (_, k) => [b.ox + x + Math.cos(k * 0.9) * r * (1 + random()), b.oz + z + Math.sin(k * 0.9) * r * (0.7 + random() * 0.5)]), -0.018, pick(['#7b7164', '#857a6b', '#6f6252'])); }

    // ---- Roof: rusty panels, a few newer gray ones, dark boards underneath ----
    for (const q of [-1, 1]) {
      const X = k => q * (hw + 0.4) * k, Y = k => t.ridge + 0.06 - (hw + 0.4) * k * s; let color = '';
      for (let i = 0, n = Math.round((t.d + 0.6) / 0.24), step = (t.d + 0.6) / n; i < n; i++) {
        const z0 = hd + 0.3 - i * step, z1 = z0 - step, up = i % 2 ? 0.022 : 0, gray = q > 0 && (i / n > 0.2 && i / n < 0.27 || i / n > 0.3 && i / n < 0.33) || Math.abs(i / n - 0.55) < 0.006; if (i % 4 === 0) color = pick(RUST);
        for (const [a, c] of [[0, 0.34], [0.34, 0.7], [0.7, 1]]) { const tone = new THREE.Color(gray ? '#8f9a9e' : random() < 0.13 ? '#b08a66' : color).offsetHSL(0, 0, (i % 2 ? 0.015 : -0.015) + (random() - 0.5) * 0.035), k = [[X(a), Y(a) + up, z0], [X(c), Y(c) + up, z0], [X(c), Y(c) + up, z1], [X(a), Y(a) + up, z1]]; sheet(b, q > 0 ? k : k.reverse(), tone); }
      }
      sheet(b, (q > 0 ? k => k.reverse() : k => k)([[0, t.ridge - 0.02, hd], [q * hw, t.eave - 0.02, hd], [q * hw, t.eave - 0.02, -hd], [0, t.ridge - 0.02, -hd]]), '#5d4632');
      sheet(b, (q > 0 ? k => k.reverse() : k => k)([[q * hw, t.eave - 0.05, hd + 0.3], [q * (hw + 0.4), t.eave - 0.12, hd + 0.3], [q * (hw + 0.4), t.eave - 0.12, -hd - 0.3], [q * hw, t.eave - 0.05, -hd - 0.3]]), '#5d4632');
      beam(b, [0, t.ridge + 0.08, hd + 0.3], [q * (hw + 0.4), t.eave - 0.06, hd + 0.3], 0.05, 0.16, '#d8d9d6'); beam(b, [0, t.ridge + 0.05, -hd - 0.28], [q * (hw + 0.4), t.eave - 0.09, -hd - 0.28], 0.05, 0.14, '#8d8674');
      for (let k = 0; k < 4; k++) b.collide(q * hw * (k + 0.5) / 4, top(hw * (k + 1) / 4) - 0.02, 0, hw / 4, 0.5, t.d);
    }
    b.box(0, t.ridge + 0.03, hd * 0.55, 0.34, 0.05, t.d * 0.45, '#d9dcd9', no); b.box(0, t.ridge + 0.03, -hd * 0.45, 0.34, 0.05, t.d * 0.55, '#7f4630', no);
    b.tube(0, 2.95, hd + 0.12, 0.045, 1.9, '#6f5a45', { ...no, sides: 6 }); b.tube(0, 4.7, hd + 0.12, 0.022, 2.5, '#c3c9cc', { ...no, sides: 5 });

    // ---- Front: gray metal, two windows, and big doors that slide on a rail ----
    for (let y = 0, i = 0; y < t.ridge - 0.08; y += 0.115, i++) {
      const wide = y + 0.115 <= t.eave ? hw : Math.max(0.05, (t.ridge - y - 0.1) / s), c = i % 3 === 2 ? '#6b757c' : i % 3 ? '#8c969c' : '#98a2a7', put = (x0, x1) => x1 - x0 > 0.03 && b.box((x0 + x1) / 2, y, hd - 0.04, x1 - x0, 0.115, i % 3 === 2 ? 0.06 : 0.08, c, no);
      if (y < 2.6) { put(-wide, -dw); put(dw, wide); } else put(-wide, wide);
    }
    for (const q of [-1, 1]) {
      b.collide(q * (dw + hw) / 2, 0, hd - 0.04, hw - dw, 2.6, 0.12);
      const w = 2.15, x = q * (dw + w / 2 - 0.02); for (let i = 0; i < 22; i++) b.box(x, 0.05 + i * 0.12, hd + 0.09, w, 0.12, i % 3 === 2 ? 0.04 : 0.06, ['#a2abb0', '#949da3', '#747e85'][i % 3], no); b.box(x - q * (w / 2 - 0.02), 0.05, hd + 0.13, 0.06, 2.62, 0.05, '#7a848a', no); b.box(x - q * (w / 2 - 0.16), 1.1, hd + 0.16, 0.04, 0.3, 0.05, '#4a5055', no);
      const X = q * 4.72; b.box(X, 1.0, hd + 0.02, 0.92, 1.34, 0.06, '#e4e6e4', no); for (const y of [1.06, 1.7]) b.box(X, y, hd + 0.045, 0.78, 0.58, 0.03, '#39463f', no); b.box(X + 0.1, 1.76, hd + 0.062, 0.4, 0.4, 0.01, '#6d8172', no);
    }
    b.box(0, 2.7, hd + 0.1, 7.6, 0.09, 0.09, '#b4bcc0', no); for (let i = -3; i < 4; i++) b.box(i * 1.2, 2.72, hd + 0.05, 0.06, 0.12, 0.12, '#7a848a', no);

    // ---- Back: old red boards around a pale timber frame ----
    for (let x = -hw; x < hw - 0.01; x += 0.29) { const m = x + 0.145, h = top(m) - 0.03, c = pick(OLD); if (Math.abs(m) > dw + 0.05) b.box(m, -0.02, -hd + 0.04, 0.285, h, 0.06, c, no); else b.box(m, 2.85, -hd + 0.04, 0.285, h - 2.85, 0.06, c, no); }
    for (const q of [-1, 1]) { b.collide(q * (dw + hw) / 2, 0, -hd + 0.04, hw - dw, 2.7, 0.12); for (const z of [-0.03, 0.1]) b.box(q * (dw + 0.17), -0.02, -hd + z, 0.34, 2.95, 0.07, '#a9a48a', no); }
    for (const z of [-0.04, 0.11]) b.box(0, 2.66, -hd + z, t.door + 0.7, 0.32, 0.08, '#b1ac92', no);
    b.tube(0.25, 3.12, -hd - 0.24, 0.09, 0.3, '#8f979a', { ...no, axis: 'z', top: 0.15 }); b.box(4, 1.45, -hd - 0.005, 0.24, 0.32, 0.03, '#d2cfc3', no); b.box(4, 1.52, -hd - 0.025, 0.09, 0.16, 0.02, '#2b2a28', no);

    // ---- Long walls ----
    for (const q of [-1, 1]) {
      for (let i = 0, n = Math.round(t.d / 0.5); i < n; i++) b.box(q * hw, -0.02, hd - (i + 0.5) * t.d / n, 0.07, t.eave + 0.02, t.d / n - 0.012, pick(OLD), no); b.collide(q * hw, 0, 0, 0.12, t.eave, t.d);
      for (let i = 0; i < bays; i += 2) { const z = at(i + 0.5); b.box(q * hw, 1.45, z, 0.13, 0.62, 0.95, '#a9a48a', no); b.box(q * hw, 1.51, z, 0.15, 0.5, 0.82, '#a9c0c2', no); }
    }

    // ---- Posts, beams, wires, and what is left of the insulation ----
    for (let i = 0; i <= bays; i++) {
      const z = at(i); for (const q of [-1, 1]) { b.box(q * ha, -0.02, z, 0.14, top(ha), 0.14, '#6f5238', no); if (i % 2 === 0) beam(b, [q * ha, 2.35, z], [q * (ha - 0.75), 3.1, z], 0.08, 0.1, '#7a5b3e'); b.box(q * (hw + ha) / 2, 2.32, z, hw - ha, 0.1, 0.07, '#6a4f37', no); beam(b, [0, t.ridge - 0.1, z], [q * hw, t.eave - 0.1, z], 0.07, 0.13, '#6a4f37'); }
      b.box(0, 3.06, z, t.aisle, 0.13, 0.07, '#705339', no);
    }
    for (const q of [-1, 1]) { b.box(q * ha, 2.32, 0, 0.12, 0.2, t.d - 0.3, '#7c5c3e', no); for (const x of [0.9, 2.9, 4.4]) b.box(q * x, top(x) - 0.13, 0, 0.06, 0.08, t.d - 0.2, '#64492f', no); beam(b, [q * 1.1, 3.3, hd - 0.5], [q * 0.7, 3.2, -hd + 0.5], 0.018, 0.018, '#d5d2c6'); }
    for (let i = 0; i < 150; i++) { const x = (random() - 0.5) * 9.5, z = (random() - 0.5) * (t.d - 1), h = 0.08 + random() * 0.28, w = 0.06 + random() * 0.3, y = top(x) - 0.05, r = random() * 3; const c = Math.cos(r) * w, e = Math.sin(r) * w, k = [[x - c, y, z - e], [x + c, y, z + e], [x + c * 0.6 + 0.05, y - h, z + e * 0.5], [x - c * 0.4, y - h * 0.6, z - e]], tone = pick(['#d8d2bf', '#c4b797', '#a98f68', '#cfc8b4']); sheet(b, k, tone); sheet(b, [...k].reverse(), tone); }
    for (let i = 0; i < 4; i++) { const z = hd - (i + 0.5) * t.d / 4; b.tube(0, 2.98, z, 0.008, 0.6, '#3a3632', { ...no, sides: 4 }); b.tube(0, 2.9, z, 0.09, 0.1, '#4a4f50', { ...no, sides: 6, top: 0.04 }); b.box(0, 2.66, z, 0.13, 0.03, 0.13, '#4a4f50', no); b.add(b.place(new THREE.CylinderGeometry(0.055, 0.065, 0.22, 8), 0, 2.79, z), '#ffdf9e', 'glow'); }

    // ---- Both sides of the aisle ----
    for (const q of [-1, 1]) {
      const key = q < 0 ? 'left' : 'right', X = q * ha, turn = q < 0 ? 1 : 3, face = d => X - q * d;   // face: how far out into the aisle
      t[key].forEach((what, i) => {
        const z0 = at(i), z1 = at(i + 1), m = (z0 + z1) / 2;
        if (what !== 'open' || t[key][i + 1] !== 'open') { const h = what === 'shut' ? 2.3 : 1.95; for (let k = 0; k < 6; k++) b.box((X + q * hw) / 2, k * h / 6, z1, hw - ha - 0.1, h / 6 - 0.012, 0.05, pick(PLANK), no); b.collide((X + q * hw) / 2, 0, z1, hw - ha, h, 0.08); }
        if (what === 'open') return;
        if (what === 'shut') { for (let k = 0; k < 11; k++) b.box(X, k * 0.21, m, 0.05, 0.2, bay - 0.14, k > 8 ? pick(PLANK) : pick(WHITE), no); b.collide(X, 0, m, 0.1, 2.3, bay); if (i % 2 === 0) { b.box(face(0.05), 1.2, m + 0.6, 0.06, 0.34, 0.22, '#6a6f70', no); b.tube(face(0.13), 1.0, m - 0.7, 0.13, 0.13, '#22252a', { ...no, sides: 8 }); } else for (let k = 0; k < 4; k++) { b.box(face(0.05), 1.72, m - 0.9 + k * 0.5, 0.07, 0.03, 0.03, '#8f979a', no); if (k % 2) b.box(face(0.08), 0.95, m - 0.9 + k * 0.5, 0.03, 0.78, 0.09, ['#7a4a2c', '#3a3a40'][k >> 1], no); else b.add(b.place(new THREE.TorusGeometry(0.15, 0.022, 5, 12).rotateY(Math.PI / 2), face(0.07), 1.56, m - 0.9 + k * 0.5), ['#6d4526', '#3f6fa8'][k >> 1], 'solid'); } return; }
        // A stall: boards below, bars above, and a door that slides to the side
        const ajar = t.ajar[key].includes(i), door = 1.7, zd = z1 + 0.1 + door / 2, za = (z0 - 0.07 + z1 + 0.1 + door) / 2, wa = z0 - 0.07 - (z1 + 0.1 + door);
        for (let k = 0; k < 6; k++) b.box(X, k * 0.21, za, 0.05, 0.2, wa, pick(PLANK), no); b.collide(X, 0, za, 0.1, 2.2, wa); b.box(X, 1.26, za, 0.09, 0.09, wa, '#8f6a43', no); b.box(X, 2.22, m, 0.09, 0.1, bay - 0.14, '#8f6a43', no);
        for (let z = za - wa / 2 + 0.06; z < za + wa / 2; z += 0.115) b.box(X, 1.35, z, 0.018, 0.88, 0.018, '#8d9294', no);
        b.box(face(0.035), 0.75, za + wa * 0.25, 0.03, 0.34, 0.26, '#7d8486', no);
        const D = ajar ? zd + door * 0.94 : zd, dx = face(0.085); if (t.loose !== key + i) stallDoor(b, dx, D, q, door, pick(['#a8745a', '#b07e62', '#9c6b50']));
        if (!ajar) b.collide(X, 0, zd, 0.12, 2.2, door); else b.collide(dx, 0, D, 0.08, 2.2, door);
        const name = t.names[key][i]; if (name) { const two = Array.isArray(name); b.sign(face(ajar ? 0.14 : 0.05), 1.62, za + (ajar ? 0.25 : 0), Math.min(1.25, wa * 0.72), two ? 0.34 : 0.2, name, { bg: '#d9cba4', fg: '#3b2a1c', turn }); }
        for (let k = 0; k < 16; k++) { const x = q * (ha + 0.4 + random() * (hw - ha - 0.8)), z = z1 + 0.4 + random() * (bay - 0.8); b.add(b.place(new THREE.BoxGeometry(0.4, 0.012, 0.03).rotateY(random() * 3), x, -0.02 + random() * 0.03, z), pick(['#d2b260', '#c09c48', '#e0c67c']), 'solid'); }
        b.tube(q * (hw - 0.35), 0, z0 - 0.45, 0.17, 0.34, pick(['#2f5f8a', '#22252a', '#8a2f2f']), { ...no, sides: 9, top: 0.2 });
        if (i === 5 && q < 0) { b.tube(face(0.42), -0.02, zd, 0.12, 0.08, '#d8d9d6', { ...no, sides: 10, top: 0.17 }); b.tube(face(0.42), 0.05, zd, 0.14, 0.01, '#cbb68c', { ...no, sides: 10 }); }   // his oatmeal
      });
    }
    b.tube(-1.5, -0.02, hd - 9, 0.26, 0.75, '#2c2f33', { sides: 10, top: 0.3 });
    for (const e of [-1, 1]) for (const f of [-1, 1]) beam(b, [1.45 + f * 0.16, 0, -hd + 4 + e * 0.3], [1.45 - f * 0.12, 0.58, -hd + 4 + e * 0.3], 0.05, 0.05, '#b3262b'); b.box(1.45, 0.42, -hd + 4, 0.1, 0.07, 0.75, '#b3262b', no); b.collide(1.45, 0, -hd + 4, 0.4, 0.6, 0.7);   // the red stand
    b.apart = '';
  },
  strawbales(b, t) { for (let r = 0; r < t.rows; r++) for (let c = 0; c < t.cols - r; c++) for (const k of [0, 1]) { const x = (k - 0.5) * 0.98, z = (c - (t.cols - r - 1) / 2) * 0.55 + (random() - 0.5) * 0.05; b.box(x, r * 0.42 - 0.03, z, 0.94, 0.41, 0.52, pick(['#c9a652', '#bd9a48', '#d2b160']), no); for (const e of [-0.22, 0.22]) b.box(x + e, r * 0.42 - 0.025, z, 0.02, 0.415, 0.53, '#8f7434', no); } b.collide(0, 0, 0, 1.95, t.rows * 0.42 - 0.03, t.cols * 0.55); },
  quad(b) {
    for (const x of [-0.42, 0.42]) for (const z of [-0.6, 0.58]) { b.tube(x, 0, z, 0.27, 0.22, '#1f2023', { ...no, axis: 'x', sides: 12 }); b.tube(x, 0.16, z, 0.11, 0.24, '#8f979a', { ...no, axis: 'x', sides: 8 }); }
    b.box(0, 0.3, 0, 0.36, 0.3, 1.2, '#26282b', no); b.box(0, 0.6, 0.18, 0.34, 0.16, 0.66, '#1b1c1e', no); b.box(0, 0.58, -0.32, 0.36, 0.22, 0.42, '#b3262b', no); for (const z of [-0.62, 0.6]) b.box(0, 0.6, z, 1.06, 0.06, 0.56, '#b3262b', no); for (const z of [-0.68, 0.72]) for (const x of [-0.3, -0.1, 0.1, 0.3]) b.box(x, 0.72, z, 0.025, 0.025, 0.44, '#2b2d30', no);
    b.box(0, 0.8, -0.4, 0.05, 0.22, 0.05, '#26282b', no); b.box(0, 1.0, -0.4, 0.78, 0.04, 0.04, '#26282b', no); for (const x of [-0.24, 0.24]) b.box(x, 0.52, -0.92, 0.14, 0.09, 0.04, '#e9e6d4', no); b.collide(0, 0, 0, 1.1, 0.85, 1.7);
  },
  scooter(b) {
    for (const z of [-0.62, 0.55]) { b.tube(0, 0, z, 0.22, 0.11, '#1c1d20', { ...no, axis: 'x', sides: 12 }); b.tube(0, 0.12, z, 0.1, 0.13, '#8f979a', { ...no, axis: 'x', sides: 8 }); }
    b.box(0, 0.2, -0.02, 0.3, 0.07, 0.55, '#26282b', no); b.box(0, 0.26, 0.42, 0.28, 0.36, 0.6, '#22242a', no); b.box(0, 0.62, 0.36, 0.28, 0.1, 0.66, '#141517', no); b.box(0, 0.24, -0.4, 0.34, 0.6, 0.1, '#9c2028', no); b.box(0, 0.8, -0.46, 0.2, 0.2, 0.14, '#22242a', no); b.box(0, 0.96, -0.42, 0.62, 0.035, 0.035, '#26282b', no); b.collide(0, 0, 0, 0.5, 0.75, 1.4);
  },
  trough(b) { b.add(b.place(new THREE.CylinderGeometry(1, 0.94, 0.62, 18, 1, true).scale(1.05, 1, 0.62), 0, 0.27, 0), '#33383c', 'solid'); b.add(b.place(new THREE.TorusGeometry(1, 0.04, 5, 20).rotateX(Math.PI / 2).scale(1.05, 1, 0.62), 0, 0.58, 0), '#454b50', 'solid'); b.add(b.place(new THREE.CylinderGeometry(0.98, 0.98, 0.02, 18).scale(1.05, 1, 0.62), 0, 0.47, 0), '#4f8087', 'solid'); b.collide(0, 0, 0, 2.1, 0.6, 1.25); },
  // A galvanized farm gate. lean: leaning against a wall
  farmgate(b, t) {
    const L = 3.3, tilt = t.lean ? 0.2 : 0, on = (x, y) => [x, y, tilt * (1.35 - y)], c = i => i % 3 ? '#a3adb1' : '#97806a';
    for (let i = 0; i < 5; i++) beam(b, on(-L / 2, 0.12 + i * 0.29), on(L / 2, 0.12 + i * 0.29), 0.045, 0.09, c(i)); for (const x of [-L / 2, -0.2, L / 2]) beam(b, on(x, 0), on(x, 1.36), 0.05, 0.08, '#9aa4a8'); beam(b, on(-L / 2, 0.15), on(-0.2, 1.25), 0.04, 0.07, '#9aa4a8'); beam(b, on(L / 2, 0.15), on(-0.2, 1.25), 0.04, 0.07, '#9a8570'); b.collide(0, 0, 0.12, L, 1.3, 0.3);
  },
  feedcart(b) {
    for (const x of [-0.3, 0.3]) { b.tube(x, 0, 0.28, 0.17, 0.09, '#232427', { ...no, axis: 'x', sides: 10 }); beam(b, [x * 0.8, 0.12, -0.5], [x * 0.8, 0.95, 0.85], 0.035, 0.035, '#b8b7ae'); beam(b, [x * 0.8, 0.1, -0.55], [x * 0.8, 0.16, 0.3], 0.035, 0.035, '#b8b7ae'); } b.box(0, 0.93, 0.85, 0.5, 0.035, 0.035, '#b8b7ae', no); b.box(0, 0.1, -0.2, 0.46, 0.03, 0.7, '#a8a79e', no);
    for (let i = 0; i < 2; i++) { b.blob(0, 0.24 + i * 0.17, -0.2, 0.3, 0.1, 0.44, i ? '#ece9df' : '#dcd8cb'); b.box(0, 0.32 + i * 0.17, -0.2, 0.3, 0.012, 0.34, '#3d62a8', no); } b.collide(0, 0, 0, 0.7, 0.55, 1.1);
  },
  stones(b) { for (let i = 0; i < 8; i++) b.box(-1.5 + i * 0.42 + random() * 0.08, -0.06, random() * 0.12, 0.34, 0.12 + random() * 0.07, 0.22, pick(['#9a968c', '#87837a', '#aaa69b']), no); b.tube(-0.1, -0.05, 0.4, 0.08, 0.85, '#7a5f45', { ...no, sides: 7 }); },
};
