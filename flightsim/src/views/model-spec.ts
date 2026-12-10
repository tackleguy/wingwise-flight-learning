/**
 * What the 3D view needs to know about each aircraft's model: which file, where the pilot's eyes
 * are, how big it is, where its lights are, which propeller nodes spin.
 *
 * Every aircraft uses its FlightGear 3D model (converted by scripts/fg-aircraft/convert.py, numbers
 * in src/aircraft/fg-models.gen.ts). If a model is missing, the view falls back to the original
 * SkyReady trainer model so that the simulator still works.
 *
 * Frames: the generated FlightGear numbers are glTF (x LEFT, y up, z nose); everything exported
 * here is in the aircraft frame used by aircraftMatrix() ("frame A": x nose, y LEFT, z up).
 */
import { FG_MODELS, type FgModelMeta } from "@/aircraft/fg-models.gen";
import { TRAINER_META } from "./trainer-meta";

type V3 = [number, number, number];
export type LightKey = keyof typeof TRAINER_META.lights;

export interface VisualSpec {
  /** Aircraft id this spec was made for. */
  id: string;
  /** Model file (relative to the site). */
  url: string;
  /** A converted FlightGear model (generic shading, no cockpit interior) — false for the SkyReady trainer. */
  fg: boolean;
  /** Pilot's eye point. */
  eye: V3;
  spanM: number;
  lengthM: number;
  /** Positions of the aircraft lights. */
  lights: Record<LightKey, V3>;
  /** Spinning propeller nodes: [spin node, blades node, blurred-disc node]. */
  propellers: { spin: string; blades: string; disc: string }[];
  /** The model has a node for the retractable landing gear. */
  gearNode: boolean;
  wheels: V3[];
  /** Models normalized to tyre level need their visual origin lowered from the physics CG. */
  tyreOrigin: boolean;
}

const fromGltf = (p: readonly number[]): V3 => [p[2] ?? 0, p[0] ?? 0, p[1] ?? 0];

/** Light positions estimated from the model's size (FlightGear models do not carry them). */
function lightsFromBounds(m: FgModelMeta): Record<LightKey, V3> {
  const [lo, hi] = m.bounds; // glTF: x left, y up, z nose
  const tipY = (lo[1] + hi[1]) * 0.25; // a little below mid-height: wing level of most aircraft
  const left: V3 = [-0.1 * m.lengthM, hi[0] - 0.05, tipY];
  const right: V3 = [-0.1 * m.lengthM, lo[0] + 0.05, tipY];
  const nose = hi[2];
  return {
    beacon: [lo[2] + 0.12 * m.lengthM, 0, hi[1] - 0.05],
    navLeft: left,
    navRight: right,
    strobeLeft: [left[0] - 0.15, left[1], left[2]],
    strobeRight: [right[0] - 0.15, right[1], right[2]],
    tail: [lo[2] + 0.02, 0, lo[1] + 0.55 * (hi[1] - lo[1])],
    landing: [nose * 0.7, 0.15, lo[1] * 0.25],
    taxi: [nose * 0.7, -0.15, lo[1] * 0.25],
  };
}

const TRAINER: Omit<VisualSpec, "id"> = {
  url: TRAINER_META.url,
  fg: false,
  eye: [...TRAINER_META.eye],
  spanM: TRAINER_META.spanM,
  lengthM: TRAINER_META.lengthM,
  lights: Object.fromEntries(Object.entries(TRAINER_META.lights).map(([k, v]) => [k, [...v]])) as Record<LightKey, V3>,
  propellers: [{ spin: "propeller", blades: "propeller_blades", disc: "propeller_disc" }],
  gearNode: false,
  wheels: Object.values(TRAINER_META.wheels).map(p => [...p]),
  tyreOrigin: false,
};

const EXTRA_MODELS: Record<string, { url: string; spanM: number; lengthM: number; eye: V3; props: number; gearNode: boolean }> = {
  da40: { url: "models/fg/da40.glb", spanM: 11.53, lengthM: 8.07, eye: [0.2, 0.25, 0.35], props: 1, gearNode: false },
  sr22: { url: "models/fg/sr22.glb", spanM: 11.58, lengthM: 7.92, eye: [0.25, 0.28, 0.4], props: 1, gearNode: false },
  be36: { url: "models/fg/be36.glb", spanM: 10.98, lengthM: 8.98, eye: [0.2, 0.25, 0.38], props: 1, gearNode: true },
  pa34: { url: "models/fg/pa34.glb", spanM: 11.71, lengthM: 8.58, eye: [0.35, 0.32, 0.45], props: 2, gearNode: true },
  be350: { url: "models/fg/be350.glb", spanM: 17.66, lengthM: 14.14, eye: [2.4, 0.42, 0.85], props: 2, gearNode: true },
  c208: { url: "models/fg/DHC6.glb", spanM: 15.88, lengthM: 12.67, eye: [1.6, 0.35, 0.9], props: 2, gearNode: false },
  cj4: { url: "models/fg/fokker100.glb", spanM: 15.5, lengthM: 16.3, eye: [5.5, 0.35, 0.9], props: 0, gearNode: true },
  b777: { url: "models/fg/b738.glb", spanM: 35.8, lengthM: 39.5, eye: [14.0, 0.48, 1.3], props: 0, gearNode: true },
  fa18: { url: "models/fg/f15.glb", spanM: 13.6, lengthM: 18.3, eye: [4.2, 0, 1.15], props: 0, gearNode: true },
};

export function visualSpecFor(id: string): VisualSpec {
  const aliases: Record<string, string> = { m20m: "be36", c172n: "c172p", c182cargo: "c182", a319: "A320", b737700: "b738" };
  const alias = aliases[id];
  if (alias) return { ...visualSpecFor(alias), id };
  const extra = EXTRA_MODELS[id];
  if (extra) {
    const hw = extra.spanM / 2;
    const hl = extra.lengthM / 2;
    const props = Array.from({ length: extra.props }, (_, i) => {
      const sfx = i === 0 ? "" : `_${i + 1}`;
      return { spin: `propeller${sfx}`, blades: `propeller_blades${sfx}`, disc: `propeller_disc${sfx}` };
    });
    return {
      id,
      url: extra.url,
      fg: true,
      eye: extra.eye,
      spanM: extra.spanM,
      lengthM: extra.lengthM,
      lights: {
        beacon: [-hl * 0.7, 0, 1.4],
        navLeft: [-0.2, hw - 0.05, 0.2],
        navRight: [-0.2, -hw + 0.05, 0.2],
        strobeLeft: [-0.35, hw - 0.05, 0.2],
        strobeRight: [-0.35, -hw + 0.05, 0.2],
        tail: [-hl, 0, 1.1],
        landing: [hl * 0.65, 0.2, -0.3],
        taxi: [hl * 0.65, -0.2, -0.3],
      },
      propellers: props,
      gearNode: extra.gearNode,
      wheels: extra.url.includes("DHC6") ? Object.values(FG_MODELS.DHC6.wheels).map(fromGltf) : extra.url.includes("fokker100") ? Object.values(FG_MODELS.fokker100.wheels).map(fromGltf) : extra.url.includes("b738") ? Object.values(FG_MODELS.b738.wheels).map(fromGltf) : extra.url.includes("f15") ? Object.values(FG_MODELS.f15.wheels).map(fromGltf) : [[0, extra.spanM * 0.12, 0], [0, -extra.spanM * 0.12, 0], [extra.lengthM * 0.25, 0, 0]],
      tyreOrigin: ["da40", "sr22", "be36", "pa34", "be350"].includes(id),
    };
  }
  const m = (FG_MODELS as Record<string, FgModelMeta | undefined>)[id];
  if (!m || !m.url) return { id, ...TRAINER };
  const props = m.propellers.map((p, i) => {
    const sfx = i === 0 ? "" : `_${i + 1}`;
    return { spin: p.node, blades: `propeller_blades${sfx}`, disc: `propeller_disc${sfx}` };
  });
  return {
    id,
    url: m.url,
    fg: true,
    eye: fromGltf(m.eye),
    spanM: m.spanM,
    lengthM: m.lengthM,
    lights: lightsFromBounds(m),
    propellers: props,
    gearNode: m.parts.includes("gear_retract"),
    wheels: Object.values(m.wheels).map(fromGltf),
    tyreOrigin: false,
  };
}
