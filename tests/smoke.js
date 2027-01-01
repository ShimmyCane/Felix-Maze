/* node tests/smoke.js [folder for screenshots] : the three pages at phone, tablet and laptop sizes, played by touch-style dragging, plus camera and print. */
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), assert = require("assert");
const root = "file://" + path.join(__dirname, "..") + "/", out = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  const errs = [];
  await Promise.all([[390, 844], [820, 1180], [1280, 800]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on("pageerror", e => errs.push(w + " " + e.message)); p.on("console", m => { if (m.type() === "error" && !/ERR_|Failed to load/.test(m.text())) errs.push(w + " " + m.text()); });
    await p.route(/^https?:/, r => r.abort());
    const shot = async n => { if (out) await p.screenshot({ path: path.join(out, n + "-" + w + ".png") }); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(over <= 0, n + " scrolls sideways at " + w); };
    await p.goto(root + "index.html"); await shot("home");
    await p.goto(root + "tricks.html"); await shot("tricks"); await p.click("[data-id=pool]"); await p.waitForSelector("#one:not([hidden])"); await shot("trick");
    if (w === 1280) { const pdf = await p.pdf({ preferCSSPageSize: true }); assert.strictEqual((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, 1, "print should be one page"); if (out) { await p.emulateMedia({ media: "print" }); await p.screenshot({ path: path.join(out, "print.png") }); await p.emulateMedia({ media: null }); } }
    await p.goto(root + "photo.html"); await shot("photo-empty");
    await p.click(".gear"); await shot("gear"); await p.click("#test"); await shot("photo-ready");
    const say = () => p.textContent("#say"); assert.match(await say(), /Drag the cat/);
    await p.click("#where"); assert.match(await say(), /Green/); await shot("where"); await p.click("#where");
    await p.locator("#view").scrollIntoViewIfNeeded();
    const at = async (x, y) => { const r = await p.evaluate(() => { const v = document.getElementById("view"), q = v.getBoundingClientRect(); return [q.left + 3, q.top + 3, v.clientWidth / v.width, v.clientHeight / v.height]; }); return [r[0] + x * r[2], r[1] + y * r[3]]; };
    const go = async pts => { await p.mouse.move(...await at(...pts[0])); await p.mouse.down(); for (const q of pts.slice(1)) { await p.mouse.move(...await at(...q), { steps: 12 }); await p.waitForTimeout(260); } await p.mouse.up(); };
    await go([[100, 90], [100, 240], [195, 240], [195, 380], [365, 380], [365, 300], [455, 300], [455, 160]]);
    await p.click("#undo"); await p.locator("#view").scrollIntoViewIfNeeded();
    await go([[455, 250], [455, 160], [475, 130], [475, 95], [540, 95], [540, 380]]);
    assert.match(await say(), /made it/, "did not reach the star at " + w); await shot("won");
    await p.click("#move"); assert.match(await say(), /starts/); await p.locator("#view").scrollIntoViewIfNeeded();
    await p.mouse.click(...await at(100, 150)); assert.match(await say(), /finish/); await p.mouse.click(...await at(540, 200)); assert.match(await say(), /Drag/);
    // the same drawing as a real image file
    const png = await p.evaluate(() => { const t = FMZTest.make({ blocked: true }), cv = document.createElement("canvas"); cv.width = t.w; cv.height = t.h; cv.getContext("2d").putImageData(new ImageData(t.px, t.w, t.h), 0, 0); return cv.toDataURL().split(",")[1]; });
    await p.setInputFiles("#input", { name: "m.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") }); await p.waitForTimeout(500);
    await p.click("#where"); assert.match(await say(), /never gets/); await shot("blocked");
    if (w === 820) { await p.click("#live"); await p.waitForFunction(() => !document.getElementById("snap").disabled, null, { timeout: 8000 }); await p.click("#stop"); assert(await p.isVisible("#pick")); await p.click("#live"); await p.waitForFunction(() => !document.getElementById("snap").disabled); await p.click("#snap"); assert(await p.isVisible("#pick")); }
    assert.strictEqual(await p.evaluate(() => { document.getElementById("showErr").click(); return document.getElementById("errors").textContent; }), "No errors.");
    console.log("ok " + w + " x " + h);
  }));
  await b.close(); assert.deepStrictEqual(errs, []); console.log("smoke passed, 0 errors");
})().catch(e => { console.error(e); process.exit(1); });
