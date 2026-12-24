// Breakdowns: decides when something breaks, shows it, and gets it fixed again.
import * as THREE from './three.js';
import { dayMaterial } from './daylight.js';
import { sound } from './sound.js';

const pick = list => list[Math.floor(Math.random() * list.length)];

function card() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#f6f1df'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#c4252b'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 146, 256, 14);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px Overpass, Arial, sans-serif'; g.fillText('OUT OF', 128, 56, 236); g.fillText('ORDER', 128, 110, 236);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return map;
}

export function makeTrouble({ scene, world, layout, data, clock, pumps, notify, totals }) {
  const active = [], tried = new Map(), now = () => clock.day * 24 + clock.hour;
  let first = true, last = '', paper = null, shade = null;
  const signs = new THREE.Group(); scene.add(signs);
  // side: which way it faces, 1 is the highway side
  const mark = (x, y, z, side, w, h, dim) => {
    paper ??= dayMaterial(new THREE.MeshLambertMaterial({ map: card() })); shade ??= new THREE.MeshBasicMaterial({ color: '#0c0e12', transparent: true, opacity: 0.62, depthWrite: false });
    const g = new THREE.Group(); g.position.set(x, y, z); if (side < 0) g.rotation.y = Math.PI;
    if (dim) { const s = new THREE.Mesh(new THREE.PlaneGeometry(...dim), shade); s.renderOrder = 5; g.add(s); }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paper); p.position.z = 0.012; p.renderOrder = 6; g.add(p); signs.add(g); return g;
  };
  const make = {
    pump(id) {
      const free = pumps.filter(p => p.state === 'empty' && (!id || p.number === id)); if (!free.length) return null;
      const p = pick(free); p.state = 'broken';
      return { id: p.number, name: `pump ${p.number}`, pump: p, spot: [p.x + 0.45, p.z + p.side * 0.85, p.side > 0 ? 2 : 0], sign: mark(p.x - 0.12 * p.side, 1.33, p.z + p.side * 0.4, p.side, 0.72, 0.46) };
    },
    cooler(id) { const c = layout.breakable.coolers.find(c => c.name === id) ?? pick(layout.breakable.coolers); return { id: c.name, name: c.name, places: c.places, spot: c.spot, sign: mark(c.x, c.y, c.z, c.side, 0.52, 0.33, c.size) }; },
    power() { return { name: 'the power', power: true, spot: layout.breakable.power }; },
  };
  const say = { pump: t => `${t.name[0].toUpperCase() + t.name.slice(1)} just died.`, cooler: t => `The ${t.name} stopped cooling.`, power: () => 'The power is out! The breaker box is in the office.' };

  const trouble = {
    active,
    get dark() { return active.some(t => t.power); },
    blocks: place => active.some(t => t.places?.includes(place)),
    text: () => active.map(t => t.name).join(', '),
    // The one to fix first: the power, then whatever has been broken the longest
    worst: () => active.find(t => t.power && !t.busy) ?? active.find(t => !t.busy),
    near: ({ x, z }) => active.find(t => Math.hypot(t.spot[0] - x, t.spot[1] - z) < 2),
    breakIt(kind) {
      if (active.some(t => t.kind === kind)) return false;
      const t = make[kind](); if (!t) return false;
      active.push(Object.assign(t, { kind, busy: null, due: null })); last = kind; first = false;
      notify(say[kind](t), 'trouble'); sound.breakdown(); trouble.changed(); return true;
    },
    call(t) { t.due = now() + data.repairman.hours; notify(`The repairman will fix ${t.places ? 'the ' : ''}${t.name} in about ${data.repairman.hours} hours.`, 'trouble'); sound.call(); },
    fix(t, words) {
      active.splice(active.indexOf(t), 1); if (t.sign) signs.remove(t.sign); if (t.pump) t.pump.state = 'empty';
      notify(words, 'trouble'); sound.fixed(); trouble.changed();
    },
    update(dt, ready) {
      for (const t of [...active]) if (t.due !== null && now() >= t.due && !t.busy) { totals.repairs += data.repairman.cost; trouble.fix(t, `The repairman fixed ${t.places ? 'the ' : ''}${t.name}. That was $${data.repairman.cost / 100}.`); }
      world.daylight.lights(!trouble.dark, dt);
      if (!ready) return;
      data.times.forEach((slot, i) => {
        const key = clock.day + '/' + i; if (!tried.has(key)) tried.set(key, { at: slot.from + Math.random(), done: false });
        const turn = tried.get(key); if (turn.done || clock.hour < turn.at) return;
        if (clock.hour > slot.from + 3) { turn.done = true; return; }   // the clock was moved past it
        if (active.length >= data.most || (!first && Math.random() > slot.chance)) { turn.done = true; return; }
        const kinds = first ? ['pump'] : slot.kinds.filter(k => !active.some(t => t.kind === k)), fresh = kinds.filter(k => k !== last);
        if (!kinds.length) { turn.done = true; return; }
        slot.chosen = first ? 'pump' : pick(fresh.length ? fresh : kinds);
        turn.done = trouble.breakIt(slot.chosen) || clock.hour > turn.at + 1;
      });
    },
    changed() {},
    save: () => ({ first, last, broken: active.map(t => ({ kind: t.kind, id: t.id, due: t.due })), tried: [...tried].filter(([k]) => parseInt(k) >= clock.day) }),
    load(s) {
      first = s.first; last = s.last; for (const [k, v] of s.tried) tried.set(k, v);
      for (const { kind, id, due } of s.broken) { const t = make[kind]?.(id); if (t) active.push(Object.assign(t, { kind, busy: null, due })); }
    },
  };
  return trouble;
}
