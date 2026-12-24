// Trevor's things: what is in his car, what he asks you to deliver, and the odd spots out in the country.
import * as THREE from './three.js';
import { merged } from './models.js';

const no = { solid: false }, { PI } = Math;
const gnome = (b, x, z, s = 1, hat = '#c4252b', shirt = '#3f6fa8', y = 0) => {
  b.tube(x, y, z, 0.075 * s, 0.13 * s, shirt, { solid: false, sides: 8 }); b.blob(x, y + 0.17 * s, z, 0.055 * s, 0.055 * s, 0.055 * s, '#e8b896', { detail: 1 }); b.blob(x, y + 0.13 * s, z - 0.035 * s, 0.055 * s, 0.075 * s, 0.035 * s, '#f1efe8', { detail: 1 });
  b.add(b.place(new THREE.ConeGeometry(0.066 * s, 0.17 * s, 8), x, y + 0.28 * s, z), hat, 'solid');
};
const boot = (b, x, y, z, color = '#6a4128', flip = 1) => { b.box(x, flip > 0 ? y : y - 0.24, z + 0.03, 0.09, 0.24, 0.1, color, no); b.box(x, flip > 0 ? y : y - 0.02, z - 0.04, 0.095, 0.08, 0.24, color, no); b.box(x, flip > 0 ? y - 0.02 : y + 0.06, z - 0.04, 0.1, 0.022, 0.25, '#2a211a', no); };

// Things that fit in the back of a small car, or on a bike rack. They stand on y 0 and look toward minus z
const shapes = {
  gnomes(b) { [[-0.45, 0.2], [-0.15, 0.25], [0.15, 0.2], [0.45, 0.25], [-0.3, -0.2], [0, -0.22], [0.3, -0.2]].forEach(([x, z], i) => gnome(b, x, z, 1.25, ['#c4252b', '#2f7a4a', '#d9a02e', '#7a4aa0'][i % 4], ['#3f6fa8', '#8a5a34', '#4a7a4a'][i % 3])); },
  paddle(b) { b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 8).rotateX(PI / 2).rotateY(0.12).translate(0, 0.32, 0.5), '#b98a4e', 'solid'); b.add(new THREE.BoxGeometry(0.26, 0.035, 0.62).rotateY(0.12).translate(0.2, 0.32, 1.85), '#c23a34', 'solid'); b.box(-0.35, 0, 0, 0.4, 0.22, 0.5, '#e0672a', no); },
  goat(b) {
    b.blob(0, 0.16, 0.25, 0.22, 0.17, 0.36, '#ece6d8', { detail: 2 }); b.tube(0, 0.14, -0.08, 0.09, 0.22, '#ece6d8', { solid: false, sides: 9 }); b.blob(0, 0.39, -0.16, 0.09, 0.1, 0.15, '#ece6d8', { detail: 2 }); b.blob(0, 0.34, -0.27, 0.06, 0.05, 0.06, '#d8b8a4', { detail: 1 });
    for (const s of [-1, 1]) { b.blob(s * 0.085, 0.42, -0.2, 0.02, 0.026, 0.02, '#e2b93a', { detail: 1 }); b.box(s * 0.1, 0.412, -0.205, 0.012, 0.012, 0.03, '#17181c', no); b.add(new THREE.BoxGeometry(0.13, 0.03, 0.05).rotateZ(-s * 0.4).translate(s * 0.14, 0.44, -0.08), '#d9cfba', 'solid'); b.add(new THREE.ConeGeometry(0.026, 0.16, 6).rotateX(0.5).translate(s * 0.045, 0.52, -0.08), '#6b5c48', 'solid'); }
    b.box(0, 0.2, -0.27, 0.05, 0.12, 0.03, '#f4f0e6', no);
  },
  snowman(b) { b.blob(0, 0.15, 0, 0.21, 0.18, 0.21, '#f4f8fa', { detail: 2 }); b.blob(0, 0.38, 0, 0.14, 0.13, 0.14, '#f4f8fa', { detail: 2 }); for (const s of [-1, 1]) b.blob(s * 0.05, 0.42, -0.125, 0.016, 0.016, 0.012, '#17181c', { detail: 0 }); b.add(new THREE.ConeGeometry(0.02, 0.13, 6).rotateX(-PI / 2).translate(0, 0.38, -0.19), '#e8792a', 'solid'); b.tube(0, 0.48, 0, 0.12, 0.012, '#1d1e22', { solid: false, sides: 12 }); b.tube(0, 0.48, 0, 0.075, 0.09, '#1d1e22', { solid: false, sides: 12 }); b.tube(0, 0.26, 0, 0.13, 0.045, '#c4252b', { solid: false, sides: 12 }); },
  disco(b) { for (let i = 0; i < 9; i++) for (let k = 0; k < 14; k++) { const a = (i + 0.5) / 9 * PI, t = k / 14 * PI * 2, r = 0.24; b.add(new THREE.BoxGeometry(0.02 + Math.sin(a) * 0.085, 0.075, 0.01).rotateX(a - PI / 2).rotateY(t).translate(Math.sin(a) * Math.sin(t) * r, 0.27 + Math.cos(a) * r, Math.sin(a) * Math.cos(t) * r), ['#e6ecf0', '#9fb0bc', '#c9a8d8', '#8fc4d8', '#f2e2a8'][(i * 3 + k * 2) % 5], 'solid'); } b.tube(0, 0, 0, 0.14, 0.03, '#3a3d42', { solid: false, sides: 12 }); },
  tuba(b) { const g = '#d9b04a'; b.add(new THREE.CylinderGeometry(0.24, 0.06, 0.3, 16, 1, false).translate(0, 0.4, 0), g, 'solid'); b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 16).translate(0, 0.548, 0), '#7a5a1a', 'solid'); b.add(new THREE.TorusGeometry(0.16, 0.05, 8, 20).translate(0, 0.2, 0), g, 'solid'); b.add(new THREE.TorusGeometry(0.09, 0.028, 7, 16).translate(0.14, 0.2, 0.05), '#c79a3f', 'solid'); for (const i of [0, 1, 2]) b.tube(0.02 + i * 0.05, 0.18, -0.09, 0.018, 0.12, '#e9dcb0', { solid: false, sides: 6 }); },
  cactus(b) { b.box(0, 0, 0, 0.5, 0.08, 0.4, '#a9c4d8', no); b.tube(0, 0.08, 0, 0.12, 0.13, '#b5653a', { solid: false, sides: 10 }); b.tube(0, 0.2, 0, 0.075, 0.28, '#4a8a4e', { solid: false, sides: 9 }); b.blob(0, 0.49, 0, 0.075, 0.05, 0.075, '#4a8a4e', { detail: 1 }); for (const s of [-1, 1]) { b.box(s * 0.12, 0.29 + s * 0.03, 0, 0.14, 0.055, 0.055, '#4a8a4e', no); b.tube(s * 0.18, 0.3 + s * 0.03, 0, 0.034, 0.13, '#4a8a4e', { solid: false, sides: 7 }); } b.blob(0.02, 0.54, 0, 0.04, 0.03, 0.04, '#e2557a', { detail: 1 }); },
  clock(b) { b.box(0, 0, 0, 0.44, 0.1, 0.24, '#4a2a18', no); b.box(0, 0.1, 0, 0.36, 0.38, 0.2, '#6a3f24', no); b.box(0, 0.48, 0, 0.42, 0.05, 0.24, '#4a2a18', no); for (const s of [-1, 1]) { b.tube(0, 0.3 - 0.13, s * 0.105, 0.13, 0.012, '#f0e8d4', { solid: false, axis: 'z', sides: 18 }); b.box(0, 0.3, s * 0.116, 0.014, 0.1, 0.006, '#1d1b1c', no); b.box(0.035, 0.293, s * 0.116, 0.07, 0.014, 0.006, '#1d1b1c', no); } },
  duck(b) { b.blob(0, 0.17, 0.05, 0.25, 0.18, 0.32, '#f6cf2c', { detail: 2 }); b.blob(0, 0.42, -0.14, 0.15, 0.14, 0.15, '#f6cf2c', { detail: 2 }); b.blob(0, 0.39, -0.3, 0.075, 0.028, 0.07, '#ee7a22', { detail: 1 }); for (const s of [-1, 1]) { b.blob(s * 0.085, 0.46, -0.25, 0.024, 0.028, 0.018, '#17181c', { detail: 0 }); b.blob(s * 0.23, 0.2, 0.1, 0.05, 0.09, 0.17, '#ecbf1c', { detail: 1 }); } b.blob(0, 0.28, 0.35, 0.07, 0.1, 0.07, '#f6cf2c', { detail: 1 }); },
  boots(b) { [[-0.42, 0.1, '#6a4128'], [-0.22, -0.12, '#2a2c31'], [0, 0.12, '#8a5a34'], [0.2, -0.1, '#c9a24a'], [0.42, 0.1, '#5a2a24'], [-0.1, 0.35, '#3f5d3f'], [0.3, 0.38, '#4a3a30']].forEach(([x, z, c], i) => boot(b, x, 0.02 + (i > 4 ? 0.1 : 0), z, c)); },
  sign(b) { for (const s of [-1, 1]) { b.box(0, 0.05, s * 0.03, 1.1, 0.42, 0.03, '#c4252b', no); b.box(0, 0.1, s * 0.05, 1.0, 0.12, 0.012, '#f3ead2', no); for (let i = 0; i < 9; i++) b.box(-0.4 + i * 0.1, 0.3, s * 0.05, 0.055, 0.1, 0.012, '#f3ead2', no); b.box(-0.18, 0.12, s * 0.058, 0.4, 0.08, 0.006, '#2a4a7a', no); } },
  pumpkin(b) { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.blob(Math.sin(a) * 0.11, 0.2, Math.cos(a) * 0.11, 0.15, 0.2, 0.15, i % 2 ? '#e0772a' : '#ea8430', { detail: 1 }); } b.tube(0, 0.38, 0, 0.03, 0.1, '#5a6a34', { solid: false, sides: 6 }); for (const f of [-1, 1]) { for (const s of [-1, 1]) b.blob(s * 0.085, 0.25, f * 0.24, 0.036, 0.04, 0.02, '#ffe08a', { detail: 1 }); b.box(0, 0.13, f * 0.245, 0.15, 0.024, 0.02, '#ffe08a', no); } },

  // ---- Deliveries ----
  boot(b) { boot(b, 0, 0.02, 0.02); },
  casserole(b) { b.box(0, 0, 0, 0.36, 0.09, 0.26, '#3f7f8f', no); b.box(0, 0.085, 0, 0.32, 0.03, 0.22, '#e0a848', no); for (const s of [-1, 1]) b.box(s * 0.2, 0.05, 0, 0.06, 0.03, 0.12, '#3f7f8f', no); for (let i = 0; i < 6; i++) b.blob((i % 3 - 1) * 0.1, 0.12, i > 2 ? 0.05 : -0.05, 0.035, 0.015, 0.035, '#b8742c', { detail: 0 }); },
  envelope(b) { b.add(new THREE.BoxGeometry(0.22, 0.012, 0.24).rotateZ(0.18).translate(-0.105, 0.03, 0), '#e8d9b0', 'solid'); b.add(new THREE.BoxGeometry(0.22, 0.012, 0.24).rotateZ(-0.18).translate(0.105, 0.03, 0), '#e8d9b0', 'solid'); b.add(new THREE.BoxGeometry(0.16, 0.008, 0.05).rotateZ(0.18).translate(-0.1, 0.042, 0), '#c4252b', 'solid'); },
  cake(b) { b.tube(0, 0, 0, 0.18, 0.012, '#f1f2ef', { solid: false, sides: 16 }); b.tube(0, 0.012, 0, 0.15, 0.13, '#f0a8bc', { solid: false, sides: 16 }); b.tube(0, 0.14, 0, 0.152, 0.03, '#fbf4ea', { solid: false, sides: 16 }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.tube(Math.sin(a) * 0.09, 0.17, Math.cos(a) * 0.09, 0.01, 0.07, ['#3f6fa8', '#d9a02e'][i % 2], { solid: false, sides: 5 }); b.blob(Math.sin(a) * 0.09, 0.255, Math.cos(a) * 0.09, 0.012, 0.02, 0.012, '#ffb43a', { detail: 0 }); } },
  pickles(b) { b.tube(0, 0, 0, 0.09, 0.2, '#a9c46a', { solid: false, sides: 12 }); b.tube(0, 0.2, 0, 0.085, 0.035, '#d9b04a', { solid: false, sides: 12 }); b.tube(0, 0.06, 0, 0.092, 0.08, '#f3f1e6', { solid: false, sides: 12 }); },
  lamp(b) { b.tube(0, 0, 0, 0.09, 0.03, '#8a5a34', { solid: false, sides: 12 }); b.tube(0, 0.03, 0, 0.02, 0.22, '#c79a3f', { solid: false, sides: 7 }); b.add(new THREE.CylinderGeometry(0.08, 0.15, 0.17, 14).translate(0, 0.32, 0), '#ffe9a8', 'solid'); },
  gnome(b) { gnome(b, 0, 0, 1.35, '#2f3f8a', '#4a4d52'); },
  box(b) { b.box(0, 0, 0, 0.32, 0.26, 0.28, '#b98d5c', no); b.box(0, 0, 0, 0.06, 0.265, 0.285, '#d8c9a2', no); b.box(0.09, 0.1, -0.142, 0.1, 0.07, 0.006, '#f3f1e6', no); },
};
export const makeThing = key => merged(shapes[key]);

// Standing out in the country, always there. Used by layout-roads.js
export const trevorProps = {
  bootpost(b) { b.tube(0, -0.05, 0, 0.09, 1.5, '#7a5f44', { sides: 7 }); [[0, 1.5, 0], [0.13, 1.2, 0.02], [-0.13, 1.05, 0], [0.02, 0.85, -0.13], [0.12, 0.62, 0]].forEach(([x, y, z], i) => boot(b, x, y + 0.02, z, ['#6a4128', '#2a2c31', '#8a5a34', '#c9a24a', '#5a2a24'][i], -1)); },
  mailbox(b) { b.tube(0, -0.05, 0, 0.05, 1.05, '#8a7a64', { sides: 6 }); b.box(0, 1.0, 0, 0.26, 0.2, 0.5, '#5f7f9f'); b.tube(0, 1.07, 0, 0.13, 0.5, '#5f7f9f', { solid: false, axis: 'z', sides: 12 }); b.box(0.145, 1.1, 0.05, 0.015, 0.2, 0.03, '#c4252b', no); b.box(0.145, 1.25, 0.01, 0.015, 0.07, 0.11, '#c4252b', no); b.box(0, 1.1, -0.255, 0.05, 0.02, 0.02, '#dfe3e0', no); b.blob(0.2, 0, 0.1, 0.22, 0.12, 0.2, '#4b7238'); },
  scarecrow(b) {
    b.tube(0, -0.05, 0, 0.05, 1.9, '#7a5f44', { sides: 6 }); b.box(0, 1.32, 0, 1.5, 0.06, 0.06, '#7a5f44', no); b.box(0, 0.86, 0, 0.42, 0.58, 0.24, '#b23a34', no); b.box(0, 0.6, 0, 0.36, 0.3, 0.2, '#4a5a78', no);
    for (const s of [-1, 1]) { b.box(s * 0.42, 1.24, 0, 0.46, 0.18, 0.17, '#b23a34', no); for (let i = 0; i < 4; i++) b.box(s * (0.68 + i * 0.03), 1.24 + i * 0.05, (i % 2 - 0.5) * 0.08, 0.14, 0.012, 0.012, '#d2b260', no); b.box(s * 0.09, 0.32, 0, 0.13, 0.3, 0.15, '#4a5a78', no); }
    b.blob(0, 1.72, 0, 0.17, 0.2, 0.17, '#d9bf8a', { detail: 2 }); for (const s of [-1, 1]) b.blob(s * 0.065, 1.76, 0.15, 0.022, 0.022, 0.014, '#1d1e22', { detail: 0 }); b.box(0, 1.64, 0.155, 0.12, 0.014, 0.012, '#6a3a2a', no);
    b.tube(0, 1.86, 0, 0.3, 0.02, '#b08f3c', { solid: false, sides: 12 }); b.tube(0, 1.87, 0, 0.15, 0.16, '#c9a94f', { solid: false, sides: 12 }); b.box(0.11, 1.22, 0.125, 0.12, 0.05, 0.008, '#f3f1e6', no);
  },
  picnic(b) {
    for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) b.box((i - 2.5) * 0.4, 0, (k - 2.5) * 0.4, 0.4, 0.02, 0.4, (i + k) % 2 ? '#f1ece0' : '#c23a34', no);
    b.box(-0.1, 0.02, 0.1, 0.5, 0.26, 0.32, '#a5732f'); b.box(-0.1, 0.28, 0.1, 0.03, 0.12, 0.3, '#8a5a24', no); for (const [x, z] of [[-0.8, -0.7], [0.8, -0.7], [-0.8, 0.75], [0.8, 0.75]]) { b.tube(x, 0.02, z, 0.14, 0.015, '#f7f5ee', { solid: false, sides: 12 }); b.tube(x + 0.22, 0.02, z, 0.045, 0.08, '#5f9fc0', { solid: false, sides: 8 }); } b.tube(0.45, 0.02, 0.05, 0.09, 0.15, '#8fb8c4', { solid: false, sides: 10 });
  },
  gnomering(b) { for (let i = 0; i < 9; i++) { if (i === 0) continue; const a = i / 9 * PI * 2; gnome(b, Math.sin(a) * 1.25, Math.cos(a) * 1.25, 1.45, ['#c4252b', '#2f7a4a', '#d9a02e', '#7a4aa0'][i % 4], ['#3f6fa8', '#8a5a34', '#4a7a4a'][i % 3]); } b.tube(0, 0, 0, 0.3, 0.2, '#8a5a34', { sides: 10 }); b.box(0.04, 0.2, 0.02, 0.2, 0.012, 0.15, '#f3f1e6', no); },
  lonedoor(b) { for (const s of [-1, 1]) b.box(s * 0.56, -0.05, 0, 0.12, 2.3, 0.16, '#e9e4d6'); b.box(0, 2.13, 0, 1.24, 0.14, 0.18, '#e9e4d6', no); b.box(0, 0, 0, 1.0, 2.13, 0.07, '#3f6f5f'); for (const s of [-1, 1]) for (const f of [-1, 1]) for (const [y, h] of [[0.2, 0.75], [1.1, 0.8]]) b.box(s * 0.23, y, f * 0.038, 0.34, h, 0.012, '#4f8674', no); for (const f of [-1, 1]) b.blob(0.4, 1.02, f * 0.08, 0.04, 0.04, 0.04, '#d9b04a', { detail: 1 }); b.box(0, 0, 0.55, 0.9, 0.025, 0.5, '#8a7a54', no); b.box(0, 1.55, 0.05, 0.16, 0.12, 0.02, '#d9b04a', no); },
};

// The picture in the bunker. you: your look, for how it is at the very end
export function picture1974(you) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'), r = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  r('#eadfc4', 0, 0, 512, 384); g.save(); g.beginPath(); g.rect(22, 22, 468, 300); g.clip();
  r('#cdb98e', 0, 0, 512, 210); r('#a28a5c', 0, 210, 512, 120); r('#b59d6c', 0, 232, 512, 12);
  r('#7b6440', 300, 132, 190, 84); r('#5e4a2d', 290, 118, 210, 18); for (const x of [318, 372, 426]) r('#c9b487', x, 152, 38, 34);
  r('#efe4c8', 40, 74, 250, 42); r('#6a4a2c', 40, 74, 250, 7); r('#7d6645', 84, 116, 12, 116); r('#7d6645', 232, 116, 12, 116);
  g.fillStyle = '#5e3f24'; g.font = '800 27px Overpass, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('RACEAWAY', 165, 107);
  for (const x of [118, 196]) { r('#6e4f30', x, 176, 28, 58); r('#e6d9b8', x + 5, 182, 18, 14); }
  g.strokeStyle = '#5e3f24'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(290, 90); g.lineTo(490, 116); g.stroke(); for (let i = 0; i < 9; i++) { const x = 300 + i * 21, y = 91 + i * 2.7; g.fillStyle = i % 2 ? '#8a6a42' : '#efe4c8'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 15, y + 2); g.lineTo(x + 7, y + 18); g.fill(); }
  const man = (x, shirt, pants, hair, beard, skin = '#d8b78a', beardColor = hair) => {
    g.fillStyle = 'rgba(60,40,20,.3)'; g.beginPath(); g.ellipse(x, 312, 30, 6, 0, 0, 7); g.fill(); r(pants, x - 17, 250, 15, 60); r(pants, x + 2, 250, 15, 60); r('#3f2c1a', x - 19, 305, 18, 8); r('#3f2c1a', x + 1, 305, 18, 8);
    g.fillStyle = shirt; g.beginPath(); g.roundRect(x - 22, 188, 44, 68, 11); g.fill(); r(shirt, x - 32, 194, 12, 30); r(shirt, x + 20, 194, 12, 30); r(skin, x - 31, 222, 9, 32); r(skin, x + 22, 222, 9, 32); r('#3f2c1a', x - 32, 240, 11, 6);
    g.fillStyle = skin; g.beginPath(); g.ellipse(x, 164, 16, 23, 0, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.ellipse(x, 150, 17, 12, 0, Math.PI, 0); g.fill(); if (beard) { g.fillStyle = beardColor; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(x, 176, 13, 10, 0, 0, Math.PI); g.fill(); g.globalAlpha = 1; }
    for (const s of [-1, 1]) { g.fillStyle = '#fbf3df'; g.beginPath(); g.ellipse(x + s * 6.5, 162, 5, 5.5, 0, 0, 7); g.fill(); g.fillStyle = '#2a1c10'; g.beginPath(); g.arc(x + s * 6.5, 162, 1.8, 0, 7); g.fill(); } g.strokeStyle = '#6a4428'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, 175); g.quadraticCurveTo(x, 178, x + 6, 175); g.stroke();
  };
  man(you ? 238 : 262, '#a59a80', '#8f7a54', '#7d5f3a', true);
  if (you) {   // faded like the rest of the picture, but it is you
    const old = (c, k = 0.32) => '#' + new THREE.Color(c).lerp(new THREE.Color('#a98c5c'), k).getHexString(), bald = you.hairStyle === 'bald' && you.hat === 'none';
    man(312, old(you.shirt), old(you.pants), bald ? old(you.skin, 0.2) : old(you.hat === 'none' ? you.hair : you.cap), !!you.beard, old(you.skin, 0.2), old(you.hair));
    if (you.long) for (const s of [-1, 1]) r(old(you.hair), s > 0 ? 324 : 292, 152, 8, 36);
    if (you.hat === 'cap') r(old(you.cap), 298, 148, 28, 5); if (you.hat === 'cowboy') { g.fillStyle = old(you.cap); g.beginPath(); g.ellipse(312, 149, 31, 5, 0, 0, 7); g.fill(); }
    if (you.glasses) { g.strokeStyle = '#2a1c10'; g.lineWidth = 2; for (const s of [-1, 1]) g.strokeRect(312 + s * 6.5 - 6, 157, 12, 11); }
  }
  g.restore(); g.fillStyle = '#5e3f24'; g.font = 'italic 700 25px Georgia, serif'; g.fillText('Opening day, 1974', 256, 356);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return map;
}
