/* Gear, opt-in errors, version. */
(function () {
  "use strict";
  const VERSION = "2.4.0", errors = [], $ = id => document.getElementById(id);
  const gear = document.createElement("button"); gear.className = "gear"; gear.textContent = "⚙️"; gear.setAttribute("aria-label", "Settings"); gear.setAttribute("aria-expanded", "false");
  const drawer = document.createElement("div"); drawer.className = "drawer"; drawer.hidden = true;
  drawer.innerHTML = `<div id="extra"></div><label><input type="checkbox" id="showErr"> Show errors</label><p>Felix Maze ${VERSION}. Photos never leave this device. Only mazes you keep are saved, in this browser.</p>`;
  const box = document.createElement("div"); box.id = "errors"; box.hidden = true;
  document.body.append(box, gear, drawer);
  const show = () => { box.hidden = !$("showErr").checked; box.textContent = errors.length ? errors.join("\n") : "No errors."; };
  const close = () => { drawer.hidden = true; gear.setAttribute("aria-expanded", "false"); };
  gear.onclick = () => { drawer.hidden = !drawer.hidden; gear.setAttribute("aria-expanded", String(!drawer.hidden)); };
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  $("showErr").onchange = show;
  const logError = m => { errors.push(String(m)); show(); };
  addEventListener("error", e => logError(e.message)); addEventListener("unhandledrejection", e => logError(e.reason));
  window.FMZUI = { logError, extra: $("extra"), close };
})();
