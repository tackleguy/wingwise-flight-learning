import { describe, expect, it } from "vitest";
import { SimEngine } from "./engine";
import { WEATHER_PRESETS } from "./environment";

function makeSim(
  perfId: string,
  overrides?: { windDir?: number; windKt?: number; onGround?: boolean; iasKt?: number; altMslFt?: number; precipitation?: "none" | "rain" },
) {
  const w = {
    ...WEATHER_PRESETS["cavu"]!.weather,
    timeOfDay: 13,
    windDir: overrides?.windDir ?? 0,
    windKt: overrides?.windKt ?? 0,
    gustKt: overrides?.windKt ?? 0,
    precipitation: overrides?.precipitation ?? "none",
  };
  return new SimEngine({
    perfId,
    magVar: 0,
    weather: w,
    start: {
      lat: 37.46,
      lon: -122.11,
      altMslFt: overrides?.altMslFt ?? 10,
      groundElevFt: 10,
      heading: 360,
      iasKt: overrides?.iasKt ?? 0,
      onGround: overrides?.onGround ?? true,
      engineRunning: true,
      throttle: 1,
    },
  });
}

describe("detailed flight physics", () => {
  it("single-engine piston exhibits P-factor left-turning tendency on takeoff roll", () => {
    const sim = makeSim("c172", { onGround: true });
    sim.setControls({ throttle: 1, parkingBrake: false, rudder: 0 });
    for (let i = 0; i < 60; i++) sim.advance(0.05);
    const s = sim.getSnapshot();
    expect(s.aircraft.heading).toBeLessThan(360);
    expect(s.aircraft.heading).toBeGreaterThan(330);
  });

  it("crosswind from the right causes weathervaning to the right on ground roll", () => {
    const sim = makeSim("b738", { onGround: true, windDir: 90, windKt: 20 });
    sim.setControls({ throttle: 1, parkingBrake: false, rudder: 0 });
    for (let i = 0; i < 140; i++) sim.advance(0.05);
    const s = sim.getSnapshot();
    expect(s.aircraft.heading).toBeGreaterThan(0.5);
    expect(s.aircraft.heading).toBeLessThan(25);
  });

  it("wet runway reduces braking deceleration compared to dry runway", () => {
    const dry = makeSim("c172", { onGround: true, precipitation: "none" });
    const wet = makeSim("c172", { onGround: true, precipitation: "rain" });
    dry.setControls({ throttle: 1, brakes: 0, parkingBrake: false });
    wet.setControls({ throttle: 1, brakes: 0, parkingBrake: false });
    for (let i = 0; i < 40; i++) {
      dry.advance(0.05);
      wet.advance(0.05);
    }
    dry.setControls({ throttle: 0, brakes: 1 });
    wet.setControls({ throttle: 0, brakes: 1 });
    for (let i = 0; i < 30; i++) {
      dry.advance(0.05);
      wet.advance(0.05);
    }
    expect(wet.getSnapshot().aircraft.gsKt).toBeGreaterThan(dry.getSnapshot().aircraft.gsKt);
  });
});