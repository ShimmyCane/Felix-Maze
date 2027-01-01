/* Felix's own mazes, kept in this browser only. */
(function () {
  "use strict";
  const KEY = "fmz2.shelf";
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { FMZUI.logError("Shelf: " + e.message); return []; } };
  const save = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { FMZUI.logError("Shelf: " + e.message); return false; } };
  window.FMZShelf = { all, get: id => all().find(m => m.id === id),
    keep: m => { const a = all(), i = a.findIndex(x => x.id === m.id); if (i < 0) a.unshift(m); else a[i] = m; return save(a); },
    drop: id => save(all().filter(m => m.id !== id)) };
})();
