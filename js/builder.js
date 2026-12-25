// Turns simple shapes into a few big meshes, so the tablet draws very little per frame.
// Every solid shape also becomes something you bump into.
import * as THREE from './three.js';
import { dayMaterial, denMaterial, paintLight, EARTH } from './daylight.js';

const bucket = () => ({
  pos: [], nor: [], col: [], idx: [],
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    return g;
  },
});

export class Builder {
  // zones: parts of the location that are drawn separately, so what is off screen or behind a closed door is skipped
  // tile: cut everything into squares this big, so land that is out of sight is skipped
  constructor(colors, zones = [], tile = 0) {
    this.tile = tile;
    this.colors = colors;
    this.zones = zones;
    this.buckets = {};
    this.colliders = [];
    this.signs = [];
    this.prints = {};     // pictures that are used many times, like beer labels
    this.doors = [];
    this.at(0, 0, 0);
  }

  // Everything added next is placed relative to this spot. Turn 1 = a quarter turn.
  at(x, z, turn = 0) { this.ox = x; this.oz = z; this.turn = turn; return this; }

  // Work along a line between two points. The front side is on the right-hand side of the walk.
  along([x0, z0], [x1, z1]) {
    this.at((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z0 - z1, x1 - x0) / (Math.PI / 2));
    return Math.hypot(x1 - x0, z1 - z0);
  }

  spot(x, z) {
    const a = this.turn * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    return [this.ox + x * c + z * s, this.oz - x * s + z * c];
  }

  place(geometry, x, y, z) {
    const [cx, cz] = this.spot(x, z);
    return geometry.rotateY(this.turn * Math.PI / 2).translate(cx, y, cz);
  }

  // small: tiny details, skipped when the player is far from their zone
  bucketFor(look, x0, x1, y1, z0, z1, small = false) {
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    const zone = this.inZone ? this.zones.findIndex(q => q.name === this.inZone) : y1 > 3.3 ? -1 : this.zones.findIndex(q => q.rects ? false : q.door
      ? x0 >= q.x0 - 0.02 && x1 <= q.x1 + 0.02 && z0 >= q.z0 - 0.02 && z1 <= q.z1 + 0.02
      : mx > q.x0 && mx < q.x1 && mz > q.z0 && mz < q.z1);
    small &&= zone >= 0;
    const part = this.tile && x1 - x0 < this.tile * 2 ? `|${Math.round(mx / this.tile)},${Math.round(mz / this.tile)}${this.apart ?? ''}` : '';   // apart: gets its own mesh, so it can be skipped by itself
    return this.buckets[zone + '|' + look + small + part] ??= { ...bucket(), zone, look, small };
  }

  add(geometry, color, look) {
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox;
    const b = this.bucketFor(look, min.x, max.x, max.y, min.z, max.z, max.x - min.x < 0.13 && max.y - min.y < 0.13 && max.z - min.z < 0.13), base = b.pos.length / 3;
    const c = new THREE.Color(this.colors[color] ?? color);
    const p = geometry.attributes.position, n = geometry.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      b.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      b.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      b.col.push(c.r, c.g, c.b);
    }
    if (geometry.index) for (const i of geometry.index.array) b.idx.push(base + i);
    else for (let i = 0; i < p.count; i++) b.idx.push(base + i);
    geometry.dispose();
  }

  // x, z = middle of the shape. y = its bottom. Options: solid (bump into it), look (solid, glow, glass)
  box(x, y, z, w, h, d, color, { solid = true, look = 'solid' } = {}) {
    this.add(this.place(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z), color, look);
    if (solid) this.collide(x, y, z, w, h, d);
  }

  // axis 'y' stands up, axis 'x' and 'z' lie down
  tube(x, y, z, r, length, color, { solid = true, axis = 'y', top = r, sides = 10 } = {}) {
    const g = new THREE.CylinderGeometry(top, r, length, sides).toNonIndexed();
    if (axis === 'x') g.rotateZ(Math.PI / 2);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    const h = axis === 'y' ? length : r * 2;
    this.add(this.place(g, x, y + h / 2, z), color, 'solid');
    if (solid) this.collide(x, y, z, axis === 'x' ? length : r * 2, h, axis === 'z' ? length : r * 2);
  }

  blob(x, y, z, rx, ry, rz, color, { look = 'solid', detail = 1 } = {}) {
    const g = new THREE.IcosahedronGeometry(1, detail).scale(rx, ry, rz);
    g.computeVertexNormals();
    this.add(this.place(g, x, y, z), color, look);
  }

  // A cheap round thing on a shelf, like a can or a bottle. rings: [radius, height, color], bottom first.
  // Only the front half is made unless full is true. sides 1 = just a flat front, for back rows
  round(x, y, z, rings, { full = false, sides = 3 } = {}) {
    const a = this.turn * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), [cx, cz] = this.spot(x, z);
    const b = this.bucketFor('solid', cx - 0.03, cx + 0.03, y + 0.1, cz - 0.03, cz + 0.03, true);
    const n = full ? sides * 2 : sides, span = full ? Math.PI * 2 : Math.PI, tint = {};
    const put = (t, r, h, c, up) => {
      const sx = Math.sin(t), sz = Math.cos(t), nx = sides === 1 ? 0 : sx, nz = sides === 1 ? 1 : sz;
      b.pos.push(cx + r * (sx * ca + sz * sa), y + h, cz + r * (sz * ca - sx * sa));
      if (up) b.nor.push(0, 1, 0); else b.nor.push(nx * ca + nz * sa, 0, nz * ca - nx * sa);
      b.col.push(c.r, c.g, c.b);
    };
    const angle = i => -Math.PI / 2 + i / n * span;
    for (let k = 1; k < rings.length; k++) {
      const [r0, h0] = rings[k - 1], [r1, h1, color] = rings[k], c = tint[color] ??= new THREE.Color(this.colors[color] ?? color), base = b.pos.length / 3;
      for (let i = 0; i <= n; i++) { put(angle(i), r0, h0, c); put(angle(i), r1, h1, c); }
      for (let i = 0; i < n; i++) { const q = base + i * 2; b.idx.push(q, q + 2, q + 3, q, q + 3, q + 1); }
    }
    if (sides === 1) return;
    const [r, h, color] = rings.at(-1), c = tint[color], base = b.pos.length / 3;
    for (let i = 0; i <= n; i++) put(angle(i), r, h, c, true);
    for (let i = 1; i < n; i++) b.idx.push(base, base + i, base + i + 1);
  }

  // A flat patch from a list of corner points. down = seen from below, like a ceiling
  flat(points, y, color, { down = false, look = 'solid' } = {}) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, down ? z : -z)));
    this.add(new THREE.ShapeGeometry(shape).rotateX(down ? Math.PI / 2 : -Math.PI / 2).translate(0, y, 0), color, look);
  }

  // A sloping board running left to right, from one height and depth to another. Used for roofs.
  slope(x, w, y0, z0, y1, z1, thick, color) {
    const g = new THREE.BoxGeometry(w, thick, Math.hypot(y1 - y0, z1 - z0)).rotateX(-Math.atan2(y1 - y0, z1 - z0));
    this.add(this.place(g, x, (y0 + y1) / 2, (z0 + z1) / 2), color, 'solid');
  }

  // The triangle of wall under a roof. side 1 faces plus x, -1 faces minus x
  triangle(x, y, z0, z1, rise, side, color) {
    const front = [x, y, Math.max(z0, z1)], back = [x, y, Math.min(z0, z1)], tip = [x, y + rise, (z0 + z1) / 2];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute((side > 0 ? [front, back, tip] : [back, front, tip]).flat(), 3));
    g.computeVertexNormals();
    this.add(this.place(g, 0, 0, 0), color, 'solid');
  }

  // An invisible thing to bump into
  collide(x, y, z, w, h, d) {
    const square = Math.abs(this.turn - Math.round(this.turn)) < 1e-6;
    const put = (lx, lw) => {
      const [cx, cz] = this.spot(lx, z);
      let ww = lw, dd = d;
      if (square && Math.abs(Math.round(this.turn)) % 2) [ww, dd] = [d, lw];
      if (!square) ww = dd = Math.max(0.12, Math.min(lw, d));
      this.colliders.push({ x0: cx - ww / 2, x1: cx + ww / 2, y0: y, y1: y + h, z0: cz - dd / 2, z1: cz + dd / 2 });
    };
    if (square) return put(x, w);
    // Slanted things are made of a row of small blocks
    const n = Math.ceil(w / 0.2);
    for (let i = 0; i < n; i++) put(x - w / 2 + (i + 0.5) * w / n, w / n);
  }

  // A flat picture painted by a function. flat = lying on the floor. tint = how bright, 0 to 1.
  // key + shape: paint it once at that size and reuse it everywhere
  picture(x, y, z, w, h, paint, { turn = 0, flat = false, clear = false, px = 128, tint = 1, key, shape } = {}) {
    let canvas = this.prints[key];
    if (!canvas) {
      canvas = document.createElement('canvas');
      const k = Math.min(px / h, 1024 / w);
      [canvas.width, canvas.height] = shape ?? [Math.round(w * k), Math.round(h * k)];
      paint(canvas.getContext('2d'), canvas.width, canvas.height, c => this.colors[c] ?? c);
      if (key) this.prints[key] = canvas;
    }
    const g = new THREE.PlaneGeometry(w, h);
    if (flat) g.rotateX(-Math.PI / 2);
    const [cx, cz] = this.spot(x, z);
    g.rotateY((this.turn + turn) * Math.PI / 2).translate(cx, y, cz);
    this.signs.push({ canvas, g, clear, tint });
  }

  // All pictures share a few big sheets, so dozens of signs cost only a few draws
  signSheets() {
    const S = 2048, pad = 4, sheets = [], meshes = [], seen = new Map();
    for (const s of [...this.signs].sort((a, b) => a.clear - b.clear || b.canvas.height - a.canvas.height)) {
      const again = seen.get(s.canvas);
      if (again) { again.sheet.list.push({ ...s, x: again.x, y: again.y, again: true }); continue; }
      const w = s.canvas.width + pad * 2, h = s.canvas.height + pad * 2;
      let sheet = sheets.at(-1);
      if (sheet && sheet.clear === s.clear && sheet.x + w > S) { sheet.x = 0; sheet.y += sheet.row; sheet.row = 0; }
      if (!sheet || sheet.clear !== s.clear || sheet.y + h > S) sheets.push(sheet = { clear: s.clear, x: 0, y: 0, row: 0, list: [] });
      sheet.list.push({ ...s, x: sheet.x, y: sheet.y });
      seen.set(s.canvas, { sheet, x: sheet.x, y: sheet.y });
      sheet.x += w; sheet.row = Math.max(sheet.row, h);
    }
    for (const { clear, list, y, row } of sheets) {
      const canvas = document.createElement('canvas'), H = 2 ** Math.ceil(Math.log2(y + row));
      canvas.width = S; canvas.height = H;
      const c = canvas.getContext('2d'), pos = [], uv = [], idx = [], col = [];
      for (const s of list) {
        const w = s.canvas.width, h = s.canvas.height;
        if (!clear && !s.again) c.drawImage(s.canvas, s.x, s.y, w + pad * 2, h + pad * 2); // colored edge, so nothing bleeds in
        if (!s.again) c.drawImage(s.canvas, s.x + pad, s.y + pad);
        const base = pos.length / 3, u = s.g.attributes.uv;
        pos.push(...s.g.attributes.position.array);
        for (let i = 0; i < u.count; i++) col.push(s.tint, s.tint, s.tint);
        for (let i = 0; i < u.count; i++) uv.push((s.x + pad + u.getX(i) * w) / S, 1 - (s.y + pad + (1 - u.getY(i)) * h) / H);
        for (const i of s.g.index.array) idx.push(base + i);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      meshes.push(new THREE.Mesh(g, dayMaterial(new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: clear, depthWrite: !clear }), 'sign')));
    }
    return meshes;
  }

  // A sign with one or more lines of words
  sign(x, y, z, w, h, text, { bg = 'red', fg = 'white', turn = 0 } = {}) {
    const lines = [text].flat();
    this.picture(x, y, z, w, h, (g, W, H, color) => {
      g.fillStyle = color(bg); g.fillRect(0, 0, W, H);
      g.fillStyle = color(fg); g.textAlign = 'center'; g.textBaseline = 'middle';
      const row = H / lines.length;
      g.font = `800 ${row * 0.74}px Overpass, Arial, sans-serif`;
      lines.forEach((l, i) => g.fillText(l, W / 2, row * (i + 0.56), W * 0.92));
    }, { turn, px: 110 * lines.length });
  }

  // A door that opens by itself when someone is near.
  // hinge: 'left', 'right' or 'both'. swing: 'front' or 'back'. style: glass, louver, plain, steel
  door(x, z, width, h, { hinge = 'both', swing = 'front', style = 'plain', reach = 1.6, text } = {}) {
    const [cx, cz] = this.spot(x, z);
    this.doors.push({ x: cx, z: cz, width, h, turn: this.turn, hinge, swing: swing === 'front' ? 1 : -1, style, reach, text });
  }

  finish() {
    const group = new THREE.Group();
    const materials = {
      solid: this.den ? denMaterial() : dayMaterial(new THREE.MeshLambertMaterial({ vertexColors: true })),   // den: the lamps of the bunker
      earth: dayMaterial(new THREE.MeshLambertMaterial({ vertexColors: true }), 'lit', 'earth', s => { s.fragmentShader = s.fragmentShader.replace('void main() {', EARTH + '\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = earth(vSpot.xz, diffuseColor.rgb, 1.0);'); }),
      glow: dayMaterial(new THREE.MeshBasicMaterial({ vertexColors: true }), 'glow'),
      glass: dayMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false })),
    };
    const zones = this.zones.map(z => ({ ...z, meshes: [] }));
    for (const b of Object.values(this.buckets)) {
      const name = b.look;
      for (const shape of this.den && name === 'solid' ? paintLight(b.geometry(), this.den) : [b.geometry()]) {
        const mesh = new THREE.Mesh(shape, materials[name]);
        mesh.receiveShadow = !this.den && name === 'solid' || name === 'earth';
        mesh.castShadow = name === 'solid' && !b.small;
        mesh.userData.small = b.small;
        group.add(mesh); zones[b.zone]?.meshes.push(mesh);
      }
    }
    if (this.signs.length) group.add(...this.signSheets());
    const { black: frame, metal: steel, white, steel: gray, gold: brass } = this.colors, glass = '#bfe3e6';
    const doors = this.doors.map(d => {
      const base = new THREE.Group();
      base.position.set(d.x, 0.14, d.z); base.rotation.y = d.turn * Math.PI / 2;
      const sides = d.hinge === 'both' ? [-1, 1] : [d.hinge === 'left' ? -1 : 1];
      const w = d.width / sides.length, h = d.h - 0.14;
      const leaves = sides.map(side => {
        const leaf = new THREE.Group(); leaf.position.x = side * d.width / 2;
        const made = new Builder(this.colors); // merges the parts of this door
        const part = (x, y, z, pw, ph, pd, m) => {
          made.add(new THREE.BoxGeometry(pw, ph, pd).translate(-side * x, y, z), m, m === glass ? 'glass' : 'solid');
        };
        if (d.style === 'glass') {
          part(0.05, h / 2, 0, 0.1, h, 0.06, frame); part(w - 0.05, h / 2, 0, 0.09, h, 0.06, frame);
          part(w / 2, h - 0.06, 0, w - 0.1, 0.12, 0.06, frame); part(w / 2, 0.13, 0, w - 0.1, 0.26, 0.06, frame);
          part(w / 2, h / 2, 0, w - 0.1, h - 0.3, 0.02, glass); part(w / 2, 1, -0.07, w - 0.1, 0.04, 0.04, steel);
        } else {
          const cold = d.style === 'steel';
          part(w / 2, h / 2, 0, w - 0.02, h - 0.02, cold ? 0.12 : 0.05, cold ? gray : white);
          for (const z of [-1, 1]) {
            if (d.style === 'louver') for (let i = 0; i < 17; i++) part(w / 2, 0.35 + i * 0.09, z * 0.035, w * 0.66, 0.05, 0.03, steel);
            if (d.style === 'panel') for (const s of [-1, 1]) for (const [y, ph] of [[0.22, 0.6], [0.95, 0.62], [1.68, 0.28]]) {
              part(w / 2 + s * w * 0.21, y + ph / 2, z * 0.027, w * 0.31, ph, 0.006, '#c9cbca'); part(w / 2 + s * w * 0.21, y + ph / 2, z * 0.031, w * 0.25, ph - 0.06, 0.008, '#f3f3f0');
            }
            if (cold) { part(w - 0.17, 1, z * 0.1, 0.24, 0.05, 0.06, steel); for (const y of [0.35, h - 0.35]) part(0.15, y, z * 0.08, 0.28, 0.07, 0.04, steel); }
            else part(w - 0.1, 1, z * 0.07, 0.07, 0.07, 0.07, brass);
          }
        }
        if (d.text) for (const z of [-1, 1]) made.at(-side * w / 2, z * 0.037, z < 0 ? 2 : 0).sign(0, 1.625, 0, w * 0.5, 0.045, d.text, { bg: '#f3f3f0', fg: '#1d1e22' });
        for (const b of Object.values(made.buckets)) leaf.add(new THREE.Mesh(b.geometry(), materials[b.look]));
        if (d.text) leaf.add(...made.signSheets());
        base.add(leaf);
        return { leaf, side };
      });
      group.add(base);
      return { ...d, leaves, open: 0 };
    });
    return { group, colliders: this.colliders, doors, zones };
  }
}
