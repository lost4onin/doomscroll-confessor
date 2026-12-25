import { readFile } from "node:fs/promises";
import { expect, test } from "./extension.js";

test("confessions can be taken away as a file, then deleted for good", async ({
  options,
  worker,
}) => {
  const confession = { site: "feed.test", at: 1, text: "Again.", penance: "water", atoned: true };
  await worker.evaluate(
    (confessions) =>
      chrome.storage.local.set({
        state: { version: 1, sites: ["feed.test"], thresholdMinutes: 15, confessions },
      }),
    [confession],
  );
  const downloading = options.waitForEvent("download");
  await options.getByRole("button", { name: "Export" }).click();
  const file = await (await downloading).path();
  expect(JSON.parse(await readFile(file, "utf8"))).toEqual([confession]);

  const kept = () =>
    worker.evaluate(async () => (await chrome.storage.local.get("state")).state.confessions.length);
  options.once("dialog", (dialog) => dialog.dismiss());
  await options.getByRole("button", { name: "Delete all" }).click();
  expect(await kept()).toBe(1);
  options.once("dialog", (dialog) => dialog.accept());
  await options.getByRole("button", { name: "Delete all" }).click();
  await expect(options.getByText("All gone.")).toBeVisible();
  expect(await kept()).toBe(0);
  await expect(options.getByRole("listitem")).toContainText("feed.test");
});
