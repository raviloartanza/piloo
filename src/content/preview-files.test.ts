import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { readProjects } from "./projects";

// The files a project's `preview` names (`docs/ARCHITECTURE.md`, Data Model): the content loader checks
// only their place and extension, so this checks that they are there, as `DESIGN.md` (Effects, Ring
// Carousel 3D) sizes them.

const ONE_MEGABYTE = 1024 * 1024;
const SIZES = { wide: { width: 1024, height: 584 }, tall: { width: 540, height: 776 } } as const;
const publicFile = (path: string) => join(/* turbopackIgnore: true */ process.cwd(), "public", path);

describe("the previews' files", () => {
  const projects = readProjects();

  it("holds a project, so this checks something", () => {
    expect(projects.length).toBeGreaterThan(0);
  });

  for (const project of projects) {
    for (const kind of ["wide", "tall"] as const) {
      const { video, poster } = project.preview[kind];

      it(`${project.slug}: the ${kind} recording exists and is under 1 MB`, () => {
        expect(existsSync(publicFile(video)), video).toBe(true);
        expect(statSync(publicFile(video)).size).toBeLessThan(ONE_MEGABYTE);
      });

      it(`${project.slug}: the ${kind} poster exists, is under 1 MB, and is the recording's size`, async () => {
        expect(existsSync(publicFile(poster)), poster).toBe(true);
        expect(statSync(publicFile(poster)).size).toBeLessThan(ONE_MEGABYTE);
        const { width, height, format } = await sharp(publicFile(poster)).metadata();
        expect({ width, height, format }).toEqual({ ...SIZES[kind], format: "jpeg" });
      });
    }
  }
});
