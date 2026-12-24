// "Be Back Soon!": closes the station to new customers and night scares so you can look around. The switch is in the pause menu.
import * as THREE from './three.js';

export function makeClosed({ scene, place, shift, notify, saved = false }) {
  // One painted board, used over the OPEN light in the window and on a stand by the front door
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#f6f3e8'; g.fillRect(0, 0, 512, 256); g.lineWidth = 16; g.strokeStyle = '#b91f27'; g.strokeRect(16, 16, 480, 224);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b91f27'; g.font = '800 88px Overpass, Arial, sans-serif'; g.fillText('BE BACK', 256, 94, 440); g.fillText('SOON!', 256, 178, 440);
  const face = new THREE.CanvasTexture(c); face.colorSpace = THREE.SRGBColorSpace; face.anisotropy = 4;
  const look = new THREE.MeshLambertMaterial({ map: face, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 0.25 }), signs = new THREE.Group();
  const board = (x, y, z, w, turn = 0, lean = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), look); m.rotation.set(lean, turn, 0, 'YXZ'); m.position.set(x, y, z); signs.add(m); };
  const [wx, wy, wz] = place.window, [sx, sy, sz] = place.stand;
  board(wx, wy, wz + 0.03, 1.3); board(wx, wy, wz - 0.03, 1.3, Math.PI);
  board(sx, sy + 0.55, sz + 0.11, 1, 0, -0.2); board(sx, sy + 0.55, sz - 0.11, 1, Math.PI, -0.2);
  const wood = new THREE.MeshLambertMaterial({ color: '#8a6238' });
  for (const s of [-1, 1]) for (const e of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.84, 0.03), wood); leg.position.set(sx + e * 0.46, sy + 0.41, sz + s * 0.115); leg.rotation.x = -s * 0.2; signs.add(leg); }
  scene.add(signs); shift.closed = signs.visible = !!saved;
  return {
    get on() { return shift.closed; },
    left: () => shift.visitors.filter(v => !v.gone || !v.done).length,
    flip() {
      shift.closed = signs.visible = !shift.closed; shift.changed();
      notify(shift.closed ? 'Be back soon! No customers and no night scares until you open again. The switch is in the menu.' : 'Open for business! Customers are on their way.', 'closed');
    },
  };
}
