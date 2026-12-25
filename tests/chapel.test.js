import assert from "node:assert/strict";
import { test } from "node:test";
import { createChapel } from "../src/chapel.js";
import { emptyState } from "../src/core/state.js";

function setUp(initial = {}) {
  let visits = {};
  let time = 0;
  const covered = [];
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
  const sessions = {
    read: async () => visits,
    write: async (next) => {
      visits = next;
    },
  };
  const watchers = { cover: async (sites) => covered.push(sites) };
  return {
    chapel: createChapel({ store, sessions, grants, watchers, now: () => time }),
    covered,
    pass: (ms) => (time += ms),
    revoked,
    state: () => state,
    visits: () => visits,
  };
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

test("the tracking script follows the list, and comes back after an update", async () => {
  const { chapel, covered } = setUp();
  await chapel.changeSettings({ type: "add-site", site: "a.com" });
  await chapel.changeSettings({ type: "set-threshold", minutes: 5 });
  await chapel.resume();
  assert.deepEqual(covered, [["a.com"], ["a.com"]]);
});

test("time on a subdomain counts for the listed site", async () => {
  const { chapel, visits } = setUp({ sites: ["a.com"], thresholdMinutes: 1 });
  for (let i = 0; i < 6; i++)
    await chapel.visit("www.a.com", { type: "progress", activeMs: 9_999 });
  assert.equal(visits()["a.com"].phase, "tracking");
  await chapel.visit("a.com", { type: "progress", activeMs: 9_999 });
  assert.equal(visits()["a.com"].phase, "due");
});

test("a page that is not on the list is told so and leaves no trace", async () => {
  const { chapel, visits } = setUp({ sites: ["a.com"] });
  const answer = await chapel.visit("b.com", { type: "progress", activeMs: 1 });
  assert.deepEqual(answer, { ok: false, kind: "not-listed" });
  assert.deepEqual(visits(), {});
});

test("ten minutes away starts the count again", async () => {
  const { chapel, pass, visits } = setUp({ sites: ["a.com"] });
  await chapel.visit("a.com", { type: "progress", activeMs: 5_000 });
  pass(10 * 60_000 + 1);
  await chapel.visit("a.com", { type: "progress", activeMs: 1_000 });
  assert.equal(visits()["a.com"].activeMs, 1_000);
});
