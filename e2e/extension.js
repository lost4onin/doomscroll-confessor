import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect, test as base } from "@playwright/test";

const FEED = `<!doctype html><title>Feed</title>${"<p>One more post.</p>".repeat(400)}`;

/**
 * The built extension in a real browser, with a feed served at https://feed.test.
 * The permission prompt is browser UI a test cannot click, so this copy starts with
 * access to that one made-up site.
 */
export const test = base.extend({
  context: async ({}, use) => {
    const folder = await mkdtemp(join(tmpdir(), "confessor-"));
    await cp("dist/chromium", folder, { recursive: true });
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
        headers: { "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'" },
        body: FEED,
      }),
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
});

export { expect };
