// Rooster: walks into the lot, yells for a while, and goes home. What he says and when he comes is in data/rooster.js.
import { makePerson } from './person.js';
import { sound } from './sound.js';
import { rooster as who } from '../data/rooster.js';

const pick = l => l[Math.floor(Math.random() * l.length)], between = (a, b) => a + Math.random() * (b - a), PACE = 1.9;

export function makeRooster({ scene, shift, clock, health, saved }) {
  const { stalker, haunt, nav, traffic } = shift; let plan = saved?.day === clock.day || saved?.at > 24 ? saved : null, life = null, person = null, player = { x: 0, z: 0 }, deck = [], shout = 0, calm = 0, fed = false, chats = 0, remark = 0;
  const v = { c: who, name: who.name, person: null, x: 0, y: 0, z: 0, yaw: 0, speed: 0, gone: true, words: '', until: 0, spoke: -9, loud: 26, clock: () => shift.time, say(words, s = 5) { v.words = words; v.spoke = shift.time; v.until = shift.time + s; } };
  const tonight = () => stalker.omen() ? 'antlered' : haunt.omen() ? 'coldone' : 'none', far = () => Math.hypot(v.x - player.x, v.z - player.z);
  // Never the same thing twice until everything has been yelled once. What is coming tonight goes first
  function yell(words) {
    if (!words) { if (!deck.length) deck = [...who.yells, ...who.truths].sort(() => Math.random() - 0.5); words = deck.pop(); }
    v.say(words, 4.5); shout = 1.9; sound.holler(Math.max(0, 1 - far() / 42) * (player.z < -0.2 && player.x > -15 && player.x < 15 ? 0.45 : 1), words.length);
    if ((remark -= 1) <= 0) { const near = shift.visitors.find(o => !o.gone && !o.ready && !o.speed && o.until < shift.time && Math.hypot(o.x - v.x, o.z - v.z) < 9); if (near) { remark = 3; later = { t: 2.2, say: () => !near.gone && near.say(pick(who.locals), 4) }; } }
  }
  let later = null;
  function* wait(s) { let t = 0; while (t < s) { const dt = yield; if (calm <= 0) t += dt; } }
  function* step(x, z) {
    let held = 0;
    for (;;) {
      const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz); if (d < 0.1) return; const dt = yield; if (calm > 0) continue;
      const go = Math.min(d, PACE * dt), nx = v.x + dx / d * go, nz = v.z + dz / d * go, close = Math.hypot(player.x - nx, player.z - nz);
      if (held < 3 && ((close < 0.6 && close < far()) || traffic.danger(nx, nz))) { held += dt; continue; }
      if (!inCar(v.x, v.z) && inCar(nx, nz)) return true;   // a car is in the way
      v.x = nx; v.z = nz; v.speed = PACE; const want = Math.atan2(-dx, -dz); v.yaw += Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw)) * Math.min(1, dt * 9);
    }
  }
  const bodies = () => [...new Set([...traffic.parked(), ...traffic.cars.map(c => c.solid).filter(s => s.y1 > 0)])];   // every car, also the moving ones
  const inCar = (x, z) => bodies().some(c => x > c.x0 - 0.15 && x < c.x1 + 0.15 && z > c.z0 - 0.15 && z < c.z1 + 0.15);
  function* walk(x, z) {
    for (let tries = 0; tries < 8; tries++) {   // finds a new way around when a car has parked on the old one
      let blocked = false;
      for (const [px, pz] of (nav.path(v.x, v.z, x, z, bodies()) ?? []).slice(1)) if (blocked = yield* step(px, pz)) break;
      if (!blocked && Math.hypot(v.x - x, v.z - z) < 1.5) return;
      yield* wait(0.5);
    }
  }
  function* visit() {
    [v.x, v.z] = who.way[0]; v.gone = false; for (const [x, z] of who.way.slice(1)) yield* step(x, z);
    const start = shift.time, kind = tonight(); let spots = [...who.spots].sort(() => Math.random() - 0.5), first = true;
    while (shift.time - start < who.stays && !fed && !shift.closed && !stalker.on) {
      const [x, z] = spots.pop() ?? pick(who.spots); yield* walk(x, z);
      for (let i = 0; i < 2 + Math.floor(Math.random() * 2) && !fed; i++) { v.yaw += between(-1.4, 1.4); yield* wait(0.4); if (fed) break; yell(first && who.tonight[kind] ? pick(who.tonight[kind]) : null); first = false; yield* wait(between(...who.every)); }
    }
    if (fed) yield* wait(6); else if (!stalker.on) { yell(pick(who.bye)); yield* wait(2); }
    yield* walk(...who.way.at(-1)); for (const [x, z] of [...who.way].reverse().slice(1)) yield* step(x, z);
  }
  const api = {
    guest: v, get here() { return !!life; },
    prepare() { if (person) return; person = v.person = makePerson(who.look); person.group.visible = false; scene.add(person.group); },
    begin() { if (life) return false; api.prepare(); fed = false; chats = 0; shout = calm = 0; v.words = ''; v.until = 0; life = visit(); life.next(); return true; },
    // What the red button offers when you stand next to him
    choice: () => {
      if (v.gone || far() > 1.9 || fed) return null;
      if (health.dog) return { label: `Give him the ${(health.dog.name ?? 'hot dog').toLowerCase()}`, act() { fed = true; person.hold(null); health.keep(null); calm = 0; shout = 0; sound.card(); v.say(who.thanks, 4.5); later = { t: 5, say: () => { v.say(who.advice[tonight()], 7); } }; } };
      return { label: 'Talk to Rooster', act() { calm = 4; shout = 0; v.say(who.calm[chats++ % who.calm.length], 4); sound.tap(); } };
    },
    save: () => plan,
    update(dt, me) {
      player = me;
      // One roll a day. He may come after midnight, which still belongs to the evening before
      const hour = plan && plan.day < clock.day ? clock.hour + 24 : clock.hour;
      if (!plan || plan.day < clock.day - 1 || (plan.day < clock.day && (plan.done || hour > who.hours[1] + 2))) plan = { day: clock.day, at: between(...who.hours), done: Math.random() > who.chance };
      else if (!plan.done && hour >= plan.at) { if (hour > plan.at + 3) plan.done = true; else if (!shift.closed && !shift.away && !stalker.on && !haunt.on) { plan.done = true; api.begin(); } }
      if (!life) return;
      v.speed = 0; calm = Math.max(0, calm - dt); shout = Math.max(0, shout - dt); if (later && (later.t -= dt) <= 0) { const { say } = later; later = null; say(); }
      if (life.next(dt).done) { life = null; v.gone = true; person.group.visible = false; return; }
      const d = far(); v.y += (nav.floor(v.x, v.z) - v.y) * Math.min(1, dt * 14); if (calm > 0 || fed && v.until > shift.time) { const want = Math.atan2(v.x - player.x, v.z - player.z); v.yaw += Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw)) * Math.min(1, dt * 7); }
      person.group.visible = d < 170; person.group.position.set(v.x, v.y, v.z); person.group.rotation.y = v.yaw;
      person.animate(dt, v.speed, { shout: shout > 0, see: (calm > 0 || fed) && d < 6 ? { x: player.x, y: player.y + 1.62, z: player.z } : null, talk: shift.time - v.spoke < Math.min(2.6, 0.5 + v.words.length * 0.05) });
    },
  };
  shift.others.push(v); return api;
}
