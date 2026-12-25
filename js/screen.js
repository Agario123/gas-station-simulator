// Words on top of the 3D view: notes, speech bubbles, the action button and the money count.
import * as THREE from './three.js';
import { scale } from './scale.js';

export function makeScreen({ $, camera }) {
  const at = new THREE.Vector3(), notes = new Map(), bubbles = new Map();
  const place = p => { at.set(p.x, p.y, p.z).project(camera); return { x: (at.x + 1) / 2 * innerWidth, y: (1 - at.y) / 2 * innerHeight, behind: at.z > 1 }; };
  let label = '';
  return {
    place,
    // key: a new note with the same key replaces the old one
    notify(text, key = text) {
      notes.get(key)?.remove();
      const el = document.createElement('div'); el.textContent = text; $('notes').append(el); notes.set(key, el);
      while ($('notes').children.length > 3) $('notes').firstChild.remove();
      setTimeout(() => { el.remove(); if (notes.get(key) === el) notes.delete(key); }, 6500);
    },
    till({ sales, tips, served, fines, repairs, damage, stolen, waste }, broken, closed) {
      const dollars = c => (c < 0 ? '-$' : '$') + (Math.abs(c) / 100).toFixed(2);
      $('till').textContent = (closed ? 'Be back soon! · ' : '') + `Sales ${dollars(sales)} · Served ${served}` + (tips ? ` · Tips ${dollars(tips)}` : '') + (fines ? ` · Fines ${dollars(fines)}` : '') + (repairs ? ` · Repairs ${dollars(repairs)}` : '') + (waste ? ` · Propane lost ${dollars(waste)}` : '') + (damage ? ` · Broken bottles ${dollars(damage)}` : '') + (stolen ? ` · Stolen ${dollars(stolen)}` : '') + (broken ? ` · Broken: ${broken}` : '');
    },
    // The things from Danny. Tap one to use it
    pocket(keys, items, use) {
      $('pocket').replaceChildren(...keys.map(key => { const b = document.createElement('button'); b.textContent = items[key].name; b.addEventListener('click', () => use(key)); return b; }));
    },
    button(text = '') { if (text === label) return; label = text; $('act').hidden = !text; $('act').textContent = text; },
    bubbles(visitors, player, busy, spot) {
      for (const [v, el] of bubbles) if (!visitors.includes(v)) { el.remove(); bubbles.delete(v); }
      for (const v of visitors) {
        let el = bubbles.get(v);
        const show = !v.gone && v !== busy && v.words && v.until > (v.clock?.() ?? 0) && Math.hypot(v.x - player.x, v.z - player.z) < (v.loud ?? 12);
        const p = show && place(spot.set(v.x, v.y + 1.98 * (v.person.size ?? 1) + (v.c.look.hat ? 0.1 : 0), v.z));
        if (!show || p.behind) { if (el) el.hidden = true; continue; }
        if (!el) { el = document.createElement('div'); el.className = 'bubble'; $('bubbles').append(el); bubbles.set(v, el); }
        el.hidden = false;
        if (el.said !== v.words) { el.said = v.words; el.innerHTML = '<b></b><span></span>'; el.firstChild.textContent = v.name; el.lastChild.textContent = v.words; }
        const k = scale.ui, half = 125 * scale.text; el.style.transform = `translate(${(Math.max(half, Math.min(innerWidth - half, p.x)) / k).toFixed(1)}px,${(Math.max(150 * k, p.y) / k).toFixed(1)}px) translate(-50%,-100%)`;
      }
    },
  };
}
