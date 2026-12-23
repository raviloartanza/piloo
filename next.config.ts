import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { siteVersion, siteYear } from "./scripts/site-version.ts";

// docs/SECURITY.md, Input Validation.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");
const permissionsPolicy = "camera=(), microphone=(), geolocation=(), payment=()";

export default function nextConfig(phase: string): NextConfig {
  return {
    output: "standalone",
    // TOOLKIT.md, Three.js: the package ships ES modules for the bundler to compile with the app.
    transpilePackages: ["three"],
    // The agent files `next dev` writes are documents, and a reminder to upgrade could stop a build.
    agentRules: false,
    experimental: { agentUpgrade: false },
    env: { SITE_VERSION: siteVersion(), SITE_YEAR: siteYear() },
    turbopack: {
      rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
    },
    // `next dev` needs `eval` for its overlay and refresh, which the policy forbids.
    headers: async () =>
      phase === PHASE_DEVELOPMENT_SERVER
        ? []
        : [
            {
              source: "/:path*",
              headers: [
                { key: "Content-Security-Policy", value: contentSecurityPolicy },
                { key: "Permissions-Policy", value: permissionsPolicy },
              ],
            },
          ],
  };
}
