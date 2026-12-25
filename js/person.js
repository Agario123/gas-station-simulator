// A cartoon person with an egg-shaped head, bulging eyes and a rounded body, made from a character's 'look'.
// The whole person is one mesh that bends at the joints, so even a full store costs very little to draw.
import * as THREE from './three.js';
import { dayMaterial } from './daylight.js';
import { paintPerson, spotOn } from './clothes.js';

const { sin, cos, min, max, abs, PI } = Math;
const ease = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
// Smooth value from a list of [where, value, value...]
const along = (list, x) => { let i = 1; while (i < list.length - 1 && list[i][0] < x) i++; const a = list[i - 1], b = list[i], t = ease(a[0], b[0], x) * 0.5 + max(0, min(1, (x - a[0]) / (b[0] - a[0]))) * 0.5; return a.slice(1).map((v, k) => mix(v, b[k + 1], t)); };

const HEAD = 1.445, SHOULDER = 1.29, EYE = [0.068, 0.245, -0.112], BALL = 0.053;
// name: [parent, x, y, z] where each joint is when standing straight
const joints = {
  hips: [null, 0, 0.84, 0], chest: ['hips', 0, 1.0, 0], head: ['chest', 0, HEAD, 0],
  armR: ['chest', 1, SHOULDER, 0], foreR: ['armR', 1, 1.02, 0], armL: ['chest', -1, SHOULDER, 0], foreL: ['armL', -1, 1.02, 0],
  legR: ['hips', 0.088, 0.82, 0], shinR: ['legR', 0.088, 0.44, 0], legL: ['hips', -0.088, 0.82, 0], shinL: ['legL', -0.088, 0.44, 0],
  lids: ['head', 0, HEAD + EYE[1], EYE[2]], eyeR: ['head', EYE[0], HEAD + EYE[1], EYE[2]], eyeL: ['head', -EYE[0], HEAD + EYE[1], EYE[2]],
  browR: ['head', EYE[0], HEAD + 0.318, -0.15], browL: ['head', -EYE[0], HEAD + 0.318, -0.15], mouth: ['head', 0, HEAD + 0.094, -0.13], specs: ['head', 0, HEAD + EYE[1], -0.19],
};
const names = Object.keys(joints), id = Object.fromEntries(names.map((n, i) => [n, i]));

function build(k) {
  const pos = [], nor = [], uvs = [], col = [], who = [], how = [], idx = [], paint = new Map();
  const tint = c => { if (!paint.has(c)) paint.set(c, new THREE.Color(c)); return paint.get(c); };
  // A smooth surface. P(u, v) gives a point. part: which picture it wears. joint: what moves it
  const sheet = (P, nu, nv, { color = '#ffffff', part, spot, joint, u0 = 0, u1 = 1, v0 = 0, v1 = 1 }) => {
    const base = pos.length / 3, e = 1e-3, plain = spotOn('plain', 0.5, 0.5);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = mix(u0, u1, i / nu), v = mix(v0, v1, j / nv), p = P(u, v), vv = max(v0 + e * 2, min(v1 - e * 2, v));
      const a = P(u + e, vv), b = P(u - e, vv), c = P(u, vv + e), d = P(u, vv - e), A = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], C = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      const n = [A[1] * C[2] - A[2] * C[1], A[2] * C[0] - A[0] * C[2], A[0] * C[1] - A[1] * C[0]], l = Math.hypot(...n) || 1;
      pos.push(...p); nor.push(n[0] / l, n[1] / l, n[2] / l);
      uvs.push(...(part ? spotOn(part, ...spot(p, u, v)) : plain));
      const t = tint(typeof color === 'function' ? color(p, u, v) : color); col.push(t.r, t.g, t.b);
      const w = typeof joint === 'function' ? joint(p) : [[joint, 1]];
      who.push(id[w[0][0]], w[1] ? id[w[1][0]] : 0, 0, 0); how.push(w[0][1], w[1]?.[1] ?? 0, 0, 0);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = base + j * (nu + 1) + i, r = q + nu + 1; idx.push(q, q + 1, r, q + 1, r + 1, r); }
  };
  const ball = (x, y, z, rx, ry, rz, opts, nu = 12, nv = 8) => sheet((u, v) => { const a = u * 2 * PI, b = (v - 0.5) * PI; return [x + sin(a) * cos(b) * rx, y + sin(b) * ry, z - cos(a) * cos(b) * rz]; }, nu, nv, opts);
  const pipe = (points, r, opts, closed = false) => {   // a thin round line through points
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed, 'catmullrom', 0.2), n = points.length * 2, frames = curve.computeFrenetFrames(n, closed);
    sheet((u, v) => { const i = max(0, min(n, Math.round(v * n))), c = curve.getPointAt(max(0, min(1, v))), a = u * 2 * PI, N = frames.normals[i], B = frames.binormals[i]; return [c.x + (N.x * cos(a) + B.x * sin(a)) * r, c.y + (N.y * cos(a) + B.y * sin(a)) * r, c.z + (N.z * cos(a) + B.z * sin(a)) * r]; }, 5, n, opts);
  };
  const { shoulders = 1, belly = 0, width = 1, hips = 1, bust = 0 } = k.body ?? {}, { wide = 1, jaw = 1, tall = 1 } = k.shape ?? {};
  const skin = k.skin, armX = 0.186 * shoulders;

  // ---- Head. y goes from 0 at the chin to 0.45 at the top ----
  const egg = [[0, 0.03, 0.03], [0.012, 0.062, 0.07], [0.04, 0.092, 0.1], [0.09, 0.118, 0.125], [0.16, 0.138, 0.142], [0.24, 0.153, 0.153], [0.32, 0.158, 0.16], [0.38, 0.146, 0.15], [0.42, 0.115, 0.12], [0.443, 0.066, 0.07], [0.452, 0, 0]];
  const round = y => { const [a, b] = along(egg, max(0, min(0.452, y))), low = 1 - ease(0.05, 0.24, y); return [a * wide * mix(1, jaw, low), b * mix(1, (1 + jaw) / 2, low)]; };
  const H = y => HEAD + y * tall;
  const onHead = (a, y, off = 0) => { const [rx, rz] = round(y); return [sin(a) * (rx + off), H(y) + off * ease(0.36, 0.45, y), -cos(a) * (rz + off)]; };
  const headY = v => 0.452 * mix(v, (1 - cos(v * PI)) / 2, 0.75);   // more rows at both ends
  const face = (a0, a1, n, opts) => sheet((u, v) => onHead(mix(a0, a1, u), headY(v)), n, 18, { joint: 'head', ...opts });
  face(-1.75, 1.75, 18, { part: 'face', spot: p => [-p[0], (p[1] - HEAD) / tall] });
  face(1.75, 2 * PI - 1.75, 10, { color: skin });
  const nose = k.nose ?? 1;
  ball(0, H(0.168), -0.146, 0.02 * nose, 0.03 * nose, 0.024 * nose, { color: skin, joint: 'head' }, 10, 7);
  const ear = k.ears ?? 1, earX = round(0.22)[0]; if (!k.long || k.hairStyle === 'bun') for (const s of [-1, 1]) ball(s * (earX + 0.006 * ear), H(0.215), 0.005, 0.016 * ear, 0.036 * ear, 0.024, { color: skin, joint: 'head' }, 8, 6);
  sheet((u, v) => { const a = u * 2 * PI, r = mix(0.056, 0.05, v) * (k.neck ?? 1); return [sin(a) * r * 1.05, mix(1.34, 1.49, v), -cos(a) * r + 0.012]; }, 12, 3, { color: skin, joint: p => [['chest', 1 - ease(1.38, 1.46, p[1])], ['head', ease(1.38, 1.46, p[1])]] });

  // ---- Eyes, lids, brows, mouth ----
  const shadeOf = (c, by) => '#' + new THREE.Color(c).offsetHSL(0, 0, by).getHexString(), lid = shadeOf(skin, -0.09), ey = H(EYE[1]);
  for (const s of [-1, 1]) {
    const x = s * EYE[0], J = s > 0 ? 'R' : 'L';
    ball(x, ey, EYE[2], BALL, BALL, BALL, { joint: 'head', color: p => { const f = -(p[2] - EYE[2]) / BALL; return f > 0.75 ? '#ffffff' : f > 0.45 ? '#f8efec' : k.tired ? '#e2a29c' : '#efcfc8'; } }, 16, 12);
    const r = k.pupil ?? 0.0125; sheet((u, v) => { const a = u * 2 * PI, q = v * r; return [x + sin(a) * q, ey + cos(a) * q, EYE[2] - Math.sqrt(BALL * BALL - q * q) - 0.0012]; }, 12, 2, { color: '#111114', joint: 'eye' + J });
    // The lid is half a shell that turns over the eye
    sheet((u, v) => { const a = u * 2 * PI, b = v * PI / 2, q = BALL + 0.0028; return [x + sin(a) * cos(b) * q, ey + sin(b) * q, EYE[2] - cos(a) * cos(b) * q]; }, 16, 6, { color: k.shadow ?? lid, joint: 'lids' });
    if (k.lashes) pipe([[-0.9, 0], [-0.45, 0], [0, 0], [0.45, 0], [0.9, 0]].map(([a]) => [x + sin(a) * (BALL + 0.004), ey + 0.001, EYE[2] - cos(a) * (BALL + 0.004)]), 0.0028, { color: '#17120f', joint: 'lids' });
    const thick = k.browThick ?? 0.0105, brow = k.brow ?? k.hair;
    sheet((u, v) => { const a = u * 2 * PI, t = v * 2 - 1, e = Math.sqrt(max(0, 1 - t ** 6)); const bx = x + t * 0.041; return [bx, H(0.318) + cos(a) * thick * e - t * t * 0.007 - s * t * 0.004, -Math.sqrt(max(0, 1 - (bx / 0.158) ** 2)) * 0.158 + sin(a) * 0.009 * e - 0.002]; }, 8, 8, { color: brow, joint: 'brow' + J });
  }
  const my = k.mouthY ?? 0.098; sheet((u, v) => { const a = u * 2 * PI, x = sin(a) * v * 0.03, y = my - 0.006 + cos(a) * v * 0.02; const [rx, rz] = round(y); return [x, H(y), -rz * Math.sqrt(1 - (x / rx) ** 2) - 0.003 - (k.beard ? 0.004 : 0)]; }, 14, 2, { color: '#3a1416', joint: 'mouth' });

  // ---- Hair: a shell around the head, with an edge that depends on the style ----
  const style = k.hairStyle ?? (k.long ? 'long' : 'short'), hat = k.hat ?? (k.cap ? 'cap' : 'none');
  const edge = { short: [0.365, 0.25, 0.1], buzz: [0.408, 0.27, 0.11], bun: [0.36, 0.27, 0.12], bob: [0.345, 0.0, -0.02], long: [0.36, -0.1, -0.16], curly: [0.35, 0.2, 0.08], swept: [0.412, -0.07, -0.1] }[style];
  const thick = { short: 0.016, buzz: 0.0035, bun: 0.012, bob: 0.026, long: 0.02, curly: 0.05, swept: 0.013 }[style];
  if (edge) sheet((u, v) => {
    const a = (u * 2 - 1) * PI, turn = abs(a), low = style === 'swept' ? (turn < 1.45 ? mix(edge[0], 0.29, ease(0.55, 1.3, turn)) : mix(0.29, edge[1], ease(1.62, 1.95, turn))) : turn < 1.75 ? mix(edge[0], edge[1], ease(style === 'long' || style === 'bob' ? 0.95 : 0.75, style === 'long' || style === 'bob' ? 1.35 : 1.3, turn)) : mix(edge[1], edge[2], ease(1.75, 2.5, turn));
    const y = mix(low, 0.452, v ** 0.8), wave = style === 'long' || style === 'swept' ? sin(a * 9 + y * 26) * 0.005 + sin(a * 5 - y * 14) * 0.005 : style === 'curly' ? sin(a * 11) * sin(y * 60) * 0.012 : 0;
    const off = (min(1, v * 7) * thick + wave * min(1, v * 5)) * (hat !== 'none' ? 1 - 0.75 * ease(0.27, 0.33, y) : 1) + 0.0015;
    if (y >= 0.16 || edge[1] > 0.1) return onHead(a, y, off);
    const hang = 0.16 - y, [rx, rz] = round(0.16); return [sin(a) * (rx + off + hang * 0.12), H(y), -cos(a) * (rz + off + hang * 0.1) + hang * 0.12];   // hangs down past the jaw
  }, 40, 14, { color: (p, u, v) => style === 'buzz' ? shadeOf(k.hair, 0) : k.hairTop && v > 0.3 ? '#' + new THREE.Color(k.hair).lerp(new THREE.Color(k.hairTop), min(1, (v - 0.3) / 0.45)).offsetHSL(0, 0, Math.floor(u * 40) % 3 ? 0 : -0.04).getHexString() : (Math.floor(u * 40) % 3 ? k.hair : shadeOf(k.hair, -0.045)), joint: 'head' });
  if (style === 'bun') ball(0, H(0.47), 0.03, 0.055, 0.05, 0.055, { color: k.hair, joint: 'head' });
  if (k.beard === 'full' || k.beard === 'short') {
    const full = k.beard === 'full', c = k.beardColor ?? k.hair, drop = k.beardLong ?? (full ? 0.075 : 0.02);
    sheet((u, v) => { const t = u * 2 - 1, a = t * 1.45, hi = mix(my - 0.03, 0.2, ease(0.25, 1, abs(t))), lo = -drop * (1 - t * t) + 0.02 * t * t, y = mix(hi, lo, v), out = (full ? 0.02 : 0.008) * sin(PI * min(1, 0.12 + v * 0.85)) * (1 - abs(t) ** 3) + 0.0015; const [rx, rz] = round(max(0.035, y)), s = y < 0.035 ? mix(1, 0.55, (0.035 - y) / (0.035 + drop)) : 1, w = full ? sin(a * 16 + y * 40) * 0.0025 * v : 0; return [sin(a) * (rx + out + w) * s, H(y), -cos(a) * (rz + out + w) * mix(1, s, 0.6)]; }, 26, 10, { color: (p, u) => Math.floor(u * 26) % 3 ? c : shadeOf(c, -0.04), joint: 'head' });
  }
  if (k.beard === 'mustache' || k.mustache) for (const s of [-1, 1]) ball(s * 0.023, H(my + 0.026), -0.13, 0.028, 0.011, 0.012, { color: k.beardColor ?? k.hair, joint: 'head' }, 10, 6);

  // ---- Hats ----
  const band = round(0.33), hatSpot = (p, u, v) => [1 - u, v], Q = k.cap;
  if (hat === 'cap') {
    sheet((u, v) => { const a = (u * 2 - 1) * PI, b = v * PI / 2, r = cos(b) ** 0.75; return [sin(a) * (band[0] + 0.02) * r, H(0.325 + sin(b) * 0.155), -cos(a) * (band[1] + 0.02) * r]; }, 26, 9, { part: 'hat', spot: hatSpot, joint: 'head' });
    ball(0, H(0.48), 0, 0.012, 0.006, 0.012, { color: k.trim ?? Q, joint: 'head' }, 8, 4);
    for (const under of [0, 1]) sheet((u, v) => { const a = (u * 2 - 1) * 1.12, c = cos(a * 1.25), rx = band[0] + 0.021, rz = band[1] + 0.021; return [sin(a) * rx * (1 + v * 0.06), H(0.334) - v * 0.018 - v * 0.055 * (1 - cos(a)) * 1.6 - under * 0.007, -cos(a) * rz - v * 0.135 * max(0, c)]; }, 16, 4, under ? { color: k.under2 ?? shadeOf(Q, -0.05), joint: 'head' } : { part: 'hat', spot: (p, u, v) => [0.8 - u * 0.6, v * 0.12], joint: 'head' });
  } else if (hat === 'beanie') {
    sheet((u, v) => { const a = (u * 2 - 1) * PI, b = v * PI / 2, r = cos(b) ** 0.6, rib = sin(a * 24) * 0.002; return [sin(a) * (band[0] + 0.022 + rib) * r, H(0.31 + sin(b) * 0.19), -cos(a) * (band[1] + 0.022 + rib) * r]; }, 48, 9, { color: Q, joint: 'head' });
    sheet((u, v) => { const a = u * 2 * PI, b = v * PI; return [sin(a) * (band[0] + 0.022 + sin(b) * 0.012), H(0.295 + v * 0.06), -cos(a) * (band[1] + 0.022 + sin(b) * 0.012)]; }, 24, 5, { color: shadeOf(Q, 0.05), joint: 'head' });
  } else if (hat === 'cowboy') {
    sheet((u, v) => { const a = (u * 2 - 1) * PI, t = min(1, v / 0.8), top = max(0, (v - 0.8) / 0.2), r = mix(1, 0.86, t) * (1 - top), dent = top * 0.035 * (0.4 + 0.6 * cos(a) ** 2) + 0.018 * (1 - cos(a)) * t * 0.5; return [sin(a) * (band[0] + 0.02) * r * mix(1, 0.8, t), H(0.325 + t * 0.165) - dent, -cos(a) * (band[1] + 0.024) * r]; }, 26, 12, { part: 'hat', spot: hatSpot, joint: 'head' });
    sheet((u, v) => { const a = (u * 2 - 1) * PI, rx = band[0] + 0.016 + v * 0.135, rz = band[1] + 0.018 + v * 0.145, side = sin(a) ** 2; return [sin(a) * rx * (1 - side * v * 0.1), H(0.328) + v * v * 0.105 * side ** 2 - v * 0.032 * (1 - side), -cos(a) * rz]; }, 32, 6, { part: 'hat', spot: hatSpot, joint: 'head' });
    sheet((u, v) => { const a = u * 2 * PI; return [sin(a) * (band[0] + 0.022), H(0.334 + v * 0.028), -cos(a) * (band[1] + 0.026)]; }, 24, 1, { color: k.hatBand ?? '#4a3324', joint: 'head' });
  }

  // ---- Glasses ----
  if (k.glasses) {
    const shades = k.glasses === 'shades', color = k.frame ?? '#17181b', r = k.glasses === 'thin' ? 0.0022 : 0.0045, z = -0.178, hw = 0.055, hh = shades ? 0.045 : 0.037;
    for (const s of [-1, 1]) {
      const cx = s * EYE[0], cat = k.glasses === 'cat', loop = (cat ? [[-0.028, -hh], [0.018, -hh * 1.02], [0.044, -hh * 0.6], [0.057, hh * 0.35], [0.071, hh * 1.32], [0.03, hh * 1.0], [-0.03, hh * 0.78], [-0.052, hh * 0.4], [-0.05, -hh * 0.5]].map(([x, y]) => [x * s, y]) : [[-hw, -hh * 0.7], [-hw * 0.85, -hh], [hw * 0.85, -hh], [hw, -hh * 0.7], [hw, hh * 0.8], [hw * 0.9, hh], [-hw * 0.9, hh], [-hw, hh * 0.8]]).map(([x, y]) => [cx + x, ey + y, z + abs(cx + x) * 0.1]);
      pipe(loop, r, { color, joint: 'specs' }, true);
      if (shades) sheet((u, v) => { const x = (u * 2 - 1) * hw, y = (v * 2 - 1) * hh * (1 - (abs(u * 2 - 1) ** 6) * 0.25); return [cx + x, ey + y, z + abs(cx + x) * 0.1 - 0.001]; }, 6, 4, { color: (p, u, v) => u + v > 1.25 && u + v < 1.55 ? '#5a6068' : '#141518', joint: 'specs' });
      pipe([[s * (EYE[0] + hw), ey + hh * 0.5, z + 0.012], [s * 0.158 * wide, ey + hh * 0.45, -0.09], [s * (earX + 0.012), ey + 0.004, 0.005]], r * 1.1, { color, joint: 'specs' });
      if (cat) for (const [x, y] of [[0.02, -hh * 1.02], [0.052, 0.1 * hh], [0.05, hh * 1.17], [-0.01, hh * 0.86], [-0.051, 0]]) ball(cx + x * s, ey + y, z + abs(cx + x * s) * 0.1 - 0.001, 0.007, 0.0052, 0.0052, { color: '#b98a62', joint: 'specs' }, 6, 5);   // tortoiseshell
    }
    pipe([[-0.014, ey + 0.008, z], [0, ey + 0.012, z - 0.003], [0.014, ey + 0.008, z]], r, { color, joint: 'specs' });
  }

  // ---- Body ----
  const loose = k.loose ?? 0, skirt = k.legs === 'skirt';
  const torso = [[0.735 - loose * 0.5, 0.18 * hips + loose, 0.123 + loose], [0.86, 0.166 * hips + loose * 0.8, 0.118 + loose * 0.8], [0.98, 0.149 * width + loose * 0.6, 0.108 + loose * 0.5], [1.12, 0.17 * width, 0.115], [1.22, 0.186 * shoulders, 0.108], [1.285, 0.188 * shoulders, 0.092], [1.318, 0.158 * shoulders, 0.08], [1.35, 0.108 * shoulders, 0.073], [1.385, 0.066, 0.068]], bottom = skirt ? 0.84 : torso[0][0];
  const body = (a, y) => { const [rx, rz] = along(torso, y), f = max(0, cos(a)), sq = 1 + 0.07 * sin(a * 2) ** 2; return [sin(a) * rx * sq, y, -cos(a) * rz * sq - f * (belly * Math.exp(-(((y - 0.95) / 0.13) ** 2)) + bust * Math.exp(-(((y - 1.16) / 0.065) ** 2)))]; };
  const spine = p => { const t = ease(0.84, 1.08, p[1]); return [['chest', t], ['hips', 1 - t]]; };
  sheet((u, v) => body(mix(-PI / 2, PI / 2, u), mix(bottom, 1.385, v)), 14, 16, { part: 'front', spot: p => [-p[0], p[1]], joint: spine });
  sheet((u, v) => body(mix(PI / 2, PI * 1.5, u), mix(bottom, 1.385, v)), 10, 16, { part: 'back', spot: p => [p[0], p[1]], joint: spine });
  sheet((u, v) => { const a = u * 2 * PI, y = mix(0.7, 0.86, v); return [sin(a) * 0.15 * hips, y, -cos(a) * 0.108]; }, 14, 3, { color: k.pants, joint: 'hips' });
  if (skirt) sheet((u, v) => { const a = u * 2 * PI, r = mix(0.215, 0.158, v ** 0.8) + sin(a * 8) * 0.006 * (1 - v); return [sin(a) * r * hips, mix(0.42, 0.86, v), -cos(a) * r * 0.85]; }, 32, 6, { color: k.pants, joint: 'hips' });

  // ---- Arms and hands ----
  const long = k.sleeves === 'long', big = k.arms ?? 1;
  for (const s of [-1, 1]) {
    const J = s > 0 ? 'R' : 'L', x = s * armX, bend = p => { const t = ease(0.97, 1.07, p[1]); return [['arm' + J, t], ['fore' + J, 1 - t]]; };
    const limb = (list, opts, n = 14) => sheet((u, v) => { const a = u * 2 * PI, y = mix(list[0][0], list.at(-1)[0], v), [r] = along([...list].reverse(), y); return [x + sin(a) * r, y, -cos(a) * r]; }, 10, n, { joint: bend, ...opts });
    limb([[1.27, 0.044 * big], [1.1, 0.043 * big], [1.02, 0.038 * big], [0.93, 0.041 * big], [0.77, 0.027]], { color: skin });
    const end = long ? 0.785 : k.top === 'tank' ? 1.24 : k.rolled ? 1.0 : 1.09, wide2 = 0.052 * big + loose * 0.5;
    limb([[SHOULDER + 0.026, 0.002], [SHOULDER + 0.02, 0.024 * big], [SHOULDER - 0.003, 0.043 * big], [SHOULDER - 0.04, 0.052 * big], [1.19, wide2 + 0.003], [end, long ? 0.041 : wide2 + 0.005]], { part: 'sleeve', spot: (p, u, v) => [u, 1 - v] }, long ? 16 : 12);
    if (k.rolled) limb([[1.03, wide2 + 0.01], [1.012, wide2 + 0.013], [0.99, wide2 + 0.008]], { color: shadeOf(k.shirt, -0.05) }, 3);
    ball(x, 0.695, -0.004, 0.024, 0.085, 0.04, { color: skin, joint: 'fore' + J }, 10, 8);
    ball(x - s * 0.006, 0.725, -0.042, 0.014, 0.04, 0.019, { color: skin, joint: 'fore' + J }, 8, 6);
    if (k.watch && s < 0) { limb([[0.822, 0.034 * big], [0.812, 0.036 * big], [0.788, 0.036 * big], [0.778, 0.033 * big]], { color: '#17181b' }, 3); ball(x - 0.036 * big, 0.8, 0, 0.01, 0.026, 0.026, { color: '#c9ccca', joint: 'fore' + J }, 10, 6); ball(x - 0.04 * big, 0.8, 0, 0.0095, 0.021, 0.021, { color: '#1c2a5c', joint: 'fore' + J }, 10, 6); }
    if (k.tattoo && s > 0) for (const [dy, r] of [[0, 0.017], [0.03, 0.011]]) sheet((u, v) => { const a = u * 2 * PI, q = r * mix(0.55, 1, v); return [x + 0.0375 * big, 0.86 + dy + sin(a) * q, cos(a) * q * 0.9]; }, 10, 1, { color: '#5a6a74', joint: 'fore' + J });
  }

  // ---- Legs and shoes ----
  const baggy = k.baggy ?? 0;
  for (const s of [-1, 1]) {
    const J = s > 0 ? 'R' : 'L', x = s * 0.088, bend = p => { const t = ease(0.38, 0.5, p[1]); return [['leg' + J, t], ['shin' + J, 1 - t]]; };
    const list = [[0.05, 0.052 + baggy * 1.1], [0.16, 0.056 + baggy], [0.44, 0.064 + baggy], [0.64, 0.078 + baggy * 0.6], [0.8, 0.08]];
    if (skirt) list.forEach(q => { q[1] *= 0.68; });
    sheet((u, v) => { const a = (u * 2 - 1) * PI, y = mix(0.05, 0.8, v), [r] = along(list, y); return [x + sin(a) * r, y, -cos(a) * r]; }, 12, 14, skirt ? { color: skin, joint: bend } : { part: 'pants', spot: (p, u, v) => [u, v], joint: bend });
    const shoe = (y0, h, grow, color) => sheet((u, v) => { const a = u * 2 * PI, b = v * PI / 2, r = cos(b) ** 0.45, front = max(0, cos(a)); return [x + sin(a) * (0.05 + grow) * r, y0 + sin(b) * h * (1 - front * 0.35), -0.045 - cos(a) * (0.115 + grow) * r]; }, 16, 5, { color, joint: 'shin' + J });
    shoe(0.012, 0.085, 0, k.shoes); sheet((u, v) => { const a = u * 2 * PI; return [x + sin(a) * 0.054, v * 0.026, -0.045 - cos(a) * 0.119]; }, 16, 1, { color: k.sole ?? '#e9e7df', joint: 'shin' + J });
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(who, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(how, 4)); g.setIndex(idx);
  return { g, armX };
}

const blob = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false }), disc = new THREE.CircleGeometry(0.34, 16).rotateX(-PI / 2);

export function makePerson(look) {
  const group = new THREE.Group(), { g, armX } = build(look), map = paintPerson(look);
  const material = dayMaterial(new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide }));
  const mesh = new THREE.SkinnedMesh(g, material), bone = {}, rest = {};
  for (const n of names) {
    const [parent, x, y, z] = joints[n], fix = parent && /arm|fore/i.test(n) ? x * armX : x, b = bone[n] = new THREE.Bone(), tall = look.shape?.tall ?? 1;
    rest[n] = [fix, y > HEAD ? HEAD + (y - HEAD) * tall : y, z]; const up = rest[parent] ?? [0, 0, 0];
    b.position.set(rest[n][0] - up[0], rest[n][1] - up[1], rest[n][2] - up[2]); (bone[parent] ?? mesh).add(b);
  }
  mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(names.map(n => bone[n])));
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.35);
  const size = look.size ?? 1; mesh.scale.setScalar(size); group.add(mesh);
  const shadow = new THREE.Mesh(disc, blob); shadow.position.y = 0.02; group.add(shadow);

  // How the face rests: lids 0 is wide open, 1 is shut
  const { armR, foreR, armL, foreL, legR, shinR, legL, shinL, hips, chest, head, lids, eyeR, eyeL, browR, browL, mouth, specs } = bone;
  const calm = look.lids ?? 0.28, frown = look.brows ?? 0, at = { yaw: 0, pitch: 0, ex: 0, ey: 0, lid: calm, reach: 0, hip: 0, brow: 0, lean: 0, specs: 0, air: 0, run: 0, shout: 0, squat: 0, up: 0 };
  let phase = 0, swing = 0, held = null, time = Math.random() * 20, blink = 2, glance = [0, 0], shift = 1;
  const local = new THREE.Vector3(), go = (key, to, k) => { at[key] += (to - at[key]) * k; };
  mouth.scale.y = 0.001;

  return {
    group, bone, look, size, map,
    // Put something in the right hand, or null for empty hands
    hold(thing) { if (held) foreR.remove(held); held = thing; if (thing) { thing.position.set(-0.01, -0.36, -0.035); thing.rotation.set(-1.45, 0, 0); foreR.add(thing); } },
    dispose() { g.dispose(); map.dispose(); material.dispose(); mesh.skeleton.dispose(); },
    // reach: holds the right hand out, even when empty
    // work: turns a wrench
    // see: a spot in the world to look at. talk: the mouth moves. pose: 'hip' puts a hand on the hip. raise: lifts one eyebrow. shout: arms up, yelling at the sky. astride: sitting on a very small horse
    animate(dt, speed, { see = null, talk = false, pose = null, raise = false, reach = false, work = false, air = false, lift = 0, dip = 0, ride = null, sit = false, climb = null, shout = false, astride = false } = {}) {
      time += dt; phase += dt * (air ? 0 : min(speed, 5 + (speed - 5) * 0.4)) * 3.5 / size;
      const k = min(1, dt * 9), walk = min(1, speed / 1.9);
      swing += (walk * (speed > 5.5 ? 1 : speed > 3 ? 0.75 : 0.5) - swing) * k;
      go('reach', held || reach ? 1 : 0, k); go('hip', pose === 'hip' && speed < 0.2 ? 1 : 0, min(1, dt * 5));
      const s = sin(phase) * swing, c = cos(phase), still = 1 - min(1, swing * 3), breath = sin(time * 1.7);
      legR.rotation.x = s; legL.rotation.x = -s;
      shinR.rotation.x = -max(0, c) * swing * 1.3 - swing * 0.12; shinL.rotation.x = -max(0, -c) * swing * 1.3 - swing * 0.12;
      const step = (1 - Math.abs(cos(phase))) * swing * 0.035;
      hips.position.y = 0.84 - step; hips.rotation.y = s * 0.12; hips.rotation.z = still * sin(time * 0.45) * 0.018; hips.position.x = still * sin(time * 0.45) * 0.012;
      chest.rotation.set(-swing * 0.07 + breath * 0.008, -s * 0.22, -hips.rotation.z);
      // Jumping: one knee up, arms out. The shadow stays on the ground
      go('air', air ? 1 : 0, min(1, dt * 14)); go('run', speed > 5.5 ? 1 : 0, min(1, dt * 6)); shadow.position.y = 0.02 - lift / size; hips.position.y -= dip * 0.8;
      if (at.air > 0.01 || dip > 0.005) {
        const a = at.air, bend = dip * 5;
        legR.rotation.x = mix(legR.rotation.x, 0.95, a) + bend; legL.rotation.x = mix(legL.rotation.x, -0.3, a) + bend;
        shinR.rotation.x = mix(shinR.rotation.x, -1.25, a) - bend * 2; shinL.rotation.x = mix(shinL.rotation.x, -0.75, a) - bend * 2;
      }
      chest.rotation.x -= at.run * 0.14 + at.air * 0.08;
      const out = at.air * 0.75 + 0.09 + (look.body?.belly ?? 0) * 0.5 + (look.loose ?? 0);
      armR.rotation.set(mix(-s * 0.85, 0.2, at.reach) + breath * 0.012, 0, out); foreR.rotation.set(mix(0.16 + swing * 0.55, 1.25, at.reach) + (work ? sin(time * 8) * 0.28 : 0), 0, 0);
      armL.rotation.set(mix(s * 0.85 + breath * 0.012, -0.28, at.hip), 0, mix(-out, -0.78, at.hip)); foreL.rotation.set(mix(0.16 + swing * 0.55, 0.35, at.hip), 0, mix(0, 1.62, at.hip));

      // On the bike: sitting, feet on the pegs, hands on the bars. Squats before a hop and stands up in the air
      shadow.visible = !ride;
      if (ride) {
        go('squat', ride.squat, min(1, dt * 14)); go('up', ride.air ? 1 : 0, min(1, dt * 10)); const q = at.squat, a = at.up;
        hips.position.y = 0.86 - q * 0.04 + a * 0.13; hips.position.x = 0; hips.rotation.set(0, 0, 0); hips.position.z = q * 0.08 + a * 0.05;
        for (const [leg, shin, side] of [[legR, shinR, 1], [legL, shinL, -1]]) { leg.rotation.set(1.3 - a * 0.3 + q * 0.08, 0, side * 0.13); shin.rotation.x = -1.5 + a * 0.45 - q * 0.1; }
        chest.rotation.set(-0.22 - q * 0.3 - a * 0.12, 0, 0);
        armR.rotation.set(0.72 + q * 0.3 + ride.steer * 0.16, 0, 0.3); armL.rotation.set(0.72 + q * 0.3 - ride.steer * 0.16, 0, -0.3); foreR.rotation.set(0.75 + a * 0.1, 0, -0.1); foreL.rotation.set(0.75 + a * 0.1, 0, 0.1);
        const { hands = 0, fly = 0 } = ride;   // tricks: arms out, or stretched out behind the bike
        if (hands) { for (const [arm, fore, side] of [[armR, foreR, 1], [armL, foreL, -1]]) { arm.rotation.set(mix(arm.rotation.x, 0.35, hands), 0, side * mix(0.3, 2.1, hands)); fore.rotation.x = mix(fore.rotation.x, 0.15, hands); } chest.rotation.x += hands * 0.3; }
        if (fly) { hips.position.y += fly * 0.38; hips.position.z += fly * 0.5; hips.rotation.x = -fly * 1.05; chest.rotation.x = mix(chest.rotation.x, -0.12, fly); for (const [leg, shin, side] of [[legR, shinR, 1], [legL, shinL, -1]]) { leg.rotation.set(mix(leg.rotation.x, -0.25, fly), 0, side * mix(0.13, 0.2, fly)); shin.rotation.x = mix(shin.rotation.x, -0.1, fly); } armR.rotation.x = mix(armR.rotation.x, 1.75, fly); armL.rotation.x = mix(armL.rotation.x, 1.75, fly); foreR.rotation.x = mix(foreR.rotation.x, 0.15, fly); foreL.rotation.x = mix(foreL.rotation.x, 0.15, fly); }
      } else { hips.position.z = 0; legR.rotation.z = legL.rotation.z = 0; }

      // In an armchair, or on a ladder
      if (sit) {
        shadow.visible = false; hips.position.y = 0.55; hips.position.z = 0.1; hips.rotation.set(0, 0, 0); chest.rotation.set(0.12 + breath * 0.01, 0, 0);
        for (const [leg, shin, side] of [[legR, shinR, 1], [legL, shinL, -1]]) { leg.rotation.set(1.42, 0, side * 0.1); shin.rotation.x = -1.36; }
        if (!held) armR.rotation.set(0.5, 0, 0.34); armL.rotation.set(0.5, 0, -0.34); foreR.rotation.set(held ? 1.5 : 0.95, 0, 0); foreL.rotation.set(0.95, 0, 0);
      }
      if (climb !== null) {
        const a = sin(climb); shadow.visible = false; hips.position.z = 0.12; chest.rotation.set(-0.06, a * 0.08, 0);
        armR.rotation.set(2.25 + a * 0.4, 0, 0.12); armL.rotation.set(2.25 - a * 0.4, 0, -0.12); foreR.rotation.set(0.55 - a * 0.3, 0, 0); foreL.rotation.set(0.55 + a * 0.3, 0, 0);
        legR.rotation.x = 0.75 - a * 0.45; legL.rotation.x = 0.75 + a * 0.45; shinR.rotation.x = -1.05 + a * 0.4; shinL.rotation.x = -1.05 - a * 0.4;
      }

      // On Artex. Her feet almost reach the ground
      if (astride) {
        shadow.visible = false; hips.position.y = 0.87 + sin(time * 5.5) * 0.008; hips.rotation.set(0, 0, sin(time * 2.75) * 0.03); chest.rotation.set(0.04 + breath * 0.01, 0, -hips.rotation.z);
        for (const [leg, shin, side] of [[legR, shinR, 1], [legL, shinL, -1]]) { leg.rotation.set(0.72, 0, side * 0.46); shin.rotation.set(-0.95, 0, side * -0.2); }
        armR.rotation.set(0.62, 0, -0.06); armL.rotation.set(0.62, 0, 0.06); foreR.rotation.set(0.75, 0, -0.18); foreL.rotation.set(0.75, 0, 0.18);
      }

      // Yelling: both arms up and shaking, leaning back, mouth wide open
      go('shout', shout ? 1 : 0, min(1, dt * 11)); const loud = at.shout;
      if (loud > 0.01) {
        armR.rotation.x = mix(armR.rotation.x, 1.9 + sin(time * 13) * 0.22, loud); armL.rotation.x = mix(armL.rotation.x, 1.9 + sin(time * 13 + 2) * 0.22, loud); armR.rotation.z = mix(armR.rotation.z, 0.55, loud); armL.rotation.z = mix(armL.rotation.z, -0.55, loud);
        foreR.rotation.set(mix(foreR.rotation.x, 0.7 + sin(time * 17) * 0.3, loud), 0, 0); foreL.rotation.set(mix(foreL.rotation.x, 0.7 + sin(time * 17 + 1) * 0.3, loud), 0, 0); chest.rotation.x += loud * 0.14;
      }

      // Where to look: first with the eyes, then the head follows
      let yaw = 0, pitch = 0;
      if (see) {
        local.set(see.x - group.position.x, 0, see.z - group.position.z); const far = max(0.4, Math.hypot(local.x, local.z)), way = Math.atan2(-local.x, -local.z) - group.rotation.y;
        yaw = Math.atan2(sin(way), cos(way)); pitch = Math.atan2((see.y ?? 1.6) - group.position.y - 1.66 * size, far);
        if (abs(yaw) > 1.7) yaw = pitch = 0;
      } else {
        shift -= dt; if (shift < 0) { shift = 1 + Math.random() * 3; glance = [(Math.random() - 0.5) * 1.1, (Math.random() - 0.6) * 0.35]; }
        [yaw, pitch] = glance;
      }
      go('yaw', max(-0.85, min(0.85, yaw * (see ? 0.85 : 0.6))), min(1, dt * 6)); go('pitch', max(-0.4, min(0.4, pitch * 0.7)), min(1, dt * 6));
      head.rotation.set(at.pitch + (talk ? sin(time * 9) * 0.03 : 0), at.yaw - chest.rotation.y * 0.8, sin(time * 0.6) * 0.02);
      go('ex', max(-0.5, min(0.5, yaw - at.yaw)), min(1, dt * 16)); go('ey', max(-0.3, min(0.3, pitch - at.pitch)), min(1, dt * 16));
      const wander = look.walleye ?? 0.05;
      eyeR.rotation.set(at.ey, at.ex - wander, 0); eyeL.rotation.set(at.ey + wander * 0.4, at.ex + wander, 0);
      blink -= dt; if (blink < -0.16) blink = 1.5 + Math.random() * 4;
      go('lid', blink < 0 ? 1 : calm - at.ey * 0.4, min(1, dt * 28)); lids.rotation.x = mix(0.95, -1.15, at.lid);
      go('brow', raise ? 1 : 0, min(1, dt * 7));
      browR.position.y = rest.browR[1] - rest.head[1] + at.brow * 0.022 + (talk ? sin(time * 5) * 0.004 : 0); browL.position.y = rest.browL[1] - rest.head[1] - at.brow * 0.004 + (talk ? sin(time * 5) * 0.004 : 0);
      browR.rotation.z = frown + at.brow * 0.12; browL.rotation.z = -frown;
      mouth.scale.y = talk ? 0.25 + 0.75 * abs(sin(time * 11) * sin(time * 6.3)) : 0.001; mouth.scale.x = talk ? 1 : 0.001;
      if (loud > 0.01) { mouth.scale.y = mix(mouth.scale.y, 1.35 + abs(sin(time * 9)) * 0.45, loud); mouth.scale.x = mix(mouth.scale.x, 1.25, loud); }
      go('specs', look.glasses === 'shades' && (raise || talk) ? 1 : 0, min(1, dt * 5)); specs.position.y = rest.specs[1] - rest.head[1] - at.specs * 0.052; specs.rotation.x = -at.specs * 0.12;
    },
  };
}
