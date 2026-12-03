import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
const root = path.resolve("dist");
const types = { ".html":"text/html; charset=utf-8", ".css":"text/css", ".js":"text/javascript", ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".webp":"image/webp", ".avif":"image/avif", ".woff2":"font/woff2", ".txt":"text/plain", ".ico":"image/x-icon", ".xml":"application/xml" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  let f = path.join(root, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f) && fs.existsSync(f + ".html")) f = f + ".html";
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, "404.html");
  res.writeHead(fs.existsSync(f) ? 200 : 404, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(4182, r));
const browser = await chromium.launch();
const fill = ({ birthday, sex }) => {
  const d = document.querySelector('[data-tool-input="birthday"]');
  const s = document.querySelector('[data-tool-input="sex"]');
  const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(d), "value").set;
  set.call(d, birthday);
  d.dispatchEvent(new Event("input", { bubbles: true }));
  const sset = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(s), "value").set;
  sset.call(s, sex);
  s.dispatchEvent(new Event("change", { bubbles: true }));
};
const read = () => {
  const p = document.querySelector("[data-capability]");
  const b = document.querySelector(".capability-actions button.primary");
  const o = document.querySelectorAll("[data-tool-output]");
  return { state: p && p.getAttribute("data-state"), label: b && b.textContent, aria: b && b.getAttribute("aria-disabled"), outs: o.length, text: o.length ? o[o.length-1].textContent.slice(0, 60) : "" };
};
// A: playwright click
let page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:4182/", { waitUntil: "networkidle" });
await page.evaluate(fill, { birthday: "2025-06-01", sex: "boy" });
console.log("A afterfill", JSON.stringify(await page.evaluate(read)));
await page.click(".capability-actions button.primary");
console.log("A right-after", JSON.stringify(await page.evaluate(read)));
await page.waitForTimeout(200);
console.log("A +200ms   ", JSON.stringify(await page.evaluate(read)));
// B: in-evaluate click
page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:4182/", { waitUntil: "networkidle" });
const inEval = await page.evaluate((a) => {
  const d = document.querySelector('[data-tool-input="birthday"]');
  const s = document.querySelector('[data-tool-input="sex"]');
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(d), "value").set.call(d, a.birthday);
  d.dispatchEvent(new Event("input", { bubbles: true }));
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(s), "value").set.call(s, a.sex);
  s.dispatchEvent(new Event("change", { bubbles: true }));
  const b = document.querySelector(".capability-actions button.primary");
  const before = b.textContent + "/" + b.getAttribute("aria-disabled");
  b.click();
  const p = document.querySelector("[data-capability]");
  return { before, state: p.getAttribute("data-state"), outs: document.querySelectorAll("[data-tool-output]").length };
}, { birthday: "2025-06-01", sex: "boy" });
console.log("B in-eval ", JSON.stringify(inEval));
await page.waitForTimeout(200);
console.log("B +200ms  ", JSON.stringify(await page.evaluate(read)));
await browser.close();
server.close();
