// The secret under the hay field: the bale, the hatch, the climb down, and everything you can use in the bunker.
import * as THREE from './three.js';
import { Builder } from './builder.js';
import { merged } from './models.js';
import { props } from './props.js';
import { bunkerProps, bookcase } from './props-bunker.js';
import { makePool } from './pool.js';
import { boardNotes } from '../data/drinks.js';
import { records } from '../data/music-bunker.js';
import { picture1974 } from './props-trevor.js';
import { sound } from './sound.js';
import { shared } from './daylight.js';

const FAR = 2000;   // the bunker is built this far to the side, where nothing else is
const deco = { solid: false }, pick = l => l[Math.floor(Math.random() * l.length)], ease = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t));
const box = (x, z, w, d, y1, y0 = 0) => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1 });
const glowing = (color, more) => new THREE.MeshBasicMaterial({ color, fog: false, ...more });
const goat = ['The goat says nothing. He is right.', 'The goat has seen your register count.', 'The goat approves of your hat.', 'You feel judged, but fairly.', 'The goat would like you to use a coaster.', 'You bow. It seemed like the thing to do.'];
const stuck = ['It will not budge.', 'That is a lot of hay.', 'Nope. Your back says no.', 'Just hay. Probably.'];

export function makeBunker({ scene, world, roads, layout, player, limits, notify, fade, clock, saved, input, $, picture }) {
  const { secret, ladder } = layout, outside = { ...limits };
  const memory = { moved: false, way: 1, found: [], wins: {}, level: 'normal', keep: () => ({ moved: memory.moved, way: memory.way, found: memory.found, wins: memory.wins, level: memory.level }), save() {} };   // save() is filled in by main.js
  try { const m = saved; if (m) { memory.moved = !!m.moved; memory.way = m.way === -1 ? -1 : 1; memory.found = m.found ?? []; memory.wins = m.wins ?? {}; memory.level = m.level ?? 'normal'; if ('you' in memory.wins || 'goat' in memory.wins) memory.wins = { normal: { you: memory.wins.you ?? 0, goat: memory.wins.goat ?? 0 } }; } } catch {}

  // ---- Up in the field ----
  const bale = new THREE.Group(), hay = merged(b => { b.loose = true; props.haybale(b, {}); }), solid = box(secret.x, secret.z, 1.3, 1.3, 1.45);
  hay.position.y = -0.74; bale.add(hay); scene.add(bale); world.colliders.push(solid);
  let rolled = memory.moved ? 1 : 0, rolling = false, lidAt = 0, lidTo = 0;
  const hatch = new THREE.Group(); hatch.position.set(secret.x, 0, secret.z);
  hatch.add(merged(b => { b.tube(0, -0.06, 0, 0.8, 0.09, '#6b625a', { solid: false, sides: 20 }); b.tube(0, 0.0, 0, 0.7, 0.08, '#7b8388', { solid: false, sides: 20 }); b.tube(0, 0.075, 0, 0.58, 0.008, '#0b0b0c', { solid: false, sides: 20 }); }));
  const lid = new THREE.Group(); lid.position.set(0, 0.09, -0.6);
  lid.add(merged(b => { b.tube(0, 0, 0.6, 0.64, 0.05, '#4f6a58', { solid: false, sides: 20 }); b.add(new THREE.TorusGeometry(0.2, 0.022, 6, 16).rotateX(Math.PI / 2).translate(0, 0.13, 0.6), '#c23a34', 'solid'); for (const a of [0, 1, 2]) b.add(new THREE.BoxGeometry(0.4, 0.025, 0.025).rotateY(a * Math.PI / 3).translate(0, 0.13, 0.6), '#c23a34', 'solid'); b.tube(0, 0.05, 0.6, 0.03, 0.09, '#8b9195', { solid: false, sides: 8 }); }));
  hatch.add(lid); scene.add(hatch);
  const pipe = merged(b => { b.tube(0, -0.06, 0, 0.045, 0.85, '#5d6b52', { solid: false, sides: 8 }); b.box(0, 0.74, -0.03, 0.12, 0.13, 0.17, '#4c5943', deco); b.box(0, 0.77, -0.12, 0.08, 0.07, 0.01, '#9fd0dc', deco); });   // the clue
  pipe.position.set(secret.scope[0], 0, secret.scope[1]); scene.add(pipe); world.colliders.push(box(...secret.scope, 0.12, 0.12, 0.85));
  // Loose hay around the bottom of the bale covers the hatch. It falls aside when the bale rolls
  const straw = merged(b => { b.blob(0, 0, 0, 1.12, 0.27, 1.12, '#b99a48'); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.85 + (i % 4) * 0.14; b.add(new THREE.BoxGeometry(0.42, 0.02, 0.03).rotateY(a * 1.7).translate(Math.cos(a) * r, 0.05 + (i % 3) * 0.03, Math.sin(a) * r), i % 2 ? '#d2b260' : '#a5873b', 'solid'); } });
  straw.position.set(secret.x, 0, secret.z); scene.add(straw);
  const place = () => { const far = ease(rolled) * secret.roll * memory.way, z = secret.z + far, k = Math.min(1, rolled * 1.6); straw.visible = k < 1; straw.position.z = secret.z + far * 0.7; straw.scale.set(1 - k * 0.5, 1 - k, 1 - k * 0.5); hatch.visible = rolled > 0; bale.position.set(secret.x, 0.74, z); bale.rotation.x = far / 0.78; shared.uBales.value[0].set(secret.x, z, 0.6, 0.18); solid.z0 = z - 0.65; solid.z1 = z + 0.65; };
  place();

  // ---- Down below. Built when the bale moves, so it costs nothing until then ----
  let den = null;
  function build() {
    if (den) return den;
    const b = new Builder(layout.colors);
    for (const t of layout.things) { b.at(t.x ?? 0, t.z ?? 0, t.turn ?? 0); bunkerProps[t.kind](b, t); }
    b.den = layout.lamps; world.daylight.dig();
    const made = b.finish(), group = made.group, solids = made.colliders.map(c => ({ ...c, x0: c.x0 + FAR, x1: c.x1 + FAR }));
    for (const m of group.children) m.castShadow = false;
    group.position.x = FAR; group.visible = false; scene.add(group);
    const add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); group.add(o); return o; };

    // Fire
    const flames = [[-0.2, 0.42, '#ff7a1f'], [0.02, 0.62, '#ff9a2e'], [0.22, 0.4, '#ff6a1a'], [-0.08, 0.36, '#ffd061'], [0.12, 0.32, '#ffe08a']].map(([z, h, c], i) => { const m = add(new THREE.Mesh(new THREE.ConeGeometry(0.13 - (i > 2 ? 0.04 : 0), h, 6).translate(0, h / 2, 0), glowing(c)), -8.42 + (i > 2 ? 0.07 : 0), 0.1, z); return m; });
    // The record, the clock hands and the pendulum
    const disc = add(merged(b => { b.tube(0, 0, 0, 0.17, 0.008, '#161416', { solid: false, sides: 22 }); b.tube(0, 0.004, 0, 0.055, 0.006, '#c23a34', { solid: false, sides: 14 }); b.box(0.03, 0.009, 0, 0.03, 0.003, 0.012, '#f0e3c2', deco); b.box(0.11, 0.007, 0, 0.09, 0.003, 0.006, '#4a4648', deco); }), layout.record.x + 0.06, layout.record.y, layout.record.z - 0.02);
    const hand = (l, w) => add(merged(b => b.box(0, -0.02, 0, w, l, 0.006, '#1d1b1c', deco)), layout.clock.x, 1.875, layout.clock.z - 0.222), hour = hand(0.11, 0.018), minute = hand(0.16, 0.011); minute.position.z -= 0.006;
    const swing = add(merged(b => { b.box(0, -0.62, 0, 0.012, 0.62, 0.008, '#c79a3f', deco); b.tube(0, -0.7, 0, 0.06, 0.014, '#d9b04a', { solid: false, axis: 'z', sides: 14 }); }), layout.clock.x, 1.46, layout.clock.z - 0.17);
    // Fish
    const { tank } = layout, tz = (tank.z0 + tank.z1) / 2;
    add(merged(b => { b.box(0, 0.95, tz, 0.3, 0.09, 2.6, '#c9b98a', deco); for (let i = 0; i < 12; i++) b.box((i % 3 - 1) * 0.08, 1.03, tank.z0 + 0.1 + i * 0.21, 0.018, 0.16 + (i * 7 % 5) * 0.07, 0.05, i % 2 ? '#3f8a4e' : '#2f6d54', deco); b.box(0.02, 1.03, tz + 0.5, 0.18, 0.2, 0.26, '#8d857a', deco); b.box(0.02, 1.22, tz + 0.5, 0.22, 0.05, 0.3, '#a3262c', deco); b.box(0.115, 1.03, tz + 0.5, 0.01, 0.1, 0.07, '#1d1b1c', deco); }));   // with a tiny gas station
    add(new THREE.Mesh(new THREE.BoxGeometry(0.33, 1.08, 2.6), glowing('#3fb6d0', { transparent: true, opacity: 0.2, depthWrite: false })), 0, 1.5, tz);
    const fish = ['#ff8a3a', '#ffd23f', '#f2f0e8', '#e2557a', '#ff8a3a'].map((c, i) => ({ m: add(merged(b => { b.blob(0, 0, 0, 0.028, 0.045, 0.085, c); const g = new THREE.ConeGeometry(0.05, 0.08, 4).scale(0.25, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.1); b.add(g, c, 'solid'); for (const s of [-1, 1]) b.blob(s * 0.024, 0.012, -0.05, 0.008, 0.01, 0.01, '#17181c', { detail: 0 }); })), at: i * 1.7, pace: 0.35 + i * 0.07, y: 1.24 + i * 0.15, x: (i % 3 - 1) * 0.07 }));
    // Bella the black cat, asleep by the fire
    const O = '#26242b', C = '#38353f', cat = new THREE.Group(), body = merged(b => { b.blob(0, 0.13, 0, 0.17, 0.13, 0.25, O, { detail: 2 }); for (const s of [-1, 1]) b.blob(s * 0.09, 0.03, -0.24, 0.04, 0.03, 0.06, C); b.blob(0, 0.16, -0.2, 0.1, 0.075, 0.03, '#b3262c'); b.blob(0, 0.09, -0.235, 0.016, 0.018, 0.01, '#e2bb4c', { detail: 0 }); });
    const face = new THREE.Group(); face.position.set(0, 0.19, -0.27); face.add(merged(b => { b.blob(0, 0, 0, 0.105, 0.09, 0.095, O, { detail: 2 }); b.blob(0, -0.025, -0.075, 0.045, 0.032, 0.035, C); b.blob(0, -0.008, -0.108, 0.011, 0.008, 0.008, '#c98a94', { detail: 0 }); for (const s of [-1, 1]) { b.add(new THREE.ConeGeometry(0.038, 0.08, 4).rotateY(Math.PI / 4).translate(s * 0.062, 0.1, 0.005), O, 'solid'); b.add(new THREE.ConeGeometry(0.02, 0.05, 3).translate(s * 0.062, 0.095, -0.018), '#8a5f6a', 'solid'); for (const y of [-0.03, -0.015]) b.box(s * 0.075, y, -0.095, 0.07, 0.002, 0.002, '#cfcad6', deco); } }));
    const shut = merged(b => { for (const s of [-1, 1]) b.box(s * 0.042, 0.012, -0.092, 0.038, 0.006, 0.01, '#8d8898', deco); }), eyes = new THREE.Group(); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8).scale(1, 0.95, 0.5).translate(s * 0.042, 0.016, -0.086), glowing('#c6e04a')), p = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.026, 0.006).translate(s * 0.042, 0.016, -0.094), glowing('#0c0c0e')); eyes.add(e, p); } face.add(shut, eyes);
    const tail = new THREE.Group(); tail.position.set(0.1, 0.06, 0.2); tail.add(merged(b => { for (let i = 0; i < 6; i++) b.blob(0.05 + i * 0.03, -0.02, -i * 0.055, 0.032, 0.03, 0.05, O); }));
    cat.add(body, face, tail); cat.rotation.y = -0.6; add(cat, layout.cat.x, 0.02, layout.cat.z); solids.push(box(FAR + layout.cat.x, layout.cat.z, 0.36, 0.5, 0.28));
    // The bookcase that is not a bookcase
    const { shelf } = layout, secretShelf = add(merged(b => { b.colors = layout.colors; bookcase(b, shelf.w, 5, false); b.add(new THREE.BoxGeometry(0.06, 0.27, 0.2).rotateZ(-0.22).translate(0.12, 1.45, 0.06), '#d9b04a', 'solid'); }), shelf.x, 0, shelf.z), gate = box(FAR + shelf.x, shelf.z, shelf.w, 0.4, 2.45); solids.push(gate);
    // The glass on the bar
    const [gx, gy, gz] = layout.bar.glass, layers = [0, 1, 2].map(i => add(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.05, 0.05, 16), glowing('#fff')), gx, gy + 0.034 + i * 0.05, gz));
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.056, 0.19, 18, 1, true), glowing('#e8f4f6', { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })), gx, gy + 0.095, gz);
    for (const l of layers) l.visible = false;
    const trophy = add(merged(b => { b.box(0, 0, 0, 0.2, 0.05, 0.14, '#3a2015', deco); b.tube(0, 0.05, 0, 0.09, 0.16, '#ffd34d', { solid: false, axis: 'x', sides: 14 }); }), 3.3, 1.105, -3.45);   // for finding every recipe
    // The old picture in the room behind the bookcase
    const P = layout.picture, frame = add(merged(b => { b.box(0, -P.h / 2 - 0.04, 0, P.w + 0.08, P.h + 0.08, 0.03, '#3a2015', deco); }), P.x, P.y, P.z), print = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.h), glowing('#c9c2b6')); frame.rotation.y = Math.PI / 2; print.position.z = 0.018; frame.add(print);
    let printed = null; const develop = () => { const you = picture.pictureChanged() ? picture.you : null, now = JSON.stringify(you); if (now !== printed) { printed = now; print.material.map?.dispose(); print.material.map = picture1974(you); print.material.needsUpdate = true; } }; develop();
    // The pool table, and its lamp, which moves out of the way while you play
    const T = layout.table, pool = makePool({ group, table: T, player, input, memory, notify, $ });
    const shade = add(merged(b => { b.box(0, 2.0, 0, 1.7, 0.03, 0.34, '#2e6b4a', deco); for (const s of [-1, 1]) { b.box(0, 1.86, s * 0.17, 1.7, 0.16, 0.02, '#2e6b4a', deco); b.box(s * 0.85, 1.86, 0, 0.02, 0.16, 0.36, '#2e6b4a', deco); b.tube(s * 0.6, 2.03, 0, 0.008, 1.37, '#c79a3f', { solid: false, sides: 4 }); } b.box(0, 1.93, 0, 1.5, 0.05, 0.2, '#fff0c4', { solid: false, look: 'glow' }); }), T.x, 0, T.z);

    let time = 0, sink = 0, sinkTo = 0, happy = 0, crackle = 1, spinning = true, turn = 0;
    den = {
      group, solids, pool, trophy, develop, cat: { pet() { happy = 4; } },
      get open() { return sinkTo === 1; }, openShelf() { sinkTo = 1; }, spin(on) { spinning = on; },
      fill(list) { layers.forEach((l, i) => { l.visible = i < list.length; if (l.visible) l.material.color.set(list[i]); }); },
      update(dt) {
        time += dt;
        flames.forEach((f, i) => { f.scale.set(1 + Math.sin(time * 5 + i * 2) * 0.12, 1 + Math.sin(time * (6 + i) + i) * 0.2, 1); f.rotation.x = Math.sin(time * 3 + i * 1.7) * 0.14; });
        world.daylight.fire(0.93 + Math.sin(time * 5.1) * 0.04 + Math.sin(time * 8.3) * 0.03);
        const near = Math.hypot(player.x - FAR + 8.4, player.z); crackle -= dt; if (crackle < 0) { crackle = 0.15 + Math.random() * 0.8; if (near < 7) sound.crackle(1 - near / 7); }
        if (spinning) disc.rotation.y -= dt * 4.2;
        const h = clock.hour; hour.rotation.z = h / 12 * Math.PI * 2; minute.rotation.z = h % 1 * Math.PI * 2; swing.rotation.z = Math.sin(time * 3.1) * 0.13;
        for (const f of fish) { f.at += dt * f.pace; const L = tank.z1 - tank.z0 - 0.4, k = f.at % 2, back = k > 1; f.m.position.set(f.x + Math.sin(f.at * 9) * 0.008, f.y + Math.sin(f.at * 2.2) * 0.06, tank.z0 + 0.2 + (back ? 2 - k : k) * L); f.m.rotation.y = (back ? 0 : Math.PI) + Math.sin(f.at * 22) * 0.16; }
        happy = Math.max(0, happy - dt); eyes.visible = happy > 0.3; shut.visible = !eyes.visible; body.scale.set(1 + Math.sin(time * 1.6) * 0.02, 1 + Math.sin(time * 1.6) * 0.035, 1); face.rotation.x += ((happy ? 0.35 : -0.25) - face.rotation.x) * Math.min(1, dt * 4); face.position.y = 0.19 + face.rotation.x * 0.12; tail.rotation.y = Math.sin(time * (happy ? 5 : 0.7)) * (happy ? 0.35 : 0.12);
        if (sink !== sinkTo) { sink = Math.min(sinkTo, sink + dt / 2.2); secretShelf.position.y = -2.55 * ease(sink); secretShelf.position.x = shelf.x + Math.sin(time * 40) * 0.006 * (sink < 1); if (sink > 0.75) gate.y1 = gate.y0 = -9; }
        shade.visible = !pool.open; pool.update(dt);
      },
    };
    return den;
  }
  if (memory.moved) setTimeout(build, 3000);

  // ---- Going down and up ----
  let playing = 0, note = 0, welcomed = false;
  const at = o => ({ x: FAR + o.x, z: o.z });
  const step = (t, before) => { if (Math.floor(t / 0.36) !== Math.floor(before / 0.36)) sound.rung(); };
  function move(inside) {
    if (inside) den.develop(); bunker.inside = inside; player.solids = inside ? den.solids : world.colliders; Object.assign(limits, inside ? { minX: FAR + layout.limits.minX, maxX: FAR + layout.limits.maxX, minZ: layout.limits.minZ, maxZ: layout.limits.maxZ } : outside);
    den.group.visible = inside; document.body.classList.toggle('below', inside); sound.below(inside, inside && playing !== null ? records[playing] : null);
  }
  function climbDown() {
    build(); const from = { x: player.x, z: player.z }; let t = 0; player.yaw = Math.PI; 
    player.script = dt => {
      const was = t; t += dt; player.facing = 0; step(t, was);
      if (t < 1.7) { const k = ease(clamp(t / 0.4)); player.x = from.x + (secret.x - from.x) * k; player.z = from.z + (secret.z - from.z) * k; player.y = 0.1 * k - 1.75 * clamp((t - 0.45) / 1.25); fade(t > 0.8); return { climb: t * 5 }; }
      if (!bunker.inside) { move(true); Object.assign(player, { ...at(ladder), yaw: -Math.PI / 2, pitch: -0.1 }); }
      fade(false); const k = clamp((t - 1.8) / 2.4); player.facing = -Math.PI / 2; player.y = ladder.top * (1 - k);
      if (k < 1) return { climb: t * 5 };
      const u = clamp((t - 4.2) / 0.9); player.yaw = -Math.PI / 2 - ease(u) * Math.PI; player.x = FAR + ladder.x - 0.55 * ease(u); player.facing = player.yaw;
      if (u >= 1) { player.script = null; if (!welcomed) { welcomed = true; notify('You found a secret bunker! The store is closed and paused while you are down here.', 'bunker'); } }
      return {};
    };
  }
  function climbUp() {
    const from = { x: player.x, z: player.z }, to = at(ladder); let t = 0;
    player.script = dt => {
      const was = t; t += dt; step(t, was);
      if (t < 2.4) { const k = ease(clamp(t / 0.4)); player.x = from.x + (to.x - from.x) * k; player.z = from.z + (to.z - from.z) * k; player.facing = player.yaw = -Math.PI / 2; player.y = ladder.top * 0.8 * clamp((t - 0.4) / 2); fade(t > 1.6); return { climb: t * 5 }; }
      if (bunker.inside) { move(false); lidAt = lidTo = 1; Object.assign(player, { x: secret.x, z: secret.z, yaw: 0, pitch: -0.1 }); notify('The store is open again.', 'bunker'); }
      fade(false); player.facing = 0; const k = clamp((t - 2.5) / 0.9), u = ease(clamp((t - 3.4) / 0.5)); player.y = -1.7 + 1.8 * k - 0.1 * u; player.x = secret.x + 1.1 * u;
      if (u >= 1) { player.y = 0; player.script = null; }
      return k < 1 ? { climb: t * 5 } : {};
    };
  }
  function sit(s) {
    player.stand(); player.seat = s; Object.assign(player, { x: FAR + s.x, z: s.z, y: s.high ?? 0, facing: s.yaw }); player.settle(); sound.creak(0.4); say('Move or jump to get up.', 'seat');
  }
  const say = (text, k = 'den') => notify(text, k);

  const bunker = {
    get pooling() { return !!den?.pool.open; },
    inside: false, memory, scope: null, at: FAR, solid,
    get den() { return den; }, build, climbDown, climbUp,
    fill: list => den?.fill(list),
    wantsBar: () => {}, 
    // Too much to drink: you wake up by the fire
    passOut() {
      let t = 0; const s = layout.seats[0];
      player.script = dt => { t += dt; fade(t > 0.5 && t < 3); if (t > 2.4 && player.seat !== s) sit(s); if (t > 3.4) { player.script = null; say(pick(['You wake up by the fire. Somebody put a blanket on you. The cat looks innocent.', 'You wake up in the armchair. The goat saw everything.', 'You wake up. Your hat is on the suit of armor. No, wait, that is its own hat.'])); } return player.seat ? { sit: true } : {}; };
    },
    // What the red button does right here
    choice() {
      if (player.script) return { wait: true };
      if (!bunker.inside) {
        const d = Math.hypot(player.x - secret.x, player.z - secret.z);
        if (player.bike) return null;
        if (rolled >= 1 && d < 1.7) return lidAt < 0.95 ? { label: 'Open the hatch', act() { if (!lidTo) { lidTo = 1; sound.creak(1); setTimeout(build, 60); } } } : { label: 'Climb down', act: climbDown };
        if (!rolling && rolled < 1 && d < 2) return { label: 'Push the hay bale', act() { rolling = true; memory.moved = true; memory.way = player.z > secret.z ? -1 : 1; memory.save(); sound.roll(); setTimeout(build, 1500); } };
        const other = roads.things.find(t => t.kind === 'haybale' && Math.hypot(t.x - player.x, t.z - player.z) < 2);
        return other ? { label: 'Push the hay bale', act() { sound.land(); say(pick(stuck), 'hay'); } } : null;
      }
      if (bunker.scope) return { label: 'Step away', act: bunker.unscope };
      if (den.pool.open) return null;
      if (player.seat) return player.seat.stool ? { label: 'Mix a drink', act: () => bunker.wantsBar() } : { label: 'Get up', act: () => player.stand() };
      const x = player.x - FAR, z = player.z, { bar, record, table, shelf, board } = layout, list = [];
      // Of two things close by, the one you look at wins
      const spot = (px, pz, r, label, act) => { const d = Math.hypot(px - x, pz - z), seen = d ? -(Math.sin(player.yaw) * (px - x) + Math.cos(player.yaw) * (pz - z)) / d : 0; if (d < r) list.push([d / r - seen * 0.5, { label, act }]); };
      spot(ladder.x, ladder.z, 1.4, 'Climb up', climbUp);
      if (x > bar.area.x0 && x < bar.area.x1 && z > bar.area.z0 && z < bar.area.z1) list.push([0.6, { label: 'Mix a drink', act: () => bunker.wantsBar() }]);
      for (const s of layout.seats) spot(s.x, s.z, s.stool ? 1.05 : 1.5, s.stool ? 'Sit at the bar' : 'Sit down', () => sit(s));
      const next = playing === null ? 0 : playing + 1 < records.length ? playing + 1 : null;
      spot(record.x, record.z - 0.7, 1.05, next === null ? 'Stop the music' : 'Change the record', () => { playing = next; den.spin(next !== null); sound.below(true, next === null ? null : records[next]); say(next === null ? 'Just the fire now.' : `Now playing: ${records[next].name}.`, 'music'); });
      if (Math.abs(x - table.x) < table.w / 2 + 0.95 && Math.abs(z - table.z) < table.d / 2 + 0.95) list.push([0.7, { label: 'Play pool', act: () => den.pool.show() }]);
      spot(layout.cat.x, layout.cat.z, 1.05, 'Pet Bella', () => { den.cat.pet(); sound.purr(); say(pick(['Bella purrs.', 'Bella pretends not to care.', 'Bella allows this.', 'Bella is 80 percent fluff.']), 'cat'); });
      spot(layout.scope.x, layout.scope.z, 1.2, 'Use the periscope', () => { bunker.scope = { x: secret.scope[0], y: 0.86, z: secret.scope[1], going: { x: 0, z: 0 }, bike: null }; player.yaw = Math.PI; player.pitch = 0; document.body.classList.add('scoping'); sound.creak(0.5); });
      if (!den.open) spot(shelf.x, shelf.z + 0.7, 0.95, 'Pull the crooked book', () => { den.openShelf(); sound.rumble(); say('Something clicks. Of course there is a secret room in the secret bunker.', 'shelf'); });
      spot(board.x, board.z + 0.8, 1.3, 'Read the notes', () => { say(boardNotes[note++ % boardNotes.length], 'board'); sound.tap(); });
      if (den.open) spot(layout.picture.x + 0.7, layout.picture.z, 1.15, 'Look at the picture', () => picture.lookAtPicture());
      spot(-6.6, 5.4, 1.0, 'Greet the goat', () => { say(pick(goat), 'goat'); sound.tap(); });
      spot(-8.5, -5, 1.15, 'Salute the armor', () => { sound.clink(); say(pick(['Clank. The night shift salutes you back.', 'It has worked here since 1923 and never called in sick.', 'He is holding a broom. That is dedication.']), 'armor'); });
      spot(-2.6, 5, 0.95, 'Have some tea', () => { sound.gulp(); bunker.tea?.(); });
      return list.sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
    },
    unscope() { bunker.scope = null; document.body.classList.remove('scoping'); player.yaw = 2.4; },
    // Places the camera in the field while you look through the periscope
    peek(camera) { const s = bunker.scope; camera.position.set(s.x - Math.sin(player.yaw) * 0.2, s.y + 0.1, s.z - Math.cos(player.yaw) * 0.2); camera.rotation.set(Math.max(-0.35, Math.min(0.5, player.pitch)), player.yaw, 0, 'YXZ'); },
    update(dt) {
      if (rolling) { rolled = Math.min(1, rolled + dt / 1.7); place(); if (rolled >= 1) { rolling = false; say('A hatch? In a hay field?', 'hay'); } }
      if (lidTo && !player.script && !bunker.inside && Math.hypot(player.x - secret.x, player.z - secret.z) > 9) { lidTo = 0; }
      if (lidAt !== lidTo) { lidAt = lidTo > lidAt ? Math.min(1, lidAt + dt / 0.9) : Math.max(0, lidAt - dt / 0.9); } lid.rotation.x = -ease(lidAt) * 1.9;
      if (bunker.inside) { den.update(dt); den.trophy.visible = !!bunker.finished?.(); }
    },
  };
  return bunker;
}
