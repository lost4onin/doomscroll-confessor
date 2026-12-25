import assert from "node:assert/strict";
import { test } from "node:test";
import { advance, boothFor, wake } from "../src/core/session.js";

const play = (...events) =>
  events.reduce(
    (session, event) => advance(session, { now: 0, thresholdMs: 60_000, ...event }),
    wake(undefined, 0),
  );
const scroll = { type: "progress", activeMs: 60_000 };
const [enter, leave, confess, look] = ["enter", "leave", "confess", "look"].map((type) => ({
  type,
}));

test("a visit goes from tracking to the booth and back to scrolling", () => {
  assert.equal(play({ type: "progress", activeMs: 59_999 }).phase, "tracking");
  assert.equal(play(scroll).phase, "due");
  assert.equal(play(scroll, enter).phase, "confessing");
  assert.equal(play(scroll, enter, confess).phase, "penance");
  assert.equal(play(scroll, enter, confess, leave).phase, "done");
  assert.deepEqual(play(scroll, leave, { type: "progress", activeMs: 5 }), {
    phase: "tracking",
    activeMs: 5,
    seenAt: 0,
  });
});

test("events out of turn change nothing", () => {
  assert.equal(play(enter).phase, "idle");
  assert.equal(play(confess).phase, "idle");
  assert.equal(play(scroll, confess).phase, "due");
  assert.equal(play(scroll, scroll, look).activeMs, 60_000);
});

test("the booth shows only when there is something to do in it", () => {
  assert.equal(boothFor(play(look), "a.com"), null);
  assert.equal(boothFor(play(scroll, leave), "a.com"), null);
  assert.equal(boothFor(play(scroll), "a.com").minutes, 1);
  assert.equal(boothFor(play(scroll, enter), "a.com").phase, "confessing");
  const answered = play(scroll, enter, { type: "confess", reply: "Hm.", penance: "water" });
  assert.deepEqual(boothFor(answered, "a.com"), {
    phase: "penance",
    reply: "Hm.",
    penance: "Drink a glass of water. All of it. Standing up.",
  });
});

test("time away resets the count but does not clear out the booth", () => {
  const minutes = (count) => count * 60_000;
  assert.equal(wake(play({ type: "progress", activeMs: 5 }), minutes(11)).phase, "idle");
  assert.equal(wake(play(scroll, enter), minutes(11)).phase, "confessing");
  assert.equal(wake(play(scroll, enter, confess), minutes(11)).phase, "penance");
  assert.equal(wake(play(scroll, enter), minutes(13 * 60)).phase, "idle");
});

test("a damaged session starts over", () => {
  for (const session of [null, {}, { phase: "due" }, { phase: "toString", seenAt: 0 }]) {
    assert.equal(wake(session, 0).phase, "idle");
  }
});
