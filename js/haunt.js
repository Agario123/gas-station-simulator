// The night haunting: flickering walk-in lights, falling bottles, and something standing in the dark.
import * as THREE from './three.js';
import { dayMaterial } from './daylight.js';
import { makePerson } from './person.js';
import { makeItem, makeSmash } from './models.js';
import { sound } from './sound.js';

const pick = list => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.random() * (b - a);
const GLASS = ['#241318', '#3f6a3c', '#7a4a22', '#2446a0'];

// Two frosty hands on the inside of a cooler door
function handprints() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.shadowColor = '#ffffff'; g.shadowBlur = 9;
  for (const s of [-1, 1]) {
    g.save(); g.translate(128 + s * 62, 118); g.rotate(s * 0.14);
    g.beginPath(); g.ellipse(0, 18, 25, 29, 0, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { g.save(); g.translate(-21 + i * 14, -6); g.rotate(-0.2 + i * 0.13); g.beginPath(); g.ellipse(0, -30 - (i === 1 || i === 2 ? 9 : 0), 5.5, 29, 0, 0, 7); g.fill(); g.restore(); }
    g.save(); g.translate(-s * 24, 20); g.rotate(-s * 0.95); g.beginPath(); g.ellipse(0, -19, 6.5, 22, 0, 0, 7); g.fill(); g.restore(); g.restore();
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return map;
}

export function makeHaunt({ scene, world, layout, creature, items, max, clock, notify, totals, taken = () => false }) {
  const nights = new Map(), pocket = [], glass = [], falling = [], { ghosts, hands, bottles, cold } = layout.haunt;
  let story = null, time = 0, dwell = 0, dark = false, calm = 0, away = 0, ghost = null, prints = null, player = null, left = [], hum = 0, serving = null;
  const inCold = ({ x, z }) => cold.rects.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
  // Each night is decided once, so a warning earlier that night is always right
  const night = () => { if (!nights.has(clock.day)) nights.set(clock.day, { on: !taken(clock.day) && Math.random() < creature.chance, at: creature.hours[0] + Math.random() * (creature.hours[1] - creature.hours[0] - 0.3), done: false }); return nights.get(clock.day); };

  function makeGhost() {
    const person = makePerson(creature.look), g = person.group; g.visible = false; scene.add(g);
    // It is made of frost: it glows a little and you can see through it
    // Drawn twice: first only its shape, so you see the shelves through it but not its own insides
    let skin; g.traverse(o => { if (o.isSkinnedMesh) { skin = o; o.material = new THREE.MeshBasicMaterial({ map: o.material.map, vertexColors: true, color: '#a9cddd', transparent: true, opacity: 0.78, side: THREE.DoubleSide }); o.castShadow = false; o.renderOrder = 9; } });
    const shape = new THREE.SkinnedMesh(skin.geometry, new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 8 })); shape.bind(skin.skeleton, skin.bindMatrix); shape.frustumCulled = skin.frustumCulled; shape.renderOrder = 8; skin.parent.add(shape);
    ghost = { name: creature.name, c: { look: creature.look }, person, x: 0, y: 0.16, z: 0, words: '', until: 0, spot: -1, gone: true, clock: () => time, say(words, s = 4) { ghost.words = words; ghost.until = time + s; ghost.spoke = time; } };
    prints = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.33), new THREE.MeshBasicMaterial({ map: handprints(), transparent: true, opacity: 0.8, depthWrite: false }));
    prints.position.set(...hands); prints.renderOrder = 4; prints.visible = false; scene.add(prints);
  }
  // Somewhere in the walk-in, away from the player
  function moveGhost() {
    const far = ghosts.map((g, i) => i).filter(i => i !== ghost.spot && Math.hypot(ghosts[i][0] - player.x, ghosts[i][1] - player.z) > 3.2);
    ghost.spot = pick(far.length ? far : ghosts.map((g, i) => i)); [ghost.x, ghost.z] = ghosts[ghost.spot];
  }
  function drop() {
    // Best when it lands near enough to see, but never on the player
    const far = b => Math.hypot(b.to[0] - player.x, b.to[1] - player.z), fair = left.filter(b => far(b) > 1.6), b = fair.sort((p, q) => Math.abs(far(p) - 4) - Math.abs(far(q) - 4))[0];
    if (!b) return false;
    left.splice(left.indexOf(b), 1);
    const color = pick(GLASS), { mesh } = makeItem({ shape: 'bottle', color }); mesh.position.set(...b.from); scene.add(mesh);
    falling.push({ b, mesh, color, t: 0 }); if (far(b) < 7) sound.wobble(); return true;
  }
  function smash({ b, mesh, color }) {
    scene.remove(mesh); mesh.geometry.dispose();
    const mess = makeSmash(color); mess.position.set(b.to[0], b.floor ?? 0.146, b.to[1]); mess.rotation.y = Math.random() * 6; scene.add(mess);
    glass.push({ x: b.to[0], z: b.to[1], mesh: mess, name: b.name, warned: false });
    const d = Math.hypot(b.to[0] - player.x, b.to[1] - player.z); sound.smash(Math.max(0.25, 1 - d / 22));
    totals.damage += creature.price; notify(`A bottle fell and broke ${b.name}.`, 'smash'); haunt.changed();
  }
  function* wait(s) { while (s > 0) { const dt = yield; if (calm <= 0 && !serving) s -= dt; } }
  function* tale() {
    notify(creature.start, 'haunt'); sound.haunt(); prints.visible = true; moveGhost();
    for (let i = 0; i < creature.bottles; i++) { yield* wait(creature.seconds * between(0.85, 1.15)); drop(); }
    yield* wait(12); notify(creature.quiet, 'haunt');
  }
  function* goodbye(words) {
    ghost.leaving = true; prints.visible = false; ghost.say(words, 4);
    let t = 0; while (t < 4.2) t += yield;
    totals.tips += creature.reward; notify(creature.left, 'haunt'); sound.fixed(); haunt.changed();
  }
  function end() { story = null; calm = 0; ghost.leaving = false; ghost.until = 0; ghost.person.group.visible = false; prints.visible = false; world.daylight.cold(1); sound.musicSpeed(1); }

  const haunt = {
    save: () => [...nights].filter(([day]) => day >= clock.day), load(list) { for (const [day, plan] of list) nights.set(day, plan); },
    pocket, glass, changed() {}, asleep: false, get on() { return !!story; }, get ghost() { return ghost; },
    prepare() { if (!ghost) makeGhost(); },
    // Is something coming tonight? Sergey knows
    omen: () => clock.hour < creature.hours[1] && night().on && !night().done,
    begin() { if (story) return false; haunt.prepare(); left = [...bottles]; calm = away = 0; story = tale(); return true; },
    // ---- Danny's pockets ----
    // Never the same thing twice. With full pockets he takes back the oldest one
    give() {
      const key = pick(Object.keys(items).filter(k => !pocket.includes(k))), back = pocket.length >= max ? pocket.shift() : null;
      pocket.push(key); haunt.changed(); return { ...items[key], back: back && items[back].name };
    },
    use(key) {
      const item = items[key], { says } = creature;
      if (!story) return notify(`${item.name}. ${item.about}`, 'item');
      if (ghost.leaving) return;
      if (!inCold(player)) return notify(`Take the ${item.name.toLowerCase()} into the walk-in cooler and use it there.`, 'item');
      // Whatever it is, it comes out to look
      moveClose(); sound.item(key);
      if (creature.cures.includes(key)) { pocket.splice(pocket.indexOf(key), 1); story = goodbye(says[key]); story.next(); haunt.changed(); }
      else if (creature.calms.includes(key)) { pocket.splice(pocket.indexOf(key), 1); calm = creature.calm; ghost.say(says[key], 5); notify('It calmed down for a little while.', 'haunt'); haunt.changed(); }
      else { ghost.say(pick(says.nothing), 4); notify(`The ${item.name.toLowerCase()} did nothing. You keep it.`, 'item'); }
      away = 0;
    },
    // ---- Broken glass ----
    near: ({ x, z }) => glass.find(g => Math.hypot(g.x - x, g.z - z) < 1.7),
    sweep(g) { glass.splice(glass.indexOf(g), 1); scene.remove(g.mesh); g.mesh.geometry.dispose(); sound.sweep(); notify(glass.length ? `Swept up. ${glass.length} more to go.` : 'All swept up.', 'smash'); },
    update(dt, who, visitors, busy) {
      time += dt; player = who; serving = busy;
      const plan = clock.hour >= creature.hours[0] && clock.hour < creature.hours[1] ? night() : null;
      if (plan && !plan.done && clock.hour >= plan.at) { plan.done = true; if (plan.on && !taken(clock.day) && !haunt.asleep) haunt.begin(); }
      for (const f of [...falling]) {   // rock on the shelf, then tip over and drop
        f.t += dt; const { from, to } = f.b, drop = f.t - 0.9;
        if (drop < 0) { f.mesh.rotation.z = Math.sin(f.t * 26) * 0.12 * f.t; continue; }
        const y = from[1] - 4.9 * drop * drop, k = Math.min(1, drop / Math.sqrt((from[1] - 0.15) / 4.9));
        f.mesh.position.set(from[0] + (to[0] - from[0]) * k, Math.max(0.15, y), from[2] + (to[1] - from[2]) * k); f.mesh.rotation.x = drop * 5;
        if (y <= 0.15) { falling.splice(falling.indexOf(f), 1); smash(f); }
      }
      for (const g of glass) {
        if (g.warned) continue;
        const v = visitors.find(v => !v.gone && !v.ready && v.until < (v.clock?.() ?? 0) && Math.hypot(v.x - g.x, v.z - g.z) < 1.5);
        if (v) { g.warned = true; v.say('Uh, there is glass on the floor.', 4); }
      }
      if (!story) return;
      if (story.next(dt).done) return end();
      calm = Math.max(0, calm - dt);
      sound.musicSpeed(calm > 0 || ghost.leaving ? 1 : creature.music);
      // Never more than about two flashes a second, so it is not hard on the eyes
      if ((dwell -= dt) <= 0) { dark = !dark; dwell = dark ? between(0.2, 0.7) : between(0.35, 2); if (dark && inCold(player)) sound.buzz(); }
      const off = ghost.leaving ? true : calm > 0 ? false : dark; world.daylight.cold(off ? 0.16 : 1);
      if ((hum -= dt) <= 0) { hum = 5; if (Math.hypot(player.x + 8, player.z + 7) < 11) sound.hum(); }
      // Only there while the lights are out, and gone once you get close
      const d = Math.hypot(ghost.x - player.x, ghost.z - player.z), speaking = ghost.until > time;
      if (away > 0) { away -= dt; if (away <= 0) moveGhost(); }
      else if (d < 2.3 && !ghost.leaving && !speaking) { away = 3; if (ghost.seen && dark) sound.gasp(); ghost.seen = false; }
      const show = away <= 0 && (ghost.leaving || speaking || (off && calm <= 0)), { group } = ghost.person;
      group.visible = show; ghost.gone = !show;
      if (show) {
        if (!ghost.seen && inCold(player) && d < 7) { ghost.seen = true; if (!speaking && Math.random() < 0.5) ghost.say(pick(creature.says.seen), 2.5); }
        group.position.set(ghost.x, ghost.y, ghost.z); group.rotation.y = Math.atan2(ghost.x - player.x, ghost.z - player.z);
        ghost.person.animate(dt, 0, { see: { x: player.x, y: player.y + 1.6, z: player.z }, talk: time - (ghost.spoke ?? -9) < 2 });
      }
    },
  };
  function moveClose() {
    // The nearest spot that is not right on top of the player
    const order = ghosts.map((g, i) => [Math.abs(Math.hypot(g[0] - player.x, g[1] - player.z) - 2.6), i]).sort((a, b) => a[0] - b[0]);
    ghost.spot = order[0][1]; [ghost.x, ghost.z] = ghosts[ghost.spot];
  }
  return haunt;
}
