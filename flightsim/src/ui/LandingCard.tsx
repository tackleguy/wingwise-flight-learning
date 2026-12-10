import type { LandingRating } from "@/core/landing";
import { SimControl } from "./FlightDeck";

const GRADE_COLORS: Record<LandingRating["grade"], string> = {
  S: "bg-emerald-500/25 text-emerald-300 border-emerald-400/50",
  A: "bg-sky-500/25 text-sky-300 border-sky-400/50",
  B: "bg-blue-500/20 text-blue-300 border-blue-400/40",
  C: "bg-amber-500/25 text-amber-300 border-amber-400/50",
  D: "bg-rose-500/25 text-rose-300 border-rose-400/50",
};

export function LandingCard({ rating, onClose, onReplay }: { rating: LandingRating; onClose: () => void; onReplay?: () => void }) {
  const needlePct =
    rating.centerlineFt !== null
      ? 50 + Math.max(-46, Math.min(46, (rating.centerlineFt / 40) * 46))
      : 50;
  const clText = !rating.onRunway
    ? "Off runway"
    : rating.centerlineFt === 0
      ? "0 ft (dead center)"
      : `${Math.abs(rating.centerlineFt!)} ft ${rating.centerlineFt! > 0 ? "R" : "L"}`;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto absolute right-2 top-12 z-30 w-[min(350px,calc(100vw-1rem))] rounded-xl border border-white/15 bg-slate-950/90 p-3.5 text-slate-100 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg border font-mono text-xl font-black ${GRADE_COLORS[rating.grade]}`}>
            {rating.grade}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Touchdown Rating</span>
              {rating.runwayLabel && (
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
                  {rating.runwayLabel}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs">
              <span className="tracking-tight text-amber-400">
                {"★".repeat(rating.stars)}
                <span className="text-slate-600">{"★".repeat(5 - rating.stars)}</span>
              </span>
              <span className="ml-1 font-mono text-[11px] text-slate-300">
                {rating.overallScore}/100 · {rating.kcas} kt
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close landing rating"
          className="rounded px-1.5 py-0.5 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-white/10 bg-white/5 p-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Vertical Speed</div>
          <div className="mt-0.5 font-mono text-base font-bold text-white">
            {rating.vsFpm} <span className="text-[11px] font-normal text-slate-400">fpm</span>
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-sky-300">
            {rating.smoothness} ({rating.smoothnessScore}%)
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/5 p-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Centerline</div>
          <div className="mt-0.5 font-mono text-sm font-bold text-white">{clText}</div>
          <div className="mt-0.5 text-[11px] font-medium text-emerald-300">
            {rating.centerlineTier} ({rating.centerlineScore}%)
          </div>
        </div>
      </div>

      {rating.onRunway && rating.centerlineFt !== null && (
        <div className="mt-2.5">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="absolute bottom-0 left-1/2 top-0 w-0.5 -translate-x-1/2 bg-white/50" />
            <div
              className="absolute bottom-0.5 top-0.5 w-2.5 -translate-x-1/2 rounded-full bg-sky-400 shadow"
              style={{ left: `${needlePct}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-400">
            <span>40 ft L</span>
            <span>CL</span>
            <span>40 ft R</span>
          </div>
        </div>
      )}
      {onReplay && <SimControl className="mt-3 w-full" onClick={onReplay}>Replay landing</SimControl>}
    </div>
  );
}