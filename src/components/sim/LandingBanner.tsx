import { X, Star } from "lucide-react";
import type { LandingRating } from "@/sim/landing";
import { cn } from "@/lib/utils";

const GRADE_STYLE: Record<LandingRating["grade"], string> = {
  S: "bg-ok/25 text-ok border-ok/50",
  A: "bg-cyan/20 text-cyan border-cyan/50",
  B: "bg-sky-500/20 text-sky-300 border-sky-400/40",
  C: "bg-caution/20 text-caution border-caution/50",
  D: "bg-warning/25 text-warning border-warning/50",
};

export function LandingBanner({
  rating,
  onDismiss,
}: {
  rating: LandingRating;
  onDismiss: () => void;
}) {
  // Clamp visual needle position to [-1, 1] over ±40 ft from centerline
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
      className="pointer-events-auto w-[min(360px,calc(100vw-2rem))] rounded-lg border border-white/15 bg-black/80 p-3.5 text-white shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "flex size-10 items-center justify-center rounded-md border font-mono text-xl font-black",
              GRADE_STYLE[rating.grade],
            )}
          >
            {rating.grade}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold tracking-wider uppercase text-white">
                Touchdown Rating
              </span>
              {rating.runwayLabel ? (
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/75">
                  {rating.runwayLabel}
                </span>
              ) : null}
            </div>
            <div className="mt-0.5 flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={cn(
                    "size-3.5",
                    n <= rating.stars
                      ? "fill-caution text-caution"
                      : "text-white/20",
                  )}
                />
              ))}
              <span className="ml-1.5 font-mono text-[11px] text-white/70">
                {rating.overallScore}/100 · {rating.iasKt} kt
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss landing rating"
          className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded border border-white/10 bg-white/5 p-2">
          <div className="text-[10px] tracking-wider text-white/55 uppercase">
            Vertical Speed
          </div>
          <div className="mt-0.5 font-mono text-base font-bold text-white">
            {rating.vsFpm} <span className="text-[11px] font-normal text-white/65">fpm</span>
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-cyan">
            {rating.smoothness} ({rating.smoothnessScore}%)
          </div>
        </div>

        <div className="rounded border border-white/10 bg-white/5 p-2">
          <div className="text-[10px] tracking-wider text-white/55 uppercase">
            Centerline
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-white">
            {clText}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-ok">
            {rating.centerlineTier} ({rating.centerlineScore}%)
          </div>
        </div>
      </div>

      {rating.onRunway && rating.centerlineFt !== null ? (
        <div className="mt-2.5">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2 bg-white/50" />
            <div
              className="absolute top-0.5 bottom-0.5 w-2.5 -translate-x-1/2 rounded-full bg-cyan shadow"
              style={{ left: `${needlePct}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[9px] text-white/45">
            <span>40 ft L</span>
            <span>CL</span>
            <span>40 ft R</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}