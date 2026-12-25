// The body of Artex: a miniature horse made of a few round parts that can walk, graze, sit down, pin his ears back and bite.
import * as THREE from './three.js';
import { merged } from './models.js';

export function makeHorse({ coat, shade, mane, gray, hoof }) {
  const group = new THREE.Group(), part = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const ball = (b, x, y, z, rx, ry, rz, color, tip = 0, n = 14) => b.add(new THREE.SphereGeometry(1, n, Math.round(n * 0.7)).scale(rx, ry, rz).rotateX(tip).translate(x, y, z), color, 'solid');
  const up = new THREE.Vector3(0, 1, 0), rod = (b, from, to, r0, r1, color, sides = 9) => {
    const a = new THREE.Vector3(...from), c = new THREE.Vector3(...to), way = c.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, way.length(), sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, way.normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); b.add(g, color, 'solid');
  };
  // He faces minus z. The trunk turns around his hips, so he can sit down
  const trunk = part(group, 0, 0.56, 0.3);
  trunk.add(merged(b => {
    ball(b, 0, 0.0, -0.3, 0.215, 0.215, 0.44, coat, 0, 18); ball(b, 0, -0.055, -0.27, 0.225, 0.2, 0.31, coat, 0, 18);   // barrel and a round old belly
    ball(b, 0, 0.05, 0.02, 0.2, 0.205, 0.21, coat, 0, 16); ball(b, 0, 0.03, -0.6, 0.175, 0.215, 0.18, coat, 0, 16);        // rump and chest
    ball(b, 0, 0.17, -0.55, 0.085, 0.075, 0.14, coat);                                                                          // withers, higher than the back
    for (const s of [-1, 1]) { ball(b, s * 0.115, -0.05, 0.05, 0.1, 0.18, 0.13, shade); ball(b, s * 0.105, -0.05, -0.57, 0.085, 0.17, 0.11, shade); }
  }));
  const tail = part(trunk, 0, 0.13, 0.21); tail.add(merged(b => { rod(b, [0, 0, 0], [0, -0.05, 0.07], 0.035, 0.045, mane); for (let i = 0; i < 9; i++) { const a = i * 2.4; rod(b, [Math.cos(a) * 0.015, -0.03, 0.06], [Math.cos(a) * 0.055, -0.44 - (i % 3) * 0.05, 0.09 + Math.sin(a) * 0.045], 0.036, 0.006, mane, 5); } }));

  const neck = part(trunk, 0, 0.12, -0.6);
  neck.add(merged(b => {
    rod(b, [0, -0.06, 0.03], [0, 0.29, -0.21], 0.15, 0.092, coat, 14); ball(b, 0, 0.29, -0.21, 0.092, 0.095, 0.095, coat);
    // The mane falls to one side, and it has not been brushed
    for (let i = 0; i < 15; i++) { const t = i / 14, y = 0.09 + t * 0.29, z = 0.115 - t * 0.255, s = i % 4 === 3 ? -1 : 1; rod(b, [0, y, z], [s * (0.13 + (i % 3) * 0.018), y - 0.16 - (i % 3) * 0.035, z - 0.025 + (i % 2) * 0.03], 0.042, 0.007, mane, 5); ball(b, 0, y + 0.012, z, 0.03, 0.035, 0.035, mane, 0, 8); }
  }));
  const head = part(neck, 0, 0.31, -0.23);
  head.add(merged(b => {
    ball(b, 0, 0.015, -0.03, 0.095, 0.1, 0.115, coat); rod(b, [0, 0.0, -0.05], [0, -0.135, -0.235], 0.09, 0.058, coat, 14); for (const s of [-1, 1]) ball(b, s * 0.05, -0.045, -0.045, 0.05, 0.07, 0.07, coat);
    ball(b, 0, -0.148, -0.25, 0.066, 0.062, 0.066, gray); for (const s of [-1, 1]) { ball(b, s * 0.034, -0.128, -0.3, 0.012, 0.014, 0.012, '#1b181b', 0, 8); ball(b, s * 0.067, 0.045, -0.088, 0.03, 0.013, 0.036, gray, 0.5, 8); }   // gray around the nose and over the eyes
    for (const s of [-1, 1]) { ball(b, s * 0.078, 0.012, -0.098, 0.022, 0.024, 0.026, '#120f10', 0, 10); ball(b, s * 0.09, 0.02, -0.113, 0.006, 0.006, 0.006, '#f2efe8', 0, 6); ball(b, s * 0.08, 0.026, -0.098, 0.026, 0.018, 0.031, shade, 0.25, 10); }   // eyes, half closed
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.014; rod(b, [x, 0.105, -0.01], [x * 2.1, -0.005 - (i * 5 % 4) * 0.014, -0.15 - (i % 2) * 0.012], 0.024, 0.005, mane, 5); }   // hair in his face
  }));
  const jaw = part(head, 0, -0.1, -0.15); jaw.add(merged(b => { ball(b, 0, -0.045, -0.055, 0.045, 0.026, 0.08, gray, 0.55, 10); }));
  const teeth = part(head, 0, -0.1, -0.15); teeth.add(merged(b => { for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(0.014, 0.026, 0.01).translate((i - 1.5) * 0.016, -0.088, -0.145), '#eee6cc', 'solid'); })); teeth.visible = false;
  const ears = [-1, 1].map(s => { const e = part(head, s * 0.055, 0.09, 0.015); e.add(merged(b => { b.add(new THREE.ConeGeometry(0.032, 0.115, 7).scale(1, 1, 0.6).translate(0, 0.05, 0), coat, 'solid'); b.add(new THREE.ConeGeometry(0.018, 0.08, 6).scale(1, 1, 0.5).translate(0, 0.046, -0.011), '#6b5a5c', 'solid'); })); return e; });
  // front left, front right, back left, back right
  const legs = [[-1, -0.27], [1, -0.27], [-1, 0.33], [1, 0.33]].map(([s, z], i) => {
    const leg = part(group, s * 0.115, 0.46, z), back = i > 1, shin = part(leg, 0, -0.21, back ? 0.03 : 0);
    leg.add(merged(b => { rod(b, [0, 0.03, 0], [0, -0.21, back ? 0.03 : 0], back ? 0.082 : 0.066, 0.044, coat, 10); ball(b, 0, -0.21, back ? 0.03 : 0, 0.046, 0.05, 0.048, coat, 0, 10); }));
    shin.add(merged(b => { rod(b, [0, 0, 0], [0, -0.18, back ? -0.02 : 0], 0.04, 0.034, coat, 9); rod(b, [0, -0.222, back ? -0.02 : 0], [0, -0.115, back ? -0.015 : 0], 0.068, 0.036, mane, 9); rod(b, [0, -0.25, back ? -0.03 : -0.01], [0, -0.175, back ? -0.02 : 0], 0.056, 0.042, hoof, 10); }));
    return { leg, shin, back, phase: [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5][i] };
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20).rotateX(-Math.PI / 2).scale(0.6, 1, 1.25), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.24, depthWrite: false })); shadow.position.y = 0.018; group.add(shadow);

  let time = 0, phase = 0, stride = 0, twitch = 3; const at = { graze: 0, sit: 0, angry: 0, snap: 0, turn: 0, tilt: 0 }, go = (k, to, s) => { at[k] += (to - at[k]) * Math.min(1, s); }, mix = (a, b, k) => a + (b - a) * k;
  return {
    group, head,
    // graze: head down and eating. angry: ears flat. snap: the bite itself. see: how far his head turns to look at something
    animate(dt, speed, { graze = false, sit = false, angry = false, snap = false, chew = false, see = 0 } = {}) {
      time += dt; phase += dt * speed * 7.4; go('graze', graze && !sit ? 1 : 0, dt * 2.2); go('sit', sit ? 1 : 0, dt * 2.6); go('angry', angry ? 1 : 0, dt * 14); go('snap', snap ? 1 : 0, dt * 26); go('turn', graze ? 0 : see, dt * 3); stride += ((speed > 0.05 ? 1 : 0) - stride) * Math.min(1, dt * 6);
      const S = at.sit, G = at.graze, breath = Math.sin(time * 1.3) * 0.006, nod = stride * Math.sin(phase * 2) * 0.05;
      for (const { leg, shin, back, phase: p } of legs) {
        const s = Math.sin(phase + p) * 0.42 * stride, bend = Math.max(0, Math.cos(phase + p)) * 0.6 * stride;
        leg.position.y = mix(0.46, back ? 0.17 : 0.46, S); leg.rotation.x = mix(s, back ? 1.35 : -0.12, S); shin.rotation.x = mix(-bend, back ? 0.2 : 0.12, S); if (back) leg.rotation.z = leg.position.x * S * 2.4;
      }
      trunk.position.y = mix(0.56 + Math.abs(Math.sin(phase * 2)) * 0.012 * stride, 0.25, S); trunk.rotation.x = S * 0.62; trunk.scale.x = 1 + breath * 2;
      neck.rotation.set(mix(nod + breath - 0.1 * at.angry, -1.78, G) - at.snap * 0.75 - S * 0.4, at.turn * 0.55, 0); head.rotation.set(mix(nod * 0.6, 0.62, G) + at.snap * 0.5 - at.angry * 0.08, at.turn * 0.4, Math.sin(time * 0.31) * 0.05 * (1 - G));
      twitch -= dt; if (twitch < -0.25) twitch = 1.5 + Math.random() * 5; const flick = twitch < 0 ? Math.sin(twitch * 50) * 0.3 : 0;
      ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(mix(-0.12, 1.75, at.angry) + (i ? flick : 0), 0, -s * mix(0.2, 0.42, at.angry)); });
      const munch = chew || G > 0.8 ? Math.abs(Math.sin(time * 6)) * 0.22 : 0; jaw.rotation.x = -munch - at.snap * 0.75 + (at.angry > 0.5 ? -0.12 : 0); teeth.visible = at.angry > 0.4 || at.snap > 0.2;
      tail.rotation.set(0.1 * S, 0, Math.sin(time * 1.1) * 0.12 + Math.max(0, Math.sin(time * 0.53) - 0.8) * Math.sin(time * 9) * 2.2);
    },
  };
}
