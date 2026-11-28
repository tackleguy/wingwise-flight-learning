/** Study streak, today's goal ring and the last seven days — the habit loop of the learning hub. */
import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Flame, Settings2 } from "lucide-react";
import { studyStreak } from "@/lib/learning";
import { useHydrated, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ProgressRing } from "./CourseCover";

export function useStudyStreak() {
  const state = useStore((s) => s);
  return useMemo(() => studyStreak(state), [state]);
}

export function StudyStreakCard({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const s = useStudyStreak();
  const goalPct = s.goalMinutes ? (s.todayMinutes / s.goalMinutes) * 100 : 0;
  const maxWeek = Math.max(s.goalMinutes, ...s.week.map((d) => d.minutes), 1);
  const current = hydrated ? s.current : 0;
  return (
    <div
      className={cn("panel flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl p-4", className)}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "grid size-11 place-items-center rounded-xl border",
            current > 0
              ? "border-caution/40 bg-caution/15 text-caution shadow-[0_0_18px_-6px_var(--caution)]"
              : "border-border bg-muted/40 text-muted-foreground",
          )}
        >
          <Flame className={cn("size-5", current > 0 && "fill-current/30")} />
        </span>
        <div>
          <p className="font-mono text-xl leading-none font-semibold tabular">
            {current}
            <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">
              day{current === 1 ? "" : "s"}
            </span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {!hydrated
              ? "Study streak"
              : s.studiedToday
                ? "Streak extended today"
                : current > 0
                  ? "Study today to keep it going"
                  : "Start a streak today"}
            {hydrated && s.best > 1 ? ` · best ${s.best}` : ""}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ProgressRing
          value={hydrated ? goalPct : 0}
          size={50}
          stroke={4.5}
          color={goalPct >= 100 ? "var(--ok)" : "var(--primary)"}
        />
        <div>
          <p className="text-sm font-medium">
            <span className="font-mono tabular">{hydrated ? s.todayMinutes : 0}</span>
            <span className="text-muted-foreground"> / {s.goalMinutes} min</span>
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            {goalPct >= 100 ? "Daily goal reached" : "Today's goal"}
            <Link
              to="/settings"
              className="rounded p-0.5 text-muted-foreground/70 hover:text-foreground"
              aria-label="Change daily goal"
              title="Change daily goal"
            >
              <Settings2 className="size-3" />
            </Link>
          </p>
        </div>
      </div>

      <div className="ml-auto flex items-end gap-1.5" aria-label="Study minutes, last 7 days">
        {s.week.map((d, i) => {
          const h = hydrated && d.active ? Math.max(6, (d.minutes / maxWeek) * 40) : 4;
          const isToday = i === s.week.length - 1;
          return (
            <div
              key={i}
              className="flex flex-col items-center gap-1"
              title={hydrated ? `${d.day}: ${Math.round(d.minutes)} min` : undefined}
            >
              <div className="flex h-10 items-end">
                <div
                  className={cn(
                    "w-3.5 rounded-sm transition-[height] duration-700",
                    hydrated && d.active
                      ? d.minutes >= s.goalMinutes
                        ? "bg-ok"
                        : "bg-primary/80"
                      : "bg-muted",
                  )}
                  style={{ height: h }}
                />
              </div>
              <span
                className={cn(
                  "text-[10px]",
                  isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {hydrated ? d.label : "\u00a0"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
