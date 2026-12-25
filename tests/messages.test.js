import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSettingsMessage } from "../src/core/messages.js";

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
