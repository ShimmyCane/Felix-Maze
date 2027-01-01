/* Small sounds made in the page. Wakes on finger-up as well as tap, and asks for playback, or an iPhone stays silent. */
(function () {
  "use strict";
  let ac = null, on = true; try { on = localStorage.getItem("fmz2.sound") !== "off"; } catch (e) { /* private window */ }
  const wake = () => { try { if (navigator.audioSession) navigator.audioSession.type = "playback"; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); } catch (e) { FMZUI.logError("Sound: " + e.message); } };
  ["touchend", "pointerup", "click", "keydown"].forEach(n => addEventListener(n, wake, { passive: true }));
  function note(f, at, len, vol, kind, to) {
    if (!on || !ac || ac.state !== "running") return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = kind || "triangle"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len);
  }
  const S = {
    paw: () => note(170 + Math.random() * 50, 0, .05, .06, "sine"), put: () => note(420, 0, .09, .16),
    treat: () => [660, 880, 1175].forEach((f, i) => note(f, i * .06, .16, .15)), ghost: () => note(520, 0, .45, .2, "sine", 130),
    key: () => [1320, 1760].forEach((f, i) => note(f, i * .08, .2, .12)), fooled: () => { note(330, 0, .16, .14); note(247, .15, .28, .14); },
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .11, .3, .17))
  };
  window.FMZSound = { play: n => S[n] && S[n](), get on() { return on; }, set on(v) { on = v; try { localStorage.setItem("fmz2.sound", v ? "on" : "off"); } catch (e) { /* not saved */ } } };
})();
