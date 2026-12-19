import { describe, expect, it } from "vitest";
import { CAT_VOXELS } from "../particles";
import { buildCat, NB } from "./model";

describe("the cat's model", () => {
  it("has as many voxels as the background's particle field skips, so the field's layout stays the reference's", async () => {
    const model = await buildCat();
    expect(model.count).toBe(CAT_VOXELS);
  });

  it("carries every voxel on one of the 21 bones, with one value for each of its attributes", async () => {
    const model = await buildCat();
    expect(NB).toBe(21);
    expect(model.pos).toHaveLength(model.count * 3);
    expect(model.nrm).toHaveLength(model.count * 4);
    expect(model.face).toHaveLength(model.count * 4);
    expect(model.bone).toHaveLength(model.count);
    expect(Math.max(...model.bone)).toBeLessThan(NB);
    expect(Math.min(...model.bone)).toBeGreaterThanOrEqual(0);
    expect(Array.from(model.pos).every(Number.isFinite)).toBe(true);
  });

  it("builds the same cat every time", async () => {
    const [first, second] = [await buildCat(), await buildCat()];
    expect(second.pos).toEqual(first.pos);
    expect(second.code).toEqual(first.code);
  });
});
