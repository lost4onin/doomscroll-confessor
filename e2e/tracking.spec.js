import { expect, test } from "./extension.js";

test("a site added in the options is timed once it is scrolled", async ({
  context,
  options,
  worker,
}) => {
  await options.getByLabel("Site", { exact: true }).fill("https://feed.test/all");
  await options.getByRole("button", { name: "Add" }).click();
  await expect(options.getByText("feed.test is on the list.")).toBeVisible();

  const feed = await context.newPage();
  await feed.goto("https://feed.test/");
  await feed.mouse.wheel(0, 500);
  const session = () =>
    worker.evaluate(async () => (await chrome.storage.session.get("sessions")).sessions);
  await expect.poll(session, { timeout: 15_000 }).toMatchObject({
    "feed.test": { phase: "tracking" },
  });
});

test("the options refuse nonsense and fit a narrow window", async ({ options }) => {
  await options.setViewportSize({ width: 360, height: 740 });
  await options.getByLabel("Site", { exact: true }).fill("localhost");
  await options.getByRole("button", { name: "Add" }).click();
  await expect(options.getByText("That is not a site.")).toBeVisible();
  const overflow = await options.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("the tracking script follows every change to the list", async ({ options, worker }) => {
  const matches = () =>
    worker.evaluate(async () =>
      (await chrome.scripting.getRegisteredContentScripts()).flatMap((script) => script.matches),
    );
  for (const site of ["a.feed.test", "b.feed.test"]) {
    await options.getByLabel("Site", { exact: true }).fill(site);
    await options.getByRole("button", { name: "Add" }).click();
    await expect(options.getByText(`${site} is on the list.`)).toBeVisible();
  }
  expect(await matches()).toEqual(["https://*.a.feed.test/*", "https://*.b.feed.test/*"]);
  for (const site of ["a.feed.test", "b.feed.test"]) {
    await options.getByRole("button", { name: `Remove ${site}` }).click();
  }
  await expect.poll(matches).toEqual([]);
});
