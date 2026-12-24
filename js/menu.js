// The pause menu. While it is open the game stands still, but the sky still follows the clock.
const MODES = ['all', 'effects', 'off'];

export function makeMenu({ $, clock, shift, sound, fetchBike, below }) {
  const box = $('menu'), choices = [...box.querySelectorAll('[data-sound]')];
  const keep = { get: () => { try { return localStorage.getItem('sound'); } catch { return null; } }, set: v => { try { localStorage.setItem('sound', v); } catch {} } };
  const show = () => { for (const b of choices) b.setAttribute('aria-pressed', b.dataset.sound === sound.mode); $('now').textContent = clock.text(); };
  const menu = {
    get open() { return !box.hidden; },
    toggle(on = box.hidden) { const busy = shift.haunt.on || shift.stalker.on || below(); $('haunt').disabled = $('stalk').disabled = busy; box.hidden = !on; document.body.classList.toggle('paused', on); show(); if (on) $('resume').focus({ preventScroll: true }); else document.activeElement?.blur(); sound.tap(); },
  };
  if (MODES.includes(keep.get())) sound.setMode(keep.get());
  $('pause').addEventListener('click', () => menu.toggle(true));
  $('resume').addEventListener('click', () => menu.toggle(false));
  for (const b of choices) b.addEventListener('click', () => { sound.setMode(b.dataset.sound); keep.set(sound.mode); show(); sound.tap(); });
  // Skipping ahead also ends the three practice customers, so the regulars can show up right away
  $('hour').addEventListener('click', () => { clock.skipHour(); shift.skipLessons(); show(); sound.tap(); });
  $('fetch').addEventListener('click', () => { fetchBike(); menu.toggle(false); sound.tap(); });
  // For trying out the night without waiting for the 50/50 chance
  $('haunt').addEventListener('click', () => { if (shift.haunt.begin()) menu.toggle(false); });
  // This one needs the dark, so by day the clock jumps to midnight
  $('stalk').addEventListener('click', () => { if (clock.hour > 3 && clock.hour < 21) { if (clock.hour > 12) clock.day++; clock.hour = 0; } shift.skipLessons(); if (shift.stalker.begin()) menu.toggle(false); });
  return menu;
}
