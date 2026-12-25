import assert from "node:assert/strict";
import { test } from "node:test";
import { route } from "../src/core/route.js";

const own = "chrome-extension://abc/";
const optionsPage = { url: `${own}options.html`, tab: { id: 1 } };
const sitePage = { url: "https://www.a.com/feed?x=1", tab: { id: 2 } };

test("only the extension's own pages can change settings or delete anything", () => {
  const settings = [
    { type: "add-site", site: "a.com" },
    { type: "remove-site", site: "a.com" },
    { type: "set-threshold", minutes: 5 },
    { type: "delete-confessions" },
  ];
  for (const message of settings) {
    assert.deepEqual(route(message, optionsPage, own), { settings: message });
    assert.equal(route(message, sitePage, own), null);
  }
});

test("a visit is filed under the address the browser reports", () => {
  const message = { type: "look", host: "bank.example", url: "https://bank.example" };
  assert.deepEqual(route(message, sitePage, own), { visit: { type: "look" }, host: "www.a.com" });
  assert.equal(route(message, optionsPage, own), null);
});

test("a sender without a tab or an address gets nowhere", () => {
  assert.equal(route({ type: "look" }, { url: "https://a.com" }, own), null);
  assert.equal(route({ type: "look" }, { tab: { id: 1 } }, own), null);
});
