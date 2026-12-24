// The antlered thing. It walks only in the dark, and only while nobody looks at it.
// The outside lights fail one part at a time. The breakers behind the store bring them back.
import * as THREE from './three.js';
import { makeAntlered, glow } from './antlered.js';
import { sound } from './sound.js';

const pick = list => list[Math.floor(Math.random() * list.length)], between = (a, b) => a + Math.random() * (b - a);

export function makeStalker({ scene, world, layout, creature, clock, notify, totals, pocket, items, nav }) {
  const { spots, parts, box, panes, hides, search } = layout.stalker, { inside, lamps } = layout.lights, nights = new Map(), names = Object.keys(parts);
  // close: right behind you. free: out in the country, away from the spots. indoor: walking around in the store
  let free = false, indoor = null, ambush = false, ride = 5, passed = false, spying = null, steps = 0;
  let body = null, on = false, time = 0, at = 'west', x = 0, z = 0, close = false, wait = 0, frozen = 0, next = 0, order = [], out = new Set(), failing = null, doom = 0, pushes = 0, failed = 0, flipping = 0, chirp = 0, breath = 0, seen = false, warned = false, caught = null, strong = 1, evening = null, player = null, mist = null, bulb = null, dread = 0, glimpse = 0, entering = false, stared = 0, bold = 0;   // bold: how often it came right behind you without being looked at
  // A night belongs to the morning it ends on. Rolled once, so Sergey is always right
  const coming = () => clock.hour > 12 ? clock.day + 1 : clock.day;
  const night = (day = coming()) => { if (!nights.has(day)) nights.set(day, { on: day > creature.after + 1 && Math.random() < creature.chance, at: between(...creature.hours), done: false }); return nights.get(day); };

  // How much lamp light falls on a spot
  const lit = (px, pz) => lamps.reduce((sum, l, i) => { const part = names.find(n => parts[n].lamps.includes(i)); if (out.has(part)) return sum; const dx = Math.max(Math.abs(px - l.x) - l.w / 2, 0), dz = Math.max(Math.abs(pz - l.z) - l.d / 2, 0); return sum + l.power * Math.exp(-(dx * dx + dz * dz) / 11); }, 0) > 0.2;
  const indoors = p => p.x > inside.x0 && p.x < inside.x1 && p.z > inside.z0 && p.z < inside.z1 && !(p.z > -1.9 && Math.abs(p.x - 7) < 1.6);
  const open = name => !lit(...spots[name].at);
  // Is this spot on the screen, and not behind a wall? The store only lets you look out through its windows
  const eye = new THREE.Vector3(), view = new THREE.Vector3();
  function visible(px, pz) {
    const { camera } = stalker; if (!camera) return false; eye.copy(camera.position);
    const edges = [[-0.5, 1.2], [0.5, 1.2], [0, 2.9], [0, 0.4]], wide = 1.06; if (!edges.some(([side, y]) => { view.set(px + side, y, pz).project(camera); return view.z < 1 && Math.abs(view.x) < wide && Math.abs(view.y) < wide; })) return false;
    const dx = px - eye.x, dz = pz - eye.z; if (Math.hypot(dx, dz) > 75) return false;
    // Where the line of sight goes into the store and comes out again
    let t0 = 0, t1 = 1; for (const [o, d, a, b] of [[eye.x, dx, inside.x0, inside.x1], [eye.z, dz, inside.z0, inside.z1]]) { if (Math.abs(d) < 1e-6) { if (o < a || o > b) return true; continue; } const m = (a - o) / d, n = (b - o) / d; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); }
    if (t0 >= t1) return true;
    const glass = t => { const gx = eye.x + dx * t, gz = eye.z + dz * t; return panes.some(p => p.side ? Math.abs(gx - inside.x1) < 0.05 && gz > p.a && gz < p.b : Math.abs(gz - inside.z1) < 0.05 && gx > p.a && gx < p.b); };
    return (t0 <= 0 || glass(t0)) && glass(t1);
  }
  // The next step toward a spot, through the dark only
  function toward(goal) {
    const from = new Map([[at, null]]), line = [at];
    while (line.length) { const n = line.shift(); if (n === goal) { let s = n; while (from.get(s) !== at && from.get(s) !== null) s = from.get(s); return s; } for (const m of spots[n].to) if (!from.has(m) && open(m)) { from.set(m, n); line.push(m); } }
    return null;
  }
  const nearest = (px, pz, list) => list.reduce((a, b) => Math.hypot(spots[a].at[0] - px, spots[a].at[1] - pz) <= Math.hypot(spots[b].at[0] - px, spots[b].at[1] - pz) ? a : b);
  const stand = name => { at = name; [x, z] = spots[name].at; close = free = ambush = false; };
  const trees = () => { if (player && !home(player)) { if (place(between(38, 48), Math.random() * 6.3)) return; } stand(pick(['west', 'east'])); };
  // The station has its own spots. Everywhere else it can stand anywhere there is room
  const home = p => p.x > -48 && p.x < 48 && p.z > -42 && p.z < 24, inBox = (px, pz, r) => px > inside.x0 - r && px < inside.x1 + r && pz > inside.z0 - r && pz < inside.z1 + r;
  const room = (px, pz) => !lit(px, pz) && !inBox(px, pz, 0.8) && !world.colliders.some(c => c.y1 > 0.5 && c.y0 < 2 && px > c.x0 - 0.5 && px < c.x1 + 0.5 && pz > c.z0 - 0.5 && pz < c.z1 + 0.5);
  function place(d, way) {
    for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 2, -2, 3]) { const px = player.x + Math.sin(way + turn) * d, pz = player.z + Math.cos(way + turn) * d; if (!room(px, pz) || visible(px, pz)) continue; x = px; z = pz; free = true; close = ambush = false; return true; }
    return false;
  }
  // Nothing tall between two points inside the store
  const clear = (ax, az, bx, bz) => !world.colliders.some(c => {
    if (c.y1 < 1.6 || c.y0 > 1.4) return false; let t0 = 0, t1 = 1;
    for (const [o, d, a, b] of [[ax, bx - ax, c.x0, c.x1], [az, bz - az, c.z0, c.z1]]) { if (Math.abs(d) < 1e-6) { if (o < a || o > b) return false; continue; } const m = (a - o) / d, n = (b - o) / d; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); }
    return t0 < t1;
  }) && !world.doors.some(d => {   // a closed door is as good as a wall
    if (d.open > 0.35 || (d.z > -2.5 && Math.abs(d.x - 7) < 2)) return false; const dx = bx - ax, dz = bz - az, t = ((d.x - ax) * dx + (d.z - az) * dz) / Math.max(0.01, dx * dx + dz * dz); return t > 0 && t < 1 && Math.hypot(ax + dx * t - d.x, az + dz * t - d.z) < 0.75;
  });
  const far = () => Math.hypot(player.x - x, player.z - z);

  let spared = 0;
  function lights(name, share) { for (const i of parts[name].lamps) world.daylight.lamp(i, share); }
  function fail(name) { failing = { name, t: 0 }; sound.breakdown(); }
  function make() {
    body = makeAntlered(); scene.add(body.group);
    // Breath on the glass
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#ffffffff'); r.addColorStop(0.5, '#ffffff99'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    mist = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#c3d2dd', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); mist.renderOrder = 7; mist.visible = false; scene.add(mist);
  }
  bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#4ec46a' })); bulb.position.set(...box.bulb); scene.add(bulb); const shine = glow('#4ec46a', 0.5); bulb.add(shine);

  // It steps up right behind you
  function stepClose() {
    const { camera } = stalker; camera.getWorldDirection(view); const back = Math.atan2(-view.x, -view.z), from = player.view === 'third' ? camera.position : player;
    for (const turn of [0, 0.5, -0.5, 1, -1]) for (const d of [4.2, 3.4]) {
      const px = from.x + Math.sin(back + turn) * d, pz = from.z + Math.cos(back + turn) * d;
      if (lit(px, pz) || (px > inside.x0 - 0.8 && px < inside.x1 + 0.8 && pz > inside.z0 - 0.8 && pz < inside.z1 + 0.8) || visible(px, pz) || player.blocked(px, pz)) continue;
      x = px; z = pz; close = true; free = ambush = false; wait = Math.max(1.5, creature.grace * 0.78 ** bold++); at = nearest(px, pz, Object.keys(spots).filter(open).length ? Object.keys(spots).filter(open) : ['west']); sound.hooves(0.9); sound.breath(1); return true;
    }
    return false;
  }
  function move() {
    const inStore = indoors(player), d = far();
    if (close) { if (!inStore && !lit(player.x, player.z) && d < 6.5) return grab(); if (inStore || lit(player.x, player.z) || !stepClose()) { if (home(player)) stand(at); else { close = false; free = true; } wait = 1.5; } return; }
    if (!inStore && !lit(player.x, player.z) && d < 17 && (failed || pushes) && stepClose()) return;
    if (!home(player)) {   // over the fields and the roads, a stretch at a time
      wait = between(...creature.pace) * 0.7; const keep = failed || pushes ? 13 : 26; if (d < keep + 3) return;
      if (place(Math.max(keep, Math.min(d, 75) - between(14, 24)), Math.atan2(x - player.x, z - player.z))) sound.hooves(Math.max(0.15, 1 - far() / 45)); return;
    }
    if (free) { const list = Object.keys(spots).filter(n => open(n) && !spots[n].window && !visible(...spots[n].at)); if (list.length) stand(nearest(x, z, list)); wait = 2; return; }
    const goals = Object.keys(spots).filter(n => open(n) && (inStore ? true : !spots[n].window)), windows = goals.filter(n => spots[n].window);
    if (!goals.length) return;
    const goal = nearest(player.x, player.z, inStore && windows.length ? windows : goals), step = toward(goal);
    wait = between(...creature.pace) * (out.size > 1 ? 0.75 : 1);
    if (!step || step === at) return;
    if (visible(...spots[step].at)) { wait = 0.4; return; }   // never appears while you look at that spot
    stand(step); const near = far(); if (near < 32) sound.hooves(Math.max(0.12, 1 - near / 32));
    if (spots[step].window) { mist.position.set(x, 1.62, 0.05); sound.glass(Math.max(0.3, 1 - near / 14)); }
  }
  function grab() {
    if (caught || spared > 0) return;
    if (!stalker.hurt(creature.hit)) {   // still standing: it lets go, and you get a moment to run
      spared = creature.stun + 1; sound.shriek(0.7); stalker.onHit();
      if (indoor) { frozen = Math.max(frozen, creature.stun); stalker.unhide(); Object.assign(indoor, { found: false, hid: undefined, lost: 9, state: 'search', stay: 1 }); }
      else { close = free = ambush = false; bold = 0; ride = 6; trees(); wait = 8; }
      return;
    }
    caught = { t: 0 }; stalker.held = true; stalker.onCatch(); sound.scream(); }
  // ---- Inside the store ----
  function enter() {
    indoor = { t: 0, path: null, aim: 0, goal: search.reduce((a, b) => Math.hypot(a[0] - player.x, a[1] - player.z) < Math.hypot(b[0] - player.x, b[1] - player.z) ? a : b), state: 'search', stay: 0, lost: 9, visit: false }; close = free = ambush = false; x = 7; z = 0.4;
    notify(creature.entered, 'stalker'); sound.breath(1); steps = 0;
    for (const v of world.visitors) if (v.ready) { v.waited = 999; v.say('What was that? I am leaving!', 4); }
  }
  function leave(back) { indoor = null; close = false; stand(nearest(x, z, Object.keys(spots).filter(n => open(n) && !spots[n].window).concat('west'))); wait = 5; if (back) { doom = creature.doom - creature.inside.again; entering = false; world.daylight.blackout(false); notify(creature.gone, 'stalker'); sound.hooves(0.5); } }
  function prowl(dt) {
    const rules = creature.inside, me = indoor, { hiding, camera } = stalker, d = far(), out = !indoors(player); me.t += dt;
    if (out) {   // you got out, so it comes after you
      me.goal = [7, 0.6]; me.state = 'hunt'; if (z > -0.6 || me.t > 60) { indoor = null; close = true; at = open('pumpsleft') ? 'pumpsleft' : 'west'; wait = creature.grace; bold = 0; return; }
    } else if (hiding) {
      me.hid = (me.hid ?? 0) + dt;
      if (me.hid === dt) { me.found = me.lost < 1.2 && d < 12; me.visit = false; if (me.found) notify(creature.spotted, 'stalker'); }
      if (me.found) me.goal = [player.x, player.z]; else if (!me.visit) { me.visit = true; me.state = 'sniff'; me.goal = hiding.peek; me.stay = rules.linger; me.aim = 0; me.path = null; }
      if (me.found && (d < 1.9 || (me.hid > 4 && Math.hypot(hiding.peek[0] - x, hiding.peek[1] - z) < 1))) return grab();
      if (!me.found && me.hid > rules.hide && me.state !== 'sniff') me.state = 'leave';
    } else {
      me.hid = undefined; const sees = d < rules.sight && clear(x, z, player.x, player.z); me.lost = sees ? 0 : me.lost + dt;
      if (sees || (player.rush > 0.5 && d < rules.hear)) { if (me.state !== 'hunt') { me.state = 'hunt'; me.aim = 0; if (sees) sound.shriek(0.3); } me.goal = [player.x, player.z]; }
      if (d < 1.35) return grab();
      if (me.t > rules.most && me.lost > 12) me.state = 'leave';
    }
    if (me.state === 'leave') { me.goal = [7, 0.6]; if (z > -0.8) return leave(true); }
    camera.getWorldDirection(view); const dx = x - camera.position.x, dz = z - camera.position.z, watched = !hiding && (dx * view.x + dz * view.z) / Math.max(0.1, Math.hypot(dx, dz)) > 0.55 && clear(camera.position.x, camera.position.z, x, z);
    const left = Math.hypot(me.goal[0] - x, me.goal[1] - z); let speed = frozen > 0 || me.t < rules.listen ? 0 : me.state === 'hunt' || me.found ? (watched ? rules.seen : rules.chase) : rules.search;
    if ((left < (me.state === 'sniff' ? 0.15 : 0.5) || me.path?.length === 0) && !me.found && me.state !== 'leave' && !out) {   // nobody here: listen, then look somewhere else
      speed = 0; me.stay -= dt;
      if (me.stay <= 0) { const list = search.filter(s => Math.hypot(s[0] - x, s[1] - z) > 2); me.goal = !hiding && Math.random() < 0.5 ? list.reduce((a, b) => Math.hypot(a[0] - player.x, a[1] - player.z) < Math.hypot(b[0] - player.x, b[1] - player.z) ? a : b) : pick(list); me.state = 'search'; me.stay = between(0.8, 2.2); me.aim = 0; me.path = null; }
    }
    if ((me.aim -= dt) <= 0) { me.aim = 0.45; me.path = nav.path(x, z, ...me.goal)?.slice(1) ?? []; }
    let go = speed * dt; while (go > 0 && me.path?.length) { const [tx, tz] = me.path[0], w = Math.hypot(tx - x, tz - z); if (w <= go) { x = tx; z = tz; go -= w; me.path.shift(); } else { x += (tx - x) / w * go; z += (tz - z) / w * go; me.turn = Math.atan2(tx - x, tz - z); go = 0; } }
    if (speed && (steps -= speed * dt) <= 0) { steps = 1.5; sound.hoof(Math.max(0.12, 1 - d / 15)); }
    const want = speed && me.state !== 'hunt' && !me.found ? me.turn ?? 0 : Math.atan2(player.x - x, player.z - z); me.yaw = (me.yaw ?? want) + Math.atan2(Math.sin(want - (me.yaw ?? want)), Math.cos(want - (me.yaw ?? want))) * Math.min(1, dt * 5);
    const worry = Math.min(1, 1.15 - d / 14); dread += (Math.max(0.3, worry) - dread) * Math.min(1, dt * 2); stalker.dread(dread);
    if ((breath -= dt) <= 0) { breath = 2.7; if (d < 11) sound.breath(Math.max(0.2, 1 - d / 11)); sound.heart(Math.max(0.35, dread)); }
    mist.visible = false; body.group.visible = true; body.eyes(true); body.group.position.set(x, nav.floor(x, z), z); body.group.rotation.y = me.yaw;
    body.pose(dt, { stoop: 0.95, far: d, walk: speed, reach: me.state === 'hunt' && d < 4 ? 0.7 : me.state === 'sniff' ? -0.45 : 0, see: Math.atan2(2 - (hiding ? hiding.eye : 1.6), Math.max(d, 1)) });
  }
  // ---- On the road: it waits ahead of you ----
  function onRoad(dt) {
    const { bike } = player, fx = -Math.sin(bike.yaw), fz = -Math.cos(bike.yaw), d = far();
    if (ambush) {
      const ahead = (x - player.x) * fx + (z - player.z) * fz;
      if (!passed && d < 8) { passed = true; sound.shriek(0.45); sound.gasp(); }
      if (ahead < -14 || d > 90) { ambush = false; ride = between(...creature.ride.every); }
    } else if ((ride -= dt) <= 0 && (failed || pushes)) {
      const { ahead } = creature.ride, side = between(1.7, 3.4) * (Math.random() < 0.5 ? 1 : -1), px = player.x + fx * ahead - fz * side, pz = player.z + fz * ahead + fx * side;
      if (room(px, pz)) { x = px; z = pz; close = false; free = ambush = true; passed = false; } else ride = 0.7;
    }
  }

  function finish(text) { indoor = null; free = ambush = false; stalker.unhide(); on = false; out.clear(); names.forEach(n => lights(n, 1)); failing = null; close = false; body.group.visible = mist.visible = false; body.show(false); world.daylight.blackout(false); world.daylight.gloom(0); sound.musicSpeed(1); stalker.dread(0); dread = 0; if (text) notify(text, 'stalker'); }

  // Black, then morning
  function* morning() {
    const lost = Math.min(Math.max(0, totals.sales - totals.stolen), Math.max(creature.least, Math.round(Math.max(0, totals.sales - (evening ?? totals.sales)) * creature.takes / 100) * 100));
    let t = 0; while (t < 0.75) t += yield; stalker.fade(true); t = 0; while (t < 2.6) t += yield;
    finish(); if (clock.hour > 12) clock.day++; clock.hour = 6; totals.stolen += lost; stalker.wake(); t = 0; while (t < 0.6) t += yield;
    stalker.held = false; caught = null; stalker.fade(false); stalker.wake(true);
    notify('You wake up on the floor. It is morning.', 'stalker'); if (lost) notify(`$${(lost / 100).toFixed(2)} is missing from the register.`, 'stolen'); stalker.changed();
  }

  const stalker = {
    camera: null, held: false, asleep: false, hiding: null, hurt: () => true, onHit() {}, strong: false, changed() {}, onCatch() {}, fade() {}, wake() {}, dread() {},
    save: () => [...nights].filter(([day]) => day >= clock.day), load(list) { for (const [day, plan] of list) nights.set(day, plan); },
    get on() { return on; }, get out() { return out; }, get where() { return { at, x, z, close, wait, doom, pushes, body, free, ambush, indoor, caught: !!caught }; }, visible, lit, night,
    omen: () => night().on && !night().done && (clock.hour > 12 || clock.hour < creature.hours[1]),
    begin() {
      if (on) return false; if (!body) make();
      on = true; time = 0; pushes = failed = 0; Object.assign(night(clock.day), { on: true, done: true }); doom = 0; frozen = 0; out.clear(); failing = null; indoor = spying = null; free = ambush = false; ride = 5; seen = warned = false; glimpse = bold = 0; entering = false; strong = stalker.strong ? creature.fixed : 1; trees(); wait = 9;
      order = [...(at === 'west' ? ['left', 'right'] : ['right', 'left']), 'front']; next = creature.first * strong; body.pose(1, { snap: true });
      notify(creature.start, 'stalker'); sound.musicSpeed(creature.music); world.daylight.gloom(1); sound.dread(); return true;
    },
    // ---- Hiding in the store ----
    hideNear: p => (indoor || entering) && !stalker.hiding && !caught && indoors(p) ? hides.find(h => Math.hypot(h.spot[0] - p.x, h.spot[1] - p.z) < 1.5) : null,
    hide(h) { stalker.hiding = h; Object.assign(player, { x: h.at[0], z: h.at[1], yaw: h.yaw, pitch: 0 }); sound.land(); },
    unhide() { const h = stalker.hiding; if (!h) return; stalker.hiding = null; Object.assign(player, { x: h.spot[0], z: h.spot[1] }); },
    get guest() { return indoor ? { x, z } : null; },   // so doors open for it
    // ---- Through the periscope: every time you look away it is closer, until it stands on the hatch ----
    scope(dt, from, hatch) {
      if (!on || caught) return; if (!spying || spying.over) { spying = { n: 0, t: 0, way: Math.atan2(hatch.x - from.x, hatch.z - from.z), over: false, seen: 0 }; }
      const s = spying, far = [30, 17, 9][s.n]; if (far) { x = from.x + Math.sin(s.way + [0.7, -0.5, 0.35][s.n]) * far; z = from.z + Math.cos(s.way + [0.7, -0.5, 0.35][s.n]) * far; } else { x = hatch.x; z = hatch.z; }
      const d = Math.hypot(x - from.x, z - from.z), watched = visible(x, z); if (watched) { s.seen += dt; s.t = 0; } else if (s.seen > 0.4 && (s.t += dt) > 1.3 && s.n < 3) { s.n++; s.t = s.seen = 0; sound.hooves(0.25 + s.n * 0.2); return; }
      if (s.n === 3 && watched && !s.shown) { s.shown = true; sound.dread(); sound.heart(1); }
      body.group.visible = true; mist.visible = false; body.eyes(true); body.group.position.set(x, far ? -0.05 : 0.1, z); body.group.rotation.y = Math.atan2(from.x - x, from.z - z); body.pose(dt, { stoop: far ? 0 : 1.3, far: d, see: Math.atan2((far ? 2.7 : 1.7) - 0.9, d) });
    },
    // Back up in the field it is not on top of you
    surface() { if (on && player) { spying = indoor = null; entering = false; close = false; if (!place(24, Math.random() * 6.3)) trees(); wait = 4; } },
    // ---- The breakers behind the store ----
    near: p => on && !caught && out.size > 0 && Math.hypot(p.x - box.spot[0], p.z - box.spot[1]) < 1.7,
    label: () => flipping > 0 ? 'Flipping...' : `Flip a breaker (${out.size} off)`,
    flip() {
      if (flipping > 0 || !out.size) return;
      flipping = creature.flip; sound.clunk();
    },
    use(key) {
      const item = items[key], drop = () => { pocket.splice(pocket.indexOf(key), 1); stalker.changed(); }; if (caught) return; sound.item(key);
      if (creature.cures.includes(key)) { drop(); sound.shriek(0.5); finish(creature.says[key]); }
      else if (creature.calms.includes(key)) { drop(); frozen = creature.calm; notify(creature.says[key], 'stalker'); }
      else if (creature.calls.includes(key)) { notify(creature.says[key], 'stalker'); wait = 0; doom = Math.max(0, doom - 8); }
      else notify(`The ${item.name.toLowerCase()} did nothing. You keep it.`, 'item');
    },
    update(dt, who) {
      player = who; time += dt; spared = Math.max(0, spared - dt);
      if (evening === null || (clock.hour >= 20 && evening.day !== clock.day)) { evening = Object.assign(new Number(totals.sales), { day: clock.day }); }
      // Crickets, until something is out there
      if (!on && world.daylight.night > 0.6 && (chirp -= dt) <= 0) { chirp = between(0.7, 2.2); if (!indoors(player) && player.x < 1500) sound.cricket(between(0.4, 1)); }
      const plan = clock.hour >= creature.hours[0] && clock.hour < 4 ? night() : null;
      if (plan && !plan.done && clock.hour >= plan.at) { plan.done = true; if (plan.on && !stalker.asleep) stalker.begin(); }
      for (const m of [bulb, shine]) m.material.color.set(out.size ? '#ff3a2a' : '#4ec46a'); shine.scale.setScalar(out.size ? 1.3 + 0.3 * Math.sin(time * 4) : 0.4);
      if (caught) {
        caught.life ??= morning(); if (caught.t === 0) caught.life.next(); caught.t += dt;
        const { camera } = stalker; if (caught.t < 1.2 && !caught.life.gone) { camera.getWorldDirection(view); const t = Math.min(1, caught.t / 0.5), d = 1.15 - 0.42 * t * t, shiver = Math.sin(caught.t * 46) * 0.012; body.group.visible = true; body.show(true); world.daylight.blackout(true); const a = Math.atan2(view.x, view.z); body.pose(1, { see: 0.12, reach: 1, far: 1, snap: true }); body.group.rotation.y = a + Math.PI; body.group.position.set(0, 0, 0); body.group.updateMatrixWorld(true); body.head.getWorldPosition(eye); body.group.position.set(camera.position.x + view.x * d - eye.x + shiver, camera.position.y + view.y * d - eye.y + 0.05, camera.position.z + view.z * d - eye.z); }
        const { life } = caught; life.next(dt); return;
      }
      if (!on) return;
      if (clock.hour > 5.4 && clock.hour < 12) return finish(creature.dawn);

      // Lights out, one part at a time. It blinks twice first, never fast
      if (failing) { failing.t += dt; const t = failing.t, dark = (t > 0.1 && t < 0.4) || t > 1.1; lights(failing.name, dark ? 0 : 1); if (t > 1.1) { out.add(failing.name); notify(`The lights over ${parts[failing.name].name} went out.${out.size === 1 && !pushes ? ' The breakers are behind the store.' : ''}`, 'lights'); failing = null; failed++; next = failed < creature.waves[pushes] ? creature.gap : creature.every * strong; } }
      else if (out.size < names.length && (next -= dt) <= 0) fail(order.find(n => !out.has(n)));
      if (flipping > 0 && (flipping -= dt) <= 0) {
        const name = [...out].at(-1); if (name) { out.delete(name); lights(name, 1); doom = 0; entering = false; world.daylight.blackout(false); if (indoor) leave(false); if (failed >= creature.waves[pushes]) next = Math.max(next, creature.every * strong); sound.lampsOn(); }
        if (!out.size && !failing && failed >= creature.waves[pushes]) { pushes++; failed = 0; close = false; if (pushes >= creature.waves.length) { totals.tips += creature.reward; stalker.changed(); sound.shriek(0.35); return finish(creature.left); } trees(); wait = 5; next = creature.rest * strong; sound.shriek(0.25); notify(creature.back[pushes - 1], 'stalker'); }
        else if (close || free ? lit(x, z) : !open(at)) { trees(); wait = 4; }
      }

      frozen = Math.max(0, frozen - dt); if (indoor) { prowl(dt); if (indoor || caught || !on) return; }
      const riding = !!player.bike && Math.abs(player.bike.speed) > 5; if (riding) onRoad(dt); else if (ambush) { ambush = false; ride = 4; }
      const watched = visible(x, z), d = far();
      if (watched) { if (!close) wait = Math.max(wait, 0.8); else { wait = creature.grace; bold = 0; if ((stared += dt) > creature.stare + 0.5) { trees(); wait = 6; stared = 0; sound.hooves(0.4); } } glimpse += dt; if (!seen && d < 45 && glimpse > 0.5) { seen = true; notify(creature.hint, 'stalker'); sound.dread(); } if (seen && close && d < 9 && !warned) { warned = true; sound.gasp(); } }
      else { warned = false; stared = 0; if (!frozen && !riding && (wait -= dt) <= 0) move(); }
      if (caught) return;
      if (d < 1.9 && !indoors(player) && !frozen) return grab();
      // All dark: it is coming in
      if (out.size === names.length && !frozen) {
        if (!indoors(player)) doom = Math.min(doom, creature.doom - creature.warn - 0.5);
        if (doom === 0) { notify(creature.door, 'stalker'); sound.dread(); } doom += dt;
        if (doom > creature.doom - creature.warn && !entering) { entering = true; world.daylight.blackout(true); sound.breakdown(); sound.chime(); sound.hooves(1); }
        if (doom > creature.doom) { doom = creature.doom; return enter(); }
      }

      const worry = Math.min(1, Math.max(0, close ? 1 : 1 - (d - 4) / 22) + (out.size === names.length ? 0.35 : 0)); dread += (worry - dread) * Math.min(1, dt * 1.6); stalker.dread(dread);
      if ((breath -= dt) <= 0) { const glass = !close && !free && spots[at].window; breath = close || glass ? 2.6 : 4.5; if (d < 13) sound.breath(Math.max(0.25, 1 - d / 13)); if (dread > 0.45) sound.heart(dread); if (glass && d < 12 && Math.random() < 0.35) sound.glass(0.6); }

      const { group } = body; group.visible = true; const win = !close && !free && spots[at].window, ground = win ? 0.14 : 0;
      group.position.set(x, z < -20 || Math.abs(x) > 46 ? -0.05 : ground, z); const turn = Math.atan2(player.x - x, player.z - z), stoop = win || 0; group.rotation.y = turn;
      body.eyes(stared < creature.stare && !(ambush && d > 44));
      body.pose(dt, { stoop, far: d, see: Math.atan2((stoop ? 1.7 : 2.75) - 1.5 - player.y, Math.max(d, 1)), snap: !watched });
      mist.visible = !!stoop; if (stoop) { mist.position.y = spots[at].breath; mist.position.x = x + Math.sin(turn) * 1.5; mist.material.opacity = 0.2 + 0.32 * Math.max(0, Math.sin(time * 1.5)); }
    },
  };
  return stalker;
}
