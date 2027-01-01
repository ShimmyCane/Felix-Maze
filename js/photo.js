/* Photo or camera -> Felix's own drawing becomes the board. The drawing is never changed or fixed. Nothing leaves the device. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), R = window.FMZReader, log = FMZUI.logError, view = $("view"), c = view.getContext("2d");
  const LONG = 720, IDLE = "Draw a maze on paper with a dark pen. Then show it to me.";
  const ASKS = ["Where did the cat stop to think?", "What was the sneakiest part?", "What would make it trickier?", "Who should try it next?", "Was there a way in you did not plan?"];
  let pic = null, m = null, cat = -1, goal = -1, trail = [], stage = "none", reach = null, asked = 0, gap = 4, showInk = false;
  const say = t => { $("say").textContent = t; };

  FMZUI.extra.innerHTML = `<label>Close small gaps in walls: <b id="gapN">4</b><input type="range" id="gap" min="0" max="16" step="2" value="4"></label>
    <label><input type="checkbox" id="inkOn"> Show the lines I can see</label>
    <p>Candy trick: a green Skittle on the start and a red one on the finish are found by themselves.</p>
    <button class="btn" id="test">Load a test drawing</button><p>The test drawing is for checking the page, not one to copy.</p>`;

  function draw() {
    if (!pic) { c.fillStyle = "#fff"; c.fillRect(0, 0, view.width, view.height); return; }
    c.drawImage(pic, 0, 0);
    if (reach || showInk) tint();
    const r = Math.max(9, Math.min(17, m ? m.width * .42 : 12)), at = i => [i % m.w, (i / m.w) | 0];
    if (trail.length > 1) { c.beginPath(); trail.forEach((i, k) => c[k ? "lineTo" : "moveTo"](...at(i))); c.lineWidth = Math.max(4, r * .55); c.lineJoin = c.lineCap = "round"; c.strokeStyle = "rgba(224,96,74,.6)"; c.stroke(); }
    c.textAlign = "center"; c.textBaseline = "middle";
    const badge = (i, icon, fill) => { const [x, y] = at(i); c.beginPath(); c.arc(x, y, r * 1.15, 0, 7); c.fillStyle = fill; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "#3b3248"; c.stroke(); c.font = r * 1.5 + "px sans-serif"; c.fillStyle = "#000"; c.fillText(icon, x, y + 1); };
    if (goal >= 0) badge(goal, "⭐", "#fff");
    if (cat >= 0) badge(cat, "🐱", "#ffe58f");
  }
  function tint() {
    const im = c.getImageData(0, 0, m.w, m.h), a = im.data;
    const mix = (i, r, g, b, k) => { a[i * 4] += (r - a[i * 4]) * k; a[i * 4 + 1] += (g - a[i * 4 + 1]) * k; a[i * 4 + 2] += (b - a[i * 4 + 2]) * k; };
    for (let i = 0; i < m.ink.length; i++) { if (showInk && m.ink[i]) mix(i, 106, 90, 205, .9); else if (reach && reach[i] >= 0) mix(i, 110, 220, 170, .55); }
    c.putImageData(im, 0, 0);
  }
  const pixels = cv => cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height).data;
  function shrink(src, sw, sh, cv, long) { const k = Math.min(1, long / Math.max(sw, sh)); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k); cv.getContext("2d", { willReadFrequently: true }).drawImage(src, 0, 0, cv.width, cv.height); return cv; }

  // ---- a picture arrives
  function adopt(cv) {
    pic = cv; view.width = cv.width; view.height = cv.height; readAgain();
  }
  function readAgain() {
    m = R.read(pixels(pic), pic.width, pic.height, { gap });
    cat = goal = -1; trail = []; setReach(false);
    if (!m.found) { stage = "none"; $("play").hidden = true; say("I can't see any lines. Try more light, or a darker pen."); draw(); return; }
    if (m.start && m.goal) { cat = R.snap(m, m.start.x, m.start.y); goal = R.snap(m, m.goal.x, m.goal.y); }
    if (cat >= 0 && goal >= 0) ready(); else place();
  }
  function place() { cat = goal = -1; trail = []; setReach(false); stage = "start"; $("play").hidden = true; say("Tap where the cat starts."); draw(); }
  function ready() { trail = [cat]; stage = "play"; $("play").hidden = false; say("Drag the cat to the star."); draw(); }

  // ---- fingers
  let finger = null, raf = 0;
  const point = e => { const b = view.getBoundingClientRect(), e3 = view.clientLeft; return [(e.clientX - b.left - e3) / view.clientWidth * view.width, (e.clientY - b.top - e3) / view.clientHeight * view.height]; };
  view.addEventListener("pointerdown", e => {
    if (!m || cam) return; const [x, y] = point(e);
    if (stage === "start" || stage === "goal") {
      const i = R.snap(m, x, y); if (i < 0) { say("Tap on a white path inside your maze."); return; }
      if (stage === "start") { cat = i; stage = "goal"; say("Now tap the finish."); draw(); }
      else if (Math.hypot(i % m.w - cat % m.w, ((i / m.w) | 0) - ((cat / m.w) | 0)) < m.width) say("Put the finish a bit farther away.");
      else { goal = i; ready(); }
      return;
    }
    if (stage !== "play") return;
    try { view.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that already left */ }
    finger = [x, y]; if (!raf) raf = requestAnimationFrame(walk);
  });
  view.addEventListener("pointermove", e => { if (finger) finger = point(e); });
  ["pointerup", "pointercancel"].forEach(n => view.addEventListener(n, () => { finger = null; }));
  function walk() {
    raf = 0; if (!finger || stage !== "play") return;
    const way = R.toward(m, cat, finger[0], finger[1], Math.round(Math.max(18, m.width)));
    if (way.length) {
      for (const i of way) { trail.push(i); cat = i; if (Math.hypot(i % m.w - goal % m.w, ((i / m.w) | 0) - ((goal / m.w) | 0)) < m.width * .4) return win(); }
      draw();
    }
    raf = requestAnimationFrame(walk);
  }
  function win() { stage = "won"; finger = null; cat = goal; trail.push(goal); draw(); say("The cat made it! " + ASKS[asked++ % ASKS.length]); }

  // ---- buttons
  $("undo").onclick = () => { if (trail.length < 2) return; trail.length = Math.max(1, trail.length - Math.round(m.width * 3)); cat = trail[trail.length - 1]; stage = "play"; draw(); };
  $("again").onclick = () => { cat = trail[0]; ready(); };
  $("move").onclick = place;
  function setReach(on) { reach = on ? R.flood(m, trail[0]) : null; $("where").classList.toggle("on", on); $("where").setAttribute("aria-pressed", String(on)); }
  $("where").onclick = () => {
    setReach(!reach); draw();
    if (reach) say(reach[goal] >= 0 ? "Green is everywhere the cat can go. Any surprises?" : "The green never gets to the star. A trick, or a wall to rub out?");
    else if (stage === "play") say("Drag the cat to the star.");
  };
  $("gap").oninput = () => { gap = +$("gap").value; $("gapN").textContent = gap; if (pic) readAgain(); };
  $("inkOn").onchange = () => { showInk = $("inkOn").checked; draw(); };
  $("test").onclick = () => { stopLive(); const t = FMZTest.make(), cv = document.createElement("canvas"); cv.width = t.w; cv.height = t.h; cv.getContext("2d").putImageData(new ImageData(t.px, t.w, t.h), 0, 0); FMZUI.close(); adopt(cv); };
  $("file").onclick = () => $("input").click();
  $("input").onchange = () => {
    const f = $("input").files[0]; $("input").value = ""; if (!f) return;
    const im = new Image(), url = URL.createObjectURL(f);
    im.onload = () => { URL.revokeObjectURL(url); adopt(shrink(im, im.naturalWidth, im.naturalHeight, document.createElement("canvas"), LONG)); };
    im.onerror = () => { URL.revokeObjectURL(url); say("I can't open that picture. Try another."); log("Photo did not open: " + f.type); };
    im.src = url;
  };

  // ---- live camera, the way Felix skittles does it: read a few times a second, Snap keeps the frame
  let cam = null, tries = 0;
  $("live").onclick = () => {
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { say("No camera here. Use Photo."); return; }
    const mine = ++tries; say("Opening the camera…");
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }).then(s => {
      if (mine !== tries) { s.getTracks().forEach(t => t.stop()); return; }
      cam = { s, t: 0, f: document.createElement("canvas") }; $("video").srcObject = s; $("video").play().catch(e => log("Video: " + e.message));
      $("pick").hidden = true; $("play").hidden = true; $("liveRow").hidden = false; $("snap").disabled = true; say("Hold me flat over your maze. Snap when the lines turn purple."); look();
    }).catch(e => { say("The camera did not open. Use Photo."); log("Camera: " + e.name + " " + e.message); });
  };
  function look() {
    if (!cam) return; const v = $("video");
    if (v.videoWidth) {
      const f = shrink(v, v.videoWidth, v.videoHeight, cam.f, LONG), ink = R.read(pixels(f), f.width, f.height, { gap }).ink;
      view.width = f.width; view.height = f.height; c.drawImage(f, 0, 0);
      const im = c.getImageData(0, 0, f.width, f.height); for (let i = 0; i < ink.length; i++) if (ink[i]) { im.data[i * 4] = 106; im.data[i * 4 + 1] = 90; im.data[i * 4 + 2] = 205; } c.putImageData(im, 0, 0);
      $("snap").disabled = false;
    }
    cam.t = setTimeout(look, 180);
  }
  function stopLive() { tries++; if (!cam) return; clearTimeout(cam.t); cam.s.getTracks().forEach(t => t.stop()); $("video").srcObject = null; cam = null; $("pick").hidden = false; $("liveRow").hidden = true; }
  function leave() { stopLive(); if (pic) { view.width = pic.width; view.height = pic.height; $("play").hidden = stage !== "play" && stage !== "won"; say(stage === "start" ? "Tap where the cat starts." : stage === "goal" ? "Now tap the finish." : "Drag the cat to the star."); } else { view.width = 640; view.height = 440; say(IDLE); } draw(); }
  $("stop").onclick = leave;
  $("snap").onclick = () => { if (!cam) return; const f = cam.f; stopLive(); adopt(f); };
  addEventListener("pagehide", stopLive); document.addEventListener("visibilitychange", () => { if (document.hidden && cam) leave(); });
  draw();
})();
