import type { Sim, SimModule } from "./sim";
import type { ControlState, Environment, SimState } from "./types";
import type { CrashModule, PartView } from "@/crash";

interface Frame { at: number; state: SimState; controls: ControlState; utcMs: number; parts: readonly PartView[] | null }
export interface ReplayMoment { at: number; label: string }
export interface ReplayStatus { active: boolean; playing: boolean; at: number; start: number; end: number; speed: number; moments: ReplayMoment[] }
const angles = new Set(["headingTrue", "trackTrue", "roll", "pitch", "windDirTrue"]);

/** Session-only, bounded recording; playback never writes into the live flight model. */
export class FlightReplay implements SimModule {
  readonly name = "replay";
  private frames: Frame[] = [];
  private moments: ReplayMoment[] = [];
  private clock = 0;
  private sample = 0;
  private saved: { state: SimState; controls: ControlState; env: Environment; paused: boolean } | null = null;
  private offs: (() => void)[] = [];
  active = false;
  playing = false;
  at = 0;
  speed = 1;
  parts: readonly PartView[] | null = null;
  constructor(private sim: Sim) {
    this.offs.push(sim.events.on("touchdown", () => this.mark("Landing")));
    this.offs.push(sim.events.on("crash", () => this.mark("Impact")));
    this.offs.push(sim.events.on("liftoff", () => this.mark("Takeoff")));
  }
  get status(): ReplayStatus {
    return { active: this.active, playing: this.playing, at: this.at, start: this.frames[0]?.at ?? 0, end: this.frames.at(-1)?.at ?? 0, speed: this.speed, moments: [...this.moments] };
  }
  mark(label = "Flight moment") { if (!this.active) { this.moments.push({ at: this.clock, label }); if (this.moments.length > 100) this.moments.shift(); } }
  onSpawn() {
    this.active = this.playing = false;
    this.saved = null;
    this.parts = null;
    this.frames = [];
    this.moments = [];
    this.clock = this.sample = this.at = 0;
  }
  frame(sim: Sim, dt: number) {
    if (this.active) {
      sim.setPaused(true);
      if (this.playing) {
        this.at = Math.min(this.status.end, this.at + Math.min(dt, 0.25) * this.speed);
        if (this.at >= this.status.end) this.playing = false;
      }
      this.apply();
      return;
    }
    if (!sim.lastSpawn || sim.paused || sim.spawning) return;
    this.clock += Math.min(dt, 0.25);
    this.sample += dt;
    if (this.sample < 0.1 && this.frames.length) return;
    this.sample = 0;
    this.frames.push({ at: this.clock, state: structuredClone(sim.state), controls: structuredClone(sim.controls), utcMs: sim.env.utcMs, parts: structuredClone(sim.module<CrashModule>("crash")?.parts ?? null) });
    while (this.frames.length > 6000 || (this.frames[0]?.at ?? this.clock) < this.clock - 600) this.frames.shift();
    const start = this.frames[0]?.at ?? 0;
    this.moments = this.moments.filter(m => m.at >= start);
  }
  open(moment?: number): boolean {
    if (this.frames.length < 2) return false;
    if (!this.active) this.saved = { state: structuredClone(this.sim.state), controls: structuredClone(this.sim.controls), env: structuredClone(this.sim.env), paused: this.sim.paused };
    this.active = true;
    this.sim.setPaused(true);
    this.at = Math.max(this.status.start, (moment ?? this.status.end) - 20);
    this.playing = true;
    this.apply();
    return true;
  }
  seek(at: number) { this.at = Math.max(this.status.start, Math.min(this.status.end, at)); this.apply(); }
  close() {
    const saved = this.saved;
    this.active = this.playing = false;
    this.parts = null;
    this.saved = null;
    if (!saved) return;
    Object.assign(this.sim.state, saved.state);
    Object.assign(this.sim.controls, saved.controls);
    Object.assign(this.sim.env, saved.env);
    this.sim.setPaused(saved.paused);
  }
  private apply() {
    if (!this.active) return;
    let lo = 0, hi = this.frames.length - 1;
    while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); const f = this.frames[mid]; if (f && f.at <= this.at) lo = mid; else hi = mid - 1; }
    const a = this.frames[lo], b = this.frames[lo + 1] ?? a;
    if (!a || !b) return;
    const t = b.at > a.at ? Math.max(0, Math.min(1, (this.at - a.at) / (b.at - a.at))) : 0;
    const state = structuredClone(t < 0.5 ? a.state : b.state);
    const target = state as unknown as Record<string, unknown>;
    for (const key of Object.keys(a.state)) {
      const x = (a.state as unknown as Record<string, unknown>)[key], y = (b.state as unknown as Record<string, unknown>)[key];
      if (typeof x !== "number" || typeof y !== "number") continue;
      const delta = angles.has(key) ? ((y - x + 540) % 360) - 180 : y - x;
      target[key] = x + delta * t;
    }
    Object.assign(this.sim.state, state);
    this.parts = t < 0.5 ? a.parts : b.parts;
    Object.assign(this.sim.controls, structuredClone(t < 0.5 ? a.controls : b.controls));
    this.sim.env.utcMs = a.utcMs + (b.utcMs - a.utcMs) * t;
  }
  dispose() { this.close(); this.offs.forEach(off => off()); }
}