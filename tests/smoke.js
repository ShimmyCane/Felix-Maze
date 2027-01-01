/* node tests/smoke.js [folder for screenshots] : every page at phone, tablet and laptop sizes, played by dragging, plus pieces, shelf, camera and print. */
const { chromium } = require("playwright"), path = require("path"), assert = require("assert");
const root = "file://" + path.join(__dirname, "..") + "/", out = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] }), errs = [];
  await Promise.all([[390, 844], [820, 1180], [1180, 820]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on("pageerror", e => errs.push(w + " " + e.message)); p.on("console", m => { if (m.type() === "error" && !/ERR_|Failed to load/.test(m.text())) errs.push(w + " " + m.text()); });
    p.on("dialog", d => d.accept()); await p.route(/^https?:/, r => r.abort());
    const shot = async n => { if (out) await p.screenshot({ path: path.join(out, n + "-" + w + ".png") }); assert(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + " scrolls sideways at " + w); };
    const says = re => p.waitForFunction(r => new RegExp(r).test(document.getElementById("say").textContent), re.source, { timeout: 25000 }).catch(async () => assert.fail(w + ": wanted " + re + ", got " + await p.textContent("#say")));
    const at = async (x, y) => { await p.locator("#view").scrollIntoViewIfNeeded(); const r = await p.evaluate(() => { const v = document.getElementById("view"), q = v.getBoundingClientRect(); return [q.left + 3, q.top + 3, v.clientWidth / v.width, v.clientHeight / v.height]; }); return [r[0] + x * r[2], r[1] + y * r[3]]; };
    const tap = async (x, y) => p.mouse.click(...await at(x, y));
    const go = async pts => { await p.mouse.move(...await at(...pts[0])); await p.mouse.down(); for (const q of pts.slice(1)) { await p.mouse.move(...await at(...q), { steps: 6 }); await p.waitForTimeout(600); } await p.mouse.up(); };
    await p.goto(root + "index.html"); await shot("home");
    await p.goto(root + "tricks.html"); await shot("tricks"); await p.click("[data-id=fib]"); await p.waitForSelector("#one:not([hidden])"); await p.waitForTimeout(3300); await shot("trick");
    await p.click("#dice"); await p.waitForSelector("#idea:not([hidden])"); await shot("dice");
    if (w === 1180) { const pdf = await p.pdf({ preferCSSPageSize: true }); assert.strictEqual((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, 1, "print should be one page"); }
    // lessons: every step, and the two you tap
    const tapCell = (x, y) => p.evaluate(([x, y]) => { const s = document.querySelector("#board svg"), q = new DOMPoint(x * 20, y * 20).matrixTransform(s.getScreenCTM()); s.dispatchEvent(new MouseEvent("click", { clientX: q.x, clientY: q.y, bubbles: true })); }, [x, y]);
    const tells = re => p.waitForFunction(r => new RegExp(r).test(document.getElementById("tell").textContent), re, { timeout: 25000 });
    for (const f of ["intro", "101"]) { await p.goto(root + f + ".html"); const n = await p.locator("#dots i").count(); for (let k = 1; k <= n; k++) { await p.waitForTimeout(250); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), f + k + " scrolls sideways"); if (k < n) await p.click("#next"); } assert(await p.isVisible("#links a")); }
    await p.goto(root + "101.html"); for (let r = 0; r < 2; r++) for (let y = 1; y < 11; y += 2) for (let x = 1; x < 19; x += 2) await tapCell(x, y); await tells("all"); await shot("hunt");
    const steps = async (f, k, re, n) => { await p.goto("about:blank"); await p.goto(root + f + ".html#" + k); await tells(re); await shot(n); };
    if (w === 1180) { await steps("101", 2, "works", "hand"); await steps("101", 3, "Ha", "isle"); await steps("101", 5, "Nothing", "loops"); } else if (w === 820) { await steps("101", 4, "There", "fill"); await steps("101", 6, "Rub", "build101"); } else { await steps("intro", 1, "Found", "intro1"); await steps("intro", 3, "Home", "thread"); }
    // mazes to go: draw, undo, keep the line, print
    await p.goto(root + "go.html"); await shot("go"); await p.click("#cards a[href='#423-401']"); await p.waitForSelector("#one:not([hidden])"); await p.click("#mode"); { const q = await p.locator("#page").boundingBox(); for (const dy of [0, 30]) { await p.mouse.move(q.x + 60, q.y + 60 + dy); await p.mouse.down(); await p.mouse.move(q.x + 160, q.y + 90 + dy, { steps: 5 }); await p.mouse.up(); } } await p.click("#undo"); await p.reload(); await p.click("#mode"); assert.strictEqual(await p.locator(".ink path").count(), 1); await shot("go-one"); await p.click("#clear"); assert.strictEqual(await p.locator(".ink path").count(), 0);
    await p.goto(root + "go.html#41b"); assert.strictEqual(await p.textContent("h1"), "Runaway Train"); await shot("go-train"); assert.strictEqual(await p.evaluate(() => new Set(FMZGo.map(m => m.code)).size), 36);
    if (w === 1180) for (const [k, n] of [[false, 36], [true, 3]]) { await p.evaluate(k => FMZPrintAll(k), k); assert.strictEqual(((await p.pdf({ preferCSSPageSize: true })).toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, n, "pages to print"); }
    await p.goto(root + "photo.html"); await shot("photo-empty"); await p.click(".gear"); await p.click("#test"); await says(/your maze/); await p.waitForTimeout(300); await shot("build"); if (w > 400) assert(await p.evaluate(() => document.getElementById("go").getBoundingClientRect().bottom <= innerHeight), "Play is below the screen at " + w);
    await p.click("#pour"); await p.waitForTimeout(1500); await shot("paint"); await says(/found every road/);
    // a door on the only road, and its key down a wrong road; the candy ghost comes off
    await p.click("[data-t=rub]"); await tap(365, 380); await p.click("[data-t=door]"); await tap(195, 250); await p.click("[data-t=key]"); await tap(100, 255); await p.click("#go"); await says(/Drag/);
    await go([[100, 90], [100, 200]]); await shot("door"); await go([[100, 200], [100, 255]]); await says(/doors are open/);
    await go([[100, 255], [195, 240], [195, 380], [105, 380], [105, 320], [105, 380], [365, 380], [365, 300], [455, 300], [455, 160]]); await shot("play");
    await p.click("#undo"); await go([[455, 250], [455, 150], [475, 95], [540, 95], [540, 240], [545, 385]]); await says(/Now watch/); await p.waitForTimeout(1200); await shot("watch"); await says(/fooled them/); await shot("fooled");
    await p.click("#next"); await go([[100, 90], [100, 200]]); await p.click("#giveup"); await says(/Now watch/); await p.click("#change");
    await p.click("#keep"); await p.fill("#mazeName", "The <b>Sneaky</b> One"); await p.click("#nameRow button"); await says(/shelf/);
    await p.goto(root + "index.html"); assert.match(await p.textContent(".pin b"), /<b>Sneaky/); await shot("shelf"); await p.click(".pin a"); await says(/your maze/);
    assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage["fmz2.shelf"])[0].pieces.length), 5); // cat, star, fish, door, key
    await p.goto(root + "index.html"); await p.click(".pin button"); await p.waitForSelector(".empty");
    // a ghost says boo; curvy pencil drawing; start and star by hand
    await p.goto(root + "photo.html"); await p.click(".gear"); await p.click("#test2"); await says(/cat starts/); await tap(536, 262); await says(/star goes/); await tap(320, 240); await says(/your maze/);
    await p.click("[data-t=ghost]"); await tap(500, 330); await p.waitForTimeout(200); await shot("curvy"); await p.click("[data-t=rub]"); await tap(500, 330); await p.click("[data-t=ghost]"); await tap(528, 300); await p.click("#go"); await go([[536, 262], [520, 320]]); await says(/Boo/); await p.click("#giveup"); await says(/No wrong roads/); // chased by a ghost is not fooled
    const png = await p.evaluate(() => { const t = FMZTest.make({ blocked: true }), cv = document.createElement("canvas"); cv.width = t.w; cv.height = t.h; cv.getContext("2d").putImageData(new ImageData(t.px, t.w, t.h), 0, 0); return cv.toDataURL().split(",")[1]; });
    await p.setInputFiles("#input", { name: "m.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") }); await says(/your maze/); await p.click("#pour"); await says(/can't reach/);
    if (w === 820) { await p.click("#live"); await p.waitForFunction(() => !document.getElementById("snap").disabled, null, { timeout: 15000 }); await p.click("#stop"); assert(await p.isVisible("#pick")); await p.click("#live"); await p.waitForFunction(() => !document.getElementById("snap").disabled); await p.click("#snap"); assert(await p.isVisible("#pick")); }
    assert.strictEqual(await p.evaluate(() => { document.getElementById("showErr").click(); return document.getElementById("errors").textContent; }), "No errors.");
    console.log("ok " + w + " x " + h);
  }));
  await b.close(); assert.deepStrictEqual(errs, []); console.log("smoke passed, 0 errors");
})().catch(e => { console.error(e); process.exit(1); });
