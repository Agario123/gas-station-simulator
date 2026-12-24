// The body of the antlered thing: a tall dark shape made of a few stiff parts, so it can lean, crouch, tilt its head and breathe.
import * as THREE from './three.js';
import { dayMaterial } from './daylight.js';

const DARK = '#17131a', FUR = '#0f0c12', BONE = '#8d8371', HOOF = '#0a090b', SKULL = '#4a443f';
const up = new THREE.Vector3(0, 1, 0), hollow = new THREE.MeshBasicMaterial({ color: '#eef6dc', fog: false, transparent: true });   // transparent only so they are drawn after the window glass
let haze = null;
// A soft round glow
export function glow(color, size) {
  if (!haze) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, '#ffffffff'); r.addColorStop(0.3, '#ffffff66'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); haze = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haze, color, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); s.renderOrder = 9; return s;
}

// Collects cones and tapered sticks into one shape
function shape() {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  const add = (g, color) => { const n = g.index ? g.toNonIndexed() : g.clone(); n.computeVertexNormals(); c.set(color); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b); g.dispose(); n.dispose(); };
  const s = {
    stick(a, b, r0, r1, color = DARK, sides = 6) {
      const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), way = to.clone().sub(from), g = new THREE.CylinderGeometry(r1, r0, way.length(), sides, 1);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, way.normalize())); const m = from.add(to).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); add(g, color); return s;
    },
    path(points, r0, r1, color, sides) { const n = points.length - 1; for (let i = 0; i < n; i++) s.stick(points[i], points[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, color, sides); return s; },
    lump([x, y, z], [w, h, d], color = DARK) { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(w, h, d); g.translate(x, y, z); add(g, color); return s; },
    done(material) { const g = new THREE.BufferGeometry(); for (const [n, l] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, 3)); const m = new THREE.Mesh(g, material); m.frustumCulled = false; return m; },
  };
  return s;
}

export function makeAntlered() {
  const skin = dayMaterial(new THREE.MeshLambertMaterial({ vertexColors: true })), group = new THREE.Group(), part = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  // Legs like a deer, standing up
  const legs = part(group, 0, 0, 0), leg = [-1, 1].map(s => { const g = part(legs, 0, 1.55, 0); g.add(shape().path([[s * 0.17, 0, 0], [s * 0.25, -0.53, 0.24], [s * 0.21, -1.05, -0.2], [s * 0.22, -1.43, 0.02]], 0.15, 0.045).stick([s * 0.22, -1.55, 0.06], [s * 0.22, -1.4, 0.01], 0.085, 0.045, HOOF).done(skin)); return g; });
  const body = part(group, 0, 1.5, 0), t = shape();
  t.lump([0, 0.02, 0], [0.24, 0.2, 0.19]).stick([0, 0, 0], [0, 0.5, 0.02], 0.16, 0.13).lump([0, 0.68, 0.1], [0.36, 0.42, 0.27]).stick([0, 0.85, 0.12], [0, 1.2, 0.42], 0.15, 0.1);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) t.stick([s * 0.31, 0.5 + i * 0.09, 0.16], [s * 0.05, 0.44 + i * 0.09, 0.36], 0.022, 0.014, '#2a242b', 4);   // ribs
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.24 + (i % 3) * 0.05, y = 1.12 - (i % 5) * 0.12, x = Math.cos(a) * r, z = 0.12 + Math.sin(a) * r * 0.7; t.stick([x, y, z], [x * 1.5, y - 0.3 - (i % 4) * 0.08, z * 1.2 - 0.05], 0.06, 0.004, FUR, 4); }   // ragged fur
  body.add(t.done(skin));
  const arms = [-1, 1].map(s => {
    const arm = part(body, s * 0.34, 0.9, 0.12), a = shape().path([[0, 0, 0], [s * 0.15, -0.68, -0.04]], 0.09, 0.055), fore = part(arm, s * 0.15, -0.68, -0.04), f = shape().path([[0, 0, 0], [0, -0.68, 0.16]], 0.055, 0.035).lump([0, -0.72, 0.17], [0.06, 0.08, 0.045]);
    for (let i = 0; i < 4; i++) f.path([[(i - 1.5) * 0.03, -0.76, 0.18], [(i - 1.5) * 0.06, -0.92, 0.23], [(i - 1.5) * 0.065, -1.1, 0.19]], 0.016, 0.003, FUR, 4);
    arm.add(a.done(skin)); fore.add(f.done(skin)); return { arm, fore, s };
  });
  const head = part(body, 0, 1.24, 0.46), h = shape();
  h.lump([0, 0.02, 0], [0.145, 0.15, 0.19]).stick([0, 0, 0.08], [0, -0.1, 0.47], 0.115, 0.055, SKULL).lump([0, 0.045, 0.12], [0.1, 0.07, 0.15], SKULL).stick([0, -0.1, 0.04], [0, -0.24, 0.36], 0.07, 0.03, FUR);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) h.stick([s * 0.04, -0.09 - i * 0.012, 0.24 + i * 0.05], [s * 0.04, -0.16 - i * 0.012, 0.25 + i * 0.05], 0.011, 0.002, BONE, 4);   // teeth
  for (const s of [-1, 1]) {
    h.stick([s * 0.11, 0.08, -0.06], [s * 0.33, 0.06, -0.16], 0.055, 0.005, FUR, 5);
    const beam = [[s * 0.07, 0.12, -0.04], [s * 0.26, 0.36, -0.2], [s * 0.52, 0.66, -0.2], [s * 0.66, 0.98, -0.02], [s * 0.6, 1.26, 0.16]]; h.path(beam, 0.043, 0.012, BONE, 5);
    for (const [i, x, y, z] of [[1, 0.2, 0.52, 0.12], [1, 0.4, 0.3, -0.42], [2, 0.44, 0.98, -0.06], [2, 0.82, 0.72, -0.34], [3, 0.92, 1.2, -0.1], [3, 0.52, 1.24, -0.12]]) h.stick(beam[i], [s * x, y, z], 0.026, 0.003, BONE, 4);
  }
  head.add(h.done(skin));
  const eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 6), hollow); e.position.set(s * 0.092, 0.055, 0.2); e.frustumCulled = false; e.renderOrder = 9; const g = glow('#a9b88a', 0.17); g.position.z = 0.02; e.add(g); head.add(e); return e; });
  group.visible = false;

  // Up close its face can be seen, however dark it is
  const bare = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }), parts = []; group.traverse(o => { if (o.material === skin) parts.push(o); });
  let time = 0, bend = 0, tilt = 0, pace = 0;
  return {
    group, head,
    eyes(on) { for (const e of eyes) e.visible = on; },
    show(on) { for (const e of eyes) e.visible = true; for (const p of parts) p.material = on ? bare : skin; },
    // stoop: 0 standing, 1 bent down to look through a window. see: how far down it has to look. far: distance, so the eyes can be seen from the trees
    pose(dt, { stoop = 0, see = 0, far = 5, reach = 0, snap = false, walk = 0 }) {
      time += dt; bend += (stoop - bend) * (snap ? 1 : Math.min(1, dt * 3)); tilt += ((far < 9 ? 0.32 : 0.08) * Math.sin(time * 0.33) - tilt) * Math.min(1, dt * 1.5);
      const breath = Math.sin(time * 1.5) * 0.02, low = 1 - bend * 0.3; legs.scale.y = low;
      // It walks in little jerks, like a puppet
      pace += walk * dt * 2.1; const step = walk ? Math.sin(Math.floor(pace * 2.2) / 2.2) * 0.5 : 0; leg[0].rotation.x = step; leg[1].rotation.x = -step; const drop = (1 - Math.cos(step)) * 1.55 * low; legs.position.y = -drop; body.position.y = 1.5 * low - drop; 
      body.rotation.z = step * 0.12; body.rotation.x = 0.08 + bend * 0.5 + breath + reach * 0.25; head.rotation.set(see - body.rotation.x, 0, tilt);
      for (const { arm, fore, s } of arms) { arm.rotation.set(-bend * 0.75 - reach * 1.35 + breath, 0, s * (0.05 + reach * 0.2)); fore.rotation.x = -bend * 0.5 - reach * 0.35 - breath; }
      for (const e of eyes) e.scale.setScalar(Math.max(1, far / 11));
    },
  };
}
