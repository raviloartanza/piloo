import { expect, test } from "@playwright/test";

// docs/SECURITY.md, Input Validation.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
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

test("answers with the Content Security Policy and the Permissions Policy", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.headers()["content-security-policy"]).toBe(contentSecurityPolicy);
  expect(response?.headers()["permissions-policy"]).toBe(permissionsPolicy);
});
