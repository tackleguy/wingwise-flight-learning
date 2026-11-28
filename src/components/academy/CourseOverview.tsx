/** Course home used by /vfr, /ifr and /uas: cover, continue button, curriculum, sign-off, notes. */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  FileCheck2,
  GraduationCap,
  NotebookPen,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";
import { Meter, Notice, Page, PageHeader, Section, formatDate } from "@/components/app/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCourse } from "@/lib/content";
import type { Course, CourseId, Module } from "@/lib/content/types";
import {
  COURSE_META,
  MODULE_PASS_PCT,
  bestModuleExamPct,
  courseProgress,
  resumeTarget,
} from "@/lib/learning";
import { useHydrated, useStore, type QuizAttempt } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CourseCover, ProgressRing, courseAccent } from "./CourseCover";
import { PracticeCard } from "./PracticeLink";
import { SignoffChecklist, useSignoff } from "./Signoff";

export function bestQuiz(
  quizzes: QuizAttempt[],
  course: string,
  moduleId: string,
): { pct: number; score: number; total: number } | null {
  let best: { pct: number; score: number; total: number } | null = null;
  for (const q of quizzes) {
    if (!q.final || q.course !== course || q.moduleId !== moduleId || q.total <= 0) continue;
    const pct = Math.round((q.score / q.total) * 100);
    if (!best || pct > best.pct) best = { pct, score: q.score, total: q.total };
  }
  return best;
}

export function moduleCompletion(mod: Module, lessons: Record<string, string>) {
  const done = mod.lessons.filter((l) => !!lessons[l.id]).length;
  return {
    done,
    total: mod.lessons.length,
    pct: mod.lessons.length ? (done / mod.lessons.length) * 100 : 0,
  };
}

/** First incomplete lesson in course order, or null when everything is done. */
export function nextLesson(course: Course, lessons: Record<string, string>) {
  for (const mod of course.modules) {
    const idx = mod.lessons.findIndex((l) => !lessons[l.id]);
    if (idx >= 0) {
      const lesson = mod.lessons[idx];
      if (lesson) return { mod, lesson, n: idx + 1 };
    }
  }
  return null;
}

function hm(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

type Tab = "curriculum" | "signoff" | "notes";

export function CourseOverview({
  courseId,
  eyebrow,
  icon,
  related,
}: {
  courseId: CourseId;
  eyebrow: string;
  icon: LucideIcon;
  related: { to: string; label: string; text: string }[];
}) {
  const course = getCourse(courseId);
  const lessons = useStore((s) => s.lessons);
  const quizzes = useStore((s) => s.quizzes);
  const lastLesson = useStore((s) => s.lastLesson);
  const notes = useStore((s) => s.lessonNotes);
  const bookmarks = useStore((s) => s.lessonBookmarks);
  const hydrated = useHydrated();
  const signoff = useSignoff(courseId);
  const [tab, setTab] = useState<Tab>("curriculum");

  if (!course) {
    return (
      <Page>
        <PageHeader
          eyebrow={eyebrow}
          title="Course unavailable"
          description="The course content could not be loaded."
        />
      </Page>
    );
  }

  const meta = COURSE_META[course.id];
  const accent = courseAccent(course.id);
  const p = courseProgress(course, { lessons, quizzes });
  const target = resumeTarget(course, { lessons, lastLesson });
  const started = hydrated && p.done > 0;
  const complete = hydrated && !target;
  const myLessons = course.modules.flatMap((m) =>
    m.lessons
      .map((l, i) => ({ mod: m, lesson: l, n: i + 1 }))
      .filter(({ lesson }) => notes[lesson.id] || bookmarks[lesson.id]),
  );

  return (
    <Page className="max-w-6xl">
      {/* Course header: text + cover */}
      <div className="mb-8 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div className="min-w-0">
          <p className="label-caps mb-2 inline-flex items-center gap-1.5" style={{ color: accent }}>
            <span className="size-1.5 rounded-full" style={{ background: accent }} />
            {eyebrow} · {meta.level}
          </p>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-balance sm:text-[32px] sm:leading-[1.12]">
            {course.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground sm:text-[15px]">
            {course.description}
          </p>
          <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="size-3.5" />
              <dd>
                {p.modulesTotal} modules · {p.total} lessons
              </dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5" />
              <dd>{hm(p.minutesTotal)} of study</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <FileCheck2 className="size-3.5" />
              <dd>Prepares for the {meta.examCode} test</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {target ? (
              <Link
                to="/academy/$course/$module"
                params={{ course: course.id, module: target.mod.id }}
                search={{ lesson: target.n }}
                className="btn-glow inline-flex h-11 max-w-full items-center gap-2 rounded-xl px-5 text-sm font-semibold"
              >
                <PlayCircle className="size-4 shrink-0" />
                <span className="truncate">
                  {started ? `Continue: ${target.lesson.title}` : "Start the course"}
                </span>
              </Link>
            ) : (
              <Link
                to="/certificate/$course"
                params={{ course: course.id }}
                className="btn-glow inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold"
              >
                <Award className="size-4" />
                {signoff?.ready ? "View certificate" : "Course complete — see sign-off"}
              </Link>
            )}
            <Link
              to="/exam/$examId"
              params={{ examId: meta.examId }}
              search={{ mode: "timed" }}
              className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium hover:bg-accent"
            >
              {meta.examCode} practice exam
            </Link>
          </div>
          {target && started ? (
            <p className="mt-2.5 text-xs text-muted-foreground">
              {target.resumed ? "Pick up where you left off" : "Next up"} · Module{" "}
              {target.mod.number}: {target.mod.title} · lesson {target.n} of{" "}
              {target.mod.lessons.length}
            </p>
          ) : null}
        </div>

        <div className="relative">
          <CourseCover
            id={course.id}
            label={meta.examCode}
            className="aspect-[16/9] w-full shadow-[0_24px_60px_-30px_var(--cover)]"
          />
          <div className="absolute right-3 bottom-3 rounded-full bg-background/85 p-1 backdrop-blur">
            <ProgressRing value={hydrated ? p.pct : 0} size={58} color={accent} label="done" />
          </div>
          {complete && signoff?.ready ? (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-ok px-2 py-0.5 text-[11px] font-semibold text-background">
              <Award className="size-3" /> Certificate earned
            </span>
          ) : null}
        </div>
      </div>

      <div className="mb-8">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>
            <span className="font-mono font-semibold text-foreground tabular">
              {hydrated ? p.done : "—"}/{p.total}
            </span>{" "}
            lessons ·{" "}
            <span className="font-mono font-semibold text-foreground tabular">
              {hydrated ? p.examsPassed : "—"}/{p.modulesTotal}
            </span>{" "}
            module exams passed
          </span>
          <span className="text-xs">
            {complete ? "All lessons complete" : `${hm(p.minutesLeft)} left`}
          </span>
        </div>
        <Meter tone="progress" value={hydrated ? p.pct : 0} />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <div className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <TabsList>
            <TabsTrigger value="curriculum" className="gap-1.5">
              <GraduationCap className="size-3.5" /> Curriculum
            </TabsTrigger>
            <TabsTrigger value="signoff" className="gap-1.5">
              <Award className="size-3.5" />
              {meta.needsEndorsement ? "Test sign-off" : "Test readiness"}
              {hydrated && signoff ? (
                <span className="font-mono text-[10px] text-muted-foreground">
                  {signoff.items.filter((i) => i.done).length}/{signoff.items.length}
                </span>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="notes" className="gap-1.5">
              <NotebookPen className="size-3.5" /> My notes
              {hydrated && myLessons.length ? (
                <span className="font-mono text-[10px] text-muted-foreground">
                  {myLessons.length}
                </span>
              ) : null}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="curriculum">
          <ol className="space-y-2.5">
            {course.modules.map((m) => (
              <ModuleRow
                key={m.id}
                course={course}
                mod={m}
                lessons={hydrated ? lessons : {}}
                best={hydrated ? bestModuleExamPct({ quizzes }, course.id, m.id) : null}
                current={hydrated && target?.mod.id === m.id ? target.lesson.id : null}
              />
            ))}
          </ol>

          {related.length ? (
            <Section title="Hands-on practice" className="mt-10">
              <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-3">
                {related.map((r) => (
                  <li key={r.to}>
                    <PracticeCard to={r.to} label={r.label} text={r.text} compact />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
        </TabsContent>

        <TabsContent value="signoff">
          <SignoffChecklist courseId={course.id} />
        </TabsContent>

        <TabsContent value="notes">
          {myLessons.length === 0 ? (
            <p className="max-w-md text-sm text-muted-foreground">
              Bookmark lessons and write private notes from the lesson player — they collect here
              for quick review before your test.
            </p>
          ) : (
            <ul className="max-w-3xl divide-y border-y">
              {myLessons.map(({ mod, lesson, n }) => {
                const note = notes[lesson.id];
                return (
                  <li key={lesson.id} className="py-3.5">
                    <Link
                      to="/academy/$course/$module"
                      params={{ course: course.id, module: mod.id }}
                      search={{ lesson: n }}
                      className="group flex items-center gap-2 text-sm font-medium hover:text-primary"
                    >
                      {bookmarks[lesson.id] ? (
                        <Bookmark className="size-3.5 shrink-0 fill-current text-primary" />
                      ) : (
                        <NotebookPen className="size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span className="truncate">{lesson.title}</span>
                      <span className="hidden shrink-0 text-xs font-normal text-muted-foreground sm:inline">
                        · Module {mod.number}
                      </span>
                      <ArrowRight className="ml-auto size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                    {note ? (
                      <p className="mt-1.5 line-clamp-3 pl-5.5 text-sm whitespace-pre-wrap text-muted-foreground">
                        {note.text}
                        <span className="ml-2 text-[11px] text-muted-foreground/60">
                          {formatDate(note.updated)}
                        </span>
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <Notice
        tone="caution"
        title="Educational content — not a substitute for instruction."
        className="mt-10"
      >
        Lessons are based on FAA handbooks, the AIM and the regulations, and are intended to
        supplement — not replace — training with an authorized instructor and current official FAA
        publications.
      </Notice>
    </Page>
  );
}

/** One module in the curriculum: header row that expands to show its lessons and exam. */
function ModuleRow({
  course,
  mod,
  lessons,
  best,
  current,
}: {
  course: Course;
  mod: Module;
  lessons: Record<string, string>;
  best: number | null;
  /** Lesson id of the "continue" target when it is in this module. */
  current: string | null;
}) {
  const [open, setOpen] = useState(false);
  // Open the module the pilot is working in (once the saved progress has loaded).
  useEffect(() => {
    if (current) setOpen(true);
  }, [current]);
  const c = moduleCompletion(mod, lessons);
  const minutes = mod.lessons.reduce((s, l) => s + l.minutes, 0);
  const complete = c.total > 0 && c.done === c.total;
  const passed = best !== null && best >= MODULE_PASS_PCT;
  return (
    <li
      className={cn(
        "rounded-xl border transition-colors",
        current ? "border-primary/40 bg-primary/[0.04]" : "border-border",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-3 text-left sm:gap-4 sm:px-4"
      >
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg border font-mono text-xs font-semibold",
            complete && passed
              ? "border-ok/40 bg-ok/15 text-ok"
              : current
                ? "border-primary/40 bg-primary/10 text-primary"
                : "text-muted-foreground",
          )}
        >
          {complete && passed ? (
            <CheckCircle2 className="size-4" />
          ) : (
            String(mod.number).padStart(2, "0")
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug">{mod.title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {c.done}/{c.total} lessons · {minutes} min
            {best !== null ? (
              <span className={passed ? "text-ok" : "text-caution"}> · exam {best}%</span>
            ) : null}
          </span>
        </span>
        <Meter tone="progress" value={c.pct} className="hidden w-20 shrink-0 sm:block" />
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div className="animate-fade-in-up border-t px-3 pt-2 pb-3 sm:px-4">
          <p className="mb-2 hidden text-xs text-muted-foreground sm:block">{mod.summary}</p>
          <ul className="space-y-0.5">
            {mod.lessons.map((l, i) => {
              const done = !!lessons[l.id];
              const isCurrent = current === l.id;
              return (
                <li key={l.id}>
                  <Link
                    to="/academy/$course/$module"
                    params={{ course: course.id, module: mod.id }}
                    search={{ lesson: i + 1 }}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition-colors hover:bg-accent/40",
                      isCurrent && "bg-primary/10",
                    )}
                  >
                    {done ? (
                      <CheckCircle2 className="size-4 shrink-0 text-ok" />
                    ) : isCurrent ? (
                      <PlayCircle className="size-4 shrink-0 text-primary" />
                    ) : (
                      <Circle className="size-4 shrink-0 text-muted-foreground/50" />
                    )}
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate",
                        isCurrent && "font-semibold text-primary",
                      )}
                    >
                      {l.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular">
                      {l.minutes}m
                    </span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                to="/academy/$course/$module"
                params={{ course: course.id, module: mod.id }}
                search={{ tab: "quiz" }}
                className="group flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition-colors hover:bg-accent/40"
              >
                <GraduationCap
                  className={cn("size-4 shrink-0", passed ? "text-ok" : "text-muted-foreground")}
                />
                <span className="min-w-0 flex-1 truncate">
                  Module exam · {mod.quiz.length} questions
                </span>
                <span
                  className={cn(
                    "shrink-0 font-mono text-[11px] tabular",
                    passed ? "text-ok" : "text-muted-foreground",
                  )}
                >
                  {best !== null ? `${best}%` : `${MODULE_PASS_PCT}% to pass`}
                </span>
              </Link>
            </li>
          </ul>
        </div>
      ) : null}
    </li>
  );
}
