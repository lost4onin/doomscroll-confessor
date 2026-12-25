import assert from "node:assert/strict";
import { existsSync } from "node:fs";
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

test("each browser gets the one background key it understands", () => {
  assert.deepEqual(manifestFor("chromium", "1.0.0").background, { service_worker: "worker.js" });
  assert.deepEqual(manifestFor("firefox", "1.0.0").background, { scripts: ["worker.js"] });
});

test("extension pages may run their own scripts and nothing else", () => {
  const policy = manifestFor("chromium", "1.0.0").content_security_policy.extension_pages;
  assert.match(policy, /default-src 'none'/);
  assert.doesNotMatch(policy, /unsafe|https?:/);
});

test("no site access is granted up front", () => {
  const manifest = manifestFor("chromium", "1.0.0");
  assert.equal(manifest.host_permissions, undefined);
  assert.deepEqual(manifest.optional_host_permissions, ["https://*/*"]);
});

test("every icon the manifest names is drawn", () => {
  const { icons } = manifestFor("chromium", "1.0.0");
  for (const path of Object.values(icons)) assert.ok(existsSync(`src/${path}`), path);
});
