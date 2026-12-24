// The wine aisle, the stand-alone drink coolers, the soda bar and the supply closet.
// Made-up names and colors only, no real brands. Used by layout files just like props.js.
import { deco, glow, F, stripe, rackBays } from './props.js';

// ---------- Bottles and cans. A color is 'main/label/cap' ----------
const shapes = {
  can: ([c, top = '#c3c8cc']) => [[0.032, 0], [0.032, 0.125, c], [0.026, 0.138, top]],
  tall: ([c, top = '#c3c8cc']) => [[0.034, 0], [0.034, 0.05, c], [0.034, 0.1, top], [0.034, 0.165, c], [0.027, 0.18, '#c3c8cc']],
  slim: ([c, top = '#c3c8cc']) => [[0.026, 0], [0.026, 0.07, c], [0.026, 0.155, top], [0.021, 0.167, '#c3c8cc']],
  soda: ([c, label = '#f3f1ea', cap = c]) => [[0.035, 0], [0.035, 0.07, c], [0.035, 0.125, label], [0.014, 0.2, c], [0.015, 0.225, cap]],
  sport: ([c, label = '#f3f1ea', cap = c]) => [[0.037, 0], [0.037, 0.045, c], [0.037, 0.125, label], [0.026, 0.175, c], [0.026, 0.21, cap]],
  wine: ([c, label = '#efe9dc', cap = c]) => [[0.039, 0], [0.039, 0.04, c], [0.039, 0.125, label], [0.039, 0.19, c], [0.015, 0.235, c], [0.016, 0.31, cap]],
  bubbly: ([c, label = '#efe9dc', cap = c]) => [[0.045, 0], [0.045, 0.04, c], [0.045, 0.12, label], [0.043, 0.16, c], [0.017, 0.24, cap], [0.021, 0.31, cap]],
  jug: ([c, label = '#2a3f8c', cap = c]) => [[0.085, 0], [0.085, 0.07, c], [0.087, 0.15, label], [0.085, 0.19, c], [0.03, 0.26, c], [0.032, 0.285, cap]],
};
const gaps = { can: 0.075, tall: 0.08, slim: 0.063, soda: 0.084, sport: 0.087, wine: 0.098, bubbly: 0.112, jug: 0.19 };
export const vessel = (b, type, color, x, y, z, how) => b.round(x, y, z, shapes[type](color.split('/')), how);

// One shelf: a list of [type, colors, share of the shelf]. each = how many of one color stand together
function row(b, plan, y, z, width, { back = 0, each = 2 } = {}) {
  let x = -width / 2;
  for (const [type, colors, share = 1] of plan) {
    const w = width * share, n = Math.max(1, Math.floor(w / gaps[type]));
    for (let i = 0; i < n; i++) {
      const c = colors[Math.floor(i / each) % colors.length], px = x + (i + 0.5) * w / n;
      vessel(b, type, c, px, y, z);
      if (back) vessel(b, type, c, px, y, z - back, { sides: 1 });
    }
    x += w;
  }
}
const tag = (b, x, y, z, c = '#f7f5ee') => b.box(x, y, z, 0.07, 0.035, 0.006, c, deco);
const bow = (b, x, y, z, c, c2) => { for (const s of [-1, 1]) { b.blob(x + s * 0.06, y, z, 0.06, 0.04, 0.02, c, { detail: 0 }); b.box(x + s * 0.03, y - 0.13, z, 0.035, 0.12, 0.01, c2, deco); } b.blob(x, y, z + 0.01, 0.025, 0.025, 0.02, c2, { detail: 0 }); };

// ---------- What is in each cooler, top shelf first ----------
const stock = {
  mead: [
    [['wine', ['#7a2f3c/#f1e6c8/#d9b44a', '#b98a2c/#f6efd8/#1d1e22'], 0.5], ['bubbly', ['#24402c/#efe2b0/#d4a83c', '#1d2a22/#f3f1ea/#c9ccd0'], 0.5]],
    [['wine', ['#d08a2c/#1d1e22/#d9b44a', '#6d1f3c/#f1e6c8/#1d1e22'], 0.5], ['bubbly', ['#d58a94/#f7e9ea/#e3a9b0', '#24402c/#d9672e/#d9672e'], 0.5]],
    [['soda', ['#c99a2c/#f6efd8/#1d1e22', '#8a2c4a/#f2d7df/#1d1e22'], 0.5], ['wine', ['#c9c56a/#f7f5ea/#e3cf4a', '#9fb46a/#ffffff/#3f8f5a'], 0.5]],
    [['soda', ['#4a2618/#e2b43c/#e2b43c', '#3a1d14/#d9672e/#1d1e22'], 0.5], ['wine', ['#d8c98a/#2b4a7a/#2b4a7a', '#c9c56a/#f7f5ea/#d9b44a'], 0.5]],
    [['can', ['#e9b52c/#1d1e22', '#8a3a5a/#f1e6c8', '#5a7a3c/#f1e6c8'], 0.5], ['wine', ['#3a1520/#efe9dc/#7a1f2c', '#1f2a22/#efe9dc/#1d1e22'], 0.5]]],
  singles: [
    [['tall', ['#2f56b8/#f2f2ee', '#c4252b/#f2f2ee', '#f2f2ee/#2446a0', '#2f7a3c/#e9d23a', '#1d1e22/#e0672a', '#c79a35/#f3ecd2']]],
    [['tall', ['#e8d72c/#1d1e22', '#e0672a/#f2f2ee', '#7a4ab0/#e8d72c', '#55b7cf/#f2f2ee', '#d9508a/#f2f2ee', '#3b8f4c/#f2f2ee']]],
    [['tall', ['#1d1e22/#c9a24a', '#2446a0/#c9ccd0', '#b8242e/#e9d23a', '#eceae2/#2f6e4c', '#3fa9b5/#f2f2ee', '#e2cf4a/#c4252b']]],
    [['tall', ['#5fae3c/#1d1e22', '#d9433f/#e8d72c', '#c9ccd0/#2a4a9a', '#6d2f7a/#f2f2ee', '#e9b52c/#7a3a1a', '#24407f/#c4252b']]],
    [['tall', ['#f2f2ee/#c4252b', '#2f7a3c/#f2f2ee', '#8a2c2c/#e9d9b0', '#2f8fb0/#e8d72c', '#e08a3c/#1d1e22', '#1d1e22/#5fae3c']]]],
  cola: [
    [['can', ['#c4202b/#f2f2ee', '#c9ccd0/#c4202b', '#1d1e22/#c4202b'], 0.5], ['can', ['#2f8f4a/#e8d72c', '#7a1f2c/#f2f2ee', '#e0762a/#f2f2ee'], 0.5]],
    [['soda', ['#2a1410/#c4202b/#c4202b', '#2a1410/#c4202b/#c4202b', '#2a1410/#d8dadc/#d8dadc'], 0.5], ['soda', ['#2a1410/#1d1e22/#c4202b', '#3f9a4c/#2f6fb0/#2f8f4a'], 0.5]],
    [['soda', ['#e8842a/#f2f2ee/#e8842a', '#6a3a9a/#d9c4ec/#6a3a9a', '#3fa04c/#e8d72c/#3fa04c'], 0.5], ['soda', ['#4a1a1e/#a8242e/#7a1f2c', '#d94a5a/#f2f2ee/#d94a5a'], 0.5]],
    [['sport', ['#d9343f/#1d1e22/#1d1e22', '#3a7fd0/#1d1e22/#1d1e22', '#e8842a/#1d1e22/#1d1e22'], 0.5], ['sport', ['#d9508a/#f2f2ee/#f2f2ee', '#7a3ab0/#f2f2ee/#f2f2ee', '#e8c43a/#f2f2ee/#f2f2ee'], 0.5]],
    [['soda', ['#a9dbe6/#2aa3b0/#2aa3b0', '#a9d3ec/#2a6fc0/#f2f2ee'], 0.5], ['soda', ['#b9dff0/#2a5fc0/#2a5fc0', '#b7e3e0/#1f8f8f/#f2f2ee'], 0.5]]],
  tea: [
    [['tall', ['#1d1e22/#5fae3c', '#f2f2ee/#c9ccd0', '#2446a0/#e8d72c', '#c4252b/#1d1e22'], 0.5], ['can', ['#2446a0/#f2f2ee', '#1d1e22/#2446a0', '#6a2f4a/#f2f2ee'], 0.5]],
    [['soda', ['#7a5236/#efe2cc/#3f6e3c', '#4a2f22/#c9a24a/#c9a24a', '#c9a88a/#efe2cc/#7a3a2a'], 0.5], ['soda', ['#20120f/#2446a0/#2446a0', '#20120f/#1d1e22/#1d1e22'], 0.5]],
    [['soda', ['#b5652a/#2f6e4c/#1d1e22', '#a8481f/#e8d72c/#e8d72c', '#c97a3a/#d9508a/#1d1e22'], 0.5], ['soda', ['#6fd03a/#1d1e22/#4fae2c', '#3a7fe0/#1d1e22/#2446a0', '#8a3ac0/#1d1e22/#6a2f9a'], 0.5]],
    [['sport', ['#e8842a/#d8dadc/#e0672a', '#3aa0e0/#d8dadc/#2f6fd0', '#c4303a/#d8dadc/#c4303a'], 0.5], ['soda', ['#e8c43a/#f2f2ee/#e8c43a', '#3f9a4c/#f2f2ee/#2f7a3c'], 0.5]],
    [['sport', ['#d8e84a/#d8dadc/#e0672a', '#e9eef0/#d8dadc/#3a7fd0', '#7a4ac0/#d8dadc/#e0672a'], 0.5], ['soda', ['#bfe0f0/#2f62b8/#f2f2ee', '#c9e6f2/#1f8fc0/#2f62b8'], 0.5]]],
  corner: [
    [['can', ['#c9ccd0/#2f62b8', '#2f8f4a/#c9ccd0', '#3a241c/#c9ccd0', '#c4303a/#5fae3c'], 0.66], ['soda', ['#3a7fe0/#d9508a/#2446a0'], 0.34]],
    [['tall', ['#dfe6e8/#3fa9b5', '#d9606a/#f2f2ee', '#3a241c/#c9ccd0'], 0.72], ['tall', ['#2f8fd0/#f2f2ee'], 0.28]],
    [['tall', ['#2f8f4a/#c9a24a', '#eceae2/#1d1e22', '#1d1e22/#c9a24a', '#eceae2/#c9a24a'], 1]],
    [['sport', ['#e8508a/#f2d7e2/#f2f2ee', '#d9606a/#f2d7e2/#f2f2ee'], 0.5], ['tall', ['#e0762a/#f2f2ee', '#2f8f4a/#f2f2ee'], 0.5]],
    [['soda', ['#ec9a2c/#f3c84a/#7a3a1a', '#ec9a2c/#f3c84a/#7a3a1a', '#dbe86a/#b5d334/#c9d82c'], 0.7], ['soda', ['#3a1510/#c4303a/#c9a24a'], 0.3]]],
  energy: [
    [['slim', ['#2446a0/#c9ccd0', '#2446a0/#c9ccd0', '#7fb8e0/#f2f2ee']]], [['slim', ['#2446a0/#c9ccd0', '#c9ccd0/#2f62b8', '#c4303a/#f2f2ee']]],
    [['slim', ['#e8c43a/#f2f2ee', '#d9508a/#f2f2ee', '#3fa9b5/#f2f2ee']]], [['slim', ['#e0672a/#f2f2ee', '#6a3a9a/#f2f2ee', '#2446a0/#c9ccd0']]],
    [['slim', ['#2446a0/#c9ccd0', '#2f8f4a/#f2f2ee', '#c9ccd0/#2446a0']]]],
};
rackBays.boxwine = [[['case', ['#d9606a', '#eceae2', '#4f86c4', '#e9b52c'], 1]], [['case', ['#eceeee', '#c8385a', '#eceeee', '#5d4bb0', '#eceeee', '#5a9a4c'], 1]], [['case', ['#b23a86', '#e9b52c', '#3f8f8a', '#c8385a'], 1]], [['case', ['#26282c', '#2f3238'], 1]], [['case', ['#26282c', '#3a1520'], 1]]];

// The lit inside of a cooler with shelves behind glass. The front is toward +z
function coolerInside(b, name, { w, y, h, z, sliding, doors = 1 }) {
  const shelves = stock[name], step = h / shelves.length;
  b.box(0, y, z - 0.33, w, h, 0.02, '#e9f3f5', glow);
  shelves.forEach((plan, r) => {
    const sy = y + (shelves.length - 1 - r) * step + 0.014;
    b.box(0, sy - 0.014, z - 0.17, w, 0.012, 0.3, '#f4f7f7', deco);
    row(b, plan, sy, z - 0.085, w - 0.05, { back: 0.13 });
    for (let i = 0; i < w / 0.22 - 1; i++) tag(b, -w / 2 + 0.14 + i * 0.22, sy - 0.03, z - 0.018, i % 4 === r % 4 ? '#f3dc3a' : undefined);
  });
  for (let i = 0; i <= doors; i++) b.box(-w / 2 + i * w / doors, y, z - 0.05, 0.022, h, 0.022, '#ffffff', glow);
  b.box(0, y, z, w, h, 0.012, '#dff0f3', { look: 'glass', solid: false });
  for (let i = 0; i < doors; i++) {
    const x = -w / 2 + (i + 0.5) * w / doors, dw = w / doors, zz = z + (sliding && i ? 0.035 : 0.015);
    for (const s of [-1, 1]) b.box(x + s * (dw / 2 - 0.02), y, zz, 0.045, h, 0.03, '#17181b', deco);
    for (const yy of [y - 0.02, y + h - 0.03]) b.box(x, yy, zz, dw, 0.05, 0.03, '#17181b', deco);
    b.box(x + (doors > 1 ? (i ? -1 : 1) : 1) * (dw / 2 - 0.055), y + h * 0.35, zz + 0.03, 0.022, h * 0.34, 0.03, '#3a3d42', deco);
  }
}

export const drinkProps = {
  // ---------- The four big two-door coolers ----------
  drinkcooler(b, t) {
    const w = t.w, H = 2.24, D = 0.72;
    b.collide(0, F, 0, w, H, D);
    b.box(0, F + 0.07, -0.2, w, H - 0.07, 0.32, '#17181b', deco);
    for (const s of [-1, 1]) b.box(s * (w / 2 - 0.02), F + 0.07, 0.15, 0.04, H - 0.07, 0.4, '#17181b', deco);
    b.box(0, F + 0.07, 0.15, w - 0.08, 0.31, 0.38, '#17181b', deco); b.box(0, F + 1.88, 0.15, w - 0.08, H - 1.88, 0.4, '#17181b', deco);
    for (let i = 0; i < 6; i++) b.box(0, F + 0.11 + i * 0.043, 0.345, w - 0.14, 0.018, 0.014, '#3a3d42', deco);
    for (const x of [-1, 1]) for (const z of [-0.26, 0.26]) b.box(x * (w / 2 - 0.09), F, z, 0.05, 0.07, 0.07, '#2a2c31', deco);
    coolerInside(b, t.stock, { w: w - 0.08, y: F + 0.4, h: 1.47, z: 0.335, doors: 2, sliding: t.sliding });
    b.picture(0, F + 2.06, 0.353, w - 0.03, 0.33, (g, W, H2) => {
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const words = (s, x, y, size, c, font = '800') => { g.fillStyle = c; g.font = `${font} ${size * H2}px Overpass, Arial, sans-serif`; g.fillText(s, x * W, y * H2); };
      const fill = (...c) => { const q = g.createLinearGradient(0, 0, W, 0); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); g.fillStyle = q; g.fillRect(0, 0, W, H2); };
      if (t.stock === 'mead') {
        fill('#17181b', '#17181b');
        for (let i = 0; i < 5; i++) {
          const x = W * (0.14 + i * 0.18), y = H2 / 2, R = H2 * 0.42; g.beginPath();
          for (let k = 0; k < 6; k++) g.lineTo(x + R * Math.cos(k * Math.PI / 3), y + R * Math.sin(k * Math.PI / 3));
          g.closePath(); g.fillStyle = '#f0b429'; g.fill(); words('MEAD'[i] ?? '★', 0.14 + i * 0.18, 0.54, 0.5, '#17181b');
        }
      } else if (t.stock === 'singles') {
        fill('#f3e9cf', '#f3e9cf'); words('SINGLES', 0.5, 0.36, 0.56, '#c4252b');
        for (const x of [0.2, 0.5, 0.8]) { g.beginPath(); g.moveTo(W * (x - 0.05), H2 * 0.7); g.lineTo(W * (x + 0.05), H2 * 0.7); g.lineTo(W * x, H2 * 0.96); g.fill(); }
      } else if (t.stock === 'cola') {
        fill('#c4202b', '#c4202b', '#b5521f', '#8a4a1e', '#c4202b');
        words('Cola', 0.16, 0.54, 0.56, '#ffffff', 'italic 800'); words('ICE COLD & TASTY', 0.65, 0.54, 0.3, '#ffffff');
      } else {
        fill('#10224f', '#1f4fb0', '#0d1530');
        for (const [r, c] of [[0.4, '#ffffff'], [0.35, '#c4303a'], [0.2, '#2f62b8']]) { g.beginPath(); g.arc(W * 0.17, H2 / 2, H2 * r, 0, 7); g.fillStyle = c; g.fill(); }
        words('FRESH & FIZZY', 0.62, 0.54, 0.36, '#ffffff');
      }
    });
    if (t.top) t.top.forEach((c, i) => { const n = t.top.length, bw = (w - 0.1) / n; b.box((i - (n - 1) / 2) * bw, F + H, -0.03, bw - 0.03, 0.2 + (i % 3) * 0.05, 0.42, c, deco); b.box((i - (n - 1) / 2) * bw, F + H + 0.07, 0.182, bw * 0.5, 0.07, 0.006, '#f3efe2', deco); });
  },

  // ---------- Single-door cooler at the corner, with the water jugs and the little red house ----------
  cornercooler(b) {
    const w = 0.76, H = 1.95, D = 0.72;
    b.collide(0, F, 0, w, H, D);
    b.box(0, F + 0.03, -0.2, w, H - 0.03, 0.32, '#17181b', deco);
    for (const s of [-1, 1]) b.box(s * (w / 2 - 0.02), F + 0.03, 0.15, 0.04, H - 0.03, 0.4, '#17181b', deco);
    b.box(0, F + 0.03, 0.17, w, 0.28, 0.42, '#17181b', deco); b.box(0, F + 1.88, 0.15, w, 0.07, 0.4, '#17181b', deco);
    for (let i = 0; i < 5; i++) b.box(0, F + 0.07 + i * 0.045, 0.385, w - 0.1, 0.016, 0.014, '#34373c', deco);
    coolerInside(b, 'corner', { w: w - 0.08, y: F + 0.34, h: 1.36, z: 0.335 });
    b.sign(0, F + 1.79, 0.352, w - 0.1, 0.19, 'YUKON', { bg: '#7cc4cf', fg: '#25404a' });
    b.picture(w / 2 + 0.004, F + 0.98, 0, 0.68, 1.75, (g, W, H2) => { // icy blue side
      g.fillStyle = '#2f6fc0'; g.fillRect(0, 0, W, H2);
      for (let i = 0; i < 70; i++) { g.fillStyle = ['#5fa3e0', '#1f4f9a', '#9fcdf0', '#3f86d0'][i % 4]; g.beginPath(); g.ellipse((i * 47) % W, (i * 83) % H2, W * 0.09, W * 0.04, i, 0, 7); g.fill(); }
      g.save(); g.translate(W / 2, H2 * 0.45); g.rotate(-Math.PI / 2 - 0.12); g.font = `800 ${W * 0.62}px Overpass, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16356e'; g.fillText('CHILL', 0, 0); g.restore();
    }, { turn: 1, px: 256 });
    for (const [x, z] of [[-0.02, 0.05], [0.18, -0.1], [0.3, 0.08], [0.05, -0.18]]) vessel(b, 'jug', '#d7e6ea/#24407f/#eef3f4', x, F + H, z, { full: true });
    for (let i = 0; i < 16; i++) b.blob(-0.12 + i * 0.03, F + H + 0.03 + (i % 3) * 0.015, 0.2 + (i % 4) * 0.02, 0.05, 0.03, 0.045, i % 2 ? '#234a2c' : '#35653c', { detail: 0 });
    b.box(-0.26, F + H, 0.18, 0.16, 0.1, 0.12, '#a3182a', deco); for (const s of [-1, 1]) b.box(-0.26 + s * 0.035, F + H + 0.035, 0.242, 0.03, 0.035, 0.004, '#ffe9a8', glow);
    b.at(...b.spot(-0.26, 0.18), b.turn + 1); for (const s of [-1, 1]) b.slope(0, 0.15, F + H + 0.17, 0, F + H + 0.09, s * 0.1, 0.025, '#f4f6f7');
  },

  // ---------- Tall silver energy drink cooler by the front door. Glass on the front and on the door side ----------
  energycooler(b) {
    const w = 0.8, H = 1.95, D = 0.74, c = '#9b9ea0';
    b.collide(0, F, 0, w, H, D);
    b.box(0, F + 0.05, -0.355, w, H - 0.05, 0.03, c, deco); b.box(w / 2 - 0.02, F + 0.05, 0, 0.04, H - 0.05, D, c, deco);
    b.box(0, F + 0.05, 0, w, 0.36, D, c, deco); b.box(0, F + H - 0.1, 0, w, 0.1, D, c, deco);
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * 0.34, F, z * 0.3, 0.05, 0.05, 0.05, '#17181b', deco);
    b.box(-w / 2 + 0.02, F + 0.4, -0.33, 0.04, 1.46, 0.05, c, deco); b.box(-w / 2 + 0.02, F + 0.4, 0.34, 0.04, 1.46, 0.05, c, deco);
    coolerInside(b, 'energy', { w: w - 0.09, y: F + 0.42, h: 1.42, z: 0.345 });
    b.box(-w / 2 + 0.01, F + 0.41, 0, 0.01, 1.44, 0.62, '#dff0f3', { look: 'glass', solid: false });
    b.sign(0, F + 0.24, 0.373, 0.5, 0.13, 'ENERGY', { bg: '#1f3f8f' });
    for (let i = 0; i < 4; i++) b.box(w / 2 + 0.003, F + 0.33, 0.22 - i * 0.15, 0.004, 0.09, 0.12, '#d5d7d6', deco);
    // Tilted wire rack of 4-packs, and the elf
    for (let i = 0; i < 4; i++) for (const k of [0, 1]) b.box(-0.27 + i * 0.18, F + H + 0.05 + k * 0.09, 0.14 - k * 0.2, 0.165, 0.18, 0.17, i % 3 === 1 ? '#c3c8cc' : '#2f62b0', deco), b.box(-0.27 + i * 0.18, F + H + 0.1 + k * 0.09, 0.228 - k * 0.2, 0.07, 0.08, 0.004, '#e8eaee', deco);
    for (const y of [0.03, 0.12]) { b.box(0, F + H + y, 0.25, 0.76, 0.012, 0.012, '#17181b', deco); for (const s of [-1, 1]) b.box(s * 0.375, F + H + y + 0.04, 0.05, 0.012, 0.012, 0.4, '#17181b', deco); }
    b.box(-0.3, F + H + 0.32, -0.06, 0.07, 0.11, 0.05, '#c4202b', deco); b.blob(-0.3, F + H + 0.47, -0.06, 0.035, 0.04, 0.035, '#efc7a6'); b.tube(-0.3, F + H + 0.5, -0.06, 0.036, 0.09, '#c4202b', { solid: false, top: 0.004, sides: 6 });
  },

  // ---------- The big double-sided wine shelf. Reds at the register end, whites toward the beer room ----------
  gondola(b, t) {
    const L = t.length, D = 0.84, top = 1.62, step = 0.37;
    b.collide(0, F, 0, L, top, D); b.collide(0, F, 0, L + 0.84, 1.55, 0.86);
    b.box(0, F, 0, L, 0.1, D, '#17181b', deco); b.box(0, F + 0.1, 0, L, top - 0.1, 0.03, '#2c2d32', deco);
    const reds = ['#241318/#efe9dc/#5a1622', '#1f1418/#c9b48a/#1d1e22', '#2a1a22/#f3f1ea/#7a1f2c', '#1d1e22/#8a2432/#8a2432', '#241318/#2a2c31/#c9a24a'];
    const mids = ['#2a1a22/#d9606a/#b03a55', '#1f2d22/#f3f1ea/#2446a0', '#3a1520/#e9d9b0/#c9a24a', '#24303f/#f3f1ea/#c9ccd0'];
    const whites = ['#9fb45a/#f7f5ea/#e8d72c', '#c9c56a/#ffffff/#3f8f5a', '#7f9a4a/#efe9dc/#c9a24a', '#d8c98a/#cfe4ea/#f2f2ee', '#3f6a3c/#f7f5ea/#7fae3c', '#e3b0a4/#ffffff/#d98a94'];
    const n = Math.floor((L - 0.1) / 0.104), [cx, cz] = [b.ox, b.oz], turn = b.turn;
    for (const s of [0, 2]) {
      b.at(cx, cz, turn + s);
      for (let r = 0; r < 5; r++) {
        const y = F + 0.1 + r * step - (r === 4 ? 0.02 : 0);
        if (r) { b.box(0, y - 0.02, 0.21, L, 0.02, 0.4, '#1d1e22', deco); }
        stripe(b, y - 0.03, 0.416, L, 0.035, 0.008, '#c9ccc9');
        for (let i = 0; i < n; i++) {
          const f = s ? 1 - i / n : i / n, g = i >> 1, jitter = ((g * 7 + r * 5 + s) % 9) / 40;
          const list = f + jitter > 0.62 ? reds : f + jitter > 0.42 ? mids : whites;
          const x = (i - (n - 1) / 2) * 0.104, c = list[(g * 3 + r * 2 + s) % list.length];
          vessel(b, 'wine', c, x, y, 0.33);
          if (i % 2 === 0) { vessel(b, 'wine', c, x + 0.05, y, 0.17, { sides: 1 }); tag(b, x + 0.05, y - 0.03, 0.424, (g * 5 + r) % 7 === 0 ? '#f3dc3a' : '#f7f5ee'); }
        }
      }
      // Chalkboards with wooden frames and bows
      const words = s ? ['CHARDONNAY', 'PINOT GRIGIO', 'MERLOT', 'CABERNET'] : ['SAUVIGNON BLANC', 'RED BLENDS', 'PINOT NOIR', 'CABERNET'];
      (s ? words.toReversed() : words).forEach((w, i) => {
        const x = (i - 1.5) * L / 4.1;
        b.box(x, F + 2.0, 0.02, 0.86, 0.32, 0.03, '#9a6b3f', deco); b.sign(x, F + 2.16, 0.038, 0.78, 0.24, w, { bg: '#25282a', fg: ['#f3efe2', '#efb3b8', '#d9e6b0', '#f3d98a'][i] });
        bow(b, x - 0.36, F + 2.33, 0.05, i % 2 ? '#a3182a' : '#c9a24a', i % 2 ? '#1f3d2a' : '#7a1f2c');
      });
    }
    b.at(cx, cz, turn);
    for (const x of [-L / 2 + 0.04, 0, L / 2 - 0.04]) b.box(x, F + top, 0, 0.035, 0.74, 0.035, '#17181b', deco);
    b.box(0, F + 2.33, 0, L, 0.035, 0.035, '#17181b', deco);
    for (const s of [-1, 1]) b.box(s * L / 2, F, 0, 0.03, top, D, '#17181b', deco);

    // Register end: boxed wine, cartons, small packs and big mixers
    b.at(...b.at(cx, cz, turn).spot(L / 2 + 0.02, 0), turn + 1);
    b.box(0, F, 0.2, 0.84, 0.1, 0.4, '#17181b', deco); b.box(0, F + 0.1, 0.01, 0.84, 1.5, 0.02, '#2c2d32', deco);
    for (const s of [-1, 1]) b.box(s * 0.415, F, 0.2, 0.02, 1.4, 0.38, '#17181b', deco);
    const packs = [['#ec9a2c', '#e8d72c', '#ec9a2c', '#e8d72c', '#d9672e'], ['#d9508a', '#c4303a', '#d9508a', '#c4303a'], ['#3f8f5a', '#2aa3a0', '#e8d72c', '#3f8f5a'], ['#d9606a', '#eceae2', '#e9b52c', '#4f86c4'], ['#26282c', '#2f3238', '#26282c', '#2f3238']];
    packs.forEach((list, r) => {
      const y = F + 0.1 + r * 0.34, pw = 0.78 / list.length;
      if (r) b.box(0, y - 0.02, 0.2, 0.82, 0.02, 0.38, '#1d1e22', deco);
      list.forEach((c, i) => {
        const x = (i - (list.length - 1) / 2) * pw;
        if (!r) return vessel(b, 'jug', `${c}/#f3f1ea/#f2f2ee`, x, y, 0.27);
        const h = r > 2 ? 0.27 : 0.17;
        b.box(x, y, 0.24, pw - 0.015, h, 0.24, c, deco); b.box(x, y + 0.05, 0.362, pw * 0.55, h * 0.5, 0.005, r === 4 ? '#c9a24a' : '#f3f1ea', deco);
        if (r < 3) for (const s of [-1, 1]) vessel(b, 'soda', `${c}/${c}/#c9ccd0`, x + s * pw * 0.22, y + 0.03, 0.28);
      });
      tag(b, 0.2, y - 0.03, 0.392, '#f3dc3a');
    });
    b.tube(0.24, F + 1.02, 0.4, 0.075, 0.01, '#f3dc3a', { solid: false, axis: 'z', sides: 8 }); b.sign(0.24, F + 1.095, 0.407, 0.1, 0.05, '$9', { bg: '#f3dc3a', fg: '#c4252b' });

    // Beer room end: cream slatwall over three shelves of sparkling wine
    b.at(...b.at(cx, cz, turn).spot(-L / 2 - 0.02, 0), turn + 3);
    b.box(0, F, 0.03, 0.84, 1.85, 0.04, '#e9e1cb', deco);
    for (let i = 0; i < 7; i++) b.box(0, F + 1.16 + i * 0.1, 0.052, 0.84, 0.012, 0.006, '#b9b09a', deco);
    [['#c9a24a/#f3f1ea/#c9a24a', '#c9ccd0/#2a2c31/#c9ccd0', '#e3a9b0/#f7e9ea/#e3a9b0'], ['#24402c/#efe2b0/#2f8f5a', '#24402c/#d9672e/#d9672e', '#1d2a22/#f3f1ea/#d4a83c'], ['#24402c/#a9dbe6/#2aa3a0', '#d58a94/#f7e9ea/#d9508a', '#1d2a22/#f3f1ea/#c9ccd0']].forEach((c, r) => {
      const y = F + 0.1 + (2 - r) * 0.38;
      b.box(0, y - 0.02, 0.22, 0.82, 0.025, 0.38, '#17181b', deco);
      for (let i = 0; i < 7; i++) for (const k of [0, 1]) vessel(b, 'bubbly', c[(i >> 1) % 3], (i - 3) * 0.114, y + 0.005, 0.32 - k * 0.16, { full: true });
    });
    b.box(0, F, 0.2, 0.84, 0.08, 0.4, '#17181b', deco);
    b.sign(0, F + 1.52, 0.06, 0.56, 0.3, ['SPARKLING', 'WINE'], { bg: '#25282a', fg: '#f3d98a' });
  },

  // Steps of open wine cases under the windows. The wall is the line, the cases are on its right-hand side
  winesteps(b, t) {
    const L = b.along(t.from, t.to), n = Math.floor(L / 0.36), rows = t.rows ?? 3;
    const box = ['#eceae4', '#e9d23a', '#eceae4', '#e39ab0', '#eceae4', '#7a5aa0', '#d8c7a2', '#7fae8a'];
    const wine = ['#6f8f4a/#f7f5ea/#5fae3c', '#c9c56a/#ffffff/#e8d72c', '#e3b0a4/#ffffff/#e08aa0', '#1f2433/#f3f1ea/#2f62b8', '#241318/#f3f1ea/#5d3a8a', '#1f2d22/#efe9dc/#8a2432'];
    b.collide(0, F, rows * 0.165, L, rows * 0.27, rows * 0.33);
    for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) {
      const x = (i - (n - 1) / 2) * 0.36, z = 0.165 + k * 0.33, high = rows - k, c = box[(i * 3 + k) % 8], w = wine[(i * 5 + k * 2) % 6], y = F + (high - 1) * 0.26;
      if (high > 1) b.box(x, F, z, 0.345, y - F, 0.32, box[(i * 3 + k + 3) % 8], deco);
      b.box(x, y, z, 0.34, 0.13, 0.31, c, deco); // open case: low box, bottles standing out of it
      b.box(x, y + 0.03, z + 0.157, 0.2, 0.06, 0.005, w.split('/')[2], deco);
      for (const [dx, dz] of [[-0.11, 0.09], [0, 0.09], [0.11, 0.09], [-0.055, -0.03], [0.07, -0.03]]) vessel(b, 'wine', w, x + dx, y + 0.05, z + dz, { full: k === 0 && dz < 0 });
    }
    for (const [i, s] of (t.prices ?? []).entries()) { const x = (i + 0.5) / t.prices.length * L - L / 2; b.sign(x, F + 0.12, rows * 0.33 + 0.012, 0.3, 0.16, s, { bg: i % 2 ? '#f3dc3a' : 'white', fg: '#c4252b' }); }
  },

  // Glowing window sign that reads right from the street and backward from inside
  neon(b, t) {
    const paint = mirror => (g, W, H) => {
      if (mirror) { g.translate(W, 0); g.scale(-1, 1); }
      g.lineWidth = H * 0.05; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeStyle = t.edge; g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H * 0.86);
      g.font = `800 ${H * 0.56}px Overpass, Arial, sans-serif`; g.lineWidth = H * 0.13; g.strokeStyle = t.color; g.strokeText(t.text, W / 2, H * 0.54, W * 0.84);
      g.fillStyle = '#fff5ee'; g.fillText(t.text, W / 2, H * 0.54, W * 0.84);
    };
    b.picture(0, t.y, 0.004, t.w, t.h, paint(false), { clear: true }); b.picture(0, t.y, -0.004, t.w, t.h, paint(true), { clear: true, turn: 2 });
    for (const s of [-1, 1]) b.box(s * t.w * 0.4, t.y + t.h / 2, 0, 0.008, 2.68 - t.y - t.h / 2, 0.008, '#17181b', deco);
  },

  // Lower smooth ceiling over the window aisle, with warm round lights
  lowceiling(b, t) {
    b.flat(t.points, t.y, '#d9cdb6', { down: true, look: 'glow' });
    b.collide(0.3, t.y, -1, 9.4, 0.3, 1.8);
    for (const [x, z] of t.lights) { b.blob(x, t.y, z, 0.17, 0.012, 0.17, '#f7f3ea', glow); b.blob(x, t.y, z, 0.12, 0.02, 0.12, '#fff0c4', glow); }
  },

  graycart(b) { // rolling cart of boxed wine
    b.collide(0, F, 0, 1.1, 1.6, 0.46);
    for (const x of [-0.53, 0.53]) for (const z of [-0.2, 0.2]) b.box(x, F + 0.08, z, 0.035, 1.55, 0.035, '#8d9296', deco), b.box(x, F, z, 0.04, 0.08, 0.06, '#17181b', deco);
    ['#26282c', '#6a3a9a', '#5a9a4c', '#e9c63a'].forEach((c, r) => {
      const y = F + 0.14 + r * 0.38;
      b.box(0, y - 0.03, 0, 1.08, 0.03, 0.44, '#8d9296', deco);
      for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.17, h = 0.26 + (i * r % 3) * 0.02; b.box(x, y, 0, 0.16, h, 0.36, c, deco); for (const s of [-1, 1]) b.box(x, y + 0.06, s * 0.182, 0.1, 0.12, 0.005, i % 2 ? '#f3f1ea' : '#e3c98a', deco); }
    });
  },
  emblemcases(b) { // black cases with a red mark, bottles standing in the open top ones
    b.collide(0, F, 0, 0.8, 0.85, 0.42);
    for (const x of [-0.2, 0.2]) for (let j = 0; j < 3; j++) {
      b.box(x, F + j * 0.27, 0, 0.385, j === 2 ? 0.16 : 0.26, 0.4, '#1d1e22', deco); for (const s of [-1, 1]) b.box(x + s * 0.194, F + j * 0.27 + 0.02, 0, 0.004, 0.13, 0.36, '#eceae4', deco);
      b.tube(x, F + j * 0.27 + 0.03, 0.202, 0.05, 0.006, '#c4252b', { solid: false, axis: 'z', sides: 3 });
      if (j === 2) for (let i = 0; i < 3; i++) for (const z of [0.1, -0.05]) vessel(b, 'wine', '#1f1418/#c4252b/#c4252b', x + (i - 1) * 0.115, F + 0.6, z);
    }
    b.box(0, F + 0.8, -0.17, 0.5, 0.72, 0.02, '#17181b', deco); b.sign(0, F + 1.18, -0.158, 0.44, 0.6, ['BOLD', 'RED', 'WINE'], { bg: '#17181b', fg: '#e0434a' });
  },
  foamfree(b) { // green cardboard display of brown pulp coolers
    b.collide(0, F, 0, 0.72, 1.3, 0.5);
    b.box(0, F, 0, 0.72, 0.5, 0.5, '#3f7f45', deco); b.box(0, F + 0.5, -0.23, 0.72, 0.9, 0.03, '#3f7f45', deco);
    b.sign(0, F + 1.25, -0.21, 0.66, 0.24, ['SAY NO', 'TO FOAM'], { bg: '#2f6a38', fg: '#f3efe2' }); b.sign(0, F + 0.27, 0.253, 0.6, 0.18, 'ECO COOLERS', { bg: '#3f7f45', fg: '#f3efe2' });
    for (let j = 0; j < 4; j++) { b.box(0, F + 0.5 + j * 0.14, 0.02, 0.6 - j * 0.01, 0.1, 0.38, '#a5825c', deco); b.box(0, F + 0.6 + j * 0.14, 0.02, 0.64, 0.035, 0.42, '#b8946b', deco); }
  },
  wetfloor(b) {
    b.collide(0, F, 0, 0.12, 0.7, 0.1);
    for (const z of [-0.02, 0.02]) b.box(0, F + 0.01, z, 0.3, 0.62, 0.025, '#f0d420', deco);
    for (const s of [-1, 1]) b.box(s * 0.11, F + 0.63, 0, 0.07, 0.08, 0.06, '#f0d420', deco); b.box(0, F + 0.7, 0, 0.29, 0.05, 0.06, '#f0d420', deco);
    b.sign(0, F + 0.36, 0.035, 0.27, 0.42, ['CAUTION', '!', 'WET', 'FLOOR'], { bg: '#f0d420', fg: '#a3281f' });
  },
  stepstool(b) { // folded, leaning on the soda bar
    for (const s of [-1, 1]) for (const z of [0, 0.09]) b.tube(s * 0.19, F, z, 0.014, z ? 0.85 : 1.02, '#eceeee', { solid: false, sides: 6 });
    b.tube(0, F + 1.01, 0, 0.016, 0.4, '#eceeee', { solid: false, axis: 'x', sides: 6 }); b.tube(0, F + 0.84, 0.09, 0.016, 0.4, '#eceeee', { solid: false, axis: 'x', sides: 6 });
    b.box(0, F + 0.14, 0.045, 0.35, 0.3, 0.04, '#54585e', deco); b.box(0, F + 0.5, 0.045, 0.35, 0.3, 0.04, '#54585e', deco);
  },
  thermostat(b, t) { b.box(0, t.y, 0.03, 0.17, 0.15, 0.05, '#f7f7f4', deco); b.box(-0.02, t.y + 0.06, 0.058, 0.08, 0.05, 0.004, '#8fa08a', deco); stripe(b, t.y + 0.15, 0, 0.012, 3.2 - t.y - 0.15, 0.012, '#dcdad4'); },

  // ---------- Soda, coffee, hot dogs ----------
  foodbar(b, t) {
    const L = t.length, y = F + 0.9, x0 = -L / 2, blk = '#1d1c1e';
    b.box(0, F, -0.02, L, 0.86, 0.7, blk); b.box(0, F + 0.86, 0, L + 0.03, 0.04, 0.78, 'metal', deco); b.box(0, F + 0.72, 0.36, L + 0.02, 0.15, 0.02, 'metal', deco);
    for (let i = 0; i < 5; i++) { const x = x0 + (i + 0.5) * L / 5; b.box(x, F + 0.1, 0.335, L / 5 - 0.05, 0.6, 0.012, '#2a292b', deco); }
    // Slanted waste bin
    b.box(x0 + 0.2, F + 0.64, 0.4, 0.36, 0.24, 0.1, 'metal', deco); b.box(x0 + 0.2, F + 0.67, 0.452, 0.28, 0.18, 0.006, '#4a4d50', deco); b.sign(x0 + 0.2, F + 0.866, 0.453, 0.2, 0.035, 'WASTE', { bg: '#c3c6c8', fg: 'black' });
    // Soda machine
    const m = x0 + 0.62, W = 1.05;
    b.collide(m, y, -0.05, W, 0.95, 0.55);
    b.box(m, y, 0, W, 0.1, 0.66, blk, deco); for (let i = 0; i < 5; i++) b.box(m, y + 0.1, 0.12 + i * 0.045, W - 0.1, 0.008, 0.012, '#4a4d50', deco);
    b.box(m, y + 0.1, -0.14, W, 0.85, 0.34, 'steel', deco); b.box(m, y + 0.42, 0.06, W, 0.5, 0.28, 'steel', deco); b.box(m, y + 0.92, -0.03, W + 0.03, 0.05, 0.5, blk, deco);
    b.picture(m, y + 0.72, 0.203, W - 0.04, 0.4, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0d2a86'); q.addColorStop(0.6, '#1f4fc0'); q.addColorStop(1, '#0d2a86'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      const cx = w * 0.24, cy = h / 2, R = h * 0.33; g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
      g.fillStyle = '#ffffff'; g.fillRect(cx - R, cy - R, R * 2, R * 2); g.fillStyle = '#f0a020'; g.fillRect(cx - R, cy - R, R * 2, R * 0.8); g.fillStyle = '#2aa3c0'; g.fillRect(cx - R, cy + R * 0.2, R * 2, R); g.restore();
      g.fillStyle = '#ffffff'; g.font = `800 ${h * 0.48}px Overpass, Arial, sans-serif`; g.textBaseline = 'middle'; g.fillText('soda', w * 0.42, h * 0.54);
    }, { px: 200 });
    b.box(m, y + 0.38, 0.17, W, 0.15, 0.14, blk, deco);
    ['#8fce3a', '#7a1f2c', '#c9ccd0', '#e8d72c', '#6fc0e0', '#e8508a', '#5fae3c', '#2f62b8'].forEach((c, i) => {
      const x = m + (i - 3.5) * 0.112 + (i > 3 ? 0.03 : -0.03);
      b.box(x, y + 0.405, 0.245, 0.09, 0.105, 0.012, c, glow); b.box(x, y + 0.33, 0.2, 0.05, 0.05, 0.05, blk, deco); b.box(x, y + 0.2, 0.17, 0.012, 0.13, 0.03, '#c3c6c8', deco);
    });
    // Cup dispensers, coffee, cups
    for (let i = 0; i < 3; i++) { b.tube(-0.02 + i * 0.2, F + 0.7, 0.4, 0.075, 0.05, '#8d9296', { solid: false, axis: 'z', sides: 12 }); b.blob(-0.02 + i * 0.2, F + 0.775, 0.43, 0.055, 0.055, 0.03, '#d5d8da'); }
    b.box(0.02, y, -0.08, 0.3, 0.42, 0.34, '#2a2c31', deco); b.box(0.02, y + 0.42, -0.06, 0.32, 0.05, 0.36, 'metal', deco); b.box(0.02, y + 0.03, 0.1, 0.24, 0.02, 0.2, '#4a4d50', deco);
    for (const [px, py, pz, lid] of [[0.02, y + 0.05, 0.12, blk], [-0.06, y + 0.47, -0.08, '#e8762a'], [0.12, y + 0.47, -0.08, blk]]) { b.tube(px, py, pz, 0.065, 0.1, '#4b2f22', { solid: false, top: 0.045, sides: 8 }); b.box(px, py + 0.1, pz, 0.08, 0.025, 0.08, lid, deco); b.box(px, py + 0.02, pz + 0.07, 0.02, 0.08, 0.04, lid, deco); }
    for (const x of [0.27, 0.36]) for (let i = 0; i < 2; i++) b.tube(x, y + i * 0.15, 0.05, 0.034, 0.15, i ? '#f3f3f0' : '#e6e6e2', { solid: false, top: 0.04, sides: 8 });
    b.box(0.51, y, -0.02, 0.16, 0.3, 0.3, blk, deco); for (let i = 0; i < 3; i++) b.box(0.51, y + 0.04 + i * 0.09, 0.135, 0.13, 0.05, 0.01, ['#c4303a', '#e9c63a', '#f3f1ea'][i], deco);
    // Hot dog roller
    b.box(0.97, y, 0, 0.66, 0.24, 0.52, 'metal', deco); b.box(0.97, y + 0.24, 0, 0.68, 0.13, 0.5, 'steel', deco); b.box(0.97, y + 0.255, 0.252, 0.62, 0.1, 0.01, '#c4202b', deco);
    for (const x of [0.8, 0.88, 1.12]) b.tube(x, y + 0.285, 0.258, 0.02, 0.02, blk, { solid: false, axis: 'z', sides: 8 });
    for (let i = 0; i < 6; i++) { b.tube(0.97, y + 0.37, -0.18 + i * 0.07, 0.018, 0.6, '#b9bdc0', { solid: false, axis: 'x', sides: 6 }); if (i % 2) for (const x of [0.82, 1.1]) b.tube(x, y + 0.4, -0.215 + i * 0.07, 0.02, 0.2, '#a8452f', { solid: false, axis: 'x', sides: 6 }); }
    b.box(0.97, y + 0.37, 0, 0.66, 0.2, 0.48, '#dff0f3', { look: 'glass', solid: false });
  },

  // ---------- Supply closet: soda stacked on the left, black shelves on the right, pipes at the back ----------
  closet(b, t) {
    const x0 = t.x0 + 0.03, x1 = t.x1 - 0.03, z0 = t.z0 + 0.03;
    b.at(t.x0 + 1.12, -9.4).box(0, 2.93, 0, 0.62, 0.07, 0.5, '#cfc6ae', glow); b.box(0, 2.915, 0, 0.44, 0.03, 0.34, '#fff0c0', glow);
    b.at(0, 0); for (let i = t.x0 + 0.7; i < t.x1; i += 0.75) b.box(i, 2.985, (t.z0 + t.z1) / 2, 0.025, 0.012, t.z1 - t.z0, '#c4bda8', glow);
    for (let i = t.z0 + 0.7; i < t.z1; i += 0.75) b.box((t.x0 + t.x1) / 2, 2.985, i, t.x1 - t.x0, 0.012, 0.025, '#c4bda8', glow);
    // Shrink-wrapped soda against the left wall
    const long = 1.75, wide = 0.56;
    b.at(x0 + wide / 2 + 0.02, -10.05, 1); b.collide(0, F, 0, long, 1.95, wide);
    [['soda', ['#20120f/#c4202b/#c4202b']], ['soda', ['#3f9a4c/#e8d72c/#2f8f4a']], ['soda', ['#20120f/#2446a0/#2446a0', '#4a1a1e/#7a1f2c/#7a1f2c']], ['soda', ['#6fd03a/#1d1e22/#c4202b', '#20120f/#c9ccd0/#1d1e22']], null, ['sport', ['#7a1f3c/#d9508a/#f2f2ee', '#5a1622/#c9ccd0/#1d1e22']], ['sport', ['#e8607a/#b5d334/#f2f2ee', '#8a4a1e/#1d1e22/#1d1e22']], ['soda', ['#20120f/#c4202b/#c4202b']]].forEach((s, r) => {
      const y = F + r * 0.235, inset = r === 7 ? 0.35 : r > 4 ? 0.12 : 0;
      b.box(-inset / 2, y, -0.05, long - inset, 0.225, wide - 0.12, ['#33262a', '#3a6a42', '#2a2430', '#3f4a34', '#2446c0', '#5a2a3a', '#7a3a44', '#3a2422'][r], deco);
      if (!s) { for (let i = 0; i < 4; i++) b.box(-0.6 + i * 0.4, y + 0.05, 0.172, 0.28, 0.12, 0.01, '#cfe0f4', deco); return; }
      b.box(-inset / 2, y, 0.2, long - inset, 0.03, 0.12, r > 4 ? '#eceae4' : '#b28a5c', deco);
      b.at(...b.at(x0 + wide / 2 + 0.02, -10.05, 1).spot(-inset / 2, 0), 1); row(b, [s], y + 0.006, 0.225, long - inset - 0.04, { each: 6 }); b.at(x0 + wide / 2 + 0.02, -10.05, 1);
      b.box(-inset / 2, y + 0.02, 0.27, long - inset, 0.2, 0.004, '#eef4f6', { look: 'glass', solid: false });
    });
    // Black shelves on the right
    const SL = 2.5, D = 0.56, rows = [
      [['sport', ['#f2b48a/#f2f2ee/#f2f2ee'], 0.12], ['soda', ['#5fae3c/#1d1e22/#1d1e22', '#ec9a2c/#1d1e22/#1d1e22'], 0.3], ['sport', ['#e8842a/#d8dadc/#e0672a'], 0.24], ['soda', ['#c9e6f2/#2446c0/#2f62b8', '#7a3a1e/#2f6e4c/#1d1e22'], 0.34]],
      [['sport', ['#d9306a/#f2f2ee/#e8a0b8', '#7a1f3c/#f2f2ee/#c96a8a', '#2446a0/#f2f2ee/#2446a0'], 0.42], ['tall', ['#2f56b8/#f2e2b0'], 0.18], ['tall', ['#e39ab8/#f2f2ee'], 0.3]],
      [['soda', ['#d8b98a/#2f6e4c/#2f6e4c'], 0.22], ['tall', ['#3a241c/#c9ccd0', '#c9ccd0/#3a241c'], 0.3], ['tall', ['#e8609a/#1d1e22', '#3fa9b5/#c9ccd0'], 0.34]],
      [['can', ['#1d1e22/#c9ccd0'], 0.3], ['tall', ['#e6e8ea/#d9a0b0'], 0.3], ['jug', ['#7fc4d8/#1f8fb0/#2f8fb0'], 0.36]],
      [['jug', ['#8fcfe0/#1f8fb0/#2f62b8'], 0.4], ['can', ['#c4303a/#f2f2ee', '#d9606a/#f2f2ee'], 0.5]]];
    const put = () => b.at(x1 - D / 2 - 0.02, -9.35, 3);
    put(); b.collide(0, F, 0, SL, 2.05, D);
    for (const x of [-SL / 2, SL / 2]) for (const z of [-D / 2 + 0.03, D / 2 - 0.03]) { b.box(x, F, z, 0.05, 2.1, 0.05, '#17181b', deco); for (let i = 0; i < 12; i++) b.box(x, F + 0.12 + i * 0.165, z + 0.026, 0.014, 0.05, 0.004, '#5a5e63', deco); }
    rows.forEach((plan, r) => {
      const y = F + 0.1 + (4 - r) * 0.4;
      put().box(0, y - 0.025, 0, SL - 0.04, 0.025, D - 0.05, '#c9b48e', deco);
      for (const z of [-1, 1]) b.box(0, y - 0.05, z * (D / 2 - 0.015), SL - 0.04, 0.05, 0.03, '#17181b', deco);
      let x = -SL / 2 + 0.06;
      plan.forEach((s, i) => {
        const w = s[2] * (SL - 0.15); put().at(...b.spot(x + w / 2, 0), 3);
        b.box(0, y, 0.0, w - 0.05, 0.06, 0.4, ['#b28a5c', '#eceae4', '#4a2f22', '#2446a0'][(i + r) % 4], deco);
        row(b, [[s[0], s[1]]], y + 0.012, 0.21, w - 0.06, { back: 0.13, each: 3 }); x += w;
      });
    });
    // Back wall: pipes, foil patch, mirror and the white soda carton
    b.at((x0 + x1) / 2, z0); const white = '#e4dfd2';
    for (const [y, l] of [[0.98, 1.5], [0.74, 1.3], [0.42, 1.3]]) b.tube(0.1, F + y, 0.08, y > 0.9 ? 0.03 : 0.018, l, white, { solid: false, axis: 'x', sides: 7 });
    for (const x of [-0.62, 0.72]) b.tube(x, F + 0.2, 0.08, 0.018, 0.8, white, { solid: false, sides: 6 }); b.tube(0, F + 0.14, 0.12, 0.045, 1.2, white, { solid: false, axis: 'x', sides: 8 }); b.tube(-0.6, F, 0.12, 0.045, 0.22, white, { solid: false, sides: 8 });
    b.box(-0.1, F + 0.64, 0.11, 0.03, 0.1, 0.02, '#c9a24a', deco); b.box(0.35, F + 0.5, 0.03, 0.06, 0.7, 0.03, '#5a4632', deco);
    b.box(0.05, 2.62, 0.01, 0.28, 0.3, 0.02, '#c3c6c8', deco); b.box(0.6, F + 1.15, 0.01, 0.62, 0.95, 0.02, '#f4f1e6', deco); b.tube(0.66, F + 1.4, 0.03, 0.24, 0.015, '#b9c6cb', { solid: false, axis: 'z', sides: 16 });
    b.box(0.42, F, 0.32, 0.2, 0.42, 0.3, '#f3f3f0'); b.tube(0.42, F + 0.12, 0.475, 0.07, 0.006, '#1d1e22', { solid: false, axis: 'z', sides: 12 });
    b.at(x1 - 0.1, z0 + 0.12); b.tube(0, F + 1.0, 0, 0.045, 1.6, white, { solid: false, sides: 8 }); b.box(-0.12, F + 1.0, -0.08, 0.012, 1.9, 0.012, 'black', deco);
  },
};
