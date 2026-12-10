import { describe, expect, it } from "vitest";
import { FlightReplay } from "@/core/replay";
import { makeSim } from "./helpers";

async function recorded() {
  const sim = makeSim();
  const replay = sim.use(new FlightReplay(sim));
  await sim.spawn({ kind: "runway", airportIdent: "KPAO" });
  for (let i = 0; i < 40; i++) { sim.state.lat = 37 + i * 0.001; sim.state.headingTrue = i < 20 ? 359 : 1; replay.frame(sim, 0.1); }
  return { sim, replay };
}
describe("flight replay", () => {
  it("restores the exact live flight and controls after seeking and playback", async () => {
    const { sim, replay } = await recorded();
    sim.controls.throttle = 0.73;
    const live = structuredClone(sim.state), controls = structuredClone(sim.controls), env = structuredClone(sim.env);
    expect(replay.open()).toBe(true);
    expect(sim.paused).toBe(true);
    replay.seek(1);
    expect(sim.state.lat).toBeLessThan(live.lat);
    replay.close();
    expect(sim.state).toEqual(live);
    expect(sim.controls).toEqual(controls);
    expect(sim.env).toEqual(env);
    expect(sim.paused).toBe(false);
    sim.dispose();
  });
  it("marks landing events and does not emit them again during replay", async () => {
    const { sim, replay } = await recorded();
    let touchdowns = 0;
    sim.events.on("touchdown", () => touchdowns++);
    sim.events.emit("touchdown", { lat: sim.state.lat, lon: sim.state.lon, vsFpm: -100, kcas: 60, rollDeg: 0, pitchDeg: 3, driftDeg: 0, headingTrue: sim.state.headingTrue, gLoad: 1.2 });
    const landing = replay.status.moments.find(m => m.label === "Landing");
    expect(landing).toBeDefined();
    replay.open(landing?.at);
    for (let i = 0; i < 40; i++) replay.frame(sim, 0.1);
    expect(touchdowns).toBe(1);
    sim.dispose();
  });
  it("interpolates heading through north rather than spinning backwards", async () => {
    const { sim, replay } = await recorded();
    replay.open(); replay.seek(2.05);
    expect(Math.abs(sim.state.headingTrue - 360)).toBeLessThan(0.01);
    sim.dispose();
  });
  it("clears the recording on a new flight and rejects empty replay", async () => {
    const { sim, replay } = await recorded();
    replay.onSpawn();
    expect(replay.open()).toBe(false);
    expect(replay.status.moments).toHaveLength(0);
    sim.dispose();
  });
});