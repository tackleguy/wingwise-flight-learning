import type { Runway } from "@/data/world-data";
import { runwayPosition } from "@/training/objectives";

export type SmoothnessTier = "Butter" | "Smooth" | "Firm" | "Hard";
export type CenterlineTier = "Spot-on" | "Good" | "Fair" | "Wide" | "Off runway";
export type LandingGrade = "S" | "A" | "B" | "C" | "D";

export interface LandingRating {
  vsFpm: number;
  kcas: number;
  rollDeg: number;
  pitchDeg: number;
  smoothness: SmoothnessTier;
  smoothnessScore: number;
  centerlineTier: CenterlineTier;
  centerlineScore: number;
  centerlineFt: number | null;
  runwayLabel: string | null;
  onRunway: boolean;
  overallScore: number;
  grade: LandingGrade;
  stars: number;
}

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

export function gradeTouchdown(
  td: {
    vsFpm: number;
    kcas: number;
    rollDeg: number;
    pitchDeg: number;
    lat: number;
    lon: number;
    headingTrue: number;
  },
  runways: readonly Runway[],
  airportIdent?: string | null,
): LandingRating {
  let best: { label: string; rightFt: number; onRunway: boolean; dist: number } | null = null;
  for (const rw of runways) {
    for (const endIndex of [0, 1] as const) {
      const p = runwayPosition(rw, endIndex, td.lat, td.lon);
      const end = rw.ends[endIndex];
      const hdgDiff = Math.abs((((td.headingTrue - end.headingTrue) % 360) + 540) % 360 - 180);
      const alongErr = p.alongFt < 0 ? p.alongFt : p.alongFt > rw.lengthFt ? p.alongFt - rw.lengthFt : 0;
      const dist = Math.hypot(alongErr, p.rightFt) + (hdgDiff > 90 ? 500 : 0);
      if (!best || (p.onRunway && !best.onRunway) || (p.onRunway === best.onRunway && dist < best.dist)) {
        best = {
          label: airportIdent ? `${airportIdent} RWY ${end.id}` : `RWY ${end.id}`,
          rightFt: p.rightFt,
          onRunway: p.onRunway,
          dist,
        };
      }
    }
  }

  const onRunway = best?.onRunway ?? false;
  const centerlineFt = best && (onRunway || best.dist < 1500) ? Math.round(best.rightFt) : null;
  const sm = rateSmoothness(td.vsFpm);
  const cl = rateCenterline(centerlineFt, onRunway);
  const bankPenalty = Math.max(0, Math.abs(td.rollDeg) - 4) * 2;
  const overallScore = Math.max(0, Math.min(100, Math.round(sm.score * 0.55 + cl.score * 0.45 - bankPenalty)));
  const grade: LandingGrade =
    overallScore >= 92 ? "S" : overallScore >= 82 ? "A" : overallScore >= 70 ? "B" : overallScore >= 55 ? "C" : "D";
  const stars = overallScore >= 92 ? 5 : overallScore >= 80 ? 4 : overallScore >= 65 ? 3 : overallScore >= 48 ? 2 : 1;

  return {
    vsFpm: Math.round(td.vsFpm),
    kcas: Math.round(td.kcas),
    rollDeg: Math.round(td.rollDeg),
    pitchDeg: Math.round(td.pitchDeg),
    smoothness: sm.tier,
    smoothnessScore: sm.score,
    centerlineTier: cl.tier,
    centerlineScore: cl.score,
    centerlineFt,
    runwayLabel: best && (onRunway || best.dist < 1500) ? best.label : null,
    onRunway,
    overallScore,
    grade,
    stars,
  };
}