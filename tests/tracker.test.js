import assert from "node:assert/strict";
import { test } from "node:test";
import { ScrollTracker } from "../src/core/tracker.js";

test("nothing counts before the first scroll", () => {
  const tracker = new ScrollTracker(0);
  assert.equal(tracker.tick(5_000, true), 0);
});

test("scrolling counts, and lingering counts for thirty seconds more", () => {
  const tracker = new ScrollTracker(0);
  tracker.scrolled(1_000);
  assert.equal(tracker.tick(5_000, true), 5_000);
  let lingered = 0;
  for (let now = 10_000; now <= 60_000; now += 5_000) lingered += tracker.tick(now, true);
  assert.equal(lingered, 25_000);
});

test("a hidden tab counts nothing and owes nothing when it returns", () => {
  const tracker = new ScrollTracker(0);
  tracker.scrolled(0);
  assert.equal(tracker.tick(5_000, false), 0);
  assert.equal(tracker.tick(10_000, true), 5_000);
});

test("a laptop waking up does not confess to the whole night", () => {
  const tracker = new ScrollTracker(0);
  tracker.scrolled(28_800_000);
  assert.equal(tracker.tick(28_800_000, true), 10_000);
});

test("a clock set backwards never gives negative time", () => {
  const tracker = new ScrollTracker(10_000);
  tracker.scrolled(5_000);
  assert.equal(tracker.tick(5_000, true), 0);
});
