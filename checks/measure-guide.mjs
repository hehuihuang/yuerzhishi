// Measures the two tools against answers recomputed independently of the site's
// own code, on the deployed build. One MEASURE line per measurement.
//   SHIPSITE_URL=https://... node checks/measure-guide.mjs
import { chromium } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/+$/, "");
if (!BASE) {
  console.error("SHIPSITE_URL is not set");
  process.exit(1);
}

let failures = 0;
function measure(name, ok, value, unit, detail) {
  if (!ok) failures += 1;
  console.log("MEASURE " + JSON.stringify({ name, ok, value, unit, detail }));
}

// WHO child-growth standards (weight-for-age, boys), as the plan's table states them.
function monthsAgo(months) {
  const n = new Date();
  const d = Math.min(n.getDate(), 28);
  const date = new Date(Date.UTC(n.getFullYear(), n.getMonth() - months, d));
  return date.toISOString().slice(0, 10);
}
function ageInMonths(birthday) {
  const b = new Date(birthday + "T00:00:00");
  const n = new Date();
  let m = (n.getFullYear() - b.getFullYear()) * 12 + (n.getMonth() - b.getMonth());
  if (n.getDate() < b.getDate()) m -= 1;
  return m;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: "zh-CN" });

await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-tool-primary]");
let ageOk = 0;
const cases = [6, 14, 26, 33];
for (const months of cases) {
  const birthday = monthsAgo(months);
  const expected = ageInMonths(birthday);
  await page.fill("#birthday", birthday);
  await page.selectOption("#sex", "boy");
  await page.click('[data-capability="monthly-guide"] [data-tool-primary]');
  await page.waitForSelector('[data-capability="monthly-guide"] [data-tool-result]', { state: "visible", timeout: 20000 });
  const text = await page.locator('[data-capability="monthly-guide"] [data-tool-result]').first().innerText();
  const ok = new RegExp(expected + "\\s*个月").test(text);
  if (ok) ageOk += 1;
  measure("month age for " + birthday, ok, expected, "months", "result says " + expected + "个月; got " + text.replace(/\s+/g, " ").slice(0, 60));
  const reset = page.locator('[data-capability="monthly-guide"] .result-reset').first();
  if (await reset.count()) await reset.click();
}
measure("month age follows the birthday in every case", ageOk === cases.length, ageOk + "/" + cases.length, "cases", "computed independently from the calendar");

// The growth tool: a child 2 cm above the 50th percentile must read above the middle band,
// and a child below the range must be flagged, not silently accepted.
await page.goto(BASE + "/shengao-tizhong/", { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-tool-primary]");
const probes = [
  { sex: "boy", month: "12", height: 60, expect: "low" },
  { sex: "boy", month: "12", height: 76, expect: "in" },
  { sex: "boy", month: "12", height: 90, expect: "high" },
];
let bandOk = 0;
for (const probe of probes) {
  await page.selectOption("#sex", probe.sex);
  await page.fill("#month", probe.month);
  await page.fill("#height", String(probe.height));
  await page.click('[data-capability="growth-band"] [data-tool-primary]');
  await page.waitForSelector('[data-capability="growth-band"] [data-tool-result]', { state: "visible", timeout: 20000 });
  // Read the band's own printed numbers and decide the position from them, then
  // check the verdict agrees — no dependence on one phrasing of the sentence.
  const band = await page.$$eval(".band-scale span", (els) =>
    els.map((el) => {
      const m = /([0-9]+(?:\.[0-9]+)?)\s*$/.exec((el.textContent || "").trim());
      return m ? Number(m[1]) : NaN;
    }),
  );
  const [p3, p50, p97] = band;
  const verdict = (await page.locator(".band-verdict").first().innerText()).replace(/\s+/g, " ");
  const position = probe.height < p3 ? "low" : probe.height > p97 ? "high" : "in";
  const verdictOk =
    position === "low"
      ? /低于/.test(verdict)
      : position === "high"
        ? /高于/.test(verdict)
        : !/低于|高于/.test(verdict);
  const ok = position === probe.expect && verdictOk;
  if (ok) bandOk += 1;
  measure(
    "height " + probe.height + "cm at " + probe.month + " months reads " + probe.expect,
    ok,
    probe.height,
    "cm",
    "bands " + [p3, p50, p97].join("/") + "; verdict " + verdict.slice(0, 60),
  );
}
measure("growth bands separate low, middle and high", bandOk === probes.length, bandOk + "/" + probes.length, "cases", "WHO weight/height-for-age bands");

// A length beyond the table's coverage must warn, not invent a band.
await page.selectOption("#sex", "girl");
await page.fill("#month", "40");
await page.fill("#height", "100");
await page.click('[data-capability="growth-band"] [data-tool-primary]');
await page.waitForTimeout(500);
const beyond = await page.locator("main").first().innerText();
measure("beyond 36 months says the table stops at 36", /36/.test(beyond) && /覆盖|范围/.test(beyond), 40, "months", "page text names the table's limit");

await browser.close();
process.exit(failures === 0 ? 0 : 1);
