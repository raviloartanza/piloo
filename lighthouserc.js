import { chromium } from "@playwright/test";
import { portFromEnv } from "./scripts/test-port.ts";

/** Port 3200 unless `PERF_PORT` names another, so worktrees can run this check side by side. */
const port = portFromEnv("PERF_PORT", 3200);

// The Quality bar of STACK.md: median of three runs, on the mobile preset (Lighthouse's
// default) and, with `--collect.settings.preset=desktop`, on the desktop preset. A page is
// added to `url` with the ticket that makes it.
const config = {
  ci: {
    collect: {
      url: [`http://127.0.0.1:${port}/`],
      numberOfRuns: 3,
      // Lighthouse CI measures whatever answers on the port, so it never starts on a port another
      // server holds: the command stops there with a message that names the port.
      startServerCommand: `node scripts/require-free-port.ts ${port} PERF_PORT && HOSTNAME=127.0.0.1 PORT=${port} npm run start`,
      chromePath: chromium.executablePath(),
      settings: { chromeFlags: "--no-sandbox" },
    },
    assert: {
      aggregationMethod: "median",
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["error", { maxNumericValue: 200 }],
      },
    },
  },
};

export default config;
