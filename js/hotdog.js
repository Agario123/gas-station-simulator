// The hot dog roller: six dogs that really cook, and making one for yourself. Numbers and words are in data/hotdog.js.
import * as THREE from './three.js';
import { merged } from './models.js';
import { sound } from './sound.js';
import { roller as rules } from '../data/hotdog.js';

const { toppings } = rules, CELLS = 14, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), tones = rules.colors.map(([at, c]) => [at, new THREE.Color(c)]);
// The dog and the bun on the drawing, as shares of its width and height
const DOG = { x0: 0.1, x1: 0.9, y: 0.5, half: 0.13 }, BUN = { x0: 0.05, x1: 0.95, half: 0.36 }, WIDE = 2.5;

export function makeRoller({ scene, place, panel, health, notify, close }) {
  const dogs = rules.heat.map((heat, i) => ({ heat, done: (i * 0.61 + 0.35) % 1.5, turn: i })), color = new THREE.Color(), pose = new THREE.Object3D();
  let open = false, step = 'pick', mine = null, tool = 'mustard', lines = [], line = null, sizzle = 0, spots = [], art = null, moved = false;
  const grade = d => rules.grades.find(g => d <= g.to);
  const tone = d => { let i = 1; while (i < tones.length - 1 && d > tones[i][0]) i++; const [a, from] = tones[i - 1], [b, to] = tones[i]; return color.lerpColors(from, to, clamp((d - a) / (b - a), 0, 1)); };

  // ---- On the roller. White with darker marks, so the color can change while it cooks ----
  const shape = merged(b => { b.tube(0, -0.021, 0, 0.021, 0.2, '#ffffff', { solid: false, axis: 'x', sides: 8 }); for (const x of [-0.1, 0.1]) b.blob(x, 0, 0, 0.016, 0.02, 0.02, '#ffffff', { detail: 1 }); for (const x of [-0.06, 0, 0.06]) b.box(x, 0.0165, 0, 0.012, 0.006, 0.02, '#8a8080', { solid: false }); });
  const mesh = new THREE.InstancedMesh(shape.geometry, shape.material, dogs.length); mesh.frustumCulled = false; scene.add(mesh);
  function show() {
    dogs.forEach((d, i) => {
      pose.position.set(place.dogs[0] + (i % 2 ? 0.14 : -0.14), place.dogs[1], place.dogs[2] + Math.floor(i / 2) * 0.14); pose.rotation.x = d.turn; pose.scale.setScalar(d.away > 0 ? 0 : 1);
      pose.updateMatrix(); mesh.setMatrixAt(i, pose.matrix); mesh.setColorAt(i, tone(d.done));
    });
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  }
  show();

  // ---- The panel ----
  const button = (act, text, look = '', more = '') => `<button data-act="${act}" class="${look}" ${more}>${text}</button>`;
  function draw() {
    panel.hidden = !open; if (!open) return;
    let body, about;
    if (step === 'pick') { about = 'Self serve'; body = `<h3>Pick the best looking one</h3><div class="dogs">${dogs.map((d, i) => `<button data-dog="${i}"><i></i></button>`).join('')}</div><p class="hint">Golden brown is best. They keep cooking, so wait for a good one if you have to.</p>`; }
    if (step === 'dress') { about = `A ${mine.grade.name} one`; body = `<canvas id="dog" aria-label="Your hot dog. Drag along it to add ${toppings[tool].name}"></canvas><div class="grid tops">${Object.entries(toppings).map(([k, t]) => `<button data-top="${k}" aria-pressed="${k === tool}"><i style="background:${t.color}"></i>${t.name}</button>`).join('')}</div><p class="hint">Drag along the hot dog, from end to end. Keep it off the counter.</p><div class="row">${button('wipe', 'Start over')}${button('done', 'Done', 'main')}</div>`; }
    if (step === 'eat') { const { heal } = mine.made; about = mine.made.name; body = `<canvas id="dog" aria-label="Your hot dog"></canvas><div class="read"><p><b>${heal < 0 ? '?' : '+' + heal}</b><span>health</span></p><p><b>${Math.ceil(health.now)}</b><span>you have now</span></p></div><p class="hint">${heal < 0 ? 'It is still pink. Are you sure?' : mine.made.about}${health.dog ? ' You already have one saved.' : ''}</p><div class="row">${button('save', 'Save for later', '', health.dog ? 'disabled' : '')}${button('eat', 'Eat it', 'main')}</div>`; }
    panel.innerHTML = `<header><div><strong>Hot dog roller</strong><p>${about}</p></div>${button('away', 'Step away')}</header><div class="body">${body}</div>`;
    spots = [...panel.querySelectorAll('.dogs i')]; art = panel.querySelector('#dog'); live(); paint();
  }
  const live = () => spots.forEach((el, i) => { const d = dogs[i], away = d.away > 0; el.style.background = away ? 'none' : '#' + tone(d.done).getHexString(); el.parentNode.disabled = away; const says = away ? 'Empty spot' : `Hot dog, ${grade(d.done).name}`; if (el.says !== says) { el.says = says; el.parentNode.setAttribute('aria-label', says); } });

  // ---- The drawing ----
  function paint() {
    if (!art) return; const box = art.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = Math.round(box.width * k), H = Math.round(box.height * k); if (!W) return;
    if (art.width !== W || art.height !== H) { art.width = W; art.height = H; }
    const g = art.getContext('2d'), pill = (x0, x1, y, half, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x0 * W, (y - half) * H, (x1 - x0) * W, half * 2 * H, half * H); g.fill(); };
    g.fillStyle = '#cfd6d6'; g.fillRect(0, 0, W, H); g.fillStyle = '#f7f7f3'; g.fillRect(W * 0.02, H * 0.05, W * 0.96, H * 0.9);
    pill(BUN.x0, BUN.x1, 0.5, BUN.half, '#c98f4e'); pill(BUN.x0 + 0.01, BUN.x1 - 0.01, 0.49, BUN.half - 0.05, '#e3b374'); pill(BUN.x0 + 0.03, BUN.x1 - 0.03, 0.5, 0.2, '#f6e2ba');
    const c = tone(mine.done); pill(DOG.x0, DOG.x1, DOG.y, DOG.half, '#' + c.clone().multiplyScalar(0.72).getHexString()); pill(DOG.x0 + 0.005, DOG.x1 - 0.005, DOG.y - 0.015, DOG.half - 0.025, '#' + c.getHexString()); pill(DOG.x0 + 0.05, DOG.x1 - 0.05, DOG.y - 0.07, 0.014, '#ffffff55');
    g.lineCap = g.lineJoin = 'round';
    for (const l of lines) {
      const t = toppings[l.top]; g.strokeStyle = g.fillStyle = t.color;
      if (t.bits) for (let i = 0; i < l.points.length; i++) { const [u, v] = l.points[i], a = i * 2.4, r = 0.011 + (i % 3) * 0.003; g.save(); g.translate(u * W + Math.sin(a) * H * 0.045, v * H + Math.cos(a * 1.7) * H * 0.045); g.rotate(a); g.fillRect(-r * W, -r * W * 0.6, r * W * 2, r * W * 1.2); g.strokeStyle = '#00000030'; g.lineWidth = k; g.strokeRect(-r * W, -r * W * 0.6, r * W * 2, r * W * 1.2); g.restore(); }
      else { g.lineWidth = H * 0.065; g.beginPath(); l.points.forEach(([u, v], i) => i ? g.lineTo(u * W, v * H) : g.moveTo(u * W, v * H)); if (l.points.length === 1) g.lineTo(l.points[0][0] * W + 0.1, l.points[0][1] * H); g.stroke(); }
    }
  }
  // How nicely it is dressed: from end to end, on the dog, and not drowned. 0 to 1
  function neatness() {
    const all = lines.flatMap(l => l.points); if (!all.length) return { neat: 0, off: 0, much: false };
    const hit = new Set(); let off = 0, long = 0;
    for (const [u, v] of all) { if (u >= DOG.x0 && u <= DOG.x1 && Math.abs(v - DOG.y) <= DOG.half + 0.03) hit.add(Math.min(CELLS - 1, Math.floor((u - DOG.x0) / (DOG.x1 - DOG.x0) * CELLS))); if (u < BUN.x0 || u > BUN.x1 || Math.abs(v - 0.5) > BUN.half) off++; }
    for (const { points: p } of lines) for (let i = 1; i < p.length; i++) long += Math.hypot(p[i][0] - p[i - 1][0], (p[i][1] - p[i - 1][1]) / WIDE);
    const much = long / (DOG.x1 - DOG.x0) > rules.lots, spilled = off / all.length;
    return { neat: clamp(hit.size / CELLS - spilled * 1.5, 0, 1) * (much ? 0.5 : 1), off: spilled, much };
  }
  function finish() {
    const { neat, off, much } = neatness(), g = mine.grade, best = g.name === 'golden' && neat > 0.9, plain = !lines.length;
    const about = much ? 'You drowned it.' : off > 0.08 ? 'Some of that went on the counter.' : plain ? 'Plain. No judgment.' : neat > 0.9 ? 'Dressed from end to end. Beautiful.' : 'A few bare spots, but it will do.';
    mine.made = { name: best ? 'The perfect dog' : `A ${g.name} hot dog`, heal: g.heal < 0 ? g.heal : g.heal + Math.round(rules.neat * neat), words: best ? 'That was the best hot dog in the county.' : g.words, about };
    step = 'eat'; if (best) sound.win(); else sound.tap(); draw();
  }
  // Points are filled in along the way, so a fast finger leaves no gaps
  function add(e) {
    const r = art.getBoundingClientRect(), u = clamp((e.clientX - r.left) / r.width, 0, 1), v = clamp((e.clientY - r.top) / r.height, 0, 1), p = line.points, last = p.at(-1);
    if (lines.reduce((n, l) => n + l.points.length, 0) > 1200) return;
    if (!last) p.push([u, v]); else { const far = Math.hypot(u - last[0], (v - last[1]) / WIDE), n = Math.floor(far / 0.012); for (let i = 1; i <= n; i++) p.push([last[0] + (u - last[0]) * i / n, last[1] + (v - last[1]) * i / n]); if (!n) return; }
    moved = true;
  }
  const actions = {
    away() { api.leave(); },
    wipe() { lines = []; sound.sweep(); paint(); },
    done: finish,
    save() { const d = mine.made; mine = null; health.keep(d); sound.tap(); notify('Wrapped up and in your pocket. Tap it there when you need it.', 'dog'); api.leave(); },
    eat() { const d = mine.made; mine = null; api.leave(); health.eat(d); },
  };
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !open || b.disabled) return;
    if (b.dataset.dog) { const d = dogs[b.dataset.dog]; if (d.away > 0) return; mine = { done: d.done, grade: grade(d.done) }; Object.assign(d, { done: 0, away: 6 }); lines = []; step = 'dress'; sound.clink(); show(); draw(); }
    else if (b.dataset.top) { tool = b.dataset.top; sound.tap(); for (const o of panel.querySelectorAll('[data-top]')) o.setAttribute('aria-pressed', o === b); }
    else actions[b.dataset.act]?.();
  });
  panel.addEventListener('pointerdown', e => { if (e.target !== art || step !== 'dress' || line) return; e.preventDefault(); line = { top: tool, points: [], id: e.pointerId }; lines.push(line); add(e); sound.squirt(toppings[tool].bits); });
  addEventListener('pointermove', e => { if (line && open && art && e.pointerId === line.id) add(e); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (line?.id === e.pointerId) line = null; });
  addEventListener('resize', () => { if (open) paint(); });

  const api = {
    get open() { return open; }, dogs, neatness,
    near: p => Math.hypot(p.x - place.stand[0], p.z - place.stand[1]) < 0.85,
    show() { open = true; step = mine ? mine.made ? 'eat' : 'dress' : 'pick'; draw(); },
    leave() { if (!open) return; open = false; line = art = null; spots = []; panel.hidden = true; close(); },
    update(dt, player) {
      for (const d of dogs) { d.turn += dt * 0.9; if (d.away > 0) { d.away -= dt; continue; } d.done += dt / rules.seconds * d.heat; if (d.done > rules.gone) Object.assign(d, { done: 0, away: 4 }); }
      if (Math.hypot(player.x - place.stand[0], player.z - place.stand[1]) < 6) show();
      if (!open) return; live(); if (moved) { moved = false; paint(); }
      if ((sizzle -= dt) <= 0) { sizzle = 0.45; sound.sizzle(); }
    },
  };
  return api;
}
