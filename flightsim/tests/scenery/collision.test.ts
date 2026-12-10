import { describe, expect, it } from "vitest";
import { BuildingCollisions, sweptBuilding, type SolidBuilding } from "@/core/building-collision";
import { makeLocalFrame } from "@/scenery/geo";
const building: SolidBuilding = { polygon: [[-5, -5], [5, -5], [5, 5], [-5, 5]], bottom: 0, top: 20, label: "Hangar" };
describe("solid buildings", () => {
  it("detects crossing a wall even when both flight samples are outside", () => { expect(sweptBuilding([-20, 0, 5], [20, 0, 5], building)).toBe(true); });
  it("allows flight above the roof", () => { expect(sweptBuilding([-20, 0, 30], [20, 0, 30], building)).toBe(false); });
  it("detects a descent into the roof", () => { expect(sweptBuilding([0, 0, 30], [0, 0, 10], building)).toBe(true); });
  it("allows clearance below elevated jetways", () => { expect(sweptBuilding([-20, 0, 0], [20, 0, 0], { ...building, bottom: 4 })).toBe(false); });
  it("removes solid obstacles when their scenery is unloaded", () => {
    const registry = new BuildingCollisions(); registry.register("hangar", makeLocalFrame(0, 0, 0), [building]);
    const p = { lat: 0, lon: 0, altMslFt: 20 };
    expect(registry.hit(p, p)).toBe("Hangar"); registry.remove("hangar"); expect(registry.hit(p, p)).toBeNull();
  });
});