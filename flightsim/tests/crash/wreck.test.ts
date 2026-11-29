/**
 * Crash physics (src/crash/wreck.ts) with the real Rapier engine on flat ground.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { getAircraft } from "@/aircraft/catalog";
import { FG_MODELS } from "@/aircraft/fg-models.gen";
import { MAX_DEBRIS, Wreck, loadRapier, type Airframe, type PartName, type WreckStart } from "@/crash/wreck";

type Rapier = Awaited<ReturnType<typeof loadRapier>>;
let R: Rapier;
beforeAll(async () => {
  R = await loadRapier();
});

const LB = 0.45359237;

function airframe(id: "c172p" | "pa28" | "A320" = "c172p", gearDown = true): Airframe {
  const parts = FG_MODELS[id].crash!.parts;
  return {
    massKg: (id === "A320" ? 140000 : 2300) * LB,
    gearDown,
    parts: Object.entries(parts).map(([name, p]) => ({ name: name as PartName, nodes: p!.nodes, min: p!.min, max: p!.max, ...(p!.parent ? { parent: p!.parent } : {}), ...(p!.retractable ? { retractable: true } : {}) })),
  };
}

const flat = () => 100;

function start(over: Partial<WreckStart> = {}): WreckStart {
  return {
    lat: 37.6,
    lon: -122.1,
    altMslFt: 100 + getAircraft("c172p").cgHeightFt,
    groundElevFt: 100,
    headingTrue: 90,
    pitch: 0,
    roll: 0,
    vNorthKt: 0,
    vEastKt: 0,
    vsFpm: 0,
    rollRate: 0,
    pitchRate: 0,
    yawRate: 0,
    ...over,
  };
}

/** Run until settled (or `max` s); returns the wreck and the impacts seen. */
function run(w: Wreck, max = 40) {
  const impacts = [];
  for (let t = 0; t < max && !w.settled; t += 1 / 30) {
    w.step(1 / 30);
    impacts.push(...w.drainImpacts());
    const p = w.pose();
    expect(Number.isFinite(p.lat + p.lon + p.altMslFt + p.pitch + p.roll + p.headingTrue)).toBe(true);
  }
  return impacts;
}

const detached = (w: Wreck) => w.parts.filter((p) => p.detached).map((p) => p.name).sort();
const distanceM = (w: Wreck, s: WreckStart) => {
  const p = w.pose();
  return Math.hypot((p.lat - s.lat) * 111120, (p.lon - s.lon) * 111120 * Math.cos(s.lat * (Math.PI / 180)));
};

describe("crash physics", () => {
  it("keeps the attitude and position it is given", () => {
    const s = start({ altMslFt: 1100, headingTrue: 123, pitch: 5, roll: -10 });
    const w = Wreck.create(R, airframe(), s, flat);
    const p = w.pose();
    // (the physics engine works in single precision)
    expect(p.headingTrue).toBeCloseTo(123, 4);
    expect(p.pitch).toBeCloseTo(5, 4);
    expect(p.roll).toBeCloseTo(-10, 4);
    expect(p.lat).toBeCloseTo(s.lat, 7);
    expect(p.lon).toBeCloseTo(s.lon, 7);
    expect(p.altMslFt).toBeCloseTo(1100, 1);
    w.dispose();
  });

  it("an aircraft standing on its wheels stays standing; nothing breaks", () => {
    const w = Wreck.create(R, airframe(), start(), flat);
    run(w, 10);
    expect(w.settled).toBe(true);
    expect(detached(w)).toEqual([]);
    for (const g of ["gear_left", "gear_right", "gear_nose"] as const) expect(Math.abs(w.clearanceM(g)), g).toBeLessThan(0.05); // on its three wheels
    expect(w.clearanceM("body")).toBeGreaterThan(0.1);
    expect(w.debris.n).toBe(0); // nothing hit hard: no fragments
    expect(Math.abs(w.pose().pitch)).toBeLessThan(6);
    expect(Math.abs(w.pose().roll)).toBeLessThan(5);
    w.dispose();
  });

  it("a firm touchdown (300 ft/min) does not break the landing gear", () => {
    const w = Wreck.create(R, airframe(), start({ altMslFt: 100 + getAircraft("c172p").cgHeightFt + 0.3, vEastKt: 50, vsFpm: -300 }), flat);
    run(w, 4);
    expect(detached(w)).toEqual([]);
    w.dispose();
  });

  it("a very hard landing (1,500 ft/min) breaks the landing gear and the aircraft comes down on its fuselage", () => {
    const s = start({ vEastKt: 55, vsFpm: -1500, pitch: 9 }); // main wheels first, as in a flare
    const w = Wreck.create(R, airframe(), s, flat);
    const impacts = run(w);
    expect(w.settled).toBe(true);
    // a main leg breaks (often only one: the aircraft then leans over onto that side)
    expect(detached(w).filter((n) => n === "gear_left" || n === "gear_right").length).toBeGreaterThan(0);
    const lowest = Math.min(...["body", "fuselage_rear", "wing_left_inner", "wing_right_inner", "wing_left_outer", "wing_right_outer"].map((n) => w.clearanceM(n)).filter(Number.isFinite));
    expect(lowest).toBeLessThan(0.15); // down on the fuselage or a wing
    expect(lowest).toBeGreaterThan(-0.15); // …not in the ground
    expect(Math.abs(w.pose().roll)).toBeLessThan(45);
    const d = distanceM(w, s);
    expect(d).toBeGreaterThan(15);
    expect(d).toBeLessThan(250);
    expect(impacts.some((i) => i.broke)).toBe(true);
    // some fragments (gear, propeller), far fewer than a dive
    expect(w.debris.n).toBeGreaterThan(10);
    expect(w.debris.n).toBeLessThan(MAX_DEBRIS * 0.6);
    w.dispose();
  });

  it("gear broken by the crash itself comes off at once", () => {
    const w = Wreck.create(R, airframe(), start({ vEastKt: 50, vsFpm: -1100, broken: ["gear_left", "gear_right", "gear_nose"] }), flat);
    expect(detached(w)).toEqual(["gear_left", "gear_nose", "gear_right"]);
    run(w);
    expect(w.clearanceM("body")).toBeLessThan(0.15);
    w.dispose();
  });

  it("a wing tip touching at taxi speed does not tear the wing off", () => {
    const w = Wreck.create(R, airframe(), start({ altMslFt: 100 + getAircraft("c172p").cgHeightFt + 0.4, vEastKt: 15, vsFpm: -150, roll: 22 }), flat);
    run(w, 8);
    expect(detached(w).filter((n) => n.startsWith("wing"))).toEqual([]);
    w.dispose();
  });

  it("a steep dive into the ground at 80 kt breaks the aircraft apart; nothing ends up in the ground", () => {
    const s = start({ altMslFt: 108, vEastKt: 70, vsFpm: -4000, pitch: -35, roll: 20, rollRate: 15 });
    const w = Wreck.create(R, airframe(), s, flat);
    const impacts = run(w);
    expect(w.settled).toBe(true);
    const gone = detached(w);
    expect(gone.length).toBeGreaterThanOrEqual(8); // many pieces: wings, tips, tail surfaces, gear, propeller…
    expect(gone.some((n) => n.startsWith("wing"))).toBe(true);
    // pieces fly off on their own, not all as one lump
    expect(new Set(Object.values(w.carriers())).size).toBeGreaterThanOrEqual(4);
    // …and it shatters into hundreds of fragments, all lying on the ground in the end
    expect(w.debris.n).toBeGreaterThan(MAX_DEBRIS * 0.6);
    expect(w.debris.moving()).toBe(0);
    let lowest = Infinity;
    for (let i = 0; i < w.debris.n; i++) lowest = Math.min(lowest, w.debris.pos[i * 3 + 1]!);
    expect(lowest).toBeGreaterThan(-0.05); // flat test ground at 0 in the physics frame
    expect(impacts.length).toBeGreaterThan(2);
    expect(Math.max(...impacts.map((i) => i.strength))).toBeGreaterThan(0.5);
    for (const p of w.parts) if (!p.hidden) expect(w.clearanceM(p.name), p.name).toBeGreaterThan(-0.3);
    // broken-off pieces have moved away from where they were on the fuselage
    const moved = w.parts.filter((p) => p.detached && !p.hidden).map((p) => Math.hypot(p.delta[12]!, p.delta[13]!, p.delta[14]!));
    expect(Math.max(...moved)).toBeGreaterThan(0.5);
    w.dispose();
  });

  it("a break-up in the air (wings gone at 1,500 ft, 150 kt) falls, lands where it should and comes to rest", () => {
    const s = start({ altMslFt: 1600, vEastKt: 150, vsFpm: -500, pitch: -5, broken: ["wing_left_inner", "wing_right_inner"] });
    const w = Wreck.create(R, airframe(), s, flat);
    run(w, 90);
    expect(w.settled).toBe(true);
    expect(w.clearanceM("body")).toBeLessThan(0.5); // on the ground, not hanging in the air
    expect(w.clearanceM("body")).toBeGreaterThan(-0.3);
    expect(distanceM(w, s)).toBeGreaterThan(300); // it carried on a long way while falling
    w.dispose();
  });

  it("a piece that breaks off takes what hangs on it along (an inner wing takes its tip, aileron and flap)", () => {
    const w = Wreck.create(R, airframe(), start({ altMslFt: 1100, broken: ["wing_left_inner"] }), flat);
    const c = w.carriers();
    expect(c["wing_left_inner"]).toBe("wing_left_inner");
    expect(c["wing_left_outer"]).toBe("wing_left_inner");
    expect(c["aileron_left"]).toBe("wing_left_inner");
    expect(c["flap_left"]).toBe("wing_left_inner");
    expect(c["wing_right_outer"]).toBe("body"); // the other wing stays
    expect(c["elevator"]).toBe("body");
    w.dispose();
  });

  it("every model's pieces hang together in one tree from the fuselage", () => {
    for (const [id, m] of Object.entries(FG_MODELS)) {
      const parts = m.crash!.parts;
      expect(parts["body"], id).toBeDefined();
      expect(Object.keys(parts).length, id).toBeGreaterThanOrEqual(12);
      for (const [name, p] of Object.entries(parts)) {
        if (name === "body") continue;
        // following the parents always reaches the fuselage
        let at: string | undefined = name;
        for (let i = 0; i < 10 && at && at !== "body"; i++) at = parts[at]?.parent ?? "body";
        expect(at, `${id} ${name}`).toBe("body");
        expect(p!.nodes.length, `${id} ${name}`).toBeGreaterThan(0);
      }
    }
  });

  it("a gear-up landing with retractable gear slides on the belly (A320)", () => {
    const s = start({ altMslFt: 100 + 9, vEastKt: 130, vsFpm: -600 });
    const w = Wreck.create(R, airframe("A320", false), s, flat);
    run(w);
    expect(w.settled).toBe(true);
    expect(w.clearanceM("body")).toBeLessThan(0.2);
    expect(w.clearanceM("body")).toBeGreaterThan(-0.2);
    w.dispose();
  });
});
