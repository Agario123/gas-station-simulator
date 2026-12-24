// The game clock. Time only passes while you play.
const LENGTHS = [20, 30, 10];   // real minutes for a full day, the first is the normal one. Tap the clock to switch
export function makeClock(saved) {
  const c = {
    day: saved?.day ?? 1, hour: saved?.hour ?? 7, length: LENGTHS.includes(saved?.pace) ? saved.pace : LENGTHS[0],
    tick(dt) { c.hour += dt * 24 / (c.length * 60); if (c.hour >= 24) { c.hour -= 24; c.day++; } },
    skipHour() { c.hour += 1; if (c.hour >= 24) { c.hour -= 24; c.day++; } },
    switchLength() { c.length = LENGTHS[(LENGTHS.indexOf(c.length) + 1) % LENGTHS.length]; },
    text() { const m = Math.floor(c.hour * 6) * 10, h = Math.floor(m / 60); return `Day ${c.day} · ${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; },
    save: () => ({ day: c.day, hour: c.hour, pace: c.length }),
  };
  return c;
}
