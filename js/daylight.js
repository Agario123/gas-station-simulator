// Day and night: sky, sun, moon, stars, and the lamps that come on after dark.
// The store has its own lights, so the inside looks the same at any hour.
import * as THREE from './three.js';

const LAMPS = 4, BALES = 6;
const CAVE = { x: 1990.4, y: -0.2, z: -9.8, w: 22.4, h: 4, d: 16, step: 0.4 };   // the bunker, for its light

// Soft random patterns that repeat without a seam: three with patches of different sizes, and a fine grain
function noisePicture(size = 256) {
  let seed = 19; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, data = new Uint8Array(size * size * 4);
  [[4, 8, 16, 32], [5, 10, 20, 40], [8, 16, 32, 64], [64, 128]].forEach((steps, channel) => {
    const sum = new Float32Array(size * size); let low = 9, high = -9;
    steps.forEach((n, k) => { const dots = Float32Array.from({ length: n * n }, random), s = t => t * t * (3 - 2 * t); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x / size * n, v = y / size * n, i = Math.floor(u), j = Math.floor(v), a = s(u - i), b = s(v - j), at = (p, q) => dots[(q % n) * n + p % n]; sum[y * size + x] += ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) * 0.6 ** k; } });
    for (const v of sum) { low = Math.min(low, v); high = Math.max(high, v); } sum.forEach((v, i) => { data[i * 4 + channel] = (v - low) / (high - low) * 255; });
  });
  const map = new THREE.DataTexture(data, size, size); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.needsUpdate = true; return map;
}
export const shared = {
  uNoise: { value: noisePicture() },
  uHay: { value: new THREE.Vector4() },           // the part of the map with bales in it: x0, x1, z0, z1
  uBales: { value: Array.from({ length: BALES }, () => new THREE.Vector4(9999, 0, 1, 1)) },   // heavy things that darken the ground: x, z, half width, half depth
  uOut: { value: new THREE.Color(1, 1, 1) },      // how bright it is outdoors
  uIn: { value: new THREE.Color(1, 1, 1) },       // the store lights
  uBulb: { value: 1 },                            // things that shine inside, like the ceiling lights
  uCold: { value: 1 },                            // the walk-in lights, on top of that
  uFrost: { value: new THREE.Vector3() }, uCorner: { value: new THREE.Vector4() }, uPane: { value: new THREE.Vector4() },   // where the walk-in is
  uCloud: { value: new THREE.Color(1, 1, 1) },
  uLamp: { value: 0 },                            // 0 off, 1 on
  uBox: { value: new THREE.Vector4() },           // the store: x0, x1, z0, z1
  uLanterns: { value: [1, 1, 1, 1] },             // the lanterns in the barn, from back to front: 1 on, 0 out
  uBarn: { value: new THREE.Vector4(9e3, 9e3, 9e3, 9e3) }, uGable: { value: new THREE.Vector4(1, 1, 1, 1) },   // Theresa's barn: x0, x1, z0, z1, and eave, roof slope, half the aisle, distance between lanterns
  uDoor: { value: new THREE.Vector4() },          // the alcove cut out of it: middle x, half width, depth, slant
  uLamps: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) },
  uPower: { value: new Array(LAMPS).fill(0) }, uOn: { value: new Array(LAMPS).fill(1) },   // on: 0 when these lamps have failed
  uBeam: { value: new THREE.Vector4(0, 0, 0, 1) }, uRide: { value: 0 },   // the bike's headlight: x, z and which way it shines, and whether it is on
  uCave: { value: null }, uFrom: { value: null }, uFire: { value: new THREE.Vector4(0, 0, 0, 1) }, uFlame: { value: new THREE.Vector3() },   // the bunker: light in every spot, where it comes from, and the fire
};
// Light in the bunker. All lamps were added up once, in bakeCave, so this is only two lookups. For people and things that move. The fire flickers, so it is worked out here
const f = v => v.toFixed(3);
const DENLIGHT = `precision highp sampler3D; uniform sampler3D uCave, uFrom; uniform vec4 uFire; uniform vec3 uFlame;
vec3 den(vec3 p, vec3 n) {
  vec3 at = (p - vec3(${f(CAVE.x)}, ${f(CAVE.y)}, ${f(CAVE.z)})) / vec3(${f(CAVE.w)}, ${f(CAVE.h)}, ${f(CAVE.d)}), from = texture(uFrom, at).xyz, d = uFire.xyz - p; float q = dot(d, d);
  return min(vec3(0.4, 0.34, 0.32) + texture(uCave, at).rgb * (0.35 + 0.65 * (max(0.0, dot(n, from)) + 0.25 * (1.0 - min(1.0, length(from))))) + uFlame * (0.35 + 0.65 * max(0.0, dot(n, d * inversesqrt(q + 0.001)))) / (1.0 + q * uFire.w), vec3(1.35));
}`;
function bakeCave(lamps) {
  const n = [CAVE.w, CAVE.h, CAVE.d].map(v => Math.round(v / CAVE.step)), light = new Uint16Array(n[0] * n[1] * n[2] * 4), from = new Uint16Array(light.length), half = THREE.DataUtils.toHalfFloat; let i = 0;
  for (let c = 0; c < n[2]; c++) for (let b = 0; b < n[1]; b++) for (let a = 0; a < n[0]; a++, i += 4) {
    const x = CAVE.x + (a + 0.5) * CAVE.step, y = CAVE.y + (b + 0.5) * CAVE.step, z = CAVE.z + (c + 0.5) * CAVE.step; let R = 0, G = 0, B = 0, X = 0, Y = 0, Z = 0, W = 0;
    for (const [lx, ly, lz, k, r, g, bl] of lamps) { const dx = lx - x, dy = ly - y, dz = lz - z, q = dx * dx + dy * dy + dz * dz, s = 1 / (1 + q * k), w = (r + g + bl) * s, l = w / Math.sqrt(q + 0.02); R += r * s; G += g * s; B += bl * s; X += dx * l; Y += dy * l; Z += dz * l; W += w; }
    light[i] = half(R); light[i + 1] = half(G); light[i + 2] = half(B); from[i] = half(X / W); from[i + 1] = half(Y / W); from[i + 2] = half(Z / W);
  }
  return [light, from].map(data => { const t = new THREE.Data3DTexture(data, ...n); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
}
// For the rooms of the bunker: the light is painted into the shapes once, so drawing them costs next to nothing.
// Big surfaces are cut into pieces where the light changes, so the pools of light stay soft. The fire is kept apart, because it flickers.
// Gives back one shape for each room, so rooms that are out of sight are skipped
export function paintLight(geometry, lamps) {
  const { position, normal, color } = geometry.attributes, pos = Array.from(position.array), nor = Array.from(normal.array), col = Array.from(color.array), todo = [], cut = new Map(), src = geometry.index.array, lights = [], base = [0.4, 0.34, 0.32], low = [0.597, 0.578, 0.539], rooms = {};
  const shine = (x, y, z, nx, ny, nz) => {   // red, green, blue, and how much of the fire
    x += nx * 0.2; y += ny * 0.2; z += nz * 0.2; const sum = [...base, 0];
    lamps.forEach(([lx, ly, lz, k, r, g, b], j) => { const dx = lx - x, dy = ly - y, dz = lz - z, q = dx * dx + dy * dy + dz * dz, s = (0.35 + 0.65 * Math.max(0, (nx * dx + ny * dy + nz * dz) / Math.sqrt(q + 0.001))) / (1 + q * k); if (j) { sum[0] += r * s; sum[1] += g * s; sum[2] += b * s; } else sum[3] = s; }); return sum;
  };
  const light = i => lights[i] ??= shine(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]);
  const far = (a, b) => (pos[a * 3] - pos[b * 3]) ** 2 + (pos[a * 3 + 1] - pos[b * 3 + 1]) ** 2 + (pos[a * 3 + 2] - pos[b * 3 + 2]) ** 2, bright = l => l[0] + l[1] + l[2] + l[3] * 2.5, half = (l, a, b, k) => (l[a * 3 + k] + l[b * 3 + k]) / 2;
  // The middle of an edge, if the light there is not simply halfway between its ends. Neighbors share it, so there are never gaps
  const split = (a, b) => {
    const l = far(a, b); if (l < 0.2) return -1;
    const key = a < b ? a * 4194304 + b : b * 4194304 + a; let m = cut.get(key); if (m !== undefined) return m;
    const there = shine(half(pos, a, b, 0), half(pos, a, b, 1), half(pos, a, b, 2), half(nor, a, b, 0), half(nor, a, b, 1), half(nor, a, b, 2)), mean = (bright(light(a)) + bright(light(b))) / 2;
    if (l < 6 && Math.abs(bright(there) - mean) < mean * 0.05) m = -1;
    else { m = pos.length / 3; lights[m] = there; for (const l of [pos, nor, col]) l.push(half(l, a, b, 0), half(l, a, b, 1), half(l, a, b, 2)); }
    cut.set(key, m); return m;
  };
  const unseen = t => { const y = Math.max(...t.map(i => pos[i * 3 + 1])), n = t[0] * 3, x = pos[n], z = pos[n + 2]; return nor[n + 1] < -0.9 && y < 0.03 || nor[n + 1] > 0.9 && y > 3.41 || nor[n] < -0.9 && x < -9.05 || nor[n + 2] > 0.9 && z > 6.05; };   // the outside of the bunker
  for (let i = 0; i < src.length; i += 3) {
    const first = [src[i], src[i + 1], src[i + 2]]; if (unseen(first)) continue; todo.push(first);
    while (todo.length) {
      const t = todo.pop(); let best = -1, long = 0, m = -1; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], l = far(a, b); if (l > long && l >= 0.2) { const q = split(a, b); if (q >= 0) { best = k; long = l; m = q; } } }
      if (best >= 0) { const a = t[best], b = t[(best + 1) % 3], c = t[(best + 2) % 3]; todo.push([a, m, c], [m, b, c]); continue; }
      const x = (pos[t[0] * 3] + pos[t[1] * 3] + pos[t[2] * 3]) / 3, z = (pos[t[0] * 3 + 2] + pos[t[1] * 3 + 2] + pos[t[2] * 3 + 2]) / 3; (rooms[z < -6.02 ? 'study' : x > 9 ? 'entry' : (x > 0 ? 'bar' : 'lounge') + (z > 0)] ??= []).push(...t);
    }
  }
  geometry.dispose();
  return Object.values(rooms).map(list => {
    const at = new Map(), used = [], index = list.map(i => { let n = at.get(i); if (n === undefined) { n = used.length; at.set(i, n); used.push(i); } return n; }), n = used.length, P = new Float32Array(n * 3), lit = new Float32Array(n * 3), fire = new Float32Array(n * 3);
    used.forEach((i, o) => { const l = light(i), up = nor[i * 3 + 1] * 0.5 + 0.5; for (let k = 0; k < 3; k++) { const c = col[i * 3 + k] * 0.796 * (low[k] + (1 - low[k]) * up); P[o * 3 + k] = pos[i * 3 + k]; lit[o * 3 + k] = c * Math.min(1.35, l[k]); fire[o * 3 + k] = c * l[3]; } });
    const g = new THREE.BufferGeometry(); for (const [name, data] of [['position', P], ['color', lit], ['aFire', fire]]) g.setAttribute(name, new THREE.BufferAttribute(data, 3)); g.setIndex(index); return g;
  });
}
export function denMaterial() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  m.onBeforeCompile = s => { s.uniforms.uFlame = shared.uFlame; s.vertexShader = 'attribute vec3 aFire; uniform vec3 uFlame;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb += aFire * uFlame;'); };
  m.customProgramCacheKey = () => 'den';
  return m;
}
const GLSL = `varying vec3 vSpot; uniform vec3 uOut, uCloud, uIn; uniform float uLamp, uBulb, uCold, uRide; uniform vec4 uBeam; uniform vec3 uFrost; uniform vec4 uCorner, uPane, uBox, uDoor, uLamps[${LAMPS}]; uniform float uPower[${LAMPS}], uOn[${LAMPS}];
${DENLIGHT}
// The bunker is far off to the side and has its own pools of warm light
uniform vec4 uBarn, uGable;
bool below(vec3 p) { return p.x > 1500.0; }
vec3 cozy(vec3 p) { return den(p, normalize(cross(dFdx(p), dFdy(p)))); }
bool indoors(vec3 p) { return p.x > uBox.x && p.x < uBox.y && p.z > uBox.z && p.z < uBox.w && p.y < 3.25 && !(p.z > uBox.w - uDoor.z && abs(p.x - uDoor.x) < uDoor.y + (p.z - uBox.w + uDoor.z) * uDoor.w); }
float frost(vec3 p) {
  if (uCold > 0.99 || p.x > uFrost.x) return 1.0;
  vec2 c = uCorner.zw - uCorner.xy;
  float away = min(min(p.z - uFrost.y, p.x - uFrost.z), dot(p.xz - uCorner.xy, normalize(vec2(-c.y, c.x))));
  bool glass = p.y > uPane.x && p.y < uPane.y && p.x < uPane.z && p.z < uPane.w;   // behind the doors, right up to the glass
  return away < (glass ? 0.222 : 0.1) ? uCold : 1.0;
}
// Lamps and lit signs that belong to a part of the lot whose lights have failed
float alive(vec3 p) { float on = 1.0; if (p.y < 8.0) for (int i = 0; i < ${LAMPS}; i++) { vec2 d = abs(p.xz - uLamps[i].xy) - uLamps[i].zw; if (max(d.x, d.y) < 0.75) on = min(on, uOn[i]); } return on; }
// The barn is dim: daylight falls in at both ends, and old lanterns hang along the middle
uniform float uLanterns[4];
bool barn(vec3 p) { return p.x > uBarn.x && p.x < uBarn.y && p.z > uBarn.z && p.z < uBarn.w && p.y < uGable.x + min(p.x - uBarn.x, uBarn.y - p.x) * uGable.y; }
vec3 barnTone(vec3 p) {
  float side = abs(p.x - 0.5 * (uBarn.x + uBarn.y)), deep = min(p.z - uBarn.z, uBarn.w - p.z), stall = max(side - uGable.z, 0.0), along = mod(p.z - uBarn.z, uGable.w) - 0.5 * uGable.w;
  float day = 0.16 + 0.75 * exp(-deep / 4.5 - stall * 0.35), lamp = 1.0 / (1.0 + 0.2 * (along * along + side * side + (p.y - 2.8) * (p.y - 2.8)) + stall * 0.5);
  float cell = clamp((p.z - uBarn.z) / uGable.w, 0.0, 3.999), part = fract(cell) - 0.5; int mine = int(cell), next = clamp(mine + (part > 0.0 ? 1 : -1), 0, 3);
  lamp *= mix(uLanterns[mine], uLanterns[next], smoothstep(0.25, 0.5, abs(part)) * 0.5);
  return min(vec3(1.0), uOut * day + vec3(1.0, 0.74, 0.45) * 0.85 * lamp);
}
vec3 dayTone(vec3 p) {
  if (below(p)) return cozy(p);
  if (indoors(p)) return uIn * frost(p);
  if (barn(p)) return barnTone(p);
  if (uLamp < 0.01) return uOut;
  float lit = 0.0;
  for (int i = 0; i < ${LAMPS}; i++) { vec2 d = max(abs(p.xz - uLamps[i].xy) - uLamps[i].zw, 0.0); lit += uPower[i] * uOn[i] * exp(-dot(d, d) / 11.0); }
  vec3 sum = uOut + vec3(1.0, 0.95, 0.84) * min(lit, 0.95) * uLamp * step(p.y, 4.65);
  if (uRide > 0.0) { vec2 q = p.xz - uBeam.xy; float ahead = dot(q, uBeam.zw), side = abs(q.x * uBeam.w - q.y * uBeam.z) / (0.5 + max(ahead, 0.0) * 0.3); sum += vec3(0.95, 0.88, 0.7) * uRide * smoothstep(0.3, 2.5, ahead) * exp(-ahead * ahead / 620.0) * (1.0 - smoothstep(0.25, 1.0, side)); }
  return min(vec3(1.0), sum);
}`;
// The ground: patches of darker, drier and bare grass, or stains and grain on pavement. fine: how much grain
export const EARTH = `uniform sampler2D uNoise; uniform vec4 uHay, uBales[${BALES}];
// The same colors for a tuft of grass, without the small details
vec3 turf(vec2 p, vec3 c) {
  vec3 a = texture2D(uNoise, p / 83.0).rgb, b = texture2D(uNoise, p / 19.0 + 0.37).rgb;
  c *= 0.92 + (a.r - 0.5) * 0.5 + (b.g - 0.5) * 0.5;
  return mix(c, c * vec3(1.22, 1.0, 0.8), smoothstep(0.48, 0.72, a.g * 0.6 + b.r * 0.4) * 0.65);
}
vec3 earth(vec2 p, vec3 c, float fine) {
  vec3 a = texture2D(uNoise, p / 83.0).rgb, b = texture2D(uNoise, p / 19.0 + 0.37).rgb;
  vec2 f = (texture2D(uNoise, p / 4.3).ab - 0.5) * fine; float grain = f.x, speck = f.y;
  if (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)) < 0.13) return c * (1.0 + (a.r - 0.5) * 0.22 + (b.g - 0.5) * 0.26 + grain * 0.3 + speck * 0.12) * (1.0 - 0.22 * smoothstep(0.66, 0.74, b.b));
  c *= 0.92 + (a.r - 0.5) * 0.5 + (b.g - 0.5) * 0.5 + grain * 0.65 + speck * 0.4;
  c = mix(c, c * vec3(1.22, 1.0, 0.8), smoothstep(0.48, 0.72, a.g * 0.6 + b.r * 0.4) * 0.65);
  c = mix(c, vec3(0.19, 0.13, 0.062) * (1.0 + grain + speck), smoothstep(0.66, 0.76, b.b * 0.75 + a.b * 0.25 + speck * 0.12) * 0.6);
  if (p.x < uHay.x || p.x > uHay.y || p.y < uHay.z || p.y > uHay.w) return c;
  float weight = 0.0; for (int i = 0; i < ${BALES}; i++) { vec2 d = max(abs(p - uBales[i].xy) - uBales[i].zw, 0.0); weight = max(weight, exp(-dot(d, d) * 5.0)); }
  return c * (1.0 - 0.74 * weight);
}`;
// kind: lit (solid things), sign (dark outside unless it is a tall light-up sign), glow (always bright, except clouds)
// name and more: for a material that changes something else as well
export function dayMaterial(material, kind = 'lit', name = '', more) {
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = 'varying vec3 vSpot;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vSpot = (modelMatrix * vec4(transformed, 1.0)).xyz${kind === 'lit' ? ' + normalize(mat3(modelMatrix) * objectNormal) * 0.2' : ''};`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', GLSL + '\nvoid main() {').replace('#include <opaque_fragment>', {
      lit: 'outgoingLight += reflectedLight.indirectDiffuse * (dayTone(vSpot) - 1.0); if (indoors(vSpot)) outgoingLight -= reflectedLight.directDiffuse * 0.75; else if (below(vSpot) || barn(vSpot)) outgoingLight -= reflectedLight.directDiffuse;',   // sunbeams are soft indoors
      sign: 'if (vSpot.y < 2.9) outgoingLight *= dayTone(vSpot); else outgoingLight *= mix(uOut, vec3(1.0), alive(vSpot));',
      glow: 'if (vSpot.y > 20.0) outgoingLight *= uCloud; else if (indoors(vSpot)) outgoingLight *= uBulb * frost(vSpot); else outgoingLight *= 0.1 + 0.9 * alive(vSpot);',
    }[kind] + '\n#include <opaque_fragment>');
    more?.(s);
  };
  material.customProgramCacheKey = () => 'day-' + kind + name;
  return material;
}

// hour: [top of the sky, horizon, outdoor light, sunlight strength, sunlight color, clouds]
const sky = [
  [0, '#070b1a', '#18203a', '#2b3658', 0.34, '#8fa8e0', '#2a3350'],
  [5.2, '#0a1024', '#232a48', '#2f3a5c', 0.3, '#8fa8e0', '#303958'],
  [5.8, '#22335c', '#8a6a80', '#565a78', 0, '#ffb080', '#7a6a80'],
  [6.6, '#4a76a8', '#f2b890', '#a89a9a', 0.9, '#ffb884', '#f0c8b0'],
  [8, '#5fa8d3', '#d9ebec', '#ffffff', 2, '#fff6e6', '#ffffff'],
  [16.8, '#5fa8d3', '#d9ebec', '#ffffff', 2, '#fff6e6', '#ffffff'],
  [18.6, '#4f7db4', '#f6bd86', '#d8bca8', 1.5, '#ffbe80', '#ffd2ac'],
  [19.7, '#33457c', '#ee8a62', '#8a7484', 0.7, '#ff9458', '#d88a80'],
  [20.4, '#182344', '#6a4a6c', '#4a4c6c', 0, '#ff9458', '#5a4a68'],
  [21.2, '#0a1024', '#232a48', '#2f3a5c', 0.3, '#8fa8e0', '#303958'],
  [24, '#070b1a', '#18203a', '#2b3658', 0.34, '#8fa8e0', '#2a3350'],
];
const parsed = sky.map(([h, ...v]) => [h, ...v.map(c => typeof c === 'string' ? new THREE.Color(c) : c)]);
const ramp = (h, a, b) => Math.max(0, Math.min(1, (h - a) / (b - a)));

export function makeDaylight(scene, layout) {
  const { inside, alcove, lamps } = layout.lights;
  shared.uBox.value.set(inside.x0, inside.x1, inside.z0, inside.z1);
  shared.uDoor.value.set(alcove.x, alcove.half, alcove.depth, alcove.slant);
  const { cold } = layout.haunt; shared.uFrost.value.set(cold.x, cold.front, cold.side); shared.uCorner.value.set(...cold.corner); shared.uPane.value.set(...cold.glass);
  lamps.forEach((l, i) => { shared.uLamps.value[i].set(l.x, l.z, l.w / 2, l.d / 2); shared.uPower.value[i] = l.power; });

  scene.fog = new THREE.Fog('#cfe5ea', 70, 190);
  const dome = new THREE.SphereGeometry(180, 16, 12), at = dome.attributes.position, paint = new THREE.Float32BufferAttribute(new Float32Array(at.count * 3), 3);
  dome.setAttribute('color', paint);
  const heaven = new THREE.Group(); scene.add(heaven);   // stays around the camera, so you never ride out from under it
  const back = o => { o.renderOrder = -1; o.frustumCulled = false; heaven.add(o); return o; };
  const far = (color, opts) => ({ color, fog: false, depthWrite: false, ...opts });
  back(new THREE.Mesh(dome, new THREE.MeshBasicMaterial(far('#ffffff', { vertexColors: true, side: THREE.BackSide })))).renderOrder = -3;
  const spots = []; for (let i = 0; i < 320; i++) { const y = 0.08 + Math.random() * 0.9, a = Math.random() * 6.283, r = Math.sqrt(1 - y * y); spots.push(Math.cos(a) * r * 172, y * 172, Math.sin(a) * r * 172); }
  const stars = back(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)), new THREE.PointsMaterial(far('#ffffff', { size: 2, sizeAttenuation: false, transparent: true }))));
  stars.renderOrder = -2;
  const ball = (r, color) => back(new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial(far(color, { transparent: true }))));
  const sunDisc = ball(9, '#fff3c8'), moonDisc = ball(6, '#e8ecf6');

  scene.add(new THREE.HemisphereLight('#ffffff', '#cbc8c2', 2.5));
  const sun = new THREE.DirectionalLight('#fff6e6', 2), aim = layout.sunTarget;
  sun.target.position.set(aim.x, 0, aim.z);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 36, bottom: -36, near: 1, far: 120 });
  sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);

  let warm = null, eyes = false;
  const mix = parsed[0].slice(1).map(v => v.isColor ? v.clone() : v), c = new THREE.Color();
  let black = false, gloom = 0, heavy = 0, painted = -9, shaded = -9, lit = true, flicker = -1;
  const place = (disc, h, rise, set) => { const t = (h - rise) / (set - rise) * Math.PI; disc.position.set(Math.cos(t) * 140, Math.sin(t) * 95 + 4, 80); disc.lookAt(heaven.position); disc.visible = t > -0.1 && t < 3.24; };
  const day = {
    night: 0, heaven,
    bunker(lamps, at) { warm = lamps[0]; const [x, y, z, k] = warm; shared.uFire.value.set(x + at, y, z, k); day.fire(1); day.dig = () => { if (!shared.uCave.value) [shared.uCave.value, shared.uFrom.value] = bakeCave(lamps.slice(1).map(([x, ...l]) => [x + at, ...l])); }; },
    fire(k) { shared.uFlame.value.set(warm[4] * k, warm[5] * k, warm[6] * k); },
    eyes(on) { if (on !== eyes) { eyes = on; painted = -9; } },   // seeing in the dark
    follow(x, z) { heaven.position.set(x, 0, z); },
    beam(bike) { shared.uRide.value = bike && day.night > 0.3 ? 0.85 : 0; if (bike) shared.uBeam.value.set(bike.x, bike.z, -Math.sin(bike.yaw), -Math.cos(bike.yaw)); },
    lamp(i, share) { shared.uOn.value[i] = share; },
    blackout(on) { black = on; },   // every light in the store off at once
    gloom(k) { gloom = k; },   // 1: a much darker night with haze close by
    cold(bright) { shared.uCold.value = bright; },
    // The store lights. They flicker for a moment when they go out or come back
    lights(on, dt) {
      if (black) { shared.uIn.value.setRGB(0.085, 0.095, 0.135); shared.uBulb.value = 0.05; lit = false; flicker = -1; return; }
      if (on !== lit) { lit = on; flicker = 0.7; }
      if (flicker < 0 && lit) return;
      flicker -= dt;
      const bright = flicker > 0 && Math.sin(flicker * 18) > 0.1 ? !lit : lit, { value } = shared.uIn;
      if (bright) value.setRGB(1, 1, 1); else { const o = shared.uOut.value; value.setRGB(0.07 + o.r * 0.24, 0.075 + o.g * 0.24, 0.1 + o.b * 0.24); }
      shared.uBulb.value = bright ? 1 : 0.1;
    },
    // Returns true when the shadows should be drawn again
    set(hour, calm = false) {
      if (heavy !== gloom) { heavy += Math.max(-0.02, Math.min(0.02, gloom - heavy)); if (Math.abs(gloom - heavy) < 0.001) heavy = gloom; painted = -9; scene.fog.near = 70 - heavy * 52; scene.fog.far = 190 - heavy * 85; }
      if (Math.abs(hour - painted) < 0.02) return false;
      painted = hour;
      const i = Math.max(1, parsed.findIndex(k => k[0] >= hour)), a = parsed[i - 1], b = parsed[i], t = (hour - a[0]) / (b[0] - a[0]);
      for (let k = 0; k < 6; k++) if (mix[k].isColor) mix[k].copy(a[k + 1]).lerp(b[k + 1], t); else mix[k] = a[k + 1] + (b[k + 1] - a[k + 1]) * t;
      const [high, low, out, power, tint, cloud] = mix;
      for (let k = 0; k < at.count; k++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(k) / 110))); paint.setXYZ(k, c.r, c.g, c.b); }
      paint.needsUpdate = true;
      scene.fog.color.copy(low); shared.uOut.value.copy(out); if (heavy) { shared.uOut.value.multiplyScalar(1 - heavy * 0.42); scene.fog.color.multiplyScalar(1 - heavy * 0.3); } if (eyes) { const o = shared.uOut.value; o.setRGB(Math.max(o.r, 0.62), Math.max(o.g, 0.85), Math.max(o.b, 0.6)); } shared.uCloud.value.copy(cloud);
      sun.color.copy(tint); sun.intensity = power;
      shared.uLamp.value = day.night = hour < 12 ? 1 - ramp(hour, 5.8, 6.8) : ramp(hour, 18.8, 19.8);
      stars.material.opacity = hour < 12 ? 1 - ramp(hour, 4.8, 5.8) : ramp(hour, 20.2, 21.4); stars.visible = stars.material.opacity > 0;
      place(sunDisc, hour, 5.8, 20.4); place(moonDisc, hour < 12 ? hour + 24 : hour, 20.4, 29.8);
      // The sun really crosses the sky, but shadows only move in small steps to keep the game smooth
      const dark = hour < 5.8 || hour >= 20.4, step = dark ? (hour < 12 ? -2 : -1) : Math.round(hour * 4);
      if (step === shaded || (calm && Math.abs(step) - Math.abs(shaded) < 8 && step > 0 && shaded > 0)) return false;
      shaded = step;
      const s = dark ? 0.55 : ramp(step / 4, 5.8, 20.4), arc = s * Math.PI;
      sun.position.set(aim.x + Math.cos(arc) * 34, 16 + Math.sin(arc) * 22, aim.z + 24);
      return true;
    },
  };
  return day;
}
