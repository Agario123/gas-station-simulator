// Mixing drinks at the bunker bar, and what they do to you. The recipes are in data/drinks.js.
import * as THREE from './three.js';
import { shelf, recipes, swamp, effects } from '../data/drinks.js';
import { sound } from './sound.js';

const key = list => [...list].sort().join('+'), pick = list => list[Math.floor(Math.random() * list.length)];

// ---- The panel ----
export function makeMixer({ panel, glass, memory, serve, close }) {
  let open = false, tab = 'mix', cup = [], made = null;
  const found = () => memory.found.length;
  const draw = () => {
    panel.hidden = !open; if (!open) return;
    glass.fill(made ? cup.map(() => blend(cup)) : cup.map(k => shelf[k].color));
    const book = recipes.map(r => memory.found.includes(r.name) ? `<li><b>${r.name}</b><span>${r.mix.map(k => shelf[k].name).join(' + ')}</span></li>` : `<li class="none"><b>???</b><span>${r.hint}</span></li>`).join('');
    const mix = made ? `<div class="poured"><h3>${made.name}</h3><p>${made.words}</p>${(made.gives ?? []).map(e => `<p class="hint"><b>${effects[e].name}:</b> ${effects[e].about}</p>`).join('')}</div><div class="row"><button data-do="empty">Pour it out</button><button class="main" data-do="drink">Drink it</button></div>`
      : `<div class="grid">${Object.entries(shelf).map(([k, s]) => `<button data-add="${k}" aria-pressed="${cup.includes(k)}"><i style="background:${s.color}"></i>${s.name}</button>`).join('')}</div><div class="row"><button data-do="empty" ${cup.length ? '' : 'disabled'}>Empty</button><button class="main" data-do="mix" ${cup.length > 1 ? '' : 'disabled'}>Shake it</button></div>`;
    const at = panel.querySelector('.body')?.scrollTop ?? 0;
    panel.innerHTML = `<header><div><strong>The Last Bale</strong><small>${made ? 'One of a kind' : cup.length ? cup.map(k => shelf[k].name).join(', ') : 'Tap two or three things'}</small></div><button data-do="close">Step away</button></header><nav><button data-tab="mix" class="${tab === 'mix' ? 'on' : ''}">Mix</button><button data-tab="book" class="${tab === 'book' ? 'on' : ''}">Recipes <i>${found()}/${recipes.length}</i></button></nav><div class="body">${tab === 'mix' ? mix : `<ul class="recipes">${book}</ul>`}</div>`;
    panel.querySelector('.body').scrollTop = at;
  };
  const blend = list => { const c = new THREE.Color(0, 0, 0); for (const k of list) c.add(new THREE.Color(shelf[k].color)); return c.multiplyScalar(1 / list.length); };
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { add, tab: to } = b.dataset, what = b.dataset.do;
    if (to) { tab = to; sound.tap(); }
    if (add) { if (cup.includes(add)) cup = cup.filter(k => k !== add); else if (cup.length < 3) { cup.push(add); sound.pour(); } else sound.wrong(); }
    if (what === 'empty') { cup = []; made = null; sound.pour(); }
    if (what === 'mix') {
      const r = recipes.find(r => key(r.mix) === key(cup)), strong = r?.strong ?? cup.filter(k => shelf[k].strong).length;
      made = r ? { ...r, strong } : { name: swamp.name, words: pick(swamp.words), odd: true, strong };
      sound.shake(); if (r && !memory.found.includes(r.name)) { memory.found.push(r.name); memory.save(); sound.win(); }
    }
    if (what === 'drink') { const d = made; cup = []; made = null; draw(); close(); serve(d); return; }
    if (what === 'close') return close();
    draw();
  });
  return { get open() { return open; }, show() { open = true; tab = 'mix'; draw(); }, hide() { open = false; panel.hidden = true; if (!made) { cup = []; glass.fill([]); } }, get found() { return found(); }, all: () => found() === recipes.length };
}

// ---- What the drinks do ----
export function makeBuzz({ scene, player, person, world, shift, chips, canvas, notify, passOut }) {
  const left = new Map(); let tipsy = 0, time = 0, next = 5, fire = 0, shown = '';
  // Puffs of fire that fly out of your mouth and grow
  const flame = new THREE.Group(), puff = new THREE.IcosahedronGeometry(1, 0), hues = ['#fff0a0', '#ffc23d', '#ff8a2a', '#e8501e'].map(c => new THREE.MeshBasicMaterial({ color: c }));
  const puffs = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(puff, hues[0]); m.position.set(Math.sin(i * 2.4), Math.cos(i * 2.4), 0); flame.add(m); return m; });
  flame.visible = false; flame.rotation.order = 'YXZ'; scene.add(flame);
  const has = e => left.has(e);
  const buzz = {
    get tipsy() { return tipsy; }, has, left,
    drink(d) {
      sound.gulp();
      if (d.sober) { left.clear(); tipsy = 0; notify('Your head is clear again.', 'drink'); return; }
      for (const e of d.gives ?? []) left.set(e, effects[e].seconds);
      if (d.odd) { const e = pick(Object.keys(effects).filter(e => e !== 'charm')); left.set(e, Math.max(left.get(e) ?? 0, swamp.seconds)); notify(`${swamp.name}. Something is happening: ${effects[e].name}!`, 'drink'); }
      else notify(`${d.name}. ${effects[d.gives[0]].about}`, 'drink');
      tipsy += d.strong; next = 4;
      if (tipsy >= 5) { tipsy = 1; left.clear(); passOut(); }
    },
    sober(by) { tipsy = Math.max(0, tipsy - by); },
    clear() { left.clear(); tipsy = 0; },
    update(dt) {
      time += dt; tipsy = Math.max(0, tipsy - dt / (player.seat && !player.seat.stool ? 8 : 60));
      for (const [e, s] of left) if (s - dt <= 0) { left.delete(e); notify(`${effects[e].name} wore off.`, 'wore'); } else left.set(e, s - dt);
      const m = player.mod, ease = Math.min(1, dt * 3);
      m.speed = has('zoom') ? 1.5 : 1; m.jump = has('spring') ? 1.45 : 1; m.gravity = has('moon') ? 0.34 : 1; m.sway = Math.min(1, tipsy / 4);
      m.size += ((has('tiny') ? 0.4 : 1) - m.size) * ease;
      const head = person.bone.head, big = head.scale.x + ((has('brain') ? 2 : 1) - head.scale.x) * ease; head.scale.setScalar(big);
      world.daylight.eyes(has('cat')); shift.charm = has('charm');
      const film = has('film') ? 'sepia(.85) contrast(1.08)' : ''; if (canvas.style.filter !== film) canvas.style.filter = film;
      // Burps and hiccups
      if (has('dragon') || has('hiccups')) { next -= dt; if (next < 0 && !player.script) { next = 4 + Math.random() * 4; if (has('hiccups') && (!has('dragon') || Math.random() < 0.5)) { sound.hic(); player.bump(2.3); } else { sound.burp(); fire = 0.8; } } }
      fire = Math.max(0, fire - dt); flame.visible = fire > 0;
      if (fire) { const s = player.mod.size, first = player.view === 'first', way = first ? player.yaw : player.facing; flame.position.set(player.x - Math.sin(way) * 0.22 * s, player.y + (first ? 1.45 : 1.55) * s, player.z - Math.cos(way) * 0.22 * s); flame.rotation.set(first ? player.pitch : 0, way, 0); flame.scale.setScalar(s);
        const age = 0.8 - fire; puffs.forEach((m, i) => { const t = (age - i * 0.025) / 0.42, on = t > 0 && t < 1; m.visible = on; if (!on) return; const a = i * 2.4, spread = 0.2 * t; m.position.set(Math.sin(a) * spread, Math.cos(a) * spread + t * t * 0.18, -0.1 - t * 1.5); m.scale.setScalar((0.03 + 0.17 * t) * (1 - t * t * t)); m.rotation.set(a + t * 4, a, 0); m.material = hues[Math.min(3, Math.floor(t * 4.4))]; }); }
      const list = [...left].map(([e, s]) => [effects[e].name + ' ' + Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), effects[e].color]);
      if (tipsy > 0.3) list.push([tipsy > 3 ? 'Very wobbly' : tipsy > 1.6 ? 'Wobbly' : 'A bit tipsy', '#e7b3c0']);
      const now = list.join(); if (now !== shown) { shown = now; chips.replaceChildren(...list.map(([t, c]) => { const el = document.createElement('div'); el.textContent = t; el.style.borderColor = c; return el; })); }
    },
  };
  return buzz;
}
