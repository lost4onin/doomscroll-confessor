import { expect, test } from "./extension.js";

test("the record shows what was confessed this week", async ({ options, worker }) => {
  await worker.evaluate(() => {
    const day = 86_400_000;
    const entry = (weeks, i) => ({
      site: "feed.test",
      at: Date.now() - weeks * 7 * day,
      text: "Again.",
      penance: "water",
      atoned: i % 2 === 0,
    });
    const confessions = [5, 3, 0, 7, 2, 4, 1, 3].flatMap((count, i) =>
      Array.from({ length: count }, (_, j) => entry(7 - i, j)),
    );
    return chrome.storage.local.set({
      state: { version: 1, sites: ["feed.test"], thresholdMinutes: 15, confessions },
    });
  });
  await options.setViewportSize({ width: 360, height: 800 });
  await options.getByRole("link", { name: "See the record" }).click();
  await expect(options.getByText("3 confessions this week.")).toBeVisible();
  await expect(options.getByRole("row")).toHaveCount(9);
  await options.screenshot({ path: "test-results/stats.png", fullPage: true });
  const overflow = await options.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
