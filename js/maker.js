// Your own character: turns the choices into a person, and the screen where you make them. The choices are in data/wardrobe.js.
import * as THREE from './three.js';
import { makePerson } from './person.js';
import { shared } from './daylight.js';
import { sound } from './sound.js';
import { usual, tabs, meaning, surprises } from '../data/wardrobe.js';

const pick = l => l[Math.floor(Math.random() * l.length)];
const tone = (c, by) => '#' + new THREE.Color(c).offsetHSL(0, 0, by).getHexString();
export const cleanName = t => String(t ?? '').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 12);
const groups = tabs.flatMap(t => t.groups);

// Only what is really on the list, so an old or broken save can never break the person
export function checked(c) {
  const out = { ...usual, name: cleanName(c?.name).trim() || usual.name };
  for (const { key, list, kind } of groups) { const v = c?.[key]; if (kind === 'many') out[key] = Array.isArray(v) ? list.map(l => l[0]).filter(k => v.includes(k)) : []; else if (list.some(l => l[0] === v)) out[key] = v; }
  return out;
}
export function lookOf(c) {
  const m = meaning, s = c.shirt, light = new THREE.Color(s).getHSL({}).l > 0.55, has = k => c.details.includes(k);
  return {
    skin: c.skin, hair: c.hair, hairStyle: c.hairStyle, long: c.hairStyle === 'long' || c.hairStyle === 'bob', brow: c.hairStyle === 'bald' ? tone(c.hair, 0.03) : c.hair,
    beard: c.beard === 'none' ? undefined : c.beard, beardLong: c.beard === 'short' ? 0 : undefined, hat: c.hat, cap: c.cap, hatPaint: c.hat === 'cowboy' && ['#c9b48a', '#e6b52e', '#f1f0ea'].includes(c.cap) ? 'straw' : undefined, glasses: c.glasses === 'none' ? undefined : c.glasses,
    shirt: s, trim: tone(s, light ? -0.16 : s === '#1d1e22' ? 0.35 : -0.11), top: c.top, sleeves: c.top === 'tank' ? 'short' : c.sleeves, badge: c.name.toUpperCase().slice(0, 8), under: c.top === 'flannel' ? '#e9e6dd' : undefined,
    plaid: c.top === 'flannel' ? [s, tone(s, -0.16), tone(s, 0.14), '#e9e6dd'] : undefined, loose: ['flannel', 'hoodie'].includes(c.top) ? 0.014 : 0, logo: c.print !== 'none' && ['tee', 'hoodie', 'tank'].includes(c.top) ? c.print : undefined,
    pants: c.pants, legs: c.legs, baggy: c.legs === 'sweats' ? 0.014 : c.legs === 'cargo' ? 0.01 : 0, shoes: c.shoes, mouth: c.mouth, lids: m.lids[c.lids], tired: c.lids === 'tired' || c.lids === 'done', nose: m.nose[c.nose],
    freckles: has('freckles'), blush: has('blush') ? '#d8584a' : undefined, lashes: has('lashes'), wrinkles: has('wrinkles'),
    shape: m.head[c.head], body: { ...m.build[c.build], belly: m.belly[c.belly] }, arms: m.arms[c.build] ?? 1, neck: m.neck[c.build] ?? 1, size: m.height[c.height],
  };
}
// A person who can change clothes. The game keeps hold of the same group, and only what is inside is swapped
export function makeSelf(choices) {
  const group = new THREE.Group(); let now = null, held = null;
  const self = {
    group, choices: null, get bone() { return now.bone; }, get look() { return now.look; }, get size() { return now.size; },
    animate: (...a) => now.animate(...a), hold(t) { held = t; now.hold(t); },
    wear(c) { const next = makePerson(lookOf(c)); if (now) { now.hold(null); now.group.removeFromParent(); now.dispose(); } now = next; group.add(now.group); self.choices = c; if (held) now.hold(held); now.animate(0.016, 0); },
  };
  self.wear(checked(choices)); return self;
}

export function makeMaker({ $, renderer, self, done }) {
  const box = $('maker'), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30), Z = 500;   // out of the store's light, so it looks the same day and night
  let c = null, person = null, tab = tabs[0], open = false, turn = 0, turnTo = 0.35, near = 1, first = false, then = null, built = false;
  function build() {
    if (built) return; built = true;
    const k = document.createElement('canvas'); k.width = k.height = 256; const g = k.getContext('2d'); g.fillStyle = '#7fb3a6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8fc4b6'; for (const x of [0, 128]) for (const y of [0, 128]) g.fillRect(x + 3, y + 3, 122, 122);
    const map = new THREE.CanvasTexture(k); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(22, 12); map.anisotropy = 4;
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, 6), new THREE.MeshBasicMaterial({ map, fog: false })); wall.position.set(0, 3, Z + 1.7); wall.rotation.y = Math.PI;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#56605e' })); floor.position.set(0, 0, Z - 0.8);
    const mat = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#c4252b' })); mat.position.set(0, 0.006, Z);
    const lamp = new THREE.DirectionalLight('#fff4e2', 1.1); lamp.position.set(-1.5, 3, Z - 4); lamp.target.position.set(0, 1, Z); scene.add(wall, floor, mat, lamp, lamp.target, new THREE.HemisphereLight('#ffffff', '#b9b4ac', 2.3));
    scene.background = new THREE.Color('#7fb3a6');
  }
  const dress = () => { const old = person; person = makePerson(lookOf(c)); person.group.position.set(0, 0, Z); person.group.rotation.y = turn; scene.add(person.group); if (old) { old.group.removeFromParent(); old.dispose(); } };
  const undress = () => { if (person) { person.group.removeFromParent(); person.dispose(); person = null; } };

  function draw(keep) {
    $('maker-tabs').innerHTML = tabs.map(t => `<button role="tab" data-tab="${t.key}" aria-selected="${t === tab}">${t.name}</button>`).join('');
    const on = (g, v) => g.kind === 'many' ? c[g.key].includes(v) : c[g.key] === v, at = $('maker-list').scrollTop;
    $('maker-list').innerHTML = tab.groups.filter(g => !g.when || g.when(c)).map(g => `<div role="group" aria-label="${g.name}"><h3>${g.name}</h3><div class="${g.kind === 'color' ? 'dots' : 'chips'}">${g.list.map(([v, name]) => g.kind === 'color'
      ? `<button data-set="${g.key}" data-to="${v}" aria-pressed="${on(g, v)}" aria-label="${name}" title="${name}" style="--c:${v}"></button>` : `<button data-set="${g.key}" data-to="${v}" aria-pressed="${on(g, v)}">${name}</button>`).join('')}</div></div>`).join('');
    $('maker-list').scrollTop = keep ? at : 0;
  }
  const maker = {
    get open() { return open; }, get choices() { return c; },
    show({ start = false, after = null } = {}) {
      build(); open = true; first = start; then = after; c = { ...self.choices, details: [...self.choices.details] }; tab = tabs[0]; turn = -0.5; turnTo = 0.25; near = 1;
      $('maker-name').value = c.name; $('maker-done').textContent = start ? 'Start shift' : 'Done'; $('maker-cancel').hidden = start; box.hidden = false; document.body.classList.add('making', 'paused'); draw(); dress();
    },
    close(keep) {
      if (!open) return; open = false; box.hidden = true; document.body.classList.remove('making', 'paused'); document.activeElement?.blur(); undress();
      if (keep) { c.name = cleanName(c.name).trim() || usual.name; self.wear(c); done(c); }
      const f = then; then = null; if (keep) f?.();
    },
    escape() { if (!first) maker.close(false); },
    frame(dt) {
      turn += (turnTo - turn) * Math.min(1, dt * 10); near += ((tab.near ? 1 : 0) - near) * Math.min(1, dt * 5);
      const w = innerWidth, h = innerHeight, r = $('maker-panel').getBoundingClientRect(), tall = h > w, seen = tall ? h - r.height : h;
      camera.aspect = w / h; const s = person.size, y = (1.62 * near + 0.93 * (1 - near)) * s, need = (0.78 * near + 2.15 * (1 - near)) * s;   // how many meters have to fit
      const wide = tall ? w : w - r.width, meters = Math.max(need, need * 0.62 * seen / wide), far = meters * (h / seen) / 2 / Math.tan(camera.fov * Math.PI / 360);
      camera.position.set(0, y + 0.05, Z - far); camera.lookAt(0, y, Z); camera.setViewOffset(w, h, tall ? 0 : r.width / 2, tall ? r.height / 2 : 0, w, h); camera.updateProjectionMatrix();
      person.group.rotation.y = turn; person.animate(dt, 0, { see: Math.abs(Math.sin(turn / 2)) < 0.75 ? { x: 0, y: y + 0.1, z: Z - far } : null });
      const { uOut, uRide } = shared, day = uOut.value.clone(), ride = uRide.value, shadows = renderer.shadowMap.needsUpdate; uOut.value.set(1, 1, 1); uRide.value = 0; renderer.shadowMap.needsUpdate = false;
      renderer.render(scene, camera);
      uOut.value.copy(day); uRide.value = ride; renderer.shadowMap.needsUpdate = shadows;
    },
    surprise() {
      const name = c.name; for (const g of groups) c[g.key] = g.kind === 'many' ? g.list.map(l => l[0]).filter(() => Math.random() < 0.2) : pick(g.list)[0];
      if (Math.random() < 0.85 && c.skin === '#8fae7f') c.skin = '#bb8259'; if (Math.random() < 0.5) c.beard = 'none'; if (Math.random() < 0.6) c.hair = pick(groups.find(g => g.key === 'hair').list.slice(0, 9))[0];
      c.name = name === usual.name || surprises.includes(name) ? pick(surprises.filter(n => n !== name)) : name; $('maker-name').value = c.name;
    },
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; sound.tap(); const { set, to } = b.dataset;
    if (b.dataset.tab) { tab = tabs.find(t => t.key === b.dataset.tab); draw(); $('maker-tabs').querySelector('[aria-selected=true]').focus({ preventScroll: true }); return; }
    if (set) { if (Array.isArray(c[set])) c[set] = c[set].includes(to) ? c[set].filter(k => k !== to) : [...c[set], to]; else c[set] = to; if (set === 'top') c.sleeves = ['hoodie', 'flannel'].includes(to) ? 'long' : 'short'; draw(true); dress(); $('maker-list').querySelector(`[data-set="${set}"][data-to="${to}"]`)?.focus({ preventScroll: true }); return; }
    if (b.id === 'maker-dice') { maker.surprise(); draw(true); dress(); } if (b.id === 'maker-reset') { c = { ...usual, details: [] }; $('maker-name').value = c.name; draw(true); dress(); }
    if (b.id === 'maker-done') maker.close(true); if (b.id === 'maker-cancel') maker.close(false);
  });
  const field = $('maker-name');
  field.addEventListener('input', () => { const v = cleanName(field.value); if (v !== field.value) field.value = v; c.name = v; });
  field.addEventListener('change', () => { if (open && c.top === 'work') dress(); });
  for (const n of ['keydown', 'keyup']) field.addEventListener(n, e => { e.stopPropagation(); if (n === 'keydown' && e.key === 'Enter') field.blur(); });   // letters are for the name, not for walking
  const stage = $('maker-stage'); let x = null;
  stage.addEventListener('pointerdown', e => { x = e.clientX; field.blur(); try { stage.setPointerCapture(e.pointerId); } catch {} });
  stage.addEventListener('pointermove', e => { if (x !== null) { turnTo += (e.clientX - x) * 0.013; x = e.clientX; } });
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { x = null; });
  return maker;
}
