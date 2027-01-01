/* node tools/make_pdf.js <folder with patrick-hand woff2> : writes go/felix-mazes-to-go.pdf, the six mazes and one answer page. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.goto("file://" + root + "/go.html");
  if (process.argv[2]) await p.addStyleTag({ content: `@font-face{font-family:"Patrick Hand";src:url(data:font/woff2;base64,${fs.readFileSync(path.join(process.argv[2], "patrick-hand-latin-400-normal.woff2")).toString("base64")})}` });
  await p.evaluate(async () => { FMZPrintAll(); await document.fonts.load('20px "Patrick Hand"'); }); fs.mkdirSync(root + "/go", { recursive: true }); await p.pdf({ path: root + "/go/felix-mazes-to-go.pdf", preferCSSPageSize: true, printBackground: true }); await b.close(); })();
