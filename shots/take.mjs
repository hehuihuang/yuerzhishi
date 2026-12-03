import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".json": "application/json", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".ico": "image/x-icon" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  let file = path.join(root, p);
  if (p.endsWith("/")) file = path.join(file, "index.html");
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    const alt = path.join(root, p.replace(/\/$/, ""), "index.html");
    if (fs.existsSync(alt)) file = alt;
    else { res.writeHead(404); res.end("nope"); return; }
  }
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(4188, r));
const browser = await chromium.launch();
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ["/", "/shengao-tizhong/", "/pricing/", "/terms/", "/contact/", "/privacy/"];
for (const route of pages) {
  for (const [w, h, tag] of [[1440, 900, "1440"], [390, 844, "390"]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto("http://127.0.0.1:4188" + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const name = route === "/" ? "home" : route.replace(/\//g, "");
    await page.screenshot({ path: `shots/${name}-${tag}.jpg`, type: "jpeg", quality: 72 });
    await page.close();
  }
}
await browser.close();
server.close();
console.log("done");
