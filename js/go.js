/* Six mazes to solve on the go: on screen with a finger, or on paper. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), G = window.FMZGo, NS = "http://www.w3.org/2000/svg", KEY = "fmz2.go.";
  const svg = (m, way) => `<svg viewBox="20 130 1060 690" xmlns="${NS}" role="img" aria-label="${m.name}">${m.art}${way ? `<path class="way" d="${m.way}" fill="none" stroke="#e0604a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>` : ""}</svg>`;
  const sheet = m => `<section class="sheet"><div class="top2"><b>${m.name}</b><br>${m.rule}</div>${svg(m)}<div class="foot"><span>${m.about}</span><span>Felix Maze</span></div></section>`;
  const answers = () => `<section class="sheet"><div class="top2"><b>Answers</b> (for a grown-up's pocket)</div><div class="keys">${G.map(m => `<div>${m.name}${svg(m, true)}</div>`).join("")}</div></section>`;
  FMZUI.extra.innerHTML = `<label><input type="checkbox" id="way"> Show the way (for grown-ups)</label>`;
  let now = null, lines = [], pen = null;

  $("cards").innerHTML = G.map(m => `<a href="#${m.id}">${svg(m)}<b>${m.name}</b></a>`).join("");
  const store = () => { try { localStorage.setItem(KEY + now.id, JSON.stringify(lines)); } catch (e) { FMZUI.logError("Lines not saved: " + e.message); } };
  const d = l => "M" + l.map(p => p.join(" ")).join("L") + (l.length === 1 ? "h.1" : "");
  function ink() { const g = $("page").querySelector(".ink"); g.innerHTML = lines.map(l => `<path d="${d(l)}"/>`).join(""); $("undo").disabled = $("clear").disabled = !lines.length; }
  function route() {
    now = G.find(m => m.id === location.hash.slice(1)) || null; $("list").hidden = !!now; $("one").hidden = !now; document.querySelector("h1").textContent = now ? now.name : "Mazes to go"; $("home").setAttribute("href", now ? "#" : "index.html");
    pen = null; if (!now) return;
    $("rule").textContent = now.rule; $("about").textContent = now.about; $("steal").href = "tricks.html#" + now.trick; $("page").innerHTML = svg(now, $("way").checked);
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "ink"); g.setAttribute("fill", "none"); g.setAttribute("stroke", "#3f78d8"); g.setAttribute("stroke-width", "9"); g.setAttribute("stroke-linecap", "round"); g.setAttribute("stroke-linejoin", "round"); g.setAttribute("opacity", ".6"); $("page").firstChild.append(g);
    try { lines = JSON.parse(localStorage.getItem(KEY + now.id)) || []; } catch (e) { lines = []; } ink(); scrollTo(0, 0);
  }
  const at = e => { const b = $("page").firstChild.getBoundingClientRect(); return [+(20 + (e.clientX - b.left) / b.width * 1060).toFixed(1), +(130 + (e.clientY - b.top) / b.height * 690).toFixed(1)]; };
  const fingers = new Set();
  $("page").addEventListener("pointerdown", e => { fingers.add(e.pointerId); if (fingers.size > 1) { if (pen != null) { lines.pop(); pen = null; ink(); } return; } pen = e.pointerId; try { $("page").setPointerCapture(pen); } catch (x) { /* already lifted */ } lines.push([at(e)]); ink(); });
  $("page").addEventListener("pointermove", e => { if (e.pointerId !== pen) return; const l = lines[lines.length - 1], p = at(e), q = l[l.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 3) return; l.push(p); $("page").querySelector(".ink").lastChild.setAttribute("d", d(l)); });
  const up = e => { fingers.delete(e.pointerId); if (e.pointerId === pen) { pen = null; store(); ink(); } };
  addEventListener("pointerup", up); addEventListener("pointercancel", up); // pinching with two fingers zooms instead of drawing
  $("undo").onclick = () => { lines.pop(); store(); ink(); }; $("clear").onclick = () => { lines = []; store(); ink(); };
  $("way").onchange = () => { if (now) route(); };
  const go = html => { $("pages").innerHTML = html; print(); };
  $("all").onclick = () => go(G.map(sheet).join("") + answers()); $("print").onclick = () => go(sheet(now));
  window.FMZPrintAll = () => { $("pages").innerHTML = G.map(sheet).join("") + answers(); };
  addEventListener("hashchange", route); route();
})();
