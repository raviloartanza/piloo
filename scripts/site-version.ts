import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The version before the first release (docs/ARCHITECTURE.md, Data Flow, Version). */
const FIRST_VERSION = "v1.0.0";
const RELEASE_TAG = "v[0-9]*.[0-9]*.[0-9]*";

function fromRepository(root: string): string {
  try {
    return execFileSync("git", ["describe", "--tags", "--abbrev=0", "--match", RELEASE_TAG], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    const message = (error as { stderr?: Buffer | string }).stderr?.toString() ?? "";
    if (/No names found|No tags can describe/.test(message)) return "";
    throw error;
  }
}

/** `git archive` fills `.git_archival.txt` with `git describe` of the commit it exports. */
function fromArchive(root: string): string {
  const file = join(root, ".git_archival.txt");
  if (!existsSync(file)) return "";
  const described = /^describe:\s*(v\d+\.\d+\.\d+)(?:-\d+-g[0-9a-f]+)?\s*$/m.exec(
    readFileSync(file, "utf8"),
  );
  return described?.[1] ?? "";
}

/**
 * The site's version: the release tag of the commit being built, else the latest tag
 * before it, else `v1.0.0`. Built from a checkout it asks git; built from the tarball
 * `bin/deploy` exports, which has no `.git`, it reads what `git archive` wrote.
 */
export function siteVersion(root: string = process.cwd()): string {
  const tag = existsSync(join(root, ".git")) ? fromRepository(root) : fromArchive(root);
  return tag || FIRST_VERSION;
}

/**
 * The year of the build, shown in the footer's copyright line (`docs/ARCHITECTURE.md`, Data Flow):
 * taken from the clock when the page is built, so no year is written in the code.
 */
export const siteYear = (now: Date = new Date()): string => String(now.getFullYear());
