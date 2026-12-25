// Touch: left side is a joystick, right side looks around. Keyboard and mouse work too.
import { scale } from './scale.js';

export function makeInput(surface, stick, knob, jumpButton, sprintButton, trickButton) {
  const move = { x: 0, y: 0 }, look = { x: 0, y: 0 }, keys = new Set();
  const reach = () => Math.max(44, 62 * scale.ui);   // how far the thumb goes for full speed
  let stunt = false, grip = null, hop = false, hold = null, dash = false, idle = 0;   // jump was pressed, the sprint button is on, seconds standing still
  const setDash = on => { dash = on; sprintButton.setAttribute('aria-pressed', on); };
  const live = () => { const { classList } = document.body; return classList.contains('playing') && !classList.contains('working') && !classList.contains('pooling') && !classList.contains('paused'); };
  let moveId = null, lookId = null, cx = 0, cy = 0, lx = 0, ly = 0;

  const rest = () => { moveId = null; move.x = move.y = 0; stick.removeAttribute('style'); stick.classList.remove('on'); knob.style.transform = ''; };
  const letGo = () => { rest(); lookId = null; keys.clear(); hop = stunt = false; hold = grip = null; setDash(false); };

  // These work the moment a finger lands, also while other fingers move and look
  const press = (button, fn) => button.addEventListener('pointerdown', e => { e.preventDefault(); if (live()) fn(e); });
  press(jumpButton, e => { hop = true; hold = e.pointerId; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === hold) hold = null; if (e.pointerId === grip) grip = null; });
  press(trickButton, e => { stunt = true; grip = e.pointerId; });
  press(sprintButton, () => { idle = 0; setDash(!dash); });

  surface.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType !== 'mouse' && e.clientX < innerWidth / 2 && !api.free) {
      if (moveId !== null) return;
      moveId = e.pointerId; cx = e.clientX; cy = e.clientY;
      stick.style.left = cx / scale.ui + 'px'; stick.style.top = cy / scale.ui + 'px'; stick.style.bottom = 'auto';
      stick.classList.add('on');
    } else {
      if (lookId !== null) return;
      lookId = e.pointerId; lx = e.clientX; ly = e.clientY;
    }
    try { surface.setPointerCapture(e.pointerId); } catch {}
  });
  surface.addEventListener('pointermove', e => {
    if (e.pointerId === moveId) {
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const REACH = reach(), far = Math.hypot(dx, dy), k = far > REACH ? REACH / far : 1;
      dx *= k; dy *= k;
      knob.style.transform = `translate(${dx / REACH * 62}px,${dy / REACH * 62}px)`;
      const push = Math.min(1, far / REACH), live = push < 0.12 ? 0 : 1 / REACH;
      move.x = dx * live; move.y = dy * live;
    } else if (e.pointerId === lookId) {
      look.x += e.clientX - lx; look.y += e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
    }
  });
  const end = e => { if (e.pointerId === moveId) rest(); else if (e.pointerId === lookId) lookId = null; };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) surface.addEventListener(n, end);
  surface.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    keys.add(e.code); if (e.code === 'KeyF' && !e.repeat && live()) stunt = true;
    if (e.code === 'Space' && live()) { e.preventDefault(); if (!e.repeat) hop = true; }   // and never presses a button by accident
  });
  addEventListener('keyup', e => { if (e.code === 'Space' && live()) e.preventDefault(); });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', () => document.hidden && letGo());

  const api = {
    free: false, drop: letGo,   // free: every finger looks around, there is no joystick
    // Where the player wants to go. Length 0 to 1.
    direction() {
      const on = (...c) => c.some(k => keys.has(k)) ? 1 : 0;
      const x = move.x + on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft');
      const y = move.y + on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp');
      const n = Math.max(1, Math.hypot(x, y));
      return { x: x / n, y: y / n };
    },
    // Hold Shift, or tap the button once. The button goes off again after standing still for a moment
    get sprint() { return dash || keys.has('ShiftLeft') || keys.has('ShiftRight'); },
    rest(dt) { const d = this.direction(); idle = Math.hypot(d.x, d.y) > 0.1 ? 0 : idle + dt; if (dash && idle > 1.5) setDash(false); },
    get held() { return hold !== null || keys.has('Space'); },
    takeTrick() { const t = stunt; stunt = false; return t; }, get gripping() { return grip !== null || keys.has('KeyF'); },
    takeJump() { const h = hop; hop = false; return h; },
    takeLook() { const r = { x: look.x, y: look.y }; look.x = look.y = 0; return r; },
  };
  return api;
}
