import assert from "node:assert/strict";
import { test } from "node:test";
import { addConfession, countToday, MAX_KEPT, readConfessions } from "../src/core/confessions.js";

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

test("only confessions from the same calendar day count as today", () => {
  const at = (...time) => new Date(2026, 0, ...time).getTime();
  const confessions = [at(1, 23, 59), at(2, 0, 1), at(2, 9)].map(confession);
  assert.equal(countToday(confessions, at(2, 12)), 2);
  assert.equal(countToday(confessions, at(3, 0)), 0);
});
