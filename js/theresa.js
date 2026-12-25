// Grandma Theresa: her days at the barn with Artex, her rare trips to the store, what she has heard about you, and her side missions.
// Riding Artex is in artex.js. Words and numbers are in data/theresa.js.
import * as THREE from './three.js';
import { merged } from './models.js';
import { sound } from './sound.js';
import { makeHens } from './hens.js';
import { theresa as who } from '../data/theresa.js';
import { repairs } from '../data/repairs.js';
import { artex as horse } from '../data/artex.js';

const pick = l => l[Math.floor(Math.random() * l.length)], wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const makeHat = () => merged(b => { b.add(new THREE.CylinderGeometry(0.105, 0.225, 0.045, 22), '#8d9091', 'solid'); b.add(new THREE.SphereGeometry(0.108, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.85, 1).translate(0, 0.012, 0), '#9a9d9e', 'solid'); });
const makeBucket = full => { const g = new THREE.Group(); g.add(merged(b => { b.add(new THREE.CylinderGeometry(0.15, 0.115, 0.26, 16, 1, true).translate(0, 0.13, 0), '#9aa4a8', 'solid'); b.add(new THREE.CylinderGeometry(0.115, 0.115, 0.01, 16).translate(0, 0.01, 0), '#7f888c', 'solid'); b.add(new THREE.TorusGeometry(0.15, 0.008, 5, 18).rotateX(Math.PI / 2).translate(0, 0.26, 0), '#c4cbce', 'solid'); if (full) for (let i = 0; i < 9; i++) b.add(new THREE.SphereGeometry(0.045, 7, 5).translate(Math.cos(i * 2.4) * 0.07, 0.235 + (i % 3) * 0.02, Math.sin(i * 2.4) * 0.07), ['#b5452f', '#d98b3a', '#7d9a3f'][i % 3], 'solid'); })); return g; };

export function makeTheresa({ me, scene, world, shift, clock, health, artex, player, slade, notify, chip, mender }) {
  const { state } = artex, { haunt, stalker, totals } = shift, { chores } = who, roll = n => { const x = Math.sin((clock.day + 3) * 91.7 + n * 47.3) * 9999; return x - Math.floor(x); };   // the same answer all day long
  const tonight = () => stalker.omen() ? 'antlered' : haunt.omen() ? 'coldone' : null;
  Object.assign(state, { chore: null, choreFrom: 0, did: {}, hens: 0, fixed: {}, lastfix: null, warned: 0, known: false, ...state }); me.riding = who.riding;
  let hat = null;   // the one on her back

  const dress = shift.onPerson;
  shift.onPerson = (c, person) => {
    dress(c, person); if (c !== me) return;
    const { hips, chest } = person.bone, bag = merged(b => { b.add(new THREE.SphereGeometry(1, 12, 8).scale(0.05, 0.085, 0.1).translate(0.235, -0.09, -0.02), '#a9b8a2', 'solid'); b.box(0.262, -0.1, -0.02, 0.05, 0.075, 0.15, '#9aab93', { solid: false }); b.box(0.29, -0.045, -0.02, 0.012, 0.012, 0.05, '#6f7a6a', { solid: false }); });
    hat = makeHat(); hat.rotation.x = 1.32; hat.position.set(0, 0.235, 0.165); hips.add(bag); chest.add(hat);
    const cord = merged(b => b.add(new THREE.TorusGeometry(0.07, 0.006, 5, 18).rotateX(Math.PI / 2 - 0.35), '#1d1b1c', 'solid')); cord.position.set(0, 0.365, -0.012); chest.add(cord);
  };

  // ---- Trips to the store: once in a blue moon ----
  shift.may = () => { const evening = clock.hour >= me.visits[1]; if (evening && tonight() && roll(3) < who.warns) return true; return roll(1) < who.chance && evening === roll(2) < 0.5; };
  const cookies = () => { if (health.dog) return who.gift.full; health.keep({ ...who.cookies }); sound.card(); notify(`Cookies from Grandma Theresa. +${who.cookies.heal} health when you eat them.`, 'dog'); return who.gift.cookies; };
  const item = () => { state.warned = clock.day; const got = haunt.give(); notify(`${got.name}: ${got.about}`, 'item'); return who.gift.item.replace('{item}', got.name); };
  shift.askFor = v => {
    v.pushed = state.pushed; v.kind = !state.pushed && state.good >= who.kind; state.pushed = state.good = 0;
    return v.pushed ? pick(who.heard.pushed) : tonight() ? null : v.kind ? pick(who.heard.good) : null;   // null: what she would say anyway
  };
  shift.gift = v => !(v.kind || tonight()) ? null : () => { v.say([v.kind && cookies(), tonight() && state.warned !== clock.day && item()].filter(Boolean).join(' ') || me.thanks, 7); };

  // ---- At the barn ----
  const G = { c: me, name: me.name, person: null, x: -148, y: -0.03, z: -219, yaw: 0, speed: 0, hand: 1, gone: true, words: '', until: 0, spoke: -9, loud: 13, clock: () => shift.time, say(words, s = 6) { G.words = words; G.spoke = shift.time; G.until = shift.time + s; } };
  const mine = c => Math.abs((c.x0 + c.x1) / 2 - artex.guest.x) < 0.02 && Math.abs((c.z0 + c.z1) / 2 - artex.guest.z) < 0.02;   // Artex himself
  const open = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.4)); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (world.colliders.some(c => !mine(c) && c.y1 > 0.4 && c.y0 < 1 && x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3)) return false; } return true; };
  const hens = makeHens({ scene, field: horse.home.yard, open }), far = p => Math.hypot(p.x - player.x, p.z - player.z);
  const aim = p => Math.abs(wrap(Math.atan2(player.x - p.x, player.z - p.z) - player.yaw));   // how far you look past something
  const count = {}; let hatOn = null, bucket = null, shown = null, ready = false, side = 1;
  const next = (l, k) => { count[k] = (count[k] ?? -1) + 1; return l[count[k] % l.length]; };
  const pay = (cents, words) => { totals.tips += cents; shift.changed(); sound.cash(); notify(words, 'chore'); };

  // Puts the things of a side mission in the world. Also after loading a saved game
  function setup() {
    const c = state.chore; hatOn?.removeFromParent(); hatOn = null; bucket?.removeFromParent(); bucket = null;
    if (c?.key === 'hat' && c.stage === 'look' && artex.horse) { hatOn = makeHat(); hatOn.scale.setScalar(0.92); hatOn.position.set(0, 0.115, -0.015); hatOn.rotation.set(-0.12, 0, 0.1); artex.horse.head.add(hatOn); }
    mender.set(c?.stage === 'mend' ? c.job : null, mended);
    if (c?.key === 'hens') hens.set(c.left, null, c.stage === 'catch'); else hens.set(state.hens, G, false);
    if (c?.key === 'bucket') { if (c.stage === 'carry') slade.hold(makeBucket(true)); else { bucket = makeBucket(c.stage === 'left'); const [x, z] = c.stage === 'left' ? chores.bucket.to : chores.bucket.back; bucket.position.set(x, c.stage === 'left' ? -0.04 : shift.nav.floor(x, z), z); scene.add(bucket); } }
  }
  // Something at the barn breaks. First each thing once, after that whatever has not broken last
  function broken(what) {
    const all = Object.keys(repairs), job = what ?? all.find(k => !state.fixed[k]) ?? pick(all.filter(k => k !== state.lastfix)); state.chore = { key: 'fix', stage: 'mend', job }; setup(); sound.creak(); return repairs[job].ask;
  }
  const mended = job => { const c = state.chore; if (c?.key !== 'fix') return; c.stage = 'mended'; notify(repairs[job].fixed, 'chore'); };
  function begin() {
    const all = ['hat', 'hens', 'bucket', 'fix'], fresh = all.filter(k => !state.did[k]), key = fresh[0] ?? pick([...all, 'fix'].filter(k => k === 'fix' || k !== state.last)), again = !!state.did[key];
    if (key === 'fix') return broken();
    state.chore = { key, stage: { hat: 'look', hens: 'catch', bucket: 'carry' }[key] };
    if (key === 'hens') Object.assign(state.chore, { total: Math.min(7, Math.max(3, state.hens) + 1), left: Math.max(3, state.hens), got: 0 });
    setup(); sound.card(); return again ? chores[key].again : chores[key].ask;
  }
  function finish() {
    const { key } = state.chore; state.did[key] = (state.did[key] ?? 0) + 1; state.last = key; state.choreFrom = clock.day + 1;
    if (key === 'hens') state.hens = state.chore.total; state.chore = null; if (key === 'hens') hens.set(state.hens, G, false); else setup();
  }
  // Everything she can say to you out here, the most important thing first
  function talk() {
    const c = state.chore; sound.tap(); G.yaw = Math.atan2(G.x - player.x, G.z - player.z);
    if (c?.stage === 'got') { finish(); pay(chores.hat.pay, chores.hat.note); return G.say(next(chores.hat.done, 'hat'), 8); }
    if (c?.stage === 'caught') { const n = c.total; finish(); pay(chores.hens.pay, chores.hens.note); return G.say(next(chores.hens.done, 'hens').replace('{n}', n).replace('{own}', n - 1), 9); }
    if (c?.stage === 'mended') { const j = repairs[c.job]; state.fixed[c.job] = (state.fixed[c.job] ?? 0) + 1; state.lastfix = c.job; finish(); pay(j.pay, j.note); return G.say(next(j.done, 'fix' + c.job), 8); }
    if (state.pushed) { state.pushed = state.good = 0; return G.say(pick(who.heard.pushed)); }
    if (tonight() && state.warned !== clock.day) return G.say(me.omen[tonight()] + ' ' + item(), 11);
    if (state.good >= who.kind && !health.dog) { state.good = 0; return G.say(pick(who.heard.good) + ' ' + cookies(), 9); }
    if (artex.where !== 'field') return G.say(next(who.lost, 'lost'));
    if (!c && clock.day >= state.choreFrom) return G.say(begin(), 10);
    if (c?.key === 'fix') return G.say(repairs[c.job].hint, 7); if (c) return G.say(next(chores[c.key].hint, c.key + 'h'));
    G.say(next(who.chat, 'chat'));
  }

  const chipText = c => c.key === 'fix' ? c.stage === 'mend' ? repairs[c.job].chip : 'Tell Theresa it is fixed' : chores[c.key].chip[c.stage].replace('{n}', c.got).replace('{m}', c.total - (c.got < c.total - 1 ? 1 : 0));
  const api = {
    // For testing: break the next thing right now
    breaks() { const c = state.chore; if (c && c.key !== 'fix') return 'Finish her other job first: ' + chipText(c) + '.'; if (c?.stage === 'mended') return 'Tell Theresa it is fixed first.'; const l = Object.keys(repairs), job = l[(l.indexOf(c?.job ?? state.lastfix) + 1) % l.length]; broken(job); return repairs[job].chip + '.'; },
    guest: G, hens, get chore() { return state.chore; }, talk,
    get free() { return !G.gone && far(G) > 7 && G.until < shift.time; },
    put(x, z) { for (let i = 0; i < 25; i++) { const p = { x: x + Math.cos(i * 2.4) * i * 0.12, z: z + Math.sin(i * 2.4) * i * 0.12 }; if (open(p, p) && Math.hypot(p.x - artex.guest.x, p.z - artex.guest.z) > 0.8) { G.x = p.x; G.z = p.z; return; } } G.x = x; G.z = z; },
    get person() { return G.person; }, me,
    // For testing: the next mission right away, or the bucket back without waiting a day
    skip() { const c = state.chore; if (c?.stage === 'left') { c.day = -1; return 'The bucket is back behind the store, once you are not looking.'; } if (c) return 'You still have a job from Theresa: ' + chipText(c) + '.'; state.choreFrom = 0; return 'Theresa has a job for you. She is at the barn with Artex.'; },
    prepare() { if (!G.person) G.person = shift.personFor(me); },
    choice() {
      const c = state.chore; if (player.bike) return null;
      if (c?.stage === 'mend' && mender.near(player)) return mender.choice();
      if (c?.stage === 'look' && artex.near && artex.rider.gone) {
        if (state.bag) return { label: 'Trade a pretzel for the hat', act() { state.bag--; artex.changed(); sound.chomp(); c.stage = 'got'; setup(); notify(chores.hat.got, 'chore'); } };
        return { label: 'Take the hat', act() { sound.tap(); artex.threaten(player); notify(next(chores.hat.no, 'no'), 'chore'); } };
      }
      if (c?.stage === 'catch') { const h = hens.nearest(player); if (h) return { label: 'Grab the hen', act() { hens.grab(h); c.got++; c.left--; if (!c.left && c.got < c.total) { c.left = 1; hens.more(player); notify(chores.hens.extra.replace('{n}', c.got), 'chore'); } else if (!c.left) { c.stage = 'caught'; notify(chores.hens.all.replace('{n}', c.got), 'chore'); } else notify(chores.hens.one.replace('{n}', c.got), 'chore'); } }; }
      if (c?.stage === 'carry' && Math.hypot(player.x - chores.bucket.to[0], player.z - chores.bucket.to[1]) < 2.6) return { label: 'Leave the bucket', act() { c.stage = 'left'; c.day = clock.day; slade.hold(null); setup(); sound.clunk(); notify(chores.bucket.left, 'chore'); } };
      if (c?.stage === 'back' && Math.hypot(player.x - chores.bucket.back[0], player.z - chores.bucket.back[1]) < 1.6) return { label: 'Look in the bucket', act() { finish(); pay(chores.bucket.pay, chores.bucket.note); } };
      return !G.gone && far(G) < 1.7 && (!artex.near || aim(G) < aim(artex.guest)) ? { label: 'Talk to Theresa', act: talk } : null;
    },
    update(dt) {
      if (!artex.horse) return; api.prepare(); if (!ready) { ready = true; setup(); }
      if (hat) hat.visible = !(state.chore?.key === 'hat');
      const c = state.chore, away = shift.visitors.some(v => v.c === me) || !artex.rider.gone, A = artex.guest;
      // The bucket comes back by itself. Nobody sees how
      if (c?.stage === 'left' && clock.day > c.day && Math.hypot(player.x - chores.bucket.back[0], player.z - chores.bucket.back[1]) > 9 && far({ x: chores.bucket.to[0], z: chores.bucket.to[1] }) > 9) { c.stage = 'back'; setup(); }
      if (c?.stage === 'back' && !c.told && far({ x: chores.bucket.back[0], z: chores.bucket.back[1] }) < 7) { c.told = true; notify(chores.bucket.found, 'chore'); }
      hens.update(dt, player, G);
      const text = !c || c.stage === 'left' || (c.stage === 'back' && !c.told) ? '' : chipText(c); if (text !== shown) { shown = text; chip.hidden = !text; chip.textContent = text; }
      G.gone = away; if (away) return;
      const d = far(G), { group } = G.person; G.speed = 0; if (d > 175) { group.visible = false; if (artex.where === 'field') Object.assign(G, { x: A.x + 1.2, z: A.z }); return; }
      if (!state.known && d < 8) { state.known = true; notify(who.meet, 'theresa'); G.say(who.first, 7); }
      let want = G.yaw; const near = G.until > shift.time || d < (Math.hypot(A.x - G.x, A.z - G.z) > 5 ? 2 : 4.5);
      if (near) want = Math.atan2(G.x - player.x, G.z - player.z);
      else if (artex.where === 'field') {   // she stays beside him
        const gap = Math.hypot(A.x - G.x, A.z - G.z), at = s => ({ x: A.x + Math.cos(A.yaw) * 1.15 * s + Math.sin(A.yaw) * 0.2, z: A.z - Math.sin(A.yaw) * 1.15 * s + Math.cos(A.yaw) * 0.2 }), to = at(side);
        want = Math.atan2(G.x - A.x, G.z - A.z);
        if (gap > 40) Object.assign(G, to); else if (G.walking ? Math.hypot(to.x - G.x, to.z - G.z) > 0.25 : gap > 2.1) {
          G.walking = true; const gx = to.x - G.x, gz = to.z - G.z, r = Math.hypot(gx, gz), s = Math.min(r, dt * (gap > 5 ? 1.7 : 1.05)), straight = Math.atan2(-gx, -gz), stuck = !open(G, G);
          // Straight there if she can, else around whatever is in the way, always the same way around
          G.around = Math.max(0, (G.around ?? 0) - dt);
          const clear = a => { const e = { x: G.x - Math.sin(a) * Math.min(r, 0.7), z: G.z - Math.cos(a) * Math.min(r, 0.7) }; return (stuck || open(G, e)) && (gap < 0.8 || Math.hypot(e.x - A.x, e.z - A.z) > 0.8); };
          let a = null; for (let i = 0; i < 9 && a === null; i++) if (clear(straight + G.hand * i * 0.35)) { a = straight + G.hand * i * 0.35; if (i) G.around = 1.2; }
          if (a === null || (!G.around && !clear(straight))) G.hand = -G.hand;
          if (a !== null) { G.x -= Math.sin(a) * s; G.z -= Math.cos(a) * s; G.speed = s / dt; want = a; G.lost = 0; } else if ((G.lost = (G.lost ?? 0) + dt) > 1) { side = -side; G.lost = 0; }
        } else { G.walking = false; if (gap < 0.7 && gap > 0.01) { const n = { x: G.x + (G.x - A.x) / gap * dt, z: G.z + (G.z - A.z) / gap * dt }; if (open(n, n)) { G.x = n.x; G.z = n.z; } } }
      }
      G.yaw += Math.max(-dt * 5, Math.min(dt * 5, wrap(want - G.yaw))); group.visible = true; group.position.set(G.x, G.y, G.z); group.rotation.y = G.yaw;
      if (d < 90) G.person.animate(dt, G.speed, { see: near && d < 9 ? { x: player.x, y: player.y + 1.62, z: player.z } : G.speed ? null : { x: A.x, y: 0.7, z: A.z }, talk: shift.time - G.spoke < Math.min(3.4, 0.5 + G.words.length * 0.05), pose: G.speed ? null : 'hip' });
    },
  };
  artex.keeper = api; return api;
}
