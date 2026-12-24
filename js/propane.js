// Filling propane tanks: the tanks people bring, the hose, and the mini-game at the cage. Prices and words are in data/propane.js.
import * as THREE from './three.js';
import { merged } from './models.js';
import { sound } from './sound.js';
import { propane as rules, words, regulars, bad, flaws } from '../data/propane.js';

const pick = l => l[Math.floor(Math.random() * l.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), money = c => '$' + (c / 100).toFixed(2);
const deco = { solid: false }, paints = ['#f1f1ec', '#d9dcdc', '#e8e2cf', '#c9d4d9'], TURNS = 2;   // turns until the hose is tight

// A grill tank, standing on the ground
function makeTank({ color, flaw }) {
  return merged(b => {
    const c = flaw === 'old' ? '#b9b49a' : color;
    b.tube(0, 0, 0, 0.115, 0.045, '#8b9195', { ...deco, sides: 14 });
    b.tube(0, 0.04, 0, 0.12, 0.05, c, { ...deco, top: 0.155, sides: 16 }); b.tube(0, 0.09, 0, 0.155, 0.2, c, { ...deco, sides: 16 }); b.tube(0, 0.29, 0, 0.155, 0.06, c, { ...deco, top: 0.085, sides: 16 });
    b.tube(0, 0.18, 0, 0.158, 0.012, '#aeb3b2', { ...deco, sides: 16 });
    for (const a of [-0.9, 0.9, 2.3, -2.3]) b.box(Math.sin(a) * 0.1, 0.33, Math.cos(a) * 0.1, 0.035, 0.11, 0.035, c, deco);
    b.tube(0, 0.425, 0, 0.115, 0.022, c, { ...deco, sides: 16 });
    b.tube(0, 0.34, 0, 0.022, 0.06, '#c9a24a', { ...deco, sides: 8 }); b.tube(0.035, 0.355, 0, 0.016, 0.05, '#c9a24a', { ...deco, axis: 'x', sides: 8 }); b.tube(0, 0.4, 0, 0.03, 0.02, '#2d4f9a', { ...deco, sides: 8 });
    b.box(0, 0.2, 0.152, 0.12, 0.07, 0.012, '#c4252b', deco);
    if (flaw === 'rust') for (let i = 0; i < 46; i++) { const a = i * 2.4, k = (i * 7 % 23) / 23, y = 0.075 + k * k * 0.24, r = 0.05 - k * 0.022; b.blob(Math.sin(a) * (0.163 - r), y, Math.cos(a) * (0.163 - r), r, r * (0.7 + (i % 3) * 0.2), r, ['#8a4a22', '#6f3a1c', '#a35a2a'][i % 3], { detail: 1 }); }
    if (flaw === 'dent') { b.blob(0.075, 0.18, 0.11, 0.07, 0.085, 0.04, '#7b8284', { detail: 2 }); b.blob(0.082, 0.175, 0.124, 0.047, 0.058, 0.032, '#4a5052', { detail: 2 }); }
  });
}

export function makePropane({ scene, place, panel, shift, notify, close, marker: chip }) {
  const { totals } = shift; let job = null, open = false, holding = false, turning = null, hiss = 0, tick = 0, speed = 0, parts = {}, arrow, label, said = '';
  const at = new THREE.Vector3(...place.tank), nozzle = new THREE.Vector3(...place.hose);
  // The hose, and the white mist when gas gets out
  const hoseLook = new THREE.MeshLambertMaterial({ color: '#17181b' }), hose = new THREE.Mesh(new THREE.BufferGeometry(), hoseLook); hose.visible = false; scene.add(hose);
  const mistLook = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false }), puff = new THREE.IcosahedronGeometry(1, 1), mist = new THREE.Group(); let fog = 0, age = 0;
  for (let i = 0; i < 9; i++) mist.add(new THREE.Mesh(puff, mistLook)); mist.visible = false; scene.add(mist);
  const light = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); light.position.set(place.stand[0], 7, place.stand[1]); light.visible = false; scene.add(light);
  const drape = on => {
    hose.visible = on; if (!on) return;
    hose.geometry.dispose(); const end = at.clone().add(new THREE.Vector3(0.05, 0.38, 0));
    hose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([nozzle, nozzle.clone().add(new THREE.Vector3(0.22, -0.32, 0.02)), end.clone().add(new THREE.Vector3(0.24, 0.1, 0.1)), end]), 18, 0.016, 6);
  };

  // ---- The tanks they bring ----
  function newTank(who, some) {
    const own = regulars[who], flaw = Math.random() < (own?.bad ?? bad) ? pick(['old', 'rust', 'dent']) : null, now = new Date(), years = flaw === 'old' ? rules.tooOld + 1 + Math.floor(Math.random() * 14) : 1 + Math.floor(Math.random() * 9);
    const made = new Date(now.getFullYear() - years, Math.floor(Math.random() * (now.getMonth() + 1)), 1), left = some || Math.random() < 0.55 ? 0 : Math.round(3 + Math.random() * 15) / 10;
    return { flaw, years, made, left, want: some, level: left, goal: some ? left + some : rules.full, pumped: 0, lost: 0, tight: 0, valve: false, step: 'look', color: pick(paints) };
  }
  const now = () => job?.tanks[job.on], per = g => Math.round(g * rules.price / 25) * 25;
  const lose = (cents, why) => { totals.waste = (totals.waste ?? 0) + cents; notify(`${why} ${money(cents)} of propane lost.`, 'propane'); shift.changed(); };

  // ---- The panel ----
  const button = (act, text, look = '') => `<button data-act="${act}" class="${look}">${text}</button>`;
  const spotOn = g => clamp(g / rules.most, 0, 1) * 100;
  function draw() {
    panel.hidden = !open; if (!open) return;
    const t = now(), many = job.tanks.length > 1 ? `Tank ${job.on + 1} of ${job.tanks.length}. ` : '', order = t.want ? `${t.want} gallons, please` : 'Fill it up';
    const head = `<header><div><strong>${job.v.name}</strong><p>${many}${order}</p></div>${button('away', 'Step away')}</header>`;
    let body = '';
    if (t.step === 'look') body = `<h3>Is this tank safe to fill?</h3><dl class="tag"><dt>Made</dt><dd>${t.made.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</dd><dt>Today</dt><dd>${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</dd></dl>
      <p class="hint">Turn it down if it is more than ${rules.tooOld} years old, rusted, or badly dented.</p><div class="row">${button('refuse', "Can't fill it")}${button('hook', 'Hook it up', 'main')}</div>`;
    if (t.step === 'hook') body = `<h3>Turn the wheel until it clicks</h3><button id="crank" data-act="nudge" aria-label="Tighten the hose"><i></i><span>↻</span></button><div class="row">${button('valve', 'Open the gas', t.tight < 1 ? '' : 'main')}</div>`;
    if (t.step === 'fill') body = `<div class="read"><p><b data-live="pumped"></b><span>gallons</span></p><p><b data-live="price"></b><span>${money(rules.price)} each</span></p></div>
      <div class="level"><div class="want" style="left:${spotOn(t.goal + rules.green[0])}%;width:${spotOn(rules.green[1] - rules.green[0])}%"></div><div class="in" data-live="bar"></div></div><p class="hint" data-live="hint"></p>
      <button id="pump" class="main">Hold to fill</button><div class="row">${t.tight < 1 ? button('tighten', 'Tighten it', 'gold') : button('bleed', 'Let some out')}${button('stop', 'Done filling')}</div>`;
    if (t.step === 'close') body = `<h3>Close up</h3><p class="hint">${t.valve ? 'Mind the order.' : 'The valve is shut. The hose can come off.'}</p><div class="grid two">${button('unhook', 'Take the hose off')}<button data-act="shut"${t.valve ? '' : ' disabled'}>Shut the valve</button></div>`;
    panel.innerHTML = head + `<div class="body">${body}</div>`;
    parts = Object.fromEntries([...panel.querySelectorAll('[data-live]')].map(e => [e.dataset.live, e])); parts.wheel = panel.querySelector('#crank i'); said = ''; live();
  }
  function live() {
    const t = now(); if (!open || !t) return;
    if (parts.wheel) parts.wheel.style.transform = `rotate(${(t.tight * TURNS * 360).toFixed(0)}deg)`;
    if (!parts.bar) return;
    parts.pumped.textContent = t.pumped.toFixed(1); parts.price.textContent = money(per(t.pumped)); parts.bar.style.width = spotOn(t.level) + '%';
    const off = t.level - t.goal, state = t.tight < 1 && holding ? 'leak' : off > rules.green[1] ? 'over' : off >= rules.green[0] ? 'good' : 'low';
    if (state === said) return; said = state; parts.bar.dataset.look = state;
    parts.hint.textContent = { leak: 'The hose is leaking! Gas is getting out, and you pay for it.', over: t.want ? 'Past the mark. They only pay for what they asked for.' : 'Too full! Let some out.', good: "Right on the mark. That's a perfect fill.", low: t.pumped ? 'Stop in the green part.' : t.left ? 'There is still some in it. Stop in the green part.' : 'Let go in the green part. Tap for a little at a time.' }[state];
  }
  const next = () => {
    drape(false); const { v } = job; job.on++;
    if (job.on < job.tanks.length) { job.tanks[job.on - 1].mesh.position.set(...spare(job.on - 1)); now().mesh.position.copy(at); sound.clunk(); return draw(); }
    // All done: what they say, and the tip
    const done = job.tanks.filter(t => !t.refused), w = regulars[v.name], say = k => w?.[k] ?? words[k];
    if (done.length) {
      const perfect = done.every(t => t.perfect) && !job.slip, light = done.some(t => t.light), heavy = done.some(t => t.heavy);
      if (perfect) { const tip = pick(w?.tips ?? rules.tips) * (shift.charm ? 2 : 1); totals.tips += tip; sound.win(); notify(`Perfect fill! ${v.name} tipped you ${money(tip)}.`, 'propane'); }
      v.say(light ? say('light') : heavy ? say('heavy') : perfect ? say('perfect') : say('fine'), 5);
    }
    shift.changed(); job.state = 'filled'; api.leave();
  };
  const spare = i => [at.x + 0.62, 0, at.z + 0.55 - i * 1.1];   // where the other tank waits
  const crank = by => { const t = now(); if (!t || t.step !== 'hook' || t.tight >= 1) return; const was = t.tight; t.tight = clamp(t.tight + by / TURNS, 0, 1); if (Math.floor(was * 16) !== Math.floor(t.tight * 16)) sound.clack(0.25); if (t.tight >= 1) { sound.clunk(); notify('Click. The hose is tight.', 'propane'); panel.querySelector('[data-act=valve]').className = 'main'; } live(); };
  const actions = {
    away() { api.leave(); },
    refuse() {
      const t = now(), { v } = job, w = regulars[v.name]; t.refused = true; sound.tap();
      if (t.flaw) { notify(flaws[t.flaw].replace('{years}', t.years), 'propane'); v.say(w?.no ?? words.bad, 5); }
      else { if (!job.lost) totals.missed++; job.lost = true; notify('Nothing was wrong with that tank. You turned down a good customer.', 'propane'); v.say(w?.wrong ?? words.wrong, 5); }
      next();
    },
    hook() { now().step = 'hook'; drape(true); sound.clink(); draw(); },
    nudge() { if (!actions.spun) crank(0.25); actions.spun = false; },
    valve() { const t = now(); t.valve = true; t.step = 'fill'; sound.creak(0.6); draw(); },
    tighten() { const t = now(); t.valve = false; t.step = 'hook'; sound.creak(0.5); draw(); },
    bleed() { const t = now(), out = Math.min(0.1, t.level - t.left, t.pumped); if (out <= 0) return; t.level -= out; t.pumped -= out; t.lost += out; fog = 0.5; sound.hiss(0.6); live(); },
    stop() { const t = now(); if (!t.pumped) { sound.wrong(); parts.hint.textContent = 'Nothing in it yet.'; said = ''; return; } t.step = 'close'; sound.tap(); draw(); },
    shut() { now().valve = false; sound.creak(0.6); draw(); },
    unhook() {
      const t = now(), off = t.level - t.goal;
      if (t.valve) { t.valve = false; job.slip = true; fog = 1.4; sound.hiss(1); sound.gasp(); lose(rules.spray, 'You took the hose off with the valve open!'); } else sound.clink();
      t.light = off < rules.green[0]; t.heavy = !!t.want && off > rules.green[1]; t.perfect = !t.light && !t.flaw && off <= rules.green[1] && !t.lost;
      t.gallons = Math.round((t.heavy ? t.want : t.pumped) * 10) / 10; t.price = Math.max(0, per(t.gallons) - (t.light ? Math.min(rules.light, per(t.gallons)) : 0));
      if (t.lost >= 0.05) lose(Math.max(25, per(t.lost)), 'Gas got out along the way.');
      if (!t.want && off > rules.green[1]) { totals.fines += rules.over; notify(`That tank was too full to be safe. You got a ${money(rules.over)} fine.`, 'propane2'); }
      if (t.flaw) { totals.fines += rules.fine; notify(`You filled a bad tank: ${{ old: `it was ${t.years} years old`, rust: 'it was rusted', dent: 'it had a big dent' }[t.flaw]}. You got a ${money(rules.fine)} fine.`, 'propane2'); }
      next();
    },
  };
  panel.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && open && now() && !b.disabled) actions[b.dataset.act](); });
  // Holding the big button fills. Turning a finger around the wheel tightens
  const angle = e => { const r = panel.querySelector('#crank').getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  panel.addEventListener('pointerdown', e => {
    if (e.target.closest('#pump')) { holding = true; e.preventDefault(); }
    if (e.target.closest('#crank')) { turning = angle(e); actions.spun = false; e.preventDefault(); }
  });
  addEventListener('pointermove', e => { if (turning === null || !open || !parts.wheel) return; const a = angle(e), d = Math.atan2(Math.sin(a - turning), Math.cos(a - turning)); turning = a; if (Math.abs(d) > 0.02) actions.spun = true; if (d > 0) crank(d / (Math.PI * 2)); });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { holding = false; turning = null; });
  for (const n of ['keydown', 'keyup']) panel.addEventListener(n, e => { if (e.target.id === 'pump' && (e.code === 'Space' || e.code === 'Enter')) { holding = n === 'keydown'; e.preventDefault(); } });

  const api = {
    get open() { return open; }, get job() { return job; }, words, rules,
    // Does this customer want propane? Gives how many tanks, and how much
    wanted(c, hour, friend) {
      if (job || hour < rules.hours[0] || hour > rules.hours[1]) return null;
      const own = regulars[c.name]; if (friend ? !own || Math.random() > own.often : Math.random() > rules.chance) return null;
      return api.order(c);
    },
    order(c) {
      const own = regulars[c.name], n = own ? pick(own.tanks) : Math.random() < 0.12 ? 2 : 1, some = !own && n === 1 && Math.random() < 0.3 ? pick([2, 3, 4]) : 0;
      return { n, some, ask: pick(n > 1 ? own?.two ?? words.two : some ? words.some : own?.ask ?? words.ask).replace('{n}', some) };
    },
    begin(v) {
      const { n, some } = v.propane; job = { v, on: 0, state: 'coming', tanks: Array.from({ length: n }, () => newTank(v.name, some)) };
      for (const t of job.tanks) t.mesh = makeTank(t);
      light.visible = true; notify(`Meet ${v.name} at the propane cage, around the left side of the store.`, 'propane');
      return job;
    },
    // Tanks go from the car to the cage in their hands, and back
    inHand() { const g = new THREE.Group(); job.tanks.forEach((t, i) => { const m = t.mesh; m.removeFromParent(); m.position.set(job.tanks.length > 1 ? i * 0.34 - 0.06 : 0, -0.42, 0); m.rotation.set(0, 0, 0); g.add(m); }); return g; },
    setDown() { job.tanks.forEach((t, i) => { t.mesh.removeFromParent(); t.mesh.position.set(...(i === 0 ? [at.x, at.y, at.z] : spare(i))); t.mesh.rotation.set(0, Math.PI / 2, 0); scene.add(t.mesh); }); job.state = 'ready'; sound.clunk(); },
    say(v, k) { const s = regulars[v.name]?.[k] ?? words[k]; return Array.isArray(s) ? pick(s) : s; },
    end() { if (!job) return; if (open) api.leave(); for (const t of job.tanks) { t.mesh.removeFromParent(); t.mesh.geometry.dispose(); } job = null; drape(false); light.visible = false; chip.hidden = true; },
    near: p => job?.state === 'ready' && Math.hypot(p.x - place.stand[0], p.z - place.stand[1]) < 1.7,
    show() { open = true; draw(); }, leave() { if (!open) return; open = false; holding = false; turning = null; panel.hidden = true; parts = {}; close(); },
    update(dt, player) {
      const t = now();
      speed = Math.max(0, Math.min(1, speed + (open && holding && t?.step === 'fill' ? dt * 5 : -dt * 9)));
      if (open && t?.step === 'fill' && speed > 0 && t.level < rules.most) {
        const flow = rules.speed * speed * dt, leak = t.tight < 1 ? 0.3 : 0;
        t.level = Math.min(rules.most, t.level + flow * (1 - leak)); t.pumped = t.level - t.left; t.lost += flow * leak; if (leak) fog = Math.max(fog, 0.3);
        if ((hiss -= dt) <= 0) { hiss = 0.2; sound.hiss(leak ? 0.6 : 0.22); }
        live();
      } else if (parts.bar) live();
      if (!t?.want && t?.step === 'fill' && t.level > t.goal + rules.green[1] && holding) fog = Math.max(fog, 0.25);   // it spits when it is too full
      mist.visible = fog > 0; if (fog > 0) { fog -= dt; age += dt; mist.children.forEach((m, i) => { const k = (age * 1.6 + i / 9) % 1, a = i * 2.4; m.position.set(at.x + 0.08 + Math.cos(a) * k * 0.3 + k * 0.2, at.y + 0.4 + k * 0.45, at.z + Math.sin(a) * k * 0.3); m.scale.setScalar(0.03 + k * 0.12); }); }
      // The way there, while they are waiting
      const show = !!job && job.state !== 'filled' && !open; light.visible = show; chip.hidden = !show; if (!show) return;
      const dx = place.stand[0] - player.x, dz = place.stand[1] - player.z, far = Math.hypot(dx, dz); light.material.opacity = 0.24 * clamp((far - 3) / 20, 0.1, 1);
      if ((tick -= dt) <= 0) { tick = 0.12; if (!arrow) { arrow = document.createElement('i'); label = document.createElement('span'); chip.replaceChildren(arrow, label); } label.textContent = `Fill ${job.v.name}'s ${job.tanks.length > 1 ? 'tanks' : 'tank'} · Propane cage · ${Math.round(far)} m`; arrow.style.transform = `rotate(${(player.yaw - Math.atan2(-dx, -dz)).toFixed(2)}rad)`; }
    },
  };
  return api;
}
