import { defineConfig } from "@playwright/test";

const port = Number(process.env.SITE_PORT ?? 4195);
const basePath = "/agentic-engineering-playbook/";
const baseURL = "http://127.0.0.1:" + port + basePath;
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  workers: 1,
  forbidOnly: true,
  reporter: "line",
  use: {
    baseURL,
    headless: true,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      grepInvert: /@tablet/,
      use: { viewport: { width: 1280, height: 900 } },
    },
    {
      name: "mobile",
      grepInvert: /@tablet/,
      use: {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "tablet",
      grep: /@tablet/,
      use: {
        viewport: { width: 768, height: 930 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    cwd: "..",
    command:
      `pnpm build && pnpm preview --base=${basePath} --strictPort --host 127.0.0.1 --port ` +
      port,
    url: baseURL,
    reuseExistingServer: false,
  },
});
