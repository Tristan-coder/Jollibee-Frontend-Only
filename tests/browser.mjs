import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.env.BASE_URL || "http://127.0.0.1:4181";
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH
    ? {
        executablePath: process.env.CHROMIUM_PATH,
        args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
      }
    : {},
);
const context = await browser.newContext({ reducedMotion: "reduce" });
const page = await context.newPage();
page.setDefaultTimeout(6500);
const errors = [],
  external = [];
page.on("pageerror", (e) => errors.push(e.message));
await context.route("**/*", (r) => {
  const url = r.request().url();
  if (url.startsWith(base + "/")) return r.continue();
  external.push(url);
  return r.abort();
});
const visit = async (path) => {
  const response = await page.goto(base + path);
  assert.equal(response.status(), 200);
  await page.locator("h1").waitFor();
};
const button = (name) => page.getByRole("button", { name, exact: true });
const visible = (text, exact = true) =>
  page.getByText(text, { exact }).first().waitFor();
const nav = (name) =>
  page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name, exact: true });
const food = async (name, opts = [], quantity = 1) => {
  await button("Customize " + name).click();
  const dialog = page.getByRole("dialog", { name, exact: true });
  await dialog.waitFor();
  for (const opt of opts)
    await dialog.getByRole("checkbox", { name: new RegExp(opt) }).check();
  for (let i = 1; i < quantity; i++)
    await dialog
      .getByRole("button", { name: "Increase Meal quantity", exact: true })
      .click();
  await dialog.getByRole("button", { name: /Add to cart/ }).click();
  await dialog.waitFor({ state: "hidden" });
};
const complete = async (eco = true) => {
  await button("Use demo details").click();
  if (eco)
    await page.getByRole("checkbox", { name: /Reusable container/ }).check();
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  await page.getByRole("button", { name: /Place demo order/ }).click();
  await page.getByRole("heading", { name: "Order placed!" }).waitFor();
};
async function layout(width, path) {
  await page.setViewportSize({ width, height: 920 });
  await visit(path);
  if (path === "/locations")
    await page.locator(".leaflet-image-layer").waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = "eager";
        return i.getAttribute("src") ? i.decode().catch(() => {}) : null;
      }),
    );
  });
  const result = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    broken: [...document.images]
      .filter((i) => i.getAttribute("src") && i.complete && !i.naturalWidth)
      .map((i) => i.src),
  }));
  assert.equal(result.overflow, false, `Overflow ${width} ${path}`);
  assert.deepEqual(result.broken, [], `Broken images ${width} ${path}`);
}
try {
  for (const width of [1440, 820, 390, 360]) {
    for (const path of [
      "/",
      "/menu",
      "/cart",
      "/checkout",
      "/order/not-found",
      "/locations",
      "/rewards",
      "/promos",
      "/unknown-page",
    ])
      await layout(width, path);
  }
  await visit("/");
  await button("Open navigation").click();
  await page.getByRole("dialog", { name: "navigation" }).waitFor();
  await page.keyboard.press("Escape");
  await page
    .getByRole("dialog", { name: "navigation" })
    .waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 1440, height: 920 });
  await nav("Smart City").click();
  await page.locator(".leaflet-image-layer").waitFor();
  await button("Dine-in").click();
  assert.equal(
    await page.locator('[aria-label="Fictional branches"] button').count(),
    3,
  );
  const pin = page.locator('.city-pin[title="Riverside Commons"]');
  await pin.click();
  await page
    .getByRole("heading", { name: "Riverside Commons", exact: true })
    .waitFor();
  await button("Set as my branch").click();
  await page.locator(".branch-link").getByText("Riverside Commons").waitFor();
  await nav("Menu").click();
  await page.getByRole("searchbox", { name: "Search menu" }).fill("CHICKEN");
  await page.getByText("2 items", { exact: true }).waitFor();
  await button("Reset filters").click();
  await food("1-pc Chickenjoy", ["Extra gravy"], 3);
  await page.getByRole("button", { name: /Cart\s*3\s*items/ }).click();
  await page
    .getByRole("dialog", { name: "cart preview" })
    .getByRole("link", { name: "View full cart" })
    .click();
  await page
    .getByRole("heading", { name: "Your cart.", exact: true })
    .waitFor();
  await page.reload();
  await page.getByLabel("Demo promo code").fill("jolly10");
  await button("Apply").click();
  await page.locator(".totals .total").getByText("₱308").waitFor();
  await layout(360, "/cart");
  await layout(820, "/cart");
  await page.getByRole("link", { name: /Continue to checkout/ }).click();
  await page.getByRole("button", { name: /Place demo order/ }).click();
  await visible("Enter a demo guest name with at least 2 characters.");
  await complete();
  const orderURL = page.url(),
    id = orderURL.split("/").at(-1);
  assert.match(id, /^DEMO-[A-F0-9]{12}$/);
  await visible("+27 eco points");
  await page.getByRole("heading", { name: "Demo pickup QR" }).waitFor();
  await button("Advance demo status").click();
  await visible("Current demo status: Preparing");
  await page.reload();
  await visible("Current demo status: Preparing");
  await visible("+27 eco points");
  await nav("Eco Rewards").click();
  await page
    .getByRole("heading", { name: "27 eco points", exact: true })
    .waitFor();
  assert.equal(await page.locator(".ledger li").count(), 1);
  assert.equal(await button("Redeem 100 points").isDisabled(), true);
  await nav("Menu").click();
  await food("6-pc Chickenjoy Bucket", [], 4);
  await visit("/checkout");
  await complete();
  await visible("+109 eco points");
  await nav("Eco Rewards").click();
  await page
    .getByRole("heading", { name: "136 eco points", exact: true })
    .waitFor();
  await button("Redeem 100 points").click();
  await visible("Voucher unlocked:", false);
  await page.reload();
  await page
    .getByRole("heading", { name: "36 eco points", exact: true })
    .waitFor();
  assert.equal(await page.locator(".ledger li").count(), 3);
  await nav("Menu").click();
  await food("Iced Cola");
  await visit("/checkout");
  await page.getByText("Demo delivery", { exact: true }).click();
  await button("Use demo details").click();
  await page.getByLabel("Fictional delivery district").selectOption("");
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  await page.getByRole("button", { name: /Place demo order/ }).click();
  await visible("Choose a fictional delivery district.");
  await page
    .getByLabel("Fictional delivery district")
    .selectOption("Downtown District");
  await page.getByRole("button", { name: /Place demo order/ }).click();
  await page.getByRole("heading", { name: "Order placed!" }).waitFor();
  assert.equal(
    await page.getByRole("heading", { name: "Demo pickup QR" }).count(),
    0,
  );
  await visible("Fictional delivery district: Downtown District");
  await button("Reset demo data").click();
  await button("Reset demo data now").click();
  await page.getByRole("heading", { name: "Order not found." }).waitFor();
  await visit("/rewards");
  await page
    .getByRole("heading", { name: "0 eco points", exact: true })
    .waitFor();
  for (const path of ["/", "/menu", "/locations", "/rewards", "/promos"]) {
    await visit(path);
    if (path === "/locations")
      await page.locator(".leaflet-image-layer").waitFor();
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
      `axe ${path}`,
    );
  }
  const restricted = await browser.newContext();
  await restricted.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "jolly-smart-city-v1")
        throw new Error("Demo storage unavailable");
      return original.call(this, key, value);
    };
  });
  const blocked = await restricted.newPage();
  blocked.setDefaultTimeout(6500);
  await blocked.goto(base + "/menu");
  await blocked
    .getByRole("button", { name: "Customize 1-pc Chickenjoy" })
    .click();
  await blocked.getByRole("button", { name: /Add to cart/ }).click();
  await blocked
    .getByText(/Could not save demo data in this browser/)
    .first()
    .waitFor();
  assert.equal(
    await blocked.evaluate(() => localStorage.getItem("jolly-smart-city-v1")),
    null,
  );
  await restricted.close();
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  if (process.env.SHOTS) {
    await mkdir(process.env.SHOTS, { recursive: true });
    await visit("/");
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".hero-art img").evaluate((img) => img.decode());
    await page.screenshot({
      path: process.env.SHOTS + "/Smart-City-Homepage.png",
    });
    await visit("/locations");
    await page.locator(".leaflet-image-layer").waitFor();
    await page.screenshot({ path: process.env.SHOTS + "/Smart-City-Map.png" });
    await page.setViewportSize({ width: 390, height: 930 });
    await visit("/menu");
    await page.screenshot({
      path: process.env.SHOTS + "/Smart-City-Mobile.png",
    });
  }
  console.log(
    "Passed: 36 responsive routes, filled cart at two widths, navigation/menu, offline map, promo, pickup + delivery, QR, progress/refresh, eco redemption, reset, axe on five routes, and no external requests.",
  );
} finally {
  await browser.close();
}
