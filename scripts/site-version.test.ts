import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { siteVersion, siteYear } from "./site-version.ts";

const projectRoot = process.cwd();
const scratch: string[] = [];

function folder(): string {
  const dir = mkdtempSync(join(tmpdir(), "piloo-version-"));
  scratch.push(dir);
  return dir;
}

function git(dir: string, ...args: string[]): string {
  return execFileSync(
    "git",
    ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args],
    { cwd: dir, encoding: "utf8" },
  );
}

/** A repository with the two files that make `git archive` carry the version. */
function repository(): string {
  const dir = folder();
  git(dir, "init", "-q", "-b", "main");
  for (const file of [".gitattributes", ".git_archival.txt"]) {
    copyFileSync(join(projectRoot, file), join(dir, file));
  }
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", "first");
  return dir;
}

function commit(dir: string, message: string): void {
  git(dir, "commit", "-q", "--allow-empty", "-m", message);
}

/** The source as the deploy script receives it: a tarball of one commit, with no `.git`. */
function exported(dir: string): string {
  const target = folder();
  const tarball = join(target, "source.tar");
  git(dir, "archive", "--format=tar", "-o", tarball, "HEAD");
  const source = join(target, "source");
  mkdirSync(source);
  execFileSync("tar", ["-xf", tarball, "-C", source]);
  return source;
}

afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe.each([
  ["a repository", (dir: string) => dir],
  ["an exported archive", exported],
])("siteVersion in %s", (_, where) => {
  it("is the tag of a tagged commit", () => {
    const dir = repository();
    git(dir, "tag", "v1.2.3");
    expect(siteVersion(where(dir))).toBe("v1.2.3");
  });

  it("is the latest tag before an untagged commit", () => {
    const dir = repository();
    git(dir, "tag", "v1.0.0");
    commit(dir, "second");
    git(dir, "tag", "v1.1.0");
    commit(dir, "third");
    expect(siteVersion(where(dir))).toBe("v1.1.0");
  });

  it("is v1.0.0 when the repository has no tag", () => {
    const dir = repository();
    commit(dir, "second");
    expect(siteVersion(where(dir))).toBe("v1.0.0");
  });

  it("ignores a tag that is not a release", () => {
    const dir = repository();
    git(dir, "tag", "v2.0.0");
    commit(dir, "second");
    git(dir, "tag", "scratch");
    expect(siteVersion(where(dir))).toBe("v2.0.0");
  });
});

describe("siteYear", () => {
  it("is the year of the date it is given, as four digits", () => {
    expect(siteYear(new Date(2031, 5, 1))).toBe("2031");
    expect(siteYear(new Date(2027, 0, 1))).toBe("2027");
  });

  it("is the year of now when it is given no date", () => {
    expect(siteYear()).toBe(String(new Date().getFullYear()));
  });
});
