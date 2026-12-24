// The pool table in the bunker: real ball physics with spin, aiming, and 8-ball against the goat.
//   x runs along the table, z across it, both measured from the middle. A ball is number 0 (the cue ball) to 15.
import * as THREE from './three.js';
import { dayMaterial } from './daylight.js';
import { merged } from './models.js';
import { sound } from './sound.js';

const R = 0.031, G = 9.81, SLIDE = 0.2, ROLL = 0.017, STEP = 1 / 480;
const { sin, cos, hypot, sign, max, min, abs, random, PI } = Math;
const tints = ['#f6f1e4', '#eab71c', '#2450a4', '#c62f2b', '#5b2f86', '#e2701f', '#1f7a45', '#7c2230', '#19191c'];
const color = n => n > 8 ? tints[n - 8] : tints[n];
const clampTo = (v, m) => max(-m, min(m, v));

// The shape of the table: cushions with angled ends, and six pockets [x, z, radius]
export function shape(w, d) {
  const X = w / 2, Z = d / 2, C = 0.108, S = 0.078, B = 0.05;
  const pockets = []; for (const z of [-1, 1]) { for (const x of [-1, 1]) pockets.push([x * (X + 0.035), z * (Z + 0.035), 0.08]); pockets.push([0, z * (Z + 0.065), 0.072]); }
  // Each cushion: nose from, nose to, back to, back from
  const cushions = [];
  for (const z of [-1, 1]) for (const x of [-1, 1]) cushions.push([[x * S, z * Z], [x * (X - C), z * Z], [x * (X - C + 0.04), z * (Z + B)], [x * (S - 0.008), z * (Z + B)]]);
  for (const x of [-1, 1]) cushions.push([[x * X, -Z + C], [x * X, Z - C], [x * (X + B), Z - C + 0.04], [x * (X + B), -Z + C - 0.04]]);
  return { X, Z, B, pockets, cushions };
}

// ---- The table itself, for the bunker's layout ----
export function poolTable(b, t) {
  const { X, Z, B, pockets, cushions } = shape(t.w, t.d), y = t.bed, top = y + 0.042, W = 0.15;
  const flat = (points, holes, h, at, c) => { const s = new THREE.Shape(points.map(p => new THREE.Vector2(...p))); if (holes) s.holes.push(new THREE.Path(holes.map(p => new THREE.Vector2(...p)))); b.add(b.place(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(PI / 2), 0, at, 0), c, 'solid'); };
  // The wooden frame goes around the pockets
  const inner = [], arc = (cx, cz, r, a0, a1) => { for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; inner.push([cx + cos(a) * r, cz + sin(a) * r]); } };
  const q = Math.asin(0.015 / 0.08), s = Math.asin(0.015 / 0.072), cx = X + 0.035, cz = Z + 0.035;
  arc(cx, cz, 0.08, -PI / 2 + q, PI - q); arc(0, Z + 0.065, 0.072, -s, PI + s); arc(-cx, cz, 0.08, q, PI * 1.5 - q); arc(-cx, -cz, 0.08, PI / 2 + q, PI * 2 - q); arc(0, -Z - 0.065, 0.072, PI - s, PI * 2 + s); arc(cx, -cz, 0.08, PI + q, PI * 2.5 - q);
  const ox = X + B + W, oz = Z + B + W, k = 0.09, outer = [[-ox + k, -oz], [ox - k, -oz], [ox, -oz + k], [ox, oz - k], [ox - k, oz], [-ox + k, oz], [-ox, oz - k], [-ox, -oz + k]];
  flat(outer, inner, 0.13, top + 0.004, '#6b3c22'); flat(outer.map(([x, z]) => [x * 0.985, z * 0.975]), null, 0.12, y - 0.085, 'wood');
  b.box(0, y - 0.03, 0, t.w + B * 2, 0.03, t.d + B * 2, '#1f7a50', { solid: false });
  for (const c of cushions) flat(c, null, 0.042, top, '#1a6a45');
  for (const [x, z, r] of pockets) { b.tube(x, y + 0.0005, z, r, 0.0015, '#070707', { solid: false, sides: 24 }); }
  // Little diamonds on the rails, to aim by
  for (let i = 1; i < 8; i++) if (i !== 4) for (const z of [-1, 1]) { const g = new THREE.BoxGeometry(0.017, 0.003, 0.017).rotateY(PI / 4); b.add(b.place(g, (i / 4 - 1) * X, top + 0.005, z * (Z + B + W * 0.5)), 'cream', 'solid'); }
  for (const z of [-1, 0, 1]) for (const x of [-1, 1]) { const g = new THREE.BoxGeometry(0.017, 0.003, 0.017).rotateY(PI / 4); b.add(b.place(g, x * (X + B + W * 0.5), top + 0.005, z * Z / 2), 'cream', 'solid'); }
  for (const x of [-X / 2, X / 2]) b.tube(x, y + 0.0002, 0, 0.009, 0.001, '#dfe8dc', { solid: false, sides: 10 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) { let at = 0; for (const [r0, r1, h] of [[0.06, 0.1, 0.1], [0.1, 0.06, 0.08], [0.06, 0.11, 0.3], [0.11, 0.08, 0.26]]) { b.tube(x * (X - 0.02), at, z * (Z - 0.02), r0, h, 'wood', { solid: false, top: r1, sides: 12 }); at += h; } }
  b.collide(0, 0, 0, ox * 2, top, oz * 2);
}

// ---- Balls that roll, slide, spin and drop ----
export function makeBalls(w, d) {
  const { X, Z, pockets, cushions } = shape(w, d), balls = Array.from({ length: 16 }, (_, n) => ({ n, x: 0, z: 0, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, in: false }));
  const walls = cushions.flatMap(([a, b, c, e]) => [[a, b], [b, c], [a, e]]).map(([a, b]) => ({ ax: a[0], az: a[1], dx: b[0] - a[0], dz: b[1] - a[1], l: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 }));
  const t = { balls, X, Z, pockets, on: {} }, still = q => !q.vx && !q.vz && !q.wx && !q.wy && !q.wz; let rest = 0;
  const stop = q => { q.vx = q.vz = q.wx = q.wy = q.wz = 0; };
  t.put = (q, x, z) => { stop(q); q.x = x; q.z = z; q.in = false; };
  t.free = (x, z, not) => abs(x) <= X - R && abs(z) <= Z - R && balls.every(q => q.in || q === not || hypot(q.x - x, q.z - z) > R * 2.02);
  t.rack = () => {
    const mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    const low = mix([1, 2, 3, 4, 5, 6, 7]), high = mix([9, 10, 11, 12, 13, 14, 15]), corners = mix([low.pop(), high.pop()]), others = mix([...low, ...high]);
    let i = 0; for (let row = 0; row < 5; row++) for (let k = 0; k <= row; k++, i++) { const n = i === 4 ? 8 : i === 10 ? corners[0] : i === 14 ? corners[1] : others.pop(); t.put(balls[n], X / 2 + row * R * 1.7345 + random() * 0.0003, (k - row / 2) * R * 2.004); }
    t.put(balls[0], -X / 2, 0);
  };
  // way: like the player's yaw. side and up: where the tip meets the ball, -1 to 1
  t.hit = (way, speed, side = 0, up = 0) => { const q = balls[0], dx = -sin(way), dz = -cos(way), s = 2.5 * speed / R * 0.5; stop(q); q.vx = dx * speed; q.vz = dz * speed; q.wx = dz * s * up; q.wz = -dx * s * up; q.wy = s * side; };
  Object.defineProperty(t, 'still', { get: () => balls.every(q => q.in || still(q)) });
  const roll = (q, h) => {
    if (still(q)) return;
    const ux = q.vx + R * q.wz, uz = q.vz - R * q.wx, u = hypot(ux, uz);
    if (u > 3.5 * SLIDE * G * h) { const fx = -SLIDE * G * ux / u, fz = -SLIDE * G * uz / u; q.vx += fx * h; q.vz += fz * h; q.wx -= 2.5 / R * fz * h; q.wz += 2.5 / R * fx * h; }
    else { q.vx -= ux * 2 / 7; q.vz -= uz * 2 / 7; const v = hypot(q.vx, q.vz), k = v > 0.006 ? max(0, 1 - ROLL * G * h / v) : 0; q.vx *= k; q.vz *= k; q.wx = q.vz / R; q.wz = -q.vx / R; }
    q.wy = abs(q.wy) < 0.6 ? 0 : q.wy - sign(q.wy) * 9 * h;
    if (!q.vx && !q.vz) q.wx = q.wz = 0;
    q.x += q.vx * h; q.z += q.vz * h;
  };
  t.tick = h => {
    for (const q of balls) if (!q.in) roll(q, h);
    for (let i = 0; i < 16; i++) { const p = balls[i]; if (p.in) continue; for (let j = i + 1; j < 16; j++) {
      const q = balls[j]; if (q.in) continue; const dx = q.x - p.x, dz = q.z - p.z, D = hypot(dx, dz); if (D >= R * 2 || !D) continue;
      const nx = dx / D, nz = dz / D, push = (R * 2 - D) / 2; p.x -= nx * push; p.z -= nz * push; q.x += nx * push; q.z += nz * push;
      const v = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; if (v <= 0) continue; const J = v * 0.975; p.vx -= J * nx; p.vz -= J * nz; q.vx += J * nx; q.vz += J * nz; t.on.touch?.(p, q, v);
    } }
    for (const q of balls) {
      if (q.in || still(q)) continue;
      if (pockets.some(([x, z, r]) => hypot(q.x - x, q.z - z) < r - 0.004) || abs(q.x) > X + 0.09 || abs(q.z) > Z + 0.09) { q.in = true; stop(q); t.on.drop?.(q); continue; }
      if (abs(q.x) < X - R && abs(q.z) < Z - R) continue;
      for (const w of walls) {
        const k = max(0, min(1, ((q.x - w.ax) * w.dx + (q.z - w.az) * w.dz) / w.l)), ex = q.x - w.ax - k * w.dx, ez = q.z - w.az - k * w.dz, D = hypot(ex, ez); if (D >= R || !D) continue;
        const nx = ex / D, nz = ez / D; q.x += nx * (R - D); q.z += nz * (R - D);
        const vn = q.vx * nx + q.vz * nz; if (vn >= 0) continue;
        const tx = -nz, tz = nx, vt = q.vx * tx + q.vz * tz, J = clampTo(-(vt + R * q.wy) * 2 / 7, 0.2 * 1.75 * -vn), out = -vn * 0.82;   // sidespin grips the cushion
        q.vx = nx * out + tx * (vt + J); q.vz = nz * out + tz * (vt + J); q.wy += 2.5 * J / R; q.wx *= 0.6; q.wz *= 0.6; t.on.rail?.(q, -vn);
      }
    }
  };
  t.update = dt => { if (t.still) { rest = 0; return; } rest += min(dt, 0.05); while (rest > STEP) { t.tick(STEP); rest -= STEP; } };
  // What a shot in this direction meets first: how far away, and which ball if any
  t.sight = (x, z, dx, dz, not) => {
    let far = min(dx > 1e-6 ? (X - R - x) / dx : dx < -1e-6 ? (-X + R - x) / dx : 99, dz > 1e-6 ? (Z - R - z) / dz : dz < -1e-6 ? (-Z + R - z) / dz : 99), ball = null;
    for (const q of balls) { if (q.in || q === not || q === balls[0]) continue; const ax = q.x - x, az = q.z - z, m = ax * dx + az * dz, e2 = ax * ax + az * az - m * m; if (m <= 0 || e2 >= 4 * R * R) continue; const k = m - Math.sqrt(4 * R * R - e2); if (k < far) { far = max(0, k); ball = q; } }
    return { far, ball };
  };
  return t;
}

// How good the goat is. miss: how far off his aim is. careless: how often he just hits something. tries: how well he places the white ball
const levels = {
  easy: { name: 'Easy', about: 'The goat forgot his glasses.', miss: 0.05, careless: 0.35, tries: 4 },
  normal: { name: 'Normal', about: 'A fair game between gentlemen.', miss: 0.022, careless: 0, tries: 90 },
  hard: { name: 'Hard', about: 'He has had this table since 1923.', miss: 0.006, careless: 0, tries: 220 },
};

// ---- How the goat picks a shot ----
export function think(t, legal, from = t.balls[0], careless = false) {
  const clear = (x0, z0, x1, z1, ...not) => { const L = hypot(x1 - x0, z1 - z0) || 1e-6, dx = (x1 - x0) / L, dz = (z1 - z0) / L; return t.balls.every(q => { if (q.in || not.includes(q)) return true; const m = max(0, min(L, (q.x - x0) * dx + (q.z - z0) * dz)); return hypot(q.x - x0 - dx * m, q.z - z0 - dz * m) > R * 2.03; }); };
  let best = null;
  for (const q of t.balls) {
    if (q.in || !legal(q.n)) continue;
    for (const [i, [px, pz]] of t.pockets.entries()) {
      const mid = i % 3 === 2, tx = mid ? 0 : px - sign(px) * 0.05, tz = mid ? pz - sign(pz) * 0.05 : pz - sign(pz) * 0.05;
      const d2 = hypot(tx - q.x, tz - q.z), ux = (tx - q.x) / d2, uz = (tz - q.z) / d2, gx = q.x - ux * R * 2, gz = q.z - uz * R * 2, d1 = hypot(gx - from.x, gz - from.z), cut = ((gx - from.x) * ux + (gz - from.z) * uz) / d1;
      if (cut < 0.25 || mid && abs(uz) < 0.62 || abs(gx) > t.X - R || abs(gz) > t.Z - R || !clear(from.x, from.z, gx, gz, t.balls[0], q) || !clear(q.x, q.z, tx, tz, t.balls[0], q)) continue;
      const score = cut * cut / (0.35 + d1 * 0.5 + d2); if (!best || score > best.score) best = { score, way: Math.atan2(from.x - gx, from.z - gz), speed: min(4.5, 0.75 + (d1 * 0.55 + d2 * 0.95) / max(0.45, cut)), ball: q };
    }
  }
  if (best && !careless) return best;
  let near = null; for (const q of t.balls) if (!q.in && legal(q.n)) { const d = hypot(q.x - from.x, q.z - from.z), s = clear(from.x, from.z, q.x, q.z, t.balls[0], q) ? 1 : 0; if (!near || s > near.s || s === near.s && d < near.d) near = { q, d, s }; }
  return { score: 0, way: near ? Math.atan2(from.x - near.q.x, from.z - near.q.z) : 0, speed: 2.2, ball: near?.q };
}

// ---- The game: aiming, taking turns, and the words on screen ----
export function makePool({ group, table, player, input, memory, notify, $ }) {
  const t = makeBalls(table.w, table.d), { balls } = t, el = { box: $('pool'), who: $('pool-who'), tip: $('pool-tip'), power: $('power'), fill: $('power-fill'), spin: $('spin'), dot: $('spin-dot'), pick: $('pool-pick'), place: $('pool-place') };
  const holder = new THREE.Group(); holder.position.set(table.x, table.bed, table.z); group.add(holder);

  // One picture for all sixteen balls
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  for (let n = 0; n < 16; n++) {
    const x = n % 4 * 256, y = (n >> 2) * 128; g.fillStyle = n > 8 || !n ? tints[0] : color(n); g.fillRect(x, y, 256, 128); if (n > 8) { g.fillStyle = color(n); g.fillRect(x, y + 34, 256, 60); }
    for (const k of [64, 192]) { if (!n) { g.fillStyle = '#c62f2b'; g.beginPath(); g.arc(x + k, y + 64, 5, 0, 7); g.fill(); continue; } g.fillStyle = '#f9f5ea'; g.beginPath(); g.arc(x + k, y + 64, 21, 0, 7); g.fill(); g.fillStyle = '#17171a'; g.font = '800 27px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + k, y + 66); }
  }
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const skin = dayMaterial(new THREE.MeshLambertMaterial({ map }), 'lit'), dark = new THREE.MeshBasicMaterial({ color: '#04140c', transparent: true, opacity: 0.38, depthWrite: false }), spot = new THREE.CircleGeometry(R * 1.05, 16).rotateX(-PI / 2);
  for (const q of balls) {
    const s = new THREE.SphereGeometry(R, 24, 16), uv = s.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (q.n % 4 + min(0.998, max(0.002, uv.getX(i)))) / 4, 1 - ((q.n >> 2) + 1 - min(0.996, max(0.004, uv.getY(i)))) / 4);
    q.m = new THREE.Mesh(s, skin); q.m.quaternion.setFromEuler(new THREE.Euler(random() * 6, random() * 6, 0)); q.shade = new THREE.Mesh(spot, dark); q.drop = 0; holder.add(q.m, q.shade);
  }
  const cue = new THREE.Group(), stick = merged(b => { b.tube(0, 0, 0, 0.006, 0.012, '#4a86c0', { solid: false, sides: 8 }); b.tube(0, 0.012, 0, 0.0065, 0.03, '#f1ead6', { solid: false, sides: 8 }); b.tube(0, 0.042, 0, 0.0065, 0.75, '#d9b27a', { solid: false, top: 0.0105, sides: 8 }); b.tube(0, 0.79, 0, 0.0105, 0.6, '#3a1a14', { solid: false, top: 0.015, sides: 8 }); b.tube(0, 0.95, 0, 0.0135, 0.02, '#d9b04a', { solid: false, sides: 8 }); b.tube(0, 1.39, 0, 0.015, 0.02, '#17171a', { solid: false, sides: 8 }); });
  stick.rotation.x = PI / 2 - 0.1; cue.add(stick); cue.rotation.order = 'YXZ'; holder.add(cue);
  const chalk = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.75, depthWrite: false }), bar = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.001, 1).translate(0, 0, -0.5), chalk); holder.add(m); return m; };
  const lines = [bar(), bar(), bar()], ghost = new THREE.Mesh(new THREE.RingGeometry(R * 0.86, R, 28).rotateX(-PI / 2), chalk); holder.add(ghost);
  const lay = (m, x, z, way, l) => { m.visible = l > 0.004; m.position.set(x, 0.004, z); m.rotation.y = way; m.scale.z = max(0.004, l); };

  // state: pick, aim, place, roll, goat, over
  let state = 'pick', mode = null, turn = 'you', owns = null, shot = null, way = -PI / 2, tilt = 0.42, power = 0, spin = [0, 0], wait = 0, plan = null, strike = null, glide = 0, seen = 0, shots = 0, charge = 0, broke = false, taught = false, aimed = 0;
  let level = levels[memory.level] ? memory.level : 'normal', skill = levels[level];   // skill only changes when a new game starts
  const setLevel = to => { level = memory.level = to; for (const b of el.pick.querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', b.dataset.level === to); $('goat-about').textContent = levels[to].about; };
  const other = w => w === 'you' ? 'goat' : 'you', mine = (w, n) => owns && n !== 8 && (owns[w] === 'low') === (n < 8), left = w => balls.filter(q => q.n && !q.in && mine(w, q.n)).length;
  const legal = w => n => n && (mode === 'free' || (owns ? (left(w) ? mine(w, n) : n === 8) : n !== 8)), name = w => w === 'you' ? 'You' : 'The goat', say = text => { el.tip.textContent = text; };
  const chips = w => balls.filter(q => q.n && !q.in && (mode === 'free' || mine(w, q.n) || q.n === 8 && owns && !left(w))).map(q => `<i class="${q.n > 8 ? 'half' : ''}" style="--c:${color(q.n)}">${q.n}</i>`).join('');
  const show = () => {
    el.box.dataset.state = state;
    el.who.innerHTML = !mode ? '' : mode === 'free' ? `<div class="on"><b>Shots ${shots}</b>${chips('you')}</div>` : ['you', 'goat'].map(w => `<div class="${turn === w && state !== 'over' ? 'on' : ''}"><b>${name(w)}</b>${owns ? chips(w) : '<span>open table</span>'}</div>`).join('');
  };
  const go = to => { state = to; power = charge = 0; el.fill.style.height = '0'; if (to === 'aim' || to === 'goat') { spin = [0, 0]; el.dot.style.transform = ''; } if (to === 'goat') { wait = 1.5; plan = null; } show(); };
  const hand = () => { const c = balls[0]; let x = -t.X / 2, z = 0; for (let i = 0; !t.free(x, z, c) && i < 400; i++) { x = (random() * 2 - 1) * (t.X - R * 2); z = (random() * 2 - 1) * (t.Z - R * 2); } t.put(c, x, z); };
  const next = (who, inHand) => { turn = who; if (inHand && balls[0].in) hand(); if (who === 'goat') { go('goat'); plan = { hand: inHand }; } else { go(inHand ? 'place' : 'aim'); if (inHand) say('Ball in hand. Drag the white ball anywhere, then tap Place it.'); else { const p = think(t, legal('you')); if (p.ball) way = Math.atan2(balls[0].x - p.ball.x, balls[0].z - p.ball.z); } } };
  const start = to => { mode = to; skill = levels[level]; owns = null; shots = 0; broke = false; turn = 'you'; t.rack(); way = -PI / 2; tilt = 0.42; go('aim'); say(taught ? 'You break.' : 'Drag to aim. Pull the bar on the right down and let go to shoot.'); };
  const fire = (speed, side, up) => { strike = { t: 0, speed, side, up, pull: 0.05 + min(1, speed / 7) * 0.25 }; go('roll'); };
  const end = (won, why) => { const key = Object.keys(levels).find(k => levels[k] === skill), score = memory.wins[key] ??= { you: 0, goat: 0 }; score[won]++; memory.save(); go('over'); el.pick.querySelector('p').textContent = `${why} ${won === 'you' ? 'You win!' : 'The goat wins. He does not gloat. Much.'} On ${skill.name.toLowerCase()}: you ${score.you}, the goat ${score.goat}.`; if (won === 'you') sound.win(); else sound.wrong(); };
  t.on.touch = (p, q, v) => { if (shot && !shot.first && !p.n) shot.first = q.n; if (v > 0.03) sound.clack(min(1, v / 3)); };
  t.on.rail = (q, v) => { if (v > 0.25) sound.cushion(min(1, v / 3)); };
  t.on.drop = q => { q.drop = 1; shot?.potted.push(q.n); sound.pot(); };

  // Everything stopped: whose turn is it now?
  function settle() {
    const s = shot ?? { potted: [], by: turn }, { by, potted, first } = s, scratch = potted.includes(0), good = potted.filter(n => n); shot = null; const list = l => l.length === 1 ? `the ${l[0]}` : `the ${l.slice(0, -1).join(', the ')} and the ${l.at(-1)}`;
    if (mode === 'free') { if (balls.every(q => !q.n || q.in)) { go('over'); el.pick.querySelector('p').textContent = `Table cleared in ${shots} shots.`; return sound.win(); } next('you', scratch); return say(scratch ? 'The white ball went in. Drag it anywhere, then tap Place it.' : good.length ? `You sank ${list(good)}.` : 'Your shot.'); }
    const me = name(by), foul = scratch ? 'The white ball went in' : !first ? 'No ball was hit' : !s.legal(first) ? `The ${first} was hit first` : '';
    if (good.includes(8)) {
      if (!s.broke) { const q = balls[8]; let x = t.X / 2; while (!t.free(x, 0, q) && x < t.X - R) x += 0.01; if (!t.free(x, 0, q)) for (let i = 0; i < 900 && !t.free(x, 0, q); i++) x = -t.X / 2 + random() * t.X; t.put(q, x, 0); q.drop = 0; }
      else return s.last && !foul ? end(by, `${me} sank the 8.`) : end(other(by), foul && s.last ? `${me} sank the 8, but fouled.` : `${me} sank the 8 too early.`);
    }
    const sunk = good.filter(n => n !== 8); let text = sunk.length ? `${me} sank ${list(sunk)}.` : `${me} missed.`; if (!s.broke && !sunk.length) text = 'Nothing fell on the break.';
    if (!owns && s.broke && sunk.length && !foul) { const low = sunk[0] < 8 ? 'low' : 'high', no = low === 'low' ? 'high' : 'low'; owns = { [by]: low, [other(by)]: no }; text += ` You have the ${owns.you === 'low' ? 'solids, 1 to 7' : 'stripes, 9 to 15'}.`; }
    if (foul) { next(other(by), true); return say(`Foul: ${foul[0].toLowerCase() + foul.slice(1)}. ${by === 'you' ? 'The goat places the white ball.' : 'Your ball in hand: drag it anywhere, then tap Place it.'}`); }
    const again = owns && s.broke ? sunk.some(n => mine(by, n)) : sunk.length > 0; next(again ? by : other(by), false); say(`${text} ${again ? (by === 'you' ? 'Go again.' : 'It goes again.') : (by === 'you' ? "The goat's turn." : 'Your turn.')}`);
  }
  function goat(dt) {
    wait -= dt; const c = balls[0];
    if (!plan || plan.way === undefined) {
      const l = legal('goat'); if (!broke) plan = { way: -PI / 2 + (random() - 0.5) * 0.03, speed: 8.8 };
      else { if (plan?.hand) { let top = null; for (let i = 0; i < skill.tries; i++) { const x = (random() * 2 - 1) * (t.X - R * 1.2), z = (random() * 2 - 1) * (t.Z - R * 1.2); if (!t.free(x, z, c)) continue; const p = think(t, l, { x, z }); if (!top || p.score > top.p.score) top = { p, x, z }; } if (top) t.put(c, top.x, top.z); } plan = think(t, l, c, random() < skill.careless); }
      plan.miss = (random() + random() + random() - 1.5) * skill.miss; plan.from = plan.way + (random() < 0.5 ? -0.5 : 0.5);
    }
    const k = 1 - max(0, min(1, (wait - 0.35) / 1.1)); way = plan.from + (plan.way + plan.miss - plan.from) * k * k * (3 - 2 * k); power = max(0, 1 - wait / 0.35) * 0.4 * (wait < 0.35);
    if (wait <= 0) { way = plan.way + plan.miss; fire(plan.speed, 0, 0); }
  }
  const sway = () => way + (state === 'aim' ? sin(seen * 1.3) * player.mod.sway * 0.05 : 0);

  // ---- Fingers and keys ----
  const speedOf = p => 0.35 + 8.6 * p ** 1.6, shoot = () => { if (state !== 'aim' || power < 0.05) { power = 0; el.fill.style.height = '0'; return; } way = sway(); shots++; taught = true; fire(speedOf(power), ...spin); };
  let grab = null; const pull = e => { const r = el.power.getBoundingClientRect(); power = max(0, min(1, (e.clientY - grab) / (r.height * 0.72))); el.fill.style.height = power * 100 + '%'; };
  el.power.addEventListener('pointerdown', e => { if (state !== 'aim') return; e.preventDefault(); el.power.setPointerCapture(e.pointerId); grab = e.clientY; pull(e); });
  el.power.addEventListener('pointermove', e => { if (grab !== null) pull(e); });
  el.power.addEventListener('pointerup', () => { if (grab !== null) { grab = null; shoot(); } });
  for (const n of ['pointercancel', 'lostpointercapture']) el.power.addEventListener(n, () => { if (grab !== null) { grab = null; power = 0; el.fill.style.height = '0'; } });
  const touch = e => { const r = el.spin.getBoundingClientRect(), k = r.width / 2; let x = (e.clientX - r.left - k) / k / 0.8, y = -(e.clientY - r.top - k) / k / 0.8; const l = max(1, hypot(x, y)); x /= l; y /= l; if (hypot(x, y) < 0.16) x = y = 0; spin = [x, y]; el.dot.style.transform = `translate(${x * k * 0.7}px,${-y * k * 0.7}px)`; };
  el.spin.addEventListener('pointerdown', e => { if (state !== 'aim') return; e.preventDefault(); el.spin.setPointerCapture(e.pointerId); touch(e); }); el.spin.addEventListener('pointermove', e => { if (e.buttons && state === 'aim') touch(e); });
  const placeIt = () => { if (state === 'place') { sound.tap(); next('you', false); say('Your shot.'); } };
  el.box.addEventListener('click', e => { const b = e.target.closest('button'), to = b?.dataset.pool; if (b?.dataset.level) { sound.tap(); setLevel(b.dataset.level); memory.save(); } if (!to) return; sound.tap(); if (to === 'leave') pool.close(); if (to === 'new') { if (state === 'pick' && mode) { go(pool.before === 'roll' || pool.before === 'pick' || pool.before === 'over' ? 'aim' : pool.before); } else if (t.still && !strike) { pool.before = state; el.pick.querySelector('p').textContent = 'What shall we play?'; go('pick'); } } if (to === 'free' || to === 'goat') start(to === 'goat' ? 'game' : 'free'); if (to === 'place') placeIt(); });
  addEventListener('keydown', e => { if (!pool.open || e.code !== 'Space' || document.body.classList.contains('paused')) return; e.preventDefault(); if (e.repeat) return; if (state === 'aim') charge = 0.001; else placeIt(); });
  addEventListener('keyup', e => { if (pool.open && e.code === 'Space') { e.preventDefault(); if (charge) { charge = 0; shoot(); } } });
  addEventListener('blur', () => { if (charge) { charge = 0; power = 0; } });

  const eye = new THREE.PerspectiveCamera(), at = new THREE.Vector3(), turnBy = new THREE.Quaternion(), axis = new THREE.Vector3(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(); let wide = 0;
  const pool = {
    open: false, before: 'pick', table: t, get state() { return state; }, get turn() { return turn; }, get owns() { return owns; }, get way() { return way; }, set way(v) { way = v; }, get mode() { return mode; }, start, settle, fire,
    show() { pool.open = true; input.free = true; input.drop(); el.box.hidden = false; document.body.classList.add('pooling'); if (!mode) { el.pick.querySelector('p').textContent = 'What shall we play?'; } show(); },
    close() { pool.open = false; input.free = false; el.box.hidden = true; document.body.classList.remove('pooling'); grab = null; power = charge = 0; el.fill.style.height = '0'; },
    update(dt) {
      seen += dt; const c = balls[0];
      if (pool.open) {
        const look = input.takeLook(), d = input.direction();
        if (state === 'aim') { way -= look.x * 0.0026 + d.x * dt * (input.sprint ? 0.12 : 0.6); if (charge) { charge += dt; power = 0.5 - 0.5 * cos(charge * 2); el.fill.style.height = power * 100 + '%'; } }
        if (state === 'aim' || state === 'goat') tilt = max(0.16, min(1.35, tilt + look.y * 0.004 - d.y * dt));
        if (state === 'place') { const tall = innerHeight > innerWidth, k = 0.0042, mx = look.x * k + d.x * dt * 0.7, my = look.y * k + d.y * dt * 0.7, [x, z] = tall ? [c.x - my, c.z + mx] : [c.x + mx, c.z + my], lim = [clampTo(x, t.X - R * 1.05), clampTo(z, t.Z - R * 1.05)]; aimed = aimed ? [aimed[0] + lim[0] - c.x, aimed[1] + lim[1] - c.z] : lim; aimed = [clampTo(aimed[0], t.X - R * 1.05), clampTo(aimed[1], t.Z - R * 1.05)]; if (t.free(...aimed, c)) { c.x = aimed[0]; c.z = aimed[1]; aimed = 0; } }   // it can hop over other balls
        else aimed = 0;
      }
      if (state === 'goat' && !player.script) goat(dt);
      if (strike) { strike.t += dt; if (strike.t > 0.11) { const s = strike; strike = null; shot = { by: turn, potted: [], first: 0, broke, legal: (l => n => l.includes(n))(balls.filter(q => q.n && legal(turn)(q.n)).map(q => q.n)), last: !!owns && !left(turn) }; if (!broke) shot.legal = () => true; t.hit(way, s.speed, s.side, s.up); sound.clack(min(1, 0.3 + s.speed / 6)); } }
      t.update(dt);
      if (state === 'roll' && !strike && t.still) { const was = shot; settle(); if (was) broke = true; }
      for (const q of balls) {
        if (q.in) { q.drop = max(0, q.drop - dt * 4); const p = t.pockets.reduce((a, b) => hypot(q.x - a[0], q.z - a[1]) < hypot(q.x - b[0], q.z - b[1]) ? a : b); q.x += (p[0] - q.x) * min(1, dt * 14); q.z += (p[1] - q.z) * min(1, dt * 14); }
        q.m.visible = !q.in || q.drop > 0; q.shade.visible = !q.in; q.m.position.set(q.x, R - (q.in ? (1 - q.drop) * 0.09 : 0), q.z); q.shade.position.set(q.x, 0.0024 + q.n * 1e-5, q.z);
        const w = hypot(q.wx, q.wy, q.wz); if (w > 0.01) { axis.set(q.wx / w, q.wy / w, q.wz / w); q.m.quaternion.premultiply(turnBy.setFromAxisAngle(axis, w * dt)); }
      }
      // The stick, and where the shot will go
      const a = sway(), dx = -sin(a), dz = -cos(a), aiming = pool.open && state === 'aim' || state === 'goat' && plan?.way !== undefined, back = strike ? strike.pull * (1 - strike.t / 0.11) : 0.025 + power * 0.3;
      cue.visible = (aiming || !!strike) && !c.in;
      if (cue.visible) { const [sx, sy] = strike ? [strike.side, strike.up] : spin; cue.position.set(c.x - dx * (R + back) - dz * sx * R * 0.5, R + sy * R * 0.5 + 0.004, c.z - dz * (R + back) + dx * sx * R * 0.5); cue.rotation.y = a; }
      const line = pool.open && state === 'aim' && !c.in; ghost.visible = line; for (const l of lines) l.visible = false;
      if (line) { const { far, ball } = t.sight(c.x, c.z, dx, dz), gx = c.x + dx * far, gz = c.z + dz * far; ghost.position.set(gx, 0.005, gz); lay(lines[0], c.x + dx * R, c.z + dz * R, a, far - R * 2); if (ball) { const nx = (ball.x - gx) / R / 2, nz = (ball.z - gz) / R / 2, k = nx * dx + nz * dz, w = Math.atan2(-nx, -nz); lay(lines[1], ball.x + nx * R, ball.z + nz * R, w, 0.4 * k); const ox = dx - nx * k, oz = dz - nz * k; lay(lines[2], gx + ox * R, gz + oz * R, Math.atan2(-ox, -oz), 0.22 * hypot(ox, oz)); } }
      el.place.hidden = state !== 'place';
    },
    // Glides from the walking view to the table and back
    camera(cam, dt, x0) {
      glide = max(0, min(1, glide + (pool.open ? dt : -dt) * 2.2)); if (!glide) return false;
      const up = pool.open && state !== 'aim' && state !== 'goat' ? 1 : 0; wide += (up - wide) * min(1, dt * 3.5);
      const c = balls[0], tall = innerHeight > innerWidth, a = way, far = (tall ? 1.7 : 1.25) + tilt * 0.35, bx = c.in ? 0 : c.x, bz = c.in ? 0 : c.z, ahead = 0.3 * cos(tilt);
      at.set(x0 + table.x + bx - sin(a) * ahead, table.bed + 0.03, table.z + bz - cos(a) * ahead); eye.position.set(at.x + sin(a) * cos(tilt) * far, at.y + sin(tilt) * far, at.z + cos(a) * cos(tilt) * far); eye.rotation.set(-tilt, a, 0, 'YXZ');
      if (wide > 0.001) { const k = wide * wide * (3 - 2 * wide); pos.set(x0 + table.x + (tall ? -0.25 : 0), table.bed + (tall ? 2.25 : 1.85), table.z + (tall ? 0 : 0.5)); quat.setFromEuler(new THREE.Euler(tall ? -PI / 2 + 0.1 : -1.36, tall ? -PI / 2 : 0, 0, 'YXZ')); eye.position.lerp(pos, k); eye.quaternion.slerp(quat, k); }
      const k = glide * glide * (3 - 2 * glide); cam.position.lerp(eye.position, k); cam.quaternion.slerp(eye.quaternion, k); return true;
    },
  };
  t.rack(); setLevel(level); show();
  return pool;
}
