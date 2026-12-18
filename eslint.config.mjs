import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    ".lighthouseci/**",
    ".worktrees/**",
    ".prototypes/**",
    // The reference prototype (CLAUDE.md, Reference prototype) is the Tech Lead's, built and bundled by its own script.
    "design/prototype/**",
    "next-env.d.ts",
  ]),
  {
    // A new browser context is a new tab session, which shows the loader: `./support` skips it.
    files: ["e2e/**/*.ts"],
    ignores: ["e2e/support.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@playwright/test",
              importNames: ["test"],
              message: "Import test from ./support: it starts each test in a tab that has seen the loader.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
