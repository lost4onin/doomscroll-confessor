import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addConfession,
  atone,
  countToday,
  MAX_KEPT,
  readConfessions,
} from "../src/core/confessions.js";

const confession = (at, site = "a.com") => ({
  site,
  at,
  text: "Again.",
  penance: "water",
  atoned: false,
});

test("past the limit the oldest confession is forgotten", () => {
  let state = { confessions: [] };
  for (let at = 0; at <= MAX_KEPT; at++) state = addConfession(state, confession(at));
  assert.equal(state.confessions.length, MAX_KEPT);
  assert.equal(state.confessions[0].at, 1);
});

test("damaged entries are dropped and unknown fields do not survive a read", () => {
  const raw = [{ ...confession(1), extra: true }, null, { ...confession(2), text: 7 }, "x"];
  const strange = readConfessions([{ ...confession(1), penance: "toString", atoned: "yes" }]);
  assert.deepEqual(strange, [{ ...confession(1), penance: null }]);
  assert.deepEqual(readConfessions(raw), [confession(1)]);
  assert.deepEqual(readConfessions("nope"), []);
});

test("only confessions from the same calendar day count as today", () => {
  const at = (...time) => new Date(2026, 0, ...time).getTime();
  const confessions = [at(1, 23, 59), at(2, 0, 1), at(2, 9)].map((time) => confession(time));
  assert.equal(countToday(confessions, at(2, 12)), 2);
  assert.equal(countToday(confessions, at(3, 0)), 0);
});

test("atoning marks the latest confession about that site and no other", () => {
  const state = { confessions: [confession(1), confession(2), confession(3, "b.com")] };
  const atoned = atone(state, "a.com").confessions.map((entry) => entry.atoned);
  assert.deepEqual(atoned, [false, true, false]);
  assert.equal(atone(state, "c.com"), state);
});
