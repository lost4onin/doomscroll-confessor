import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 45_000,
  workers: 3,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
});
