import assert from "node:assert/strict";
import { test } from "node:test";
import { addConfession, MAX_KEPT, readConfessions } from "../src/core/confessions.js";

const confession = (at) => ({ site: "a.com", at, text: "Again." });

test("past the limit the oldest confession is forgotten", () => {
  let state = { confessions: [] };
  for (let at = 0; at <= MAX_KEPT; at++) state = addConfession(state, confession(at));
  assert.equal(state.confessions.length, MAX_KEPT);
  assert.equal(state.confessions[0].at, 1);
});

test("damaged entries are dropped and unknown fields do not survive a read", () => {
  const raw = [{ ...confession(1), extra: true }, null, { ...confession(2), text: 7 }, "x"];
  assert.deepEqual(readConfessions(raw), [confession(1)]);
  assert.deepEqual(readConfessions("nope"), []);
});
