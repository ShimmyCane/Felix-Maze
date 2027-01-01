/* node tools/make_pdf.js <folder with patrick-hand woff2> : writes go/felix-mazes-to-go.pdf (one maze a page) and go/felix-mazes-answers.pdf. Stops if a page runs over. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.goto("file://" + root + "/go.html");
  if (process.argv[2]) await p.addStyleTag({ content: `@font-face{font-family:"Patrick Hand";src:url(data:font/woff2;base64,${fs.readFileSync(path.join(process.argv[2], "patrick-hand-latin-400-normal.woff2")).toString("base64")})}` });
  fs.mkdirSync(root + "/go", { recursive: true });
  for (const [keys, name, want] of [[false, "to-go", await p.evaluate(() => FMZGo.length)], [true, "answers", 3]]) { await p.evaluate(async k => { FMZPrintAll(k); await document.fonts.load('20px "Patrick Hand"'); }, keys); const pdf = await p.pdf({ path: `${root}/go/felix-mazes-${name}.pdf`, preferCSSPageSize: true, printBackground: true }), n = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length; if (n !== want) throw new Error(`${name}: ${n} pages, not ${want}`); console.log(name, n, "pages"); }
  await b.close(); })().catch(e => { console.error(e.message); process.exit(1); });
