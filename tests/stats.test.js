import assert from "node:assert/strict";
import { test } from "node:test";
import { perWeek } from "../src/core/stats.js";

const at = (...time) => new Date(2026, ...time).getTime();
const confession = (time, atoned = false) => ({ at: time, atoned });

test("weeks run from Monday to Sunday, oldest first", () => {
  const sunday = at(0, 11, 23, 59);
  const monday = at(0, 12, 0, 0);
  const weeks = perWeek([confession(sunday), confession(monday, true)], at(0, 14), 2);
  assert.deepEqual(weeks, [
    { start: new Date(2026, 0, 5), confessed: 1, atoned: 0 },
    { start: new Date(2026, 0, 12), confessed: 1, atoned: 1 },
  ]);
});

test("every week starts at midnight, clock changes included", () => {
  for (const { start } of perWeek([], at(5, 1), 30)) {
    assert.equal(start.getDay(), 1);
    assert.equal(start.getHours(), 0);
  }
});

test("older confessions are left out", () => {
  const [week] = perWeek([confession(at(0, 1))], at(1, 1), 1);
  assert.equal(week.confessed, 0);
});
