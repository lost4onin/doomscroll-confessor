import assert from "node:assert/strict";
import { test } from "node:test";
import { addSite, emptyState, MAX_SITES, readState } from "../src/core/state.js";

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
