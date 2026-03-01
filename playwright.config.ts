import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  use: {
    headless: true,
    viewport: { width: 390, height: 844 },
    baseURL: "https://golf-app-ebon.vercel.app",
  },
  reporter: "list",
});
