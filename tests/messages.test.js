import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSettingsMessage, parseVisitMessage } from "../src/core/messages.js";

test("settings messages keep only the fields they declare", () => {
  assert.deepEqual(parseSettingsMessage({ type: "add-site", site: "a.com", extra: 1 }), {
    type: "add-site",
    site: "a.com",
  });
});

test("unknown or malformed settings messages are refused", () => {
  const bad = [
    null,
    "add-site",
    {},
    { type: "toString" },
    { type: "add-site", site: "<b>" },
    { type: "set-threshold", minutes: 0 },
  ];
  for (const raw of bad) assert.equal(parseSettingsMessage(raw), null);
});

test("a page cannot change settings or claim an hour in one message", () => {
  assert.equal(parseVisitMessage({ type: "remove-site", site: "a.com" }), null);
  for (const activeMs of [0, -1, NaN, "5", 3_600_000]) {
    assert.equal(parseVisitMessage({ type: "progress", activeMs }), null);
  }
  assert.equal(parseVisitMessage({ type: "confess", text: "   " }), null);
  assert.equal(parseVisitMessage({ type: "confess", text: "a".repeat(501) }), null);
  assert.deepEqual(parseVisitMessage({ type: "progress", activeMs: 5_000 }), {
    type: "progress",
    activeMs: 5_000,
  });
});
