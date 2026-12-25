import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["dist/**", "test-results/**", "playwright-report/**"] },
  js.configs.recommended,
  {
    rules: {
      eqeqeq: "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-restricted-properties": [
        "error",
        { property: "innerHTML", message: "Build nodes and set textContent." },
        { property: "outerHTML", message: "Build nodes and set textContent." },
        { property: "insertAdjacentHTML", message: "Build nodes and set textContent." },
      ],
    },
  },
  { files: ["src/**"], languageOptions: { globals: { ...globals.browser, chrome: "readonly" } } },
  {
    // The core is pure: the clock and the dice are handed in, never reached for.
    files: ["src/core/**"],
    languageOptions: { globals: { chrome: "off", document: "off", window: "off" } },
    rules: {
      "no-restricted-properties": [
        "error",
        { object: "Date", property: "now", message: "Take the time as an argument." },
        { object: "Math", property: "random", message: "Take the random source as an argument." },
      ],
    },
  },
  {
    // Callbacks handed to the browser run there, not in Node.
    files: ["e2e/**"],
    languageOptions: { globals: { ...globals.browser, chrome: "readonly" } },
    rules: { "no-empty-pattern": ["error", { allowObjectPatternsAsParameters: true }] },
  },
  {
    files: ["scripts/**", "tests/**", "e2e/**", "*.config.js"],
    languageOptions: { globals: globals.node },
  },
];
