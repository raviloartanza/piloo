import { defineConfig } from "@playwright/test";
import { portFromEnv } from "./scripts/test-port.ts";

/** The three sizes every test runs at (`STACK.md`, Quality bar). */
const projects = [
  { name: "laptop", viewport: { width: 1440, height: 900 }, touch: false },
  { name: "tablet", viewport: { width: 820, height: 1180 }, touch: true },
  { name: "phone", viewport: { width: 390, height: 844 }, touch: true },
];

/** Port 3100 unless `E2E_PORT` names another, so worktrees can run this suite side by side. */
const port = portFromEnv("E2E_PORT", 3100);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: [["list"], ["html", { open: "never" }]],
  // Playwright's browser hides its scrollbars, which the page still makes room for (`scrollbar-gutter: stable`): a laptop's
  // window would measure 15 px narrower than it paints. Every spec runs with the scrollbars a visitor's laptop draws; a touch
  // screen draws them over the page and reserves nothing.
  use: { baseURL: `http://127.0.0.1:${port}`, launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } },
  projects: projects.map(({ name, viewport, touch }) => ({
    name,
    use: { browserName: "chromium", viewport, hasTouch: touch, isMobile: touch },
  })),
  // The standalone build, started as the host starts it, never a server already running.
  webServer: {
    command: `HOSTNAME=127.0.0.1 PORT=${port} npm run start`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
  },
});
