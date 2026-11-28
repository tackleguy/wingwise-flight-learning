/** Dashboard block: study streak + one row per course with progress and a resume button. */
import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, PlayCircle } from "lucide-react";
import { Meter } from "@/components/app/page";
import { catalog, courseProgress, resumeTarget, signoffStatus } from "@/lib/learning";
import { useHydrated, useStore } from "@/lib/store";
import { CourseCover } from "./CourseCover";
import { StudyStreakCard } from "./StudyStreak";

export function ContinueLearning() {
  const hydrated = useHydrated();
  const lessons = useStore((s) => s.lessons);
  const quizzes = useStore((s) => s.quizzes);
  const exams = useStore((s) => s.exams);
  const lastLesson = useStore((s) => s.lastLesson);
  const rows = useMemo(() => {
    const st = { lessons, quizzes, exams, lastLesson };
    return catalog()
      .map(({ course, meta }) => ({
        course,
        meta,
        p: courseProgress(course, st),
        target: resumeTarget(course, st),
        ready: !!signoffStatus(course.id, st)?.ready,
        last: lastLesson[course.id]?.date ?? "",
      }))
      .sort((a, b) => b.last.localeCompare(a.last) || b.p.pct - a.p.pct);
  }, [lessons, quizzes, exams, lastLesson]);

  return (
    <section className="mb-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold tracking-tight">Continue learning</h2>
        <Link
          to="/courses"
          className="group inline-flex items-center gap-1 text-xs font-medium text-primary"
        >
          My courses
          <ArrowRight className="size-3 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
      <StudyStreakCard className="mb-3" />
      <ul className="grid gap-3 md:grid-cols-3">
        {rows.map(({ course, meta, p, target, ready }) => {
          const started = hydrated && p.done > 0;
          const to = target
            ? {
                to: "/academy/$course/$module" as const,
                params: { course: course.id, module: target.mod.id },
                search: { lesson: target.n },
              }
            : null;
          return (
            <li
              key={course.id}
              className="panel spotlight group relative flex items-center gap-3 rounded-xl p-3"
            >
              <CourseCover id={course.id} className="h-14 w-20 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                  {meta.short}
                  {hydrated && ready ? <Award className="size-3.5 shrink-0 text-ok" /> : null}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {!hydrated
                    ? meta.tagline
                    : target
                      ? started
                        ? target.lesson.title
                        : `${p.total} lessons · start anytime`
                      : "All lessons complete"}
                </p>
                <Meter tone="progress" value={hydrated ? p.pct : 0} className="mt-1.5" />
              </div>
              {to ? (
                <Link
                  {...to}
                  className="grid size-9 shrink-0 place-items-center rounded-full border bg-muted/40 text-muted-foreground transition-colors after:absolute after:inset-0 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                  aria-label={`${started ? "Continue" : "Start"} ${course.title}`}
                >
                  <PlayCircle className="size-4" />
                </Link>
              ) : (
                <Link
                  to={meta.route}
                  className="grid size-9 shrink-0 place-items-center rounded-full border text-ok after:absolute after:inset-0"
                  aria-label={`Open ${course.title}`}
                >
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
