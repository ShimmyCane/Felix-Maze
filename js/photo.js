/* Felix's drawing is the board. He can add pieces; someone plays; then everyone watches where the maze fooled them.
   The drawing itself is never changed. Nothing leaves the device. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), R = window.FMZReader, A = window.FMZArt, snd = window.FMZSound, log = FMZUI.logError;
  const view = $("view"), c = view.getContext("2d"), LONG = 720, INK = "#3b3248";
  const IDLE = "Draw a maze on paper. Then show it to me!";
  let pic = null, m = null, pieces = [], tool = null, stage = "none", gap = 4, showInk = false, entry = null;
  let run = null, runs = [], toGoal = null, paint = null, show = null, finger = null, loop = 0, last = 0;
  const at = i => [i % m.w, (i / m.w) | 0], far = (a, b) => { const [x, y] = at(a), [u, v] = at(b); return Math.hypot(x - u, y - v); };
  const one = t => pieces.find(p => p.type === t), say = t => { $("say").textContent = t; }, size = () => Math.max(24, Math.min(46, m.width * .82));

  FMZUI.extra.innerHTML = `<label><input type="checkbox" id="soundOn"> Sound</label>
    <label>Close small gaps in walls: <b id="gapN">4</b><input type="range" id="gap" min="0" max="16" step="2" value="4"></label>
    <label><input type="checkbox" id="inkOn"> Show the lines I can see</label>
    <p>Candy works too. Put Skittles on the paper before the photo: green is the cat, red is the star, yellow is a fish, purple is a ghost.</p>
    <div class="row"><button class="btn" id="test">Test drawing 1</button><button class="btn" id="test2">Test drawing 2</button></div><p>The test drawings check the page. They are not for copying.</p>`;
  $("soundOn").checked = snd.on; $("soundOn").onchange = () => { snd.on = $("soundOn").checked; };

  // ---- drawing the board
  const overlay = document.createElement("canvas");
  function wash(test) { // colour some pixels of the board
    overlay.width = m.w; overlay.height = m.h; const o = overlay.getContext("2d"), im = o.createImageData(m.w, m.h), d = im.data;
    for (let i = 0; i < m.ink.length; i++) { const k = test(i); if (k) { d[i * 4] = k[0]; d[i * 4 + 1] = k[1]; d[i * 4 + 2] = k[2]; d[i * 4 + 3] = k[3]; } }
    o.putImageData(im, 0, 0); c.drawImage(overlay, 0, 0);
  }
  function sprite(t, x, y, s, coat, tilt) { const im = A.image(t, coat); if (!im.complete || !im.naturalWidth) { im.onload = wake; return; } c.save(); c.translate(x, y); c.rotate(tilt || 0); c.drawImage(im, -s / 2, -s / 2, s, s); c.restore(); }
  function paws(trail, upto, coat, alpha) {
    const gapPx = Math.max(13, m.width * .36), r = Math.max(2.6, m.width * .075); c.fillStyle = A.FURS[coat % 4][2]; c.globalAlpha = alpha;
    let [lx, ly] = at(trail[0]), side = 1;
    for (let k = 1; k < upto; k++) { const [x, y] = at(trail[k]), dx = x - lx, dy = y - ly, L = Math.hypot(dx, dy); if (L < gapPx) continue;
      const nx = -dy / L * r * 1.5 * side, ny = dx / L * r * 1.5 * side, ux = dx / L, uy = dy / L; side = -side; lx = x; ly = y;
      c.beginPath(); c.arc(x + nx, y + ny, r, 0, 7); for (const q of [-.9, 0, .9]) { const fx = ux * Math.cos(q) - uy * Math.sin(q), fy = ux * Math.sin(q) + uy * Math.cos(q), px = x + nx + fx * r * 1.75, py = y + ny + fy * r * 1.75; c.moveTo(px + r * .5, py); c.arc(px, py, r * .5, 0, 7); } c.fill(); }
    c.globalAlpha = 1;
  }
  function bubble(x, y, t, s) { c.font = `700 ${s}px Quicksand, sans-serif`; const w = Math.max(s * 1.5, c.measureText(t).width + s), h = s * 1.5; x = Math.max(w / 2 + 2, Math.min(m.w - w / 2 - 2, x)); y = Math.max(h + 8, y); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 5, y - 8); c.lineTo(x, y); c.lineTo(x + 5, y - 8); if (c.roundRect) c.roundRect(x - w / 2, y - 8 - h, w, h, h / 2); else c.rect(x - w / 2, y - 8 - h, w, h); c.stroke(); c.fill(); c.fillStyle = INK; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y - 8 - h / 2); }

  function draw(now) {
    view.style.setProperty("--r", view.width / view.height);
    if (!pic) { c.fillStyle = "#fff"; c.fillRect(0, 0, view.width, view.height); return; }
    c.drawImage(pic, 0, 0);
    if (showInk) wash(i => m.ink[i] && [106, 90, 205, 255]);
    if (paint) wash(i => { const v = paint.d[i]; return v >= 0 && v < paint.to && (v > paint.to - 30 ? [63, 174, 132, 230] : [110, 214, 170, 125]); });
    const s = size();
    if (show) { drawShow(now, s); return; }
    if (run) paws(run.trail, run.trail.length, run.coat, .75);
    for (const p of pieces) {
      if (p.type === "cat") { if (!run) sprite("cat", p.x, p.y, s); continue; }
      if (run && run.got.has(p)) continue;
      const bob = Math.sin(now / 300 + p.x) * s * .05;
      if (p.type === "ghost" && run) { const [x, y] = at(ghostAt(p, now)); sprite("ghost", x, y + bob, s * .95); } else sprite(p.type, p.x, p.y + (p.type === "door" ? 0 : bob), s * (p.type === "star" ? 1 : .9));
    }
    if (run) { const [x, y] = at(run.pos), hop = run.moving ? Math.abs(Math.sin(now / 70)) * s * .13 : 0; c.globalAlpha = now < run.safe && Math.floor(now / 90) % 2 ? .45 : 1; sprite("cat", x, y - hop, s * 1.08, run.coat, run.moving ? Math.sin(now / 90) * .14 : 0); c.globalAlpha = 1; }
  }
  function wake() { if (!loop) { last = performance.now(); loop = requestAnimationFrame(tick); } }
  function tick(now) {
    loop = 0; const dt = Math.min(50, now - last); last = now;
    if (paint && paint.to < paint.end) { paint.to += paint.rate * dt; if (paint.to >= paint.end) { paint.to = Infinity; painted(); } }
    if (run && stage === "play") step(now, dt);
    if (show) moveShow(dt);
    draw(now);
    if ((run && stage === "play") || (paint && paint.to < paint.end) || (show && show.on) || (stage === "build" && pieces.length)) { loop = requestAnimationFrame(tick); }
  }

  // ---- a picture arrives
  const pixels = cv => cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height).data;
  function shrink(src, sw, sh, cv, long) { const k = Math.min(1, long / Math.max(sw, sh)); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k); cv.getContext("2d", { willReadFrequently: true }).drawImage(src, 0, 0, cv.width, cv.height); return cv; }
  function adopt(cv, kept) { pic = cv; view.width = cv.width; view.height = cv.height; entry = kept || null; pieces = []; readAgain(kept ? kept.pieces : null); }
  function readAgain(old) {
    m = R.read(pixels(pic), pic.width, pic.height, { gap });
    run = show = paint = null; runs = [];
    if (!m.found) { stage = "none"; pieces = []; bars(); say("I can't see a maze yet. Try more light, or a darker pencil."); draw(0); return; }
    pieces = (old || m.candies).map(p => ({ type: p.type, x: p.x, y: p.y, i: R.snap(m, p.x, p.y) })).filter(p => p.i >= 0);
    build();
  }
  function build() { stage = "build"; run = show = paint = null; finger = null; pick(!one("cat") ? "cat" : !one("star") ? "star" : null); bars(); wake(); }
  const HINT = { cat: "Tap where the cat starts.", star: "Tap where the star goes.", treat: "Tap to hide a fish.", ghost: "Tap to let a ghost in.", key: "Tap to hide a key.", door: "Tap to shut a road. It needs a key.", rub: "Tap a thing to take it off." };
  function pick(t) { tool = t; document.querySelectorAll("#tray button").forEach(b => { b.classList.toggle("on", b.dataset.t === t); b.setAttribute("aria-pressed", String(b.dataset.t === t)); }); say(t ? HINT[t] : "It's your maze! Add things, or press Play."); $("go").disabled = !(one("cat") && one("star")); }
  function bars() { $("build").hidden = stage !== "build"; $("playing").hidden = stage !== "play"; $("after").hidden = stage !== "after"; $("pick").hidden = !!cam || stage === "play"; }

  function put(x, y) {
    if (!tool) return;
    if (tool === "rub") { const p = pieces.map(p => [Math.hypot(p.x - x, p.y - y), p]).sort((a, b) => a[0] - b[0])[0]; if (p && p[0] < size()) { pieces.splice(pieces.indexOf(p[1]), 1); snd.play("put"); if (!one("cat") || !one("star")) pick(one("cat") ? "star" : "cat"); } return; }
    const i = R.snap(m, x, y); if (i < 0) { say("Tap on a road inside your maze."); return; }
    const other = one(tool === "cat" ? "star" : "cat");
    if ((tool === "cat" || tool === "star") && other && far(i, other.i) < m.width) { say("A bit farther apart."); return; }
    if (tool === "cat" || tool === "star") pieces = pieces.filter(p => p.type !== tool);
    const [px, py] = at(i); pieces.push({ type: tool, x: px, y: py, i }); snd.play("put"); paint = null;
    if (tool === "cat") pick(one("star") ? null : "star"); else if (tool === "star") pick(null);
    wake();
  }

  // ---- playing
  function start() {
    show = paint = null; stage = "play"; const open = m.open.slice(), doors = pieces.filter(p => p.type === "door");
    for (const p of doors) { // a door fills its own road only, not the road behind the wall
      const near = R.toward ? walkOut(p.i, m.width * .75) : []; p.fill = near; for (const i of near) open[i] = 0;
    }
    run = { trail: [one("cat").i], pos: one("cat").i, coat: runs.length % 4, got: new Set(), why: [], safe: 0, moving: false, sinceStep: 0, t0: performance.now(), board: Object.assign({}, m, { open }) };
    for (const i of doors.flatMap(p => p.fill)) if (far(i, run.pos) < 3) open[i] = 1;
    for (const p of pieces) if (p.type === "ghost") p.road = patrol(p.i);
    toGoal = R.flood(m, one("star").i); bars(); say("Drag the cat to the star!"); view.scrollIntoView({ block: "nearest" }); wake();
  }
  function walkOut(from, reach) { const seen = new Map([[from, 0]]), q = [from]; for (let a = 0; a < q.length; a++) { const i = q[a], d = seen.get(i); if (d >= reach) continue; const x = i % m.w; for (const n of [x ? i - 1 : -1, x < m.w - 1 ? i + 1 : -1, i - m.w, i + m.w]) if (n >= 0 && n < m.open.length && m.open[n] && !seen.has(n)) { seen.set(n, d + 1); q.push(n); } } return q; }
  function patrol(from) { const area = walkOut(from, Math.round(m.width * 2.6)), end = area[area.length - 1], [x, y] = at(end), a = R.toward(m, from, x, y, 2e3); return a.length ? [from, ...a] : [from]; }
  function ghostAt(p, now) { const L = p.road.length, k = ((now - run.t0) * .045) % (2 * L); return p.road[Math.min(L - 1, Math.floor(k < L ? k : 2 * L - k - .001))]; }
  function step(now, dt) {
    run.moving = false;
    if (finger) {
      const way = R.toward(run.board, run.pos, finger[0], finger[1], Math.round(m.width * 3)), n = Math.min(way.length, Math.ceil(dt * Math.max(.24, m.width / 130)));
      for (let k = 0; k < n; k++) { run.trail.push(way[k]); run.pos = way[k]; }
      if (n > 1) { run.moving = true; run.sinceStep += n; if (run.sinceStep > 26) { run.sinceStep = 0; snd.play("paw"); } }
    }
    const reach = m.width * .55;
    for (const p of pieces) {
      if (run.got.has(p)) continue;
      if (p.type === "treat" && far(run.pos, p.i) < reach) { run.got.add(p); run.why.push(p.i); snd.play("treat"); say("Yum!"); }
      else if (p.type === "key" && far(run.pos, p.i) < reach) { run.got.add(p); run.why.push(p.i); for (const d of pieces) if (d.type === "door") { run.got.add(d); for (const i of d.fill) run.board.open[i] = m.open[i]; } snd.play("key"); say("Click! The doors are open."); }
      else if (p.type === "ghost" && now > run.safe && far(run.pos, ghostAt(p, now)) < reach) { run.why.push(run.pos); back(m.width * 3.5); run.safe = now + 1400; snd.play("ghost"); say("Boo!"); }
      else if (p.type === "star" && far(run.pos, p.i) < reach) { snd.play("win"); finish(true); return; }
    }
  }
  function back(n) { const k = Math.max(0, run.trail.length - 1 - Math.round(n)); for (let j = run.trail.length - 2; j >= k; j--) run.trail.push(run.trail[j]); run.pos = run.trail[run.trail.length - 1]; }
  // Turning back after a fish, a key or a ghost is not being fooled.
  function finish(won) { finger = null; if (run.trail.length > 2) runs.push({ trail: run.trail, coat: run.coat, won, fooled: R.fooled(m, run.trail, toGoal).filter(i => !run.why.some(j => far(i, j) < m.width * 1.2)) }); runs = runs.slice(-4); run = null; stage = "after"; bars(); watch(); }

  // ---- watch them get lost: every player's walk, twice through, then the marks stay
  function watch() { paint = null; if (!runs.length) { build(); return; } const long = Math.max(...runs.map(r => r.trail.length)); show = { on: true, k: 0, long, round: 0, rate: Math.max(.16, long / 7000), rang: new Set(), hold: 900 }; say(runs[runs.length - 1].won ? "The cat made it! Now watch…" : "Good try! Now watch…"); wake(); }
  function moveShow(dt) {
    if (!show.on) return;
    if (show.k < show.long) { show.k = Math.min(show.long, show.k + show.rate * dt); return; }
    show.hold -= dt; if (show.hold > 0) return;
    if (++show.round < 2) { show.k = 0; show.hold = 900; show.rang.clear(); return; }
    show.on = false; const n = runs.some(r => r.fooled.length);
    say(n ? "You fooled them at the “?” Which trick did that?" : "No wrong roads that time. Where could you hide a fib?");
  }
  function drawShow(now, s) {
    for (const p of pieces) if (p.type !== "cat" && p.type !== "ghost") sprite(p.type, p.x, p.y, s * .9);
    runs.forEach(r => paws(r.trail, Math.min(r.trail.length, show.k), r.coat, .7));
    const marks = [];
    runs.forEach(r => { let from = 0; r.fooled.forEach(i => { const k = r.trail.indexOf(i, from); from = Math.max(from, k); if (show.k < k) return; if (!show.rang.has(r.coat + ":" + k)) { show.rang.add(r.coat + ":" + k); snd.play("fooled"); } if (!marks.some(j => far(i, j) < m.width * .8)) marks.push(i); }); });
    runs.forEach(r => { const k = Math.min(r.trail.length - 1, Math.floor(show.k)), [x, y] = at(r.trail[k]), go = show.on && k < r.trail.length - 1; sprite("cat", x, y - (go ? Math.abs(Math.sin(now / 70)) * s * .13 : 0), s, r.coat, go ? Math.sin(now / 90) * .14 : 0); });
    marks.forEach(i => { const [x, y] = at(i); bubble(x, y - s * .3, "?", Math.max(16, s * .6)); });
  }

  // ---- pour paint: shows everywhere the cat could go
  function pour() { const d = R.flood(m, one("cat").i); let end = 0; for (const v of d) if (v > end) end = v; paint = { d, to: 0, end: end + 30, rate: Math.max(.12, end / 3800) }; say("Here it comes…"); wake(); }
  function painted() { const s = one("star"); say(s && paint.d[s.i] >= 0 ? "The paint found every road. Any surprises?" : "The paint can't reach the star. A trick? Or a wall to rub out?"); }

  // ---- fingers
  const point = e => { const b = view.getBoundingClientRect(), k = view.clientLeft; return [(e.clientX - b.left - k) / view.clientWidth * view.width, (e.clientY - b.top - k) / view.clientHeight * view.height]; };
  view.addEventListener("pointerdown", e => { if (!m || cam) return; const p = point(e); if (stage === "build") put(...p); else if (stage === "play") { try { view.setPointerCapture(e.pointerId); } catch (x) { /* already lifted */ } finger = p; } });
  view.addEventListener("pointermove", e => { if (finger) finger = point(e); });
  ["pointerup", "pointercancel"].forEach(n => view.addEventListener(n, () => { finger = null; }));

  // ---- buttons
  $("tray").innerHTML = ["cat", "star", "treat", "ghost", "key", "door"].map(t => `<button data-t="${t}" aria-label="${{ cat: "Cat", star: "Star", treat: "Fish", ghost: "Ghost", key: "Key", door: "Door" }[t]}">${A.svg(t)}</button>`).join("") + `<button data-t="rub" aria-label="Take off">🧽</button>`;
  $("tray").onclick = e => { const b = e.target.closest("button"); if (b) { paint = null; pick(tool === b.dataset.t ? null : b.dataset.t); } };
  $("go").onclick = start; $("next").onclick = start; $("again").onclick = watch; $("change").onclick = build; $("giveup").onclick = () => finish(false); $("undo").onclick = () => { if (run) back(m.width * 3); };
  $("pour").onclick = () => { if (one("cat")) pour(); };
  $("keep").onclick = () => { $("nameRow").hidden = !$("nameRow").hidden; if (!$("nameRow").hidden) { $("mazeName").value = entry ? entry.name : ""; $("mazeName").focus(); } };
  $("nameRow").onsubmit = e => { e.preventDefault(); const it = { id: entry ? entry.id : String(Date.now()), name: $("mazeName").value.trim() || "No name yet", date: entry ? entry.date : new Date().toISOString().slice(0, 10), img: entry ? entry.img : pic.toDataURL("image/jpeg", .86), w: pic.width, h: pic.height, pieces: pieces.map(p => ({ type: p.type, x: p.x, y: p.y })) };
    if (FMZShelf.keep(it)) { entry = it; $("nameRow").hidden = true; snd.play("treat"); say("It's on your shelf!"); } else say("The shelf is full. Take one off first."); };
  $("gap").oninput = () => { gap = +$("gap").value; $("gapN").textContent = gap; if (pic && !cam) readAgain(pieces); };
  $("inkOn").onchange = () => { showInk = $("inkOn").checked; draw(performance.now()); };
  const test = o => { stopLive(); const t = FMZTest.make(o), cv = document.createElement("canvas"); cv.width = t.w; cv.height = t.h; cv.getContext("2d").putImageData(new ImageData(t.px, t.w, t.h), 0, 0); FMZUI.close(); adopt(cv); };
  $("test").onclick = () => test({ pieces: true }); $("test2").onclick = () => test({ curvy: true, candy: false });
  $("file").onclick = () => $("input").click();
  $("input").onchange = () => { const f = $("input").files[0]; $("input").value = ""; if (!f) return; const url = URL.createObjectURL(f); load(url, null, () => URL.revokeObjectURL(url)); };
  function load(src, kept, done) { const im = new Image(); im.onload = () => { const cv = shrink(im, im.naturalWidth, im.naturalHeight, document.createElement("canvas"), LONG); if (done) done(); adopt(cv, kept); }; im.onerror = () => { if (done) done(); say("I can't open that picture. Try another."); log("Picture did not open"); }; im.src = src; }

  // ---- live camera, the way Felix skittles does it: read a few times a second; Snap keeps the frame. Candies turn into pieces as you look.
  let cam = null, tries = 0;
  $("live").onclick = () => {
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { say("No camera here. Use Photo."); return; }
    const mine = ++tries; say("Opening the camera…");
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }).then(s => {
      if (mine !== tries) { s.getTracks().forEach(t => t.stop()); return; }
      cam = { s, t: 0, f: document.createElement("canvas") }; run = show = paint = null; finger = null; stage = "none"; $("video").srcObject = s; $("video").play().catch(e => log("Video: " + e.message));
      bars(); $("liveRow").hidden = false; $("snap").disabled = true; say("Hold me flat over your maze."); look();
    }).catch(e => { say("The camera did not open. Use Photo."); log("Camera: " + e.name + " " + e.message); });
  };
  function look() {
    if (!cam) return; const v = $("video");
    if (v.videoWidth) {
      const f = shrink(v, v.videoWidth, v.videoHeight, cam.f, LONG), small = shrink(f, f.width, f.height, document.createElement("canvas"), 480), r = R.read(pixels(small), small.width, small.height, { gap }), k = f.width / small.width;
      m = Object.assign(r, {}); view.width = small.width; view.height = small.height; c.drawImage(f, 0, 0, small.width, small.height); wash(i => r.ink[i] && [106, 90, 205, 255]); view.style.setProperty("--r", view.width / view.height);
      r.candies.forEach(p => sprite(p.type, p.x, p.y, Math.max(26, size()))); cam.k = k; $("snap").disabled = false;
      say(r.found ? "I see your lines! Press Snap." : "Hold me flat over your maze.");
    }
    cam.t = setTimeout(look, 150);
  }
  function stopLive() { tries++; if (!cam) return; clearTimeout(cam.t); cam.s.getTracks().forEach(t => t.stop()); $("video").srcObject = null; cam = null; $("liveRow").hidden = true; }
  function leave() { stopLive(); if (pic) { view.width = pic.width; view.height = pic.height; const p = pieces; readAgain(p); } else { m = null; view.width = 640; view.height = 440; stage = "none"; bars(); say(IDLE); draw(0); } }
  $("stop").onclick = leave; $("snap").onclick = () => { if (!cam) return; const f = cam.f; stopLive(); snd.play("put"); adopt(f); };
  addEventListener("pagehide", stopLive); document.addEventListener("visibilitychange", () => { if (document.hidden && cam) leave(); });

  bars(); draw(0); const kept = FMZShelf.get(location.hash.slice(1)); if (kept) load(kept.img, kept); else say(IDLE);
})();
