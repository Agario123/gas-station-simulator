// The pause menu. While it is open the game stands still, but the sky still follows the clock.
import { makeClock } from './clock.js';
import { cleanName } from './maker.js';

const MODES = ['all', 'effects', 'off'];

export function makeMenu({ $, stunts, closed, saves, save, trevor, maker, clock, shift, sound, fetchBike, below }) {
  const box = $('menu'), choices = [...box.querySelectorAll('[data-sound]')];
  const keep = { get: () => { try { return localStorage.getItem('sound'); } catch { return null; } }, set: v => { try { localStorage.setItem('sound', v); } catch {} } };
  const show = () => { for (const b of choices) b.setAttribute('aria-pressed', b.dataset.sound === sound.mode); $('now').textContent = clock.text(); const n = closed.left(); $('closed').textContent = closed.on ? 'Open up' : 'Be back soon!'; $('closed').setAttribute('aria-pressed', closed.on); $('closed-note').textContent = shift.haunt.on || shift.stalker.on ? 'Not while something is hunting you' : !closed.on ? 'No customers or night scares, so you can look around' : n ? `Closed. ${n} still here, finishing up` : 'Closed. No customers, no scares'; };
  const tabs = [...box.querySelectorAll('[role=tab]')], playing = () => document.body.classList.contains('playing');
  const tab = name => { for (const t of tabs) { t.setAttribute('aria-selected', t.dataset.tab === name); $(t.dataset.tab).hidden = t.dataset.tab !== name; } if (name === 'saves') list(); if (name === 'book') notebook(); };
  const about = d => d?.clock ? `${makeClock(d.clock).text()} · Sales $${((d.totals?.sales ?? 0) / 100).toFixed(2)}` : d ? 'New game, not started yet' : 'Empty';

  // ---- The notebook: what you know about Trevor. The words come from data/trevor.js ----
  function notebook() {
    const { state, clues, errands, backseat, errand } = trevor, known = clues.filter(c => state.clues.includes(c.key)).length;
    $('book').innerHTML = `<div class="counts"><p><b>${Math.min(state.done, errands.length)} of ${errands.length}</b><span>errands for Trevor</span></p><p><b>${state.seen.length} of ${backseat.length}</b><span>things in his back seat</span></p><p><b>${known} of ${clues.length}</b><span>clues</span></p></div>`
      + (errand ? `<p class="hint"><b>Right now:</b> ${errand.item} for ${errand.place}.</p>` : '') + '<h3>Who is Trevor?</h3><ul class="recipes">'
      + clues.map(c => state.clues.includes(c.key) ? `<li><b>${c.title}</b><span>${trevor.words(c.text)}</span></li>` : `<li class="none"><b>???</b><span>${c.hint}</span></li>`).join('') + '</ul>'
      + (state.seen.length ? `<h3>Seen in the back seat</h3><p class="hint">${backseat.filter(b => state.seen.includes(b.key)).map(b => b.name).join(', ')}</p>` : '');
  }

  // ---- The save files ----
  let asking = 0, words = '';   // asking: the save file that is about to be erased
  function list() {
    const hunted = shift.haunt.on || shift.stalker.on;
    $('files-list').innerHTML = saves.slots.map(n => {
      const d = saves.read(n) ?? (n === saves.slot ? saves.data : null), mine = n === saves.slot, button = (act, text, off) => `<button data-act="${act}" data-slot="${n}"${off ? ' disabled' : ''}>${text}</button>`;
      const does = asking === n ? button('erase', 'Yes, erase it') + button('no', 'Keep it')
        : !d && !mine ? button('erase', 'New game')
        : (mine ? playing() ? button('save', 'Save now', hunted) : '' : button('load', 'Load')) + (d ? button('ask', 'New game') : '');
      return `<li${mine ? ' class="mine"' : ''}><p><b>Save ${n}${mine ? ' (this game)' : ''}${d?.me?.name ? ' · ' + (cleanName(d.me.name) || 'Slade') : ''}</b><span>${asking === n ? 'Erase this save and start again from Day 1?' : about(d)}</span></p><div>${does}</div></li>`;
    }).join('');
    $('files-note').textContent = words || (hunted && playing() ? 'You can\'t save while something is hunting you.' : 'The game also saves by itself while you play. Saves stay on this device, in this browser.');
  }
  $('files-list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const n = Number(b.dataset.slot), act = b.dataset.act; sound.tap(); asking = 0; words = '';
    if (act === 'ask') asking = n;
    if (act === 'save') words = save() ? 'Saved.' : 'This browser would not let the game save.';
    if (act === 'load' || act === 'erase') { if (n !== saves.slot) save(); if (saves.open(n, act === 'erase')) return; words = 'This browser would not let the game save.'; }
    list(); $('files-list').querySelector(`[data-slot="${n}"]`)?.focus({ preventScroll: true });
  });
  for (const t of tabs) t.addEventListener('click', () => { asking = 0; words = ''; tab(t.dataset.tab); sound.tap(); });
  $('files').addEventListener('click', () => { menu.toggle(true); tab('saves'); });

  const menu = {
    about,
    get open() { return !box.hidden; },
    toggle(on = box.hidden) { const busy = shift.haunt.on || shift.stalker.on || below(); $('haunt').disabled = $('stalk').disabled = busy || !playing(); $('hour').disabled = $('fetch').disabled = !playing(); $('closed').disabled = !playing() || shift.haunt.on || shift.stalker.on; if (on) { save(); $('stunts').textContent = stunts(); asking = 0; words = ''; tab('settings'); box.querySelector('h2').textContent = playing() ? 'Paused' : 'Menu'; $('resume').textContent = playing() ? 'Resume' : 'Close'; } box.hidden = !on; document.body.classList.toggle('paused', on); show(); if (on) $('resume').focus({ preventScroll: true }); else document.activeElement?.blur(); sound.tap(); },
  };
  if (MODES.includes(keep.get())) sound.setMode(keep.get());
  $('pause').addEventListener('click', () => menu.toggle(true));
  $('resume').addEventListener('click', () => menu.toggle(false));
  for (const b of choices) b.addEventListener('click', () => { sound.setMode(b.dataset.sound); keep.set(sound.mode); show(); sound.tap(); });
  // Skipping ahead also ends the three practice customers, so the regulars can show up right away
  $('hour').addEventListener('click', () => { clock.skipHour(); shift.skipLessons(); show(); sound.tap(); });
  $('closed').addEventListener('click', () => { closed.flip(); show(); sound.chime(); });
  $('mirror').addEventListener('click', () => { menu.toggle(false); maker.show(); });
  $('fetch').addEventListener('click', () => { fetchBike(); menu.toggle(false); sound.tap(); });
  // For trying out the night without waiting for the 50/50 chance
  $('haunt').addEventListener('click', () => { if (shift.haunt.begin()) menu.toggle(false); });
  // This one needs the dark, so by day the clock jumps to midnight
  $('stalk').addEventListener('click', () => { if (clock.hour > 3 && clock.hour < 21) { if (clock.hour > 12) clock.day++; clock.hour = 0; } shift.skipLessons(); if (shift.stalker.begin()) menu.toggle(false); });
  return menu;
}
