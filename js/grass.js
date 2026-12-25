// Grass tufts. One patch of them stays around the camera, so there is grass everywhere but very little to draw.
// A small map, painted from the layouts, says where grass may grow: not on roads, the lot or the plowed field.
import * as THREE from './three.js';
import { shoreline } from './props-country.js';
import { dayMaterial, shared, EARTH } from './daylight.js';

const LAYERS = [[12, 2600], [34, 3600]];   // [how far it reaches in meters, how many tufts]: thick close by, thinner far away
const AREA = { x: -240, z: -320, w: 480, d: 430 }, DETAIL = 2;   // pixels per meter

function paintMap(layout, roads) {
  const cv = document.createElement('canvas'); cv.width = AREA.w * DETAIL; cv.height = AREA.d * DETAIL;
  const g = cv.getContext('2d'); g.scale(DETAIL, DETAIL); g.translate(-AREA.x, -AREA.z); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#f00'; g.fillRect(AREA.x, AREA.z, AREA.w, AREA.d);
  const rect = (t, c, more = 0.3) => { g.fillStyle = c; g.fillRect(t.x - t.w / 2 - more, t.z - t.d / 2 - more, t.w + more * 2, t.d + more * 2); };
  for (const t of [...roads.things, ...layout.things]) {
    if (t.kind === 'field') rect(t, t.color === '#949850' ? '#ff0' : '#000', 0);   // red: grass, green on top: dry pasture
    if (t.kind === 'highway' || t.kind === 'ground' && t.color !== 'grass') rect(t, '#000');
    if (t.kind === 'flat' && t.points) { g.fillStyle = g.strokeStyle = '#000'; g.lineWidth = 0.6; g.beginPath(); t.points.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.closePath(); g.fill(); g.stroke(); }
    if (t.kind === 'corn' || t.kind === 'horsebarn') rect(t, '#000');
    if (t.kind === 'bikejump') { const long = t.gap + t.l * 2 + t.run * 2; rect({ x: t.x, z: t.z, w: t.turn % 2 ? t.w : long, d: t.turn % 2 ? long : t.w }, '#000', 0); }
    if (t.kind === 'pond') { g.fillStyle = '#000'; g.beginPath(); shoreline(t, 1).forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.fill(); }
    if (t.kind === 'road' || t.kind === 'dirtroad') { const line = new THREE.CatmullRomCurve3(t.points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); g.strokeStyle = '#000'; g.lineWidth = t.w + 0.5; g.beginPath(); line.getPoints(240).forEach((p, i) => i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z)); g.stroke(); if (t.kind === 'dirtroad') { g.strokeStyle = '#f00'; g.lineWidth = 0.9; g.stroke(); } }
  }
  const map = new THREE.CanvasTexture(cv); map.flipY = false; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; return map;
}

export function makeGrass(scene, layout, roads, hole) {
  const uniforms = { uMap: { value: paintMap(layout, roads) }, uEye: { value: new THREE.Vector2() }, uTime: { value: 0 }, uHole: { value: new THREE.Vector3(hole.x, hole.z, 1.15) }, uGreen: { value: new THREE.Color(layout.colors.grass) }, uDry: { value: new THREE.Color(roads.things.find(t => t.kind === 'field' && !t.rows).color) } };
  // One tuft: a few leaning blades
  const pos = [], tip = []; for (let i = 0; i < 5; i++) { const a = i * 2.4, r = 0.03 + (i % 3) * 0.035, h = 0.14 + (i * 5 % 6) * 0.026, w = 0.023, x = Math.cos(a) * r, z = Math.sin(a) * r, lean = 0.05 + (i % 2) * 0.04, s = Math.cos(a * 1.7) * w, c = Math.sin(a * 1.7) * w; pos.push(x - s, 0, z - c, x + s, 0, z + c, x + Math.cos(a) * lean, h, z + Math.sin(a) * lean); tip.push(0, 0, 1); }
  let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const spot = [], look = [];
  for (const [reach, count] of LAYERS) for (let i = 0; i < count; i++) { spot.push(random(), random(), reach * 2); look.push(random() * 6.283, 0.6 + random() * 0.8, random()); }
  const shape = new THREE.InstancedBufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); shape.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); shape.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
  shape.setAttribute('aSpot', new THREE.InstancedBufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('aLook', new THREE.InstancedBufferAttribute(new Float32Array(look), 3)); shape.instanceCount = spot.length / 3;

  const material = dayMaterial(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 'lit', 'grass', s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('void main() {', `attribute float aTip; attribute vec3 aSpot, aLook; uniform sampler2D uMap; uniform vec2 uEye; uniform vec3 uHole, uGreen, uDry; uniform float uTime; varying vec3 vBlade;
      ${EARTH}
      void main() {`).replace('#include <begin_vertex>', `
      float span = aSpot.z; vec2 at = mod(aSpot.xy * span - uEye + span * 0.5, span) - span * 0.5; float far = length(at) / (span * 0.5); at += uEye;
      vec4 grows = texture2D(uMap, (at - vec2(${AREA.x}.0, ${AREA.z}.0)) / vec2(${AREA.w}.0, ${AREA.d}.0));
      if (grows.r < 0.55 || far > 0.99) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }   // nothing grows here
      float wild = texture2D(uNoise, at / 17.0).g, size = aLook.y * smoothstep(0.55, 0.9, grows.r) * (1.0 - smoothstep(0.65, 1.0, far)) * step(uHole.z, distance(at, uHole.xy)) * mix(0.35, 1.7, smoothstep(0.3, 0.75, wild)) * mix(1.0, 0.75, grows.g);
      float c = cos(aLook.x), s = sin(aLook.x); vec3 transformed = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c) * size;
      transformed.xz += aTip * size * 0.035 * vec2(sin(uTime * 1.7 + at.x * 0.7 + at.y * 0.3), cos(uTime * 1.3 + at.y * 0.6));
      transformed += vec3(at.x, mix(-0.06, -0.026, grows.g), at.y);
      vBlade = turf(at, mix(uGreen, uDry, grows.g)) * mix(0.72, 1.55, aTip) * mix(0.88, 1.12, aLook.z);
      if (aLook.z > 0.975) vBlade = mix(vBlade, aLook.z > 0.988 ? vec3(0.95, 0.93, 0.85) : vec3(0.9, 0.62, 0.08), aTip);   // a few tiny flowers`);
    s.fragmentShader = 'varying vec3 vBlade;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vBlade;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  });
  const mesh = new THREE.Mesh(shape, material); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh); const all = shape.instanceCount;
  // thin: a slower phone gets half the grass, taken evenly from both layers
  const thin = () => { if (shape.instanceCount < all) return; const keep = n => { const a = shape.attributes[n].array; for (let i = 0; i < all >> 1; i++) for (let k = 0; k < 3; k++) a[i * 3 + k] = a[i * 6 + k]; shape.attributes[n].needsUpdate = true; }; keep('aSpot'); keep('aLook'); shape.instanceCount = all >> 1; };
  return { mesh, thin, update(dt, camera, show) { mesh.visible = show; uniforms.uTime.value += dt; uniforms.uEye.value.set(camera.position.x, camera.position.z); } };
}
