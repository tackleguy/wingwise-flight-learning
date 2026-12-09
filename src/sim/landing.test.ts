import { describe, expect, it } from "vitest";
import { AIRPORTS } from "@/lib/data/airports";
import { gradeLanding, rateCenterline, rateSmoothness } from "./landing";

describe("landing rating", () => {
  it("rates smoothness across vertical speed ranges", () => {
    expect(rateSmoothness(-75).tier).toBe("Butter");
    expect(rateSmoothness(-160).tier).toBe("Smooth");
    expect(rateSmoothness(-320).tier).toBe("Firm");
    expect(rateSmoothness(-650).tier).toBe("Hard");
  });

  it("rates centerline offset on and off runway", () => {
    expect(rateCenterline(3, true).tier).toBe("Spot-on");
    expect(rateCenterline(-10, true).tier).toBe("Good");
    expect(rateCenterline(22, true).tier).toBe("Fair");
    expect(rateCenterline(35, true).tier).toBe("Wide");
    expect(rateCenterline(0, false).tier).toBe("Off runway");
  });

  it("grades a centered gentle touchdown on KPAO runway 31 as S", () => {
    const kpao = AIRPORTS.find((a) => a.icao === "KPAO")!;
    const rwy31 = kpao.runways[0]!.ends.find((e) => e.id === "31")!;
    const r = gradeLanding({
      vsFpm: -85,
      iasKt: 58,
      bankDeg: 1,
      pitchDeg: 5,
      lat: rwy31.threshold.lat,
      lon: rwy31.threshold.lon,
      headingDeg: rwy31.trueHeading,
    });
    expect(r.onRunway).toBe(true);
    expect(r.smoothness).toBe("Butter");
    expect(r.centerlineTier).toBe("Spot-on");
    expect(r.grade).toBe("S");
    expect(r.vsFpm).toBe(-85);
  });
});