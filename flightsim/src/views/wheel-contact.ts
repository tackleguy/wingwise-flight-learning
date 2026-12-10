/** Visual-only alignment: no change to the real flight model's altitude or suspension. */
export function wheelBodyCorrection(clearancesM: readonly number[], onGround: boolean, aglFt: number, gearDown: boolean): number {
  if (!gearDown || !clearancesM.length || (!onGround && aglFt > 5)) return 0;
  const lowest = Math.min(...clearancesM);
  if (!Number.isFinite(lowest)) return 0;
  const correction = Math.max(-6, Math.min(6, 0.04 - lowest));
  return onGround ? correction : Math.max(0, correction) * Math.max(0, 1 - aglFt / 5);
}