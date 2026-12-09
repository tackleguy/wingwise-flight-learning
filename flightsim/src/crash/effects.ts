/**
 * What you see and hear in a crash: dust thrown up where a piece hits the ground, smoke from a
 * badly damaged wreck, and the thump of each impact. Small and cheap: a few hundred soft sprites
 * (CesiumJS billboards sized in metres) and the simulator's own synthesised crash sound
 * (src/audio/oneshots.ts) — no recordings.
 */
import { BillboardCollection, BlendOption, Cartesian3, Color, HeightReference, Matrix4, NearFarScalar, Transforms, VerticalOrigin, type Billboard } from "cesium";
import { daylight, sunPosition } from "@/core/sun";
import { createMaster, createShared, type MasterChain, type Shared } from "@/audio/graph";
import { playOneShot } from "@/audio/oneshots";
import type { World } from "@/world/world";
import { DEBRIS_COLORS, MAX_DEBRIS, type Debris } from "./wreck";

const M_PER_FT = 0.3048;
const MAX = 520;

interface Puff {
  bb: Billboard;
  pos: Cartesian3;
  vel: Cartesian3;
  age: number;
  life: number;
  size0: number;
  size1: number;
  alpha: number;
  rgb: [number, number, number];
  /** Self-lit flames & sparks stay bright at night. */
  unlit?: boolean;
  /** Upward drift that grows with age (smoke rises). */
  rise: number;
  up: Cartesian3;
}

function puffSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    // soft all the way out (no visible rim)
    for (let i = 0; i <= 8; i++) {
      const r = i / 8;
      grad.addColorStop(r, `rgba(255,255,255,${(0.85 * Math.exp(-4 * r * r) * (1 - r)).toFixed(3)})`);
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  return c;
}

/** A few torn-metal shapes for the fragments (white: each chip is tinted with its own colour). */
function shardSprites(): HTMLCanvasElement[] {
  const shapes = [
    [[0.1, 0.2], [0.9, 0.05], [0.75, 0.7], [0.3, 0.95], [0.05, 0.6]],
    [[0.05, 0.4], [0.6, 0.1], [0.95, 0.5], [0.4, 0.9]],
    [[0.2, 0.05], [0.95, 0.3], [0.8, 0.95], [0.1, 0.75]],
    [[0.0, 0.5], [0.5, 0.0], [1.0, 0.35], [0.7, 0.6], [0.95, 1.0], [0.2, 0.85]],
  ];
  return shapes.map((pts) => {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d");
    if (g) {
      const grad = g.createLinearGradient(0, 0, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(200,200,200,1)");
      g.fillStyle = grad;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x! * 31 + 0.5, y! * 31 + 0.5) : g.moveTo(x! * 31 + 0.5, y! * 31 + 0.5)));
      g.closePath();
      g.fill();
    }
    return c;
  });
}

/** Repeatable pseudo-random numbers (so a replayed crash looks the same). */
function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

export class CrashEffects {
  private readonly bbs: BillboardCollection;
  /** The fragments: solid chips in their own collection (drawn with the solid things, not with the see-through dust). */
  private readonly chipBbs: BillboardCollection;
  private readonly puffs: Puff[] = [];
  private readonly free: Billboard[] = [];
  private readonly rand = rng(20261116);
  private smokeLeft = 0;
  private smokeAcc = 0;
  private fireLeft = 0;
  private fireAcc = 0;
  private light = 1;
  private readonly enu = new Matrix4();
  /** The crash's fragments: one chip each (spinning, foreshortened as it tumbles). */
  private readonly chips: Billboard[] = [];
  private readonly chipPlaced = new Uint8Array(MAX_DEBRIS);
  private chipsShown = 0;
  private readonly chipPos = new Cartesian3();
  private readonly color = new Color();
  private readonly v = new Cartesian3();

  constructor(private readonly world: World) {
    this.bbs = new BillboardCollection({ scene: world.scene, blendOption: BlendOption.TRANSLUCENT });
    world.scene.primitives.add(this.bbs);
    const sprite = puffSprite();
    for (let i = 0; i < MAX; i++) this.free.push(this.bbs.add({ image: sprite, show: false, sizeInMeters: true, width: 1, height: 1, position: new Cartesian3() }));
    this.chipBbs = new BillboardCollection({ scene: world.scene });
    world.scene.primitives.add(this.chipBbs);
    const shards = shardSprites();
    // (pulled a little towards the camera, so chips lying in the grass are not lost in the terrain surface)
    for (let i = 0; i < MAX_DEBRIS; i++)
      // sized in pixels (shrinking with distance) so even small fragments show as specks from the outside camera
      this.chips.push(this.chipBbs.add({ image: shards[i % shards.length]!, show: false, width: 4, height: 4, position: new Cartesian3(), eyeOffset: new Cartesian3(0, 0, -0.8), verticalOrigin: VerticalOrigin.BOTTOM, scaleByDistance: new NearFarScalar(15, 2, 400, 0.35) }));
  }

  /**
   * Draw the crash's fragments. `f` turns their physics coordinates (x east, y up, z south, m) into
   * latitude, longitude and height. Fragments lying still are not moved again.
   */
  debris(d: Debris, f: { lat0: number; lon0: number; h0Ft: number; mPerDegLon: number }): void {
    for (let i = 0; i < d.n; i++) {
      const bb = this.chips[i]!;
      if (d.resting[i] && this.chipPlaced[i]) continue;
      const j = i * 3;
      const lat = f.lat0 - d.pos[j + 2]! / 111_120;
      const lon = f.lon0 + d.pos[j]! / f.mPerDegLon;
      bb.position = Cartesian3.fromDegrees(lon, lat, d.pos[j + 1]! + f.h0Ft * M_PER_FT, undefined, this.chipPos);
      bb.rotation = d.rot[j]!;
      // pixels at about 30 m (at least a few, whatever the size)
      const len = Math.max(3, d.size[j]! * 30);
      bb.width = len;
      bb.height = Math.max(2, d.size[j + 1]! * 30 * Math.abs(Math.cos(d.rot[j + 1]!)));
      if (!bb.show) {
        const c = DEBRIS_COLORS[d.color[i]!] ?? DEBRIS_COLORS[0]!;
        this.color.red = c[0] * this.light;
        this.color.green = c[1] * this.light;
        this.color.blue = c[2] * this.light;
        this.color.alpha = d.color[i] === DEBRIS_COLORS.length - 1 ? 0.75 : 1;
        bb.color = this.color;
        bb.show = true;
      }
      if (d.resting[i]) {
        // lying still: glued to the terrain as drawn (near runways the physics ground is flattened and
        // can lie below the drawn surface, which would hide the chip)
        bb.heightReference = HeightReference.CLAMP_TO_GROUND;
        this.chipPlaced[i] = 1;
      }
    }
    this.chipsShown = Math.max(this.chipsShown, d.n);
  }

  /** Light at the crash (0 night … 1 day): dust and smoke are not lit from inside. */
  setLight(utcMs: number, lat: number, lon: number): void {
    this.light = 0.18 + 0.82 * daylight(sunPosition(utcMs, lat, lon).elevationDeg);
  }

  /** Dust thrown up where something hit the ground. `strength` 0…1. */
  impact(lat: number, lon: number, altMslFt: number, strength: number): void {
    const n = Math.round(3 + 14 * strength);
    const base = Cartesian3.fromDegrees(lon, lat, altMslFt * M_PER_FT + 0.3);
    Transforms.eastNorthUpToFixedFrame(base, undefined, this.enu);
    for (let i = 0; i < n; i++) {
      const a = this.rand() * Math.PI * 2;
      const sp = (2 + 7 * strength) * (0.4 + 0.6 * this.rand());
      const vEnu = Cartesian3.fromElements(Math.cos(a) * sp, Math.sin(a) * sp, (0.8 + 3 * strength) * this.rand(), this.v);
      const shade = 0.5 + 0.12 * this.rand();
      this.spawn(base, Matrix4.multiplyByPointAsVector(this.enu, vEnu, new Cartesian3()), {
        life: 1.8 + 2 * this.rand() + 1.5 * strength,
        size0: 0.8 + 1.2 * strength,
        size1: 3 + 6 * strength + 2 * this.rand(),
        alpha: 0.4 + 0.3 * strength,
        rgb: [shade + 0.1, shade + 0.03, shade - 0.07],
        rise: 0.2,
      });
    }
    if (strength > 0.42) {
      // Fireball + hot sparks on heavy impact
      const fireN = Math.round(6 + 14 * strength);
      for (let i = 0; i < fireN; i++) {
        const a = this.rand() * Math.PI * 2;
        const sp = (2 + 8 * strength) * (0.3 + 0.7 * this.rand());
        const vEnu = Cartesian3.fromElements(Math.cos(a) * sp, Math.sin(a) * sp, 1.8 + 5.5 * strength * this.rand(), this.v);
        const hot = this.rand();
        const rgb: [number, number, number] = hot > 0.65 ? [1, 0.94, 0.68] : hot > 0.3 ? [1, 0.48, 0.08] : [0.9, 0.16, 0.02];
        this.spawn(base, Matrix4.multiplyByPointAsVector(this.enu, vEnu, new Cartesian3()), {
          life: 0.55 + 0.85 * this.rand() + 0.4 * strength,
          size0: 1.4 + 2.2 * strength,
          size1: 4.5 + 8 * strength,
          alpha: 0.92,
          rgb,
          unlit: true,
          rise: 2.0,
        });
      }
      const sparks = Math.round(8 + 14 * strength);
      for (let i = 0; i < sparks; i++) {
        const a = this.rand() * Math.PI * 2;
        const sp = (6 + 15 * strength) * (0.4 + 0.6 * this.rand());
        const vEnu = Cartesian3.fromElements(Math.cos(a) * sp, Math.sin(a) * sp, 2.5 + 8 * this.rand(), this.v);
        this.spawn(base, Matrix4.multiplyByPointAsVector(this.enu, vEnu, new Cartesian3()), {
          life: 0.4 + 0.6 * this.rand(),
          size0: 0.35 + 0.25 * strength,
          size1: 0.1,
          alpha: 1,
          rgb: [1, 0.85, 0.35],
          unlit: true,
          rise: -5.5,
        });
      }
      this.fireLeft = Math.max(this.fireLeft, 20);
      this.smokeLeft = Math.max(this.smokeLeft, 35);
    }
  }

  /** Tire smoke puff on a normal landing touchdown. */
  touchdown(lat: number, lon: number, altMslFt: number, strength: number): void {
    const n = Math.round(5 + 8 * strength);
    const base = Cartesian3.fromDegrees(lon, lat, altMslFt * M_PER_FT + 0.25);
    Transforms.eastNorthUpToFixedFrame(base, undefined, this.enu);
    for (let i = 0; i < n; i++) {
      const a = this.rand() * Math.PI * 2;
      const sp = (1.2 + 3.5 * strength) * (0.3 + 0.7 * this.rand());
      const vEnu = Cartesian3.fromElements(Math.cos(a) * sp, Math.sin(a) * sp, 0.4 + 1.2 * this.rand(), this.v);
      this.spawn(base, Matrix4.multiplyByPointAsVector(this.enu, vEnu, new Cartesian3()), {
        life: 1.2 + 1.4 * this.rand(),
        size0: 0.6 + 0.5 * strength,
        size1: 2.8 + 3.2 * strength,
        alpha: 0.45 + 0.2 * strength,
        rgb: [0.9, 0.92, 0.95],
        rise: 0.35,
      });
    }
  }

  /** Call every frame; `smokeFrom` is where smoke rises from (the fuselage), if anywhere. */
  update(dt: number, smokeFrom: { lat: number; lon: number; altMslFt: number } | null): void {
    if (dt > 0 && this.fireLeft > 0 && smokeFrom) {
      this.fireLeft -= dt;
      this.fireAcc += dt * 12 * Math.min(1, this.fireLeft / 6 + 0.25);
      const base = Cartesian3.fromDegrees(smokeFrom.lon, smokeFrom.lat, smokeFrom.altMslFt * M_PER_FT + 0.6);
      Transforms.eastNorthUpToFixedFrame(base, undefined, this.enu);
      while (this.fireAcc >= 1) {
        this.fireAcc -= 1;
        const vEnu = Cartesian3.fromElements(1.2 * (this.rand() - 0.5), 1.2 * (this.rand() - 0.5), 2.2 + 2.0 * this.rand(), this.v);
        const hot = this.rand();
        const rgb: [number, number, number] = hot > 0.6 ? [1, 0.74, 0.2] : hot > 0.25 ? [1, 0.35, 0.08] : [0.85, 0.14, 0.02];
        this.spawn(base, Matrix4.multiplyByPointAsVector(this.enu, vEnu, new Cartesian3()), {
          life: 0.45 + 0.55 * this.rand(),
          size0: 1.3 + 1.0 * this.rand(),
          size1: 3.4 + 2.2 * this.rand(),
          alpha: 0.88,
          rgb,
          unlit: true,
          rise: 2.6,
        });
      }
    }
    if (dt > 0 && this.smokeLeft > 0 && smokeFrom) {
      this.smokeLeft -= dt;
      this.smokeAcc += dt * 8 * Math.min(1, this.smokeLeft / 8 + 0.2);
      const base = Cartesian3.fromDegrees(smokeFrom.lon, smokeFrom.lat, smokeFrom.altMslFt * M_PER_FT + 1);
      Transforms.eastNorthUpToFixedFrame(base, undefined, this.enu);
      while (this.smokeAcc >= 1) {
        this.smokeAcc -= 1;
        const vEnu = Cartesian3.fromElements(1.0 * (this.rand() - 0.5), 1.0 * (this.rand() - 0.5), 2.2 + 1.6 * this.rand(), this.v);
        const g = 0.1 + 0.08 * this.rand();
        this.spawn(base, Matrix4.multiplyByPointAsVector(this.enu, vEnu, new Cartesian3()), { life: 8 + 4 * this.rand(), size0: 1.4, size1: 11 + 6 * this.rand(), alpha: 0.52, rgb: [g, g, g], rise: 1.0 });
      }
    }
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i]!;
      p.age += dt;
      if (p.age >= p.life) {
        p.bb.show = false;
        this.free.push(p.bb);
        this.puffs.splice(i, 1);
        continue;
      }
      if (dt > 0) {
        // air drag slows the puff; smoke keeps rising
        Cartesian3.multiplyByScalar(p.vel, Math.exp(-dt * 1.6), p.vel);
        Cartesian3.add(p.vel, Cartesian3.multiplyByScalar(p.up, p.rise * dt, this.v), p.vel);
        Cartesian3.add(p.pos, Cartesian3.multiplyByScalar(p.vel, dt, this.v), p.pos);
        p.bb.position = p.pos;
      }
      const k = p.age / p.life;
      const size = p.size0 + (p.size1 - p.size0) * Math.sqrt(k);
      p.bb.width = p.bb.height = size;
      const lit = p.unlit ? 1 : this.light;
      this.color.red = p.rgb[0] * lit;
      this.color.green = p.rgb[1] * lit;
      this.color.blue = p.rgb[2] * lit;
      this.color.alpha = p.alpha * (1 - k) * Math.min(1, p.age * 8);
      p.bb.color = this.color;
    }
  }

  private spawn(pos: Cartesian3, vel: Cartesian3, o: { life: number; size0: number; size1: number; alpha: number; rgb: [number, number, number]; rise: number; unlit?: boolean }): void {
    let bb = this.free.pop();
    if (!bb) {
      // reuse the oldest
      const old = this.puffs.shift();
      if (!old) return;
      bb = old.bb;
    }
    const up = Cartesian3.normalize(pos, new Cartesian3());
    bb.position = pos;
    bb.show = true;
    this.puffs.push({ bb, pos: Cartesian3.clone(pos), vel, age: 0, up, ...o });
  }

  /** Remove everything (a new flight). */
  clear(): void {
    for (let i = 0; i < this.chipsShown; i++) {
      this.chips[i]!.show = false;
      this.chips[i]!.heightReference = HeightReference.NONE;
    }
    this.chipsShown = 0;
    this.chipPlaced.fill(0);
    for (const p of this.puffs) {
      p.bb.show = false;
      this.free.push(p.bb);
    }
    this.puffs.length = 0;
    this.smokeLeft = 0;
    this.smokeAcc = 0;
    this.fireLeft = 0;
    this.fireAcc = 0;
  }

  destroy(): void {
    this.clear();
    this.world.scene.primitives.remove(this.bbs);
    this.world.scene.primitives.remove(this.chipBbs);
  }
}

/** The thump of an impact, from the simulator's synthesised sounds. Silent where Web Audio is missing. */
export class CrashSounds {
  private ctx: AudioContext | null = null;
  private shared: Shared | null = null;
  private master: MasterChain | null = null;
  private lastAt = -1;
  private failed = false;

  play(intensity: number, volume: number): void {
    if (this.failed || volume <= 0) return;
    try {
      if (!this.ctx) {
        const AC = (globalThis as unknown as { AudioContext?: typeof AudioContext }).AudioContext;
        if (!AC) {
          this.failed = true;
          return;
        }
        this.ctx = new AC();
        this.shared = createShared(this.ctx);
        this.master = createMaster(this.ctx);
      }
      const ctx = this.ctx;
      if (ctx.state === "suspended") void ctx.resume();
      if (ctx.currentTime - this.lastAt < 0.12) return;
      this.lastAt = ctx.currentTime;
      this.master!.input.gain.value = volume;
      playOneShot(this.shared!, this.master!.input, "crash", ctx.currentTime + 0.01, Math.max(0.15, Math.min(1.4, intensity)));
    } catch (err) {
      this.failed = true;
      console.warn("[SkyReady] crash sound unavailable", err);
    }
  }

  close(): void {
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}
