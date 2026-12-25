// How big everything on the screen is. All of it sits in #ui, which is laid out larger or smaller and then scaled to fit, so the corners stay the corners.
// size: buttons, gauges and panels. text: messages, speech bubbles and the money line. Both are 1 on a big screen.
const $ = id => document.getElementById(id), KEY = 'screen-size', LOW = 0.5, HIGH = 1.3;
const keep = (() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } })();
const fits = v => Number.isFinite(v) ? Math.max(LOW, Math.min(HIGH, v)) : null;
let mine = { size: fits(keep.size), text: fits(keep.text) }, rules = null;

// What suits this screen when you have not picked anything
const auto = () => { const short = Math.min(innerWidth, innerHeight), k = Math.max(0.7, Math.min(1, short / 460)); return { size: k, text: Math.max(0.7, k * 0.95) }; };

export const scale = { ui: 1, text: 1, set(what, v) { mine[what] = fits(v); save(); apply(); }, reset() { mine = { size: null, text: null }; save(); apply(); } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch {} };

function apply() {
  const a = auto(); scale.ui = mine.size ?? a.size; scale.text = mine.text ?? a.text;
  const { style } = document.documentElement; style.setProperty('--ui', scale.ui.toFixed(3)); style.setProperty('--m', (scale.text / scale.ui).toFixed(3));
  // The layouts for narrow and low screens look at the room there is after scaling. Rules that start with 'screen' are for the menus, which do not scale
  rules ??= [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).filter(r => r.media && /^\(max-(width|height)/.test(r.media.mediaText)).map(r => [r, r.media.mediaText]);
  for (const [r, text] of rules) { const now = text.replace(/([\d.]+)px/, (_, n) => (n * scale.ui).toFixed(1) + 'px'); if (r.media.mediaText !== now) r.media.mediaText = now; }
  for (const [id, v] of [['size-ui', scale.ui], ['size-text', scale.text]]) { $(id).value = Math.round(v * 100); $(id + '-n').textContent = Math.round(v * 100) + '%'; }
}
$('size-ui').addEventListener('input', e => scale.set('size', e.target.value / 100));
$('size-text').addEventListener('input', e => scale.set('text', e.target.value / 100));
$('size-auto').addEventListener('click', () => scale.reset());
addEventListener('resize', apply); apply();
