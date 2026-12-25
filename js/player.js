// Moves the player, stops them at walls, and places the camera for both views.
import { sound } from './sound.js';
const RADIUS = 0.32, STEP = 0.3, SPEED = 4.4, SPRINT = 7.4, TURN = 0.0052;
const JUMP = 4.8, GRAVITY = 14.5, TALL = 1.7;   // a jump is about 80 cm high and lasts two thirds of a second

export function makePlayer(person, world, limits, start) {
  const p = { x: start.x, y: 0, z: start.z, yaw: start.facing, pitch: -0.05, facing: start.facing, view: start.view ?? 'third', air: false, rush: 0, bike: null, going: { x: 0, z: 0 },
    solids: world.colliders,   // what you bump into. The bunker has its own list
    seat: null, script: null,  // sitting somewhere, or a moment that moves you by itself, like a ladder
    mod: { speed: 1, jump: 1, gravity: 1, size: 1, sway: 0 },   // drinks change these
  };
  let vx = 0, vz = 0, distance = 4, eye = 0, vy = 0, asked = 9, left = 0, dip = 0;   // asked: seconds since jump was pressed, left: seconds since the feet left the ground

  // The parts that touch the world: one circle for a person, three in a row for the bike. [x, z, radius]
  const feet = (x, z, yaw = p.bike?.yaw) => {
    if (!p.bike) return [[x, z, RADIUS]];
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    return [[x + fx * 0.54, z + fz * 0.54, 0.27], [x, z, 0.27], [x - fx * 0.54, z - fz * 0.54, 0.27]];
  };
  // How far a spot is from a solid thing. Below zero is inside it
  const gap = (x, z, c) => { const dx = Math.max(c.x0 - x, x - c.x1), dz = Math.max(c.z0 - z, z - c.z1); return dx > 0 || dz > 0 ? Math.hypot(Math.max(0, dx), Math.max(0, dz)) : Math.max(dx, dz); };
  // Something you already touch never holds you: moving away from it is always fine
  const leaving = (c, i, x, z, r) => { const [ox, oz] = feet(p.x, p.z)[i], was = gap(ox, oz, c); return was < r && gap(x, z, c) > was; };
  const blocked = (x, z, yaw) => feet(x, z, yaw).some(([x, z, r], i) => {
    if (x < limits.minX || x > limits.maxX || z < limits.minZ || z > limits.maxZ) return true;
    return p.solids.some(c => {
      if (c.slope && topOf(c, x, z) <= p.y + STEP) return false;
      // A shelf top too close to the ceiling is no place to stand
      if (c.y1 > p.y + 0.02 && c.y1 > 1.4 && c.y1 <= p.y + STEP && x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r && p.solids.some(o => o.y0 > c.y1 + 0.5 && o.y0 < c.y1 + TALL && x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1)) return !leaving(c, i, x, z, r);
      if (c.y1 <= p.y + STEP || c.y0 >= p.y + 1.7) return false;
      const dx = x - Math.max(c.x0, Math.min(x, c.x1)), dz = z - Math.max(c.z0, Math.min(z, c.z1));
      return dx * dx + dz * dz < r * r && !leaving(c, i, x, z, r);
    });
  });
  p.blocked = blocked;
  // Ramps are higher at one end
  const along = (c, x, z) => { const [v, a, b] = c.axis === 'x' ? [x, c.x0, c.x1] : [z, c.z0, c.z1]; return (c.slope > 0 ? v - a : b - v) / (b - a); };
  const topOf = (c, x, z) => c.slope ? c.y1 * Math.max(0, Math.min(1, along(c, x, z))) : c.y1;
  const ramps = world.colliders.filter(c => c.slope), rampAt = (x, z) => ramps.find(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1);
  // Stay on a ramp while going up or down it, and remember how fast you climb: that is what throws you off the end
  let climb = 0;
  const follow = (dx, dz, dt) => { if (p.air || !ramps.length || p.solids !== world.colliders) return; const c = rampAt(p.x, p.z), y = c && topOf(c, p.x, p.z); if (c && Math.abs(y - p.y) < STEP + 0.05) { p.y = y; climb = dt > 0 ? c.slope * (c.axis === 'x' ? dx : dz) / dt * c.y1 / (c.axis === 'x' ? c.x1 - c.x0 : c.z1 - c.z0) : 0; } else if (p.y < 0.1) climb = 0; };
  const floorAt = (x, z) => {
    let top = 0;
    for (const c of p.solids)
      if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) { const y = topOf(c, x, z); if (y <= p.y + STEP && y > top) top = y; }
    return top;
  };
  // The same, but counts anything under any part of the feet. So an edge holds you, and you never drop halfway into a shelf
  const over = c => feet(p.x, p.z).some(([x, z, r]) => { const dx = x - Math.max(c.x0, Math.min(x, c.x1)), dz = z - Math.max(c.z0, Math.min(z, c.z1)); return dx * dx + dz * dz < r * r; });
  const support = () => { let top = floorAt(p.x, p.z); for (const c of p.solids) if (!c.slope && c.y1 <= p.y + STEP && c.y1 > top && over(c)) top = c.y1; return top; };
  const ceiling = () => { let low = Infinity; for (const c of p.solids) if (c.y0 >= p.y + TALL - 0.001 && c.y0 < low && over(c)) low = c.y0; return low; };
  // Up and down
  let power = JUMP;
  p.bump = v => { if (!p.air && !p.seat) { vy = v; p.air = true; } };
  p.stand = () => { const s = p.seat; if (!s) return; p.seat = null; p.x += s.out[0] - s.x; p.z += s.out[1] - s.z; p.y = 0; if (p.view === 'third') p.yaw = s.yaw; vx = vz = vy = 0; };
  let wobble = 0;
  const rise = (dt, wants, push = JUMP, gravity = GRAVITY) => {
    gravity *= p.mod.gravity;
    if (wants) { asked = 0; power = push; } else asked += dt;
    left = p.air ? left + dt : 0;
    // A press just before landing, or just after walking off an edge, still counts
    if (asked < 0.13 && (!p.air || (left < 0.1 && vy <= 0))) { vy = power * p.mod.jump + Math.max(0, climb); climb = 0; p.air = true; asked = left = 9; sound.jump(); }
    if (p.air) {
      const top = ceiling() - TALL, floor = support();   // look for the floor before falling, so nothing slips past between two frames
      p.y += vy * dt - gravity * dt * dt / 2; vy -= gravity * dt;
      if (p.y > top - 0.002) { p.y = top - 0.002; vy = Math.min(0, vy); }
      if (vy <= 0 && p.y <= floor) { p.air = false; p.y = Math.max(p.y, floor - STEP + 0.02); dip = Math.min(0.16, -vy * 0.022); if (vy < -2.5) sound.land(); if (vy < (p.bike ? -13 : -8)) p.fell?.(-vy); vy = 0; }
    } else {
      let floor = floorAt(p.x, p.z);
      if (p.y - floor > STEP + 0.02) floor = support();
      if (p.y - floor > STEP + 0.02) { p.air = true; vy = Math.max(0, climb); climb = 0; } else p.y += (floor - p.y) * Math.min(1, dt * 14);
    }
  };
  // How far the camera can back up before it would go through something
  const clearDistance = (o, d, max) => {
    const pad = 0.18; let best = max;
    for (const c of p.solids) { if (c.water) continue;
      let t0 = 0, t1 = best, hit = true;
      for (const [q, v, a, b] of [[o.x, d.x, c.x0, c.x1], [o.y, d.y, c.y0, c.y1], [o.z, d.z, c.z0, c.z1]]) {
        if (Math.abs(v) < 1e-6) { if (q < a - pad || q > b + pad) { hit = false; break; } continue; }
        const m = (a - pad - q) / v, n = (b + pad - q) / v;
        t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n));
        if (t0 > t1) { hit = false; break; }
      }
      if (hit && t0 > 0) best = Math.min(best, t0);
    }
    return best;
  };

  // ---- The electric bike ----
  // Stick up goes, sideways steers, back brakes and then reverses. Holding hop squats down for a higher one
  const CRUISE = 10, BOOST = 14, FLOAT = 11, SQUAT = 0.4;
  let squat = 0, ready = false, looked = 9, roll = 0;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), near = (a, b, k) => a + (b - a) * Math.min(1, k);
  p.mount = bike => {
    Object.assign(bike, { speed: 0, steer: 0, ridden: true }); vx = vz = vy = 0; squat = 0; ready = false; p.air = false;
    p.x = bike.x; p.y = bike.y; p.z = bike.z; p.bike = bike;
    // Parked with its nose in something? Find a little room
    if (blocked(p.x, p.z)) { let best = null; for (let d = 0.2; d < 1.6 && !best; d += 0.2) for (let i = 0; i < 12 && !best; i++) { const x = bike.x + Math.cos(i * 0.524) * d, z = bike.z + Math.sin(i * 0.524) * d; if (!blocked(x, z)) best = [x, z]; } if (best) [p.x, p.z] = best; }
  };
  // Steps off to whichever side has room, or stands right where the bike is
  p.dismount = () => {
    const { bike } = p, y = bike.yaw, at = { x: p.x, z: p.z }; p.bike = null;
    const spot = [[-Math.cos(y), Math.sin(y)], [Math.cos(y), -Math.sin(y)], [Math.sin(y) * 1.5, Math.cos(y) * 1.5], [-Math.sin(y) * 1.5, -Math.cos(y) * 1.5]].find(([dx, dz]) => [0.25, 0.5, 0.75].every(d => !blocked(at.x + dx * d, at.z + dz * d)));
    if (spot) { p.x += spot[0] * 0.75; p.z += spot[1] * 0.75; }
    p.tricks.reset(); Object.assign(bike, { ridden: false, nose: 0, flat: 0, speed: 0, steer: 0, lean: 0, lift: 0 }); vx = vz = 0; sound.motor(null); person.group.rotation.set(0, p.facing, 0);
  };
  function ride(dt, input) {
    const { bike } = p, { tricks } = p, down = bike.down > 0, d = down ? { x: 0, y: 0 } : input.direction(), tap = input.takeTrick?.() ?? false, v = bike.speed, boost = input.sprint, top = boost ? BOOST : CRUISE;
    const gas = d.y > 0.4 ? 0 : Math.max(-d.y, Math.abs(d.x) * 0.6), brake = d.y > 0.4 ? d.y : 0;
    bike.steer = near(bike.steer, -d.x, dt * 9);
    if (!p.air) {
      const want = brake ? (v > 0.3 ? 0 : -2.6 * brake) : gas * top, rate = brake && v > 0.3 ? (tricks.nosing ? 9 : 17) : want > v ? (boost ? 13 : 9) : 4;
      bike.speed += Math.max(-rate * dt, Math.min(rate * dt, want - v));
    }
    const turn = bike.steer * Math.min(2.7, Math.abs(v) * 0.9) * (1 - 0.35 * Math.min(1, Math.abs(v) / BOOST)) * Math.sign(v) * (p.air ? tricks.busy ? 0 : 0.45 : 1) * dt;
    if (turn && !blocked(p.x, p.z, bike.yaw + turn)) { bike.yaw += turn; p.yaw += turn; }
    // Ease off before the edge of the map instead of slamming into it
    const nx = -Math.sin(bike.yaw) * Math.sign(bike.speed), nz = -Math.cos(bike.yaw) * Math.sign(bike.speed);
    const edge = Math.min(nx > 0.1 ? (limits.maxX - p.x) / nx : 99, nx < -0.1 ? (p.x - limits.minX) / -nx : 99, nz > 0.1 ? (limits.maxZ - p.z) / nz : 99, nz < -0.1 ? (p.z - limits.minZ) / -nz : 99);
    bike.speed = Math.sign(bike.speed) * Math.min(Math.abs(bike.speed), Math.max(0, edge - 0.8) * 1.6);
    p.edge = edge < 6;
    const steps = Math.max(1, Math.ceil(Math.abs(bike.speed) * dt / 0.08));
    for (let i = 0; i < steps && bike.speed; i++) {
      const go = bike.speed * dt / steps, mx = -Math.sin(bike.yaw) * go, mz = -Math.cos(bike.yaw) * go;
      if (!blocked(p.x + mx, p.z + mz)) { p.x += mx; p.z += mz; follow(mx, mz, dt / steps); continue; }
      // Scrape along a wall and turn with it, or bounce off when hitting it head on
      const slide = Math.abs(mx) > Math.abs(mz) ? [mx, 0] : [0, mz], share = Math.hypot(...slide) / Math.abs(go);
      if (share > 0.8 && !blocked(p.x + slide[0], p.z + slide[1])) {
        p.x += slide[0]; p.z += slide[1]; bike.speed *= 0.99;
        const along = Math.atan2(-slide[0] * Math.sign(go), -slide[1] * Math.sign(go)), t = wrap(along - bike.yaw) * 0.15; if (!blocked(p.x, p.z, bike.yaw + t)) { bike.yaw += t; p.yaw += t; }
      } else { if (Math.abs(bike.speed) > 3) { sound.land(); p.crashed?.(Math.abs(bike.speed)); if (tricks.now || bike.wheel > 0.3) tricks.fall(); } bike.speed *= Math.abs(bike.speed) > 3 ? -0.25 : 0; break; }
    }
    // Bunny hop: a tap is a small one
    if (input.takeJump() && !down) ready = true; if (down) ready = false;
    let hop = false;
    if (input.away) ready = false; else if (ready && input.held) squat = Math.min(SQUAT, squat + dt); else if (ready) { hop = true; ready = false; }
    const push = 3.9 + squat / SQUAT; if (!ready && !hop) squat = Math.max(0, squat - dt * 4);
    rise(dt, hop, push, FLOAT); if (hop) squat = 0;
    tricks.step(dt, { up: p.air, d, tap, held: input.gripping ?? false });
    // Tilt: nose up when rising, down when falling, and along curbs
    const fx = -Math.sin(bike.yaw) * 0.5, fz = -Math.cos(bike.yaw) * 0.5;
    const on = !p.air && rampAt(p.x, p.z); bike.flat = near(bike.flat, on ? 1 : 0, dt * 14);
    const tilt = on ? Math.atan2(on.y1, on.axis === 'x' ? on.x1 - on.x0 : on.z1 - on.z0) * on.slope * -(on.axis === 'x' ? Math.sin(bike.yaw) : Math.cos(bike.yaw)) : p.air ? Math.max(-0.3, Math.min(0.42, vy * 0.085)) : Math.atan2(floorAt(p.x + fx, p.z + fz) - floorAt(p.x - fx, p.z - fz), 1) + squat * 0.1;
    bike.pitch = near(bike.pitch, tilt, dt * 9); bike.lean = near(bike.lean, bike.steer * Math.min(0.5, Math.abs(bike.speed) * 0.05), dt * 8);
    Object.assign(bike, { x: p.x, y: p.y - dip * 0.3, z: p.z, lift: p.air ? p.y - support() : 0 }); p.facing = bike.yaw;
    p.rush = near(p.rush, Math.max(0, Math.min(1.6, (Math.abs(bike.speed) - 7) / 4.4)), dt * 5); dip *= Math.max(0, 1 - dt * 9);
    sound.motor(Math.abs(bike.speed) / BOOST, gas > 0.1 && !p.air);
  }

  p.update = (dt, input, camera) => {
    const look = input.takeLook();
    p.yaw -= look.x * TURN;
    p.pitch = Math.max(-1.2, Math.min(1.2, p.pitch - look.y * TURN));

    wobble += dt; const drunk = p.mod.sway; if (drunk > 0.05 && !p.script) p.yaw += Math.sin(wobble * 0.9) * drunk * 0.16 * dt;
    const fromX = p.x, fromZ = p.z;
    if (p.seat && !p.script) { const d = input.direction(); if (Math.hypot(d.x, d.y) > 0.5 || input.takeJump()) p.stand(); }
    looked = look.x || look.y ? 0 : looked + dt;
    if (p.bike) {
      ride(dt, input);
      // The view swings back behind the bike when you stop looking around
      if (looked > 0.9 && Math.abs(p.bike.speed) > 1) p.yaw += wrap(p.bike.yaw - p.yaw) * Math.min(1, dt * 2.6);
    }
    const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw); let speed = 0;
    if (p.script || p.seat) {
      vx = vz = vy = 0; p.air = false; p.rush = 0; const pose = p.script ? p.script(dt) : { sit: true };
      person.group.position.set(p.x, p.y, p.z); person.group.rotation.set(0, p.facing, 0); person.animate(dt, 0, pose);
    } else if (!p.bike) {
    const d = input.direction(), fast = input.sprint && d.x * d.x + d.y * d.y > 0.2, top = (fast ? SPRINT : SPEED) * p.mod.speed;
    if (drunk > 0.05) { const a = Math.sin(wobble * 1.7) * drunk * 0.45, c = Math.cos(a), s = Math.sin(a); [d.x, d.y] = [d.x * c - d.y * s, d.x * s + d.y * c]; }
    // In the air you keep your speed and can only steer a little, so a sprint jump goes far
    const ease = Math.min(1, dt * (p.air ? 2.2 : 12));
    vx += ((d.x * cos + d.y * sin) * top - vx) * ease;
    vz += ((d.y * cos - d.x * sin) * top - vz) * ease;
    // Small steps, one direction at a time, so you slide along walls and never pass through
    const oldX = p.x, oldZ = p.z, steps = Math.max(1, Math.ceil(Math.hypot(vx, vz) * dt / 0.1));
    for (let i = 0; i < steps; i++) {
      const nx = p.x + vx * dt / steps; if (blocked(nx, p.z)) vx = 0; else p.x = nx;
      const nz = p.z + vz * dt / steps; if (blocked(p.x, nz)) vz = 0; else p.z = nz;
      follow(vx * dt / steps, vz * dt / steps, dt / steps);
    }
    rise(dt, input.takeJump());
    speed = dt > 0 ? Math.hypot(p.x - oldX, p.z - oldZ) / dt : 0;

    p.rush += ((speed > SPEED + 0.6 ? 1 : 0) - p.rush) * Math.min(1, dt * 6); dip *= Math.max(0, 1 - dt * 9);
    if (speed > 0.3) {
      const want = Math.atan2(-vx, -vz);
      p.facing += Math.atan2(Math.sin(want - p.facing), Math.cos(want - p.facing)) * Math.min(1, dt * 11);
    }
    person.group.position.set(p.x, p.y, p.z);
    person.group.rotation.y = p.facing;
    person.animate(dt, speed, { air: p.air, lift: p.air ? p.y - support() : 0, dip });
    } else {
      const { bike } = p; bike.show(dt, world.daylight.night > 0.3);
      person.group.position.copy(bike.group.position); person.group.rotation.copy(bike.group.rotation); person.group.translateZ(0.2);
      person.animate(dt, 0, { ride: { steer: bike.steer, squat: Math.max(squat / SQUAT, dip * 5), air: p.air, hands: bike.hands, fly: bike.fly } });
    }

    if (dt > 0) { p.going.x = (p.x - fromX) / dt; p.going.z = (p.z - fromZ) / dt; }
    const size = p.mod.size * person.size; person.group.scale.setScalar(p.mod.size);   // tall people see more
    roll = near(roll, (p.bike ? p.bike.lean * 0.3 : 0) + Math.sin(wobble * 1.1) * drunk * 0.07, dt * 8);
    const eyes = p.view === 'first' && p.bike; camera.rotation.set(p.pitch + (eyes ? eyes.wheel * 0.5 + eyes.nose * 0.5 + eyes.flip : 0), p.yaw + (eyes ? eyes.spin : 0), roll + (eyes ? eyes.fell * eyes.side * 0.7 : 0), 'YXZ');
    if (p.view === 'first') {
      if (!p.air) eye += Math.min(speed, 5.5) * dt * 2.6;
      camera.position.set(p.x, p.y + (p.seat ? 1.22 : 1.62) * size - dip - (p.bike ? squat * 0.3 + p.bike.fell * 0.8 : 0) + Math.sin(eye * 2) * (0.018 + p.rush * 0.016) * (p.air ? 0 : Math.min(1, speed / 3)), p.z);
      person.group.visible = false;
    } else {
      const from = { x: p.x, y: p.y + (p.seat ? 1.3 : 1.65) * size, z: p.z }, cp = Math.cos(p.pitch);
      const back = { x: sin * cp, y: -Math.sin(p.pitch) + 0.12, z: cos * cp };
      let clear = clearDistance(from, back, (p.bike ? 4.8 : p.seat ? 2.6 : 4) * (0.35 + 0.65 * size));
      if (back.y < 0) clear = Math.min(clear, (from.y - 0.25) / -back.y);
      distance = clear < distance ? clear : distance + (clear - distance) * Math.min(1, dt * 5);
      camera.position.set(from.x + back.x * distance, from.y + back.y * distance, from.z + back.z * distance);
      person.group.visible = distance > 0.8 * size;
    }
  };
  // Sitting: look out from the seat, or see yourself from the front
  p.settle = () => { const s = p.seat; if (!s) return; p.yaw = s.yaw + (p.view === 'third' ? s.turn ?? 2.5 : 0); p.pitch = p.view === 'third' ? -0.12 : -0.08; };
  p.switchView = () => { p.view = p.view === 'first' ? 'third' : 'first'; distance = 1; p.settle(); };
  return p;
}
