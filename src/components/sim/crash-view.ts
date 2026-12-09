/**
 * Crash physics for the Scenario Simulator's 3D view.
 *
 * When the flight ends in a crash, the simple flight model stops (src/sim/engine.ts keeps how the
 * aircraft was moving in `crashMotion`). From that moment the aircraft is moved by rigid-body crash
 * physics: it keeps its speed and spin, hits, bounces, slides and tumbles, and landing gear, wings
 * and tail break off. The physics is the same as the World Flight Simulator's —
 * flightsim/src/crash/wreck.ts, using Rapier (open source, Apache-2.0, https://rapier.rs), which is
 * downloaded only when a crash happens. Pieces are the FlightGear model's own parts (the crash data
 * stored in each model file); dust, smoke and an impact thump are made here.
 *
 * Frames: the 3D view's world is x east, y up, z south (metres) — the same axes as the physics.
 */
import * as THREE from "three";
import {
  DEBRIS_COLORS,
  MAX_DEBRIS,
  Wreck,
  type Airframe,
  type AirframePart,
  type PartName,
  type WreckPose,
} from "../../../flightsim/src/crash/wreck";
import type { CrashMotion } from "@/sim/types";
import type { FgAircraft } from "./fg-aircraft";

const M_PER_FT = 0.3048;
const LB = 0.45359237;

type Rapier = typeof import("@dimforge/rapier3d-compat");
let rapier: Promise<Rapier> | null = null;

/**
 * Download and start Rapier (browser only). The server build leaves it out completely: the
 * `import.meta.env.SSR` test is decided when the site is built, so the import disappears there.
 */
function loadPhysics(): Promise<Rapier> {
  if (import.meta.env.SSR)
    return Promise.reject(new Error("crash physics runs in the browser only"));
  rapier ??= import("@dimforge/rapier3d-compat")
    .then(async (mod) => {
      const R = ((mod as unknown as { default?: Rapier }).default ?? mod) as Rapier;
      // the compat build hands its embedded WebAssembly over the old way and warns about it: noise
      const warn = console.warn;
      console.warn = (...a: unknown[]) => {
        if (!String(a[0]).includes("deprecated parameters")) warn(...a);
      };
      try {
        await R.init();
      } finally {
        console.warn = warn;
      }
      return R;
    })
    .catch((err: unknown) => {
      rapier = null;
      throw err;
    });
  return rapier;
}

/** Pieces already broken by what caused the crash. */
function brokenBy(m: CrashMotion): PartName[] {
  // a break-up in the air: the wings come off at the root (older model files: the whole wings)
  if (m.structural) return ["wing_left_inner", "wing_right_inner", "wing_left", "wing_right"];
  if (/hard impact/i.test(m.reason))
    return ["gear_left", "gear_right", "gear_nose", "gear_tail", "gear"];
  if (/nose-first/i.test(m.reason)) return ["gear_nose"];
  return [];
}

function airframeOf(m: CrashMotion, fg: FgAircraft | null, spanM: number): Airframe {
  const massKg = Math.max(300, m.weightLb * LB);
  const parts: AirframePart[] = [];
  if (fg?.crash) {
    const k = fg.scale;
    for (const [name, p] of Object.entries(fg.crash.parts)) {
      if (!p) continue;
      parts.push({
        name: name as PartName,
        nodes: p.nodes,
        min: [p.min[0] * k, p.min[1] * k, p.min[2] * k],
        max: [p.max[0] * k, p.max[1] * k, p.max[2] * k],
        ...(p.parent ? { parent: p.parent } : {}),
        ...(p.retractable ? { retractable: true } : {}),
      });
    }
  }
  if (!parts.length) {
    // the simple drawn shape: one box the size of the aircraft
    const len = spanM * 0.8;
    parts.push({
      name: "body",
      nodes: [],
      min: [-spanM / 2, -0.6, -len / 2],
      max: [spanM / 2, 1, len / 2],
    });
  }
  return { massKg, gearDown: m.gearDown, parts };
}

// ---------------------------------------------------------------- dust and smoke

function puffTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let i = 0; i <= 8; i++) {
      const r = i / 8;
      grad.addColorStop(
        r,
        `rgba(255,255,255,${(0.85 * Math.exp(-4 * r * r) * (1 - r)).toFixed(3)})`,
      );
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

interface Puff {
  sprite: THREE.Sprite;
  vel: THREE.Vector3;
  age: number;
  life: number;
  size0: number;
  size1: number;
  alpha: number;
  rise: number;
}

class Puffs {
  readonly group = new THREE.Group();
  private readonly tex = puffTexture();
  private readonly live: Puff[] = [];
  private seed = 20261116;

  private rand(): number {
    this.seed ^= this.seed << 13;
    this.seed ^= this.seed >>> 17;
    this.seed ^= this.seed << 5;
    return (this.seed >>> 0) / 4294967296;
  }

  spawn(
    at: THREE.Vector3,
    vel: THREE.Vector3,
    o: {
      life: number;
      size0: number;
      size1: number;
      alpha: number;
      color: number;
      rise: number;
      additive?: boolean;
    },
  ): void {
    if (this.live.length > 480) this.remove(0);
    const mat = new THREE.SpriteMaterial({
      map: this.tex,
      color: o.color,
      transparent: true,
      depthWrite: false,
      opacity: 0,
      blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(at);
    sprite.scale.setScalar(o.size0);
    this.group.add(sprite);
    this.live.push({
      sprite,
      vel,
      age: 0,
      life: o.life,
      size0: o.size0,
      size1: o.size1,
      alpha: o.alpha,
      rise: o.rise,
    });
  }

  dust(at: THREE.Vector3, strength: number): void {
    const n = Math.round(3 + 14 * strength);
    for (let i = 0; i < n; i++) {
      const a = this.rand() * Math.PI * 2;
      const sp = (2 + 7 * strength) * (0.4 + 0.6 * this.rand());
      const shade = 0.5 + 0.12 * this.rand();
      const color = new THREE.Color(shade + 0.1, shade + 0.03, shade - 0.07).getHex();
      this.spawn(
        at.clone().setY(at.y + 0.3),
        new THREE.Vector3(Math.cos(a) * sp, (0.8 + 3 * strength) * this.rand(), Math.sin(a) * sp),
        {
          life: 1.8 + 2 * this.rand() + 1.5 * strength,
          size0: 0.8 + 1.2 * strength,
          size1: 3 + 6 * strength + 2 * this.rand(),
          alpha: 0.4 + 0.3 * strength,
          color,
          rise: 0.2,
        },
      );
    }
  }

  smoke(at: THREE.Vector3): void {
    const g = 0.1 + 0.08 * this.rand();
    this.spawn(
      at.clone().setY(at.y + 1),
      new THREE.Vector3(1.1 * (this.rand() - 0.5), 2.4 + 1.8 * this.rand(), 1.1 * (this.rand() - 0.5)),
      {
        life: 8 + 4 * this.rand(),
        size0: 1.5,
        size1: 11 + 6 * this.rand(),
        alpha: 0.52,
        color: new THREE.Color(g, g, g).getHex(),
        rise: 1.1,
      },
    );
  }

  fireball(at: THREE.Vector3, strength: number): void {
    const count = Math.round(6 + 16 * strength);
    for (let i = 0; i < count; i++) {
      const a = this.rand() * Math.PI * 2;
      const sp = (2.5 + 9 * strength) * (0.3 + 0.7 * this.rand());
      const hot = this.rand();
      const color = hot > 0.65 ? 0xfff0b3 : hot > 0.3 ? 0xff7b1a : 0xe62e00;
      this.spawn(
        at.clone().setY(at.y + 0.5 + this.rand() * 0.8),
        new THREE.Vector3(Math.cos(a) * sp, 2 + 6 * strength * this.rand(), Math.sin(a) * sp),
        {
          life: 0.6 + 0.9 * this.rand() + 0.5 * strength,
          size0: 1.4 + 2.2 * strength,
          size1: 5 + 9 * strength,
          alpha: 0.9,
          color,
          rise: 2.2,
          additive: true,
        },
      );
    }
    // Hot sparks shooting outward
    const sparks = Math.round(8 + 18 * strength);
    for (let i = 0; i < sparks; i++) {
      const a = this.rand() * Math.PI * 2;
      const sp = (6 + 16 * strength) * (0.4 + 0.6 * this.rand());
      this.spawn(
        at.clone().setY(at.y + 0.4),
        new THREE.Vector3(Math.cos(a) * sp, 3 + 10 * this.rand(), Math.sin(a) * sp),
        {
          life: 0.45 + 0.7 * this.rand(),
          size0: 0.25 + 0.2 * strength,
          size1: 0.08,
          alpha: 1,
          color: 0xffd266,
          rise: -6.5,
          additive: true,
        },
      );
    }
  }

  flame(at: THREE.Vector3): void {
    const hot = this.rand();
    const color = hot > 0.6 ? 0xffb833 : hot > 0.25 ? 0xff5a14 : 0xcc2200;
    this.spawn(
      at.clone().add(new THREE.Vector3((this.rand() - 0.5) * 2.2, 0.5, (this.rand() - 0.5) * 2.2)),
      new THREE.Vector3((this.rand() - 0.5) * 1.4, 2.5 + 2.2 * this.rand(), (this.rand() - 0.5) * 1.4),
      {
        life: 0.45 + 0.55 * this.rand(),
        size0: 1.4 + 1.2 * this.rand(),
        size1: 3.4 + 2.2 * this.rand(),
        alpha: 0.85,
        color,
        rise: 2.8,
        additive: true,
      },
    );
  }

  tireSmoke(at: THREE.Vector3, strength: number): void {
    const n = Math.round(5 + 8 * strength);
    for (let i = 0; i < n; i++) {
      const a = this.rand() * Math.PI * 2;
      const sp = (1.2 + 3.5 * strength) * (0.3 + 0.7 * this.rand());
      this.spawn(
        at.clone().setY(at.y + 0.25),
        new THREE.Vector3(Math.cos(a) * sp, 0.5 + 1.4 * this.rand(), Math.sin(a) * sp),
        {
          life: 1.2 + 1.4 * this.rand(),
          size0: 0.6 + 0.5 * strength,
          size1: 2.8 + 3.2 * strength,
          alpha: 0.45 + 0.2 * strength,
          color: 0xe6eaf0,
          rise: 0.4,
        },
      );
    }
  }

  update(dt: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i]!;
      p.age += dt;
      if (p.age >= p.life) {
        this.remove(i);
        continue;
      }
      p.vel.multiplyScalar(Math.exp(-dt * 1.6));
      p.vel.y += p.rise * dt;
      p.sprite.position.addScaledVector(p.vel, dt);
      const k = p.age / p.life;
      p.sprite.scale.setScalar(p.size0 + (p.size1 - p.size0) * Math.sqrt(k));
      (p.sprite.material as THREE.SpriteMaterial).opacity =
        p.alpha * (1 - k) * Math.min(1, p.age * 8);
    }
  }

  private remove(i: number): void {
    const p = this.live[i]!;
    this.group.remove(p.sprite);
    (p.sprite.material as THREE.SpriteMaterial).dispose();
    this.live.splice(i, 1);
  }

  dispose(): void {
    while (this.live.length) this.remove(this.live.length - 1);
    this.tex.dispose();
  }
}

// ---------------------------------------------------------------- the thump

/** A short synthesised impact: a low thud and a burst of crunching noise. Silent without Web Audio. */
class Thump {
  private ctx: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private lastAt = -1;
  private failed = false;

  play(strength: number): void {
    if (this.failed) return;
    try {
      if (!this.ctx) {
        const AC = (globalThis as unknown as { AudioContext?: typeof AudioContext }).AudioContext;
        if (!AC) {
          this.failed = true;
          return;
        }
        this.ctx = new AC();
        const sr = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, sr, sr);
        const d = this.noise.getChannelData(0);
        let s = 12345;
        for (let i = 0; i < d.length; i++) {
          s = (s * 1103515245 + 12345) & 0x7fffffff;
          d[i] = (s / 0x7fffffff) * 2 - 1;
        }
      }
      const ctx = this.ctx;
      if (ctx.state === "suspended") void ctx.resume();
      const t0 = ctx.currentTime + 0.01;
      if (t0 - this.lastAt < 0.12) return;
      this.lastAt = t0;
      const k = Math.max(0.15, Math.min(1, strength)) * 0.5;
      // low thud
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(70, t0);
      osc.frequency.setTargetAtTime(28, t0, 0.2);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0, t0);
      og.gain.linearRampToValueAtTime(0.9 * k, t0 + 0.004);
      og.gain.setTargetAtTime(0, t0 + 0.004, 0.25);
      osc.connect(og).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 2);
      // crunch
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 900;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0, t0);
      ng.gain.linearRampToValueAtTime(1.2 * k, t0 + 0.003);
      ng.gain.setTargetAtTime(0, t0 + 0.003, 0.14);
      src.connect(f).connect(ng).connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + 1.2);
    } catch {
      this.failed = true;
    }
  }

  close(): void {
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}

// ---------------------------------------------------------------- the crash scene

export class CrashScene {
  /** Dust and smoke: add this group to the scene once. */
  readonly effects: THREE.Group;
  /** The wreck has come to rest (or the crash physics could not start). */
  settled = false;
  /** Decaying impact camera shake (0..1) for World3D to read each frame. */
  shakeIntensity = 0;
  private wreck: Wreck | null = null;
  private readonly puffs = new Puffs();
  private readonly thump = new Thump();
  private smokeLeft = 0;
  private smokeAcc = 0;
  private fireLeft = 0;
  private fireAcc = 0;
  private readonly fireLight: THREE.PointLight;
  private readonly scorchMarks: THREE.Mesh[] = [];
  private readonly scorchGeo = new THREE.CircleGeometry(1, 16);
  private readonly scorchMat = new THREE.MeshBasicMaterial({
    color: 0x101012,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  private fg: FgAircraft | null = null;
  private readonly moved = new Set<THREE.Object3D>();
  private disposed = false;
  private onSettled: (() => void) | null = null;
  private readonly m4 = new THREE.Matrix4();
  private readonly base = new THREE.Matrix4();
  /** The crash's fragments: up to MAX_DEBRIS thin shards in one instanced mesh. */
  private readonly shards: THREE.InstancedMesh;
  private readonly shardPlaced = new Uint8Array(MAX_DEBRIS);
  private readonly sq = new THREE.Quaternion();
  private readonly se = new THREE.Euler();
  private readonly ss = new THREE.Vector3();

  constructor(
    private readonly toWorld: (lat: number, lon: number, altFt: number) => THREE.Vector3,
  ) {
    this.effects = new THREE.Group();
    this.effects.add(this.puffs.group);
    this.fireLight = new THREE.PointLight(0xff6b1a, 0, 45, 1.5);
    this.fireLight.visible = false;
    this.effects.add(this.fireLight);
    this.shards = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.35 }),
      MAX_DEBRIS,
    );
    this.shards.count = 0;
    this.shards.frustumCulled = false; // the fragments spread far beyond the box of the first one
    const c = new THREE.Color();
    for (let i = 0; i < MAX_DEBRIS; i++) {
      const rgb = DEBRIS_COLORS[i % DEBRIS_COLORS.length]!;
      this.shards.setColorAt(i, c.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace));
    }
    this.effects.add(this.shards);
  }

  /** Place the fragments (positions from the crash physics; those lying still are left alone). */
  private placeShards(): void {
    const w = this.wreck;
    if (!w) return;
    const d = w.debris;
    const f = w.debrisFrame();
    const c = new THREE.Color();
    for (let i = 0; i < d.n; i++) {
      if (d.resting[i] && this.shardPlaced[i]) continue;
      const j = i * 3;
      const lat = f.lat0 - d.pos[j + 2]! / 111_120;
      const lon = f.lon0 + d.pos[j]! / f.mPerDegLon;
      // (a little up: the drawn terrain and runways can lie above the physics ground)
      const p = this.toWorld(lat, lon, (d.pos[j + 1]! + 0.22) / M_PER_FT + f.h0Ft);
      this.se.set(d.rot[j]!, d.rot[j + 1]!, d.rot[j + 2]!);
      this.sq.setFromEuler(this.se);
      // (lying still: flat on the ground)
      // (half as big again as in the physics, so the small ones still show from the orbiting camera)
      this.ss.set(d.size[j]! * 1.5, Math.max(0.02, d.size[j + 2]! * 1.5), d.size[j + 1]! * 1.5);
      this.m4.compose(p, this.sq, this.ss);
      this.shards.setMatrixAt(i, this.m4);
      if (!this.shardPlaced[i]) {
        const rgb = DEBRIS_COLORS[d.color[i]!] ?? DEBRIS_COLORS[0]!;
        this.shards.setColorAt(i, c.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace));
        if (this.shards.instanceColor) this.shards.instanceColor.needsUpdate = true;
      }
      this.shardPlaced[i] = d.resting[i] ? 1 : 2;
    }
    this.shards.count = d.n;
    this.shards.instanceMatrix.needsUpdate = true;
  }

  /** How many pieces the aircraft is in now (itself, the pieces that broke off and the fragments). */
  get pieces(): number {
    const w = this.wreck;
    return w ? 1 + w.parts.filter((p) => p.detached).length + w.debris.n : 1;
  }

  /** A crash is being simulated. */
  get active(): boolean {
    return this.wreck !== null;
  }

  /** Trigger tire smoke & rubber chirp on a normal landing touchdown. */
  touchdownPuff(lat: number, lon: number, altMslFt: number, vsFpm: number): void {
    const strength = Math.max(0.25, Math.min(1, Math.abs(vsFpm) / 500));
    this.puffs.tireSmoke(this.toWorld(lat, lon, altMslFt), strength);
    this.thump.play(0.16 + strength * 0.25);
  }

  private addScorch(at: THREE.Vector3, radius: number): void {
    if (this.scorchMarks.length > 18) return;
    const m = new THREE.Mesh(this.scorchGeo, this.scorchMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(at.x, at.y + 0.08, at.z);
    m.scale.setScalar(radius);
    this.effects.add(m);
    this.scorchMarks.push(m);
  }

  /**
   * Start from the engine's crash motion. `gearDropM` is how far the model's origin sits above its
   * wheels (the engine's altitude is the wheels'). Calls `onSettled` once everything has stopped.
   */
  async start(
    m: CrashMotion,
    fg: FgAircraft | null,
    gearDropM: number,
    spanM: number,
    groundFt: (lat: number, lon: number) => number,
    onSettled: () => void,
  ): Promise<void> {
    this.onSettled = onSettled;
    this.fg = fg;
    const energy = Math.min(1, 0.35 + m.gsKt / 75 + Math.abs(m.vsFpm) / 1400);
    this.thump.play(energy);
    this.shakeIntensity = Math.min(1, 0.45 + energy * 0.55);
    const startPos = this.toWorld(m.lat, m.lon, m.altMslFt);
    if (energy > 0.55) {
      this.puffs.fireball(startPos, energy);
      this.fireLeft = 22;
      this.smokeLeft = 35;
      this.addScorch(startPos, 2.5 + energy * 3.5);
    }
    try {
      const R = await loadPhysics();
      if (this.disposed) return;
      const tr = (m.track * Math.PI) / 180;
      this.wreck = Wreck.create(
        R,
        airframeOf(m, fg, spanM),
        {
          lat: m.lat,
          lon: m.lon,
          altMslFt: m.altMslFt + gearDropM / M_PER_FT,
          groundElevFt: groundFt(m.lat, m.lon),
          headingTrue: m.heading,
          pitch: m.pitch,
          roll: m.bank,
          vNorthKt: m.gsKt * Math.cos(tr),
          vEastKt: m.gsKt * Math.sin(tr),
          vsFpm: m.vsFpm,
          rollRate: m.rollRate,
          pitchRate: m.pitchRate,
          yawRate: m.yawRate,
          broken: brokenBy(m),
        },
        groundFt,
      );
    } catch (err) {
      console.error("[SkyReady] crash physics could not start", err);
      this.finish();
    }
  }

  private finish(): void {
    if (this.settled) return;
    this.settled = true;
    this.onSettled?.();
  }

  /** Advance (not while paused) and return where the aircraft is now, or null when no wreck is running. */
  update(dt: number, paused: boolean): WreckPose | null {
    const w = this.wreck;
    if (!w) {
      this.puffs.update(paused ? 0 : dt);
      return null;
    }
    if (!paused) {
      w.step(dt);
      this.shakeIntensity *= Math.exp(-dt * 4.5);
      for (const im of w.drainImpacts()) {
        const at = this.toWorld(im.lat, im.lon, im.altMslFt);
        this.puffs.dust(at, im.strength);
        if (im.strength > 0.12 || im.broke) {
          this.thump.play(0.25 + im.strength);
          this.shakeIntensity = Math.max(this.shakeIntensity, Math.min(1, im.strength * 0.9));
        }
        if (im.strength > 0.45) {
          this.puffs.fireball(at, im.strength);
          this.addScorch(at, 1.8 + im.strength * 3.5);
          this.fireLeft = Math.max(this.fireLeft, 20);
          this.smokeLeft = Math.max(this.smokeLeft, 35);
        }
      }
      if (w.settled) this.finish();
    }
    const pose = w.pose();
    const at = this.toWorld(pose.lat, pose.lon, pose.altMslFt);
    if (!paused && this.fireLeft > 0) {
      this.fireLeft -= dt;
      this.fireAcc += dt * 14 * Math.min(1, this.fireLeft / 6 + 0.25);
      while (this.fireAcc >= 1) {
        this.fireAcc -= 1;
        this.puffs.flame(at);
      }
      this.fireLight.visible = true;
      this.fireLight.position.set(at.x, at.y + 1.8, at.z);
      this.fireLight.intensity =
        (4.5 + Math.sin(performance.now() * 0.025) * 1.8) * Math.min(1, this.fireLeft / 4);
    } else if (this.fireLight.visible) {
      this.fireLight.visible = false;
    }
    if (!paused && this.smokeLeft > 0) {
      this.smokeLeft -= dt;
      this.smokeAcc += dt * 8 * Math.min(1, this.smokeLeft / 8 + 0.2);
      while (this.smokeAcc >= 1) {
        this.smokeAcc -= 1;
        this.puffs.smoke(at);
      }
    }
    this.puffs.update(paused ? 0 : dt);
    this.placePieces();
    this.placeShards();
    return pose;
  }

  /** Broken-off pieces: their nodes move by the piece's pose relative to the fuselage; pieces gone are hidden. */
  private placePieces(): void {
    const w = this.wreck;
    const fg = this.fg;
    if (!w || !fg) return;
    for (const p of w.parts) {
      if (!p.detached) continue;
      this.m4.fromArray(p.delta as unknown as number[]);
      // the pose is in metres of the scaled model; the nodes live in the model's own units
      this.m4.elements[12] /= fg.scale;
      this.m4.elements[13] /= fg.scale;
      this.m4.elements[14] /= fg.scale;
      for (const name of p.nodes) {
        const node = fg.model.getObjectByName(name);
        if (!node) continue;
        this.moved.add(node);
        if (p.hidden) {
          node.visible = false;
          continue;
        }
        node.matrixAutoUpdate = false;
        this.base.compose(node.position, node.quaternion, node.scale);
        node.matrix.multiplyMatrices(this.m4, this.base);
        node.matrixWorldNeedsUpdate = true;
      }
    }
  }

  /** Put the model back together (a new flight in the same view). */
  reset(): void {
    for (const node of this.moved) {
      node.matrixAutoUpdate = true;
      node.visible = true;
      node.updateMatrix();
    }
    this.moved.clear();
    this.shards.count = 0;
    this.shardPlaced.fill(0);
    this.wreck?.dispose();
    this.wreck = null;
    this.settled = false;
    this.smokeLeft = 0;
    this.fireLeft = 0;
    this.shakeIntensity = 0;
    this.fireLight.visible = false;
    for (const m of this.scorchMarks) this.effects.remove(m);
    this.scorchMarks.length = 0;
  }

  dispose(): void {
    this.disposed = true;
    this.reset();
    this.puffs.dispose();
    this.scorchGeo.dispose();
    this.scorchMat.dispose();
    this.shards.geometry.dispose();
    (this.shards.material as THREE.Material).dispose();
    this.thump.close();
  }
}
