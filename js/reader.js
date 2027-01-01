/* Reads a photo of a drawn maze. It never adds, moves or repairs a line: it only says where the pencil is.
   read(rgba, w, h, {gap}) -> { w, h, ink, open, width, start, goal }
     ink   1 where a pencil line is     open  1 where the cat can stand
     gap   how big a hole in a wall still counts as closed (pixels)
   Works the same in the browser and in Node (tests/reader_test.js). */
(function (root) {
  "use strict";

  // Dark compared with the paper around it, so a shadow across the page is not a wall.
  function findInk(px, w, h) {
    const g = new Float32Array(w * h);
    for (let i = 0; i < g.length; i++) g[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11;
    const W = w + 1, sum = new Float64Array(W * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += g[y * w + x]; sum[(y + 1) * W + x + 1] = sum[y * W + x + 1] + row; } }
    const r = Math.max(8, Math.round(Math.max(w, h) / 24)), ink = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      const mean = (sum[y1 * W + x1] - sum[y0 * W + x1] - sum[y1 * W + x0] + sum[y0 * W + x0]) / ((x1 - x0) * (y1 - y0));
      if (g[y * w + x] < mean * .86 - 2) ink[y * w + x] = 1;
    }
    return ink;
  }

  // Connected pieces of a mask: size, box, middle, and its pixels.
  function pieces(mask, w, h) {
    const seen = new Uint8Array(w * h), out = [], q = new Int32Array(w * h);
    for (let s = 0; s < mask.length; s++) {
      if (!mask[s] || seen[s]) continue;
      let a = 0, b = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, sx = 0, sy = 0; q[b++] = s; seen[s] = 1;
      while (a < b) {
        const i = q[a++], x = i % w, y = (i / w) | 0;
        sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = ny * w + nx; if (mask[n] && !seen[n]) { seen[n] = 1; q[b++] = n; }
        }
      }
      out.push({ n: b, x0, x1, y0, y1, x: sx / b, y: sy / b, px: q.slice(0, b) });
    }
    return out;
  }

  // A green candy is the start and a red candy is the finish. Only round, solid, vivid spots count, so coloured pencil walls stay walls.
  function candy(px, w, h, want) {
    const m = new Uint8Array(w * h);
    for (let i = 0; i < m.length; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b);
      if (hi < 60 || (hi - lo) / hi < .42) continue;
      let hue = hi === r ? (g - b) / (hi - lo) : hi === g ? 2 + (b - r) / (hi - lo) : 4 + (r - g) / (hi - lo);
      hue = (hue * 60 + 360) % 360;
      if (want === "green" ? hue > 75 && hue < 170 : hue > 340 || hue < 14) m[i] = 1;
    }
    const all = w * h; let best = null;
    for (const p of pieces(m, w, h)) {
      const bw = p.x1 - p.x0 + 1, bh = p.y1 - p.y0 + 1;
      if (p.n < all * .0002 || p.n > all * .02 || bw / bh < .6 || bw / bh > 1.67 || p.n / (bw * bh) < .6) continue;
      if (!best || p.n > best.n) best = p;
    }
    return best;
  }

  // Distance from every pixel to the nearest marked one (3-4 chamfer, close enough to real distance).
  function distance(mask, w, h) {
    const d = new Float32Array(w * h), D = 1.36;
    for (let i = 0; i < d.length; i++) d[i] = mask[i] ? 0 : 1e6;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; let v = d[i];
      if (x) v = Math.min(v, d[i - 1] + 1);
      if (y) { v = Math.min(v, d[i - w] + 1); if (x) v = Math.min(v, d[i - w - 1] + D); if (x < w - 1) v = Math.min(v, d[i - w + 1] + D); }
      d[i] = v;
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x; let v = d[i];
      if (x < w - 1) v = Math.min(v, d[i + 1] + 1);
      if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + D); if (x) v = Math.min(v, d[i + w - 1] + D); }
      d[i] = v;
    }
    return d;
  }

  const near4 = (i, w, h, f) => { const x = i % w; if (x) f(i - 1); if (x < w - 1) f(i + 1); if (i >= w) f(i - w); if (i < w * (h - 1)) f(i + w); };

  function read(px, w, h, opt) {
    const gap = opt && opt.gap != null ? opt.gap : 4;
    let ink = findInk(px, w, h);
    const g = candy(px, w, h, "green"), r = candy(px, w, h, "red");
    // lift the candies (and their shadows) off the page before looking at the lines
    for (const c of [g, r]) if (c) {
      const R = Math.max(c.x1 - c.x0, c.y1 - c.y0) / 2 + 4;
      for (let y = Math.max(0, Math.floor(c.y - R)); y <= Math.min(h - 1, c.y + R); y++) for (let x = Math.max(0, Math.floor(c.x - R)); x <= Math.min(w - 1, c.x + R); x++)
        if (Math.hypot(x - c.x, y - c.y) <= R) ink[y * w + x] = 0;
    }
    // drop specks of dust
    const speck = Math.max(6, w * h * .00004), box = { x0: w, x1: 0, y0: h, y1: 0 }; let found = 0;
    for (const p of pieces(ink, w, h)) {
      if (p.n < speck) { for (const i of p.px) ink[i] = 0; continue; }
      if (Math.max(p.x1 - p.x0, p.y1 - p.y0) < Math.max(w, h) * .08) continue;
      found++; box.x0 = Math.min(box.x0, p.x0); box.x1 = Math.max(box.x1, p.x1); box.y0 = Math.min(box.y0, p.y0); box.y1 = Math.max(box.y1, p.y1);
    }
    const d = distance(ink, w, h);

    // typical half-width of a path: the middles of the white strips inside the drawing
    const mids = [];
    for (let y = box.y0 + 1; y < box.y1; y++) for (let x = box.x0 + 1; x < box.x1; x++) {
      const i = y * w + x, v = d[i];
      if (v > 2 && v >= d[i - 1] && v >= d[i + 1] && v >= d[i - w] && v >= d[i + w]) mids.push(v);
    }
    mids.sort((a, b) => a - b);
    const half = mids.length ? mids[mids.length >> 1] : 8;

    // Outside the drawing: where a ball too fat for the paths can roll in from the edge of the photo. Stops the cat walking around the maze.
    const R = half * 1.45, pad = Math.ceil(R) + 2, W = w + pad * 2, H = h + pad * 2, big = new Uint8Array(W * H);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) big[(y + pad) * W + x + pad] = ink[y * w + x];
    const bd = distance(big, W, H), out = new Uint8Array(W * H), q = new Int32Array(W * H); let a = 0, b = 0;
    out[0] = 1; q[b++] = 0;
    while (a < b) near4(q[a++], W, H, n => { if (!out[n] && bd[n] > R) { out[n] = 1; q[b++] = n; } });
    const od = distance(out, W, H);

    const open = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i] > gap / 2 && od[(y + pad) * W + x + pad] > R) open[i] = 1; }
    const spot = c => c ? { x: Math.round(c.x), y: Math.round(c.y) } : null;
    return { w, h, ink, open, d, width: half * 2, found, start: spot(g), goal: spot(r) };
  }

  // The nearest place the cat can stand, or -1 when the tap is far from any path.
  function snap(m, x, y, reach) {
    let best = -1, bd = reach || m.width * 1.5 + 6;
    const R = Math.ceil(bd);
    for (let yy = Math.max(0, Math.floor(y - R)); yy <= Math.min(m.h - 1, y + R); yy++) for (let xx = Math.max(0, Math.floor(x - R)); xx <= Math.min(m.w - 1, x + R); xx++) {
      const i = yy * m.w + xx, e = Math.hypot(xx - x, yy - y); if (m.open[i] && e < bd) { bd = e; best = i; }
    }
    return best;
  }

  // Steps from one place to everywhere the cat can walk; -1 where it cannot.
  function flood(m, from) {
    const dist = new Int32Array(m.w * m.h).fill(-1), q = new Int32Array(m.w * m.h); let a = 0, b = 0;
    dist[from] = 0; q[b++] = from;
    while (a < b) { const i = q[a++]; near4(i, m.w, m.h, n => { if (m.open[n] && dist[n] < 0) { dist[n] = dist[i] + 1; q[b++] = n; } }); }
    return dist;
  }

  // Follow a finger: the walk from `from` toward (x, y), at most `max` steps. Never through a wall.
  function toward(m, from, x, y, max) {
    const prev = new Map([[from, -1]]), q = [from], dep = [0];
    const e = i => Math.hypot(i % m.w - x, ((i / m.w) | 0) - y);
    let best = from, be = e(from);
    for (let a = 0; a < q.length; a++) {
      if (dep[a] >= max) continue;
      near4(q[a], m.w, m.h, n => { if (m.open[n] && !prev.has(n)) { prev.set(n, q[a]); q.push(n); dep.push(dep[a] + 1); const v = e(n); if (v < be - .01) { be = v; best = n; } } });
    }
    const way = []; for (let i = best; i !== from; i = prev.get(i)) way.push(i);
    return way.reverse();
  }

  const api = { read, snap, flood, toward };
  if (typeof module !== "undefined") module.exports = api; else root.FMZReader = api;
})(this);
