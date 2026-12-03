import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  let file = path.join(root, p);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) { res.writeHead(404); res.end("nf"); return; }
  res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(4199, r));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.goto("http://localhost:4199/", { waitUntil: "networkidle" });
await page.locator("h1").first().screenshot({ path: "shots/z-h1.png" });
await page.locator(".hero-note").first().screenshot({ path: "shots/z-note.png" });
await page.locator("header a").first().screenshot({ path: "shots/z-nav.png" });
await page.locator("h2").nth(1).screenshot({ path: "shots/z-h2.png" }).catch(() => {});
console.log(await page.evaluate(() => {
  const el = document.querySelector("h1");
  const cs = getComputedStyle(el);
  return { family: cs.fontFamily, size: cs.fontSize, width: el.getBoundingClientRect().width };
}));
await browser.close();
server.close();
