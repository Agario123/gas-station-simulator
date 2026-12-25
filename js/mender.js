// Fixing the barn: what is broken, how it looks broken, and the three little games to fix it. Words and numbers are in data/repairs.js.
import * as THREE from './three.js';
import { merged } from './models.js';
import { sound } from './sound.js';
import { shared } from './daylight.js';
import { stallDoor } from './props-barn.js';
import { repairs, games } from '../data/repairs.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), no = { solid: false }, pick = l => l[Math.floor(Math.random() * l.length)];

export function makeMender({ scene, panel, notify, health, onOpen, onClose }) {
  const eye = new THREE.PerspectiveCamera(), models = {}; let key = null, open = false, game = null, parts = {}, done = null, time = 0, holding = false;

  // ---- What is broken. Each has a broken look, and the ones that move have a whole look too ----
  function build() {
    const add = (name, group, [x, y, z] = [0, 0, 0]) => { group.position.set(x, y, z); group.visible = false; scene.add(group); return models[name] = group; };
    const { roof, fence, door, lantern } = repairs, tilt = Math.atan2(1.9, 5.8);
    // Roof: a dark hole, a panel that flaps, and a ladder
    const hole = new THREE.Group(); hole.add(merged(b => b.box(0, 0.035, 0, 1.5, 0.012, 1.3, '#1f1712', no))); const flap = new THREE.Group(); flap.position.set(-0.72, 0.06, 0); flap.add(merged(b => { for (let i = 0; i < 6; i++) b.box(0.72, i % 2 ? 0.02 : 0, -0.55 + i * 0.22, 1.5, 0.02, 0.22, i % 2 ? '#8a4a2f' : '#7c4029', no); })); hole.add(flap); hole.rotation.z = -tilt; add('roof', hole, roof.at); hole.userData.flap = flap;
    const ladder = add('ladder', merged(b => { for (const z of [-0.24, 0.24]) b.box(0, 0, z, 0.06, 2.75, 0.05, '#b7bcbd', no); for (let i = 0; i < 8; i++) b.box(0, 0.28 + i * 0.32, 0, 0.04, 0.04, 0.46, '#9aa1a3', no); }), roof.ladder); ladder.rotation.z = 0.24;
    // Fence: this one piece of it is always ours
    const post = b => { for (const z of [-1.5, 1.5]) b.box(0, -0.06, z, 0.13, 1.1, 0.13, '#96694a', no); b.box(0, 0.8, 0, 0.05, 0.13, 3, '#96694a', no); };
    add('fence', merged(b => { post(b); b.add(new THREE.BoxGeometry(0.05, 0.13, 1.45).rotateX(0.42).translate(0, 0.16, -0.82), '#96694a', 'solid'); b.add(new THREE.BoxGeometry(0.05, 0.13, 1.35).rotateX(-0.36).rotateY(0.35).translate(0.12, 0.14, 0.72), '#96694a', 'solid'); }), fence.at);
    add('fenceok', merged(b => { post(b); b.box(0, 0.35, 0, 0.05, 0.13, 3, '#96694a', no); }), fence.at);
    // Stall door: hangs from one wheel, or straight
    const panelDoor = () => merged(b => stallDoor(b, 0, 0, -1, 1.7, '#a8745a')); add('doorok', panelDoor(), door.at); const hang = add('door', panelDoor(), [door.at[0] + 0.12, door.at[1] - 0.02, door.at[2]]); hang.rotation.set(0.13, 0, -0.07);
    // Lantern: soot over the glass
    add('lantern', merged(b => b.tube(0, -0.125, 0, 0.074, 0.245, '#2a2622', { ...no, sides: 8 })), lantern.at);
  }
  function look() {
    if (!models.roof) build(); const m = models;
    m.roof.visible = m.ladder.visible = key === 'roof'; m.fence.visible = key === 'fence'; m.fenceok.visible = !m.fence.visible; m.door.visible = key === 'door'; m.doorok.visible = !m.door.visible; m.lantern.visible = key === 'lantern';
    shared.uLanterns.value.fill(1); if (key === 'lantern') shared.uLanterns.value[repairs.lantern.number] = 0;
  }

  // ---- The panel ----
  const rules = () => games[repairs[key].game];
  const fresh = () => { const r = rules(); game = { n: 0, hits: 0, at: 0, way: 1, level: 0, held: 0, wait: 0, zone: zone(0), say: repairs[key].start }; if (r.kind === 'lift') game.zone = r.zone; };
  const zone = n => { const r = rules(); if (r.kind === 'lift') return r.zone; const w = r.width - r.narrow * n, a = r.kind === 'twist' ? r.high - w : 0.12 + Math.random() * (0.76 - w); return [a, a + w]; };
  function draw() {
    panel.hidden = !open; if (!open) return; const r = rules(), j = repairs[key];
    panel.innerHTML = `<header><div><strong>${j.title}</strong><p data-live="say"></p></div><button data-act="leave">Step back</button></header><div class="body"><div class="gauge ${r.kind === 'lift' ? 'up' : ''}"><i data-live="zone"></i><b data-live="mark"></b></div><p class="count" data-live="count"></p><button class="main" id="mend">${r.button}</button><p class="hint">${r.hint}</p></div>`;
    parts = Object.fromEntries([...panel.querySelectorAll('[data-live]')].map(e => [e.dataset.live, e])); live();
  }
  function live() {
    if (!open || !parts.mark) return; const r = rules(), up = r.kind === 'lift', at = up ? game.level : game.at, [a, b] = game.zone, text = r.count.replace('{n}', up ? Math.round(clamp(game.held / r.hold, 0, 1) * 100) : game.n).replace('{m}', r.times);
    parts.mark.style[up ? 'bottom' : 'left'] = at * 100 + '%'; parts.zone.style[up ? 'bottom' : 'left'] = a * 100 + '%'; parts.zone.style[up ? 'height' : 'width'] = (b - a) * 100 + '%';
    if (parts.say.textContent !== game.say) parts.say.textContent = game.say; if (parts.count.textContent !== text) parts.count.textContent = text; parts.mark.classList.toggle('good', at >= a && at <= b);
  }
  function step() { game.n++; if (game.n >= rules().times) return finish(); game.zone = zone(game.n); game.at = 0; game.way = 1; }
  function finish() { const k = key; api.leave(); key = null; look(); sound.fixed(); done?.(k); }
  function press() {
    const r = rules(); if (!open || game.wait > 0) return; const good = v => v >= game.zone[0] && v <= game.zone[1];
    if (r.kind === 'nail') {
      const mid = (game.zone[0] + game.zone[1]) / 2;
      if (good(game.at)) { sound.clunk(); game.wait = 0.35; game.say = pick(r.words.good); step(); } else if (Math.abs(game.at - mid) > 0.42) { game.wait = 0.8; game.say = pick(r.words.thumb); health.hurt(1, 'Your thumb.', { alone: true, least: 1 }); } else { sound.clack(0.5); game.wait = 0.45; game.say = pick(r.words.miss); }
    }
    if (r.kind === 'lift') { game.level = Math.min(1, game.level + r.heave); if (Math.random() < 0.25) sound.creak(); else sound.clack(0.2); }
    if (r.kind === 'twist') holding = true;
    live();
  }
  function release() {
    const r = open && rules(); if (!holding) return; holding = false; if (!r || r.kind !== 'twist' || !game.at) return;
    if (game.at >= game.zone[0]) { sound.ratchet(); game.say = pick(r.words.good); step(); } else { game.at = 0; game.say = pick(r.words.miss); }
    live();
  }
  panel.addEventListener('pointerdown', e => { if (e.target.id === 'mend') { e.preventDefault(); press(); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, release);
  panel.addEventListener('contextmenu', e => e.preventDefault());
  panel.addEventListener('click', e => { if (e.target.closest('[data-act]')) { sound.tap(); api.leave(); } });
  for (const n of ['keydown', 'keyup']) addEventListener(n, e => { if (!open || e.code !== 'Space' && e.code !== 'Enter' || e.target.dataset?.act) return; e.preventDefault(); if (n === 'keyup') release(); else if (!e.repeat) press(); });

  const api = {
    eye, get open() { return open; }, get key() { return key; }, get game() { return game; }, press, release,
    // Break something, or put everything back in order
    set(k, then) { if (open) api.leave(); key = k; done = then; look(); },
    near: p => !!key && Math.hypot(p.x - repairs[key].spot[0], p.z - repairs[key].spot[1]) < 1.7,
    choice: () => ({ label: repairs[key].label, act: () => { sound.tap(); if (key === 'roof') sound.rung(); eye.position.set(...repairs[key].eye); eye.lookAt(...repairs[key].look); open = true; fresh(); onOpen(); draw(); } }),
    leave() { if (!open) return; open = holding = false; panel.hidden = true; parts = {}; onClose(); },
    update(dt, player) {
      if (!models.roof) look(); time += dt;
      const away = Math.hypot(player.x + 150, player.z + 260) > 150; for (const n of ['fenceok', 'doorok']) models[n].visible = !away && key !== n.slice(0, -2);
      if (key === 'roof') models.roof.userData.flap.rotation.z = 0.2 + Math.abs(Math.sin(time * 2.1) * Math.sin(time * 0.7)) * 0.4;
      if (!open) return; const r = rules(); game.wait = Math.max(0, game.wait - dt);
      if (r.kind === 'nail' && !game.wait) { game.at += game.way * dt * (r.speed + r.faster * game.n); if (game.at > 1 || game.at < 0) { game.at = clamp(game.at, 0, 1); game.way *= -1; } }
      if (r.kind === 'lift') { game.level = Math.max(0, game.level - dt * r.heavy * (0.5 + game.level)); const ok = game.level >= game.zone[0] && game.level <= game.zone[1]; if (ok) { game.held += dt; game.say = r.words.good; } else if (game.level > game.zone[1]) game.say = r.words.high; else if (game.held) game.say = r.words.low; if (game.held >= r.hold) return finish(); }
      if (r.kind === 'twist') { if (holding) { game.at += dt * (r.speed + r.faster * game.n) * (0.6 + game.at); if (game.at > game.zone[1]) { holding = false; game.at = 0; game.n = Math.max(0, game.n - 1); game.zone = zone(game.n); sound.glass(0.7); game.say = pick(r.words.pop); } } }
      live();
    },
  };
  return api;
}
