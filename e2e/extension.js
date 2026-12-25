import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect, test as base } from "@playwright/test";

// A real page with a grudge: its CSS would hide any empty element it did not expect.
const FEED = `<!doctype html><title>Feed</title><link rel="stylesheet" href="/feed.css">${"<p>One more post.</p>".repeat(400)}`;

/**
 * The built extension in a real browser, with a feed served at https://feed.test.
 * The permission prompt is browser UI a test cannot click, so this copy starts with
 * access to that one made-up site.
 */
export const test = base.extend({
  context: async ({}, use) => {
    const folder = await mkdtemp(join(tmpdir(), "confessor-"));
    await cp("dist/chromium", folder, { recursive: true });
    // Playwright cannot see into a closed shadow root, so the copy under test opens it.
    const script = await readFile(join(folder, "watch.js"), "utf8");
    expect(script).toContain('mode: "closed"');
    await writeFile(join(folder, "watch.js"), script.replace('mode: "closed"', 'mode: "open"'));
    const manifest = JSON.parse(await readFile(join(folder, "manifest.json"), "utf8"));
    manifest.host_permissions = ["https://*.feed.test/*"];
    await writeFile(join(folder, "manifest.json"), JSON.stringify(manifest));
    const context = await chromium.launchPersistentContext("", {
      channel: process.env.E2E_CHANNEL ?? "chromium",
      args: [`--disable-extensions-except=${folder}`, `--load-extension=${folder}`],
    });
    await context.route("https://feed.test/**", (route) =>
      route.fulfill({
        contentType: "text/html",
        headers: { "content-security-policy": "default-src 'none'; style-src 'self'" },
        body: FEED,
      }),
    );
    await context.route("https://feed.test/feed.css", (route) =>
      route.fulfill({ contentType: "text/css", body: "div:empty { display: none !important }" }),
    );
    await use(context);
    await context.close();
    await rm(folder, { recursive: true, force: true });
  },
  worker: async ({ context }, use) => {
    await use(context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker")));
  },
  options: async ({ context, worker }, use) => {
    // Installing opens the options, so there is a page to wait for rather than one to open.
    const url = new URL("options.html", worker.url()).href;
    const find = () => context.pages().find((page) => page.url() === url);
    await expect.poll(find).toBeTruthy();
    await use(find());
  },
  /** A tab on the listed feed with the booth one scroll away from opening. */
  feed: async ({ context, options, worker }, use) => {
    await options.getByLabel("Site", { exact: true }).fill("feed.test");
    await options.getByRole("button", { name: "Add" }).click();
    await expect(options.getByText("feed.test is on the list.")).toBeVisible();
    await worker.evaluate(() => {
      const session = { phase: "tracking", activeMs: 15 * 60_000 - 1, seenAt: Date.now() };
      return chrome.storage.session.set({ sessions: { "feed.test": session } });
    });
    const page = await context.newPage();
    await page.goto("https://feed.test/");
    await page.bringToFront();
    await page.mouse.wheel(0, 500);
    await use(page);
  },
});

export { expect };
