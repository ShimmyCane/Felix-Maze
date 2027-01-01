/* Thirty-six mazes to solve on the go: on screen with a finger, or on paper. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), G = window.FMZGo, NS = "http://www.w3.org/2000/svg", KEY = "fmz2.go.";
  const svg = (m, way) => `<svg viewBox="20 130 1060 690" xmlns="${NS}" role="img" aria-label="${m.name}">${m.art}${way ? `<path class="way" d="${m.way}" fill="none" stroke="#e0604a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>` : ""}</svg>`;
  // the page template: title and serial on top, then the rule; at the bottom the serial, the title, where it comes from, and a blurb
  const sheet = m => `<section class="sheet go"><div class="head"><b>${m.name}</b><span>Felix Maze <i>#${m.code}</i></span></div><div class="do">${m.rule}</div>${svg(m)}<div class="blurb">Felix Maze #${m.code} · ${m.name} · ${m.from}<br>${m.about}</div></section>`;
  const answers = list => { let h = ""; for (let k = 0; k < list.length; k += 12) h += `<section class="sheet go"><div class="head"><b>Answers</b><span>for a grown-up's pocket</span></div><div class="keys">${list.slice(k, k + 12).map(m => `<div>#${m.code} ${m.name}${svg(m, true)}</div>`).join("")}</div></section>`; return h; };
  FMZUI.extra.innerHTML = `<label><input type="checkbox" id="way"> Show the way (for grown-ups)</label><label>Find a serial <input id="serial" size="8" placeholder="407" autocomplete="off"></label>`;
  const find = t => { t = t.replace("#", "").trim().toUpperCase(); return G.find(m => m.id.toUpperCase() === t || m.code === t || m.code.slice(4) === t) || null; };
  let now = null, lines = [], pen = null;

  $("cards").innerHTML = window.FMZKinds.map((k, n) => { const l = G.filter(m => m.kind === n); return l.length ? `<div class="kind"><h2>${k}</h2><button class="btn" data-kind="${n}">🖨️ Print ${l.length}</button></div><div class="gocards">${l.map(m => `<a href="#${m.code}">${svg(m)}<b>${m.name}</b><small>#${m.code}</small></a>`).join("")}</div>` : ""; }).join("");
  const store = () => { try { localStorage.setItem(KEY + now.id, JSON.stringify(lines)); } catch (e) { FMZUI.logError("Lines not saved: " + e.message); } };
  const d = l => "M" + l.map(p => p.join(" ")).join("L") + (l.length === 1 ? "h.1" : "");
  function ink() { const g = $("page").querySelector(".ink"); g.innerHTML = lines.map(l => `<path d="${d(l)}"/>`).join(""); $("undo").disabled = $("clear").disabled = !lines.length; }
  function route() {
    now = find(decodeURIComponent(location.hash)); $("list").hidden = !!now; $("one").hidden = !now; document.querySelector("h1").textContent = now ? now.name : "Mazes to go"; $("home").setAttribute("href", now ? "#" : "index.html");
    pen = null; if (!now) return;
    $("rule").textContent = now.rule; $("about").textContent = now.about; $("code").textContent = `#${now.code} · ${now.from}`; $("steal").href = "tricks.html#" + now.trick; $("page").innerHTML = svg(now, $("way").checked);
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
  $("all").onclick = () => go(G.map(sheet).join("")); $("keys").onclick = () => go(answers(G)); $("print").onclick = () => go(sheet(now));
  $("cards").onclick = e => { const b = e.target.closest("button"); if (b) go(G.filter(m => m.kind === +b.dataset.kind).map(sheet).join("")); };
  $("serial").onchange = () => { const m = find($("serial").value); if (m) location.hash = m.code; else FMZUI.logError("No maze with serial " + $("serial").value); };
  window.FMZPrintAll = keys => { $("pages").innerHTML = keys ? answers(G) : G.map(sheet).join(""); };
  addEventListener("hashchange", route); route();
})();
