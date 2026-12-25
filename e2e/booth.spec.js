import { expect, test } from "./extension.js";

test("the booth opens, hears a confession and closes", async ({ context, feed, worker }) => {
  // The page listens as hard as it can, on the outermost target there is.
  await feed.evaluate(() => {
    window.overheard = [];
    for (const type of [
      "keydown",
      "keypress",
      "keyup",
      "beforeinput",
      "input",
      "compositionupdate",
      "compositionend",
    ]) {
      window.addEventListener(
        type,
        (event) => window.overheard.push(event.key ?? event.data),
        true,
      );
    }
  });
  await expect(feed.getByText("You have been scrolling feed.test for 15 minutes.")).toBeVisible({
    timeout: 15_000,
  });
  await feed.screenshot({ path: "test-results/due.png" });
  await feed.getByRole("button", { name: "Step inside" }).click();
  await expect(feed.getByLabel("What did you do on feed.test?")).toBeFocused();
  await feed.keyboard.type("<b>I read the comments.</b>");
  // The way Japanese or Chinese arrives: composed first, then committed.
  const devtools = await context.newCDPSession(feed);
  await devtools.send("Input.imeSetComposition", {
    text: "ごめん",
    selectionStart: 3,
    selectionEnd: 3,
  });
  await devtools.send("Input.insertText", { text: "ごめん" });
  await feed.screenshot({ path: "test-results/confessing.png" });
  await feed.getByRole("button", { name: "Confess" }).click();
  await expect(feed.getByRole("button", { name: "I refuse" })).toBeVisible();
  await feed.screenshot({ path: "test-results/penance.png" });
  await feed.getByRole("button", { name: "It is done" }).click();
  await expect(feed.getByRole("dialog")).toBeHidden();

  const { state } = await worker.evaluate(() => chrome.storage.local.get("state"));
  expect(state.confessions).toMatchObject([
    { site: "feed.test", text: "<b>I read the comments.</b>ごめん", atoned: true },
  ]);
  expect(await feed.evaluate(() => window.overheard)).toEqual([]);
});

test("reloading brings the booth back, Escape is a way out, and it fits a phone", async ({
  feed,
}) => {
  await expect(feed.getByRole("dialog")).toBeVisible({ timeout: 15_000 });
  await feed.setViewportSize({ width: 360, height: 740 });
  await feed.reload();
  await expect(feed.getByRole("dialog")).toBeVisible();
  await feed.screenshot({ path: "test-results/phone.png" });
  const overflow = () =>
    feed.getByRole("dialog").evaluate((dialog) => dialog.scrollWidth - dialog.clientWidth);
  expect(await overflow()).toBe(0);
  await feed.getByRole("button", { name: "Step inside" }).click();
  await feed.getByLabel("What did you do on feed.test?").fill("Again.");
  expect(await overflow()).toBe(0);
  await feed.getByRole("button", { name: "Confess" }).click();
  await expect(feed.getByRole("button", { name: "I refuse" })).toBeVisible();
  expect(await overflow()).toBe(0);
  await feed.screenshot({ path: "test-results/phone-penance.png" });
  await feed.keyboard.press("Escape");
  await expect(feed.getByRole("dialog")).toBeHidden();
});

test("a page that throws the booth out gets it back, still modal", async ({ feed }) => {
  const dialog = feed.getByRole("dialog");
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await feed.evaluate(() => document.documentElement.lastElementChild.remove());
  await expect(dialog).toBeHidden();
  await feed.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => node.matches(":modal"))).toBe(true);
});

test("taking a site off the list closes its booth", async ({ feed, options }) => {
  await expect(feed.getByRole("dialog")).toBeVisible({ timeout: 15_000 });
  await options.getByRole("button", { name: "Remove feed.test" }).click();
  await expect(options.getByRole("listitem")).toHaveCount(0);
  await feed.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(feed.getByRole("dialog")).toBeHidden();
});
