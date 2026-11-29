import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  ClipboardCheck,
  Clock,
  FileCheck2,
  GraduationCap,
  Library,
  Mic,
  PlayCircle,
  Repeat2,
} from "lucide-react";
import { Meter, Page, PageHeader, Section } from "@/components/app/page";
import { CourseCover, ProgressRing, courseAccent } from "@/components/academy/CourseCover";
import { StudyStreakCard } from "@/components/academy/StudyStreak";
import {
  catalog,
  courseProgress,
  examReadiness,
  resumeTarget,
  signoffStatus,
  type CourseMeta,
} from "@/lib/learning";
import type { Course } from "@/lib/content/types";
import { useHydrated, useStore } from "@/lib/store";
import { READINESS_TONE } from "@/lib/exams/analytics";

const TONE_VAR = {
  ok: "ok",
  primary: "primary",
  caution: "caution",
  warning: "warning",
  default: "muted-foreground",
} as const;
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/courses")({
  head: () => ({
    meta: [
      { title: "My Courses — SkyReady Ground School" },
      {
        name: "description",
        content:
          "Self-paced ground school for the Private Pilot, Instrument Rating and Part 107 drone knowledge tests — with progress tracking, module exams, test readiness and certificates of completion.",
      },
    ],
  }),
  component: CoursesPage,
});

function hm(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

function useLearningState() {
  const lessons = useStore((s) => s.lessons);
  const quizzes = useStore((s) => s.quizzes);
  const exams = useStore((s) => s.exams);
  const lastLesson = useStore((s) => s.lastLesson);
  const questionStats = useStore((s) => s.questionStats);
  return { lessons, quizzes, exams, lastLesson, questionStats };
}

function CoursesPage() {
  const hydrated = useHydrated();
  const st = useLearningState();
  const courses = useMemo(
    () =>
      catalog().map(({ course, meta }) => ({
        course,
        meta,
        progress: courseProgress(course, st),
        target: resumeTarget(course, st),
        signoff: signoffStatus(course.id, st),
        readiness: examReadiness(meta.examId, st),
        lastAt: st.lastLesson[course.id]?.date ?? "",
      })),
    [st],
  );
  // The course to feature: the one the pilot touched most recently, else the most progressed.
  const active = hydrated
    ? [...courses]
        .filter((c) => c.progress.done > 0 || c.lastAt)
        .sort((a, b) => b.lastAt.localeCompare(a.lastAt) || b.progress.pct - a.progress.pct)[0]
    : undefined;

  return (
    <Page className="max-w-6xl">
      <PageHeader
        eyebrow="Learn"
        title="My Courses"
        icon={Library}
        description="Self-paced ground school with short lessons, a quiz after every module and full-length practice exams — everything you need for the FAA knowledge test."
      />

      {active ? <ContinueCard {...active} /> : null}

      <StudyStreakCard className="mb-10" />

      <Section title="Ground school courses">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <li key={c.course.id}>
              <CourseCard
                course={c.course}
                meta={c.meta}
                pct={hydrated ? c.progress.pct : 0}
                done={hydrated ? c.progress.done : 0}
                total={c.progress.total}
                minutes={c.progress.minutesTotal}
                certified={hydrated && !!c.signoff?.ready}
                started={hydrated && c.progress.done > 0}
                targetHref={c.target ? { module: c.target.mod.id, lesson: c.target.n } : null}
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Test prep"
        description="Readiness is estimated from your recent practice exams; smart review works through the whole question pool, due questions first."
        className="mt-10"
      >
        <ul className="divide-y border-y">
          {courses.map(({ course, meta, readiness }) => (
            <li
              key={course.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <ProgressRing
                  value={hydrated ? readiness.score : 0}
                  size={48}
                  stroke={4.5}
                  color={`var(--${TONE_VAR[READINESS_TONE[readiness.level]]})`}
                />
                <div className="min-w-0" title={hydrated ? readiness.detail : undefined}>
                  <p className="font-medium">
                    {meta.examCode} · {meta.short}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {hydrated ? readiness.label : "—"}
                    {hydrated && readiness.poolSize
                      ? ` · ${readiness.seen}/${readiness.poolSize} questions practised`
                      : ""}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pl-[60px] sm:pl-0">
                <Link
                  to="/exam/$examId"
                  params={{ examId: meta.examId }}
                  search={{ mode: "study", review: "smart", count: 20 }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm hover:bg-accent"
                >
                  <Repeat2 className="size-4" /> Smart review
                </Link>
                <Link
                  to="/exam/$examId"
                  params={{ examId: meta.examId }}
                  search={{ mode: "timed" }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary/10 px-3 text-sm font-medium text-primary hover:bg-primary/15"
                >
                  <FileCheck2 className="size-4" /> Timed exam
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="After the written" className="mt-10">
        <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-3">
          {[
            {
              to: "/oral-exam",
              icon: Mic,
              label: "Oral exam practice",
              text: "Answer examiner-style questions out loud and get feedback.",
            },
            {
              to: "/checkrides",
              icon: ClipboardCheck,
              label: "Mock checkrides",
              text: "Walk through a full practical test, stage by stage.",
            },
            {
              to: "/training",
              icon: GraduationCap,
              label: "Training pathways",
              text: "Every certificate and rating, with what each one needs.",
            },
          ].map((x) => (
            <li key={x.to}>
              <Link to={x.to} className="group flex items-start gap-3 rounded-lg py-3">
                <x.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <span className="flex items-center gap-1 text-sm font-medium group-hover:text-primary">
                    {x.label}
                    <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="text-xs text-muted-foreground">{x.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  );
}

function ContinueCard({
  course,
  meta,
  progress,
  target,
}: {
  course: Course;
  meta: CourseMeta;
  progress: ReturnType<typeof courseProgress>;
  target: ReturnType<typeof resumeTarget>;
}) {
  const accent = courseAccent(course.id);
  return (
    <section className="panel spotlight mb-6 grid overflow-hidden rounded-2xl sm:grid-cols-[240px_minmax(0,1fr)]">
      <CourseCover id={course.id} className="aspect-[16/9] rounded-none sm:aspect-auto sm:h-full" />
      <div className="flex min-w-0 flex-col justify-center gap-3 p-5 sm:p-6">
        <p className="label-caps" style={{ color: accent }}>
          Continue learning · {meta.short}
        </p>
        {target ? (
          <>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold tracking-tight">
                {target.lesson.title}
              </h2>
              <p className="truncate text-sm text-muted-foreground">
                Module {target.mod.number}: {target.mod.title} · {target.lesson.minutes} min
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/academy/$course/$module"
                params={{ course: course.id, module: target.mod.id }}
                search={{ lesson: target.n }}
                className="btn-glow inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold"
              >
                <PlayCircle className="size-4" />{" "}
                {target.resumed ? "Resume lesson" : "Start next lesson"}
              </Link>
              <div className="min-w-[160px] flex-1">
                <Meter tone="progress" value={progress.pct} />
                <p className="mt-1 text-xs text-muted-foreground">
                  {Math.round(progress.pct)}% · {progress.done}/{progress.total} lessons ·{" "}
                  {hm(progress.minutesLeft)} left
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-lg font-semibold tracking-tight">{course.title} — complete</h2>
            <Link
              to={meta.route}
              className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              See your test sign-off <ArrowRight className="size-4" />
            </Link>
          </>
        )}
      </div>
    </section>
  );
}

function CourseCard({
  course,
  meta,
  pct,
  done,
  total,
  minutes,
  certified,
  started,
  targetHref,
}: {
  course: Course;
  meta: CourseMeta;
  pct: number;
  done: number;
  total: number;
  minutes: number;
  certified: boolean;
  started: boolean;
  targetHref: { module: string; lesson: number } | null;
}) {
  const accent = courseAccent(course.id);
  return (
    <div className="panel spotlight lift group relative flex h-full flex-col overflow-hidden rounded-2xl">
      <Link to={meta.route} className="absolute inset-0 z-0" aria-label={`Open ${course.title}`} />
      <div className="relative">
        <CourseCover id={course.id} label={meta.examCode} className="aspect-[16/9] rounded-none" />
        {certified ? (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-ok px-2 py-0.5 text-[11px] font-semibold text-background">
            <Award className="size-3" /> Certificate
          </span>
        ) : null}
      </div>
      <div className="relative flex flex-1 flex-col p-4">
        <p className="label-caps text-[10px]" style={{ color: accent }}>
          {meta.short} · {meta.level}
        </p>
        <h3 className="mt-1 font-semibold leading-snug group-hover:text-primary">{course.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{meta.tagline}</p>
        <p className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            {course.modules.length} modules · {total} lessons
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3" /> {hm(minutes)}
          </span>
        </p>
        <div className="mt-auto pt-4">
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className="text-muted-foreground">
              {started ? `${done}/${total} lessons` : "Not started"}
            </span>
            <span className="font-mono tabular">{Math.round(pct)}%</span>
          </div>
          <Meter tone="progress" value={pct} />
          {targetHref ? (
            <Link
              to="/academy/$course/$module"
              params={{ course: course.id, module: targetHref.module }}
              search={{ lesson: targetHref.lesson }}
              className={cn(
                "relative z-10 mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors",
                started
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border hover:bg-accent",
              )}
            >
              {started ? "Continue" : "Start course"} <ArrowRight className="size-4" />
            </Link>
          ) : (
            <Link
              to={meta.route}
              className="relative z-10 mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border text-sm font-medium hover:bg-accent"
            >
              Review course
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
