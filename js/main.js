// Starts the game and runs it frame by frame.
import * as THREE from './three.js';
import { locations } from '../data/locations.js';
import { characters, friends } from '../data/characters.js';
import { makePhotos } from './photo.js';
import { makeBunker } from './bunker.js';
import { makeMixer, makeBuzz } from './drinks.js';
import { makeRoads } from './roads.js';
import { makeBike } from './bike.js';
import { makeTricks } from './tricks.js';
import { words as trickWords, trickList } from '../data/tricks.js';
import { makeCoin } from './coin.js';
import { makeMenu } from './menu.js';
import { makeSaves } from './saves.js';
import { makeTrevor } from './trevor.js';
import { makeRooster } from './rooster.js';
import { makeArtex } from './artex.js';
import { makeTheresa } from './theresa.js';
import { breakdowns } from '../data/breakdowns.js';
import { buildWorld } from './world.js';
import { makeSelf, makeMaker } from './maker.js';
import { makeInput } from './input.js';
import { makePlayer } from './player.js';
import { makeShift } from './shift.js';
import { makeRegister } from './register.js';
import { makeScreen } from './screen.js';
import { sound } from './sound.js';
import { makeClock } from './clock.js';
import { makePropane } from './propane.js';
import { makeMender } from './mender.js';
import { makeClosed } from './closed.js';
import { makeHealth } from './health.js';
import { makeRoller } from './hotdog.js';
import { makeItem } from './models.js';
import { customers } from '../data/customers.js';
import { products } from '../data/products.js';
import { pocketItems } from '../data/pocket-items.js';

const $ = id => document.getElementById(id);

async function start(hot) {
  const saves = makeSaves(hot), saved = saves.data;
  // Signs are painted with this font, so give it a moment to arrive
  await Promise.race([document.fonts.load('800 40px Overpass').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);

  const renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, 1, 0.08, 260);

  const { layout, roads, bunker: hideout } = locations.station, limits = { ...roads.limits };
  const world = buildWorld(scene, layout, roads, hideout.secret);
  // Buildings never move, so their shadows are drawn once
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const slade = makeSelf(saved?.me);   // you. Slade, unless you changed that
  scene.add(slade.group); const asFound = saved?.me ? null : slade.choices;
  const input = makeInput($('game'), $('stick'), $('knob'), $('jump'), $('sprint'), $('trick'));
  const player = makePlayer(slade, world, limits, layout.start);
  if (saved?.at) {
    Object.assign(player, saved.at);
    // The building may have changed since then, so never wake up inside a wall
    if (player.blocked(player.x, player.z)) Object.assign(player, { x: layout.start.x, z: layout.start.z });
  }

  // ---- The shift: customers, register, and what the action button does ----
  const screen = makeScreen({ $, camera });
  const clock = makeClock(saved?.clock);
  const shift = makeShift({ scene, world, layout, customers, friends, products, breakdowns, clock, notify: screen.notify });
  Object.assign(shift.totals, saved?.totals); if (saved?.shift) shift.load(saved.shift);
  if (shift.totals.served > 2) shift.skipLessons();
  shift.changed = () => screen.till(shift.totals, shift.trouble.text(), shift.closed);
  const { haunt, stalker } = shift;
  let artex = null;   // the horse, made further down
  // ---- Your health, and the hot dog in your pocket ----
  let chewing = 0;
  const health = makeHealth({ $, notify: screen.notify, saved: saved?.health, ate: d => { if (!d?.name) slade.hold(makeItem(products.hotdog).mesh); chewing = 1.6; } });
  health.changed = () => haunt.changed();
  haunt.pocket.push(...(saved?.pocket ?? []).filter(k => pocketItems[k])); haunt.changed = () => { shift.changed(); screen.pocket([...(health.dog ? ['hotdog'] : []), ...(artex?.state.bag ? ['pretzels'] : []), ...haunt.pocket], { ...pocketItems, pretzels: { name: `Pretzels x${artex?.state.bag}` }, hotdog: { name: `${health.dog?.name ?? 'Hot dog'} +${Math.max(0, health.dog?.heal ?? 0)}` } }, k => { if (menu.open || stalker.held || fainting) return; if (k === 'hotdog') health.eat(); else if (k === 'pretzels') artex.feed(); else (stalker.on ? stalker : haunt).use(k); }); };
  shift.trouble.changed = () => shift.changed(); shift.changed();
  const photos = makePhotos(renderer);
  shift.onPerson = (c, person) => photos.take(c.look, person);
  const coin = shift.coin = makeCoin(scene, layout.register.coin);
  const register = makeRegister({ photo: photos.get, coin, shift, panel: $('panel'), tags: $('tags'), notify: screen.notify, close: () => step(false) });
  const desk = layout.register, inArea = ({ x, z }) => x > desk.area.x0 && x < desk.area.x1 && z > desk.area.z0 && z < desk.area.z1;
  const step = on => { if (on) register.show(); else register.hide(); document.body.classList.toggle('working', on); };
  const eye = new THREE.PerspectiveCamera(), here = new THREE.Vector3(); let lean = 0;   // lean: 0 walking, 1 at the register
  eye.position.set(...desk.eye); eye.lookAt(...desk.look);

  const closed = makeClosed({ scene, place: layout.closed, shift, notify: screen.notify, saved: saved?.closed }); shift.changed();

  // ---- The propane cage ----
  const atCage = on => { document.body.classList.toggle('working', on); };
  const filler = shift.shop = makePropane({ scene, place: layout.propane, panel: $('filler'), shift, notify: screen.notify, marker: $('job'), close: () => atCage(false) });
  const cageEye = new THREE.PerspectiveCamera(); cageEye.position.set(...layout.propane.eye); cageEye.lookAt(...layout.propane.look);

  // ---- The hot dog roller ----
  const grill = makeRoller({ scene, place: layout.roller, panel: $('grill'), health, notify: screen.notify, close: () => atCage(false) });
  const grillEye = new THREE.PerspectiveCamera(); grillEye.position.set(...layout.roller.eye); grillEye.lookAt(...layout.roller.look);
  const mender = makeMender({ scene, panel: $('mender'), notify: screen.notify, health, onOpen: () => atCage(true), onClose: () => atCage(false) });
  const atWork = () => register.open || mixer.open || filler.open || grill.open || mender.open;

  // ---- The electric bike ----
  const bike = makeBike(scene, layout.bike, saved?.bike);
  const tricks = player.tricks = makeTricks({ bike, chip: $('stunt'), notify: screen.notify, health, reward: (cents, words) => { shift.totals.tips += cents; shift.changed(); sound.cash(); screen.notify(words, 'trick'); } });
  let told = false;
  const riding = on => {
    document.body.classList.toggle('riding', on); $('jump').textContent = on ? 'Hop' : 'Jump'; $('sprint').textContent = on ? 'Boost' : 'Sprint';
    if (on && !told) { told = true; screen.notify('Tap Hop for a bunny hop. Hold it, then let go, for a bigger one.', 'bike'); screen.notify(trickWords.first, 'trick'); }
  };
  const getOff = () => { player.dismount(); riding(false); };
  const passing = makeRoads(scene, world, roads); shift.near = roads.nearStore;
  let toldAway = false, atEdge = false;
  function watchRoads(dt) {
    passing.update(dt, player, world.daylight.night > 0.3);
    if (shift.away && !toldAway) { toldAway = true; screen.notify('Enjoy the ride! No new customers will come until you are back near the store.', 'away'); }
    const l = roads.limits, edge = player.bike ? player.edge : player.x < l.minX + 1 || player.x > l.maxX - 1 || player.z < l.minZ + 1 || player.z > l.maxZ - 1;
    if (edge && !atEdge) screen.notify('This is as far as the map goes for now.', 'edge');
    atEdge = edge;
  }
  const { traffic } = shift; traffic.extra = () => [...(bike.ridden ? [] : [bike.box]), ...(artex?.boxes() ?? [])];
  function watchBike() {
    if (!bike.ridden) {
      if ([...traffic.cars, ...passing.cars].some(c => c.moving && bike.x > c.solid.x0 - 0.8 && bike.x < c.solid.x1 + 0.8 && bike.z > c.solid.z0 - 0.8 && bike.z < c.solid.z1 + 0.8)) { bike.goHome(); screen.notify('Your bike was in the way, so it went back to the ice machines.', 'bike'); }
    } else if (Math.abs(bike.speed) > 5) for (const v of shift.visitors) if (!v.gone && !v.ready && Math.hypot(v.x - bike.x, v.z - bike.z) < 1.3 && !(v.dodged > shift.time - 8)) { v.dodged = shift.time; v.say(['Whoa! Watch it!', 'Hey! Slow down!', 'Nice bike!'][Math.floor(Math.random() * 3)], 3); }
  }

  // ---- What hurts ----
  player.fell = v => health.bump('fall', v); player.crashed = v => health.bump('crash', v); passing.hit = v => { health.bump('car', v); player.bump(3); };
  const wakeUp = () => { Object.assign(player, { x: 9.2, y: 0.14, z: -4.6, yaw: -Math.PI / 2, pitch: 0.05, facing: -Math.PI / 2 }); if (!bike.ridden) bike.goHome(); health.set(health.rules.waking); };
  // Out cold: black, and an hour later you are back in the store
  let fainting = 0;
  health.passOut = () => { if (stalker.held || fainting) return; fainting = 2.6; if (register.open) step(false); filler.leave(); grill.leave(); mender.leave(); stalker.unhide(); $('fade').classList.add('on'); };
  function watchHealth(dt) {
    if (chewing > 0 && (chewing -= dt) <= 0) slade.hold(null);
    if (fainting > 0) { const was = fainting; fainting = Math.max(0, fainting - dt); if (was > 1 && fainting <= 1) { if (player.bike) getOff(); clock.skipHour(); wakeUp(); } if (!fainting) { $('fade').classList.remove('on'); screen.notify(health.rules.words.out, 'hurt'); } }
    if (!player.bike && player.y < 0.5 && !stalker.held && !fainting && haunt.glass.some(g => Math.hypot(g.x - player.x, g.z - player.z) < 0.42)) health.hurt(health.rules.glass, health.rules.words.glass);
    health.update(dt);
  }

  // ---- The antlered thing ----
  stalker.hurt = by => health.hurt(by, health.now > by ? health.rules.words.hit : '', { alone: true });
  stalker.onHit = () => { if (register.open) step(false); filler.leave(); grill.leave(); mender.leave(); };
  stalker.camera = camera; stalker.changed = () => haunt.changed();
  stalker.fade = on => $('fade').classList.toggle('on', on); stalker.dread = k => { $('dread').style.opacity = (k * 0.85).toFixed(2); };
  stalker.onCatch = () => { document.body.classList.add('caught'); step(false); filler.leave(); grill.leave(); mender.leave(); if (player.bike) getOff(); };
  stalker.wake = up => { if (up) return document.body.classList.remove('caught'); wakeUp(); };

  // ---- Trevor's errands, his car, and finding him out on the roads ----
  const trevor = makeTrevor({ scene, world, shift, clock, notify: screen.notify, me: characters.trevor, slade, bike, player, chip: $('errand'), saved: saved?.trevor });

  // Rooster, who yells in the parking lot some days
  const rooster = makeRooster({ scene, shift, clock, health, saved: saved?.rooster });

  // Artex, the miniature horse at the barn
  artex = makeArtex({ scene, world, shift, clock, health, roads: passing, player, notify: screen.notify, saved: saved?.artex }); artex.changed = () => haunt.changed();
  const theresa = makeTheresa({ mender, me: characters.theresa, scene, world, shift, clock, health, artex, player, slade, notify: screen.notify, chip: $('chore') });

  // What can be done from where the player stands
  const choice = () => {
    if (atWork() || bunker.pooling || stalker.held || fainting) return null;
    const odd = bunker.choice(); if (odd || bunker.inside) return odd?.wait ? null : odd;
    if (player.bike) return player.air || tricks.busy ? null : { label: 'Get off', act: getOff };
    if (stalker.hiding) return { label: 'Come out', act: () => { stalker.unhide(); sound.tap(); } };
    const nook = stalker.hideNear(player); if (nook) return { label: nook.label, act: () => stalker.hide(nook) };
    if (stalker.near(player)) return { label: stalker.label(), act: stalker.flip };
    if (inArea(player)) return { label: shift.front() ? `${shift.front().asking ? 'Talk to' : 'Ring up'} ${shift.front().name}` : 'Use register', act: () => step(true) };
    if (filler.near(player)) return { label: `Fill ${filler.job.v.name}'s ${filler.job.tanks.length > 1 ? 'tanks' : 'tank'}`, act: () => { atCage(true); filler.show(); sound.tap(); } };
    const first = theresa.choice() ?? artex.choice() ?? trevor.choice(true) ?? rooster.choice(); if (first) return first;
    if (grill.near(player)) return { label: 'Make a hot dog', act: () => { atCage(true); grill.show(); sound.tap(); } };
    let best = null, near = 1.9;
    for (const v of shift.visitors) {
      const d = Math.hypot(v.x - player.x, v.z - player.z);
      if (!v.gone && d < near) { near = d; best = v; }
    }
    if (shift.canFix(best)) return { label: `Quick Fix, ${best.name}?`, act: () => shift.askFix(best) };
    if (shift.canOdds(best)) return { label: `Odds and Ends, ${best.name}?`, act: () => shift.askOdds(best) };
    const mess = haunt.near(player); if (mess) return { label: 'Sweep up', act: () => haunt.sweep(mess) };
    if (Math.hypot(player.x - layout.mirror[0], player.z - layout.mirror[1]) < 1.15) return { label: 'Look in the mirror', act: () => { sound.tap(); maker.show(); } };
    const broken = shift.trouble.near(player);
    if (broken && !broken.busy) return broken.due ? { label: 'Repairman is coming', act() {} } : { label: `Call repairman, $${breakdowns.repairman.cost / 100}`, act: () => shift.trouble.call(broken) };
    if (Math.hypot(bike.x - player.x, bike.z - player.z) < 1.7 && Math.abs(bike.y - player.y) < 1) return { label: 'Ride the bike', act: () => { if (buzz.tipsy > 1.6) return screen.notify('You are too wobbly to ride. Walk it off, or have some tea.', 'bike'); player.mount(bike); riding(true); sound.motorOn(); } };
    return (!best || best.c === characters.trevor) && trevor.choice(false) || best && { label: `Talk to ${best.name}`, act: () => { best.chat = (best.chat ?? -1) + 1; best.say(best.chat % 2 ? best.c.about : shift.greetings(best)[(best.chat / 2) % shift.greetings(best).length], 5); sound.tap(); } };
  };
  // ---- The secret bunker, its bar, and what the drinks do ----
  const bunker = makeBunker({ scene, world, roads, layout: hideout, player, limits, notify: screen.notify, fade: on => $('fade').classList.toggle('on', on), clock, saved: saved?.bunker, input, $, picture: trevor });
  world.daylight.bunker(hideout.lamps, bunker.at);
  const buzz = makeBuzz({ scene, player, person: slade, world, shift, chips: $('buzz'), canvas: $('game'), notify: screen.notify, passOut: bunker.passOut });
  const atBar = on => { if (on) { mixer.show(); } else mixer.hide(); document.body.classList.toggle('working', on); };
  const mixer = makeMixer({ panel: $('mixer'), glass: bunker, memory: bunker.memory, serve: buzz.drink, close: () => atBar(false) });
  bunker.wantsBar = () => atBar(true); bunker.finished = mixer.all;
  bunker.tea = () => { buzz.sober(1.5); screen.notify('Hot tea and a biscuit. You feel a little more sensible.', 'tea'); };
  const barEye = new THREE.PerspectiveCamera(); barEye.position.set(hideout.bar.eye[0] + bunker.at, hideout.bar.eye[1], hideout.bar.eye[2]); barEye.lookAt(hideout.bar.look[0] + bunker.at, hideout.bar.look[1], hideout.bar.look[2]);

  // ---- Saving. The game saves itself now and then, but never in the middle of a haunting: that would let you skip it ----
  const state = () => ({
    slot: saves.slot, when: Date.now(), playing: document.body.classList.contains('playing'), shift: shift.save(), trevor: trevor.save(), rooster: rooster.save(), artex: artex.save(), me: slade.choices, health: health.save(), closed: shift.closed,
    bunker: bunker.memory.keep(), totals: shift.totals, clock: clock.save(), pocket: haunt.pocket, bike: { x: bike.x, y: bike.y - bike.lift, z: bike.z, yaw: bike.yaw, best: bike.best, landed: bike.landed, prized: bike.prized },
    at: { ...(bunker.inside || player.script ? { x: hideout.secret.x + 1.2, z: hideout.secret.z } : { x: player.x, z: player.z }), yaw: player.yaw, pitch: player.pitch, facing: player.facing, view: player.view },
  });
  let unsaved = 0;
  const save = () => {
    if (!document.body.classList.contains('playing')) return false;
    unsaved = 0;
    if (haunt.on || stalker.on) { saves.patch({ bunker: bunker.memory.keep(), me: slade.choices }); return false; }   // the rest stays as it was before the haunting
    return saves.write(state());
  };
  bunker.memory.save = save;
  addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  // ---- Your character: the first time you play, in the bathroom mirror, or from the menu ----
  const maker = makeMaker({ $, renderer, self: slade, done: me => { if (document.body.classList.contains('playing')) save(); else saves.patch({ me }); } });

  const menu = makeMenu({ $, stunts: () => trickList(tricks.landed(), bike.best), closed, saves, save, trevor, maker, clock, below: () => bunker.inside, shift, sound, fetchBike: () => { if (bunker.inside) return screen.notify('The bike will wait up there.', 'bike'); if (bike.ridden) getOff(); bike.goHome(); screen.notify('Your bike is back beside the ice machines.', 'bike'); } });
  haunt.changed();
  $('ouch').addEventListener('click', () => { menu.toggle(false); health.hurt(40, 'Just testing.', { alone: true, least: 1 }); });
  $('gobarn').addEventListener('click', () => { menu.toggle(false); if (bunker.inside || player.bike) return screen.notify('Climb out or get off the bike first.', 'chore'); Object.assign(player, { x: -150, z: -207, y: 0, yaw: 0 }); });
  $('breaks').addEventListener('click', () => { menu.toggle(false); screen.notify(theresa.breaks(), 'chore'); });
  $('mission').addEventListener('click', () => { menu.toggle(false); screen.notify(theresa.skip(), 'chore'); });
  $('theresa').addEventListener('click', () => { menu.toggle(false); if (bunker.inside || shift.closed) return screen.notify('The station has to be open, and you have to be near it.', 'artex'); shift.skipLessons(); shift.expected = characters.theresa; screen.notify('Grandma Theresa will come by soon.', 'artex'); });
  $('horse').addEventListener('click', () => { menu.toggle(false); if (bunker.inside || stalker.on || haunt.on) return; artex.send(false); screen.notify('Artex is in the store.', 'artex'); });
  const act = () => { if (document.body.classList.contains('playing') && !menu.open) choice()?.act(); };
  $('act').addEventListener('click', act);
  addEventListener('keydown', e => { if (e.repeat) return; if (maker.open) { if (e.code === 'Escape') maker.escape(); return; } if (e.code === 'KeyE') act(); if (e.code === 'Escape' && bunker.pooling && !menu.open) bunker.den.pool.close(); else if (e.code === 'Escape' && mixer.open && !menu.open) atBar(false); else if (e.code === 'Escape' && filler.open && !menu.open) filler.leave(); else if (e.code === 'Escape' && mender.open && !menu.open) mender.leave(); else if (e.code === 'Escape' && grill.open && !menu.open) grill.leave(); else if (e.code === 'Escape' && register.open && !menu.open) step(false); else if ((e.code === 'Escape' || e.code === 'KeyP') && (menu.open || document.body.classList.contains('playing'))) menu.toggle(); });
  $('clock').addEventListener('click', () => { clock.switchLength(); screen.notify(`A full day now takes ${clock.length} minutes.`, 'clock'); sound.tap(); });
  $('game').addEventListener('pointerdown', e => register.tapAt(e.clientX, e.clientY, screen.place));

  // Sharpness drops by itself if the tablet can't keep up
  const SHARP = Math.min(devicePixelRatio || 1, 1.75);
  let sharp = SHARP, tries = 0, before = 0, held = 999;   // held: a speed that did not get better with less sharpness, like the 30 of battery saving
  let fov = 62;
  const resize = () => {
    renderer.setPixelRatio(sharp);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    fov = camera.aspect < 1 ? 78 : 62; camera.fov = fov;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  const showView = () => { $('view').textContent = player.view === 'first' ? 'Third person' : 'First person'; };
  const flip = () => { player.switchView(); showView(); };
  $('view').addEventListener('click', flip);
  addEventListener('keydown', e => { if (e.code === 'KeyV' && !e.repeat && !maker.open && !register.open && !filler.open && !grill.open && !mender.open && !menu.open && !bunker.pooling && document.body.classList.contains('playing')) flip(); });
  showView();

  const full = () => document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {});
  if (document.fullscreenEnabled) {
    $('full').hidden = false;
    $('full').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : full());
  }
  const play = () => { document.body.classList.add('playing'); $('play').blur(); };
  $('play').disabled = $('files').disabled = false; $('play').textContent = saved?.clock ? 'Continue' : 'Start shift';
  $('slot').textContent = `Save ${saves.slot}: ${menu.about(saved)}`;
  const begin = () => { play(); saves.start(); save(); };
  $('play').addEventListener('click', () => { if (saved?.clock || slade.choices !== asFound) begin(); else maker.show({ start: true, after: begin }); });
  if (saved?.playing) play();
  const peeking = { sprint: false, held: false, away: true, takeJump: () => (input.takeJump(), false), direction: () => ({ x: 0, y: 0 }), takeLook: () => input.takeLook() };
  const still = { sprint: false, held: false, away: true, takeJump: () => (input.takeJump(), false), direction: () => ({ x: 0, y: 0 }), takeLook: () => (input.takeLook(), { x: 0, y: 0 }) };

  // 60 frames a second saves battery and heat. Tap the number at the top left to switch it off or on
  const store = { get: () => { try { return localStorage.getItem('cap60'); } catch { return null; } }, set: v => { try { localStorage.setItem('cap60', v); } catch {} } };
  let capped = store.get() !== 'off', shown = '--';
  const showFps = () => { $('fps').textContent = `${shown} fps${capped ? ' (max 60)' : ''}`; };
  $('fps').addEventListener('click', () => { capped = !capped; store.set(capped ? 'on' : 'off'); showFps(); });
  showFps();

  let post = [eye, $('panel')], covered = [0, 0], shownTime = '', wasBelow = false;
  let last = performance.now(), frames = 0, since = last, due = 0;
  renderer.setAnimationLoop(now => {
    if (capped) {
      if (now < due - 2) return;
      due = Math.max(due + 1000 / 60, now);
    }
    const gap = now - last; last = now;
    const dt = Math.min(0.05, gap / 1000);
    if (maker.open) { maker.frame(dt); frames = 0; since = now; return; }
    const playing = document.body.classList.contains('playing') && !menu.open;
    if (playing) { input.rest(dt); if ((unsaved += dt) > 20) save(); }
    if (!menu.open) { bunker.update(dt); if (playing) { buzz.update(dt); watchHealth(dt); } }
    player.update(menu.open ? 0 : dt, (bunker.scope || stalker.hiding) && playing ? peeking : playing && !atWork() && !bunker.pooling && !stalker.held && !fainting ? input : still, camera);
    if (bunker.scope) { bunker.peek(camera); if (playing) stalker.scope(dt, bunker.scope, hideout.secret); }
    if (stalker.hiding) { const { at, eye } = stalker.hiding; camera.position.set(at[0], 0.14 + eye, at[1]); camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); slade.group.visible = false; }
    world.daylight.beam(player.bike);
    const wide = fov + (player.rush > 0.02 ? player.rush * 7 : 0); if (Math.abs(wide - camera.fov) > 0.05) { camera.fov = wide; camera.updateProjectionMatrix(); }
    // Glide between the walking camera and the spot behind the register
    lean = Math.max(0, Math.min(1, lean + (atWork() ? dt : -dt) * 3)); if (register.open) post = [eye, $('panel')]; if (mixer.open) post = [barEye, $('mixer')]; if (filler.open) post = [cageEye, $('filler')]; if (grill.open) post = [grillEye, $('grill')]; if (mender.open) post = [mender.eye, $('mender')];
    if (lean > 0) {
      const t = lean * lean * (3 - 2 * lean);
      camera.position.lerp(post[0].position, t); camera.quaternion.slerp(post[0].quaternion, t);
      const busy = atWork();
      if (busy) slade.group.visible = false;
      const box = post[1].getBoundingClientRect(), tall = innerHeight > innerWidth;
      if (busy) covered = tall ? [0, box.height] : [box.width, 0];
      camera.setViewOffset(innerWidth, innerHeight, covered[0] / 2 * t, covered[1] / 2 * t, innerWidth, innerHeight);
    } else if (camera.view?.enabled) camera.clearViewOffset();
    if (bunker.inside && bunker.den.pool.camera(camera, menu.open ? 0 : dt, bunker.at) && bunker.pooling) slade.group.visible = false;
    shift.eyes = register.open || filler.open || grill.open || mender.open || player.view === 'first' ? camera.position : null;
    // The store stands still while you are in the bunker. Through the periscope you still see cars go by
    if (playing && !bunker.inside) { shift.update(dt, player); filler.update(dt, player); grill.update(dt, player); coin.update(dt); watchRoads(dt); trevor.update(dt); rooster.update(dt, player); artex.update(dt); theresa.update(dt); mender.update(dt, player); watchBike(); } else if (playing && bunker.scope) passing.update(dt, { ...bunker.scope }, world.daylight.night > 0.3);
    if (!playing || !bike.ridden) sound.motor(null);
    // Indoors and away from the windows, shadows can wait
    if (world.daylight.set(clock.hour, player.z < -5 || world.shut || bunker.inside)) renderer.shadowMap.needsUpdate = true;
    const time = clock.text(); if (time !== shownTime) { shownTime = time; $('clock').textContent = time; }
    if (bunker.inside !== wasBelow) { wasBelow = bunker.inside; if (wasBelow) stalker.dread(0); else stalker.surface(); if (wasBelow) $('till').textContent = 'Store closed · Paused'; else shift.changed(); }
    world.update(dt, player, camera);
    camera.updateMatrixWorld();
    register.update(p => screen.place(p));
    screen.button((playing ? choice() : null)?.label);
    screen.bubbles(bunker.inside ? [] : [...shift.visitors, trevor.guest, rooster.guest, artex.rider, theresa.guest, ...(haunt.ghost ? [haunt.ghost] : [])], player, register.sale?.v, here);
    renderer.render(scene, camera);
    if (gap > 500) { frames = 0; since = now; return; }
    frames++;
    if (now - since > 2000) {
      const fps = frames * 1000 / (now - since);
      shown = Math.round(fps); showFps();
      if (fps < 50) world.thin();
      if (tries && fps > before * 1.1) tries = 0;
      if (tries >= 2) { held = fps; tries = 0; sharp = SHARP; resize(); }   // blurry and still not faster: then rather sharp
      else if (fps < Math.min(45, held * 0.85) && sharp > 0.8) { if (!tries) before = fps; tries++; sharp = Math.max(0.8, sharp * 0.85); resize(); }
      frames = 0; since = now;
    }
  });

  window.claude?.hot?.snapshot?.(() => saves.leaving ? {} : state());
  const ahead = () => { if (shift.prepare()) setTimeout(ahead, 140); else { trevor.prepare(); rooster.prepare(); artex.prepare(); } }; setTimeout(ahead, 400);
  window.game = { scene, player, renderer, world, shift, register, camera, clock, sound, bike, slade, passing, bunker, buzz, mixer, menu, save, saves, trevor, rooster, artex, theresa, mender, tricks, maker, filler, health, grill, closed };
}

const boot = data => start(data).catch(err => {
  console.error(err);
  $('play').textContent = 'Could not start';
  $('note').textContent = 'The 3D view could not start: ' + err.message + '. Try closing other tabs and reloading.';
});
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
