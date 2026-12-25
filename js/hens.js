// Grandma Theresa's hens. They peck, they run from you, and there is always one more than there should be.
import * as THREE from './three.js';
import { merged } from './models.js';
import { sound } from './sound.js';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), coats = ['#a5542c', '#efe9dc', '#5b4638', '#c98b45', '#2f2b2e', '#d9c9a8', '#8f3f2a'];

function makeHen(coat) {
  const group = new THREE.Group(), ball = (b, x, y, z, rx, ry, rz, color) => b.add(new THREE.SphereGeometry(1, 10, 7).scale(rx, ry, rz).translate(x, y, z), color, 'solid');
  const body = merged(b => {
    ball(b, 0, 0.2, 0.01, 0.085, 0.09, 0.13, coat); for (const s of [-1, 1]) { ball(b, s * 0.075, 0.205, 0.03, 0.025, 0.06, 0.09, new THREE.Color(coat).offsetHSL(0, 0, -0.05).getHexString().replace(/^/, '#')); b.box(s * 0.035, 0, 0, 0.012, 0.13, 0.012, '#d9a03a', { solid: false }); b.box(s * 0.035, 0, -0.02, 0.035, 0.01, 0.06, '#d9a03a', { solid: false }); }
    b.add(new THREE.ConeGeometry(0.06, 0.15, 6).scale(0.5, 1, 1).rotateX(0.7).translate(0, 0.29, 0.12), coat, 'solid');
  });
  const neck = new THREE.Group(); neck.position.set(0, 0.24, -0.09); neck.add(merged(b => {
    ball(b, 0, 0.04, -0.01, 0.042, 0.07, 0.045, coat); ball(b, 0, 0.11, -0.025, 0.038, 0.038, 0.042, coat); b.add(new THREE.ConeGeometry(0.014, 0.045, 5).rotateX(-Math.PI / 2).translate(0, 0.105, -0.082), '#e0a63c', 'solid');
    for (const z of [-0.045, -0.02, 0.005]) ball(b, 0, 0.152, z, 0.008, 0.018, 0.014, '#c8282c'); ball(b, 0, 0.075, -0.068, 0.008, 0.018, 0.01, '#c8282c'); for (const s of [-1, 1]) ball(b, s * 0.034, 0.118, -0.04, 0.007, 0.007, 0.007, '#141214');
  }));
  group.add(body, neck); return { group, neck };
}

export function makeHens({ scene, field, open }) {
  const hens = [];
  const spawn = near => { for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, r = 3 + Math.random() * (near ? 6 : 16), p = { x: (near?.x ?? (field.x0 + field.x1) / 2) + Math.cos(a) * r, z: (near?.z ?? (field.z0 + field.z1) / 2) + Math.sin(a) * r }; if (inside(p) && open(p, p)) return p; } return { x: (field.x0 + field.x1) / 2, z: (field.z0 + field.z1) / 2 }; };
  const inside = p => p.x > field.x0 && p.x < field.x1 && p.z > field.z0 && p.z < field.z1;
  const api = {
    hens,
    // How many there are, and where they start. loose: they run from you and can be caught
    set(n, near, loose) { while (hens.length < n) { const h = makeHen(coats[hens.length % coats.length]); scene.add(h.group); hens.push({ ...h, x: 0, z: 0, yaw: 0, t: 0, run: 0, tired: 0, on: false }); } hens.forEach((h, i) => { h.on = i < n; h.loose = loose; h.run = h.tired = 0; h.t = Math.random() * 3; if (h.on) Object.assign(h, spawn(near)); h.group.visible = false; }); },
    more(near) { const n = hens.filter(h => h.on).length, h = hens.find(h => !h.on) ?? (hens.push({ ...makeHen(coats[hens.length % coats.length]), t: 0, run: 0, tired: 0 }), scene.add(hens.at(-1).group), hens.at(-1)); Object.assign(h, { on: true, loose: true, yaw: 0, to: null }, spawn(near)); return n + 1; },
    nearest(p) { let best = null, d = 1.25; for (const h of hens) if (h.on && h.loose) { const q = Math.hypot(h.x - p.x, h.z - p.z); if (q < d) { d = q; best = h; } } return best; },
    grab(h) { h.on = false; h.group.visible = false; sound.cluck(); },
    update(dt, player, home) {
      for (const h of hens) {
        if (!h.on) continue; const dx = h.x - player.x, dz = h.z - player.z, d = Math.hypot(dx, dz); let v = 0, want = h.yaw; h.t -= dt; h.tired -= dt;
        if (h.loose && d < 2.7 && h.tired <= 0) { if (h.run <= 0 && d < 2.7) { h.run = 2.4; sound.cluck(Math.min(1, 1.6 / d)); } }
        if (h.run > 0) {
          h.run -= dt; if (h.run <= 0) h.tired = 1.7; v = 2.7; want = Math.atan2(-dx, -dz) + Math.sin(h.t * 5) * 0.5;
          for (const turn of [0, 0.9, -0.9, 1.7, -1.7, 2.6]) { const a = want + turn, p = { x: h.x - Math.sin(a) * 0.7, z: h.z - Math.cos(a) * 0.7 }; if (inside(p) && open(h, p)) { want = a; break; } }
        } else if (h.tired > 0 && h.loose) { /* out of breath */ } else if (h.to) { const tx = h.to.x - h.x, tz = h.to.z - h.z; if (Math.hypot(tx, tz) < 0.15) h.to = null; else { v = 0.5; want = Math.atan2(-tx, -tz); } }
        else if (h.t <= 0) { h.t = 1.5 + Math.random() * 5; const c = !h.loose && home && Math.hypot(home.x - h.x, home.z - h.z) > 5 ? home : h, p = { x: c.x + (Math.random() - 0.5) * 4, z: c.z + (Math.random() - 0.5) * 4 }; if (inside(p) && open(h, p)) h.to = p; }
        h.yaw += Math.max(-dt * 11, Math.min(dt * 11, wrap(want - h.yaw))); const nx = h.x - Math.sin(h.yaw) * v * dt, nz = h.z - Math.cos(h.yaw) * v * dt;
        if (v && inside({ x: nx, z: nz }) && open({ x: nx, z: nz }, { x: nx, z: nz })) { h.x = nx; h.z = nz; } else if (v < 1) h.to = null;
        h.group.visible = d < 60; if (!h.group.visible) continue; h.beat = (h.beat ?? 0) + dt * (v ? 6 + v * 5 : 2.5);
        h.group.position.set(h.x, -0.03 + (v > 1 ? Math.abs(Math.sin(h.beat)) * 0.05 : 0), h.z); h.group.rotation.y = h.yaw; h.neck.rotation.x = v ? Math.sin(h.beat * 2) * 0.18 : h.tired > 0 && h.loose ? -0.2 + Math.sin(h.beat * 6) * 0.08 : -1.5 * Math.max(0, Math.sin(h.beat + h.t)) ** 2;
      }
    },
  };
  return api;
}
