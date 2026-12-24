// Cars that drive in, park at a pump and drive off again. One car moves through the lot at a time, so they never crash.
import * as THREE from './three.js';
import { makeCar, carSize } from './models.js';
import { sound } from './sound.js';

const half = carSize.length / 2, side = carSize.width / 2;

// The upright box around a car, wherever it points
export const boxAround = (x, z, yaw, pad = 0) => {
  const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)), w = side * c + half * s + pad, d = side * s + half * c + pad;
  return { x0: x - w, x1: x + w, z0: z - d, z1: z + d };
};
export const within = (r, q, pad) => q.x > r.x0 - pad && q.x < r.x1 + pad && q.z > r.z0 - pad && q.z < r.z1 + pad;
// The fastest a car may go to still stop behind q, which is moving itself. Infinity when q is not in the way
export const room = (car, q, going = { x: 0, z: 0 }) => {
  const fx = -Math.sin(car.yaw), fz = -Math.cos(car.yaw), dx = q.x - car.x, dz = q.z - car.z, ahead = dx * fx + dz * fz;
  if (ahead < 0 || ahead > 60 || Math.abs(dx * fz - dz * fx) > side + 0.7) return Infinity;
  const gap = ahead - half - 2.6; return gap < 0 ? 0 : Math.max(0, going.x * fx + going.z * fz) + Math.sqrt(16 * gap);
};

export function makeTraffic(scene, world, layout) {
  const { gap, around, enter, exit } = layout.drive, cars = [];
  const lane = p => p.z + p.side * gap;
  const curve = points => { const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 900; return c; };
  const firstRow = Math.max(...layout.pumps.map(p => p.x)) - 10;   // pumps past this are at the second canopy
  const wayIn = p => {
    const z = lane(p);
    return curve(p.x > firstRow ? [...enter, [33, (12.2 + z) / 2], [28.5, z], [26, z], [p.x, z]]
      : [...enter, [33, 8], [27, around], [15.5, around], [11.6, around], ...(p.side > 0 ? [[8.6, 6.8], [6.4, 9.5], [4.6, z]] : [[7.3, around + 0.8], [4.6, z]]), [p.x + 0.8, z], [p.x, z]]);
  };
  const wayOut = p => {
    const z = lane(p);
    return curve(p.x > firstRow ? [[p.x, z], [p.x - 2.5, z], [13, z - (p.side > 0 ? 0.6 : 0.2)], [6, around], [-7, around], ...exit] : [[p.x, z], [p.x - 3, z], [Math.min(p.x - 5, -9), z], ...exit]);
  };

  const meshes = new Map();
  function make(kind) {
    const key = kind.join();
    if (!meshes.has(key)) { const m = makeCar(kind); m.visible = false; scene.add(m); meshes.set(key, m); }
    const mesh = meshes.get(key), solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: -9, y1: -9 };
    world.colliders.push(solid);
    const car = { mesh, solid, x: 0, z: 0, yaw: 0, moving: false, clear: true };
    let left = null, path, length = 0, at = 0, speed = 0, stuck = 0, honked = 0, done, leaving = false;
    const go = (route, isLeaving, whenDone, first = 0) => { path = route; length = route.getLength(); at = first; stuck = 0; done = whenDone; leaving = isLeaving; car.moving = true; car.clear = false; if (!leaving) speed = 20; };
    const put = () => {
      mesh.position.set(car.x, 0, car.z); mesh.rotation.y = car.yaw;
      Object.assign(solid, boxAround(car.x, car.z, car.yaw), { y0: 0, y1: 1.45 });
    };
    const spot = new THREE.Vector3(), way = new THREE.Vector3();
    Object.assign(car, {
      // They come out of the haze on the highway, wherever you are
      driveIn(p, whenDone, player) { go(wayIn(p), false, whenDone, enter[0][0] - Math.min(400, Math.max(165, player.x + 180))); mesh.visible = true; },
      driveOut(p, whenDone) { go(wayOut(p), true, () => {}); left = whenDone; },
      update(dt, player, walkers) {
        if (!car.moving) return;
        const togo = length - at, far = car.z > 20 || car.x < -12, open = car.z > 22 && (car.x > 78 || car.x < -36);
        let want = Math.min(open ? 21 : far ? 11 : 4.6, leaving ? 99 : Math.sqrt(3.2 * togo) + 0.15);
        const fx = -Math.sin(car.yaw), fz = -Math.cos(car.yaw), reach = half + 0.9 + speed * 0.55;
        const inFront = q => { const dx = q.x - car.x, dz = q.z - car.z, f = dx * fx + dz * fz; return f > 0 && f < reach && Math.abs(dx * fz - dz * fx) < side + 0.45; };
        const me = !open && inFront(player), them = walkers.some(inFront);
        if (me || (them && stuck < 5)) want = 0;
        if (open) want = Math.min(want, room(car, player, player.going));
        speed += Math.max(-14 * dt, Math.min(3.4 * dt, want - speed));
        speed = Math.max(0, speed);
        const next = Math.min(length, at + speed * dt), u = next / length;
        path.getPointAt(u, spot); path.getTangentAt(Math.min(0.9999, u), way);
        const yaw = Math.atan2(-way.x, -way.z);
        // Never drive into the player, not even while turning
        if (at > 0 && within(boxAround(spot.x, spot.z, yaw), player, player.bike ? 0.95 : 0.36)) speed = 0;
        else { at = next; car.x = spot.x; car.z = spot.z; car.yaw = yaw; put(); }
        stuck = speed < 0.1 ? stuck + dt : speed > 1.5 ? 0 : stuck;
        honked -= dt;
        if (stuck > 2.5 && honked < 0 && Math.hypot(player.x - car.x, player.z - car.z) < 5) { sound.honk(); honked = 5; }
        if (leaving && car.x < -10) car.clear = true;
        if (left && car.x < -70) { left(); left = null; }   // gone, as far as the shop is concerned
        if (leaving && !left && (at >= length - 0.02 || (car.x < -70 && player.x - car.x > 185) || car.x < -430)) { mesh.visible = false; world.colliders.splice(world.colliders.indexOf(solid), 1); cars.splice(cars.indexOf(car), 1); return; }
        if (at >= length - 0.02) { car.moving = false; car.clear = true; speed = 0; done(); }
      },
    });
    cars.push(car);
    return car;
  }
  return {
    cars, make, lane,
    lotIsClear: () => cars.every(c => c.clear),
    extra: () => [],   // other things in the way of people on foot
    parked() { return [...cars.filter(c => !c.moving && c.solid.y1 > 0).map(c => c.solid), ...this.extra()]; },
    // Would someone standing here be hit by a moving car?
    danger: (x, z) => cars.some(c => c.moving && within(c.solid, { x, z }, 0.3)),
  };
}
