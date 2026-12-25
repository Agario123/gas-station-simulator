// Builds a location from its layout file, plus sky and sunlight.
import { makeDaylight, shared } from './daylight.js';
import { makeGrass } from './grass.js';
import { Builder } from './builder.js';
import { props as basics } from './props.js';
import { drinkProps } from './props-drinks.js';
import { walkinProps } from './props-walkin.js';
import { trevorProps } from './props-trevor.js';
import { countryProps } from './props-country.js';
import { barnProps } from './props-barn.js';
import { makeCar } from './models.js';

const props = { ...basics, ...drinkProps, ...walkinProps, ...trevorProps, ...countryProps, ...barnProps };

const NEAR = 90;   // farther than this from the station, the inside of the store is not drawn

export function buildWorld(scene, layout, roads, hole) {
  const b = new Builder(layout.colors, layout.zones), land = new Builder(layout.colors, [], 90), air = new Builder(layout.colors);
  const build = (b, things) => { for (const t of things) {
    if (!props[t.kind]) { console.warn('Unknown thing in layout:', t.kind); continue; }
    b.inZone = t.zone;
    props[t.kind](b.at(t.x ?? 0, t.z ?? 0, t.turn ?? 0), t);
  } b.inZone = undefined; b.at(0, 0); };
  build(b, layout.things); build(land, roads.things);
  for (const [x, y, z, s] of [[-60, 38, -80, 1], [10, 46, -95, 1.4], [70, 36, -60, 1], [-50, 40, 80, 1.2], [55, 44, 85, 1]]) {
    air.blob(x, y, z, 11 * s, 3 * s, 5 * s, '#ffffff', { look: 'glow' });
    air.blob(x + 8 * s, y - 1, z + 1, 8 * s, 2.4 * s, 4 * s, '#f2f7f8', { look: 'glow' });
  }
  const world = b.finish();
  scene.add(world.group);
  // Drinks can make you jump very high, but not through the roof
  const { inside: shop } = layout.lights; world.colliders.push({ ...shop, y0: 3.35, y1: 6 });
  const outer = land.finish(), clouds = air.finish().group; world.colliders.push(...outer.colliders); scene.add(outer.group, clouds);
  for (const m of outer.group.children) m.geometry.computeBoundingBox();

  world.daylight = makeDaylight(scene, layout);

  // Hay bales press down on the ground. Number 0 is kept for the one that moves
  roads.things.filter(t => t.kind === 'haybale').forEach((t, i) => shared.uBales.value[i + 1].set(t.x, t.z, ...(t.turn % 2 ? [0.18, 0.6] : [0.6, 0.18])));
  const hay = roads.things.find(t => t.kind === 'field' && !t.rows); shared.uHay.value.set(hay.x - hay.w / 2, hay.x + hay.w / 2, hay.z - hay.d / 2, hay.z + hay.d / 2);
  const barn = roads.things.find(t => t.kind === 'horsebarn'); shared.uBarn.value.set(barn.x - barn.w / 2, barn.x + barn.w / 2, barn.z - barn.d / 2, barn.z + barn.d / 2); shared.uGable.value.set(barn.eave, (barn.ridge - barn.eave) / barn.w * 2, barn.aisle / 2, barn.d / 4);
  world.colliders.push({ x0: -132.07, x1: -131.93, z0: -290.1, z1: -286.9, y0: 0, y1: 0.95 });   // the piece of fence that can break
  const wrecks = roads.wrecks.map(([kind, x, z, yaw]) => { const car = makeCar(kind); car.position.set(x, -0.13, z); car.rotation.y = yaw; scene.add(car); world.colliders.push({ x0: x - 0.95, x1: x + 0.95, z0: z - 2.2, z1: z + 2.2, y0: 0, y1: 1.45 }); return car; });
  const grass = makeGrass(scene, layout, roads, hole);

  // Rooms behind a closed door are not drawn at all
  const inside = (z, p) => (z.rects ?? [z]).some(r => p.x > r.x0 - 0.1 && p.x < r.x1 + 0.1 && p.z > r.z0 - 0.1 && p.z < r.z1 + 0.1);
  const rooms = world.zones.filter(z => z.door).map(z => ({ ...z, doorway: world.doors.reduce((a, d) => {
    const far = q => Math.hypot(q.x - z.door[0], q.z - z.door[1]);
    return far(d) < far(a) ? d : a;
  }) }));

  const areas = world.zones.filter(z => !z.door);

  world.thin = grass.thin;
  world.visitors = [];   // customers on foot, so doors open for them too
  world.update = (dt, who, camera) => {
    for (const d of world.doors) {
      const near = [who, ...world.visitors].some(q => Math.hypot(q.x - d.x, q.z - d.z) < d.reach);
      d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * 9);
      for (const { leaf, side } of d.leaves) leaf.rotation.y = side * d.swing * d.open * 1.55;
    }
    let shut = false; // shut in a room that has walls on every side, so nothing else can be seen
    for (const r of rooms) {
      const show = r.doorway.open > 0.01 || inside(r, who) || inside(r, camera.position);
      for (const m of r.meshes) m.visible = show;
      if (r.sealed && r.doorway.open < 0.01 && inside(r, who) && inside(r, camera.position)) shut = true;
    }
    world.shut = shut;
    const { x, z } = camera.position, away = Math.hypot(Math.max(Math.abs(x) - 15, 0), Math.max(-11.5 - z, z, 0)) > NEAR;
    // The sky comes along, and land that is lost in the haze is skipped
    world.daylight.follow(x, z); clouds.position.set(x * 0.9, 0, z * 0.9);
    const down = x > 1500; outer.group.visible = !shut && !down; world.group.visible = clouds.visible = world.daylight.heaven.visible = !down;   // in the bunker
    for (const c of wrecks) c.visible = !shut && !down && Math.hypot(c.position.x - x, c.position.z - z) < 120;
    grass.update(dt, camera, outer.group.visible);
    for (const m of outer.group.children) { const { min, max } = m.geometry.boundingBox; m.visible = Math.hypot(Math.max(min.x - x, 0, x - max.x), Math.max(min.z - z, 0, z - max.z)) < 190; }
    for (const a of areas) {
      const near = Math.hypot(Math.max(a.x0 - x, 0, x - a.x1), Math.max(a.z0 - z, 0, z - a.z1)) < 12;
      for (const m of a.meshes) m.visible = !shut && !away && (near || !m.userData.small);
    }
  };
  return world;
}
