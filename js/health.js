// Your health: the bar, what hurts, and the hot dog you may have saved for later. Numbers are in data/health.js.
import { health as rules } from '../data/health.js';
import { sound } from './sound.js';

export function makeHealth({ $, notify, saved, ate }) {
  let now = Math.max(1, Math.min(rules.full, saved?.now ?? rules.full)), dog = saved?.dog ?? null, safe = 0, flash = 0, shown = '', tint = -1, warned = false;
  const hp = {
    get now() { return now; }, get dog() { return dog; }, get full() { return now >= rules.full; }, rules,
    changed() {}, passOut() {},
    save: () => ({ now: Math.round(now), dog }),
    set(n) { now = Math.max(1, Math.min(rules.full, n)); if (now > rules.low) warned = false; },
    // Takes health away. True when there is none left. alone: the caller decides what happens then
    hurt(by, why, { alone = false, least = 0 } = {}) {
      if (!alone && safe > 0) return false;
      by = Math.round(by); if (by <= 0) return false;
      now = Math.max(least, now - by); safe = rules.safe; flash = 1; sound.ouch(); if (why) notify(`${why} -${by} health.`, 'hurt');
      if (now <= 0) { if (!alone) hp.passOut(); return true; }
      if (now <= rules.low && !warned) { warned = true; notify(rules.words.low, 'low'); }
      return false;
    },
    // from: how a bump turns into damage. See 'crash', 'fall' and 'car'
    bump(kind, speed) { const { over, each, most = 100 } = rules[kind]; if (speed > over) hp.hurt(Math.max(1, Math.min(most, (speed - over) * each)), rules.words[kind]); },
    heal(by) { const was = now; hp.set(now + by); return Math.round(now - was); },
    // ---- Hot dogs ----
    keep(d) { dog = d; hp.changed(); },
    eat(d = dog) {
      if (!d) return; if (d === dog) { if (hp.full) return notify(`You feel fine. Better save the ${(d.name ?? 'hot dog').toLowerCase()}.`, 'dog'); dog = null; hp.changed(); }
      sound.chomp(); ate?.(d);
      if (d.heal < 0) return void hp.hurt(-d.heal, d.words, { alone: true, least: 1 });
      const got = hp.heal(d.heal); notify(`${d.words} ${got ? `+${got} health.` : 'You were not even hurt.'}`, 'dog');
    },
    update(dt) {
      safe = Math.max(0, safe - dt); flash = Math.max(0, flash - dt * 1.3);
      const n = Math.ceil(now), t = Math.round(Math.max(flash * 0.75, now <= rules.low ? 0.4 : 0) * 50) / 50;
      if (t !== tint) { tint = t; $('hurt').style.opacity = t; }
      if (n + '' !== shown) { shown = n + ''; $('hp').style.setProperty('--hp', n / rules.full); $('hp').classList.toggle('low', n <= rules.low); $('hp').setAttribute('aria-label', `Health ${n} of ${rules.full}`); $('hp-n').textContent = n; }
    },
  };
  return hp;
}
