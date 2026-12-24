// The coin for Sergey's bets. It flies up from the counter, spins, and lands on the side it is told to.
import * as THREE from './three.js';
import { dayMaterial } from './daylight.js';
import { sound } from './sound.js';

const R = 0.075, THICK = 0.012, AIR = 1.35, HIGH = 0.62;

// Heads is a face, tails is a fish tail, and the word is on the coin too
function side(name) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#e9b93a'; g.fillRect(0, 0, 128, 128);
  g.translate(64, 64); g.rotate(name === 'heads' ? -Math.PI / 2 : Math.PI / 2); g.translate(-64, -64);   // upright for the clerk
  g.strokeStyle = '#a8761a'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke();
  g.fillStyle = g.strokeStyle = '#6e4a0c'; g.lineCap = 'round';
  if (name === 'heads') {
    g.beginPath(); g.ellipse(64, 50, 22, 28, 0, 0, 7); g.fill();
    g.fillStyle = '#fff6d8'; for (const x of [55, 73]) { g.beginPath(); g.arc(x, 45, 7, 0, 7); g.fill(); }
    g.fillStyle = '#6e4a0c'; for (const x of [55, 73]) { g.beginPath(); g.arc(x, 45, 2.4, 0, 7); g.fill(); }
    g.strokeStyle = '#fff6d8'; g.lineWidth = 3; g.beginPath(); g.moveTo(55, 63); g.quadraticCurveTo(64, 68, 74, 61); g.stroke();
  } else {
    g.beginPath(); g.moveTo(64, 78); g.quadraticCurveTo(58, 50, 30, 26); g.quadraticCurveTo(52, 26, 64, 40); g.quadraticCurveTo(76, 26, 98, 26); g.quadraticCurveTo(70, 50, 64, 78); g.fill();
  }
  g.fillStyle = '#6e4a0c'; g.font = '800 20px Overpass, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(name.toUpperCase(), 64, 101);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return map;
}

export function makeCoin(scene, at) {
  let coin = null, t = -1, spin = 0, landed = null;
  const build = () => {
    const look = o => dayMaterial(new THREE.MeshLambertMaterial(o));
    coin = new THREE.Mesh(new THREE.CylinderGeometry(R, R, THICK, 28), [look({ color: '#b98a24' }), look({ map: side('heads') }), look({ map: side('tails') })]);
    coin.rotation.order = 'YXZ'; coin.visible = false; scene.add(coin);
  };
  const pose = () => {
    const k = Math.min(1, t / AIR), hop = t > AIR ? Math.max(0, Math.sin(Math.min(1, (t - AIR) / 0.22) * Math.PI)) * 0.035 : 0;
    // Once it has landed it rises again and tips toward the player, so the side is easy to read
    const s = Math.max(0, Math.min(1, (t - AIR - 0.4) / 0.4)), show = s * s * (3 - 2 * s);
    coin.position.set(at.x + show * 0.1, at.y + THICK / 2 + 4 * k * (1 - k) * HIGH + hop + show * 0.17, at.z);
    coin.rotation.set((1 - (1 - k) ** 1.15) * spin + show * 1.05, Math.PI / 2, 0); coin.scale.setScalar(1 + show * 0.7);
  };
  return {
    get spot() { return t >= 0 ? coin.position : null; },
    // result: 'heads' or 'tails'. done is called once it lies still
    flip(result, done) { if (!coin) build(); spin = Math.PI * (result === 'heads' ? 14 : 15); t = 0; landed = done; coin.visible = true; pose(); sound.flick(); },
    update(dt) {
      if (t < 0) return;
      const before = t; t += dt; pose();
      if (before < AIR && t >= AIR) sound.clink();
      if (landed && t > AIR + 0.8) { const done = landed; landed = null; done(); }
    },
    hide() { t = -1; landed = null; if (coin) coin.visible = false; },
  };
}
