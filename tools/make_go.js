/* node tools/make_go.js : makes the six mazes to go and the lesson boards, and writes js/go-mazes.js and js/lesson-boards.js.
   Run by a grown-up, not by the page. Each kind is searched for the trickiest of many; the same seed always gives the same mazes. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/art.js"), "utf8"), box); const ART = box.window.FMZArt;
const INK = "#2b2436", F = n => +n.toFixed(1);
let seed = 1; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)], shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wall = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w || 3.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
const icon = (t, x, y, s) => `<g transform="translate(${F(x - s / 2)} ${F(y - s / 2)}) scale(${s / 100})">${ART.raw(t)}</g>`;
const line = pts => "M" + pts.map(p => F(p[0]) + " " + F(p[1])).join("L");

// ---- graphs: links[i] = set of neighbours
function bfs(links, from) { const d = new Map([[from, 0]]), prev = new Map(), q = [from]; for (const i of q) for (const n of links[i]) if (!d.has(n)) { d.set(n, d.get(i) + 1); prev.set(n, i); q.push(n); } return { d, prev, last: q[q.length - 1] }; }
function route(links, a, b) { const { d, prev } = bfs(links, a); if (!d.has(b)) return null; const p = [b]; while (p[0] !== a) p.unshift(prev.get(p[0])); return p; }
function grow(near, start, mix) { const links = near.map(() => new Set()), seen = new Set([start]), live = [start]; while (live.length) { const k = rnd() < mix ? live.length - 1 : Math.floor(rnd() * live.length), i = live[k], o = near[i].filter(n => !seen.has(n)); if (!o.length) { live.splice(k, 1); continue; } const n = pick(o); links[i].add(n); links[n].add(i); seen.add(n); live.push(n); } return links; }
// how tricky: a long way, with wrong roads that go on for a while
function tricky(links, way) { const on = new Set(way); let s = way.length * .6; for (const i of way) for (const n of links[i]) if (!on.has(n)) { let deep = 0; const q = [[n, i, 1]]; for (const [c, from, k] of q) { deep = Math.max(deep, k); if (q.length < 400) for (const m of links[c]) if (m !== from && !on.has(m)) q.push([m, c, k + 1]); } s += Math.min(deep, 24); } return s; }
function best(n, make) { let b = null; for (let k = 0; k < n; k++) { const c = make(); if (c && (!b || c.score > b.score)) b = c; } return b; }

function grid(W, H, inside) { const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && (!inside || inside(x, y)), near = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) near.push(ok(x, y) ? [[0, -1], [1, 0], [0, 1], [-1, 0]].filter(([a, b]) => ok(x + a, y + b)).map(([a, b]) => (y + b) * W + x + a) : []); return { W, H, ok, near }; }
function gridWalls(g, links, c, ox, oy) { let d = ""; for (let y = 0; y <= g.H; y++) for (let x = 0; x <= g.W; x++) { const i = y * g.W + x, here = g.ok(x, y), X = ox + x * c, Y = oy + y * c; if ((here || g.ok(x, y - 1)) && !(here && g.ok(x, y - 1) && links[i].has(i - g.W))) d += `M${F(X)} ${F(Y)}h${F(c)}`; if ((here || g.ok(x - 1, y)) && !(here && g.ok(x - 1, y) && links[i].has(i - 1))) d += `M${F(X)} ${F(Y)}v${F(c)}`; } return d; }
const mid = (g, c, ox, oy) => i => [ox + (i % g.W + .5) * c, oy + (Math.floor(i / g.W) + .5) * c];
// one hand on the wall, until it repeats. Does it ever meet the star?
function hand(g, links, from, to, side) { let i = from, dir = 0; const D = [-g.W, 1, g.W, -1], seen = new Set(), walk = [i]; for (;;) { if (i === to) return { ok: true, walk }; const k = i + ":" + dir; if (seen.has(k)) return { ok: false, walk }; seen.add(k); for (const t of side > 0 ? [1, 0, 3, 2] : [3, 0, 1, 2]) { const q = (dir + t) % 4, n = i + D[q]; if (links[i].has(n)) { dir = q; i = n; walk.push(i); break; } } } }
function unDead(g, links, share) { for (const i of shuffle([...links.keys()])) if (links[i].size === 1 && rnd() < share) { const o = g.near[i].filter(n => !links[i].has(n)); if (o.length) { const dead = o.filter(n => links[n].size === 1), n = pick(dead.length ? dead : o); links[i].add(n); links[n].add(i); } } }

// ---- 1. whirlpool: rings, twisted
function whirlpool() {
  const R = 10, w = 29.5, r0 = 31, cx = 550, cy = 468, twist = .75, count = [1]; for (let r = 1, n = 6; r <= R; r++) { if (2 * Math.PI * (r0 + (r - .5) * w) / n > w * 1.75) n *= 2; count.push(n); }
  const base = []; let N = 0; for (const n of count) { base.push(N); N += n; } const id = (r, i) => base[r] + (i + count[r]) % count[r], near = Array.from({ length: N }, () => new Set()), add = (a, b) => { near[a].add(b); near[b].add(a); };
  for (let r = 1; r <= R; r++) for (let i = 0; i < count[r]; i++) { add(id(r, i), id(r, i + 1)); add(id(r, i), r === 1 ? 0 : id(r - 1, Math.floor(i * count[r - 1] / count[r]))); }
  const nb = near.map(s => [...s]), P = (rad, t) => { const a = t + twist * rad / 326 - 1.2; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; };
  const b = best(1500, () => { const links = grow(nb, 0, .9), t = bfs(links, 0); let s = -1; for (let i = 0; i < count[R]; i++) { const q = id(R, i); if (s < 0 || t.d.get(q) > t.d.get(s)) s = q; } const way = route(links, s, 0); return { links, s, way, score: tricky(links, way) + way.length * 1.4 + (links[0].size > 2 ? 15 : 0) }; });
  let d = ""; const arc = (rad, a, z) => line(Array.from({ length: 9 }, (_, k) => P(rad, a + (z - a) * k / 8)));
  for (let r = 1; r <= R; r++) for (let i = 0; i < count[r]; i++) { const st = 2 * Math.PI / count[r], a = i * st, inn = r0 + (r - 1) * w, me = id(r, i); if (!b.links[me].has(id(r, i + 1))) d += line([0, .25, .5, .75, 1].map(k => P(inn + w * k, a + st))); if (!b.links[me].has(r === 1 ? 0 : id(r - 1, Math.floor(i * count[r - 1] / count[r])))) d += arc(inn, a, a + st); if (r === R) d += arc(inn + w, a, a + st); }
  const spot = i => { if (!i) return null; let r = R; while (base[r] > i) r--; return [r0 + (r - .5) * w, (i - base[r] + .5) * 2 * Math.PI / count[r]]; }, at = i => { const q = spot(i); return q ? P(...q) : [cx, cy]; };
  const bend = b.way.flatMap((i, k) => { const q = spot(i), p = k && spot(b.way[k - 1]); if (!k || !q) return [at(i)]; let t = q[1] - p[1]; if (t > Math.PI) t -= 2 * Math.PI; if (t < -Math.PI) t += 2 * Math.PI; return [.25, .5, .75, 1].map(z => P(p[0] + (q[0] - p[0]) * z, p[1] + t * z)); });
  return { id: "whirlpool", name: "The Whirlpool", rule: "Get the cat to the middle of the storm.", trick: "pool", about: "Every ring looks the same when you are spinning. Going toward the star is often the wrong way.", way: bend, art: wall(d) + icon("cat", ...at(b.s), 27) + icon("star", cx, cy, 40), steps: b.way.length, facts: { forks: b.way.filter(i => b.links[i].size > 2).length }, data: { kind: "cells", links: b.links.map(s => [...s]), S: b.s, G: 0, pos: b.links.map((_, i) => at(i).map(F)) } };
}
// ---- 2. bridges
function bridges() {
  const W = 31, H = 20, c = 31, ox = 550 - W * c / 2, oy = 152, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], N = W * H;
  const b = best(900, () => {
    const dirs = Array.from({ length: N }, () => new Set()), over = new Map(), links = Array.from({ length: N }, () => new Set()), via = new Map(), s0 = Math.floor(rnd() * N), seen = new Set([s0]), live = [s0];
    while (live.length) { const k = rnd() < .85 ? live.length - 1 : Math.floor(rnd() * live.length), i = live[k], x = i % W, y = (i / W) | 0, opt = [];
      if (!over.has(i)) D.forEach(([a, e], q) => { const nx = x + a, ny = y + e; if (nx < 0 || ny < 0 || nx >= W || ny >= H) return; const n = ny * W + nx; if (!seen.has(n)) opt.push([q, n]); else { const bx = nx + a, by = ny + e, z = by * W + bx, v = dirs[n]; if (bx >= 0 && by >= 0 && bx < W && by < H && !seen.has(z) && !over.has(n) && v.size === 2 && v.has((q + 1) % 4) && v.has((q + 3) % 4)) { opt.push([q, z, n]); opt.push([q, z, n]); } } });
      if (!opt.length) { live.splice(k, 1); continue; } const [q, n, u] = pick(opt); dirs[i].add(q); dirs[n].add((q + 2) % 4); links[i].add(n); links[n].add(i); seen.add(n); live.push(n); if (u != null) { over.set(u, q % 2); via.set(Math.min(i, n) + "-" + Math.max(i, n), u); } }
    const way = route(links, 0, N - 1); return { dirs, over, links, via, way, score: tricky(links, way) + over.size * .8 }; });
  const m = mid({ W }, c, ox, oy), t = c * .17; let d = "";
  for (let i = 0; i < N; i++) { const X = ox + i % W * c, Y = oy + ((i / W) | 0) * c, a = X + t, z = X + c - t, e = Y + t, g = Y + c - t, v = b.dirs[i], o = b.over.get(i);
    const side = [[`M${F(a)} ${F(Y)}V${F(e)}M${F(z)} ${F(Y)}V${F(e)}`, `M${F(a)} ${F(e)}H${F(z)}`], [`M${F(X + c)} ${F(e)}H${F(z)}M${F(X + c)} ${F(g)}H${F(z)}`, `M${F(z)} ${F(e)}V${F(g)}`], [`M${F(a)} ${F(Y + c)}V${F(g)}M${F(z)} ${F(Y + c)}V${F(g)}`, `M${F(a)} ${F(g)}H${F(z)}`], [`M${F(X)} ${F(e)}H${F(a)}M${F(X)} ${F(g)}H${F(a)}`, `M${F(a)} ${F(e)}V${F(g)}`]];
    side.forEach((s, q) => { d += v.has(q) || o != null ? s[0] : s[1]; }); if (o != null) d += o === 1 ? side[1][1] + side[3][1] : side[0][1] + side[2][1]; }
  let under = 0; const pts = []; b.way.forEach((i, k) => { if (k) { const a = b.way[k - 1], u = b.via.get(Math.min(a, i) + "-" + Math.max(a, i)); if (u != null) { under++; pts.push(m(u)); } } pts.push(m(i)); });
  return { id: "bridges", name: "Spaghetti Bridges", rule: "Roads go over and under. A road under a bridge comes out the other side.", trick: "bridge", about: "This is a weave maze. You can't turn on a bridge, even if it looks like you can.", way: pts, art: wall(d, 3.2) + icon("cat", ...m(0), 25) + icon("star", ...m(N - 1), 25), steps: b.way.length, facts: { bridges: b.over.size, under }, data: { kind: "weave", links: b.links.map(s => [...s]), S: 0, G: N - 1, over: [...b.over.keys()], pos: b.links.map((_, i) => m(i).map(F)) } };
}
// ---- 3. inside the cat: loops, and no hand on the wall reaches the star
function inCat() {
  const c = 28, W = 24, H = 23, ox = 550 - W * c / 2, oy = 150, tri = (x, y, a, b, e) => { const s = (p, q) => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]), k = [s(a, b), s(b, e), s(e, a)]; return k.every(v => v >= 0) || k.every(v => v <= 0); };
  const g = grid(W, H, (x, y) => { const u = x + .5, v = y + .5, head = ((u - 12) / 12) ** 2 + ((v - 14) / 8.9) ** 2 < 1, ear = tri(u, v, [.6, 0], [1, 12], [10, 6.5]) || tri(u, v, [23.4, 0], [23, 12], [14, 6.5]), eye = Math.min(((u - 7.5) / 1.7) ** 2, ((u - 16.5) / 1.7) ** 2) + ((v - 12) / 2.1) ** 2 < 1; return (head || ear) && !eye; });
  const cells = g.near.map((n, i) => n.length ? i : -1).filter(i => i >= 0), s = cells[0], star = 15 * W + 12;
  const b = best(6000, () => { const links = grow(g.near, star, .8); unDead(g, links, .42); const way = route(links, s, star); if (!way || hand(g, links, s, star, 1).ok || hand(g, links, s, star, -1).ok) return null; const dead = cells.filter(i => links[i].size === 1).length; return { links, way, dead, score: way.length + dead * .35 }; });
  const m = mid(g, c, ox, oy), eye = x => `<ellipse cx="${x}" cy="${oy + 12 * c}" rx="15" ry="27" fill="${INK}"/><circle cx="${x + 5}" cy="${oy + 11.5 * c}" r="5" fill="#fff"/>`;
  return { id: "cat", name: "Inside the Giant Cat", rule: "A tiny cat is in the ear. The star is in the nose.", trick: "loop", about: "Keeping one hand on the wall will not work here. The star is on an island. You need your eyes.", way: b.way.map(m), art: wall(gridWalls(g, b.links, c, ox, oy), 3.6) + eye(ox + 7.5 * c) + eye(ox + 16.5 * c) + icon("cat", ...m(s), 24) + icon("star", ...m(star), 25), steps: b.way.length, facts: { handOnWall: "fails both ways" }, data: { kind: "walls", links: b.links.map(s => [...s]), S: s, G: star, pos: b.links.map((_, i) => m(i).map(F)) } };
}
// ---- 4. three keys: the second door is back where you began
const SHAPE = [(x, y, r) => `M${F(x)} ${F(y - r)}L${F(x + r)} ${F(y + r * .8)}H${F(x - r)}Z`, (x, y, r) => `M${F(x - r * .85)} ${F(y - r * .85)}h${F(r * 1.7)}v${F(r * 1.7)}h${F(-r * 1.7)}Z`, (x, y, r) => `M${F(x - r)} ${F(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`];
function keys() {
  const W = 27, H = 17, c = 36, ox = 550 - W * c / 2, oy = 154, g = grid(W, H), S = 0, G = W * H - 1;
  const side = (links, a, b) => { const seen = new Set([b]), q = [b]; for (const i of q) for (const n of links[i]) if (!seen.has(n) && !(i === b && n === a)) { seen.add(n); q.push(n); } return seen; };
  const deepest = (links, from, set, not) => { const { d } = bfs(links, from); let z = -1; for (const i of set) if (links[i].size === 1 && i !== S && i !== G && !not.has(i) && (z < 0 || d.get(i) > d.get(z))) z = i; return z; };
  const b = best(1500, () => {
    const links = grow(g.near, Math.floor(rnd() * W * H), .8), way = route(links, S, G), L = way.length; if (L < 60) return null; const i1 = Math.floor(L * (.22 + rnd() * .2)), i3 = Math.floor(L * (.6 + rnd() * .25)), d1 = [way[i1], way[i1 + 1]], d3 = [way[i3], way[i3 + 1]];
    const past1 = side(links, ...d1), past3 = side(links, ...d3), A = new Set(g.near.keys()); for (const i of past1) A.delete(i); const B = new Set([...past1].filter(i => !past3.has(i)));
    let d2 = null, pen = null, pd = 0; for (const i of A) for (const n of links[i]) if (bfs(links, S).d.get(n) > bfs(links, S).d.get(i) && !way.includes(n)) { const t = side(links, i, n); if (t.size >= 18 && t.size < A.size * .5) { const e = bfs(links, n).d; let deep = 0; for (const j of t) deep = Math.max(deep, e.get(j)); if (deep > pd) { pd = deep; d2 = [i, n]; pen = t; } } if (A.size > 260) break; }
    if (!d2) return null; const k1 = deepest(links, S, [...A].filter(i => !pen.has(i)), new Set()), k2 = deepest(links, d1[1], B, new Set()), k3 = deepest(links, d2[1], pen, new Set()); if (k1 < 0 || k2 < 0 || k3 < 0) return null;
    const trip = [S, k1, k2, k3, G], legs = [0, 1, 2, 3].map(k => route(links, trip[k], trip[k + 1])), walk = legs.flatMap((l, k) => k ? l.slice(1) : l); return { links, doors: [d1, d2, d3], keys: [k1, k2, k3], legs, walk, score: walk.length + Math.min(...legs.map(l => l.length)) * 2 }; });
  const m = mid(g, c, ox, oy); let art = wall(gridWalls(g, b.links, c, ox, oy), 3.6);
  b.doors.forEach(([a, e], k) => { const [x, y] = m(a), [u, v] = m(e), X = (x + u) / 2, Y = (y + v) / 2; art += wall(y === v ? `M${F(X)} ${F(Y - c / 2)}v${c}` : `M${F(X - c / 2)} ${F(Y)}h${c}`, 8) + `<rect x="${F(X - 13)}" y="${F(Y - 13)}" width="26" height="26" rx="6" fill="#fff" stroke="${INK}" stroke-width="3.4"/><path d="${SHAPE[k](X, Y, 7)}" fill="${INK}"/>`; });
  b.keys.forEach((i, k) => { const [x, y] = m(i); art += `<path d="M${F(x)} ${F(y)}h13v6M${F(x + 8)} ${F(y)}v5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="${SHAPE[k](x - 4, y, 7.5)}" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; });
  return { id: "keys", name: "Three Keys", rule: "A door opens only if you have the key with the same shape. Find them all.", trick: "fib", about: "You will have to go back. Remember the doors you could not open.", way: b.walk.map(m), art: art + icon("cat", ...m(S), 28) + icon("star", ...m(G), 28), steps: b.walk.length, facts: { legs: b.legs.map(l => l.length) }, data: { W, links: b.links.map(s => [...s]), doors: b.doors, keys: b.keys, S, G, kind: "keys", pos: b.links.map((_, i) => m(i).map(F)) } };
}
// ---- 5. frog hops: numbers
function hops() {
  const N = 8, G = N * N - 1, go = (v, i) => { const x = i % N, y = (i / N) | 0, k = v[i], o = []; if (i === G) return o; if (y - k >= 0) o.push(i - k * N); if (x + k < N) o.push(i + k); if (y + k < N) o.push(i + k * N); if (x - k >= 0) o.push(i - k); return o; };
  const judge = v => { const d = new Array(N * N).fill(-1), ways = new Array(N * N).fill(0), q = [0]; d[0] = 0; ways[0] = 1; for (const i of q) for (const n of go(v, i)) { if (d[n] < 0) { d[n] = d[i] + 1; q.push(n); } if (d[n] === d[i] + 1) ways[n] += ways[i]; } if (d[G] < 0) return -50 + q.length * .1; let stuck = 0; for (const i of q) if (i !== G && !go(v, i).length) stuck++; return d[G] + q.length * .06 - (ways[G] > 1 ? 4 : 0) - stuck * 2; };
  let b = null; for (let t = 0; t < 14; t++) { let v = Array.from({ length: N * N }, () => 1 + Math.floor(rnd() * 5)), s = judge(v); for (let k = 0; k < 9000; k++) { const w = v.slice(); w[Math.floor(rnd() * G)] = 1 + Math.floor(rnd() * 5); const z = judge(w); if (z >= s || rnd() < .004) { v = w; s = z; } if (!b || s > b.s) b = { v: v.slice(), s }; } }
  const links = b.v.map((_, i) => new Set(go(b.v, i))), way = route(links, 0, G), c = 76, ox = 550 - 4 * c, oy = 156, m = mid({ W: N }, c, ox, oy); let art = "";
  b.v.forEach((n, i) => { const [x, y] = m(i); art += `<rect x="${F(x - 34)}" y="${F(y - 34)}" width="68" height="68" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.4"/>` + (i === G ? icon("star", x, y, 48) : `<text x="${F(x)}" y="${F(y + 13)}" text-anchor="middle" font-size="38" font-family="Patrick Hand, sans-serif" fill="${INK}">${n}</text>`); if (!i) art += icon("cat", x - 62, y, 46); });
  return { id: "hops", name: "Number Hops", rule: "Start at the cat. Hop exactly that many squares: up, down, left or right. Land on the star.", trick: "back", about: "Sam Loyd printed a number maze in 1898. He wanted to stop people solving it backwards. Robert Abbott made more like it.", way: way.map(m), art, steps: way.length - 1, facts: {}, data: { N, v: b.v, kind: "hops", S: 0, G, pos: b.v.map((_, i) => m(i).map(F)) } };
}
// ---- 6. one-way town
function town() {
  const W = 8, H = 5, N = W * H, G = N - 1, E = []; for (let i = 0; i < N; i++) { if (i % W < W - 1) E.push([i, i + 1]); if (i + W < N) E.push([i, i + W]); }
  const outs = v => { const o = Array.from({ length: N }, () => []); E.forEach(([a, b], k) => { if (v[k] === 1) o[a].push(b); else if (v[k] === 2) o[b].push(a); }); return o; };
  const judge = v => { const o = outs(v), { d, prev } = bfs(o, 0); if (!d.has(G)) return -50 + d.size * .1; const back = Array.from({ length: N }, () => []); o.forEach((l, i) => l.forEach(n => back[n].push(i))); const home = bfs(back, G).d; let trap = 0, pickable = 0; for (const i of d.keys()) if (!home.has(i)) trap++; for (let i = prev.get(G); i != null; i = prev.get(i)) if (o[i].length > 1) pickable++; return d.get(G) + pickable * 1.3 + d.size * .15 - trap * 3; };
  let b = null; for (let t = 0; t < 12; t++) { let v = E.map(() => 1 + Math.floor(rnd() * 2)), s = judge(v); for (let k = 0; k < 7000; k++) { const w = v.slice(); w[Math.floor(rnd() * E.length)] = rnd() < .12 ? 0 : 1 + Math.floor(rnd() * 2); const z = judge(w); if (z >= s || rnd() < .004) { v = w; s = z; } if (!b || s > b.s) b = { v: v.slice(), s }; } }
  const o = outs(b.v), way = route(o, 0, G), c = 126, ox = 550 - W * c / 2, oy = 146, m = mid({ W }, c, ox, oy); let d = "", arrows = "", homes = "";
  E.forEach(([a, e], k) => { if (!b.v[k]) return; d += line([m(a), m(e)]); const [p, q] = b.v[k] === 1 ? [m(a), m(e)] : [m(e), m(a)], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, r = Math.round(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI); arrows += `<path d="M-15 0H13M4 -9L14 0L4 9" transform="translate(${F(x)} ${F(y)}) rotate(${r})" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; });
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const X = ox + (x + 1) * c, Y = oy + (y + 1) * c, k = (x * 3 + y * 5) % 4; homes += wall(k === 0 ? `M${X - 16} ${Y + 18}v-24l16 -15l16 15v24zM${X - 5} ${Y + 18}v-14h10v14` : k === 1 ? `M${X} ${Y + 20}v-14M${X - 15} ${Y + 6}a15 15 0 1 1 30 0z` : k === 2 ? `M${X - 11} ${Y + 20}v-40h22v40zM${X - 3} ${Y - 11}h6M${X - 3} ${Y}h6M${X - 3} ${Y + 10}h6` : `M${X - 20} ${Y + 12}q20 -22 40 0q-20 14 -40 0`, 2.6); }
  const ring = `<circle cx="%x" cy="%y" r="27" fill="#fff" stroke="${INK}" stroke-width="3.4"/>`, dot = i => ring.replace("%x", F(m(i)[0])).replace("%y", F(m(i)[1]));
  return { id: "town", name: "One-Way Town", rule: "Follow the arrows. Never go against one.", trick: "gate", about: "You can't get stuck here. You can only go round and round. Robert Abbott made a famous one-way street maze in 1962.", way: way.map(m), art: homes + wall(d, 40) + `<path d="${d}" fill="none" stroke="#fff" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>` + arrows + dot(0) + dot(G) + icon("cat", ...m(0), 40) + icon("star", ...m(G), 40), steps: way.length - 1, facts: { choices: way.slice(0, -1).filter(i => o[i].length > 1).length }, data: { N, G, out: o, kind: "town", S: 0, pos: o.map((_, i) => m(i).map(F)) } };
}

// ---- lesson boards, as text: # is wall
const text = (g, links, s, t) => { const rows = Array.from({ length: g.H * 2 + 1 }, () => Array(g.W * 2 + 1).fill("#")); links.forEach((l, i) => { const x = i % g.W * 2 + 1, y = ((i / g.W) | 0) * 2 + 1; rows[y][x] = i === s ? "S" : i === t ? "G" : "."; for (const n of l) rows[y + Math.sign(((n / g.W) | 0) - ((i / g.W) | 0))][x + (((n / g.W) | 0) === ((i / g.W) | 0) ? Math.sign(n - i) : 0)] = "."; }); return rows.map(r => r.join("")); };
function boards() {
  const g = grid(9, 5), N = 45, plain = best(300, () => { const l = grow(g.near, 22, .75), w = route(l, 0, N - 1), forks = l.filter(s => s.size > 2).length; return { l, score: w.length + tricky(l, w) * .1 - Math.abs(forks - 5) * 4 }; });
  const isle = best(4000, () => { const l = grow(g.near, 22, .7); unDead(g, l, .4); const a = hand(g, l, 0, 22, 1), b = hand(g, l, 0, 22, -1), w = route(l, 0, 22); return a.ok || b.ok ? null : { l, score: a.walk.length * .3 + w.length - l.reduce((n, s) => n + s.size, 0) * .3 }; });
  const loops = best(600, () => { const l = grow(g.near, 22, .6); for (let k = 0; k < 4; k++) unDead(g, l, 1); if (l.some(s => s.size < 2)) return null; return { l, score: route(l, 0, N - 1).length - l.reduce((n, s) => n + s.size, 0) * .2 }; });
  const spiral = []; { const seen = new Set(); let x = 0, y = 0, d = 0; const D = [[1, 0], [0, 1], [-1, 0], [0, -1]]; for (;;) { spiral.push(y * 9 + x); seen.add(y * 9 + x); const ok = () => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < 9 && b < 5 && !seen.has(b * 9 + a); }; if (!ok()) { d = (d + 1) % 4; if (!ok()) break; } x += D[d][0]; y += D[d][1]; } }
  const one = g.near.map(() => new Set()); spiral.forEach((i, k) => { if (k) { one[i].add(spiral[k - 1]); one[spiral[k - 1]].add(i); } });
  return { plain: text(g, plain.l, 0, N - 1), isle: text(g, isle.l, 0, 22), loops: text(g, loops.l, 0, N - 1), one: text(g, one, 0, spiral[N - 1]) };
}

// ---- the list. A serial is theme, kind, 3 (made for V2) and a counter in hex that goes on from a fresh block, 401. Never reuse a counter; see catalog.md.
const KINDS = ["", "Walls and islands", "Odd rooms", "Over and under", "Keys and doors", "Hops", "One way only", "Patterns", "Jumps", "Count and collect"];
const P = require("./make_thirty.js")({ ART, INK, F, rnd, pick, shuffle, wall, icon, line, bfs, route, grow, tricky, best, grid, gridWalls, mid, hand, unDead, SHAPE });
const LIST = [ // id, maker, theme, kind, trick card, seed
  ["whirlpool", whirlpool, 4, 2], ["cat", inCat, 8, 1], ["keys", keys, 8, 4], ["bridges", bridges, 5, 3], ["hops", hops, 6, 5], ["town", town, 5, 6],
  ["dogfish", 0, 8, 1, "loop"], ["rocket", 0, 8, 1, "loop"], ["trex", 0, 4, 1, "shape"], ["butterfly", 0, 3, 1, "shape"],
  ["honey", 0, 4, 2, "fib"], ["pyramid", 0, 2, 2, "back"], ["mud", 0, 4, 2, "pool"], ["rings", 0, 4, 2, "back"], ["sunflower", 0, 4, 2, "pool"],
  ["knot", 0, 3, 3, "bridge"], ["noodle", 0, 1, 3, "bridge"], ["castle", 0, 2, 4, "gate"], ["brittle", 0, 1, 4, "gate"], ["switches", 0, 5, 4, "gate"],
  ["knight", 0, 6, 5, "way"], ["arrows", 0, 6, 5, "way"], ["gold", 0, 6, 5, "back"], ["waltz", 0, 7, 5, "mine"],
  ["ice", 0, 4, 6, "loop"], ["noleft", 0, 5, 6, "loop"], ["train", 0, 5, 6, "fib"],
  ["word", 0, 8, 7, "mine"], ["goat", 0, 4, 7, "fib"], ["feet", 0, 3, 7, "mine"], ["twins", 0, 3, 7, "mine"],
  ["worm", 0, 5, 8, "gate"], ["tower", 0, 3, 8, "gate"], ["hotel", 0, 5, 8, "gate"], ["once", 0, 6, 9, "way"], ["coins", 0, 6, 9, "way"]
];
const OLD_FROM = { whirlpool: "Inspired by whirlpools", cat: "Inspired by Felix the cat", keys: "Inspired by adventure games", bridges: "Inspired by a bowl of spaghetti", hops: "Inspired by Sam Loyd (1841 to 1911)", town: "Inspired by Robert Abbott, maker of logic mazes" };
function one(k) { const [id, f, theme, kind, trick] = LIST[k]; seed = f ? 20270101 + k * 7919 : 20270200 + k * 6007; const m = (f || P[id])(); return Object.assign({ from: OLD_FROM[id], trick }, m, { id, kind, code: `${theme}${kind}3-${(0x401 + k).toString(16).toUpperCase()}` }); }
const slim = d => { const o = Object.assign({}, d); if (o.cells) { o.pos = o.cells.map(c => c.p); delete o.cells; } if (o.links) o.links = o.links.map((l, i) => l.filter(n => n > i)); if (o.kind === "twice") delete o.path; return o; }; // each road once
function pack(out) { seed = 424242; const b = boards(), go = out.map(m => ({ id: m.id, code: m.code, kind: m.kind, name: m.name, rule: m.rule, from: m.from, about: m.about, trick: m.trick, steps: m.steps, art: m.art, way: m.wayD || line(m.way) }));
  return { mazes: out, go: "/* Made by tools/make_go.js. Do not edit by hand. */\nwindow.FMZKinds = " + JSON.stringify(KINDS) + ";\nwindow.FMZGo = [\n" + go.map(m => JSON.stringify(m)).join(",\n") + "\n];\n", data: "/* Made by tools/make_go.js. Do not edit by hand. What js/go-play.js needs to play each maze. */\nwindow.FMZGoData = {\n" + out.map(m => JSON.stringify(m.id) + ": " + JSON.stringify(slim(m.data))).join(",\n") + "\n};\n", boards: "/* Made by tools/make_go.js. Do not edit by hand. # wall, S start, G star. */\nwindow.FMZBoards = " + JSON.stringify(b, null, 1) + ";\n" }; }
// each puzzle has its own seed, so they can be made side by side
function all() { const { Worker } = require("worker_threads"), n = Math.max(1, Math.min(4, require("os").cpus().length)), out = []; let next = 0; return new Promise((ok, no) => { let left = LIST.length; for (let w = 0; w < n; w++) { const k = new Worker(__filename, { workerData: "go" }), give = () => next < LIST.length ? k.postMessage(next++) : k.terminate(); k.on("message", ([i, m]) => { out[i] = m; if (!--left) ok(pack(out)); give(); }); k.on("error", no); give(); } }); }
module.exports = { all, one, LIST };
const wt = require("worker_threads");
if (wt.workerData === "go") wt.parentPort.on("message", k => { const t = Date.now(), m = one(k); m.ms = Date.now() - t; wt.parentPort.postMessage([k, m]); });
else if (require.main === module) all().then(r => { fs.writeFileSync(path.join(__dirname, "../js/go-mazes.js"), r.go); fs.writeFileSync(path.join(__dirname, "../js/go-data.js"), r.data); fs.writeFileSync(path.join(__dirname, "../js/lesson-boards.js"), r.boards); r.mazes.forEach(m => console.log(m.code, m.id, "steps", m.steps, Math.round(m.ms / 100) / 10 + "s", Math.round(m.art.length / 1024) + "KB")); });
