import { spawn } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { portFromEnv } from "./test-port.ts";

/**
 * Runs a command and returns how it ended: its exit code (`null` when it was stopped) and its
 * output. A command still running after `deadline` ms is stopped with everything it started, so a
 * check that fails to stop the run leaves no Chromium behind.
 */
function finish(command: string, args: string[], env: Record<string, string> = {}, deadline = 25_000) {
  return new Promise<{ code: number | null; output: string }>((done) => {
    const child = spawn(command, args, { env: { ...process.env, ...env }, detached: true });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    const timer = setTimeout(() => process.kill(-child.pid!, "SIGKILL"), deadline);
    child.on("close", (code) => {
      clearTimeout(timer);
      done({ code, output });
    });
  });
}

const open: Server[] = [];

/** A server of another worktree: it holds a port and answers every request with a page. */
async function occupy(): Promise<number> {
  const server = createServer((_, response) => response.end("<!doctype html><title>other</title>"));
  open.push(server);
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return (server.address() as AddressInfo).port;
}

/** A port no server holds at this moment. */
async function freePort(): Promise<number> {
  const port = await occupy();
  await new Promise((done) => open.pop()!.close(done));
  return port;
}

beforeEach(() => {
  vi.resetModules();
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await Promise.all(open.splice(0).map((server) => new Promise((done) => server.close(done))));
});

describe("portFromEnv", () => {
  it("is the default port when the variable is unset", () => {
    expect(portFromEnv("PERF_PORT", 3200, {})).toBe(3200);
  });

  it("is the default port when the variable is empty", () => {
    expect(portFromEnv("PERF_PORT", 3200, { PERF_PORT: "" })).toBe(3200);
  });

  it("is the port the variable holds", () => {
    expect(portFromEnv("PERF_PORT", 3200, { PERF_PORT: "4242" })).toBe(4242);
  });

  it.each(["abc", "0", "65536", "32.5", "-1", "3200 "])("names the variable when it holds %j", (value) => {
    expect(() => portFromEnv("PERF_PORT", 3200, { PERF_PORT: value })).toThrow(/PERF_PORT/);
  });
});

describe("the configurations", () => {
  it("send the end-to-end run to E2E_PORT, and keep port 3100 when it is unset", async () => {
    vi.stubEnv("E2E_PORT", "");
    const unset = (await import("../playwright.config.ts")).default;
    expect(unset.use?.baseURL).toBe("http://127.0.0.1:3100");
    expect(unset.webServer).toMatchObject({
      url: "http://127.0.0.1:3100",
      command: expect.stringContaining("PORT=3100"),
    });

    vi.resetModules();
    vi.stubEnv("E2E_PORT", "3111");
    const set = (await import("../playwright.config.ts")).default;
    expect(set.use?.baseURL).toBe("http://127.0.0.1:3111");
    expect(set.webServer).toMatchObject({
      url: "http://127.0.0.1:3111",
      command: expect.stringContaining("PORT=3111"),
    });
  });

  it("send the performance run to PERF_PORT, and keep port 3200 when it is unset", async () => {
    vi.stubEnv("PERF_PORT", "");
    const unset = (await import("../lighthouserc.js")).default.ci.collect;
    expect(unset.url).toEqual(["http://127.0.0.1:3200/"]);
    expect(unset.startServerCommand).toContain("PORT=3200");

    vi.resetModules();
    vi.stubEnv("PERF_PORT", "3211");
    const set = (await import("../lighthouserc.js")).default.ci.collect;
    expect(set.url).toEqual(["http://127.0.0.1:3211/"]);
    expect(set.startServerCommand).toContain("PORT=3211");
  });
});

describe("require-free-port", () => {
  it("passes when no server holds the port", async () => {
    const port = await freePort();
    const { code } = await finish("node", ["scripts/require-free-port.ts", String(port), "PERF_PORT"]);
    expect(code).toBe(0);
  });

  it("fails with a message that names the port and the variable when a server holds it", async () => {
    const port = await occupy();
    const { code, output } = await finish("node", ["scripts/require-free-port.ts", String(port), "PERF_PORT"]);
    expect(code).toBe(1);
    expect(output).toContain(String(port));
    expect(output).toContain("PERF_PORT");
  });

  it("words its message so that Lighthouse CI does not take it for a server that started", async () => {
    // Lighthouse CI takes a server to be up as soon as its output matches `listen|ready`, its
    // default `startServerReadyPattern`, and then measures whatever answers on the port. A
    // message with "already" in it would match.
    const port = await occupy();
    const { output } = await finish("node", ["scripts/require-free-port.ts", String(port), "PERF_PORT"]);
    expect(output).not.toMatch(/listen|ready/i);
  });
});

// `test:perf` is `lhci autorun` twice, and `autorun` checks for Chromium before it collects.
// CI runs this suite before Chromium is installed, so the test runs the step that starts the
// server and measures, `lhci collect`, with the same configuration.
describe("test:perf when another server holds the performance port", () => {
  it("fails with a message that names the port, and reports no numbers", async () => {
    const port = await occupy();
    const { code, output } = await finish("npx", ["lhci", "collect"], { PERF_PORT: String(port) });

    expect(code).toBe(1);
    expect(output).toContain(String(port));
    // Lighthouse CI loads the page before it reports a number.
    expect(output).not.toMatch(/Running Lighthouse|Done running Lighthouse/i);
  }, 30_000);
});
