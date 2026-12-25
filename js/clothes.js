// Paints one picture per person: face, shirt, sleeves, pants and hat. The body in person.js wears it.
import * as THREE from './three.js';

// Where each part sits on the picture, in pixels: x, y, width, height. 'm' is what it covers in meters: x from, x to, y from, y to
export const SIZE = [1024, 512];
export const parts = {
  face: { at: [0, 0, 448, 512], m: [-0.21, 0.21, -0.02, 0.46] },
  front: { at: [448, 0, 288, 288], m: [-0.3, 0.3, 0.68, 1.42] },
  back: { at: [736, 0, 288, 288], m: [-0.3, 0.3, 0.68, 1.42] },
  sleeve: { at: [448, 288, 192, 224], m: [0, 1, 0, 1] },
  pants: { at: [640, 288, 192, 224], m: [0, 1, 0, 1] },
  hat: { at: [832, 288, 192, 160], m: [0, 1, 0, 1] },
  plain: { at: [832, 448, 64, 64], m: [0, 1, 0, 1] },
};
export const spotOn = (part, x, y) => {
  const { at: [px, py, w, h], m: [x0, x1, y0, y1] } = parts[part], k = v => Math.max(0.012, Math.min(0.988, v));
  return [(px + k((x - x0) / (x1 - x0)) * w) / SIZE[0], 1 - (py + (1 - k((y - y0) / (y1 - y0))) * h) / SIZE[1]];
};
const shade = (color, by) => '#' + new THREE.Color(color).offsetHSL(0, by < 0 ? 0.03 : 0, by).getHexString();
const alpha = (color, a) => { const c = new THREE.Color(color); return `rgba(${[c.r, c.g, c.b].map(v => Math.round(THREE.MathUtils.clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055, 0, 1) * 255)).join()},${a})`; };

export function paintPerson(k) {
  const canvas = document.createElement('canvas'); [canvas.width, canvas.height] = SIZE;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, ...SIZE);
  let seed = k.shirt.charCodeAt(2) * 7 + k.skin.charCodeAt(3); const rnd = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647;
  // Draw inside one part, using meters, y pointing up
  const on = (name, draw) => {
    const { at: [x, y, w, h], m: [x0, x1, y0, y1] } = parts[name];
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.translate(x, y + h); g.scale(w / (x1 - x0), -h / (y1 - y0)); g.translate(-x0, -y0);
    g.lineCap = g.lineJoin = 'round'; draw(); g.restore();
  };
  const fill = (color, ...pts) => { g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
  const line = (color, width, ...pts) => {   // a smooth line through points
    g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], ...(i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]));
    if (pts.length === 2) g.lineTo(...pts[1]); g.stroke();
  };
  const glow = (x, y, rx, ry, color, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0.25, 0, 0, 1); r.addColorStop(0, alpha(color, a)); r.addColorStop(1, alpha(color, 0)); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const dot = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const words = (text, x, y, size, color, up = 1) => { g.save(); g.translate(x, y); g.scale(1, -1); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 100px Overpass, Arial, sans-serif`; g.scale(size / 100, size / 100 * up); g.fillText(text, 0, 0); g.restore(); };

  // ---- Face ----
  const skin = k.skin, deep = shade(skin, -0.16), dark = shade(skin, -0.3), eyeY = 0.245, m = k.mouthY ?? 0.098;
  on('face', () => {
    g.fillStyle = skin; g.fillRect(-1, -1, 2, 2);
    glow(0, 0.03, 0.13, 0.05, deep, 0.35);
    for (const s of [-1, 1]) {
      glow(s * 0.068, eyeY - 0.012, 0.075, 0.075, k.tired ? '#4a2a34' : dark, k.tired ? 0.62 : 0.42);
      line(alpha(dark, 0.55), 0.003, [s * 0.03, eyeY - 0.055], [s * 0.07, eyeY - 0.078], [s * 0.115, eyeY - 0.05]);
      if (k.blush) glow(s * 0.1, 0.15, 0.045, 0.034, k.blush, 0.24);
      if (k.wrinkles) { line(alpha(dark, 0.5), 0.0025, [s * 0.05, 0.16], [s * 0.068, 0.125], [s * 0.062, 0.085]); for (const d of [0, 1]) line(alpha(dark, 0.4), 0.002, [s * 0.128, eyeY - 0.005 + d * 0.014], [s * 0.145, eyeY + d * 0.022]); }
    }
    if (k.wrinkles || k.foreheadLines) for (const [y, w] of [[0.338, 0.06], [0.354, 0.075], [0.369, 0.055]]) line(alpha(dark, 0.4), 0.0025, [-w, y - 0.003], [-w / 3, y + 0.004], [w / 3, y - 0.002], [w, y - 0.001]);
    if (k.freckles) for (let i = 0; i < 26; i++) dot((rnd() - 0.5) * 0.2, 0.15 + rnd() * 0.045, 0.0016, alpha(dark, 0.6));
    glow(0, 0.142, 0.032, 0.014, dark, 0.5);   // under the nose
    const beard = k.beardColor ?? k.hair, stubble = (n, a) => { for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 0.26, y = rnd() * 0.13; if (y < 0.075 + Math.abs(x) * 0.45 || (Math.abs(x) < 0.045 && y > 0.112 && y < 0.133)) dot(x, y, 0.0017, alpha(beard, a)); } };
    if (k.beard === 'stubble') { glow(0, 0.05, 0.13, 0.065, beard, 0.28); stubble(500, 0.5); }
    if (k.beard === 'scruff') {
      fill(alpha(beard, 0.42), [-0.2, 0.19], [-0.15, 0.17], [-0.115, 0.1], [-0.055, m - 0.024], [0.055, m - 0.024], [0.115, 0.1], [0.15, 0.17], [0.2, 0.19], [0.2, -0.1], [-0.2, -0.1]);
      line(alpha(beard, 0.5), 0.012, [-0.054, m - 0.012], [-0.05, m + 0.024], [0, m + 0.034], [0.05, m + 0.024], [0.054, m - 0.012]);
      for (let i = 0; i < 700; i++) { const x = (rnd() - 0.5) * 0.32, y = rnd() * 0.17; if (y < 0.066 + Math.abs(x) * 0.6) line(alpha(i % 3 ? beard : shade(beard, i % 2 ? 0.12 : -0.14), 0.8), 0.0022, [x, y], [x + (rnd() - 0.5) * 0.008, y - 0.009]); }
    }
    if (k.beard === 'full' || k.beard === 'short') {
      fill(alpha(beard, k.beard === 'full' ? 1 : 0.8), [-0.2, 0.21], [-0.145, 0.19], [-0.115, 0.11], [-0.06, m - 0.02], [0.06, m - 0.02], [0.115, 0.11], [0.145, 0.19], [0.2, 0.21], [0.2, -0.1], [-0.2, -0.1]);
      stubble(500, 0.7);
      line(alpha(beard, 0.75), 0.011, [-0.052, m - 0.012], [-0.05, m + 0.022], [0, m + 0.032], [0.05, m + 0.022], [0.052, m - 0.012]);
    }
    if (k.beard === 'goatee') { line(beard, 0.016, [-0.045, m - 0.02], [-0.047, m + 0.018], [0, m + 0.026], [0.047, m + 0.018], [0.045, m - 0.02]); fill(beard, [-0.05, m - 0.015], [0.05, m - 0.015], [0.04, m - 0.05], [-0.04, m - 0.05]); }
    const lip = k.lips ?? '#241a18', w = k.mouthWide ?? 0.045;
    if (k.mouth === 'grin') {
      g.fillStyle = '#4a1a1c'; g.beginPath(); g.moveTo(-w, m + 0.012); g.quadraticCurveTo(0, m + 0.004, w, m + 0.012); g.quadraticCurveTo(w * 0.7, m - 0.03, 0, m - 0.031); g.quadraticCurveTo(-w * 0.7, m - 0.03, -w, m + 0.012); g.fill();
      g.fillStyle = '#f4efe2'; g.beginPath(); g.moveTo(-w * 0.86, m + 0.008); g.quadraticCurveTo(0, m + 0.001, w * 0.86, m + 0.008); g.lineTo(w * 0.68, m - 0.006); g.quadraticCurveTo(0, m - 0.015, -w * 0.68, m - 0.006); g.fill();
      line(lip, 0.0045, [-w - 0.004, m + 0.016], [-w * 0.6, m + 0.006], [0, m + 0.003], [w * 0.6, m + 0.006], [w + 0.004, m + 0.016]);
    } else {
      const ends = { smile: [0.012, 0.012], smirk: [0.001, 0.015], frown: [-0.011, -0.011], flat: [0, 0.002] }[k.mouth ?? 'flat'];
      if (k.lips) line(alpha(k.lips, 0.85), 0.012, [-w * 0.75, m + ends[0] * 0.5], [0, m - 0.004], [w * 0.75, m + ends[1] * 0.5]);
      line(k.lips ? shade(k.lips, -0.25) : lip, 0.0055, [-w, m + ends[0]], [-w * 0.45, m - 0.002], [w * 0.45, m - 0.002], [w, m + ends[1]]);
      if (k.beard !== 'full' && k.beard !== 'goatee') line(alpha(dark, 0.7), 0.003, [-0.014, m - 0.021], [0, m - 0.024], [0.014, m - 0.021]);
      if (k.mouth === 'smirk') line(alpha(dark, 0.7), 0.003, [w + 0.006, m + 0.028], [w + 0.013, m + 0.016], [w + 0.008, m + 0.004]);
    }
  });

  // ---- Shirt ----
  const S = k.shirt, seam = alpha(shade(S, -0.2), 0.7), crease = alpha(shade(S, -0.14), 0.5), top = k.top ?? 'tee';
  const plaid = (x0, x1, y0, y1, n) => {   // colors: base, wide band, second band, thin line
    const [base, band, second, thin] = k.plaid, w = (x1 - x0) / n, h = (y1 - y0) / n * (k.plaidTall ?? 1);
    g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = -1; i <= n + 1; i++) {
      const x = x0 + i * w;
      g.fillStyle = alpha(band, 0.6); g.fillRect(x, y0, w * 0.38, y1 - y0); g.fillStyle = alpha(second, 0.55); g.fillRect(x + w * 0.55, y0, w * 0.22, y1 - y0); g.fillStyle = alpha(thin, 0.9); g.fillRect(x + w * 0.88, y0, w * 0.05, y1 - y0);
    }
    for (let y = y0; y < y1; y += h) { g.fillStyle = alpha(band, 0.6); g.fillRect(x0, y, x1 - x0, h * 0.38); g.fillStyle = alpha(second, 0.55); g.fillRect(x0, y + h * 0.55, x1 - x0, h * 0.22); g.fillStyle = alpha(thin, 0.9); g.fillRect(x0, y + h * 0.88, x1 - x0, h * 0.05); }
  };
  const cloth = back => {
    if (k.plaid) plaid(-0.3, 0.3, 0.68, 1.42, 5); else { g.fillStyle = S; g.fillRect(-1, 0, 2, 2); }
    for (const s of [-1, 1]) glow(s * 0.24, 1.0, 0.1, 0.4, shade(S, -0.2), 0.5);
    glow(0, 0.7, 0.4, 0.09, shade(S, -0.2), 0.5);
    for (const [a, b, c] of [[[-0.19, 1.25], [-0.15, 1.2], [-0.13, 1.14]], [[0.19, 1.25], [0.15, 1.2], [0.135, 1.13]], [[-0.18, 0.92], [-0.08, 0.86], [0.02, 0.88]], [[0.18, 0.98], [0.11, 0.91], [0.05, 0.92]], [[0.16, 0.84], [0.08, 0.8], [-0.02, 0.82]]]) line(crease, 0.005, a, b, c);
    if (k.heather) for (let i = 0; i < 900; i++) { const x = (rnd() - 0.5) * 0.6, y = 0.68 + rnd() * 0.74; line(alpha(shade(S, i % 2 ? 0.08 : -0.09), 0.5), 0.0022, [x, y], [x + 0.012, y + 0.002]); }
    line(seam, 0.005, [-0.3, 0.725], [0.3, 0.725]);
    if (k.strap) { const s = back ? -1 : 1; line(shade(k.strap, -0.12), 0.046, [s * 0.115, 1.44], [s * 0.09, 1.33], [s * -0.2, 0.8]); line(k.strap, 0.036, [s * 0.115, 1.44], [s * 0.09, 1.33], [s * -0.2, 0.8]); }   // of a bag
    if (back) return;
    const neck = (w, d, color = skin) => { fill(color, [-w, 1.44], [-w * 0.8, 1.375], [0, 1.375 - d], [w * 0.8, 1.375], [w, 1.44]); line(shade(S, -0.14), 0.011, [-w, 1.42], [-w * 0.8, 1.372], [0, 1.366 - d], [w * 0.8, 1.372], [w, 1.42]); };
    const collar = (c = shade(S, 0.05)) => { for (const s of [-1, 1]) { fill(c, [s * 0.012, 1.325], [s * 0.05, 1.29], [s * 0.115, 1.335], [s * 0.085, 1.42], [s * 0.045, 1.42]); line(seam, 0.004, [s * 0.012, 1.325], [s * 0.05, 1.29], [s * 0.115, 1.335]); } };
    const buttons = (from = 1.29, c = '#eceae2') => { line(seam, 0.004, [0.017, 1.32], [0.017, 0.7]); for (let y = from; y > 0.74; y -= 0.092) { dot(0, y, 0.0075, shade(S, -0.25)); dot(0, y + 0.001, 0.0058, c); } };
    const pocket = (x, y = 1.14, flap = false, w = 0.088, h = 0.1) => { line(seam, 0.004, [x - w / 2, y + h / 2], [x - w / 2, y - h / 2 + 0.012], [x, y - h / 2 - 0.006], [x + w / 2, y - h / 2 + 0.012], [x + w / 2, y + h / 2]); if (flap) { fill(alpha(shade(S, 0.04), 0.85), [x - w / 2 - 0.005, y + h / 2 + 0.012], [x + w / 2 + 0.005, y + h / 2 + 0.012], [x + w / 2 + 0.005, y + h / 2 - 0.012], [x, y + h / 2 - 0.03], [x - w / 2 - 0.005, y + h / 2 - 0.012]); line(seam, 0.004, [x - w / 2 - 0.005, y + h / 2 - 0.012], [x, y + h / 2 - 0.03], [x + w / 2 + 0.005, y + h / 2 - 0.012]); dot(x, y + h / 2 - 0.012, 0.007, '#c9ccca'); } else line(seam, 0.006, [x - w / 2, y + h / 2], [x + w / 2, y + h / 2]); };
    if (top === 'tee' || top === 'work') neck(0.085, 0.03);
    if (top === 'scrubs') { neck(0.09, 0.1); pocket(0.09); }
    if (top === 'blouse') { neck(0.1, 0.05); for (let i = 0; i < 70; i++) dot((rnd() - 0.5) * 0.5, 0.74 + rnd() * 0.56, 0.007, alpha(k.trim, 0.8)); }
    if (top === 'polo') { fill(skin, [-0.04, 1.44], [0, 1.3], [0.04, 1.44]); collar(k.trim); line(seam, 0.004, [0, 1.3], [0, 1.2]); for (const y of [1.27, 1.225]) dot(0, y, 0.006, '#eceae2'); }
    if (top === 'button' || top === 'flannel') { fill(k.under ?? skin, [-0.045, 1.44], [0, 1.31], [0.045, 1.44]); collar(k.plaid ? alpha(k.plaid[0], 0.9) : undefined); buttons(1.27, top === 'flannel' ? '#b9bcba' : undefined); if (top === 'flannel') { pocket(-0.09, 1.13, true); pocket(0.09, 1.13, true); } else pocket(0.09); }
    if (top === 'hoodie') { neck(0.09, 0.03, shade(S, -0.12)); for (const s of [-1, 1]) line('#e6e4dc', 0.006, [s * 0.035, 1.34], [s * 0.04, 1.27], [s * 0.034, 1.2]); fill(alpha(shade(S, -0.05), 1), [-0.13, 0.78], [-0.08, 0.93], [0.08, 0.93], [0.13, 0.78]); line(seam, 0.005, [-0.13, 0.78], [-0.08, 0.93], [0.08, 0.93], [0.13, 0.78]); }
    if (top === 'vest') { neck(0.085, 0.03, skin); for (const s of [-1, 1]) { fill('#d8ef3a', [s * 0.04, 0.7], [s * 0.06, 1.44], [s * 0.3, 1.44], [s * 0.3, 0.7]); fill('#e2e5e3', [s * 0.1, 0.7], [s * 0.1, 1.44], [s * 0.14, 1.44], [s * 0.14, 0.7]); } g.fillStyle = '#e2e5e3'; for (const s of [-1, 1]) g.fillRect(s > 0 ? 0.045 : -0.3, 0.95, 0.255, 0.05); }
    if (top === 'tank') { neck(0.12, 0.05); line(k.trim, 0.016, [-0.3, 0.76], [0.3, 0.76]); }
    if (top === 'work') { for (const s of [-1, 1]) line(k.trim, 0.012, [s * 0.09, 1.42], [s * 0.2, 1.24], [s * 0.3, 1.2]); fill('#f2f0e8', [0.05, 1.19], [0.14, 1.19], [0.14, 1.15], [0.05, 1.15]); words(k.badge ?? '', 0.095, 1.17, 0.03, '#1d1e22'); }
    if (k.logo === 'skyline') {   // a made-up skyline
      const h = [2, 4, 3, 6, 4, 9, 6, 7, 11, 6, 8, 5, 7, 3, 4, 2]; h.forEach((v, i) => { g.fillStyle = '#d9d9d4'; g.fillRect(0.045 + i * 0.0062, 1.168, 0.005, v * 0.0034); }); fill('#d9d9d4', [0.035, 1.166], [0.155, 1.166], [0.145, 1.158], [0.045, 1.158]); words('NIGHT CITY TRANSIT', 0.095, 1.149, 0.0115, '#d9d9d4');
    }
    if (k.logo === 'forest') {   // trees, a bear who is thinking, and made-up words
      for (let i = 0; i < 9; i++) { const x = -0.12 + i * 0.03, h = 0.07 + (i * 5 % 4) * 0.014; for (let j = 0; j < 4; j++) line(alpha(k.trim, 0.9), 0.005, [x - 0.006 - j * 0.0045, 1.04 + h - j * h / 4], [x, 1.055 + h - j * h / 4], [x + 0.006 + j * 0.0045, 1.04 + h - j * h / 4]); line(k.trim, 0.004, [x, 1.03], [x, 1.06 + h]); }
      for (const [x, y, r] of [[-0.03, 1.02, 0.036], [0.022, 1.035, 0.024], [0.012, 1.058, 0.009], [0.036, 1.056, 0.009]]) dot(x, y, r, shade(k.trim, -0.12)); dot(0.03, 1.03, 0.008, S);
      words('WILD-ISH', 0, 1.2, 0.045, shade(k.trim, -0.15)); words('ANIMALS & OTHERS', 0, 0.965, 0.019, k.trim);
    }
    if (k.logo === 'number') words('7', 0, 1.1, 0.2, k.trim);
    if (k.logo === 'bolt') fill(k.trim, [0.02, 1.24], [-0.06, 1.09], [-0.01, 1.1], [-0.03, 0.97], [0.06, 1.13], [0.005, 1.12]);
    if (k.logo === 'cross') { g.fillStyle = '#f2f2ee'; g.fillRect(-0.11, 1.12, 0.045, 0.014); g.fillRect(-0.0945, 1.105, 0.014, 0.045); }
    if (k.pocket) pocket(0.09, 1.13, false, 0.105, 0.12);
    if (k.tag) { fill('#7a4a2a', [0.115, 1.232], [0.17, 1.232], [0.17, 1.212], [0.115, 1.212]); line('#b98a58', 0.002, [0.122, 1.222], [0.163, 1.222]); }
    if (k.belt) { g.fillStyle = '#1d1a18'; g.fillRect(-0.3, 0.7, 0.6, 0.04); }
  };
  on('front', () => cloth(false)); on('back', () => cloth(true));
  on('sleeve', () => {
    if (k.plaid) plaid(0, 1, 0, 1, 3); else { g.fillStyle = top === 'vest' ? '#d8ef3a' : S; g.fillRect(0, 0, 1, 1); }
    for (const [x, y] of [[0.2, 0.75], [0.55, 0.6], [0.35, 0.42], [0.7, 0.3]]) line(seam, 0.012, [x - 0.12, y + 0.03], [x, y - 0.02], [x + 0.14, y + 0.02]);
    g.fillStyle = alpha(shade(S, -0.2), 0.4); g.fillRect(0, 0, 1, 0.05); line(seam, 0.012, [0, 0.06], [1, 0.06]);
  });

  // ---- Pants, hat ----
  const P = k.pants, fold = alpha(shade(P, -0.1), 0.5), kind = k.legs ?? 'jeans';
  on('pants', () => {
    g.fillStyle = P; g.fillRect(0, 0, 1, 1);
    if (kind === 'jeans') { glow(0.5, 0.68, 0.16, 0.26, shade(P, 0.14), 0.7); glow(0.5, 0.3, 0.12, 0.16, shade(P, 0.14), 0.5); line(alpha('#d9a860', 0.7), 0.01, [0.02, 1], [0.02, 0]); }
    if (kind === 'shorts') { glow(0.5, 0.8, 0.16, 0.16, shade(P, 0.12), 0.6); line(shade(P, -0.12), 0.012, [0, 0.6], [1, 0.6]); line(alpha('#d9a860', 0.6), 0.006, [0, 0.63], [1, 0.63]); }
    if (kind === 'cargo') { for (const x of [0.18, 0.68]) { line(fold, 0.012, [x, 0.66], [x, 0.48], [x + 0.18, 0.48], [x + 0.18, 0.66]); g.fillStyle = shade(P, 0.03); g.fillRect(x - 0.01, 0.63, 0.2, 0.06); line(fold, 0.01, [x - 0.01, 0.63], [x + 0.19, 0.63]); } }
    for (const [x, y] of [[0.5, 0.56], [0.42, 0.5], [0.55, 0.12], [0.45, 0.07], [0.5, 0.92], [0.9, 0.5], [0.1, 0.1]]) line(fold, 0.014, [x - 0.14, y + 0.012], [x, y - 0.015], [x + 0.14, y + 0.008]);
    if (kind === 'shorts') { g.fillStyle = skin; g.fillRect(0, 0, 1, 0.575); g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, 1, 0.13); }   // bare legs and socks
  });
  const H = k.cap ?? '#1d1e22';
  on('hat', () => {
    g.fillStyle = H; g.fillRect(0, 0, 1, 1);
    if (k.hatPaint === 'camo') for (let i = 0; i < 90; i++) { g.fillStyle = ['#6d705a', '#b9b592', '#8d8f78', '#d6d0b2', '#565a48'][i % 5]; g.beginPath(); g.ellipse(rnd(), rnd(), 0.03 + rnd() * 0.05, 0.03 + rnd() * 0.06, rnd() * 3, 0, 7); g.fill(); }
    if (k.hatPaint === 'straw') { for (let y = 0; y < 1; y += 0.045) for (let x = 0; x < 1; x += 0.03) { g.fillStyle = (Math.round(x / 0.03) + Math.round(y / 0.045)) % 2 ? shade(H, -0.09) : shade(H, 0.05); g.fillRect(x, y, 0.024, 0.034); } }
    if (k.hatWords) { words(k.hatWords[0], 0.5, 0.5, 0.05, k.hatInk, 2.2); words(k.hatWords[1], 0.5, 0.2, 0.045, k.hatInk, 2.2); g.strokeStyle = k.hatInk; g.lineWidth = 0.008; g.beginPath(); g.ellipse(0.5, 0.35, 0.03, 0.06, 0, 0, 7); g.stroke(); }
    if (k.hatPaint !== 'straw') for (const x of [0.17, 0.33, 0.67, 0.83]) line(alpha(shade(H, -0.12), 0.7), 0.006, [x, 0], [x, 1]);
  });

  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return map;
}
