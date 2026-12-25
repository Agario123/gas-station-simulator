// All sounds and music are made by the browser, so there are no sound files to load.
import { music } from '../data/music.js';

let ctx = null, mode = 'all', out = null, speaker = null, tracks = [], next = 0, until = 0, asked = false;
const LEVEL = 0.5;   // music volume, the same everywhere
const tone = (freq, start, length, { type = 'square', volume = 0.05, to } = {}) => {
  if (!ctx || mode === 'off') return;
  const t = ctx.currentTime + start, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(volume * 1.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(out); o.start(t); o.stop(t + length + 0.02);
};

// A burst of hiss, for glass and sweeping
let hissing = null;
const noise = (start, length, { freq = 4000, q = 0.7, volume = 0.1, type = 'bandpass' } = {}) => {
  if (!ctx || mode === 'off') return;
  if (!hissing) { hissing = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hissing.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + start, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hissing; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(volume * 1.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.4); s.stop(t + length);
};

// ---- The store band. A whole tune is recorded once in the background, then just played back ----
const hz = n => 440 * 2 ** ((n - 69) / 12), names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
async function record(song) {
  const beat = 60 / song.bpm, bars = song.chords.length, length = bars * 4 * beat, rate = 32000;
  const c = new OfflineAudioContext(1, Math.ceil((length + 1.5) * rate), rate);
  const bus = c.createGain(), cut = c.createBiquadFilter(), bass = c.createBiquadFilter();
  cut.type = 'lowpass'; cut.frequency.value = 4200; bass.type = 'highpass'; bass.frequency.value = 95;   // little ceiling speakers
  bus.connect(cut).connect(bass).connect(c.destination);
  const echo = c.createDelay(1), back = c.createGain(); echo.delayTime.value = 0.11; back.gain.value = 0.28; bus.connect(echo).connect(back).connect(cut); back.connect(echo);
  const note = (pitch, at, len, vol, { waves, attack = 0.01, fade = 0.12, ring = false, shake = 0 }) => {
    const g = c.createGain(), end = at + len + fade;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack);
    if (ring) g.gain.exponentialRampToValueAtTime(0.0005, end); else { g.gain.setValueAtTime(vol, Math.max(at + attack, at + len)); g.gain.linearRampToValueAtTime(0, end); }
    g.connect(bus);
    for (const [type, times, level] of waves) {
      const o = c.createOscillator(), l = c.createGain(); o.type = type; o.frequency.value = hz(pitch) * times; l.gain.value = level;
      if (shake) { const v = c.createOscillator(), d = c.createGain(); v.frequency.value = 5.2; d.gain.setValueAtTime(0, at); d.gain.linearRampToValueAtTime(shake, at + 0.35); v.connect(d).connect(o.detune); v.start(at); v.stop(end); }
      o.connect(l).connect(g); o.start(at); o.stop(end + 0.02);
    }
  };
  const piano = { waves: [['sine', 1, 1], ['sine', 2, 0.25], ['sine', 5, 0.06]], ring: true, fade: 0.5 };
  const voices = {
    vibes: [0.15, { waves: [['sine', 1, 1], ['sine', 4, 0.22]], ring: true, fade: 1.1 }],
    flute: [0.12, { waves: [['sine', 1, 1], ['triangle', 2, 0.16]], attack: 0.06, shake: 14 }],
    strings: [0.034, { waves: [['sawtooth', 1, 1], ['sawtooth', 1.005, 0.9], ['sawtooth', 0.5, 0.5]], attack: 0.14, fade: 0.3, shake: 9 }],
  };
  const hiss = c.createBuffer(1, rate * 0.2, rate), h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  const tap = (at, vol, freq, len) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = freq > 3500 ? 0.8 : 6; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0005, at + len); s.connect(f).connect(g).connect(bus); s.start(at); s.stop(at + len + 0.01); };
  song.chords.forEach((name, bar) => {
    const [, root, kind] = name.match(/^([A-G]#?)(.*)$/), r = names.indexOf(root), t = bar * 4 * beat;
    const chord = { M7: [4, 7, 11, 14], m7: [3, 7, 10, 14], 7: [4, 10, 14, 21] }[kind].map(n => { let p = 48 + r + n; while (p > 69) p -= 12; while (p < 55) p += 12; return p; });
    const low = 36 + r < 40 ? 48 + r : 36 + r, bossa = song.beat === 'bossa';
    for (const [b, len] of bossa ? [[0, 0.8], [1.5, 0.4], [2.5, 0.9]] : [[0, 1.6], [2, 1.2], [3.5, 0.3]]) for (const p of chord) note(p, t + b * beat, len * beat, 0.042, piano);
    for (const [b, up, len] of bossa ? [[0, 0, 1.4], [1.5, 7, 0.4], [2, 7, 1.4], [3.5, 0, 0.4]] : [[0, 0, 1.8], [2, 7, 1.4], [3.5, 7, 0.4]]) note(low + up, t + b * beat, len * beat, 0.17, { waves: [['triangle', 1, 1]], fade: 0.08 });
    if (!bossa || bar % 8 > 3) for (const p of chord.slice(0, 3)) note(p + 12, t, 3.8 * beat, 0.006, { waves: [['sawtooth', 1, 1], ['sawtooth', 1.006, 1]], attack: 0.4, fade: 0.4 });
    for (let i = 0; i < 8; i++) tap(t + i * beat / 2, i % 2 ? 0.05 : 0.028, 6500, 0.05);
    for (const b of bossa ? (bar % 2 ? [1, 2.5] : [0, 1.5, 3]) : [1, 3]) tap(t + b * beat, bossa ? 0.22 : 0.12, 1900, 0.06);
    const [vol, sound] = voices[song.tune[bar].voice];
    for (const [b, p, len] of song.tune[bar].notes) note(p, t + b * beat, len * beat, vol, sound);
  });
  return { buffer: await c.startRendering(), length };
}
// Tunes are lined up on the audio clock well ahead of time, one right after the other, all day and night.
// That way a busy moment in the game can never leave a hole in the music.
const AHEAD = 150;   // seconds of music always waiting in line
async function prepare() {
  for (const i of music.keys()) { tracks[i] = await record(music[i]); lineUp(); }
  setInterval(lineUp, 5000);
}
let speed = 1, wanted = 1, settled = 0, queue = [];   // queue: tunes playing or waiting, with when each starts and how far in
function lineUp() {
  if (!ctx) return;
  queue = queue.filter(q => q.end + 1 > ctx.currentTime);
  const ready = tracks.filter(Boolean); if (!ready.length) return;
  const all = ready.length === music.length;
  // While the other tunes are still being made, only line up what is needed right now
  while (until < ctx.currentTime + (all ? AHEAD : 1)) {
    const track = ready[next++ % ready.length], s = ctx.createBufferSource(), at = Math.max(until, ctx.currentTime + 0.1);
    s.buffer = track.buffer; s.connect(speaker); s.playbackRate.value = speed; s.start(at); s.onended = () => s.disconnect(); until = at + track.length / speed; queue.push({ s, at, from: 0, track, end: until });
  }
}

// Slow the music down like a tired tape, or bring it back. It glides there, and the tunes after it are lined up again
// so there is still never a gap.
const GLIDE = 2.5;
function changeSpeed() {
  if (!ctx || wanted === speed) return;
  const t = ctx.currentTime; if (t < settled) return void setTimeout(changeSpeed, (settled - t) * 1000 + 50);
  const old = speed, q = queue.find(q => q.at <= t && q.end > t); speed = wanted;
  for (const w of queue) if (w.at > t) { w.s.onended = null; w.s.stop(); w.s.disconnect(); next--; }
  queue = queue.filter(w => w.at <= t);
  if (q) {
    const done = q.from + (t - q.at) * old, left = q.track.length - done, during = (old + speed) / 2 * GLIDE, r = q.s.playbackRate, glide = left > during + 0.5;
    r.cancelScheduledValues(t); r.setValueAtTime(old, t); if (glide) r.linearRampToValueAtTime(speed, t + GLIDE);
    settled = t + (glide ? GLIDE : 0);
    until = glide ? t + GLIDE + (left - during) / speed : t + left / old;
    // from now on it counts as if it had always run at the new speed
    if (glide) { q.at = settled; q.from = done + during; } q.end = until;
  } else until = Math.min(until, t);
  lineUp();
}

// The gramophone in the bunker. While you are down there the store music is silent
let under = false, disc = null, wantedDisc = null; const pressed = new Map();
const level = () => mode === 'all' ? (under ? 0 : LEVEL) : 0;
async function gramophone(song) {
  wantedDisc = song; if (!ctx) return;
  if (disc && disc.song !== song) { const d = disc; disc = null; d.g.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => { try { d.s.stop(); } catch {} d.g.disconnect(); }, 1500); }
  if (!song || disc) { if (disc) disc.g.gain.setTargetAtTime(mode === 'all' ? 0.42 : 0, ctx.currentTime, 0.2); return; }
  if (!pressed.has(song)) pressed.set(song, record(song));
  const track = await pressed.get(song); if (wantedDisc !== song || disc) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), thin = ctx.createBiquadFilter(); thin.type = 'bandpass'; thin.frequency.value = 1100; thin.Q.value = 0.45;
  s.buffer = track.buffer; s.loop = true; s.loopEnd = track.length; g.gain.value = 0; g.gain.setTargetAtTime(mode === 'all' ? 0.42 : 0, ctx.currentTime, 0.4); s.connect(thin).connect(g).connect(out); s.start(); disc = { song, s, g };
}

let motor = null;   // the bike's hum
export const sound = {
  // Browsers only allow sound after a tap. Phones count the moment the finger lifts, not when it lands
  wake() {
    try {
      if (!ctx) {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';   // so an iPhone's silent switch does not mute the game
        ctx = new (window.AudioContext ?? window.webkitAudioContext)();
        out = ctx.createGain(); out.connect(ctx.destination);
        speaker = ctx.createGain(); speaker.gain.value = level(); speaker.connect(out);
        ctx.onstatechange = () => { if (ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) ctx.resume().catch(() => {}); };
      }
      if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
      if (!asked) { asked = true; prepare().catch(e => console.warn('No music:', e)); }
    } catch (e) { console.warn('No sound:', e); }
  },
  get state() { return { audio: ctx?.state, tunes: tracks.filter(Boolean).length, volume: speaker?.gain.value, speed, queue: queue.map(q => [q.at, q.end]), rate: queue[0]?.s.playbackRate.value, linedUp: ctx ? until - ctx.currentTime : 0 }; },
  get out() { return out; },
  get tracks() { return tracks; },
  get mode() { return mode; },
  // all, effects (no music) or off
  setMode(to) { mode = to; speaker?.gain.setTargetAtTime(level(), ctx.currentTime, 0.15); if (under) gramophone(wantedDisc); },
  // Going into the bunker or out of it, and which record is on. null: none
  below(on, song) { under = on; speaker?.gain.setTargetAtTime(level(), ctx.currentTime, 0.3); gramophone(on ? song : null).catch(e => console.warn('No record:', e)); },
  // 1 is normal, 0.5 is half as fast and much lower
  musicSpeed(to) { if (to === wanted) return; wanted = to; if (ctx) changeSpeed(); else speed = to; },
  scan() { tone(1650, 0, 0.09, { volume: 0.035 }); },
  tap() { tone(520, 0, 0.04, { type: 'triangle', volume: 0.06 }); },
  cash() { tone(1250, 0, 0.1, { type: 'triangle', volume: 0.09 }); tone(1870, 0.08, 0.28, { type: 'triangle', volume: 0.09 }); },
  card() { tone(880, 0, 0.09, { type: 'sine', volume: 0.08 }); tone(1175, 0.1, 0.16, { type: 'sine', volume: 0.08 }); },
  chime() { tone(784, 0, 0.35, { type: 'sine', volume: 0.07 }); tone(622, 0.22, 0.5, { type: 'sine', volume: 0.07 }); },
  call() { for (const s of [0, 0.18]) tone(960, s, 0.11, { volume: 0.03 }); },
  wrong() { tone(210, 0, 0.22, { type: 'sawtooth', volume: 0.04, to: 150 }); },
  flick() { tone(2100, 0, 0.5, { type: 'sine', volume: 0.07, to: 2500 }); tone(3150, 0, 0.35, { type: 'sine', volume: 0.03 }); },
  clink() { for (const s of [0, 0.12, 0.2]) tone(2600 - s * 900, s, 0.12, { type: 'triangle', volume: 0.07 - s * 0.2 }); },
  win() { [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.1, 0.26, { type: 'triangle', volume: 0.09 })); },
  lose() { [392, 370, 349, 311].forEach((f, i) => tone(f, i * 0.2, i === 3 ? 0.6 : 0.22, { type: 'triangle', volume: 0.1, to: i === 3 ? 260 : undefined })); },
  breakdown() { tone(320, 0, 0.7, { type: 'sawtooth', volume: 0.05, to: 60 }); tone(90, 0.05, 0.5, { volume: 0.04, to: 45 }); },
  ratchet() { for (let i = 0; i < 4; i++) tone(1500 + i * 60, i * 0.07, 0.03, { volume: 0.022 }); },
  fixed() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.22, { type: 'triangle', volume: 0.09 })); },
  smash(near = 1) { noise(0, 0.3, { freq: 3200, volume: 0.28 * near, type: 'highpass' }); noise(0, 0.12, { freq: 700, volume: 0.25 * near }); for (let i = 0; i < 6; i++) tone(2300 + (i * 677) % 2600, 0.03 + i * 0.055, 0.16, { type: 'sine', volume: 0.05 * near }); },
  wobble() { for (let i = 0; i < 6; i++) tone(1900 + (i % 2) * 240, i * 0.14, 0.05, { type: 'triangle', volume: 0.035 }); },
  hiss(k) { noise(0, 0.32, { freq: 4300, q: 0.7, volume: 0.13 * k }); },
  ouch() { tone(300, 0, 0.16, { type: 'triangle', volume: 0.12, to: 120 }); noise(0, 0.1, { freq: 500, volume: 0.22 }); },
  chomp() { for (const s of [0, 0.32, 0.62]) { noise(s, 0.09, { freq: 1100, q: 1.2, volume: 0.2 }); tone(170, s, 0.08, { type: 'triangle', volume: 0.09, to: 90 }); } },
  sizzle() { noise(0, 0.6, { freq: 5600, q: 0.5, volume: 0.022 }); if (Math.random() < 0.3) noise(0.1, 0.03, { freq: 3500, volume: 0.05 }); },
  squirt(bits) { if (bits) for (let i = 0; i < 4; i++) noise(i * 0.06, 0.03, { freq: 3800, volume: 0.05 }); else noise(0, 0.28, { freq: 700, q: 3, volume: 0.13 }); },
  sweep() { for (const s of [0, 0.28, 0.56]) noise(s, 0.24, { freq: 2600, volume: 0.09 }); for (const s of [0.1, 0.4]) tone(3100, s, 0.08, { type: 'sine', volume: 0.025 }); },
  buzz() { tone(120, 0, 0.16, { type: 'sawtooth', volume: 0.03 }); noise(0, 0.05, { freq: 5200, volume: 0.05 }); },
  hum() { tone(55, 0, 4.6, { type: 'sine', volume: 0.12, to: 49 }); tone(82.6, 0, 4.2, { type: 'triangle', volume: 0.045, to: 73 }); },
  haunt() { tone(220, 0, 1.8, { type: 'sine', volume: 0.08, to: 104 }); tone(233, 0.1, 1.9, { type: 'sine', volume: 0.07, to: 98 }); },
  // The antlered thing. k: how near it is, 0 to 1
  cricket(k) { for (let i = 0; i < 3; i++) tone(4300 + k * 300, i * 0.055, 0.035, { type: 'sine', volume: 0.014 * k }); },
  dread() { tone(46, 0, 4.5, { type: 'sawtooth', volume: 0.07, to: 38 }); tone(65, 0.3, 4, { type: 'sine', volume: 0.14, to: 44 }); tone(698, 0.6, 3, { type: 'sine', volume: 0.012, to: 660 }); tone(740, 0.6, 3, { type: 'sine', volume: 0.012, to: 690 }); },
  hooves(k) { for (const s of [0, 0.34, 0.62, 1]) { noise(s, 0.06, { freq: 900, q: 2, volume: 0.3 * k }); tone(150, s, 0.08, { type: 'triangle', volume: 0.16 * k, to: 70 }); } },
  hoof(k) { noise(0, 0.07, { freq: 800, q: 2, volume: 0.34 * k }); tone(130, 0, 0.1, { type: 'triangle', volume: 0.22 * k, to: 60 }); },
  breath(k) { noise(0, 0.95, { freq: 420, q: 1.1, volume: 0.24 * k }); noise(1.05, 1.2, { freq: 260, q: 1.4, volume: 0.3 * k }); tone(58, 1.05, 1, { type: 'sawtooth', volume: 0.03 * k, to: 44 }); },
  heart(k) { for (const s of [0, 0.26, 1, 1.26]) tone(s % 1 ? 58 : 66, s, 0.16, { type: 'sine', volume: 0.22 * k, to: 38 }); },
  glass(k) { for (const s of [0, 0.22, 0.4]) { tone(1500, s, 0.05, { type: 'triangle', volume: 0.08 * k }); noise(s, 0.03, { freq: 3000, volume: 0.08 * k }); } tone(2600, 0.7, 0.9, { type: 'sine', volume: 0.016 * k, to: 2100 }); },
  clunk() { tone(120, 0, 0.12, { type: 'triangle', volume: 0.2, to: 60 }); noise(0, 0.05, { freq: 1800, volume: 0.18 }); for (let i = 0; i < 5; i++) noise(0.2 + i * 0.16, 0.06, { freq: 2600, volume: 0.05 }); },
  lampsOn() { tone(90, 0, 0.2, { type: 'triangle', volume: 0.22, to: 50 }); tone(120, 0.05, 0.9, { type: 'sawtooth', volume: 0.03 }); },
  shriek(k) { tone(980, 0, 1.3, { type: 'sawtooth', volume: 0.07 * k, to: 260 }); tone(1043, 0.05, 1.4, { type: 'sawtooth', volume: 0.06 * k, to: 240 }); noise(0, 1.2, { freq: 1500, q: 1.5, volume: 0.2 * k }); },
  scream() { for (const [f, t] of [[1180, 420], [1250, 380], [833, 210], [590, 120]]) tone(f, 0, 1.1, { type: 'sawtooth', volume: 0.085, to: t }); noise(0, 1, { freq: 2300, q: 0.6, volume: 0.34 }); tone(70, 0, 1.4, { type: 'sine', volume: 0.3, to: 32 }); },
  gasp() { noise(0, 0.7, { freq: 900, q: 1.5, volume: 0.13 }); tone(740, 0, 0.5, { type: 'sine', volume: 0.04, to: 180 }); },
  item(key) {
    if (key === 'bell') for (const s of [0, 0.3, 0.6]) { tone(1480, s, 0.6, { type: 'sine', volume: 0.09 }); tone(3700, s, 0.25, { type: 'sine', volume: 0.03 }); }
    else if (key === 'duck') { tone(900, 0, 0.12, { volume: 0.05, to: 1500 }); tone(1400, 0.14, 0.14, { volume: 0.05, to: 800 }); }
    else if (key === 'salt') for (const s of [0, 0.12, 0.24]) noise(s, 0.1, { freq: 6500, volume: 0.09 });
    else if (key === 'tape') noise(0, 0.5, { freq: 1800, volume: 0.12 });
    else if (key === 'whistle') noise(0, 0.4, { freq: 7800, q: 6, volume: 0.05 });
    else tone(1200, 0, 0.05, { type: 'triangle', volume: 0.08 });
  },
  // speed 0 to 1, or null for off
  motor(speed, pulling = false) {
    if (!ctx) return;
    if (speed === null || mode === 'off') { if (motor) { motor.g.gain.setTargetAtTime(0, ctx.currentTime, 0.06); for (const o of motor.o) o.stop(ctx.currentTime + 0.4); motor = null; } return; }
    if (!motor) {
      const g = ctx.createGain(), f = ctx.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 900; f.connect(g).connect(out);
      motor = { g, o: [['sawtooth', 1], ['sine', 2.01]].map(([type, times]) => { const o = ctx.createOscillator(); o.type = type; o.times = times; o.connect(f); o.start(); return o; }) };
    }
    const t = ctx.currentTime; motor.g.gain.setTargetAtTime(speed < 0.02 ? 0 : 0.012 + speed * 0.022 + (pulling ? 0.012 : 0), t, 0.08);
    for (const o of motor.o) o.frequency.setTargetAtTime((90 + speed * 330) * o.times, t, 0.06);
  },
  motorOn() { [440, 660, 880].forEach((f, i) => tone(f, i * 0.07, 0.12, { type: 'sine', volume: 0.06 })); },
  rung() { tone(620, 0, 0.09, { type: 'triangle', volume: 0.06, to: 480 }); noise(0, 0.05, { freq: 2400, volume: 0.04 }); },
  creak(k = 1) { tone(180, 0, 0.8 * k, { type: 'sawtooth', volume: 0.03, to: 310 }); tone(240, 0.12, 0.6 * k, { type: 'sawtooth', volume: 0.02, to: 170 }); if (k === 1) tone(90, 0.85, 0.3, { type: 'triangle', volume: 0.14, to: 60 }); },
  roll() { for (let i = 0; i < 6; i++) noise(i * 0.25, 0.3, { freq: 500 + (i % 2) * 260, volume: 0.13 }); },
  rumble() { tone(620, 0, 0.05, { type: 'triangle', volume: 0.1 }); for (let i = 0; i < 8; i++) noise(0.25 + i * 0.25, 0.3, { freq: 160, q: 1.2, volume: 0.28 }); tone(48, 0.2, 2.2, { type: 'triangle', volume: 0.12, to: 40 }); },
  crackle(near) { for (let i = 0; i < 1 + Math.random() * 3; i++) noise(Math.random() * 0.2, 0.03, { freq: 1500 + Math.random() * 3000, q: 2, volume: 0.13 * near }); },
  purr() { for (let i = 0; i < 26; i++) tone(52, i * 0.075 + (i > 12 ? 0.2 : 0), 0.06, { type: 'triangle', volume: 0.09 }); },
  clack(k) { tone(1900, 0, 0.035, { type: 'triangle', volume: 0.12 * k, to: 1300 }); noise(0, 0.02, { freq: 3500, volume: 0.1 * k }); },
  cushion(k) { tone(120, 0, 0.07, { type: 'sine', volume: 0.14 * k, to: 70 }); },
  pot() { tone(170, 0, 0.16, { type: 'sine', volume: 0.16, to: 90 }); tone(140, 0.14, 0.12, { type: 'sine', volume: 0.1, to: 80 }); },
  pour() { for (let i = 0; i < 5; i++) tone(420 + i * 70, i * 0.06, 0.07, { type: 'sine', volume: 0.06, to: 520 + i * 80 }); },
  shake() { for (let i = 0; i < 6; i++) { noise(i * 0.13, 0.08, { freq: 5200, volume: 0.13 }); tone(2400 + (i % 2) * 500, i * 0.13, 0.05, { type: 'triangle', volume: 0.03 }); } },
  gulp() { for (const s of [0, 0.24, 0.48]) tone(230, s, 0.12, { type: 'sine', volume: 0.13, to: 120 }); },
  hic() { tone(420, 0, 0.09, { type: 'triangle', volume: 0.12, to: 900 }); },
  burp() { tone(130, 0, 0.5, { type: 'sawtooth', volume: 0.07, to: 70 }); noise(0.05, 0.75, { freq: 700, q: 0.6, volume: 0.22 }); },
  jump() { tone(190, 0, 0.13, { type: 'sine', volume: 0.09, to: 330 }); noise(0, 0.09, { freq: 1100, volume: 0.03 }); },
  land() { tone(105, 0, 0.1, { type: 'sine', volume: 0.16, to: 55 }); noise(0, 0.07, { freq: 500, volume: 0.07 }); },
  // Hens
  cluck(volume = 1) { for (const [t, f] of [[0, 620], [0.1, 560], [0.19, 900]]) tone(f, t, 0.07, { type: 'triangle', volume: 0.07 * volume, to: f * 0.7 }); },
  // Artex
  snort() { noise(0, 0.22, { freq: 700, q: 0.8, volume: 0.2 }); noise(0.24, 0.3, { freq: 480, q: 0.8, volume: 0.15 }); },
  snap() { noise(0, 0.05, { freq: 2600, volume: 0.28 }); tone(240, 0, 0.07, { type: 'triangle', volume: 0.16, to: 110 }); },
  // Somebody yelling. Nonsense, but you can hear the feeling in it. volume: 0 to 1, long: how many letters
  holler(volume = 1, long = 30) {
    if (volume < 0.03) return; let t = 0;
    for (let i = 0; i < Math.min(12, 3 + Math.round(long / 6)); i++) {
      const last = i > 1 && i % 5 === 4, len = last ? 0.3 : 0.09 + Math.random() * 0.09, f = (last ? 300 : 190) + Math.random() * 90;
      tone(f, t, len, { type: 'sawtooth', volume: 0.045 * volume, to: f * (last ? 0.6 : 0.8 + Math.random() * 0.45) }); tone(f * 2.52, t, len, { type: 'square', volume: 0.014 * volume, to: f * 2 }); noise(t, 0.04, { freq: 1500, volume: 0.05 * volume }); t += len + (last ? 0.13 : 0.03);
    }
  },
  honk() { for (const f of [392, 494]) tone(f, 0, 0.32, { type: 'sawtooth', volume: 0.03 }); },
};
for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, sound.wake, { passive: true });
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
