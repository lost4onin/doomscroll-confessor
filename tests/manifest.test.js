import assert from "node:assert/strict";
import { test } from "node:test";
import { manifestFor } from "../src/manifest.js";

test("both targets are Manifest V3 and carry the package version", () => {
  for (const target of ["chromium", "firefox"]) {
    const manifest = manifestFor(target, "1.2.3");
    assert.equal(manifest.manifest_version, 3);
    assert.equal(manifest.version, "1.2.3");
  }
});

test("only Firefox gets the Gecko id", () => {
  assert.ok(manifestFor("firefox", "1.0.0").browser_specific_settings.gecko.id);
  assert.equal(manifestFor("chromium", "1.0.0").browser_specific_settings, undefined);
});
