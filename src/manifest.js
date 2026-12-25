/** Chromium and Firefox disagree on a few manifest keys, so each gets its own copy. */
export function manifestFor(target, version) {
  const manifest = {
    manifest_version: 3,
    name: "Doomscroll Confessor",
    version,
    description: "Scroll too long and a confessional opens. Say what you did.",
  };
  if (target === "firefox") {
    return {
      ...manifest,
      browser_specific_settings: {
        gecko: { id: "doomscroll-confessor@lost4onin.github.io", strict_min_version: "128.0" },
      },
    };
  }
  return { ...manifest, minimum_chrome_version: "120" };
}
