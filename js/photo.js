// Takes a small ID photo of each person, once.
import * as THREE from './three.js';

export function makePhotos(renderer) {
  const W = 168, H = 196, shots = new Map(), target = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(19, W / H, 0.1, 10);
  scene.background = new THREE.Color('#a9c9d6'); scene.add(new THREE.HemisphereLight('#ffffff', '#cbc8c2', 2.7));
  const px = new Uint8Array(W * H * 4), curve = Uint8ClampedArray.from({ length: 256 }, (_, i) => { const v = i / 255; return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055); });
  return {
    get: look => shots.get(look) ?? '',
    take(look, person) {
      const shown = person.group.visible; person.group.visible = true; scene.add(person.group); person.group.position.set(0, 0, -5); person.group.rotation.y = 0;
      const y = 1.6 * person.size; camera.position.set(0, y, -7.05); camera.lookAt(0, y, -5);
      for (let i = 0; i < 12; i++) person.animate(0.05, 0, { see: camera.position });
      renderer.initTexture(person.map);
      const shadows = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false;
      renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.readRenderTargetPixels(target, 0, 0, W, H, px); renderer.setRenderTarget(null);
      renderer.shadowMap.needsUpdate = shadows;
      const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), out = g.createImageData(W, H);
      for (let r = 0; r < H; r++) for (let i = 0; i < W * 4; i++) out.data[r * W * 4 + i] = i % 4 === 3 ? 255 : curve[px[(H - 1 - r) * W * 4 + i]];
      g.putImageData(out, 0, 0); shots.set(look, canvas.toDataURL('image/jpeg', 0.9));
      scene.remove(person.group); person.group.visible = shown;
    },
  };
}
