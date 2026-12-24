// Trevor: his errands, the back of his car, turning up on every road, and the mystery. The words are in data/trevor.js.
import * as THREE from './three.js';
import { makeCar } from './models.js';
import { makePerson } from './person.js';
import { boxAround } from './traffic.js';
import { makeThing } from './props-trevor.js';
import { stops, greetings, later, errands, backseat, clues, MEETINGS, LOOKS } from '../data/trevor.js';
import { sound } from './sound.js';

const pick = l => l[Math.floor(Math.random() * l.length)], RACK = [0, 0.72, 0.62], BACK = [0, 0.98, 0.27];

export function makeTrevor({ scene, world, shift, clock, notify, me, slade, bike, player, chip, saved }) {
  const who = me, state = { errand: null, done: 0, seen: [], now: null, meetings: 0, clues: [], after: null, ...saved };
  if (!errands.some(e => e.key === state.errand)) state.errand = null;
  const things = new Map(), thing = key => { if (!things.has(key)) things.set(key, makeThing(key)); return things.get(key).clone(); };
  const errand = () => errands.find(e => e.key === state.errand), upNext = () => errands[state.done % errands.length];
  const has = key => state.clues.includes(key), allButLast = () => clues.every(c => c.last || has(c.key));
  const clockTime = () => clock.text().split('· ')[1];

  function learn(key, wait = 4500) {
    if (has(key)) return;
    state.clues.push(key); const c = clues.find(c => c.key === key);
    setTimeout(() => { notify(trevor.words(c.text), 'clue'); sound.haunt(); if (key !== 'two') notify('Added to your notebook, in the menu.', 'book'); }, wait);
  }

  // ---- The back of the car. Something new every time he turns up ----
  let looked = true, filled = null;
  function load(car) {
    const left = backseat.filter(b => !state.seen.includes(b.key) && b.key !== state.now), all = left.length ? left : backseat.filter(b => b.key !== state.now);
    const it = pick(all), { back } = car.userData; state.now = it.key; looked = false; const seat = thing(it.key); if (it.key !== 'paddle') seat.rotation.y = Math.PI;   // they look out of the back window
    back.clear(); back.add(seat); filled = car;
  }
  const lookIn = () => {
    looked = true; const it = backseat.find(b => b.key === state.now); if (!state.seen.includes(it.key)) state.seen.push(it.key);
    state.looks = (state.looks ?? 0) + 1; notify(it.note, 'back'); sound.tap(); if (it.key === 'duck') sound.item('duck'); if (state.looks >= LOOKS) learn('miles');
  };

  // ---- Out on the roads ----
  let car = null, person = null, stop = null, wait = 6, met = false, offered = false, tick = 0, last = null, chats = 0;
  const solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: -9, y1: -9 }; world.colliders.push(solid);
  const guest = { c: who, name: who.name, person: null, x: 0, y: 0, z: 0, yaw: 0, gone: true, words: '', until: 0, spoke: -9, clock: () => shift.time, say(words, s = 5) { guest.words = words; guest.spoke = shift.time; guest.until = shift.time + s; } };
  function prepare() {
    if (person) return;
    car = makeCar(who.car); person = guest.person = makePerson(who.look); person.group.rotation.order = 'YXZ'; car.visible = person.group.visible = false; scene.add(car, person.group);
  }
  // Could you see something at this spot right now?
  const inView = (x, z) => { const dx = x - player.x, dz = z - player.z, d = Math.hypot(dx, dz); return d < 175 && (d < 25 || (-Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz) / d > 0.25); };
  const hide = () => { stop = null; guest.gone = true; car.visible = person.group.visible = false; solid.y0 = solid.y1 = -9; guest.until = 0; };
  function appear() {
    // Somewhere you can not see yet, and if possible on your way
    const { x: gx, z: gz } = player.going, spots = stops.filter(s => { const d = Math.hypot(s.x - player.x, s.z - player.z); return s !== last && d > 45 && !inView(s.x, s.z); });
    if (!spots.length) return;
    const score = s => { const dx = s.x - player.x, dz = s.z - player.z, d = Math.hypot(dx, dz); return d / 100 - (dx * gx + dz * gz) / (d * (Math.hypot(gx, gz) + 1)) + Math.random() * 0.8; };
    stop = last = spots.map(s => [score(s), s]).sort((a, b) => a[0] - b[0])[0][1];
    car.position.set(stop.x, 0, stop.z); car.rotation.y = stop.yaw; car.visible = person.group.visible = true; Object.assign(solid, boxAround(stop.x, stop.z, stop.yaw), { y0: 0, y1: 1.45 });
    Object.assign(guest, { x: stop.x - Math.sin(stop.face) * 1.16, z: stop.z - Math.cos(stop.face) * 1.16, yaw: stop.face, gone: false });
    person.group.position.set(guest.x, 0, guest.z); person.group.rotation.set(0.1, guest.yaw, 0);   // leaning on the car
    met = offered = false; load(car);
  }
  const atStore = () => shift.visitors.find(v => v.c === who);

  function talk(v) {
    sound.tap();
    if (v === guest && !met) {
      met = true; state.meetings++; const words = greetings[(state.meetings - 1) % greetings.length].replace('{time}', clockTime()).replace('{name}', slade.choices.name); chats = 0; if (state.meetings >= MEETINGS) learn('watch'); v.say(words[0].toUpperCase() + words.slice(1)); return;
    }
    if (state.after) { v.say(errands.find(e => e.key === state.after).after, 6); state.after = null; return; }
    if (state.errand) { v.say(`It goes to ${errand().place.replace(/^Kevin/, 'Kevin')}. No rush.`, 5); return; }
    if (v === guest) { v.say(chats++ % 2 === 0 ? stop.say : state.meetings > 2 ? pick(later) : who.about); return; }
    v.chat = (v.chat ?? -1) + 1; const list = shift.greetings(v); v.say(v.chat % 2 ? who.about : list[(v.chat / 2) % list.length], 5);
  }

  // ---- Errands ----
  let carried = null, marker = null, dropped = null, arrow = null, label = null, shown = '';
  const mark = () => {
    if (marker) return marker;
    marker = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 46, 12, 1, true).translate(0, 23, 0), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.32, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    marker.visible = false; scene.add(marker); return marker;
  };
  function carry(key) {
    carried?.removeFromParent(); carried = key ? thing(key) : null; mark().visible = !!key; chip.hidden = !key; shown = '';
    if (key) { const e = errand(); marker.position.set(e.to[0], 0, e.to[1]); }
  }
  function accept(v) {
    offered = true; if (v) v.offered = true; const e = upNext(); state.errand = e.key; state.after = null; v.say(e.ask, 8); sound.card(); carry(e.key); trevor.changed();
    notify(`${e.item}. Follow the yellow light to ${e.place}.`, 'errand');
  }
  function deliver() {
    const e = errand(); dropped?.removeFromParent(); dropped = thing(e.key); dropped.position.set(e.to[0], 0.02, e.to[1]); dropped.rotation.y = player.yaw + Math.PI; scene.add(dropped);
    state.errand = null; state.after = e.key; state.done++; carry(null); shift.totals.tips += e.pay; shift.changed(); sound.cash(); if (e.key === 'box') { sound.clunk(); setTimeout(() => sound.clunk(), 1300); }
    notify(e.done, 'errand'); if (e.clue) learn(e.clue, 6000); trevor.changed();
  }

  const trevor = {
    state, guest, clues, errands, backseat, prepare, changed() {}, get stop() { return stop; }, get errand() { return errand(); }, get final() { return has('two'); }, allButLast, appear, load,
    // What the red button offers here. First the things you came for, then talking
    choice(soon) {
      const e = errand(), { x, z } = player;
      if (e && Math.hypot(e.to[0] - x, e.to[1] - z) < 2.3) return soon ? { label: e.act, act: deliver } : null;
      const v = atStore(), here = [v && !v.gone ? v : null, guest].filter(g => g && !g.gone && Math.hypot(g.x - x, g.z - z) < 1.9)[0];
      const parked = v ? (!v.car.moving && v.car.mesh.visible ? v.car.mesh : null) : stop ? car : null;
      if (soon) {
        if (here && here === guest && !met) return { label: 'Talk to Trevor', act: () => talk(guest) };
        if (here && !e && !state.after && !(here === guest ? offered : here.offered) && (!here.sale || here.sale.step === 'scan')) return { label: 'Any errands, Trevor?', act: () => accept(here) };
        if (parked && !looked && parked === filled) { const a = parked.rotation.y, bx = parked.position.x + Math.sin(a) * 1.2, bz = parked.position.z + Math.cos(a) * 1.2; if (Math.hypot(bx - x, bz - z) < 2.1) return { label: 'Look in the back', act: lookIn }; }
        if (here && state.after) return { label: 'Talk to Trevor', act: () => talk(here) };
        return null;
      }
      return here ? { label: 'Talk to Trevor', act: () => talk(here) } : null;
    },
    // The picture in the bunker. It is different once you know everything else
    lookAtPicture() {
      sound.tap();
      if (has('two') || (has('photo') && allButLast())) { if (has('two')) notify('Still there. Still you.', 'clue'); else learn('two', 600); return; }
      if (!has('photo')) return learn('photo', 200);
      notify('Opening day, 1974. Trevor is almost smiling. There is an empty space next to him.', 'clue');
    },
    words: text => text.replace('{name}', slade.choices.name), get you() { return slade.look; },
    pictureChanged: () => has('two') || (has('photo') && allButLast()),
    save: () => ({ ...state }),
    update(dt) {
      const v = atStore();
      if (v && v.car.mesh !== filled && v.car.mesh.userData.back) load(v.car.mesh);
      if (!v && !stop) filled = null;
      if (person) {
        const d = stop ? Math.hypot(stop.x - player.x, stop.z - player.z) : 0;
        if (stop && (v || shift.stalker.on || !shift.away || d > 130 || (met && d > 45)) && !inView(stop.x, stop.z)) { hide(); wait = 3 + Math.random() * 5; }
        if (!stop && shift.away && !v && !shift.stalker.on && (wait -= dt) <= 0) { appear(); wait = 1; }
        if (stop) {
          car.userData.lamps.visible = world.daylight.night > 0.3; car.visible = person.group.visible = d < 200;
          if (d < 60) person.animate(dt, 0, { see: d < 14 ? { x: player.x, y: player.y + 1.6, z: player.z } : null, talk: shift.time - guest.spoke < Math.min(2.6, 0.5 + guest.words.length * 0.05), pose: 'hip' });
        }
      }
      if (filled && state.now === 'disco') filled.userData.back.rotation.y += dt * 0.8; else if (filled) filled.userData.back.rotation.y = 0;
      if (dropped && Math.hypot(dropped.position.x - player.x, dropped.position.z - player.z) > 30 && !inView(dropped.position.x, dropped.position.z)) { dropped.removeFromParent(); dropped = null; }
      const e = errand(); if (!e) return; if (!carried) carry(e.key);
      // Carried on your back, or on the bike's rack
      const at = player.bike ? bike.group : slade.group, spot = player.bike ? RACK : BACK;
      if (carried && carried.parent !== at) { at.add(carried); carried.position.set(...spot); }
      const dx = e.to[0] - player.x, dz = e.to[1] - player.z, far = Math.hypot(dx, dz); marker.material.opacity = 0.32 * Math.min(1, Math.max(0.12, (far - 3) / 25));
      if ((tick -= dt) <= 0) {
        tick = 0.12; if (!arrow) { arrow = document.createElement('i'); label = document.createElement('span'); chip.replaceChildren(arrow, label); }
        const words = `${e.item} · ${e.place} · ${Math.round(far)} m`; if (words !== shown) { shown = words; label.textContent = words; }
        arrow.style.transform = `rotate(${(player.yaw - Math.atan2(-dx, -dz)).toFixed(2)}rad)`;
      }
    },
  };
  if (state.errand) carry(state.errand);
  return trevor;
}
