import { useEffect, useRef, useState, type RefObject } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  GraduationCap,
  Layers,
  ListTree,
  NotebookPen,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, Meter, Notice, Page, PageHeader } from "@/components/app/page";
import { bestQuiz, moduleCompletion } from "@/components/academy/CourseOverview";
import { courseAccent } from "@/components/academy/CourseCover";
import { Flashcards } from "@/components/academy/Flashcards";
import { LessonRenderer } from "@/components/academy/LessonRenderer";
import { ModuleQuiz } from "@/components/academy/ModuleQuiz";
import { PracticeCard } from "@/components/academy/PracticeLink";
import { getCourse, getModule } from "@/lib/content";
import { COURSE_META, MODULE_PASS_PCT, courseProgress, isCourseId } from "@/lib/learning";
import type { Course, Module } from "@/lib/content/types";
import { actions, getState, useHydrated, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Tab = "lessons" | "flashcards" | "quiz";
interface ModuleSearch {
  lesson?: number;
  tab?: Tab;
}

export const Route = createFileRoute("/academy/$course/$module")({
  validateSearch: (s: Record<string, unknown>): ModuleSearch => {
    const out: ModuleSearch = {};
    const n = Number(s["lesson"]);
    if (Number.isInteger(n) && n >= 1) out.lesson = n;
    const t = s["tab"];
    if (t === "lessons" || t === "flashcards" || t === "quiz") out.tab = t;
    return out;
  },
  loader: ({ params }) => {
    const course = getCourse(params.course);
    const mod = getModule(params.course, params.module);
    if (!course || !mod) throw notFound();
    return { title: mod.title, summary: mod.summary, courseTitle: course.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.title ?? "Module"} — ${loaderData?.courseTitle ?? "Academy"} — SkyReady`,
      },
      {
        name: "description",
        content:
          loaderData?.summary ??
          "SkyReady ground school module with lessons, flashcards and a graded module exam.",
      },
    ],
  }),
  notFoundComponent: () => (
    <Page>
      <EmptyState
        icon={BookOpen}
        title="Module not found"
        description="That ground school module does not exist. Choose a module from the course overview."
        action={{ to: "/vfr", label: "VFR ground school" }}
      />
    </Page>
  ),
  component: ModulePage,
});

function ModulePage() {
  const params = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const hydrated = useHydrated();
  const lessonsDone = useStore((s) => s.lessons);
  const quizzes = useStore((s) => s.quizzes);
  const bookmarks = useStore((s) => s.lessonBookmarks);
  const course = getCourse(params.course);
  const mod = getModule(params.course, params.module);
  const tab: Tab = search.tab ?? "lessons";
  const topRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  const total = mod?.lessons.length ?? 0;
  const n = Math.min(Math.max(1, search.lesson ?? 1), Math.max(1, total));
  const lesson = mod?.lessons[n - 1];

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [n, tab]);

  // Remember where the pilot is, so "Continue" resumes here.
  useEffect(() => {
    if (!course || !mod || !lesson || tab !== "lessons") return;
    actions.setLastLesson(course.id, { moduleId: mod.id, n, lessonId: lesson.id });
  }, [course, mod, lesson, n, tab]);

  const go = (k: number, t: Tab = "lessons") => navigate({ search: { lesson: k, tab: t } });

  // ← / → move between lessons (ignored while typing).
  useEffect(() => {
    if (tab !== "lessons") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      // Leave arrow keys to sliders, tabs, radio groups and menus inside diagrams and exercises.
      if (
        el?.closest?.(
          '[role="slider"],[role="tablist"],[role="radiogroup"],[role="menu"],[role="listbox"]',
        )
      )
        return;
      if (e.key === "ArrowLeft" && n > 1) navigate({ search: { lesson: n - 1, tab: "lessons" } });
      if (e.key === "ArrowRight" && n < total)
        navigate({ search: { lesson: n + 1, tab: "lessons" } });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, n, total, navigate]);

  if (!course || !mod) {
    return (
      <Page>
        <EmptyState
          icon={BookOpen}
          title="Module not found"
          action={{ to: "/courses", label: "My courses" }}
        />
      </Page>
    );
  }

  const coursePath = isCourseId(course.id) ? COURSE_META[course.id].route : "/courses";
  const accent = courseAccent(course.id);
  const link = (k: number) => `/academy/${course.id}/${mod.id}?lesson=${k}`;
  const comp = moduleCompletion(mod, lessonsDone);
  const best = bestQuiz(quizzes, course.id, mod.id);
  const modIdx = course.modules.findIndex((m) => m.id === mod.id);
  const nextMod = modIdx >= 0 ? course.modules[modIdx + 1] : undefined;
  const cp = courseProgress(course, { lessons: lessonsDone, quizzes });

  const setTab = (t: string) => {
    if (t === "lessons" || t === "flashcards" || t === "quiz")
      navigate({ search: { lesson: n, tab: t } });
  };

  const isDone = lesson ? !!lessonsDone[lesson.id] : false;
  const bookmarked = lesson ? !!bookmarks[lesson.id] : false;
  const completeAndContinue = () => {
    if (!lesson) return;
    actions.completeLesson(lesson.id, lesson.title, link(n), lesson.minutes);
    if (n < total) go(n + 1);
    else go(n, "quiz");
  };

  const outline = (
    <CourseOutline
      course={course}
      current={mod}
      n={tab === "lessons" ? n : 0}
      examActive={tab === "quiz"}
      lessons={hydrated ? lessonsDone : {}}
      quizzes={hydrated ? quizzes : []}
      onPick={(k) => go(k)}
    />
  );

  return (
    <Page>
      <div ref={topRef} className="scroll-mt-20" />
      {tab === "lessons" ? <ReadingProgress target={articleRef} color={accent} /> : null}
      <PageHeader
        eyebrow={`${course.title} · Module ${mod.number} of ${course.modules.length}`}
        title={mod.title}
        actions={
          <Link
            to={coursePath}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
          >
            <ArrowLeft className="size-4" />
            Course home
          </Link>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <div className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <TabsList>
            <TabsTrigger value="lessons" className="gap-1.5">
              <BookOpen className="size-3.5" />
              Lessons
              <span className="font-mono text-[10px] text-muted-foreground">
                {hydrated ? comp.done : 0}/{comp.total}
              </span>
            </TabsTrigger>
            <TabsTrigger value="flashcards" className="gap-1.5">
              <Layers className="size-3.5" />
              Flashcards
            </TabsTrigger>
            <TabsTrigger value="quiz" className="gap-1.5">
              <GraduationCap className="size-3.5" />
              Module exam
              {hydrated && best ? (
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    best.pct >= MODULE_PASS_PCT ? "text-ok" : "text-caution",
                  )}
                >
                  {best.pct}%
                </span>
              ) : null}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="lessons">
          <div className="grid gap-8 lg:grid-cols-[272px_minmax(0,1fr)] xl:gap-12">
            {/* Course outline: a quiet sidebar on desktop, collapsed on mobile. */}
            <aside className="min-w-0 lg:sticky lg:top-[72px] lg:max-h-[calc(100dvh-90px)] lg:self-start lg:overflow-y-auto lg:pr-1">
              <details className="group rounded-md border lg:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-sm select-none [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 items-center gap-2">
                    <ListTree className="size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 truncate">
                      <span className="text-muted-foreground">
                        Lesson {n} of {total} ·
                      </span>{" "}
                      <span className="font-medium">{lesson?.title}</span>
                    </span>
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-t p-1.5">{outline}</div>
              </details>
              <nav className="hidden lg:block" aria-label="Course outline">
                <div className="mb-3 px-2">
                  <div className="mb-1.5 flex items-baseline justify-between text-xs">
                    <span className="label-caps">Course progress</span>
                    <span className="font-mono tabular">{hydrated ? Math.round(cp.pct) : 0}%</span>
                  </div>
                  <Meter tone="progress" value={hydrated ? cp.pct : 0} />
                </div>
                {outline}
              </nav>
            </aside>

            {/* Lesson content — a calm reading column (~70ch). */}
            {lesson ? (
              <article
                ref={articleRef}
                className="min-w-0 w-full max-w-[70ch] animate-fade-up xl:mx-auto"
                key={lesson.id}
              >
                <div className="mb-2 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                  <span className="hidden lg:inline">
                    Lesson {n} of {total}
                  </span>
                  <span aria-hidden className="hidden lg:inline">
                    ·
                  </span>
                  <span>{lesson.minutes} min read</span>
                  {hydrated && isDone ? (
                    <>
                      <span aria-hidden>·</span>
                      <span className="inline-flex items-center gap-1 text-ok">
                        <CheckCircle2 className="size-3.5" /> Completed
                      </span>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => actions.toggleLessonBookmark(lesson.id)}
                    aria-pressed={hydrated && bookmarked}
                    className={cn(
                      "ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors hover:bg-accent hover:text-foreground",
                      hydrated && bookmarked && "text-primary",
                    )}
                    title={bookmarked ? "Remove bookmark" : "Bookmark this lesson"}
                  >
                    <Bookmark
                      className={cn("size-3.5", hydrated && bookmarked && "fill-current")}
                    />
                    {hydrated && bookmarked ? "Bookmarked" : "Bookmark"}
                  </button>
                </div>
                <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-[28px]">
                  {lesson.title}
                </h2>
                {lesson.objectives.length ? (
                  <div className="mb-8 border-l-2 pl-4" style={{ borderColor: accent }}>
                    <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                      In this lesson
                    </p>
                    <ul className="space-y-1 text-sm text-foreground/85">
                      {lesson.objectives.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <LessonRenderer blocks={lesson.blocks} />

                <div className="mt-10 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <Button variant="ghost" disabled={n <= 1} onClick={() => go(n - 1)}>
                    <ArrowLeft className="size-4" />
                    Previous
                  </Button>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    {hydrated && isDone ? (
                      <Button
                        variant="ghost"
                        onClick={() => actions.uncompleteLesson(lesson.id)}
                        title="Mark this lesson as not completed"
                      >
                        <RotateCcw className="size-4" /> Mark incomplete
                      </Button>
                    ) : n < total ? (
                      <Button variant="ghost" onClick={() => go(n + 1)}>
                        Skip
                      </Button>
                    ) : null}
                    <Button onClick={completeAndContinue}>
                      {hydrated && isDone
                        ? n < total
                          ? "Next lesson"
                          : "Take the module exam"
                        : n < total
                          ? "Complete & continue"
                          : "Complete & take module exam"}
                      <ArrowRight className="size-4" />
                    </Button>
                  </div>
                </div>
                {n < total ? (
                  <p className="mt-3 text-right text-xs text-muted-foreground">
                    Up next: {mod.lessons[n]?.title}
                    <span className="hidden sm:inline">
                      {" "}
                      · tip: use ← → to move between lessons
                    </span>
                  </p>
                ) : null}

                <LessonNotes key={lesson.id} lessonId={lesson.id} />

                {mod.practice.length ? (
                  <section className="mt-10">
                    <h3 className="mb-1 text-sm font-semibold">Practise this module</h3>
                    <ul className="grid gap-x-6 sm:grid-cols-2">
                      {mod.practice.map((p) => (
                        <li key={p.to + p.label}>
                          <PracticeCard to={p.to} label={p.label} compact />
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </article>
            ) : (
              <EmptyState title="No lessons in this module" />
            )}
          </div>
        </TabsContent>

        <TabsContent value="flashcards">
          <Flashcards cards={mod.flashcards} />
        </TabsContent>

        <TabsContent value="quiz">
          <div className="max-w-3xl">
            {hydrated && comp.done < comp.total ? (
              <Notice tone="caution" className="mb-4">
                {comp.done} of {comp.total} lessons done — finish them first for the best result.
              </Notice>
            ) : null}
            <ModuleQuiz
              key={mod.id}
              courseId={course.id}
              mod={mod}
              link={`/academy/${course.id}/${mod.id}?tab=quiz`}
            />
            <div className="mt-10 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-start sm:justify-between">
              {mod.practice.length ? (
                <ul className="min-w-0">
                  {mod.practice.map((p) => (
                    <li key={p.to + p.label}>
                      <PracticeCard to={p.to} label={p.label} compact />
                    </li>
                  ))}
                </ul>
              ) : (
                <span />
              )}
              {nextMod ? (
                <Link
                  to="/academy/$course/$module"
                  params={{ course: course.id, module: nextMod.id }}
                  search={{ lesson: 1 }}
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  Next module: {nextMod.title}
                  <ArrowRight className="size-4 shrink-0" />
                </Link>
              ) : (
                <Link
                  to="/certificate/$course"
                  params={{ course: course.id }}
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  Last module — check your test sign-off
                  <ArrowRight className="size-4 shrink-0" />
                </Link>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Page>
  );
}

/** Whole-course outline: every module, the current one open with its lessons and exam. */
function CourseOutline({
  course,
  current,
  n,
  examActive,
  lessons,
  quizzes,
  onPick,
}: {
  course: Course;
  current: Module;
  /** Active lesson number in the current module (0 when on another tab). */
  n: number;
  examActive: boolean;
  lessons: Record<string, string>;
  quizzes: Parameters<typeof bestQuiz>[0];
  onPick: (lesson: number) => void;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({ [current.id]: true });
  useEffect(() => setOpen((o) => ({ ...o, [current.id]: true })), [current.id]);
  return (
    <ol className="space-y-0.5">
      {course.modules.map((m) => {
        const c = moduleCompletion(m, lessons);
        const isCurrent = m.id === current.id;
        const best = bestQuiz(quizzes, course.id, m.id);
        const passed = !!best && best.pct >= MODULE_PASS_PCT;
        const isOpen = !!open[m.id];
        return (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => setOpen((o) => ({ ...o, [m.id]: !o[m.id] }))}
              aria-expanded={isOpen}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-accent/40",
                isCurrent ? "font-semibold text-foreground" : "text-foreground/80",
              )}
            >
              <span
                className={cn(
                  "w-5 shrink-0 text-center font-mono text-[10px]",
                  c.done === c.total && passed ? "text-ok" : "text-muted-foreground",
                )}
              >
                {c.done === c.total && passed ? (
                  <CheckCircle2 className="mx-auto size-3.5" />
                ) : (
                  String(m.number).padStart(2, "0")
                )}
              </span>
              <span className="min-w-0 flex-1 truncate">{m.title}</span>
              <span className="shrink-0 font-mono text-[10px] font-normal text-muted-foreground tabular">
                {c.done}/{c.total}
              </span>
              <ChevronDown
                className={cn(
                  "size-3.5 shrink-0 text-muted-foreground transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            {isOpen ? (
              <ol className="mb-1.5 ml-[18px] space-y-0.5 border-l pl-2">
                {m.lessons.map((l, i) => {
                  const done = !!lessons[l.id];
                  const active = isCurrent && i + 1 === n;
                  const cls = cn(
                    "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors",
                    active ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-accent/40",
                  );
                  const icon = done ? (
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-ok" />
                  ) : active ? (
                    <PlayCircle className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  ) : (
                    <Circle className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/50" />
                  );
                  const label = (
                    <>
                      {icon}
                      <span
                        className={cn("min-w-0 flex-1 leading-snug", active && "font-semibold")}
                      >
                        {l.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-muted-foreground tabular">
                        {l.minutes}m
                      </span>
                    </>
                  );
                  return (
                    <li key={l.id}>
                      {isCurrent ? (
                        <button
                          type="button"
                          onClick={() => onPick(i + 1)}
                          aria-current={active ? "step" : undefined}
                          className={cls}
                        >
                          {label}
                        </button>
                      ) : (
                        <Link
                          to="/academy/$course/$module"
                          params={{ course: course.id, module: m.id }}
                          search={{ lesson: i + 1 }}
                          className={cls}
                        >
                          {label}
                        </Link>
                      )}
                    </li>
                  );
                })}
                <li>
                  <Link
                    to="/academy/$course/$module"
                    params={{ course: course.id, module: m.id }}
                    search={{ tab: "quiz" }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors",
                      isCurrent && examActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/80 hover:bg-accent/40",
                    )}
                  >
                    <GraduationCap
                      className={cn(
                        "size-3.5 shrink-0",
                        passed ? "text-ok" : "text-muted-foreground",
                      )}
                    />
                    <span className="min-w-0 flex-1">Module exam</span>
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[10px] tabular",
                        passed ? "text-ok" : best ? "text-caution" : "text-muted-foreground",
                      )}
                    >
                      {best ? `${best.pct}%` : "—"}
                    </span>
                  </Link>
                </li>
              </ol>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/** Thin bar under the top bar showing how far through the lesson the reader is. */
function ReadingProgress({
  target,
  color,
}: {
  target: RefObject<HTMLElement | null>;
  color: string;
}) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = target.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight * 0.6;
      const p = span > 0 ? (-r.top + 80) / span : 1;
      setPct(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [target]);
  return (
    <div
      aria-hidden
      className="pointer-events-none sticky top-14 z-20 -mx-4 -mt-6 mb-6 h-[3px] sm:-mx-6 lg:-mt-9 lg:mb-9"
    >
      <div
        className="h-full origin-left rounded-r-full transition-transform duration-150"
        style={{
          transform: `scaleX(${pct})`,
          background: color,
          boxShadow: `0 0 10px ${color}`,
        }}
      />
    </div>
  );
}

/** Private notes for a lesson, saved automatically on this device. */
function LessonNotes({ lessonId }: { lessonId: string }) {
  const hydrated = useHydrated();
  const saved = useStore((s) => s.lessonNotes[lessonId]);
  const [text, setText] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const value = text ?? saved?.text ?? "";
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (hydrated && getState().lessonNotes[lessonId]) setOpen(true);
  }, [hydrated, lessonId]);
  useEffect(() => {
    if (text === null) return;
    setState("saving");
    const t = window.setTimeout(() => {
      actions.saveLessonNote(lessonId, text);
      setState("saved");
    }, 600);
    return () => window.clearTimeout(t);
  }, [text, lessonId]);
  return (
    <section className="mt-10 border-t pt-5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 text-left text-sm font-semibold"
      >
        <NotebookPen className="size-4 text-primary" />
        My notes
        {hydrated && saved && !open ? (
          <span className="truncate text-xs font-normal text-muted-foreground">
            — {saved.text.slice(0, 60)}
            {saved.text.length > 60 ? "…" : ""}
          </span>
        ) : null}
        <ChevronDown
          className={cn(
            "ml-auto size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div className="mt-3">
          <Textarea
            value={value}
            onChange={(e) => setText(e.target.value)}
            placeholder="Key facts, memory aids, questions for your instructor…"
            rows={5}
            maxLength={5000}
            aria-label="My notes for this lesson"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            {state === "saving"
              ? "Saving…"
              : state === "saved"
                ? "Saved on this device"
                : "Private — saved on this device. All your notes are under My notes on the course page."}
          </p>
        </div>
      ) : null}
    </section>
  );
}
