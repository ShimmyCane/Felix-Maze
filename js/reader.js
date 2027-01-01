/* Reads a photo of a drawn maze. It never adds, moves or repairs a line: it only says where the pencil is.
   read(rgba, w, h, {gap}) -> { w, h, ink, open, width, found, candies }
     ink   1 where a pencil line is     open  1 where the cat can stand
     gap   how big a hole in a wall still counts as closed (pixels)
   Works the same in the browser and in Node (tests/reader_test.js). */
(function (root) {
  "use strict";

  // Slide a window along rows, then columns, keeping the biggest (or smallest) value.
  function spread(src, w, h, r, big) {
    const pick = big ? Math.max : Math.min, a = new Float32Array(w * h), b = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = src[y * w + x]; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) v = pick(v, src[y * w + k]); a[y * w + x] = v; }
    for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h - 1, y + r); for (let x = 0; x < w; x++) { let v = a[y * w + x]; for (let k = y0; k <= y1; k++) v = pick(v, a[k * w + x]); b[y * w + x] = v; } }
    return b;
  }

  // A pencil line is thin and darker than the paper on BOTH sides. The edge of a shadow is darker than one side only, so it is not a line.
  function findInk(px, w, h) {
    const raw = new Float32Array(w * h), g = new Float32Array(w * h);
    for (let i = 0; i < raw.length; i++) raw[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // smooth away camera grain
      const l = x ? -1 : 0, r = x < w - 1 ? 1 : 0, u = y ? -w : 0, d = y < h - 1 ? w : 0, i = y * w + x;
      g[i] = (raw[i] * 4 + (raw[i + l] + raw[i + r] + raw[i + u] + raw[i + d]) * 2 + raw[i + u + l] + raw[i + u + r] + raw[i + d + l] + raw[i + d + r]) / 16;
    }
    const R = Math.max(5, Math.round(Math.max(w, h) / 90)), paper = spread(spread(g, w, h, R, true), w, h, R, false);
    // A faint line counts only where it joins a sure one.
    const ink = new Uint8Array(w * h), faint = new Uint8Array(w * h), q = [];
    for (let i = 0; i < ink.length; i++) { if (g[i] < paper[i] * .89 - 2) { ink[i] = 1; q.push(i); } else if (g[i] < paper[i] * .94 - 2) faint[i] = 1; }
    while (q.length) { const i = q.pop(), x = i % w; for (let dy = -w; dy <= w; dy += w) for (let dx = -1; dx <= 1; dx++) { const n = i + dy + dx; if (x + dx >= 0 && x + dx < w && n >= 0 && n < ink.length && faint[n] && !ink[n]) { ink[n] = 1; q.push(n); } } }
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

  // Candy pieces: green = start, red = finish, yellow = treat, purple = ghost.
  // Only round, solid, vivid spots count, so coloured pencil walls stay walls.
  const SWEETS = { cat: (h, v, s) => h > 75 && h < 170, star: (h, v, s) => h > 340 || h < 14, treat: (h, v, s) => h > 40 && h < 68 && s > .55, ghost: (h, v, s) => h > 255 && h < 335 };
  function candies(px, w, h) {
    const names = Object.keys(SWEETS), masks = names.map(() => new Uint8Array(w * h)), all = w * h, out = [];
    for (let i = 0; i < all; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b), s = hi ? (hi - lo) / hi : 0;
      if (hi < 50 || s < .42) continue;
      const hue = ((hi === r ? (g - b) / (hi - lo) : hi === g ? 2 + (b - r) / (hi - lo) : 4 + (r - g) / (hi - lo)) * 60 + 360) % 360;
      names.forEach((n, k) => { if (SWEETS[n](hue, hi, s)) masks[k][i] = 1; });
    }
    names.forEach((type, k) => {
      const ok = pieces(masks[k], w, h).filter(p => { const bw = p.x1 - p.x0 + 1, bh = p.y1 - p.y0 + 1; return p.n > all * .0002 && p.n < all * .02 && bw / bh > .6 && bw / bh < 1.67 && p.n / (bw * bh) > .6; });
      ok.sort((a, b) => b.n - a.n).slice(0, type === "cat" || type === "star" ? 1 : 8).forEach(p => out.push(Object.assign({ type }, p)));
    });
    return out;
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
    const sweets = candies(px, w, h);
    // lift the candies (and their shadows) off the page before looking at the lines
    for (const c of sweets) {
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
    return { w, h, ink, open, d, width: half * 2, found, candies: sweets.map(c => ({ type: c.type, x: Math.round(c.x), y: Math.round(c.y) })) };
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

  // Follow a finger: the walk from `from` toward (x, y), looking at most `far` steps ahead. Never through a wall.
  let mark = null, prev = null, dep = null, line = null, turn = 0;
  function toward(m, from, x, y, far) {
    if (!mark || mark.length !== m.open.length) { mark = new Int32Array(m.open.length); prev = new Int32Array(m.open.length); dep = new Int32Array(m.open.length); line = new Int32Array(m.open.length); turn = 0; }
    const w = m.w, e = i => Math.hypot(i % w - x, ((i / w) | 0) - y); let a = 0, b = 0, best = from, be = e(from);
    mark[from] = ++turn; prev[from] = -1; dep[from] = 0; line[b++] = from;
    while (a < b && be > 1) {
      const i = line[a++]; if (dep[i] >= far) break;
      const px = i % w, step = n => { if (m.open[n] && mark[n] !== turn) { mark[n] = turn; prev[n] = i; dep[n] = dep[i] + 1; line[b++] = n; const v = e(n); if (v < be - .01) { be = v; best = n; } } };
      const across = () => { if (px) step(i - 1); if (px < w - 1) step(i + 1); }, along = () => { if (i >= w) step(i - w); if (i < w * (m.h - 1)) step(i + w); };
      if ((px + ((i / w) | 0)) & 1) { across(); along(); } else { along(); across(); } // taking turns makes slanted walks slanted
    }
    const way = []; for (let i = best; i !== from; i = prev[i]) way.push(i);
    return way.reverse();
  }

  // Where a walk turned around: it was getting farther from the finish, then came back. toGoal = flood from the finish.
  function fooled(m, trail, toGoal) {
    const need = m.width * 1.1, out = []; let low = Infinity, top = -Infinity, at = -1;
    for (const i of trail) {
      const v = toGoal[i]; if (v < 0) continue;
      if (at < 0) { if (v < low) low = v; if (v > low + need) { top = v; at = i; } }
      else if (v > top) { top = v; at = i; }
      else if (v < top - need) { out.push(at); at = -1; low = v; }
    }
    if (at >= 0) out.push(at);
    return out;
  }

  const api = { read, snap, flood, toward, fooled };
  if (typeof module !== "undefined") module.exports = api; else root.FMZReader = api;
})(this);
