import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { parseProject, parseProjects, readProjects, versionedPreview } from "./projects";

const FILE = "content/projects/piloo.json";

const piloo = {
  slug: "piloo",
  name: "Piloo",
  version: "v1.0.0",
  url: "https://piloo.site",
  preview: {
    wide: { video: "/projects/piloo/preview-wide.webm", poster: "/projects/piloo/preview-wide.jpg" },
    tall: { video: "/projects/piloo/preview-tall.webm", poster: "/projects/piloo/preview-tall.jpg" },
  },
  order: 1,
};

const withField = (path: string[], value: unknown) => {
  const copy = structuredClone(piloo) as Record<string, unknown>;
  let at = copy;
  // nosemgrep: javascript.lang.security.audit.prototype-pollution.prototype-pollution-loop.prototype-pollution-loop -- `path` holds literal field names of a test fixture; no visitor input reaches the loop.
  path.slice(0, -1).forEach((key) => (at = at[key] as Record<string, unknown>));
  if (value === undefined) delete at[path.at(-1)!];
  else at[path.at(-1)!] = value;
  return copy;
};

describe("parseProject", () => {
  it("accepts a project and returns its fields with the host its card shows, in lower case", () => {
    expect(parseProject(piloo, FILE)).toEqual({ ...piloo, host: "piloo.site" });
    expect(parseProject({ ...piloo, url: "https://Piloo.Site/path?x=1" }, FILE).host).toBe("piloo.site");
  });

  it("rejects a file that is not an object, naming the file", () => {
    expect(() => parseProject([piloo], FILE)).toThrow("content/projects/piloo.json: must be an object");
    expect(() => parseProject("piloo", FILE)).toThrow("content/projects/piloo.json: must be an object");
    expect(() => parseProject(null, FILE)).toThrow("content/projects/piloo.json: must be an object");
  });

  it.each([
    ["slug", "must be a non-empty text"],
    ["name", "must be a non-empty text"],
    ["version", "must be a non-empty text"],
    ["url", "must be a non-empty text"],
  ])("rejects a missing or empty %s, naming the file and the field", (field, rule) => {
    const message = `content/projects/piloo.json: ${field}: ${rule}`;
    expect(() => parseProject(withField([field], undefined), FILE)).toThrow(message);
    expect(() => parseProject(withField([field], "  "), FILE)).toThrow(message);
    expect(() => parseProject(withField([field], 7), FILE)).toThrow(message);
  });

  it("rejects a name that runs over more than one line", () => {
    expect(() => parseProject({ ...piloo, name: "Pi\nloo" }, FILE)).toThrow(
      "content/projects/piloo.json: name: must be one line of text",
    );
  });

  it.each(["Piloo", "pi loo", "-piloo", "piloo-", "pi--loo", "pi_loo"])("rejects the slug %j", (slug) => {
    expect(() => parseProject({ ...piloo, slug }, FILE)).toThrow(
      "content/projects/piloo.json: slug: must be lower case words joined by single hyphens",
    );
  });

  it("rejects a slug that differs from the file's name", () => {
    expect(() => parseProject({ ...piloo, slug: "other" }, FILE)).toThrow(
      "content/projects/piloo.json: slug: must be the file's name, piloo",
    );
  });

  it.each(["1.0.0", "v1.0", "v1.0.0-beta", "v01.0.0", "V1.0.0", "v1.0.0 "])("rejects the version %j", (version) => {
    expect(() => parseProject({ ...piloo, version }, FILE)).toThrow(
      "content/projects/piloo.json: version: must look like v1.4.2",
    );
  });

  it.each([
    ["http://piloo.site", "must be an absolute https: address"],
    ["//piloo.site", "must be an absolute https: address"],
    ["piloo.site", "must be an absolute https: address"],
    ["javascript:alert(1)", "must be an absolute https: address"],
    ["https://user:secret@piloo.site", "must not hold a user name or a password"],
  ])("rejects the address %j", (url, rule) => {
    expect(() => parseProject({ ...piloo, url }, FILE)).toThrow(`content/projects/piloo.json: url: ${rule}`);
  });

  it.each([
    ["preview.wide.video", "/projects/other/preview-wide.webm"],
    ["preview.wide.video", "/projects/piloo/../other/preview-wide.webm"],
    ["preview.wide.video", "https://piloo.site/projects/piloo/preview-wide.webm"],
    ["preview.wide.video", "//evil.example/projects/piloo/preview-wide.webm"],
    ["preview.wide.video", "/projects/piloo/preview-wide.webm?x=1"],
    ["preview.tall.video", "/projects/piloo/sub/preview-tall.webm"],
    ["preview.wide.poster", "/projects/piloo\\preview-wide.jpg"],
    ["preview.tall.poster", "projects/piloo/preview-tall.jpg"],
  ])("rejects %s at %j, which is not inside public/projects/piloo/", (field, value) => {
    const path = field.split(".");
    expect(() => parseProject(withField(path, value), FILE)).toThrow(
      `content/projects/piloo.json: ${field}: must be a file directly inside /projects/piloo/`,
    );
  });

  it.each([
    ["preview.wide.video", "/projects/piloo/preview-wide.mp4", ".webm"],
    ["preview.tall.video", "/projects/piloo/preview-tall.jpg", ".webm"],
    ["preview.wide.poster", "/projects/piloo/preview-wide.png", ".jpg"],
    ["preview.tall.poster", "/projects/piloo/preview-tall.webm", ".jpg"],
  ])("rejects %s at %j, which does not end in %s", (field, value, extension) => {
    expect(() => parseProject(withField(field.split("."), value), FILE)).toThrow(
      `content/projects/piloo.json: ${field}: must end in ${extension}`,
    );
  });

  it("rejects a preview that is missing, or one of its recordings", () => {
    expect(() => parseProject(withField(["preview"], undefined), FILE)).toThrow(
      "content/projects/piloo.json: preview: must be an object",
    );
    expect(() => parseProject(withField(["preview", "tall"], undefined), FILE)).toThrow(
      "content/projects/piloo.json: preview.tall: must be an object",
    );
    expect(() => parseProject(withField(["preview", "wide", "poster"], undefined), FILE)).toThrow(
      "content/projects/piloo.json: preview.wide.poster: must be a non-empty text",
    );
  });

  it.each([0, 11, 1.5, -1, "1", null])("rejects the order %j", (order) => {
    expect(() => parseProject({ ...piloo, order }, FILE)).toThrow(
      "content/projects/piloo.json: order: must be a whole number from 1 to 10",
    );
  });

  it("accepts the first and the tenth slot", () => {
    expect(parseProject({ ...piloo, order: 10 }, FILE).order).toBe(10);
  });
});

describe("parseProjects", () => {
  const second = {
    ...piloo,
    slug: "ledger",
    name: "Ledger",
    url: "https://ledger.piloo.site",
    order: 2,
    preview: {
      wide: { video: "/projects/ledger/a.webm", poster: "/projects/ledger/a.jpg" },
      tall: { video: "/projects/ledger/b.webm", poster: "/projects/ledger/b.jpg" },
    },
  };
  const file = (data: unknown, name: string) => ({ file: `content/projects/${name}.json`, data });

  it("returns the projects in the order of their slots, whatever the order of the files", () => {
    const projects = parseProjects([file(second, "ledger"), file(piloo, "piloo")]);
    expect(projects.map((project) => project.slug)).toEqual(["piloo", "ledger"]);
  });

  it("accepts no project at all: every slot is then empty", () => {
    expect(parseProjects([])).toEqual([]);
  });

  it("rejects two projects in one slot, naming both files", () => {
    expect(() => parseProjects([file(piloo, "piloo"), file({ ...second, order: 1 }, "ledger")])).toThrow(
      "content/projects/ledger.json: order: slot 1 is already taken by content/projects/piloo.json",
    );
  });

  it("rejects more than ten projects", () => {
    const eleven = Array.from({ length: 11 }, (_, index) =>
      file({ ...piloo, slug: `app-${index}`, order: Math.min(index + 1, 10) }, `app-${index}`),
    );
    expect(() => parseProjects(eleven)).toThrow("content/projects: at most 10 projects, found 11");
  });

  it("names the file that is invalid among valid ones", () => {
    expect(() => parseProjects([file(piloo, "piloo"), file({ ...second, url: "http://ledger.example" }, "ledger")])).toThrow(
      "content/projects/ledger.json: url: must be an absolute https: address",
    );
  });
});

describe("readProjects", () => {
  let folder = "";
  const folderWith = (files: Record<string, string>) => {
    folder = mkdtempSync(join(tmpdir(), "piloo-projects-"));
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
    return folder;
  };
  afterEach(() => folder && rmSync(folder, { recursive: true, force: true }));

  it("reads every .json file of the folder, in the order of the slots", () => {
    const dir = folderWith({ "piloo.json": JSON.stringify(piloo), "notes.txt": "not a project" });
    mkdirSync(join(dir, "sub"));
    expect(readProjects(dir).map((project) => project.slug)).toEqual(["piloo"]);
  });

  it("reads a folder with no project as no project", () => {
    expect(readProjects(folderWith({}))).toEqual([]);
  });

  it("fails on a file that is not JSON, naming the file", () => {
    const dir = folderWith({ "piloo.json": "{ not json" });
    expect(() => readProjects(dir)).toThrow(/piloo\.json: is not valid JSON/);
  });

  it("fails on an invalid field, naming the file and the field", () => {
    const dir = folderWith({ "piloo.json": JSON.stringify({ ...piloo, url: "http://piloo.site" }) });
    expect(() => readProjects(dir)).toThrow(/piloo\.json: url: must be an absolute https: address/);
  });

  it("reads the project files of the repository", () => {
    const projects = readProjects();
    expect(projects.length).toBeGreaterThan(0);
    expect(projects[0]).toMatchObject({ slug: "piloo", name: "Piloo", host: "piloo.site", order: 1 });
  });
});

describe("versionedPreview", () => {
  const { preview } = parseProject(piloo, FILE);
  const NAMES = ["preview-wide.webm", "preview-wide.jpg", "preview-tall.webm", "preview-tall.jpg"];
  let publicDir = "";
  const publicWith = (bytes: Record<string, string>) => {
    publicDir = mkdtempSync(join(tmpdir(), "piloo-public-"));
    mkdirSync(join(publicDir, "projects", "piloo"), { recursive: true });
    for (const [name, text] of Object.entries(bytes)) writeFileSync(join(publicDir, "projects", "piloo", name), text);
    return publicDir;
  };
  const recorded = (suffix = "") => Object.fromEntries(NAMES.map((name) => [name, `${name} as filmed${suffix}`]));
  const addresses = ({ wide, tall }: typeof preview) => [wide.video, wide.poster, tall.video, tall.poster];
  afterEach(() => publicDir && rmSync(publicDir, { recursive: true, force: true }));

  it("gives each file's address a version made of the first 8 hex digits of the SHA-256 of its bytes", () => {
    const dir = publicWith(recorded());
    const digest = (name: string) => createHash("sha256").update(`${name} as filmed`).digest("hex").slice(0, 8);
    expect(addresses(versionedPreview(preview, dir))).toEqual(
      ["preview-wide.webm", "preview-wide.jpg", "preview-tall.webm", "preview-tall.jpg"].map(
        (name) => `/projects/piloo/${name}?v=${digest(name)}`,
      ),
    );
  });

  it("keeps the addresses the same while the bytes are the same", () => {
    const dir = publicWith(recorded());
    expect(addresses(versionedPreview(preview, dir))).toEqual(addresses(versionedPreview(preview, dir)));
    // The same bytes under another folder stay the same too: only the content decides.
    const copy = publicWith(recorded());
    expect(addresses(versionedPreview(preview, copy))).toEqual(addresses(versionedPreview(preview, dir)));
  });

  it("changes the address of a file whose bytes changed, and no other", () => {
    const before = addresses(versionedPreview(preview, publicWith(recorded())));
    const after = addresses(versionedPreview(preview, publicWith({ ...recorded(), "preview-wide.webm": "filmed again" })));
    expect(after[0]).not.toBe(before[0]);
    expect(after[0]).toMatch(/^\/projects\/piloo\/preview-wide\.webm\?v=[0-9a-f]{8}$/);
    expect(after.slice(1)).toEqual(before.slice(1));
  });

  it("leaves the file part as the content file names it", () => {
    const { wide, tall } = versionedPreview(preview, publicWith(recorded()));
    expect([wide.video, wide.poster, tall.video, tall.poster].map((address) => address.split("?")[0])).toEqual([
      preview.wide.video,
      preview.wide.poster,
      preview.tall.video,
      preview.tall.poster,
    ]);
  });

  it("fails on a file that is not there, naming it", () => {
    const dir = publicWith({ ...recorded() });
    rmSync(join(dir, "projects", "piloo", "preview-tall.jpg"));
    expect(() => versionedPreview(preview, dir)).toThrow(/\/projects\/piloo\/preview-tall\.jpg: .*cannot be read/);
  });

  it("versions the repository's own files", () => {
    const { wide } = versionedPreview(readProjects()[0].preview);
    expect(wide.video).toMatch(/^\/projects\/piloo\/preview-wide\.webm\?v=[0-9a-f]{8}$/);
  });
});
