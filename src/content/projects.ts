import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The projects of `docs/ARCHITECTURE.md` (Data Model), one file each under `content/projects/`, read
// only through this module, at build time. An invalid file fails the build, naming the file and the
// field (`docs/SECURITY.md`, Input Validation). Text is rendered as text, never as HTML.

const FOLDER = "content/projects";
/** The ring's slots (`DESIGN.md`, Effects, Ring Carousel 3D): a project's `order` is its slot, 1 to 10. */
export const SLOTS = 10;

/** One recording of what the application shows when it opens, and the picture its card shows before it plays: the application at rest. */
export type Recording = { video: string; poster: string };

export type Project = {
  slug: string;
  name: string;
  /** The application's latest release, shown only in the island's live line. */
  version: string;
  /** The application's own address, which the card opens. */
  url: string;
  /** The address's host in lower case, which the card shows. */
  host: string;
  /** A wide recording and a tall one, picked by the screen's width, under `public/projects/<slug>/`. */
  preview: { wide: Recording; tall: Recording };
  /** The project's slot, 1 to 10. */
  order: number;
};

const fail = (file: string, field: string, rule: string): never => {
  throw new Error(`${file}: ${field ? `${field}: ` : ""}${rule}`);
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const object = (value: unknown, file: string, field: string) =>
  isObject(value) ? value : fail(file, field, "must be an object");

function text(parent: Record<string, unknown>, file: string, field: string, key: string) {
  const value = parent[key];
  const at = field ? `${field}.${key}` : key;
  return typeof value === "string" && value.trim() !== "" ? value : fail(file, at, "must be a non-empty text");
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const VERSION = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const ONE_LINE = /^[^\p{Cc}]*$/u;
const FILE_NAME = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

/** A recording's file: directly inside `/projects/<slug>/` (which is `public/projects/<slug>/`), of one extension. */
function asset(preview: Record<string, unknown>, file: string, field: string, key: string, slug: string, extension: string) {
  const at = `${field}.${key}`;
  const value = text(preview, file, field, key);
  const folder = `/projects/${slug}/`;
  if (!value.startsWith(folder) || !FILE_NAME.test(value.slice(folder.length))) {
    return fail(file, at, `must be a file directly inside ${folder}`);
  }
  return value.endsWith(extension) ? value : fail(file, at, `must end in ${extension}`);
}

function recording(preview: Record<string, unknown>, file: string, kind: "wide" | "tall", slug: string): Recording {
  const field = `preview.${kind}`;
  const parent = object(preview[kind], file, field);
  return {
    video: asset(parent, file, field, "video", slug, ".webm"),
    poster: asset(parent, file, field, "poster", slug, ".jpg"),
  };
}

/** Checks one parsed file against the data model. `file` is its path, such as `content/projects/piloo.json`. */
export function parseProject(data: unknown, file: string): Project {
  const project = object(data, file, "");

  const slug = text(project, file, "", "slug");
  if (!SLUG.test(slug)) fail(file, "slug", "must be lower case words joined by single hyphens");
  const stem = file.slice(file.lastIndexOf("/") + 1).replace(/\.json$/, "");
  if (slug !== stem) fail(file, "slug", `must be the file's name, ${stem}`);

  const name = text(project, file, "", "name");
  if (!ONE_LINE.test(name)) fail(file, "name", "must be one line of text");

  const version = text(project, file, "", "version");
  if (!VERSION.test(version)) fail(file, "version", "must look like v1.4.2");

  const url = text(project, file, "", "url");
  let address: URL | undefined;
  try {
    address = new URL(url);
  } catch {
    // Not an address at all: the rule below says so.
  }
  if (address?.protocol !== "https:") fail(file, "url", "must be an absolute https: address");
  if (address!.username || address!.password) fail(file, "url", "must not hold a user name or a password");

  const preview = object(project.preview, file, "preview");
  const wide = recording(preview, file, "wide", slug);
  const tall = recording(preview, file, "tall", slug);

  const order = project.order;
  if (typeof order !== "number" || !Number.isInteger(order) || order < 1 || order > SLOTS) {
    fail(file, "order", `must be a whole number from 1 to ${SLOTS}`);
  }

  return { slug, name, version, url, host: address!.host, preview: { wide, tall }, order: order as number };
}

/**
 * The preview's four addresses as the page carries them: each file's address with a version made of
 * the first 8 hex digits of the SHA-256 of its bytes (`/projects/piloo/preview-wide.webm?v=3f2a9c1e`).
 * A recording filmed again keeps its file name, so without the version a browser, or a cache between
 * it and the server, would keep showing the old one; with it the address changes exactly when the
 * bytes do, and stays the same while they do not. `publicDir` is the repository's `public/` unless
 * one is given. It runs at build time only, as `readProjects` does.
 */
export function versionedPreview(
  preview: Project["preview"],
  publicDir = join(/*turbopackIgnore: true*/ process.cwd(), "public"),
): Project["preview"] {
  const versioned = (address: string) => {
    let bytes: Buffer;
    try {
      bytes = readFileSync(join(/*turbopackIgnore: true*/ publicDir, address));
    } catch (error) {
      throw new Error(`${address}: the file cannot be read (${(error as Error).message})`);
    }
    return `${address}?v=${createHash("sha256").update(bytes).digest("hex").slice(0, 8)}`;
  };
  const recording = ({ video, poster }: Recording): Recording => ({ video: versioned(video), poster: versioned(poster) });
  return { wide: recording(preview.wide), tall: recording(preview.tall) };
}

/** Checks every file and the set: at most ten projects, each in a slot of its own. Returns them in slot order. */
export function parseProjects(files: { file: string; data: unknown }[]): Project[] {
  if (files.length > SLOTS) throw new Error(`${FOLDER}: at most ${SLOTS} projects, found ${files.length}`);
  const taken = new Map<number, string>();
  const projects = files.map(({ file, data }) => {
    const project = parseProject(data, file);
    const holder = taken.get(project.order);
    if (holder) fail(file, "order", `slot ${project.order} is already taken by ${holder}`);
    taken.set(project.order, file);
    return project;
  });
  return projects.sort((a, b) => a.order - b.order);
}

/**
 * Reads the `.json` files of the folder (the repository's own unless one is given) and checks them. It
 * runs at build time only, when the page is rendered to static HTML, so nothing here reaches the
 * standalone output; the `turbopackIgnore` comments keep Turbopack from tracing the whole project into it.
 */
export function readProjects(dir = join(/*turbopackIgnore: true*/ process.cwd(), FOLDER)): Project[] {
  const names = readdirSync(/*turbopackIgnore: true*/ dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort();
  return parseProjects(
    names.map((name) => {
      const file = `${FOLDER}/${name}`;
      try {
        return { file, data: JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ dir, name), "utf8")) as unknown };
      } catch (error) {
        throw new Error(`${file}: is not valid JSON (${(error as Error).message})`);
      }
    }),
  );
}
