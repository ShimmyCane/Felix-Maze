/* node tests/reader_test.js : the photo reader on drawn stand-ins (not real pencil photos). */
const R = require("../js/reader.js"), T = require("../js/testdrawing.js"), assert = require("assert");
const go = (o, opt) => { const t = T.make(o), m = R.read(t.px, t.w, t.h, opt); return m; };
const way = m => { const s = R.snap(m, 100, 90), g = R.snap(m, 545, 385); assert(s >= 0 && g >= 0, "start or goal not on a path"); return R.flood(m, s)[g]; };
const tests = {
  "finds the candies"() { const m = go({ pieces: true }), at = (t, x, y) => assert(m.candies.some(c => c.type === t && Math.hypot(c.x - x, c.y - y) < 3), "no " + t); at("cat", 100, 90); at("star", 545, 385); at("treat", 190, 90); at("ghost", 365, 380); assert.strictEqual(m.candies.length, 4); },
  "light pencil, curvy walls"() { const m = go({ curvy: true, candy: false }), f = R.flood(m, R.snap(m, 536, 262)); assert(f[R.snap(m, 320, 240)] > 600); assert(f[240 * m.w + 8] < 0, "leaks outside"); },
  "knows where a walker was fooled"() { const m = go(), a = R.snap(m, 100, 90), g = R.flood(m, R.snap(m, 545, 385)); let i = a; const walk = [a]; for (const [x, y] of [[100, 240], [195, 240], [195, 160], [195, 380], [105, 380], [105, 320], [105, 380], [365, 380]]) for (let k = 0; k < 9; k++) { const w = R.toward(m, i, x, y, 60); walk.push(...w); if (w.length) i = w[w.length - 1]; } const f = R.fooled(m, walk, g); assert.strictEqual(f.length, 1, "got " + f.map(i => i % m.w + "," + ((i / m.w) | 0))); const s = [[100, 240], [195, 240], [195, 380], [365, 380]]; let j = a; const direct = [a]; for (const [x, y] of s) for (let k = 0; k < 9; k++) { const w = R.toward(m, j, x, y, 60); direct.push(...w); if (w.length) j = w[w.length - 1]; } assert.strictEqual(R.fooled(m, direct, g).length, 0); },
  "no candies, no guess"() { const m = go({ candy: false }); assert(!m.candies.length); },
  "way through, under a strong shadow"() { const n = way(go()); assert(n > 700, "too short: " + n); },
  "same way without shadow"() { const a = way(go()), b = way(go({ shade: false, noise: 0 })); assert(a > 0 && b > 0 && Math.abs(a - b) < 40, a + " " + b); },
  "a drawn block means no way"() { assert.strictEqual(way(go({ blocked: true })), -1); },
  "a tiny pencil gap is not a door"() { const a = way(go()), b = way(go({ gapAt: [500, 250, 3] }, { gap: 8 })); assert(a > 0 && b > 0 && Math.abs(a - b) < 60, a + " " + b); },
  "a real hole is a shortcut"() { const a = way(go()), b = way(go({ gapAt: [500, 250, 40] })); assert(b > 0 && b < a - 100, a + " " + b); },
  "the cat cannot walk around the outside"() { const m = go(), f = R.flood(m, R.snap(m, 100, 90)); for (const [x, y] of [[20, 240], [320, 20], [620, 240], [320, 460]]) assert(f[y * m.w + x] < 0, x + "," + y); },
  "a finger never pulls the cat through a wall"() { const m = go(), s = R.snap(m, 100, 150), w = R.toward(m, s, 200, 150, 60); for (const i of w) assert(!m.ink[i] && i % m.w < 140); },
  "a blank page has no maze"() { const px = new Uint8ClampedArray(640 * 480 * 4).fill(240); assert.strictEqual(R.read(px, 640, 480).found, 0); }
};
let bad = 0; for (const k in tests) try { tests[k](); console.log("ok   " + k); } catch (e) { bad++; console.log("FAIL " + k + ": " + e.message); }
process.exit(bad ? 1 : 0);
