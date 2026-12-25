// Bike tricks: starting them, landing them or not, and counting points. The numbers and words are in data/tricks.js.
import { tricks, rules, words } from '../data/tricks.js';
import { sound } from './sound.js';

const pick = l => l[Math.floor(Math.random() * l.length)], TURN = Math.PI * 2, ease = t => t * t * (3 - 2 * t);

export function makeTricks({ bike, chip, notify, health, reward }) {
  let now = null, line = [], air = false, high = 0, roll = 0, show = 0, nosing = 0, wheel = 0, lastJudge = '', html = '', tone = '';
  bike.landed ??= {}; bike.best ??= 0;
  const total = () => Math.round(line.reduce((n, t) => n + t.points, 0) / 10) * 10 * Math.max(1, line.length);
  const add = (key, k = 1) => { const t = tricks[key], n = line.filter(l => l.name === t.name).length; line.push({ key, name: t.name, points: t.points * k * rules.again ** n }); roll = 0; };
  const still = () => { bike.flip = bike.spin = bike.bars = bike.wheel = bike.hands = bike.fly = 0; };
  const say = (text, how = '', time = 1.8) => { if (text !== html) chip.textContent = html = text; if (how !== tone) chip.className = tone = how; chip.hidden = false; show = time; };
  const list = () => { const seen = []; for (const t of line) { const s = seen.find(s => s[0] === t.name); if (s) s[1]++; else seen.push([t.name, 1]); } return seen.map(([n, k]) => k > 1 ? `${n} ×${k}` : n).join(' + '); };

  function bank() {
    const n = total(), what = list(); for (const t of line) if (tricks[t.key]) bike.landed[t.key] = true;
    say(`${what}: ${n}`, 'good', 2.4); line = []; if (n >= 200) sound.win(); else sound.tap();
    if (n >= rules.judge) { const l = words.judges[n >= 2500 ? 2 : n >= 1000 ? 1 : 0]; lastJudge = pick(l.filter(w => w !== lastJudge)); notify(lastJudge, 'trick'); }
    if (n > bike.best) { if (bike.best) notify(words.best.replace('{n}', n), 'trick'); bike.best = n; }
    if (!bike.prized && Object.keys(tricks).every(k => bike.landed[k])) { bike.prized = true; reward(rules.prize, words.prize); }
  }
  const api = {
    get busy() { return !!now || bike.down > 0; }, get line() { return line; }, get now() { return now; }, landed: () => Object.keys(tricks).filter(k => bike.landed[k]).length, count: Object.keys(tricks).length,
    reset() { bike.fell = 0; now = null; line = []; wheel = nosing = bike.down = 0; air = false; still(); chip.hidden = true; show = 0; },
    // Falling off. It costs a little health and all the points
    fall() { if (bike.down > 0) return; now = null; line = []; wheel = 0; still(); bike.down = rules.down; bike.side = Math.random() < 0.5 ? -1 : 1; bike.speed *= 0.3; sound.smash(0.4); sound.ouch?.(); health.hurt(rules.hurt, pick(words.fell), { alone: true, least: 1 }); say('Wipeout', 'bad'); },
    // d: the stick. braking: slowing down on purpose
    step(dt, { up, d, tap, held }) {
      if (bike.down > 0) { bike.down = Math.max(0, bike.down - dt); air = up; }
      else {
        if (up) {
          if (!air) { high = 0; wheel = 0; nosing = 0; } high += dt;
          if (tap && !now) { const key = Math.abs(d.x) > Math.abs(d.y) && Math.abs(d.x) > 0.45 ? 'spin' : d.y > 0.4 ? 'flip' : d.y < -0.4 ? 'fly' : 'hands'; now = { key, t: 0, way: d.x < 0 ? 1 : -1 }; sound.flick?.(); }
        }
        if (now) {
          now.t += dt / tricks[now.key].time; const t = Math.min(1, now.t), k = ease(t), pose = Math.sin(Math.PI * Math.min(1, t)) ** 0.6; still();
          if (now.key === 'flip') bike.flip = k * TURN; if (now.key === 'spin') bike.spin = k * TURN * now.way; if (now.key === 'fly') bike.fly = pose; if (now.key === 'hands') { bike.hands = pose; bike.bars = k * TURN; }
          if (now.t >= 1) { still(); add(now.key); now = null; say(list(), '', 9); }
        }
        if (!up && air) {   // touching down
          if (now) { if (now.t < rules.early) { air = up; return api.fall(); } add(now.key, rules.sloppy); now = null; still(); }
          if (high > rules.air.over && line.length) line.push({ key: 'air', name: 'Big air', points: rules.air.points });
          if (line.length) { bike.speed += rules.push * Math.sign(bike.speed); say(list(), '', 9); }
        }
        if (!up) {
          const v = bike.speed, back = d.y > 0.4;
          // Wheelie: goes up while you hold, comes down when you let go
          if (held && !back && v > 1.5 && !nosing) bike.wheel = Math.min(rules.tip[1], bike.wheel + dt * (0.75 + bike.wheel * 0.35)); else bike.wheel = Math.max(0, bike.wheel - dt * (v < 1.5 ? 3 : 1.5));
          if (bike.wheel >= rules.tip[1]) return api.fall();
          if (bike.wheel > 0.22) { wheel += dt; roll = 0; const far = bike.wheel > rules.tip[0]; say(far ? words.tip : `${line.length ? list() + ' + ' : ''}Wheelie ${wheel.toFixed(1)} s`, far ? 'bad' : '', 9); }
          else if (wheel) { if (wheel > 0.6) add('wheelie', wheel); else if (!line.length) chip.hidden = true; wheel = 0; if (line.length) say(list(), '', 9); }
          // Nose stop: the back wheel comes up while you brake
          if (held && back && !bike.wheel && (nosing || v > 5)) { nosing ||= v; if (v > 0.6) bike.wheel = 0; else { if (nosing > 5) add('nose'); nosing = -1; } } else if (!held || !back) nosing = 0;
          bike.nose += ((nosing > 0 ? -0.62 : 0) - bike.nose) * Math.min(1, dt * 7);
          if (line.length && !wheel && nosing <= 0) { roll += dt; if (roll > rules.bank) bank(); }
        } else { bike.wheel = Math.max(0, bike.wheel - dt * 2); bike.nose *= Math.max(0, 1 - dt * 8); }
        air = up;
      }
      if (show > 0 && (show -= dt) <= 0) chip.hidden = true;
    },
    get nosing() { return nosing > 0; },
  };
  return api;
}
