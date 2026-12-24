// Finds a way to walk around shelves, walls and parked cars. The map is a grid of small squares.
const CELL = 0.2, BODY = 0.25;

export function makeNav(colliders, { x0, x1, z0, z1 }) {
  const W = Math.ceil((x1 - x0) / CELL), H = Math.ceil((z1 - z0) / CELL), N = W * H;
  const wall = new Uint8Array(N), high = new Float32Array(N);
  const col = x => Math.floor((x - x0) / CELL), row = z => Math.floor((z - z0) / CELL);
  const px = i => x0 + (i % W + 0.5) * CELL, pz = i => z0 + (Math.floor(i / W) + 0.5) * CELL;
  const cells = (r, grow, fn) => {
    for (let j = Math.max(0, row(r.z0 - grow)); j <= Math.min(H - 1, row(r.z1 + grow)); j++)
      for (let i = Math.max(0, col(r.x0 - grow)); i <= Math.min(W - 1, col(r.x1 + grow)); i++) {
        const x = x0 + (i + 0.5) * CELL, z = z0 + (j + 0.5) * CELL;
        if (x > r.x0 - grow && x < r.x1 + grow && z > r.z0 - grow && z < r.z1 + grow) fn(j * W + i);
      }
  };
  for (const c of colliders) {
    if (c.y1 > 0.44) { if (c.y0 < 1.75) cells(c, BODY, i => { wall[i] = 1; }); }
    else cells(c, 0, i => { high[i] = Math.max(high[i], c.y1); });
  }
  const extra = new Uint8Array(N), cost = new Float32Array(N), from = new Int32Array(N), stamp = new Int32Array(N), done = new Int32Array(N);
  let run = 0;
  const shut = i => wall[i] || extra[i];
  const open = (x, z) => { // the closest free square
    const ci = Math.max(0, Math.min(W - 1, col(x))), cj = Math.max(0, Math.min(H - 1, row(z)));
    for (let r = 0; r < 12; r++) {
      let best = -1, near = 1e9;
      for (let j = Math.max(0, cj - r); j <= Math.min(H - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(W - 1, ci + r); i++) {
        const k = j * W + i, d = Math.hypot(px(k) - x, pz(k) - z);
        if (!shut(k) && d < near) { near = d; best = k; }
      }
      if (best >= 0) return best;
    }
    return -1;
  };
  const clear = (a, b) => { // can you walk straight from a to b?
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.08);
    for (let s = 0; s <= n; s++) if (shut(row(a[1] + (b[1] - a[1]) * s / n) * W + col(a[0] + (b[0] - a[0]) * s / n))) return false;
    return true;
  };

  return {
    floor: (x, z) => { const i = col(x), j = row(z); return i < 0 || j < 0 || i >= W || j >= H ? 0 : high[j * W + i]; },
    blocked: (x, z) => !!wall[row(z) * W + col(x)],
    // A list of points to walk through, or null if there is no way. cars: boxes to walk around
    path(ax, az, bx, bz, cars = []) {
      extra.fill(0); for (const r of cars) cells(r, BODY, i => { extra[i] = 1; });
      const a = open(ax, az), goal = open(bx, bz);
      if (a < 0 || goal < 0) return null;
      run++;
      const gi = goal % W, gj = Math.floor(goal / W), heap = [], key = [];
      const swap = (p, q) => { [heap[p], heap[q]] = [heap[q], heap[p]]; [key[p], key[q]] = [key[q], key[p]]; };
      const push = (i, k) => { let p = heap.length; heap.push(i); key.push(k); while (p && key[p] < key[p - 1 >> 1]) { swap(p, p - 1 >> 1); p = p - 1 >> 1; } };
      const pop = () => {
        const top = heap[0], i = heap.pop(), k = key.pop();
        if (heap.length) { heap[0] = i; key[0] = k; for (let p = 0; ;) { let q = p * 2 + 1; if (q >= heap.length) break; if (q + 1 < heap.length && key[q + 1] < key[q]) q++; if (key[p] <= key[q]) break; swap(p, q); p = q; } }
        return top;
      };
      const left = i => { const dx = Math.abs(i % W - gi), dy = Math.abs(Math.floor(i / W) - gj); return Math.max(dx, dy) + Math.min(dx, dy) * 0.414; };
      cost[a] = 0; from[a] = -1; stamp[a] = run; push(a, left(a));
      while (heap.length) {
        const c = pop(); if (done[c] === run) continue; done[c] = run;
        if (c === goal) break;
        const ci = c % W, cj = Math.floor(c / W);
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const i = ci + di, j = cj + dj; if ((!di && !dj) || i < 0 || j < 0 || i >= W || j >= H) continue;
          const n = j * W + i; if (shut(n) || (di && dj && (shut(cj * W + i) || shut(j * W + ci)))) continue;
          const g = cost[c] + (di && dj ? 1.414 : 1);
          if (stamp[n] !== run || g < cost[n]) { stamp[n] = run; cost[n] = g; from[n] = c; push(n, g + left(n)); }
        }
      }
      if (done[goal] !== run) return null;
      const all = []; for (let i = goal; i >= 0; i = from[i]) all.unshift([px(i), pz(i)]);
      // Cut the corners that are not needed
      const out = [all[0]];
      for (let i = 0; i < all.length - 1;) { let k = all.length - 1; while (k > i + 1 && !clear(all[i], all[k])) k--; out.push(all[k]); i = k; }
      return out;
    },
  };
}
