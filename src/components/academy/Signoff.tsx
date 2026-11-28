/**
 * Written-test sign-off checklist: the visible requirements a pilot meets before asking their
 * instructor for a knowledge-test endorsement (or, for Part 107, before booking the test).
 * SkyReady itself never issues an FAA endorsement.
 */
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, CheckCircle2, Circle, FileCheck2 } from "lucide-react";
import { Meter, formatDate } from "@/components/app/page";
import type { CourseId } from "@/lib/content/types";
import { getExam } from "@/lib/exams/catalog";
import { COURSE_META, SIGNOFF_PASS_PCT, signoffStatus, type SignoffItem } from "@/lib/learning";
import { useHydrated, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function itemAction(courseId: CourseId, item: SignoffItem): { to: string; label: string } | null {
  if (item.done) return null;
  const meta = COURSE_META[courseId];
  if (item.id === "lessons") return { to: meta.route, label: "Continue lessons" };
  if (item.id === "modules") return { to: meta.route, label: "See module exams" };
  return { to: `/exam/${meta.examId}`, label: `Take a timed ${meta.examCode} exam` };
}

export function useSignoff(courseId: CourseId) {
  const lessons = useStore((s) => s.lessons);
  const quizzes = useStore((s) => s.quizzes);
  const exams = useStore((s) => s.exams);
  return signoffStatus(courseId, { lessons, quizzes, exams });
}

export function SignoffChecklist({ courseId }: { courseId: CourseId }) {
  const status = useSignoff(courseId);
  const hydrated = useHydrated();
  const meta = COURSE_META[courseId];
  const def = getExam(meta.examId);
  if (!status) return null;

  return (
    <div className="max-w-3xl">
      <div className="mb-5 flex items-start gap-3">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border",
            status.ready
              ? "border-ok/40 bg-ok/15 text-ok"
              : "border-primary/30 bg-primary/10 text-primary",
          )}
        >
          {status.ready ? <Award className="size-5" /> : <FileCheck2 className="size-5" />}
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold">
            {status.ready
              ? meta.needsEndorsement
                ? "Ready for your written-test sign-off"
                : "Ready to book your knowledge test"
              : meta.needsEndorsement
                ? "Earn your written-test sign-off"
                : "Get ready for the knowledge test"}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {meta.needsEndorsement
              ? `The ${meta.examName} needs an instructor endorsement (14 CFR 61.35). Meet these three goals, then show your training record to your flight or ground instructor.`
              : `No endorsement is needed for the ${meta.examName} — meet these goals and you're ready to book it at an FAA testing centre.`}
          </p>
        </div>
      </div>

      <ol className="divide-y border-y">
        {status.items.map((item, i) => {
          const action = hydrated ? itemAction(courseId, item) : null;
          return (
            <li
              key={item.id}
              className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <span className="flex min-w-0 flex-1 items-start gap-3">
                {hydrated && item.done ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-ok" />
                ) : (
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center">
                    <Circle className="size-5 text-muted-foreground/50" />
                    <span className="sr-only">Step {i + 1}, not done</span>
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span
                    className={cn("block text-sm font-medium", item.done && "text-foreground/70")}
                  >
                    {item.label}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {hydrated ? item.detail : "—"}
                  </span>
                  {!item.done ? (
                    <Meter
                      tone="progress"
                      value={hydrated ? item.progress * 100 : 0}
                      className="mt-2 max-w-xs"
                    />
                  ) : null}
                </span>
              </span>
              {action ? (
                <Link
                  to={action.to}
                  className="inline-flex shrink-0 items-center gap-1 self-start pl-8 text-sm font-medium text-primary hover:underline sm:self-center sm:pl-0"
                >
                  {action.label} <ArrowRight className="size-3.5" />
                </Link>
              ) : null}
            </li>
          );
        })}
      </ol>

      {status.qualifying.length ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Qualifying exams:{" "}
          {status.qualifying
            .slice(0, 4)
            .map((e) => `${Math.round(e.scorePct)}% on ${formatDate(e.date)}`)
            .join(" · ")}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {status.ready ? (
          <Link
            to="/certificate/$course"
            params={{ course: courseId }}
            className="btn-glow inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold"
          >
            <Award className="size-4" /> View certificate of completion
          </Link>
        ) : (
          <Link
            to="/certificate/$course"
            params={{ course: courseId }}
            className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium hover:bg-accent"
          >
            Preview training record
          </Link>
        )}
        {def ? (
          <span className="text-xs text-muted-foreground">
            Full-length timed {meta.examCode} practice exam: {def.questionCount} questions ·{" "}
            {def.timeLimitMin} min · {SIGNOFF_PASS_PCT}% counts toward sign-off
          </span>
        ) : null}
      </div>
    </div>
  );
}
