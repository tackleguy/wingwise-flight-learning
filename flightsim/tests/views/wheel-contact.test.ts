import { describe, expect, it } from "vitest";
import { wheelBodyCorrection } from "@/views/wheel-contact";
import { visualSpecFor } from "@/views/model-spec";
describe("wheel runway contact", () => {
  it("raises a penetrating exterior so its lowest tyre clears the runway", () => { const clearances = [-0.6, -0.4, 0.1]; const lift = wheelBodyCorrection(clearances, true, 0, true); expect(Math.min(...clearances) + lift).toBeCloseTo(0.04); });
  it("does not move an airborne or gear-up aircraft", () => { expect(wheelBodyCorrection([-0.6], false, 100, true)).toBe(0); expect(wheelBodyCorrection([-0.6], true, 0, false)).toBe(0); });
  it("uses each model's own wheel locations rather than trainer contacts", () => { expect(visualSpecFor("B747").wheels).not.toEqual(visualSpecFor("c172p").wheels); expect(visualSpecFor("da40").tyreOrigin).toBe(true); });
});