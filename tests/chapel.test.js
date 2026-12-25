import assert from "node:assert/strict";
import { test } from "node:test";
import { createChapel } from "../src/chapel.js";
import { emptyState } from "../src/core/state.js";

function setUp(initial = {}) {
  let state = { ...emptyState(), ...initial };
  const revoked = new Set();
  const store = {
    read: async () => state,
    write: async (next) => {
      state = next;
    },
  };
  const grants = {
    has: async (site) => !revoked.has(site),
    release: async (site) => revoked.add(site),
  };
  return { chapel: createChapel({ store, grants }), revoked, state: () => state };
}

test("sites added at the same moment are all kept", async () => {
  const { chapel, state } = setUp();
  const sites = ["a.com", "b.com", "c.com"];
  await Promise.all(sites.map((site) => chapel.changeSettings({ type: "add-site", site })));
  assert.deepEqual(state().sites, sites);
});

test("removing a site gives its permission back", async () => {
  const { chapel, revoked, state } = setUp({ sites: ["a.com", "b.com"] });
  assert.deepEqual(await chapel.changeSettings({ type: "remove-site", site: "a.com" }), {
    ok: true,
  });
  assert.deepEqual(state().sites, ["b.com"]);
  assert.ok(revoked.has("a.com"));
});

test("a site whose permission was taken back leaves the list", async () => {
  const { chapel, revoked, state } = setUp({ sites: ["a.com", "b.com"] });
  revoked.add("b.com");
  await chapel.dropRevoked();
  assert.deepEqual(state().sites, ["a.com"]);
});

test("a parent domain gives back the permissions of the subdomains it replaces", async () => {
  const { chapel, revoked } = setUp({ sites: ["old.a.com", "b.com"] });
  await chapel.changeSettings({ type: "add-site", site: "a.com" });
  assert.deepEqual([...revoked], ["old.a.com"]);
});

test("the threshold is saved without touching the list", async () => {
  const { chapel, state } = setUp({ sites: ["a.com"] });
  await chapel.changeSettings({ type: "set-threshold", minutes: 5 });
  assert.equal(state().thresholdMinutes, 5);
  assert.deepEqual(state().sites, ["a.com"]);
});
