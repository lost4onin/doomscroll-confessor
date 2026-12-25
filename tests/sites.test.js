import assert from "node:assert/strict";
import { test } from "node:test";
import { covers, originOf, parseSite } from "../src/core/sites.js";

test("a typed domain, a pasted link and shouting all give the same site", () => {
  for (const input of ["reddit.com", " www.Reddit.com ", "https://www.reddit.com/r/all?x=1"]) {
    assert.equal(parseSite(input), "reddit.com");
  }
  assert.equal(parseSite("bücher.example"), "xn--bcher-kva.example");
});

test("things that are not public domains are refused", () => {
  for (const input of [
    "",
    "reddit",
    "localhost",
    "127.0.0.1",
    "[::1]",
    "*.com",
    "a b.com",
    "file:///x",
  ]) {
    assert.equal(parseSite(input), null, input);
  }
});

test("a site covers its subdomains but not its lookalikes", () => {
  assert.ok(covers("reddit.com", "reddit.com"));
  assert.ok(covers("reddit.com", "old.reddit.com"));
  assert.ok(!covers("reddit.com", "notreddit.com"));
  assert.ok(!covers("reddit.com", "reddit.com.evil.example"));
});

test("access is asked for over https only", () => {
  assert.equal(originOf("reddit.com"), "https://*.reddit.com/*");
});
