import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
const root = path.resolve("dist");
const types = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp", ".woff2":"font/woff2", ".json":"application/json", ".txt":"text/plain", ".xml":"application/xml", ".ico":"image/x-icon" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(root, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, p, "index.html");
  if (!fs.existsSync(f)) { res.writeHead(404); res.end("nf"); return; }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(4193, r));
const browser = await chromium.launch();
const pages = ["/", "/shengao-tizhong/", "/pricing/", "/contact/", "/privacy/", "/terms/"];
const out = "shots/s18b";
fs.mkdirSync(out, { recursive: true });
for (const [w, h, tag] of [[1440, 900, "1440"], [390, 844, "390"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto("http://127.0.0.1:4193" + p, { waitUntil: "networkidle" });
    const name = p === "/" ? "home" : p.replace(/\//g, "");
    await page.screenshot({ path: `${out}/${name}-${tag}.jpg`, type: "jpeg", quality: 72 });
  }
  await ctx.close();
}
await browser.close();
server.close();
console.log("done");
