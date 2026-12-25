// What Artex does: wanders around the barn, eats, bites, and now and then turns up in the store. Words and numbers are in data/artex.js.
import { makeHorse } from './horse.js';
import { sound } from './sound.js';
import { artex as who } from '../data/artex.js';

const pick = l => l[Math.floor(Math.random() * l.length)], between = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export function makeArtex({ scene, world, shift, clock, health, roads, player, notify, saved }) {
  const { nav, traffic, stalker, haunt, totals } = shift, { store, words } = who;
  const state = { met: false, trust: 0, day: 0, fed: 0, bag: 0, good: 0, pushed: 0, due: Math.max(store.first, clock.day + (clock.hour > store.hours[1] ? 1 : 0)), out: 0, ...saved };
  const v = { name: who.name, big: true, squeeze: who.squeeze, x: -150, y: 0, z: -219, yaw: 2, speed: 0, gone: true }, solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: -9, y1: -9 }; world.colliders.push(solid); shift.others.push(v); roads.others.push(v);
  let horse = null, life = null, where = 'field', sitting = false, credit = 0, grazing = false, chew = 0, warn = 0, target = null, snap = 0, rest = 3, idle = 0, told = false, eaten = 0, munch = 0, follow = 0, met = new Set(), leaving = false, rider = null, waved = false, go2 = false, pace = who.pace;
  const lines = {}, say = (key, tag = 'artex') => { const l = [].concat(words[key]); lines[key] = (lines[key] ?? -1) + 1; notify(l[lines[key] % l.length], tag); };
  const front = (d = 0.72) => ({ x: v.x - Math.sin(v.yaw) * d, z: v.z - Math.cos(v.yaw) * d }), off = (q, p = v) => Math.hypot(q.x - p.x, q.z - p.z);
  const inView = (x, z) => { const dx = x - player.x, dz = z - player.z, d = Math.hypot(dx, dz); return d < 6 || (-Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz) / d > 0.2; };
  const indoors = p => p.x > -15 && p.x < 15 && p.z < -0.1 && p.z > -11.5;
  const place = () => { const s = Math.abs(Math.sin(v.yaw)), c = Math.abs(Math.cos(v.yaw)), w = 0.2 + s * 0.38, d = 0.2 + c * 0.38; Object.assign(solid, { x0: v.x - w, x1: v.x + w, z0: v.z - d, z1: v.z + d, y0: v.y, y1: v.y + 0.98 }); };

  // ---- Walking. He never hurries, and he does not walk around you: he stops and looks at you until you move ----
  function* wait(s) { let t = 0; while (t < s) t += yield; }
  const blocked = (x, z) => traffic.cars.some(c => c.solid.y1 > 0 && x > c.solid.x0 - 0.3 && x < c.solid.x1 + 0.3 && z > c.solid.z0 - 0.3 && z < c.solid.z1 + 0.3);
  function* step(x, z, { paid = false } = {}) {
    for (;;) {
      const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz); if (d < 0.12) return; const dt = yield;
      if (sitting || warn > 0 || snap > 0 || (paid && credit <= 0)) continue;
      const turn = wrap(Math.atan2(-dx, -dz) - v.yaw); v.yaw += clamp(turn, -dt * 1.7, dt * 1.7); if (Math.abs(turn) > 0.7) { v.speed = 0.25; continue; }
      const go = Math.min(d, pace * dt), nx = v.x + dx / d * go, nz = v.z + dz / d * go;
      if (off(player, { x: nx + dx / d * 0.5, z: nz + dz / d * 0.5 }) < 0.62 && Math.abs(player.y - v.y) < 1) continue;
      if (!blocked(v.x, v.z) && blocked(nx + dx / d * 0.5, nz + dz / d * 0.5)) return true;   // a car is in the way
      v.x = nx; v.z = nz; v.speed = pace; credit -= go;
    }
  }
  function* walk(x, z, how) {
    for (let tries = 0; tries < 30; tries++) {
      let stop = false; const cars = [...new Set([...traffic.cars.map(c => c.solid).filter(s => s.y1 > 0), ...traffic.parked().filter(s => s !== solid)])];
      for (const [px, pz] of (nav.path(v.x, v.z, x, z, cars) ?? []).slice(1)) if (stop = yield* step(px, pz, how)) break;
      if (!stop && off({ x, z }) < 1) return; yield* wait(1);
    }
  }
  const open = (a, b) => { const n = Math.ceil(off(a, b) / 0.5); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (world.colliders.some(c => c !== solid && c.y1 > 0.4 && c.y0 < 1 && x > c.x0 - 0.75 && x < c.x1 + 0.75 && z > c.z0 - 0.75 && z < c.z1 + 0.75)) return false; } return true; };
  const inField = (p, pad = 0) => p.x > who.field.x0 - pad && p.x < who.field.x1 + pad && p.z > who.field.z0 - pad && p.z < who.field.z1 + pad;
  // Yard 0, aisle 1, pasture 2. Between them he goes through the big doors
  const { home } = who, spots = [home.yard, home.aisle, home.pasture], part = z => z > home.aisle.z1 + 3 ? 0 : z < home.aisle.z0 - 3 ? 2 : 1;
  const door = (a, b) => { const n = Math.min(a, b), l = [[home.middle, home.out[n]], [home.middle, n ? home.aisle.z0 : home.aisle.z1]]; return a < b === (n === 0) ? l : l.reverse(); };
  function* roam() {
    const night = clock.hour > 21 || clock.hour < 6, [y, a] = night ? home.night : home.share, r = Math.random(), from = part(v.z), want = r < y ? 0 : r < y + a ? 1 : 2, legs = [];
    if (want !== from) { for (let k = from; k !== want; k += Math.sign(want - from)) legs.push(...door(k, k + Math.sign(want - from))); if (from !== 1 && !open(v, { x: legs[0][0], z: legs[0][1] })) legs.length = 0; }
    const box = spots[legs.length ? want : from], start = legs.length ? { x: legs.at(-1)[0], z: legs.at(-1)[1] } : v;
    for (const [x, z] of legs) yield* step(x, z);
    for (let i = 0; i < 14; i++) { const to = { x: clamp(start.x + between(-14, 14), box.x0, box.x1), z: clamp(start.z + between(-12, 12), box.z0, box.z1) }; if (off(to) > 2.5 && open(v, to)) { yield* step(to.x, to.z); return; } }
  }
  // Now and then she gets on, and they go around the field together
  function* outing(k) {
    rider = { person: k.person, c: k.me }; Object.assign(saddle, { person: k.person, c: k.me }); pace = who.ridden; waved = false;
    const here = () => off(player) < 5; for (let i = 0; i < 3 && !here(); i++) { const ride = roam(); let r = ride.next(); while (!r.done && !here()) r = ride.next(yield r.value); if (!here()) yield* wait(1.5); }   // she gets off when you come by
    rider = null; saddle.gone = true; pace = who.pace; k.put(v.x + Math.cos(v.yaw) * 0.95, v.z - Math.sin(v.yaw) * 0.95);
  }
  function* field() {
    for (;;) {
      if (follow > 0 && inField(player, 1)) {   // along with you, but it was his idea
        if (off(player) > 2.6) { const a = Math.atan2(player.x - v.x, player.z - v.z), d = Math.min(1.2, off(player) - 2), to = { x: v.x + Math.sin(a) * d, z: v.z + Math.cos(a) * d }; if (open(v, to)) yield* step(to.x, to.z); else { follow = 0; yield; } } else yield* wait(0.4);
        continue;
      }
      grazing = Math.random() < 0.8; for (let t = 0, stay = between(...who.graze); t < stay && follow <= 0; ) t += yield; grazing = false; if (follow > 0) continue; yield* wait(0.8);
      const k = api.keeper; if (k?.free && !state.chore && Math.random() < who.rides && off(k.guest) < 4) yield* outing(k); else yield* roam();
    }
  }
  function* visit(walkIn) {
    if (walkIn) {
      [v.x, v.z] = store.from; yield* walk(...store.door); if (indoors(player)) sound.chime(); yield* step(...store.hall);
    }
    if (walkIn) yield* step(...store.spot); [v.x, v.z] = store.spot; for (let t = 0; t < 2; t += yield) v.yaw += clamp(wrap(store.yaw - v.yaw), -0.03, 0.03); if (!walkIn) v.yaw = store.yaw;
    where = 'store'; credit = 0; munch = store.eats.every;
    while (credit <= 0 && !leaving) yield;   // the first pretzel
    yield* step(store.hall[0], store.hall[1], { paid: true }); yield* step(...store.door, { paid: true });
    where = 'home'; state.due = clock.day + Math.round(between(...store.again)); state.out++;
    if (!leaving) { totals.tips += store.reward; shift.changed(); sound.cash(); say('out'); state.trust = Math.min(who.trust.full, state.trust + 1); }
    yield* walk(...store.from); for (const p of store.way) yield* step(...p);
  }
  // Grandma Theresa's ride: from the field to a pump, waiting there, and home again
  function* trip(p, arrived, car) {
    const lane = traffic.lane(p); pace = who.ridden;
    const from = store.way.findIndex(q => far2(q) > 25 && !inView(...q) || far2(q) > 135), n = from < 0 ? store.way.length - 1 : from; if (from >= 0) [v.x, v.z] = store.way[n];   // the first part of the trip nobody sees
    for (const q of store.way.slice(0, n).reverse()) yield* step(...q);
    yield* step(...store.from); yield* walk(p.x, lane); yield* step(p.x, lane);
    for (let t = 0; t < 1.6; t += yield) v.yaw += clamp(wrap(Math.PI / 2 - v.yaw), -0.05, 0.05);
    where = 'parked'; if (rider) rider.person.group.visible = false; rider = null; pace = who.pace; arrived();
    while (!car.go) { const near = Math.random() < 0.5; yield* wait(4); grazing = near; } grazing = false;
    rider = car.v; car.away(); car.gone = true; where = 'home'; pace = who.ridden; if (Math.random() < 0.7) talk('bye');
    yield* walk(...store.from); for (const q of store.way) yield* step(...q);
  }
  const far2 = ([x, z]) => Math.hypot(player.x - x, player.z - z);
  const saddle = { name: 'Grandma Theresa', person: null, c: null, x: 0, y: 0, z: 0, gone: true, words: '', until: 0, spoke: -9, loud: 14, clock: () => shift.time };
  const talk = key => { const l = saddle.c.riding[key]; saddle.words = l[Math.floor(Math.random() * l.length)]; saddle.spoke = shift.time; saddle.until = shift.time + 5; };
  const mount = {
    get ready() { return !!life && where === 'field' && (off(player) > 45 && !(player.z < -12 && inView(v.x, v.z))); },
    ride(guest) {
      const car = { v: guest, go: false, gone: false, moving: false, mesh: { visible: false, userData: {} }, get x() { return car.gone ? -999 : v.x; },
        driveIn(p, done) { where = 'ridden'; rider = guest; Object.assign(saddle, { person: guest.person, c: guest.c }); grazing = sitting = leaving = false; follow = warn = snap = 0; waved = false; met.clear(); life = trip(p, done, car); life.next(); },
        driveOut(p, done) { car.away = done; car.go = true; } };
      return car;
    },
  };
  shift.mount = mount;
  const goHome = () => { const home = !!rider; if (rider) rider.person.group.visible = false; rider = null; saddle.gone = true; pace = who.pace; where = 'field'; sitting = leaving = false; follow = credit = eaten = 0; told = false; met.clear(); Object.assign(v, inField(v) ? {} : { x: -152, z: -219, yaw: between(0, 6) }); if (home) api.keeper?.put(v.x + 1.1, v.z); life = field(); life.next(); };
  const send = walkIn => { where = walkIn ? 'coming' : 'store'; grazing = sitting = leaving = told = false; follow = warn = snap = eaten = credit = 0; munch = store.eats.every; met.clear(); if (rider) { rider = null; saddle.gone = true; pace = who.pace; } if (!walkIn) { [v.x, v.z] = store.spot; v.yaw = store.yaw; } life = visit(walkIn); life.next(); };
  const near = () => { const dx = Math.max(solid.x0 - player.x, 0, player.x - solid.x1), dz = Math.max(solid.z0 - player.z, 0, player.z - solid.z1); return !v.gone && Math.hypot(dx, dz) < 1.05 && Math.abs(player.y - v.y) < 1.1; };
  const threaten = at => { if (warn > 0 || snap > 0) return; target = at; warn = who.bite.warning; sound.snort(); };

  function feed() {
    if (!near()) return say('away'); state.bag--; api.changed(); sound.chomp(); chew = 2.6; grazing = false; rest = Math.max(rest, 5); warn = 0;
    if (state.day !== clock.day) { state.day = clock.day; state.fed = 0; }
    const more = state.fed < who.trust.daily; state.good++; if (more) { state.fed++; state.trust = Math.min(who.trust.full, state.trust + 1); }
    if (Math.random() < 0.14 - state.trust * 0.01) health.hurt(2, words.finger, { alone: true, least: 1 });
    else if (sitting) { sitting = false; return say('up'); }
    if (sitting) { sitting = false; return; }
    if (where === 'store') { credit = Math.max(0, credit) + between(...store.step); say('lead'); }
    else { if (where === 'field' && state.trust >= who.trust.follows) { follow = between(...who.follow); say('follow'); } else say(more ? 'snack' : 'enough'); }
  }
  const api = {
    guest: v, rider: saddle, keeper: null, get horse() { return horse; }, threaten, state, get where() { return where; }, get near() { return near(); }, get mood() { return { warn, snap, sitting, credit, follow, grazing }; }, changed() {}, send, feed,
    boxes: () => where === 'field' || v.gone ? [] : [solid],
    prepare() { if (horse) return; horse = makeHorse(who.colors); horse.group.rotation.order = 'YXZ'; horse.group.visible = false; scene.add(horse.group); },
    choice() {
      if (v.gone) return null; if (rider) return near() ? { label: 'Talk to Theresa', act() { sound.tap(); talk('chat'); } } : null; const atRack = Math.hypot(player.x - store.rack[0], player.z - store.rack[1]) < 1.6;
      if (atRack && state.met && !state.bag) return { label: 'Take pretzels', act() { state.bag = who.bag; sound.tap(); say('bag'); api.changed(); } };
      if (!near() || player.bike) return null;
      if (state.bag) return { label: 'Give him a pretzel', act: feed };
      if (where === 'store' && !sitting) return { label: 'Push Artex', act() { sitting = true; state.pushed++; credit = 0; grazing = false; sound.land(); sound.snort(); say('push'); if (Math.random() < 0.35) threaten(player); } };
      return { label: 'Pet Artex', act() { const k = state.trust / who.trust.full, p = who.pet; sound.tap(); if (rest < 4 && Math.random() < p.bites + (p.tame - p.bites) * k) threaten(player); else { rest = Math.max(rest, 2); say(where === 'field' && !state.trust ? 'none' : 'pet'); } } };
    },
    save: () => state,
    update(dt) {
      if (!life) { api.prepare(); goHome(); v.gone = false; }
      const far = off(player), quiet = !stalker.on && !haunt.on && !shift.closed;
      // Time to visit the store? He is simply there when you come back, or he walks in while you watch
      if (where === 'field' && clock.day >= state.due && clock.hour > store.hours[0] && clock.hour < store.hours[1] && quiet && !shift.away && far > 40) {
        idle += dt; const back = !indoors(player) && Math.hypot(player.x - store.spot[0], player.z - store.spot[1]) > 7 && !inView(...store.spot);
        if (idle > 6 && back) send(false); else if (idle > store.patience && !inView(...store.from) && !blocked(...store.from)) send(true);
        if (where !== 'field') idle = 0;
      }
      if (where !== 'field' && where !== 'ridden' && where !== 'parked' && (where === 'home' || !quiet || shift.away) && (far > (where === 'home' ? 28 : 9) && !inView(v.x, v.z) || where === 'home' && far > 140)) { if (where !== 'home') state.due = clock.day + 1; goHome(); }
      if (where === 'field' && far > 190) { horse.group.visible = false; return; }
      v.speed = 0; follow = Math.max(0, follow - dt); chew = Math.max(0, chew - dt); rest -= dt;
      if (life.next(dt).done) goHome();
      if (!state.met && far < 7) { state.met = true; if (where === 'field') say('meet'); }
      if (where === 'store') {
        const seen = indoors(player) && far < 12; if (seen && !told) { told = true; say('inside', 'artexin'); }
        if (seen && credit <= 0 && !leaving && chew <= 0 && (munch -= dt) <= 0) { munch = store.eats.every; if (!sitting && off({ x: store.spot[0], z: store.spot[1] }) < 1) { totals.stolen += store.eats.cost; shift.changed(); sound.chomp(); chew = 2; if (++eaten >= store.eats.most) { leaving = true; credit = 99; say('full'); } else say('ate'); } }
      }
      // The people in the store. He bites them too
      if (where !== 'field') for (const o of shift.visitors) if (!o.gone && !o.c.rides && !met.has(o) && off(o) < 2.2) { met.add(o); if (Math.random() < 0.35 && off(o, front()) < 1.5 && rest < 0) threaten(o); else if (o.until < shift.time) o.say(pick(who.locals), 4); }
      // Biting: ears flat first, then teeth
      const b = who.bite, face = off(player, front());
      if (warn <= 0 && snap <= 0 && rest <= 0 && chew <= 0 && face < 0.8 && !player.bike && Math.random() < dt * (b.chance + (b.tame - b.chance) * state.trust / who.trust.full)) threaten(player);
      if (warn > 0) { const a = wrap(Math.atan2(v.x - target.x, v.z - target.z) - v.yaw); if (Math.abs(a) < 1.6 && !sitting) v.yaw += clamp(a, -dt * 1.1, dt * 1.1);
        if ((warn -= dt) <= 0) { snap = 0.28; rest = b.rest; sound.snap(); const got = off(target, front()) < b.reach + (target === player ? 0 : 1); if (target === player) { if (got && Math.abs(player.y - v.y) < 0.8) { const l = words.bit; lines.bit = (lines.bit ?? -1) + 1; health.hurt(b.hurts, l[lines.bit % l.length], { alone: true, least: 1 }); } else if (far < 3) say('dodged'); } else if (got) target.say(pick(who.bitten), 4); } }
      snap = Math.max(0, snap - dt);
      v.y += (nav.floor(v.x, v.z) * (v.z > -11.4 ? 1 : 0) - v.y) * Math.min(1, dt * 10); if (where === 'field') v.y = -0.03; place();
      if (rider) {   // she sits on him
        const { person } = rider, d = far, busy = shift.time - saddle.spoke < Math.min(2.6, 0.5 + saddle.words.length * 0.05); Object.assign(saddle, { x: v.x, y: v.y + 0.1, z: v.z, gone: false }); person.group.visible = d < 170; person.group.position.set(v.x + Math.sin(v.yaw) * 0.02, v.y, v.z + Math.cos(v.yaw) * 0.02); person.group.rotation.y = v.yaw;
        if (person.group.visible) person.animate(dt, 0, { astride: true, see: d < 9 ? { x: player.x, y: player.y + 1.62, z: player.z } : null, talk: busy }); if (!waved && d < 9) { waved = true; talk('hello'); }
      } else saddle.gone = true;
      const { group } = horse, way = wrap(Math.atan2(v.x - player.x, v.z - player.z) - v.yaw); group.visible = far < 175; group.position.set(v.x, v.y, v.z); group.rotation.y = v.yaw;
      if (group.visible) horse.animate(dt, v.speed, { graze: grazing && warn <= 0 && !v.speed, sit: sitting, angry: warn > 0 || snap > 0, snap: snap > 0, chew: chew > 0, see: far < 7 && Math.abs(way) < 2.2 ? clamp(way, -1, 1) : 0 });
    },
  };
  return api;
}
