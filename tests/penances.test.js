import assert from "node:assert/strict";
import { test } from "node:test";
import { isPenance, penanceText, pickPenance } from "../src/core/penances.js";

test("no roll repeats the previous penance or falls off the list", () => {
  for (let i = 0; i < 100; i++) {
    const id = pickPenance("water", () => i / 100);
    assert.notEqual(id, "water");
    assert.ok(penanceText(id));
  }
});

test("inherited names are not penances", () => {
  assert.ok(isPenance("water"));
  assert.ok(!isPenance("toString"));
  assert.ok(!isPenance(undefined));
});
