/* Two short lessons: "What is a maze?" and "Maze 101". One small board, one idea per step.
   Boards are text from js/lesson-boards.js: # wall, S start, G star. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), B = window.FMZBoards, U = 20, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stop = () => {}, now = null;

  // ---- the board
  function board(name, o) {
    o = o || {}; const rows = B[name], W = rows[0].length, H = rows.length, at = (x, y) => (rows[y] || "")[x] || "#", open = (x, y) => at(x, y) !== "#"; let d = "", S, G;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = at(x, y); if (c === "S") S = [x, y]; if (c === "G") G = [x, y]; if (c === "#") { if (x < W - 1 && at(x + 1, y) === "#") d += `M${x * U} ${y * U}h${U}`; if (y < H - 1 && at(x, y + 1) === "#") d += `M${x * U} ${y * U}v${U}`; } }
    const col = o.hedge ? "#4f9a6c" : "#3b3248";
    $("board").innerHTML = `<svg viewBox="-8 -8 ${(W - 1) * U + 16} ${(H - 1) * U + 16}"><g class="fill"></g><path class="walls" d="${d}" fill="none" stroke="${col}" stroke-width="${o.hedge ? 9 : 4.5}" stroke-linecap="round" stroke-linejoin="round"/><g class="marks"></g><path class="trail" fill="none" stroke="#e0604a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>${o.noStar ? "" : icon("star", G, 22)}<g class="kit">${icon("cat", [0, 0], 26)}</g></svg>`;
    const b = { S, G, W, H, open, svg: $("board").firstChild, q: s => $("board").querySelector(s), near: ([x, y]) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, e]) => [x + a, y + e]).filter(p => open(...p)) };
    b.cat = (p, hop) => { b.pos = p; b.q(".kit").setAttribute("transform", `translate(${p[0] * U} ${p[1] * U - (hop || 0)})`); }; b.cat(S);
    b.nodes = []; for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) b.nodes.push([x, y]);
    b.way = (a, z) => { const k = p => p.join(), prev = new Map([[k(a), null]]), q = [a]; for (const p of q) for (const n of b.near(p)) if (!prev.has(k(n))) { prev.set(k(n), p); q.push(n); } const r = []; for (let p = z; p; p = prev.get(k(p))) r.unshift(p); return r; };
    b.mark = (p, t, fill) => b.q(".marks").insertAdjacentHTML("beforeend", `<circle cx="${p[0] * U}" cy="${p[1] * U}" r="11" fill="${fill}" stroke="#3b3248" stroke-width="3"/><text x="${p[0] * U}" y="${p[1] * U + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#3b3248">${t}</text>`);
    return b;
  }
  const icon = (t, p, s) => `<g transform="translate(${p[0] * U - s / 2} ${p[1] * U - s / 2}) scale(${s / 100})">${FMZArt.raw(t)}</g>`;
  const say = t => { $("tell").textContent = t || ""; };
  // things that take time; every one stops when the step changes
  function timer(fn, every) { let t = 0, dead = false; const go = () => { if (dead) return; const more = fn(); if (more !== false) t = setTimeout(go, typeof more === "number" ? more : every); }; t = setTimeout(go, 500); const old = stop; stop = () => { dead = true; clearTimeout(t); old(); }; }
  function walk(b, path, o) { o = o || {}; let k = 0; const line = [], draw = () => b.q(".trail").setAttribute("d", line.length > 1 ? "M" + line.map(p => p[0] * U + " " + p[1] * U).join("L") : "");
    if (still) { line.push(...path); draw(); b.cat(path[path.length - 1]); if (o.end) o.end(); return; }
    timer(() => { if (k >= path.length) { if (o.end) o.end(); return false; } const p = path[k]; if (o.rewind && k >= o.rewind) line.pop(); else line.push(p); if (!o.quiet) draw(); b.cat(p, k % 2 ? 3 : 0); k++; if (o.at) return o.at(k - 1, path.length); }, o.every || 110); }

  function hand(b) { // right hand on the wall, until the star or until it all repeats
    const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], path = [b.S], seen = new Set(); let p = b.S, d = 1;
    for (;;) { if (p[0] === b.G[0] && p[1] === b.G[1]) return { path, found: true }; const k = p + ":" + d; if (seen.has(k)) return { path, found: false }; seen.add(k);
      for (const t of [1, 0, 3, 2]) { const q = (d + t) % 4, n = [p[0] + D[q][0], p[1] + D[q][1]]; if (b.open(...n)) { d = q; p = n; path.push(n); break; } } } }
  function fill(b, end) { // colour in dead ends, one square at a time
    const shut = new Set(), k = p => p.join(), keep = new Set([k(b.S), k(b.G)]), list = []; for (;;) { let hit = null; for (let y = 1; y < b.H - 1 && !hit; y++) for (let x = 1; x < b.W - 1; x++) { const p = [x, y]; if (b.open(x, y) && !shut.has(k(p)) && !keep.has(k(p)) && b.near(p).filter(n => !shut.has(k(n))).length < 2) { hit = p; break; } } if (!hit) break; // follow this dead end back to its fork
      let p = hit; while (p && !keep.has(k(p)) && b.near(p).filter(n => !shut.has(k(n))).length < 2) { shut.add(k(p)); list.push(p); p = b.near(p).find(n => !shut.has(k(n))); } }
    const put = p => b.q(".fill").insertAdjacentHTML("beforeend", `<rect x="${p[0] * U - 10.5}" y="${p[1] * U - 10.5}" width="21" height="21" fill="#9fd6ff"/>`);
    if (still) { list.forEach(put); end(list.length); return; }
    let i = 0; timer(() => { if (i >= list.length) { end(list.length); return false; } put(list[i++]); }, 55); }
  function hunt(b) { // tap every fork, then every dead end
    const forks = b.nodes.filter(p => b.near(p).length > 2), dead = b.nodes.filter(p => b.near(p).length === 1 && p + "" !== b.S + "" && p + "" !== b.G + ""); let left = forks.slice(), part = 0;
    const tell = () => say(left.length ? `${left.length} ${part ? "dead end" : "fork"}${left.length > 1 ? "s" : ""} to find` : ""); tell();
    b.svg.style.cursor = "pointer"; b.svg.onclick = e => { const m = b.svg.getScreenCTM().inverse(), t = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), i = left.findIndex(p => Math.hypot(p[0] * U - t.x, p[1] * U - t.y) < 19); if (i < 0) return; b.mark(left[i], part ? "✕" : "Y", part ? "#ffd8b8" : "#c8f0e0"); left.splice(i, 1);
      if (!left.length && !part) { part = 1; left = dead.slice(); $("text").textContent = "Yes! Now find the dead ends. That is where a road stops."; } if (!left.length) say("You found them all!"); else tell(); }; }
  function free(b) { // tap a road, and the cat goes some of the way
    b.svg.style.cursor = "pointer"; b.svg.onclick = e => { const m = b.svg.getScreenCTM().inverse(), t = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); let to = null, bd = 22; for (let y = 1; y < b.H - 1; y++) for (let x = 1; x < b.W - 1; x++) if (b.open(x, y)) { const v = Math.hypot(x * U - t.x, y * U - t.y); if (v < bd) { bd = v; to = [x, y]; } } if (!to) return;
      stop(); stop = () => {}; const path = b.way(b.pos, to).slice(0, 7); let k = 0; timer(() => { if (k >= path.length) return false; b.cat(path[k], k % 2 ? 3 : 0); k++; if (b.pos + "" === b.G + "") { say("You got out!"); return false; } return 70; }, 70); }; }
  function build(b) { // the way, then the fibs, then the walls
    const way = b.way(b.S, b.G), on = new Set(way.map(String)), walls = b.q(".walls"), dots = (p, c, r) => b.q(".marks").insertAdjacentHTML("beforeend", `<circle cx="${p[0] * U}" cy="${p[1] * U}" r="${r}" fill="${c}"/>`); walls.style.transition = "opacity 1.2s"; walls.style.opacity = 0;
    const fibs = [], seen = new Set(on); { const q = way.slice(); for (const p of q) for (const n of b.near(p)) if (!seen.has(n + "")) { seen.add(n + ""); q.push(n); fibs.push(n); } }
    if (still) { way.forEach(p => dots(p, "#e0604a", 3.5)); fibs.forEach(p => dots(p, "#5b6fc0", 3)); walls.style.opacity = 1; return; }
    let k = 0; say("1. The way"); timer(() => { if (k < way.length) { dots(way[k], "#e0604a", 3.5); b.cat(way[k]); } else if (k === way.length) { say("2. The fibs"); k++; return 900; } else if (k - way.length - 1 < fibs.length) dots(fibs[k - way.length - 1], "#5b6fc0", 3); else { say("3. The walls"); walls.style.opacity = 1; b.cat(b.S); timer(() => { b.q(".marks").style.transition = "opacity 1.5s"; b.q(".marks").style.opacity = 0; say("4. Rub out the dots!"); return false; }, 0); return false; } k++; }, 70); }

  const DECKS = {
    intro: [
      { title: "A maze is a trick", text: "You walk in. You look for the way. Some roads are fibs!", run() { const b = board("plain"), w = b.way(b.S, b.G), on = new Set(w.map(String)); let best = []; b.nodes.forEach(p => { if (b.near(p).length > 1) return; const r = b.way(b.S, p), off = r.filter(q => !on.has(q + "")).length; if (off > best.length && off < 22) best = r.slice(r.length - off - 1); }); const k = w.findIndex(p => p + "" === best[0] + ""), path = best.length ? [...w.slice(0, k), ...best, ...best.slice(0, -1).reverse(), ...w.slice(k + 1)] : w; walk(b, path, { at: i => { if (best.length && i === k + best.length - 1) { say("Oh! It stops."); return 900; } if (i === k + best.length * 2) say("Back we go…"); }, end: () => say("Found it!") }); } },
      { title: "Only one road", text: "This is a labyrinth. It has no wrong roads. You can't get lost. You only get dizzy.", about: "People in Knossos, on the island of Crete, put a labyrinth like this idea on their coins a very long time ago.", run() { const b = board("one"); walk(b, b.way(b.S, b.G), { every: 75, end: () => say("So dizzy!") }); } },
      { title: "A ball of thread", text: "In an old Greek story, Theseus went into a labyrinth to find a monster. Ariadne gave him thread. He let it out on the way in. Then he followed it home.", about: "The monster was the Minotaur: half man, half bull.", run() { const b = board("plain"), w = b.way(b.S, b.G); walk(b, [...w, ...w.slice().reverse()], { rewind: w.length, every: 90, at: (i) => { if (i === w.length - 1) { say("Now follow the thread back."); return 1000; } }, end: () => say("Home again!") }); } },
      { title: "You choose", text: "Tap a road. The cat goes that way. Can you get it to the star?", run() { free(board("isle")); } },
      { title: "Lost in a garden", text: "Some mazes are made of bushes. You walk inside, and you can't see over the top!", about: "The hedge maze at Hampton Court, in England, was planted more than 300 years ago. You can still get lost in it.", run() { const b = board("loops", { hedge: true }); let p = b.S, last = ""; const path = [p]; for (let k = 0; k < 120; k++) { const o = b.near(p).filter(n => n + "" !== last), n = (o.length ? o : b.near(p))[Math.floor(Math.random() * (o.length || 1))]; last = p + ""; p = n; path.push(p); if (p + "" === b.G + "") break; } walk(b, path, { quiet: true, end: () => say(path[path.length - 1] + "" === b.G + "" ? "Found it!" : "Um. Where am I?") }); } },
      { title: "Now you", text: "Anyone can make a maze. All you need is a pencil and a sneaky idea.", turn: "Draw one on real paper.", links: [["tricks.html", "✏️ Draw a maze"], ["101.html", "🎓 Maze 101"]], run() { build(board("plain")); } }
    ],
    101: [
      { title: "Look like a maze maker", text: "A fork is where a road splits. Tap all the forks.", turn: "Look at one of your mazes. Where are its forks?", run() { hunt(board("plain")); } },
      { title: "Secret 1: one hand on the wall", text: "Put your right hand on the wall. Walk. Never let go. It is slow, but it gets you to the star here.", run() { const b = board("plain"), h = hand(b); walk(b, h.path, { every: 75, end: () => say(h.found ? "It works!" : "") }); } },
      { title: "Beat it: an island", text: "This star is next to a wall that doesn't touch the outside. The cat never lets go of its wall, so it never gets there.", turn: "Draw an island. Put the star beside it.", about: "An island is a wall that stands all alone.", run() { const b = board("isle"), h = hand(b); walk(b, h.path, { every: 75, end: () => say(h.found ? "" : "Back at the start. Ha!") }); } },
      { title: "Secret 2: colour the dead ends", text: "Colour in every dead end, back to its fork. Keep going. What is left is the way!", turn: "Try it on a maze with a blue pencil.", run() { const b = board("plain"); fill(b, () => say("There it is!")); } },
      { title: "Beat it: loops", text: "This maze has no dead ends at all. There is nothing to colour. Every road goes on, and some go in circles.", turn: "Find a dead end in your maze. Open it into another road.", run() { const b = board("loops"); fill(b, n => { if (n) return; say("Nothing to colour!"); const h = hand(b); walk(b, h.path.slice(0, 90), { every: 90, quiet: true }); }); } },
      { title: "Build a tricky one", text: "Draw the way first, with light dots. Then add fibs. Make them long! Put the walls in last.", turn: "Start fibs near the star too. Some people sneak in backwards.", run() { build(board("plain")); } },
      { title: "The fool test", text: "Give your maze to three people. Don't help! Watch where they stop to think. That is your best trick.", turn: "Too easy? Make that fib longer. Nobody can do it? Open one wall.", links: [["photo.html", "📷 Play your maze"], ["go.html", "🎒 Mazes to go"]], run() { const b = board("isle"); walk(b, b.way(b.S, b.G), { end: () => say("You fooled me for ages!") }); } }
    ]
  };
  const deck = DECKS[window.FMZDeck]; let at = 0;
  function show(k) {
    stop(); stop = () => {}; at = k; now = deck[k]; say(""); $("title").textContent = now.title; $("text").textContent = now.text;
    for (const f of ["turn", "about"]) { $(f).hidden = !now[f]; $(f).textContent = (f === "turn" && now.turn ? "✏️ " : "") + (now[f] || ""); }
    $("links").innerHTML = (now.links || []).map(([h, t]) => `<a class="btn go" href="${h}">${t}</a>`).join(""); $("dots").innerHTML = deck.map((_, i) => `<i class="${i === k ? "on" : ""}"></i>`).join("");
    $("back").style.visibility = k ? "visible" : "hidden"; $("next").style.visibility = k < deck.length - 1 ? "visible" : "hidden"; now.run();
  }
  $("back").onclick = () => show(at - 1); $("next").onclick = () => { show(at + 1); scrollTo(0, 0); }; $("again").onclick = () => show(at);
  show(Math.min(deck.length - 1, Math.max(0, (+location.hash.slice(1) || 1) - 1)));
})();
