/* A wobbly stand-in photo for testing when there is no real drawing. For grown-ups (in the gear) and for tests: never shown to Felix as a maze to copy.
   make({gapAt, blocked, shade, noise}) -> { w, h, px } in RGBA. */
(function (root) {
  "use strict";
  // a rectangle outline with a door at the top left and the bottom right, and a few inside walls
  const LINES = [
    [140, 60, 580, 60], [580, 60, 580, 350], [60, 420, 510, 420], [60, 60, 60, 420], [580, 350, 580, 420],
    [140, 60, 140, 200], [140, 200, 240, 200], [60, 280, 150, 280], [150, 280, 150, 350], [240, 130, 240, 340], [240, 340, 330, 340],
    [320, 60, 320, 260], [320, 260, 420, 260], [410, 130, 410, 260], [410, 130, 450, 130], [500, 130, 500, 340], [410, 340, 500, 340], [410, 340, 410, 420]
  ];
  function make(o) {
    o = o || {};
    const w = 640, h = 480, ink = new Uint8Array(w * h); let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const dot = (x, y, r) => { for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) if (Math.hypot(xx - x, yy - y) <= r && xx >= 0 && yy >= 0 && xx < w && yy < h) ink[yy * w + xx] = 1; };
    const line = (x0, y0, x1, y1) => {
      const n = Math.hypot(x1 - x0, y1 - y0), p = rnd() * 6;
      for (let t = 0; t <= n; t += .7) {
        const k = t / n, wob = Math.sin(t / 23 + p) * 2.2, x = x0 + (x1 - x0) * k + (y1 === y0 ? 0 : wob), y = y0 + (y1 - y0) * k + (x1 === x0 ? 0 : wob);
        if (o.gapAt && Math.hypot(x - o.gapAt[0], y - o.gapAt[1]) < o.gapAt[2] / 2) continue;
        dot(x, y, 1.9);
      }
    };
    LINES.forEach(l => line(...l));
    if (o.blocked) line(500, 340, 580, 340);
    const px = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, light = o.shade === false ? 1 : 1 - .45 * (x / w) - (x + y > 620 ? .12 : 0), n = (rnd() - .5) * (o.noise == null ? 10 : o.noise);
      const c = ink[i] ? [92, 90, 96] : [246, 242, 232];
      for (let k = 0; k < 3; k++) px[i * 4 + k] = c[k] * light + n; px[i * 4 + 3] = 255;
    }
    const sweet = (x, y, c) => { for (let yy = y - 11; yy <= y + 11; yy++) for (let xx = x - 11; xx <= x + 11; xx++) if (Math.hypot(xx - x, yy - y) <= 11) for (let k = 0; k < 3; k++) px[(yy * w + xx) * 4 + k] = c[k]; };
    if (o.candy !== false) { sweet(100, 90, [60, 160, 60]); sweet(545, 385, [200, 36, 44]); }
    return { w, h, px };
  }
  if (typeof module !== "undefined") module.exports = { make }; else root.FMZTest = { make };
})(this);
