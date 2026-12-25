const icons = Object.fromEntries([16, 32, 48, 128].map((size) => [size, `icons/${size}.png`]));

/** Chromium and Firefox disagree on a few manifest keys, so each gets its own copy. */
export function manifestFor(target, version) {
  const manifest = {
    manifest_version: 3,
    name: "Doomscroll Confessor",
    version,
    description: "Scroll too long and a confessional opens. Say what you did.",
    icons,
    action: { default_title: "Doomscroll Confessor", default_icon: icons },
    permissions: ["storage", "scripting"],
    // Nothing is granted up front; each listed site is asked for by name.
    optional_host_permissions: ["https://*/*"],
    options_ui: { page: "options.html", open_in_tab: true },
    content_security_policy: {
      extension_pages: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'",
    },
  };
  if (target === "firefox") {
    return {
      ...manifest,
      background: { scripts: ["worker.js"] },
      browser_specific_settings: {
        gecko: { id: "doomscroll-confessor@lost4onin.github.io", strict_min_version: "128.0" },
      },
    };
  }
  return {
    ...manifest,
    background: { service_worker: "worker.js" },
    minimum_chrome_version: "126",
  };
}
