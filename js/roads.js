// Cars that drive by on the roads around the station. They brake and honk for you, and never hit you.
import * as THREE from './three.js';
import { makeCar, carSize } from './models.js';
import { room, boxAround, within } from './traffic.js';
import { sound } from './sound.js';

const HAZE = 185;   // cars appear and disappear this far from you, where the haze hides them

export function makeRoads(scene, world, { traffic }) {
  const { lanes, perLane, loop, kinds, speed: fast } = traffic, cars = [];
  // The locals' round trip: the country road one way, then back behind the store. They keep right
  const ends = [loop.points[0], loop.points.at(-1)], line = new THREE.CatmullRomCurve3([...loop.points].reverse().map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const spots = [], s = loop.side; line.arcLengthDivisions = 500;
  for (let i = 0; i <= 40; i++) { const p = line.getPointAt(i / 40), t = line.getTangentAt(i / 40); spots.push(new THREE.Vector3(p.x - t.z * s, 0, p.z + t.x * s)); }
  const west = ends[0][0], east = ends[1][0], z = loop.back + s;
  for (const [x, dz] of [[west - s, -4], [west + 1, -0.6], [west + 6, 0], [west + 60, 0], [0, 0], [east - 60, 0], [east - 6, 0], [east - 1, -0.6], [east + s, -4]]) spots.push(new THREE.Vector3(x, 0, z + dz));
  const round = new THREE.CatmullRomCurve3(spots, true, 'centripetal'); round.arcLengthDivisions = 1200;
  const total = round.getLength();

  const add = (kind, more) => {
    const mesh = makeCar(kind), solid = { x0: 0, x1: 0, z0: 0, z1: 0, y0: -9, y1: -9 };
    mesh.visible = false; scene.add(mesh); world.colliders.push(solid);
    cars.push({ mesh, solid, x: 0, z: 0, yaw: 0, speed: 0, on: false, moving: false, stuck: 0, honked: 0, wait: 0, ...more });
  };
  lanes.forEach(([z, way], i) => { for (let k = 0; k < perLane; k++) add(kinds[(i + k * lanes.length) % kinds.length], { lane: z, way, wait: 1 + i * 2.3 + k * 5 }); });
  for (let i = 0; i < loop.cars; i++) add(kinds[(lanes.length * perLane + i) % kinds.length], { at: total * (0.15 + i / loop.cars) });

  const spot = new THREE.Vector3(), way = new THREE.Vector3();
  const put = (c, x, z, yaw) => {
    c.x = x; c.z = z; c.yaw = yaw; c.mesh.position.set(x, 0, z); c.mesh.rotation.y = yaw;
    Object.assign(c.solid, boxAround(x, z, yaw), { y0: 0, y1: 1.45 });
  };
  const off = c => { c.on = c.moving = c.mesh.visible = false; c.solid.y0 = c.solid.y1 = -9; c.speed = 0; };

  const road = {
    cars, others: [],   // others: whoever else may be crossing
    update(dt, player, night) {
      for (const c of cars) {
        if (c.lane !== undefined && !c.on) {
          c.wait -= dt; if (c.wait > 0) continue;
          const x = player.x - c.way * HAZE;
          if (cars.some(o => o !== c && o.on && o.lane === c.lane && Math.abs(o.x - x) < 20)) continue;
          c.on = c.mesh.visible = true; c.speed = fast; c.top = fast * (0.88 + Math.random() * 0.2); put(c, x, c.lane, -c.way * Math.PI / 2);
        }
        const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
        let want = c.top ?? loop.speed;
        if (c.at !== undefined) {   // slow down for the bend ahead
          round.getTangentAt((c.at + 5 + c.speed) / total % 1, way); want = Math.max(4.5, want - Math.acos(Math.min(1, Math.max(-1, way.x * fx + way.z * fz))) * 9);
        }
        const me = Math.min(room(c, player, player.going), ...road.others.filter(o => !o.gone).map(o => room(c, o))), them = Math.min(...cars.map(o => o !== c && o.on !== false && (o.solid.y1 > 0) ? room(c, o, { x: -Math.sin(o.yaw) * o.speed, z: -Math.cos(o.yaw) * o.speed }) : Infinity));
        want = Math.min(want, me, them);
        c.speed = Math.max(0, c.speed + Math.max(-15 * dt, Math.min(4 * dt, want - c.speed)));
        let x, z, yaw, next;
        if (c.at !== undefined) { next = (c.at + c.speed * dt) % total; round.getPointAt(next / total, spot); round.getTangentAt(next / total, way); x = spot.x; z = spot.z; yaw = Math.atan2(-way.x, -way.z); }
        else { x = c.x + c.way * c.speed * dt; z = c.lane; yaw = c.yaw; }
        if (c.solid.y1 > 0 && player.y < 1.5 && within(boxAround(x, z, yaw), player, player.bike ? 0.75 : 0.36) && (player.x - c.x) * fx + (player.z - c.z) * fz > 0) { const v = c.speed; c.speed = 0; if (v > 3) road.hit?.(v); }
        else { if (next !== undefined) c.at = next; put(c, x, z, yaw); }
        c.moving = c.speed > 0.1; c.on = true;
        c.stuck = c.speed < 0.5 && me < 3 ? c.stuck + dt : 0; c.honked -= dt;
        if (c.stuck > 1.2 && c.honked < 0) { sound.honk(); c.honked = 4; }
        const far = Math.hypot(player.x - c.x, player.z - c.z);
        c.mesh.visible = far < HAZE + 8; c.mesh.userData.lamps.visible = night;
        if (c.lane !== undefined && (c.x - player.x) * c.way > 0 && far > HAZE) { off(c); c.wait = (night ? 5 : 1) + Math.random() * (night ? 14 : 7); }
        else if (c.lane !== undefined && far > HAZE + 30) { off(c); c.wait = 2; }   // you left it behind
      }
    },
  };
  return road;
}
