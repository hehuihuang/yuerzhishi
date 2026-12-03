import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
const root = path.resolve("dist");
const MIME = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp", ".woff2":"font/woff2", ".ico":"image/x-icon", ".txt":"text/plain", ".xml":"application/xml" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  let p = path.join(root, u);
  if (u.endsWith("/")) p = path.join(p, "index.html");
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { const alt = p.replace(/\/$/,"") + ".html"; p = fs.existsSync(alt) ? alt : path.join(root, "404.html"); }
  const b = fs.readFileSync(p);
  res.writeHead(200, { "content-type": MIME[path.extname(p)] || "application/octet-stream" });
  res.end(b);
});
await new Promise((r) => server.listen(4183, r));
const browser = await chromium.launch();
fs.mkdirSync("shots/out", { recursive: true });
const pages = [["/", "home"], ["/shengao-tizhong/", "growth"], ["/pricing/", "pricing"], ["/contact/", "contact"], ["/privacy/", "privacy"], ["/terms/", "terms"]];
for (const [url, name] of pages) {
  for (const [w, h, tag] of [[1440, 900, "1440"], [390, 844, "390"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errs = [];
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
    await page.goto("http://127.0.0.1:4183" + url, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/out/${name}-${tag}.jpg`, type: "jpeg", quality: 72, fullPage: tag === "1440" ? false : false });
    const info = await page.evaluate(() => ({
      time: document.querySelector("time")?.outerHTML?.slice(0, 160) || null,
      scrollW: document.documentElement.scrollWidth,
      tintPad: (() => { const e = document.querySelector(".section-tint"); return e ? getComputedStyle(e).paddingLeft : null; })(),
    }));
    console.log(name, tag, JSON.stringify(info), errs.length ? "ERRS:" + errs.join(" | ") : "");
    await ctx.close();
  }
}
await browser.close();
server.close();
