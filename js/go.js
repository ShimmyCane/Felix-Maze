/* Thirty-six mazes to solve on the go: play with the cat, draw with a finger, or print. The rules are in js/go-play.js. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), G = window.FMZGo, NS = "http://www.w3.org/2000/svg", KEY = "fmz2.go.";
  const svg = (m, way) => `<svg viewBox="20 130 1060 690" xmlns="${NS}" role="img" aria-label="${m.name}">${m.art}${way ? `<path class="way" d="${m.way}" fill="none" stroke="#e0604a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>` : ""}</svg>`;
  // the page template: title and serial on top, then the rule; at the bottom the serial, the title, where it comes from, and a blurb
  const sheet = m => `<section class="sheet go"><div class="head"><b>${m.name}</b><span>Felix Maze <i>#${m.code}</i></span></div><div class="do">${m.rule}</div>${svg(m)}<div class="blurb">Felix Maze #${m.code} · ${m.name} · ${m.from}<br>${m.about}</div></section>`;
  const answers = list => { let h = ""; for (let k = 0; k < list.length; k += 12) h += `<section class="sheet go"><div class="head"><b>Answers</b><span>for a grown-up's pocket</span></div><div class="keys">${list.slice(k, k + 12).map(m => `<div>#${m.code} ${m.name}${svg(m, true)}</div>`).join("")}</div></section>`; return h; };
  FMZUI.extra.innerHTML = `<label><input type="checkbox" id="way"> Show the way (for grown-ups)</label><label><input type="checkbox" id="soundOn"> Sound</label><label><input type="checkbox" id="padOn"> Arrow buttons</label><label>Find a serial <input id="serial" size="8" placeholder="407" autocomplete="off"></label>`;
  const find = t => { t = t.replace("#", "").trim().toUpperCase(); return G.find(m => m.id.toUpperCase() === t || m.code === t || m.code.slice(4) === t) || null; };
  let now = null, lines = [], pen = null;

  $("cards").innerHTML = window.FMZKinds.map((k, n) => { const l = G.filter(m => m.kind === n); return l.length ? `<div class="kind"><h2>${k}</h2><button class="btn" data-kind="${n}">🖨️ Print ${l.length}</button></div><div class="gocards">${l.map(m => `<a href="#${m.code}">${svg(m)}<b>${m.name}</b><small>#${m.code}</small></a>`).join("")}</div>` : ""; }).join("");
  const store = () => { try { localStorage.setItem(KEY + now.id, JSON.stringify(lines)); } catch (e) { FMZUI.logError("Lines not saved: " + e.message); } };
  const d = l => "M" + l.map(p => p.join(" ")).join("L") + (l.length === 1 ? "h.1" : "");
  function ink() { const g = $("page").querySelector(".ink"); g.innerHTML = lines.map(l => `<path d="${d(l)}"/>`).join(""); bar(); }
  // ---- play: the cat walks the maze by its own rules
  const snd = window.FMZSound, BLUE = "#3d8bfd", GREEN = "#2fb96b", PERCH = ["hops", "arrows", "gold", "word", "goat", "twins", "coins"], LINES = [...PERCH, "knight", "waltz", "ice", "feet", "once", "hotel", "town", "noleft"], FAR = 9, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let g = null, walk = [], cats = [], c = 30, mode = "play", show = 0, hintT = 0, moved = false;
  const cur = () => walk[walk.length - 1], q = x => $("page").querySelector(x), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), F = n => +n.toFixed(1), put = (k, p, size) => { k.el.style.transform = `translate(${F(p[0] - size / 2)}px, ${F(p[1] - size / 2)}px) scale(${size / 100})`; };
  const PK = () => "fmz2.play." + now.id;
  function save() { try { if (walk.length < 2) localStorage.removeItem(PK()); else localStorage.setItem(PK(), JSON.stringify(g.prev ? [cur()] : walk)); } catch (e) { FMZUI.logError("Walk not saved: " + e.message); } }
  function load() { let w = null; try { w = JSON.parse(localStorage.getItem(PK())); } catch (e) { /* start fresh */ } if (!Array.isArray(w) || !w.length) return [g.start]; if (g.prev) { const r = [String(w[0])]; while (g.prev(r[0]) !== null) r.unshift(g.prev(r[0])); w = r; } const from = [g.start, ...(g.D.cats || []).map(String)]; return from.includes(w[0]) && w.every((t, k) => !k || g.next(w[k - 1]).includes(t)) ? w : [g.start]; }
  function setup() {
    g = FMZPlay.game(FMZGoData[now.id]); const P = g.pos, l = g.D.links; c = 1e9; if (l) { let sum = 0, n = 0; l.forEach((o, i) => o.forEach(k => { sum += dist(P[i], P[k]); n++; })); c = sum / n; } else for (let i = 1; i < P.length; i++) c = Math.min(c, dist(P[0], P[i]));
    const root = $("page").firstChild, layer = (k, a) => { const e = document.createElementNS(NS, "g"); e.setAttribute("class", k); for (const n in a || {}) e.setAttribute(n, a[n]); root.append(e); return e; };
    const found = [...root.querySelectorAll('path[d^="M18 46L14 10"]')].map(p => p.parentNode); layer("doors"); layer("trail"); layer("hint", { opacity: 0 }); const top = layer("cats"), nodes = g.D.cats || [g.D.S];
    cats = nodes.map((n, k) => { const el = found[k], m = /translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)/.exec(el.getAttribute("transform")), size = m[3] * 100, home = [+m[1] + size / 2, +m[2] + size / 2]; el.removeAttribute("transform"); top.append(el); const cat = { el, n, size, home: dist(home, P[n]) > c * 1.9 || now.id === "sunflower" ? (now.id === "sunflower" ? P[n] : home) : home }; put(cat, cat.home, size); return cat; });
    walk = load(); paint();
  }
  // doors that open, keys that are gone
  function doors(s) {
    if (g.taken === undefined && !g.flip) return ""; const P = g.pos, bar = ([a, b]) => { const A = P[a], B = P[b], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], up = Math.abs(A[1] - B[1]) < 1; return { m, up, hide: up ? `<rect x="${F(m[0] - 15)}" y="${F(m[1] - c * .44)}" width="30" height="${F(c * .88)}" fill="#fff"/>` : `<rect x="${F(m[0] - c * .44)}" y="${F(m[1] - 15)}" width="${F(c * .88)}" height="30" fill="#fff"/>`, line: up ? `M${F(m[0])} ${F(m[1] - c / 2)}v${F(c)}` : `M${F(m[0] - c / 2)} ${F(m[1])}h${F(c)}` }; };
    if (g.flip) { const h = g.flip(s); return h ? g.D.doors.map(d => { const b = bar(d), open = d[2] === h; return b.hide + `<path d="${b.line}" fill="none" stroke="#2b2436" stroke-linecap="round" stroke-width="${open ? 3 : 9}"${open ? ' stroke-dasharray="1 9"' : ""}/><circle cx="${F(b.m[0])}" cy="${F(b.m[1])}" r="11" fill="${open ? "#fff" : "#2b2436"}" stroke="#2b2436" stroke-width="3.4"/>`; }).join("") : ""; }
    return g.taken(s).map(i => `<rect x="${F(P[i][0] - c * .42)}" y="${F(P[i][1] - c * .42)}" width="${F(c * .84)}" height="${F(c * .84)}" fill="#fff"/>`).join("") + g.open(s).map(d => { const b = bar(d); return b.hide + `<path d="${b.line}" fill="none" stroke="${GREEN}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`; }).join("");
  }
  const hop = (a, b) => g.twin && g.twin(a) === b, track = list => { let t = ""; const lines = LINES.includes(g.D.kind); list.forEach((s, k) => { const p = g.at(s); t += (lines && k && !hop(list[k - 1], s) ? "L" : "M") + F(p[0]) + " " + F(p[1]) + (lines && k ? "" : "h.01"); }); return `<path d="${t}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${F(lines ? 9 : Math.max(8, c * .32))}" opacity="${lines ? .55 : .75}"/>`; };
  function stand(list, color) { // the trail so far, and the cat at its end
    const s = list[list.length - 1], who = cats.find(k => k.n === g.cell(list[0])) || cats[0], p = g.at(s), perch = PERCH.includes(g.D.kind); q(".doors").innerHTML = doors(s);
    q(".trail").innerHTML = `<g stroke="${color}">${list.length > 1 ? track(list) : ""}</g>` + (perch ? `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(c * .46)}" fill="none" stroke="${color}" stroke-width="7" opacity=".8"/>` : "");
    cats.forEach(k => { if (k !== who || list.length < 2) put(k, k.home, k.size); else if (perch) put(k, [p[0] + c * .36, p[1] - c * .36], c * .5); else put(k, p, k.size); });
  }
  const won = () => g.done(cur());
  function paint() { stand(walk, won() ? GREEN : BLUE); q(".hint").setAttribute("opacity", 0); $("tell").textContent = won() ? `🎉 You did it! ${walk.length - 1} moves.` : g.tell(cur()); bar(); }
  function bar() { const w = mode === "play" && won(); for (const k of ["undo", "hint"]) $(k).hidden = w || (k === "hint" && mode === "draw"); $("watch").hidden = $("short").hidden = $("nextOne").hidden = !w; $("undo").disabled = mode === "play" ? walk.length < 2 : !lines.length; $("clear").disabled = $("undo").disabled && !w; $("clear").textContent = mode === "play" ? "⟲ Start over" : "🧽 Clean"; $("mode").textContent = mode === "play" ? "✏️ Draw" : "🐾 Play"; $("pad").hidden = mode !== "play" || !$("padOn").checked; $("tell").style.visibility = mode === "play" ? "visible" : "hidden"; }
  function step(s) { const keys = g.taken ? g.taken(cur()).length : 0, flip = g.flip && g.flip(cur()); walk.push(s); moved = true; snd.play((g.taken && g.taken(s).length > keys) || (g.flip && g.flip(s) !== flip) ? "key" : hop(walk[walk.length - 2], s) ? "ghost" : "paw"); }
  function after() { if (!moved) return; moved = false; paint(); save(); if (won()) { snd.play("win"); show = setTimeout(() => replay(walk, GREEN), 1200); } }
  function back() { if (walk.length > 1 && !show) { walk.pop(); paint(); save(); } }
  function quiet() { clearTimeout(show); cancelAnimationFrame(show); show = 0; }
  // the cat walks a whole list by itself, one even beat for each step
  function replay(list, color) { quiet(); if (calm) { stand(list, color); return; } const beat = Math.max(40, Math.min(320, 14000 / list.length)), t0 = performance.now(); let last = -1; const go = t => { const k = Math.min(list.length - 1, Math.max(0, Math.floor((t - t0) / beat))); if (k !== last) { stand(list.slice(0, k + 1), color); last = k; } if (k < list.length - 1) show = requestAnimationFrame(go); else show = 0; }; show = requestAnimationFrame(go); }
  const no = () => { snd.play("fooled"); const e = q(".cats"); e.classList.remove("no"); void e.getBoundingClientRect(); e.classList.add("no"); };
  // one step straight to p, if the rules allow it
  function direct(p, reach) { let b = null, bd = reach; for (const s of g.next(cur())) { if (hop(cur(), s)) continue; const d = dist(g.at(s), p); if (d < bd) { bd = d; b = s; } } if (b !== null) step(b); return b !== null; }
  const WALKS = ["walls", "cells", "weave", "jump", "keys", "brittle", "switches", "twice"];
  // along the roads toward the finger, never around a wall to get there
  function follow(p) {
    let n = -1, bd = c * .75; g.pos.forEach((a, i) => { if (g.D.links[i].length || i === g.D.S || linked.has(i)) { const d = dist(a, p); if (d < bd) { bd = d; n = i; } } }); if (n < 0 || n === g.cell(cur())) return;
    if (g.prev && walk.length > 1 && g.cell(walk[walk.length - 2]) === n) { walk.pop(); moved = true; return; }
    const limit = Math.ceil(dist(g.at(cur()), g.pos[n]) / c - .2) + 1, near = g.walk || g.next, prev = new Map([[cur(), null]]); let ring = [cur()]; for (let k = 0; k < Math.min(limit, FAR); k++) { const out = []; for (const a of ring) for (const b of near(a)) if (!prev.has(b)) { prev.set(b, a); out.push(b); } const hit = out.find(s => g.cell(s) === n); if (hit) { const way = [hit]; while (prev.get(way[0]) !== cur()) way.unshift(prev.get(way[0])); way.forEach(step); return; } ring = out; } }
  let linked = new Set(), held = null, from = null, onHole = 0;
  function press(p) {
    if (show) { quiet(); paint(); return; } if (won()) return;
    const other = cats.find(k => k.n !== g.cell(walk[0]) && dist(k.home, p) < c * .8); if (other) { walk = [String(other.n)]; paint(); save(); held = null; return; }
    onHole = g.twin && g.twin(cur()) ? walk.length : 0; // a tap jumps, a drag walks
    held = p; from = p; if (g.swipe) return;
    if (WALKS.includes(g.D.kind)) follow(p); else if (!direct(p, c * .55) && dist(g.at(cur()), p) > c * .6 && walk.length + 1) { if (!(g.prev && walk.length > 1 && dist(g.at(walk[walk.length - 2]), p) < c * .5)) no(); else back(); held = null; }
    after();
  }
  function drag(p) { if (!held || g.swipe) return; const a = held, n = Math.max(1, Math.ceil(dist(a, p) / (c * .3))); held = p; for (let k = 1; k <= n && !won(); k++) { const x = [a[0] + (p[0] - a[0]) * k / n, a[1] + (p[1] - a[1]) * k / n]; if (WALKS.includes(g.D.kind)) follow(x); else if (g.prev && walk.length > 1 && dist(g.at(walk[walk.length - 2]), x) < c * .35) { walk.pop(); moved = true; } else if (!["hops", "knight", "arrows", "gold", "waltz"].includes(g.D.kind)) direct(x, c * .35); } after(); }
  function lift(p) { if (held && onHole === walk.length && dist(from, p) < c * .6 && [cur(), g.twin(cur())].some(s => dist(g.at(s), p) < c * .7)) { step(g.twin(cur())); after(); } if (held && g.swipe && from) { const d = dist(from, p) > 24 ? [p[0] - from[0], p[1] - from[1]] : [p[0] - g.at(cur())[0], p[1] - g.at(cur())[1]]; if (Math.hypot(...d) > c * .5) push(...d); } held = null; }
  // arrow keys and arrow buttons: the move that points most that way
  function push(dx, dy) { if (show || won()) return; const a = g.at(cur()), L = Math.hypot(dx, dy); let b = null, bs = .55; for (const s of g.next(cur())) { if (hop(cur(), s)) continue; const z = g.at(s), d = dist(a, z) || 1, v = ((z[0] - a[0]) * dx + (z[1] - a[1]) * dy) / d / L - d / 1e5; if (v > bs) { bs = v; b = s; } } if (b !== null) step(b); else if (g.prev && walk.length > 1) { const z = g.at(walk[walk.length - 2]); if (((z[0] - a[0]) * dx + (z[1] - a[1]) * dy) / (dist(a, z) || 1) / L > .7) { back(); return; } no(); } else no(); after(); }
  function hint() { if (show || won()) return; const way = g.hint(cur()); if (!way) { const lost = (g.D.cats || []).length && walk[0] !== g.start; $("tell").textContent = lost ? "This cat can't get there. Tap another cat!" : g.stuck || "You are stuck! Go back a bit."; return; } const few = way.slice(0, WALKS.includes(g.D.kind) ? 7 : 2); q(".hint").innerHTML = `<g stroke="#f2a900">${track(few)}</g>` + (few.length > 1 && !WALKS.includes(g.D.kind) ? `<circle cx="${F(g.at(few[1])[0])}" cy="${F(g.at(few[1])[1])}" r="${F(c * .4)}" fill="none" stroke="#f2a900" stroke-width="8"/>` : ""); q(".hint").setAttribute("opacity", 1); if (few.length > 1 && hop(few[0], few[1])) $("tell").textContent = "Jump!"; clearTimeout(hintT); hintT = setTimeout(() => { if (q(".hint")) q(".hint").setAttribute("opacity", 0); }, 3500); }
  function big(on) { document.body.classList.toggle("big", on); $("big").textContent = on ? "✕ Small" : "⛶ Big"; }

  function route() {
    quiet(); clearTimeout(hintT); now = find(decodeURIComponent(location.hash)); $("list").hidden = !!now; $("one").hidden = !now; document.querySelector("h1").textContent = now ? now.name : "Mazes to go"; $("home").setAttribute("href", now ? "#" : "index.html");
    pen = held = null; if (!now) { big(false); return; }
    $("rule").textContent = now.rule; $("about").textContent = now.about; $("code").textContent = `#${now.code} · ${now.from}`; $("steal").href = "tricks.html#" + now.trick; $("nextOne").href = "#" + G[(G.indexOf(now) + 1) % G.length].code; $("page").innerHTML = svg(now, $("way").checked);
    linked = new Set((FMZGoData[now.id].links || []).flatMap((l, i) => l.length ? [i, ...l] : []));
    try { lines = JSON.parse(localStorage.getItem(KEY + now.id)) || []; } catch (e) { lines = []; } setup();
    const k = document.createElementNS(NS, "g"); k.setAttribute("class", "ink"); for (const [a, b] of [["fill", "none"], ["stroke", "#3f78d8"], ["stroke-width", "9"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["opacity", ".6"]]) k.setAttribute(a, b); $("page").firstChild.append(k); ink(); scrollTo(0, 0);
  }
  const at = e => { const m = $("page").firstChild.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [F(p.x), F(p.y)]; };
  const fingers = new Set();
  $("page").addEventListener("pointerdown", e => { if (e.button > 0) return; fingers.add(e.pointerId); if (fingers.size > 1) { if (pen != null && mode === "draw") { lines.pop(); ink(); } pen = held = null; return; } pen = e.pointerId; try { $("page").setPointerCapture(pen); } catch (x) { /* already lifted */ } if (mode === "play") press(at(e)); else { lines.push([at(e)]); ink(); } });
  $("page").addEventListener("pointermove", e => { if (e.pointerId !== pen) return; const p = at(e); if (mode === "play") { drag(p); return; } const l = lines[lines.length - 1], z = l[l.length - 1]; if (dist(p, z) < 3) return; l.push(p); q(".ink").lastChild.setAttribute("d", d(l)); });
  const up = e => { fingers.delete(e.pointerId); if (e.pointerId === pen) { pen = null; if (mode === "play") { if (e.type === "pointerup") lift(at(e)); held = null; } else { store(); ink(); } } };
  addEventListener("pointerup", up); addEventListener("pointercancel", up); // two fingers zoom
  $("undo").onclick = () => { if (mode === "play") back(); else { lines.pop(); store(); ink(); } };
  $("clear").onclick = () => { if (mode === "play") { quiet(); walk = [walk[0]]; paint(); save(); } else { lines = []; store(); ink(); } };
  $("hint").onclick = hint; $("watch").onclick = () => replay(walk, GREEN); $("short").onclick = () => replay(g.hint(g.start), "#e0604a"); $("big").onclick = () => big(!document.body.classList.contains("big"));
  $("mode").onclick = () => { quiet(); mode = mode === "play" ? "draw" : "play"; paint(); };
  const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  $("pad").onclick = e => { const b = e.target.closest("[data-k]"); if (b) push(...DIR[b.dataset.k]); };
  addEventListener("keydown", e => { if (!now || mode !== "play" || /input/i.test(e.target.tagName)) return; if (DIR[e.key]) { e.preventDefault(); push(...DIR[e.key]); } else if (e.key === "Backspace") { e.preventDefault(); back(); } else if (e.key === "Escape") big(false); });
  $("soundOn").checked = snd.on; $("soundOn").onchange = () => { snd.on = $("soundOn").checked; }; $("padOn").onchange = () => { if (now) bar(); };
  window.FMZGoNow = () => ({ g, walk, won: won(), at: s => { const p = g.at(s), m = $("page").firstChild.getScreenCTM(); return [p[0] * m.a + m.e, p[1] * m.d + m.f]; } }); // for the tests
  $("way").onchange = () => { if (now) route(); };
  const go = html => { $("pages").innerHTML = html; print(); };
  $("all").onclick = () => go(G.map(sheet).join("")); $("keys").onclick = () => go(answers(G)); $("print").onclick = () => go(sheet(now));
  $("cards").onclick = e => { const b = e.target.closest("button"); if (b) go(G.filter(m => m.kind === +b.dataset.kind).map(sheet).join("")); };
  $("serial").onchange = () => { const m = find($("serial").value); if (m) location.hash = m.code; else FMZUI.logError("No maze with serial " + $("serial").value); };
  window.FMZPrintAll = keys => { $("pages").innerHTML = keys ? answers(G) : G.map(sheet).join(""); };
  addEventListener("hashchange", route); route();
})();
