import assert from "node:assert/strict";
import { test } from "node:test";
import { addSite, emptyState, MAX_SITES, readState, THRESHOLD } from "../src/core/state.js";

test("missing, foreign or damaged storage reads as a valid state", () => {
  for (const raw of [undefined, null, 7, {}, { version: 99, sites: ["a.com"] }]) {
    assert.deepEqual(readState(raw), emptyState());
  }
  assert.deepEqual(readState({ version: 1, sites: ["a.com", 4, "<b>"] }).sites, ["a.com"]);
});

test("a parent domain replaces its subdomains, and a covered one adds nothing", () => {
  const some = addSite(addSite(emptyState(), "old.reddit.com"), "example.com");
  const all = addSite(some, "reddit.com");
  assert.deepEqual(all.sites, ["example.com", "reddit.com"]);
  assert.equal(addSite(all, "new.reddit.com"), all);
});

test("the list stops at its limit", () => {
  let state = emptyState();
  for (let i = 0; i <= MAX_SITES; i++) state = addSite(state, `site${i}.com`);
  assert.equal(state.sites.length, MAX_SITES);
});

test("a threshold outside its range falls back to the default", () => {
  const read = (thresholdMinutes) => readState({ version: 1, thresholdMinutes }).thresholdMinutes;
  assert.equal(read(THRESHOLD.max), THRESHOLD.max);
  for (const bad of [0, 121, 2.5, "15", NaN]) assert.equal(read(bad), THRESHOLD.default);
});
