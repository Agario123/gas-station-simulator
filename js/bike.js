// The electric bike: how it looks, where it is parked, and its lights. Riding it is in player.js.
import * as THREE from './three.js';
import { merged, lampLook } from './models.js';

const WHEEL = 0.33, AXLE = 0.52;   // wheel size, and how far each wheel is from the middle
const deco = { solid: false };
const rod = (b, from, to, r, color) => {
  const a = new THREE.Vector3(...from), c = new THREE.Vector3(...to), way = c.clone().sub(a), g = new THREE.CylinderGeometry(r, r, way.length(), 8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2);
  b.add(g, color, 'solid');
};
const wheel = () => merged(b => {
  b.add(new THREE.TorusGeometry(WHEEL - 0.07, 0.07, 9, 22).rotateY(Math.PI / 2), '#1b1c1f', 'solid');
  b.add(new THREE.TorusGeometry(WHEEL - 0.135, 0.018, 6, 22).rotateY(Math.PI / 2), '#d7dcde', 'solid');
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; rod(b, [0, 0, 0], [0, Math.cos(a) * (WHEEL - 0.13), Math.sin(a) * (WHEEL - 0.13)], 0.012, '#d7dcde'); }
  b.tube(0, 0, 0, 0.062, 0.09, '#3a3d42', { solid: false, axis: 'x', sides: 12 });
});

export function makeBike(scene, home, saved) {
  const { color } = home, dark = '#22242a', silver = '#aeb4b8';
  const group = new THREE.Group(), front = new THREE.Group(), wheels = [wheel(), wheel()];
  group.rotation.order = 'YXZ';
  const frame = merged(b => {
    rod(b, [0, 0.33, AXLE], [0, 0.4, 0.02], 0.026, dark); for (const s of [-1, 1]) { rod(b, [s * 0.075, 0.33, AXLE], [s * 0.05, 0.42, 0.05], 0.02, dark); rod(b, [s * 0.075, 0.33, AXLE], [s * 0.05, 0.7, 0.3], 0.018, dark); }
    rod(b, [0, 0.4, 0.05], [0, 0.72, -0.34], 0.034, color); rod(b, [0, 0.7, 0.4], [0, 0.78, -0.33], 0.032, color); rod(b, [0, 0.4, 0.05], [0, 0.72, 0.14], 0.028, color);
    b.box(0, 0.5, -0.06, 0.13, 0.19, 0.24, dark, deco); b.box(0, 0.55, -0.06, 0.137, 0.05, 0.18, color, deco);          // battery
    b.tube(0, 0.33, 0.03, 0.09, 0.14, '#3a3d42', { solid: false, axis: 'x', sides: 14 });                                // motor
    b.box(0, 0.735, 0.24, 0.2, 0.085, 0.56, '#6a4128', deco); b.box(0, 0.81, 0.24, 0.17, 0.02, 0.52, '#7d5033', deco); for (const z of [0.06, 0.18, 0.3, 0.42]) b.box(0, 0.822, z, 0.172, 0.012, 0.014, '#54321e', deco);   // long seat
    for (const s of [-1, 1]) { rod(b, [s * 0.06, 0.3, -0.05], [s * 0.21, 0.3, -0.05], 0.018, silver); b.box(s * 0.2, 0.305, -0.05, 0.11, 0.022, 0.09, dark, deco); }
    b.box(0, 0.67, 0.6, 0.15, 0.016, 0.26, dark, deco); b.box(0, 0.7, 0.535, 0.11, 0.05, 0.03, '#d8242c', deco);         // rear fender and tail light
  });
  const kick = merged(b => rod(b, [-0.06, 0.32, 0.1], [-0.17, 0.03, 0.2], 0.012, silver));   // kickstand, only down when parked
  const fork = merged(b => {   // turns with the bars. Its middle is where the frame ends
    for (const s of [-1, 1]) rod(b, [s * 0.075, 0.33 - 0.75, -0.18], [s * 0.06, 0.07, 0.01], 0.022, silver);
    b.box(0, 0.03, 0, 0.17, 0.05, 0.07, dark, deco); rod(b, [0, -0.02, 0], [0, 0.24, 0.06], 0.024, dark);
    for (const s of [-1, 1]) { rod(b, [0, 0.24, 0.06], [s * 0.17, 0.3, 0.07], 0.016, dark); rod(b, [s * 0.17, 0.3, 0.07], [s * 0.36, 0.28, 0.14], 0.016, dark); rod(b, [s * 0.25, 0.291, 0.105], [s * 0.37, 0.279, 0.144], 0.024, '#6a4128'); }
    b.box(0, 0.255, 0.075, 0.1, 0.02, 0.06, '#15161a', deco); b.box(0, 0.277, 0.075, 0.08, 0.004, 0.045, '#7fe0c0', deco);   // little screen
    b.tube(0, 0.07, -0.075, 0.078, 0.08, dark, { solid: false, axis: 'z', sides: 16 }); b.tube(0, 0.082, -0.118, 0.064, 0.012, '#fff6d8', { solid: false, axis: 'z', sides: 16 });
    b.box(0, -0.4 + 0.335, -0.18, 0.13, 0.014, 0.3, dark, deco);
  });
  front.position.set(0, 0.75, -0.34); front.add(fork); front.add(wheels[0]); wheels[0].position.set(0, WHEEL - 0.75, -0.18); wheels[1].position.set(0, WHEEL, AXLE);
  // Light on the ground after dark
  // A fan that is brightest in the middle and fades out to the sides, the front and the back
  const beam = new THREE.Mesh(new THREE.BufferGeometry(), lampLook), at = [], glow = [], rows = [[-0.8, 0.25, 0], [-1.6, 0.5, 0.3], [-3, 0.9, 0.24], [-5.2, 1.4, 0.1], [-8, 1.9, 0]], cols = [-1, -0.5, 0, 0.5, 1];
  const point = (r, c) => { const [z, w, l] = rows[r], k = l * (1 - Math.abs(cols[c])) ** 1.2; at.push(cols[c] * w, 0.04, z); glow.push(k, k * 0.93, k * 0.72); };
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < cols.length - 1; c++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) point(r + a, c + b);
  beam.geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); beam.geometry.setAttribute('color', new THREE.Float32BufferAttribute(glow, 3));
  beam.visible = false;
  const shade = new THREE.Mesh(new THREE.CircleGeometry(0.5, 18).rotateX(-Math.PI / 2).scale(0.55, 1, 1.75), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.24, depthWrite: false }));
  shade.rotation.order = 'YXZ'; group.add(frame, kick, front, wheels[1], beam); scene.add(group, shade);

  const middle = new THREE.Vector3();
  const bike = {
    group, x: home.x, y: home.y, z: home.z, yaw: home.yaw, speed: 0, steer: 0, lean: 0, pitch: 0, lift: 0, ridden: false, flat: 0,
    flip: 0, spin: 0, bars: 0, wheel: 0, nose: 0, hands: 0, fly: 0, down: 0, side: 1, fell: 0,   // tricks, see tricks.js
    goHome() { Object.assign(bike, { x: home.x, y: home.y, z: home.z, yaw: home.yaw, speed: 0, steer: 0, lean: 0, pitch: 0, lift: 0 }); bike.show(0); },
    // The space it takes up, so people walk around it
    get box() { return { x0: bike.x - 0.5, x1: bike.x + 0.5, z0: bike.z - 0.5, z1: bike.z + 0.5 }; },
    show(dt, night = false) {
      const stand = bike.ridden ? 0 : 0.12;
      bike.fell += ((bike.down > 0.35 ? 1 : 0) - bike.fell) * Math.min(1, dt * 10);
      const pitch = bike.pitch + bike.wheel + bike.nose, lean = bike.lean + stand + bike.fell * bike.side * 1.35;
      group.position.set(bike.x, bike.y + Math.abs(Math.sin(pitch)) * AXLE * (1 - bike.flat) + bike.fell * 0.12, bike.z); group.rotation.set(pitch, bike.yaw + bike.spin, lean, 'YXZ');
      // A flip turns around the middle of the bike and the rider, not around the wheels
      if (bike.flip) { middle.set(0, 0.85, 0).applyQuaternion(group.quaternion); group.position.add(middle); group.rotateX(bike.flip); group.position.sub(middle.set(0, 0.85, 0).applyQuaternion(group.quaternion)); }
      kick.visible = !bike.ridden; front.rotation.y = bike.ridden ? bike.steer * 0.5 * (1 - bike.fell) + bike.bars + bike.fell * 0.7 : 0.45;
      for (const w of wheels) w.rotation.x -= bike.speed * dt / WHEEL;
      shade.position.set(bike.x, bike.y - bike.lift + 0.022, bike.z); shade.rotation.y = bike.yaw;
      beam.visible = night && bike.ridden && bike.lift < 0.05;
    },
  };
  if (saved) Object.assign(bike, saved);
  bike.show(0);
  return bike;
}
