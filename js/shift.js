// Runs the shift: customers arrive, shop, line up, pump gas and leave. Money and counts are kept here.
import * as THREE from './three.js';
import { makePerson } from './person.js';
import { makeItem, makeBag, makeWrench } from './models.js';
import { makeTrouble } from './trouble.js';
import { makeHaunt } from './haunt.js';
import { makeStalker } from './stalker.js';
import { creatures } from '../data/creatures.js';
import { pocketItems, POCKETS } from '../data/pocket-items.js';
import { makeNav } from './nav.js';
import { makeTraffic } from './traffic.js';
import { sound } from './sound.js';
import { busyAt } from '../data/schedule.js';

const WALK = 1.9, PATIENCE = 110;
const pick = list => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.random() * (b - a);
const yawOf = turn => [Math.PI, -Math.PI / 2, 0, Math.PI / 2][turn];   // layout turns to the way a person looks
const years = n => { const d = new Date(); d.setFullYear(d.getFullYear() + n); return d; };

export function makeShift({ scene, world, layout, customers, friends = [], products, breakdowns, notify, clock }) {
  const { places } = layout;
  const nav = makeNav(world.colliders, { x0: -20, x1: 28, z0: -11.4, z1: 13 });
  const traffic = makeTraffic(scene, world, layout);
  const pumps = layout.pumps.map(p => ({ ...p, state: 'empty', visitor: null, amount: 0, pumped: 0 }));   // empty, parked, ready, fueling
  const line = [], visitors = [], people = new Map(), items = new Map();
  const totals = { sales: 0, tips: 0, served: 0, missed: 0, fines: 0, repairs: 0, damage: 0, stolen: 0, waste: 0 };
  const trouble = makeTrouble({ scene, world, layout, data: breakdowns, clock, pumps, notify, totals });
  const haunt = makeHaunt({ scene, world, layout, creature: creatures.coldone, items: pocketItems, max: POCKETS, clock, notify, totals, taken: day => stalker.night(day).on });   // never both in one night
  const stalker = makeStalker({ scene, world, layout, creature: creatures.antlered, clock, notify, totals, pocket: haunt.pocket, items: pocketItems, nav });
  const omen = c => !c.omen ? null : stalker.omen() ? c.omen.antlered : haunt.omen() ? c.omen.coldone : null;
  let ericCame = -99, count = 0, next = 0.5, deck = [];
  const came = new Map();   // each friend's last visit
  const dueFriend = () => count < 3 ? null : friends.find(f => f === shift.expected && !visitors.some(v => v.c === f) && (!f.rides || shift.mount?.ready)) ?? friends.find(f => (!f.rides || shift.mount?.ready && shift.may(f)) && !visitors.some(v => v.c === f) && f.visits.some(h => clock.hour >= h && clock.hour < h + 3.5 && came.get(f) !== clock.day + '/' + h));
  const personFor = c => { if (!people.has(c)) { const person = makePerson(c.look); person.group.visible = false; people.set(c, person); shift.onPerson(c, person); scene.add(person.group); } return people.get(c); };

  const itemMesh = key => { if (!items.has(key)) items.set(key, key === 'bag' ? makeBag() : makeItem(products[key]).mesh); return items.get(key).clone(); };
  const hoseLook = new THREE.MeshLambertMaterial({ color: '#17181b' });

  // ---- What one customer does, step by step. 'yield' means wait for the next frame ----
  function* wait(s) { let t = 0; while (t < s) t += yield; }
  function* until(ready, limit = Infinity, paused = () => false) { let t = 0; while (!ready()) { if (t > limit) return false; const dt = yield; t += dt * (1 - paused(dt)); } return true; }   // paused: true, false, or how much slower time goes
  function* turnTo(v, yaw) { for (let i = 0; i < 60; i++) { const d = Math.atan2(Math.sin(yaw - v.yaw), Math.cos(yaw - v.yaw)); if (Math.abs(d) < 0.05) break; v.yaw += d * Math.min(1, (yield) * 9); } v.yaw = yaw; }
  function* walk(v, x, z, still = () => true) {
    const path = nav.path(v.x, v.z, x, z, traffic.parked()) ?? nav.path(v.x, v.z, x, z) ?? [[x, z]];
    let held = 0, polite = 0;
    for (const [tx, tz] of path.slice(path.length > 1 ? 1 : 0)) {
      for (;;) {
        const dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz);
        if (d < 0.08) break;
        const dt = yield;
        if (!still()) return;
        const step = Math.min(d, WALK * (v.pace ?? 1) * dt), nx = v.x + dx / d * step, nz = v.z + dz / d * step;
        const me = shift.player, close = Math.hypot(me.x - nx, me.z - nz) < 0.55 && Math.hypot(me.x - nx, me.z - nz) < Math.hypot(me.x - v.x, me.z - v.z);
        if ((close && held < 1.5) || (traffic.danger(nx, nz) && held < 4)) { held += dt; if (close && held > 1.4) v.say('Excuse me!', 2); continue; }
        // A horse in the way: say excuse me, wait a moment, then squeeze past
        const horse = shift.others.find(o => o.big && !o.gone && Math.hypot(o.x - nx, o.z - nz) < 0.7);
        if (horse && polite < 2) { if (!polite) v.say(pick(horse.squeeze), 3); polite += dt; continue; } if (!horse) polite = 0;
        if (held > 0) held = close ? held : Math.max(0, held - dt);
        v.x = nx; v.z = nz; v.speed = WALK * (v.pace ?? 1);
        const want = Math.atan2(-dx, -dz); v.yaw += Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw)) * Math.min(1, dt * 10);
      }
    }
  }
  function* fuel(v, amount) {
    const p = v.pump;
    yield* walk(v, p.x + 0.45, p.z + p.side * 0.85); yield* turnTo(v, p.side > 0 ? 0 : Math.PI);
    p.state = 'fueling'; p.amount = amount; p.pumped = 0;
    const s = p.side, bend = new THREE.CatmullRomCurve3([[0.38, 1.05, 0.42], [0.62, 0.35, 0.7], [0.95, 0.3, 0.95], [1.2, 0.84, 1.24]].map(([x, y, z]) => new THREE.Vector3(p.x + x, y, p.z + z * s)));
    const hose = new THREE.Mesh(new THREE.TubeGeometry(bend, 12, 0.022, 5), hoseLook); scene.add(hose);
    while (p.pumped < amount) p.pumped = Math.min(amount, p.pumped + (yield) * 260);
    scene.remove(hose); hose.geometry.dispose();
    p.state = 'parked'; yield* wait(0.6);
  }
  // Wait in line until it is their turn
  function* queue(v) {
    line.push(v);
    for (let spot = -1; ;) {   // move up as the line gets shorter
      const now = Math.min(line.indexOf(v), places.line.length - 1), [x, z, turn] = places.line[now];
      if (now !== spot) { spot = now; yield* walk(v, x, z, () => Math.min(line.indexOf(v), places.line.length - 1) === now); continue; }
      yield* turnTo(v, yawOf(turn));
      if (spot === 0) break;
      yield;
    }
  }
  // Propane: ask at the counter, bring the tanks to the cage, wait, and carry them back to the car. Gives back whether anything was filled
  function* tanks(v) {
    const { shop } = shift, p = v.pump, place = layout.propane, { words } = shop;
    yield* queue(v);
    v.asking = v.ready = true; v.say(v.propane.ask, 6); notify(`${v.name} is at the register.`, 'counter'); let nagged = false;
    yield* until(() => { if (!nagged && v.waited > PATIENCE * 0.55) { nagged = true; v.say('Hello? Anybody working?', 5); } return v.answer; }, PATIENCE, dt => { const busy = shift.serving === v; if (!busy) v.waited += dt; return busy; });
    v.asking = v.ready = false; v.sale = null; v.waited = 0; line.splice(line.indexOf(v), 1);
    if (v.answer !== 'yes') { totals.missed++; if (v.answer) v.say(words.no, 4); else { v.say(words.gone, 5); notify(`${v.name} got tired of waiting and left.`); } return false; }
    const job = shop.begin(v), many = job.tanks.length > 1, trunk = [p.x + 0.2, traffic.lane(p) + 1.2]; v.pace = 1.45; v.say(shop.say(v, many ? 'yes2' : 'yes'), 4);
    yield* walk(v, ...trunk); yield* wait(0.8); v.person.hold(shop.inHand()); sound.clunk();
    yield* walk(v, ...place.drop); yield* turnTo(v, Math.PI / 2); v.person.hold(null); shop.setDown(); v.say(shop.say(v, 'waiting'), 5);
    yield* walk(v, place.wait[0], place.wait[1]); yield* turnTo(v, yawOf(place.wait[2]));
    let asked = false, time = 0; const filled = yield* until(() => { if (!asked && time > shop.rules.patience * 0.5) { asked = true; v.say(words.nag, 5); } return job.state === 'filled'; }, shop.rules.patience, dt => { const busy = shop.open; if (!busy) time += dt; return busy; });
    if (!filled) { totals.missed++; v.say(words.gone, 5); notify(`${v.name} got tired of waiting for propane and left.`, 'propane'); job.state = 'filled'; v.order.lines = []; } else yield* wait(1.2);
    yield* walk(v, ...place.drop); yield* turnTo(v, Math.PI / 2); v.person.hold(shop.inHand());
    yield* walk(v, ...trunk); v.person.hold(null); const done = filled ? job.tanks.filter(t => t.gallons) : []; shop.end(); sound.clunk(); yield* wait(0.6); v.pace = 1;
    v.propane.lines = done.map(t => ({ key: 'propane', propane: true, name: `Propane, ${t.gallons.toFixed(1)} gal${t.light ? ', light' : ''}`, price: t.price, scanned: true }));
    v.ask = v.order.lines.length ? words.shop : words.pay;
    return done.length > 0;
  }
  // A friend with tools goes to the broken thing and fixes it
  function* repair(v) {
    const t = v.fix, { fix } = v.c;
    if (!trouble.active.includes(t)) { v.say(fix.none, 4); v.fix = null; return; }
    yield* walk(v, t.spot[0], t.spot[1]); yield* turnTo(v, yawOf(t.spot[2]));
    v.person.hold(makeWrench()); v.work = true;
    const lines = [...fix.work].sort(() => Math.random() - 0.5);
    for (let s = 0; s < fix.seconds; s += 0.75) { if (s % 3 === 0) v.say(lines.pop() ?? fix.done, 2.8); if (Math.hypot(shift.player.x - v.x, shift.player.z - v.z) < 9) sound.ratchet(); yield* wait(0.75); }
    v.work = false; v.person.hold(null); v.fix = null;
    trouble.fix(t, `${v.name} fixed ${t.places ? 'the ' : ''}${t.name}!`); v.say(fix.done, 4); yield* wait(1);
  }
  function* leave(v) {
    const p = v.pump;
    yield* walk(v, p.x + 0.2, traffic.lane(p) + 1.2);
    v.gone = true; v.person.group.visible = false; v.person.hold(null);
    p.state = 'parked'; yield* wait(0.8);
    yield* until(traffic.lotIsClear);
    let away = false; v.car.driveOut(p, () => { away = true; });
    while (v.car.x > p.x - 5) yield;
    p.state = 'empty'; p.visitor = null;
    yield* until(() => away);
  }
  function* life(v) {
    const p = v.pump;
    let here = false; v.car.driveIn(p, () => { here = true; }, shift.player); yield* until(() => here);
    yield* wait(0.7);
    v.x = p.x + 0.2; v.z = traffic.lane(p) + 1.2; v.gone = false; v.person.group.visible = true; p.state = 'parked';

    if (v.plan === 'fill') {
      yield* walk(v, p.x + 0.45, p.z + p.side * 0.85); yield* turnTo(v, p.side > 0 ? 0 : Math.PI);
      // Card in the pump, no need to ask anybody
      p.state = 'ready'; yield* wait(between(1.4, 2.4)); if (Math.hypot(shift.player.x - v.x, shift.player.z - v.z) < 9) sound.card();
      const amount = Math.round(between(18, 62)) * 100;
      yield* fuel(v, amount);
      totals.sales += amount; totals.served++; shift.changed();
      notify(`Pump ${p.number}: ${v.name} paid $${amount / 100} by card at the pump.`, 'pump' + p.number);
      v.say(v.c.thanks, 4);
      return yield* leave(v);
    }

    if (v.propane && !(yield* tanks(v)) && !(v.answer === 'yes' && v.order.lines.length)) { shift.changed(); return yield* leave(v); }
    for (const l of v.order.lines) {
      const [x, z, turn] = places[products[l.key].at];
      yield* walk(v, x + between(-0.2, 0.2), z); yield* turnTo(v, yawOf(turn)); yield* wait(between(1, 2.2));
      if (trouble.blocks(products[l.key].at)) { l.skip = true; v.say(pick(breakdowns.warm), 4); yield* wait(1.2); continue; }
      v.person.hold(itemMesh(l.key));
    }
    v.order.lines = [...(v.propane?.lines ?? []), ...v.order.lines.filter(l => !l.skip)];
    if (!v.order.lines.length && !v.order.gas) { totals.missed++; notify(`${v.name} left with nothing. The ${trouble.text() || 'cooler'} is broken.`, 'warm'); shift.changed(); return yield* leave(v); }
    yield* queue(v);
    // Everything goes on the counter
    v.person.hold(null);
    const at = layout.register.items, n = v.order.lines.length;
    v.order.lines.forEach((l, i) => {
      if (l.propane) return;
      l.mesh = itemMesh(l.key); l.mesh.position.set(at.x + (i % 2 ? 0.12 : -0.08), at.y, at.z + (i - (n - 1) / 2) * 0.3); l.mesh.rotation.y = Math.PI / 2; scene.add(l.mesh);
    });
    if (trouble.dark) { v.order.cash = true; if (!v.c.visits) v.ask = pick(breakdowns.dark) + v.gasWords; }   // no power, no card reader
    v.ready = true; v.say(v.ask, 6); notify(`${v.name} is at the register.`, 'counter');
    let nagged = false;
    const served = yield* until(() => { if (!nagged && v.waited > PATIENCE * 0.55) { nagged = true; v.say('Hello? Anybody working?', 5); } return v.done; }, trouble.dark ? PATIENCE * 0.6 : PATIENCE, dt => { const busy = shift.serving === v || v.sale?.hold ? 1 : shift.shop?.job ? 0.5 : 0; v.waited += dt * (1 - busy); return busy; });
    v.ready = false;
    for (const l of v.order.lines) if (l.mesh) scene.remove(l.mesh);
    line.splice(line.indexOf(v), 1);
    if (v.fix && (!served || v.order.lines.some(l => l.refused))) { if (served) v.say(v.c.fix.deal, 4); v.fix.busy = null; v.fix = null; }
    if (!served) { totals.missed++; v.say("Forget it, I'll go somewhere else.", 5); notify(`${v.name} got tired of waiting and left.`); }
    else if (v.order.lines.some(l => l.scanned && !l.refused && !l.propane)) v.person.hold(itemMesh('bag'));
    shift.changed();
    if (v.fix) yield* repair(v);
    const gift = served && v.c.rides && shift.gift?.(v); if (gift) { yield* wait(2); gift(); yield* wait(3); }   // something from her bag
    if (v.done?.fuel) { p.state = 'ready'; yield* fuel(v, v.done.fuel); }
    yield* leave(v);
  }

  // ---- New customers ----
  // Only the lines that fit what they are really buying
  const greetings = v => [...v.c.hello, ...(v.c.together && visitors.some(o => o !== v && o.name === v.c.friend) ? [v.c.together] : [])].filter(h => !h.about || (h.about === 'gas' ? v.order?.gas : h.about === 'morning' ? clock.hour > 4 && clock.hour < 12 : h.about === 'day' ? clock.hour > 9 && clock.hour < 19 : h.about === 'night' ? clock.hour > 20 || clock.hour < 5 : v.order?.lines.some(l => l.key === h.about))).map(h => h.say ?? h);
  function plan(c) {
    count++;
    if (c.visits) {
      const h = Math.max(...c.visits.filter(h => clock.hour >= h)); came.set(c, clock.day + '/' + h);
      const other = pick(c.likes.filter(k => k !== c.always)), early = h >= 5 && h < 11;
      return { plan: 'shop', keys: early ? [other, 'coffee'] : Math.random() < 0.5 ? [c.always, other] : [c.always], gas: !c.rides && Math.random() < 0.3 ? pick([2000, 3000]) : 0, cash: Math.random() < c.pays };
    }
    // The first ones teach one thing each: ringing up, then gas paid for in the store. The third pays at the pump, so there is nothing to do
    if (count === 1) return { plan: 'shop', keys: ['coffee', 'pretzels'], gas: 0, cash: true };
    if (count === 2) return { plan: 'shop', keys: ['water', 'cola'], gas: 2000, cash: false };
    if (count === 3) return { plan: 'fill' };
    if (Math.random() < 0.27) return { plan: 'fill' };
    const bag = [...c.likes].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 3));
    return { plan: 'shop', keys: bag, gas: Math.random() < 0.55 ? pick([1000, 2000, 2000, 3000, 4000, 5000]) : 0, cash: Math.random() < c.pays };
  }
  function idFor(c) {
    const other = c.age < 21 && Math.random() < 0.45;   // someone else's card
    const face = other ? pick(customers.filter(o => o.age >= 21 && o.look.hair !== c.look.hair && o.look.skin !== c.look.skin)) : c;
    const born = years(-face.age); born.setDate(born.getDate() - Math.floor(between(5, 340)));
    const expired = c.age >= 21 && !c.visits && Math.random() < 0.14;
    const until = years(expired ? -1 : Math.floor(between(1, 5))); until.setDate(until.getDate() + Math.floor(between(10, 300)));
    return { name: face.name, look: face.look, born, until, good: c.age >= 21 && !expired, why: other ? "That was somebody else's ID." : c.age < 21 ? `${c.name} is under 21.` : 'That ID was expired.' };
  }
  function arrive() {
    // One car per side of each canopy, so nobody gets boxed in
    const free = pumps.filter(p => pumps.every(q => q.side !== p.side || Math.abs(q.x - p.x) > 8 || q.state === 'empty' || (q.state === 'broken' && q !== p)));
    if (!free.length || visitors.length >= busyAt(clock.hour)[3] || line.length >= 3 || !traffic.lotIsClear()) return false;
    const friend = dueFriend();
    if (!deck.length) deck = [...customers].sort(() => Math.random() - 0.5);
    const early = count < 3, i = deck.findIndex(c => !visitors.some(v => v.c === c) && !(early && c.age < 21));
    if (i < 0 && !friend) { deck = []; return false; }
    const [c] = friend ? [friend] : deck.splice(i, 1), p = pick(free), todo = plan(c);
    const v = { c, name: c.name, pump: p, plan: todo.plan, person: personFor(c), car: c.rides ? null : traffic.make(c.car), x: 0, y: 0, z: 0, yaw: Math.PI, speed: 0, gone: true, waited: 0, words: '', until: 0,
      clock: () => shift.time,
      say(words, seconds = 4) { v.words = words; v.spoke = shift.time; v.until = shift.time + seconds; } };
    v.car ??= shift.mount.ride(v); if (c === shift.expected) shift.expected = null;
    v.person.group.visible = false; v.person.hold(null);
    if (todo.plan === 'shop') {
      v.order = { lines: todo.keys.map(key => ({ key, ...products[key] })), gas: todo.gas, pump: p.number, cash: todo.cash, id: idFor(c) };
      v.gasWords = todo.gas ? ` And $${todo.gas / 100} on pump ${p.number}, please.` : '';
      v.wants = !!c.deal && Math.random() < 0.3 && !(c.fix && trouble.worst()) && !omen(c);   // regulars ask for a discount now and then
      v.ask = (c.fix && trouble.worst() ? c.fix.notice : omen(c) ? omen(c) : v.wants ? pick(c.deal.ask) : pick(greetings(v))) + v.gasWords;
      const own = c.rides && shift.askFor?.(v); if (own) { v.ask = own; v.wants = false; }
    }
    // Now and then somebody needs propane. The regulars still do their shopping after it
    const wants = count > 4 && !stalker.on && todo.plan === 'shop' && !visitors.some(o => o.propane) ? shift.shop?.wanted(c, clock.hour, !!friend) : null;
    if (wants) { v.propane = wants; v.wants = false; v.order.gas = 0; v.gasWords = ''; if (!friend) v.order.lines = v.order.lines.slice(0, Math.random() < 0.3 ? 1 : 0); }
    if (friend) notify(c.rides ? `${c.name} is on her way, on Artex. Give her a minute. Or two.` : c.fix && trouble.worst() ? `${c.name} is here! He can fix ${trouble.worst().places ? 'the ' : ''}${trouble.worst().name}.` : `${c.name} is here!`);
    p.state = 'coming'; p.visitor = v;
    v.life = life(v); v.life.next();
    visitors.push(v);
    return true;
  }

  const shift = {
    greetings, personFor, eyes: null, others: [], expected: null, may: () => true,   // expected: a friend who comes next, whatever the hour
     closed: false, trouble, haunt, stalker,
    // Odds and Ends: once per visit, Danny hands over something from his pockets
    canOdds: v => !!v?.c.odds && !v.gone && !v.gave && (!v.sale || v.sale.step === 'scan'),
    // Two things instead of one while his friend Eric is around too
    askOdds(v) {
      v.gave = true; const { odds, friend } = v.c, duo = visitors.some(o => o.name === friend && !o.gone), got = haunt.give();
      let words = (got.back ? odds.trade : pick(odds.give)).replace('{item}', got.name).replace('{back}', got.back?.toLowerCase());
      notify(`${got.name}: ${got.about}`, 'item');
      if (duo) { const more = haunt.give(); words += ' ' + odds.duo.replace('{item}', more.name); notify(`${more.name}: ${more.about}`, 'item2'); }
      v.say(words, duo ? 8 : 6); sound.card();
    },
    // Quick Fix: can this person be asked right now, and asking them
    canFix: v => !!v?.c.fix && !v.fix && !v.done && !v.gone && !v.fixed && (!v.sale || v.sale.step === 'scan') && !!trouble.worst(),
    askFix(v) {
      const t = trouble.worst(); v.fix = t; v.fixed = true; ericCame = clock.day * 24 + clock.hour; t.busy = v; t.due = null;
      for (const l of v.order.lines) if (l.key === v.c.always) { l.price = 0; l.name += ', on the house'; }
      v.say(v.c.fix.yes, 5); sound.card();
    },
    onPerson() {},
    // Make everyone ahead of time, one per call, so nobody causes a hiccup later. Returns false when done
    prepare() { const c = [...friends, ...customers].find(c => !people.has(c)); if (c) personFor(c); else haunt.prepare(); return !!c; },
    time: 0, pumps, line, visitors, totals, nav, traffic, serving: null, player: { x: 0, z: 0 }, changed() {},
    // Customers who are still here when you save are not kept. The friends among them will come again
    save() {
      const here = visitors.filter(v => !v.done && !v.gone);
      return { count: count > 3 ? count : count - here.length, eric: ericCame, came: [...came].filter(([f]) => !here.some(v => v.c === f)).map(([f, when]) => [f.name, when]), trouble: trouble.save(), haunt: haunt.save(), stalker: stalker.save() };
    },
    load(s) {
      count = s.count; ericCame = s.eric; for (const [name, when] of s.came) { const f = friends.find(f => f.name === name); if (f) came.set(f, when); }
      trouble.load(s.trouble); haunt.load(s.haunt); stalker.load(s.stalker);
    },
    skipLessons() { count = Math.max(count, 3); },
    front: () => line[0]?.ready ? line[0] : null,
    update(dt, player) {
      shift.time += dt; shift.player = player;
      haunt.asleep = stalker.asleep = shift.closed;   // closed: the night is quiet too
      clock.tick(dt); trouble.update(dt, count >= 3 && !shift.closed); haunt.update(dt, player, visitors, !!shift.serving); stalker.strong = clock.day * 24 + clock.hour - ericCame < 24; stalker.update(dt, player);
      const [, soon, late] = busyAt(clock.hour);
      const away = shift.away = !!shift.near && (player.x < shift.near.x0 || player.x > shift.near.x1 || player.z < shift.near.z0 || player.z > shift.near.z1);
      if (!shift.closed && dueFriend()) next = Math.min(next, 5);   // friends come on time
      next = Math.min(next, late) - dt;   // when it gets busy, the next customer comes sooner too
      if (away || stalker.on) next = Math.max(next, 2);   // nobody new comes while you are out riding
      if (shift.closed) next = Math.max(next, 4);   // closed: nobody new pulls in, nothing new breaks
      if (next <= 0) next = arrive() ? (count < 4 ? 30 : between(soon, late)) : 1.5;
      const walkers = [...visitors, ...shift.others].filter(v => !v.gone);   // cars wait for all of them
      for (const c of [...traffic.cars]) c.update(dt, player, walkers);
      for (const v of [...visitors]) {
        v.speed = 0;
        if (v.life.next(dt).done) { visitors.splice(visitors.indexOf(v), 1); continue; }
        v.y += (nav.floor(v.x, v.z) - v.y) * Math.min(1, dt * 14);
        v.person.group.position.set(v.x, v.y, v.z); v.person.group.rotation.y = v.yaw;
        if (!v.gone) {
          const e = shift.eyes ?? { x: player.x, y: player.y + 1.62, z: player.z }, near = Math.hypot(e.x - v.x, e.z - v.z) < (v.speed ? 2.5 : 5), chatting = v.until > shift.time;
          const step = v.sale?.step, toss = step === 'flip' && shift.coin?.spot;
          v.person.animate(dt, v.speed, { work: v.work, reach: step === 'bet' || !!toss, see: toss || (near && (chatting || v.ready || v.speed || Math.sin(shift.time * 0.4 + v.x) > 0) ? e : null), talk: shift.time - (v.spoke ?? -9) < Math.min(2.6, 0.5 + v.words.length * 0.05), pose: v.c.pose, raise: step === 'id' || step === 'bet' });
        }
      }
      const { inside } = layout.lights;
      for (const v of visitors) {   // the door chime
        const indoors = !v.gone && v.z < inside.z1 - 2.1 && v.x < inside.x1;
        if (indoors && !v.indoors && player.z < 2) sound.chime();
        v.indoors = indoors;
      }
      const lit = world.daylight.night > 0.3;
      for (const c of traffic.cars) c.mesh.userData.lamps.visible = lit && c.moving;
      world.visitors = [...visitors, ...shift.others].filter(v => !v.gone); if (stalker.guest) world.visitors.push(stalker.guest);
    },
  };
  return shift;
}
