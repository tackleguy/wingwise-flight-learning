import { AIRPORTS } from "@/lib/data/airports";
import type { Airport, RunwayEnd } from "@/lib/data/types";
import { localOffsetFt, toRad } from "@/lib/geo";

export type SmoothnessTier = "Butter" | "Smooth" | "Firm" | "Hard";
export type CenterlineTier = "Spot-on" | "Good" | "Fair" | "Wide" | "Off runway";
export type LandingGrade = "S" | "A" | "B" | "C" | "D";

export interface LandingRating {
  vsFpm: number;
  iasKt: number;
  bankDeg: number;
  pitchDeg: number;
  smoothness: SmoothnessTier;
  smoothnessScore: number;
  centerlineTier: CenterlineTier;
  centerlineScore: number;
  /** Signed feet right of runway centerline (negative = left), or null if off-airport. */
  centerlineFt: number | null;
  /** Runway identifier matched, e.g. "KPAO RWY 31", or null if off-runway/off-airport. */
  runwayLabel: string | null;
  onRunway: boolean;
  overallScore: number;
  grade: LandingGrade;
  stars: number;
  summary: string;
}

/** Pure smoothness grading from vertical speed in fpm (negative = descending). */
export function rateSmoothness(vsFpm: number): { tier: SmoothnessTier; score: number } {
  const sink = Math.abs(Math.min(0, vsFpm));
  if (sink <= 100) return { tier: "Butter", score: 100 };
  if (sink <= 220) {
    const t = (sink - 100) / 120;
    return { tier: "Smooth", score: Math.round(98 - t * 13) };
  }
  if (sink <= 420) {
    const t = (sink - 220) / 200;
    return { tier: "Firm", score: Math.round(84 - t * 24) };
  }
  const t = Math.min(1, (sink - 420) / 480);
  return { tier: "Hard", score: Math.round(59 - t * 39) };
}

/** Pure centerline grading from lateral offset in feet and whether wheels are on the runway. */
export function rateCenterline(
  offsetFt: number | null,
  onRunway: boolean,
): { tier: CenterlineTier; score: number } {
  if (!onRunway || offsetFt === null) return { tier: "Off runway", score: 25 };
  const abs = Math.abs(offsetFt);
  if (abs <= 5) return { tier: "Spot-on", score: 100 };
  if (abs <= 14) {
    const t = (abs - 5) / 9;
    return { tier: "Good", score: Math.round(95 - t * 13) };
  }
  if (abs <= 28) {
    const t = (abs - 14) / 14;
    return { tier: "Fair", score: Math.round(81 - t * 21) };
  }
  const t = Math.min(1, (abs - 28) / 35);
  return { tier: "Wide", score: Math.round(59 - t * 29) };
}

function runwayOffset(lat: number, lon: number, end: RunwayEnd) {
  const o = localOffsetFt(end.threshold.lat, end.threshold.lon, lat, lon);
  const rad = toRad(end.trueHeading);
  const alongFt = o.north * Math.cos(rad) + o.east * Math.sin(rad);
  const rightFt = -o.north * Math.sin(rad) + o.east * Math.cos(rad);
  return { alongFt, rightFt };
}

export function findNearestRunway(
  lat: number,
  lon: number,
  headingDeg: number,
  airports: readonly Airport[] = AIRPORTS,
): { airport: Airport; endId: string; rightFt: number; onRunway: boolean } | null {
  let best: { airport: Airport; endId: string; rightFt: number; onRunway: boolean; dist: number } | null = null;
  for (const ap of airports) {
    // Quick bounding filter (~15 nm)
    if (Math.abs(ap.lat - lat) > 0.25 || Math.abs(ap.lon - lon) > 0.35) continue;
    for (const r of ap.runways) {
      for (const end of r.ends) {
        const { alongFt, rightFt } = runwayOffset(lat, lon, end);
        const onRunway =
          alongFt >= -120 &&
          alongFt <= r.lengthFt + 120 &&
          Math.abs(rightFt) <= r.widthFt / 2 + 15;
        // Prefer the runway end aligned with aircraft heading
        const hdgDiff = Math.abs((((headingDeg - end.trueHeading) % 360) + 540) % 360 - 180);
        const dist = Math.hypot(
          alongFt < 0 ? alongFt : alongFt > r.lengthFt ? alongFt - r.lengthFt : 0,
          rightFt,
        ) + (hdgDiff > 90 ? 500 : 0);
        if (!best || (onRunway && !best.onRunway) || (onRunway === best.onRunway && dist < best.dist)) {
          best = { airport: ap, endId: end.id, rightFt, onRunway, dist };
        }
      }
    }
  }
  if (!best || (!best.onRunway && best.dist > 1500)) return null;
  return {
    airport: best.airport,
    endId: best.endId,
    rightFt: best.rightFt,
    onRunway: best.onRunway,
  };
}

export function gradeLanding(input: {
  vsFpm: number;
  iasKt: number;
  bankDeg: number;
  pitchDeg: number;
  lat: number;
  lon: number;
  headingDeg: number;
  airports?: readonly Airport[];
}): LandingRating {
  const rw = findNearestRunway(input.lat, input.lon, input.headingDeg, input.airports);
  const centerlineFt = rw ? Math.round(rw.rightFt) : null;
  const onRunway = rw?.onRunway ?? false;
  const sm = rateSmoothness(input.vsFpm);
  const cl = rateCenterline(centerlineFt, onRunway);
  const bankPenalty = Math.max(0, Math.abs(input.bankDeg) - 4) * 2;
  const overallScore = Math.max(0, Math.min(100, Math.round(sm.score * 0.55 + cl.score * 0.45 - bankPenalty)));
  const grade: LandingGrade =
    overallScore >= 92 ? "S" : overallScore >= 82 ? "A" : overallScore >= 70 ? "B" : overallScore >= 55 ? "C" : "D";
  const stars = overallScore >= 92 ? 5 : overallScore >= 80 ? 4 : overallScore >= 65 ? 3 : overallScore >= 48 ? 2 : 1;

  const clText =
    !onRunway
      ? "Off runway"
      : centerlineFt === 0
        ? "Dead center"
        : `${Math.abs(centerlineFt!)} ft ${centerlineFt! > 0 ? "R" : "L"} of centerline`;
  const summary = `${sm.tier} (${Math.round(input.vsFpm)} fpm) · ${clText}`;

  return {
    vsFpm: Math.round(input.vsFpm),
    iasKt: Math.round(input.iasKt),
    bankDeg: Math.round(input.bankDeg),
    pitchDeg: Math.round(input.pitchDeg),
    smoothness: sm.tier,
    smoothnessScore: sm.score,
    centerlineTier: cl.tier,
    centerlineScore: cl.score,
    centerlineFt,
    runwayLabel: rw ? `${rw.airport.icao} RWY ${rw.endId}` : null,
    onRunway,
    overallScore,
    grade,
    stars,
    summary,
  };
}