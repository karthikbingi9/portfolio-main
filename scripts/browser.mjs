import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { makeServer } from "../server.mjs";
import { readFile } from "node:fs/promises";
const server = makeServer({});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const baseURL = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/chromium" });
try {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("503")) errors.push(m.text());
  });
  let calls = 0;
  await page.route("https://api.github.com/**", (r) => {
    calls++;
    return r.fulfill({
      json: [
        {
          private: false,
          name: "docker-ecr",
          language: "JavaScript",
          pushed_at: "2026-01-01",
          stargazers_count: 0,
        },
      ],
    });
  });
  async function audit() {
    await page.evaluate(await readFile("node_modules/axe-core/axe.min.js", "utf8"));
    const issues = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    );
    assert.deepEqual(issues, []);
  }
  await page.route("**/health", (r) => r.fulfill({ json: { contact: true } }));
  await page.goto("/");
  await page.waitForSelector("h1");
  await page.evaluate(() => document.fonts.ready);
  console.log(
    "Local navigation ms, paint ms",
    await page.evaluate(() => [
      performance.getEntriesByType("navigation")[0].duration,
      ...performance.getEntriesByType("paint").map((p) => p.startTime),
    ]),
  );
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (process.env.CAPTURE && (width === 390 || width === 1440))
      await page.screenshot({ path: `docs/${width}.jpg`, quality: 88 });
    if (width === 390) {
      await page.click("#menu");
      await page.keyboard.press("Escape");
      assert.equal(await page.isVisible("header nav"), false);
    }
  }
  if (process.env.CAPTURE) {
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.screenshot({ path: "public/social.jpg", quality: 91 });
  }
  await audit();
  for (const link of await page.locator("header nav a").all()) {
    await link.click();
    assert.equal(new URL(page.url()).hash, await link.getAttribute("href"));
  }
  await page.click(".circle");
  await page.reload();
  await page.waitForSelector("html.light h1");
  assert.equal(calls, 1);
  await audit();
  await page.getByRole("button", { name: "Cloud", exact: true }).click();
  assert.equal(await page.locator("#projects article").count(), 1);
  await page.click("#projects summary");
  await page.waitForSelector("text=0 stars");
  await page.fill("input[type=search]", "missing");
  await page.waitForSelector("text=No projects match");
  for (const [name, value] of Object.entries({
    name: "Test",
    email: "a@example.org",
    subject: "Hello",
    message: "Hi",
  }))
    await page.fill(`[name=${name}]`, value);
  await page.click("form button");
  await page.waitForSelector("text=Message not sent");
  await page.route("**/api/contact", (r) => r.fulfill({ status: 202, json: { accepted: true } }));
  await page.click("form button");
  await page.waitForSelector("text=Your message was accepted");
  await page.unrouteAll();
  await page.route("https://api.github.com/**", (r) => r.fulfill({ json: [] }));
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector("text=Live activity unavailable");
  assert.equal(await page.isDisabled("form button"), true);
  await page.click('.actions a[href="/resume/"]');
  await page.waitForSelector(".paper");
  await audit();
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.isVisible("nav"), false);
  const pdf = await page.pdf({
    preferCSSPageSize: true,
    ...(process.env.CAPTURE ? { path: "public/Bingi-Karthik.pdf" } : {}),
  });
  assert.equal((pdf.toString("latin1").match(/\/Type \/Page\b/g) || []).length, 1);
  if (!process.env.CAPTURE) {
    await page.emulateMedia({ media: "screen" });
    const [download] = await Promise.all([page.waitForEvent("download"), page.click("a[download]")]);
    assert.equal(await download.failure(), null);
    assert.equal(download.suggestedFilename(), "Bingi-Karthik.pdf");
  }
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
  server.close();
}
