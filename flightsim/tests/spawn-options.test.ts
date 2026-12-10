import { describe, expect, it } from "vitest";
import { validateSpawnRequest } from "@/core/spawn-options";
import { planSpawn } from "@/core/spawn";
import { makeSim, worldData } from "./helpers";

describe("worldwide placement", () => {
  it.each([[90, 180], [-90, -180], [-33.8568, 151.2153], [0, 0]])("preserves coordinates %s, %s without requiring an airport", (lat, lon) => {
    const sim = makeSim();
    const p = planSpawn({ kind: "air", lat, lon, altFtMsl: 8000, kias: 120 }, worldData(), sim.env);
    expect(p.lat).toBe(lat);
    expect(p.lon).toBe(lon);
    expect(p.airportIdent).toBeNull();
  });
  it.each([{ lat: 91, lon: 0 }, { lat: 0, lon: -181 }, { lat: Number.NaN, lon: 20 }, { lat: 0, lon: Number.POSITIVE_INFINITY }])("rejects invalid coordinates %j", (position) => {
    expect(() => validateSpawnRequest({ kind: "air", ...position })).toThrow();
  });
  it("requires both coordinates", () => {
    expect(() => validateSpawnRequest({ kind: "air", lat: 40 })).toThrow("both latitude and longitude");
  });
  it("preserves selected altitude before spawning", () => {
    const sim = makeSim();
    const p = planSpawn({ kind: "air", lat: -33.8568, lon: 151.2153, altFtMsl: 8500 }, worldData(), sim.env);
    expect(p.altFtMsl).toBe(8500);
    expect(p.heightAboveRefFt).toBeNull();
  });
  it("preserves selected speed before spawning", () => {
    const sim = makeSim();
    const p = planSpawn({ kind: "air", lat: 48.8584, lon: 2.2945, kias: 115 }, worldData(), sim.env);
    expect(p.kias).toBe(115);
  });
  it("supports a selected height above local terrain", async () => {
    const sim = makeSim(1000 / 3.280839895);
    const r = await sim.spawn({ kind: "air", lat: -33.8568, lon: 151.2153, heightAboveGroundFt: 4000, kias: 110 });
    expect(r.altFtMsl).toBeCloseTo(5000, 0);
    expect(sim.state.kcas).toBeCloseTo(110, 0);
    sim.dispose();
  });
  it("spawns at the selected MSL altitude and speed in the real flight model", async () => {
    const sim = makeSim();
    const r = await sim.spawn({ kind: "air", lat: 48.8584, lon: 2.2945, altFtMsl: 6500, kias: 115, headingTrue: 270 });
    expect(r.lat).toBe(48.8584);
    expect(r.lon).toBe(2.2945);
    expect(r.altFtMsl).toBe(6500);
    expect(sim.state.kcas).toBeCloseTo(115, 0);
    expect(r.headingTrue).toBe(270);
    sim.dispose();
  });
  it("places a ground start on the local terrain, stationary with parking brake", async () => {
    const sim = makeSim(100);
    const r = await sim.spawn({ kind: "ground", lat: 0, lon: 0, headingTrue: 90 });
    expect(r.onGround).toBe(true);
    expect(r.altFtMsl).toBeCloseTo(100 * 3.280839895 + sim.aircraft.cgHeightFt, 1);
    expect(sim.state.gsKt).toBeLessThan(0.1);
    expect(sim.controls.parkingBrake).toBe(true);
    sim.dispose();
  });
  it("allows selected altitude and speed on short final", () => {
    const sim = makeSim();
    const p = planSpawn({ kind: "final", airportIdent: "KSFO", altFtMsl: 1800, kias: 90 }, worldData(), sim.env);
    expect(p.altFtMsl).toBe(1800);
    expect(p.kias).toBe(90);
  });
  it.each([{ kias: 0 }, { kias: Number.NaN }, { altFtMsl: Number.POSITIVE_INFINITY }, { heightAboveGroundFt: 10 }])("rejects invalid flight conditions %j", (conditions) => {
    expect(() => validateSpawnRequest({ kind: "air", ...conditions })).toThrow();
  });
});