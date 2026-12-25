import assert from "node:assert/strict";
import { test } from "node:test";
import { answerTo } from "../src/core/priest.js";

const first = () => 0;
const last = () => 0.999999;

/** A small seeded generator (mulberry32), so a failure can be replayed. */
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("the same seed gives the same answer", () => {
  assert.equal(answerTo("Again.", 0, seeded(7)), answerTo("Again.", 0, seeded(7)));
});

test("the answer picks up on the subject", () => {
  assert.match(answerTo("I should be in BED", 0, first), /bed was right there/);
  assert.match(answerTo("my essay is due", 0, first), /work has not moved/);
  assert.match(answerTo("ignored my friends", 0, first), /You were in the feed/);
  assert.match(answerTo("it was only a bit", 0, first), /small word/);
  assert.match(answerTo("so bored", 0, first), /Boredom was the door/);
  assert.match(answerTo("cat videos", 0, first), /heard worse/);
});

test("a word inside another word is not the subject", () => {
  assert.match(answerTo("embedded justice", 0, first), /heard worse/);
});

test("the tone darkens with each confession of the day, then stays dark", () => {
  const tones = [0, 1, 2, 9].map((earlier) => answerTo("cats", earlier, first));
  assert.match(tones[0], /forgiven/);
  assert.match(tones[1], /Twice in one day/);
  assert.match(tones[2], /feed remembers/);
  assert.equal(tones[3], tones[2]);
});

test("the dice never roll past the last line", () => {
  assert.doesNotMatch(answerTo("cats", 0, last), /undefined/);
});
