/**
 * Learning helpers shared by the course hub, the lesson player, the dashboard and the test centre:
 * course progress, "continue where you left off", the written-test sign-off checklist, test
 * readiness, study streaks and spaced (Leitner) review.
 *
 * Everything here is pure — it reads a TrainingState and returns plain data — so it can be unit
 * tested and used during server rendering.
 */
import { COURSES, getCourse } from "@/lib/content";
import type { Course, CourseId, Lesson, Module } from "@/lib/content/types";
import { examPool, getExam } from "@/lib/exams/catalog";
import { readinessFor, type ReadinessLevel } from "@/lib/exams/analytics";
import { activityDays } from "@/lib/metrics";
import { dayKey, type ExamAttempt, type QuestionStat, type TrainingState } from "@/lib/store";

/* ------------------------------------------------------------------------------------------ */
/* Course catalogue metadata                                                                   */
/* ------------------------------------------------------------------------------------------ */

export interface CourseMeta {
  id: CourseId;
  /** Short name used on cards, e.g. "Private Pilot". */
  short: string;
  /** Who the course is for, one line. */
  tagline: string;
  /** Overview page path. */
  route: "/vfr" | "/ifr" | "/uas";
  /** The written exam this course prepares for. */
  examId: string;
  examCode: string;
  /** FAA test name, for the sign-off copy. */
  examName: string;
  /** True when the FAA test needs an instructor endorsement first (not Part 107). */
  needsEndorsement: boolean;
  /** CSS colour token used for the course's accent. */
  accent: "primary" | "magenta" | "ok";
  level: string;
}

export const COURSE_META: Record<CourseId, CourseMeta> = {
  vfr: {
    id: "vfr",
    short: "Private Pilot",
    tagline: "From first flight to the private pilot written test.",
    route: "/vfr",
    examId: "par",
    examCode: "PAR",
    examName: "Private Pilot Airplane (PAR) knowledge test",
    needsEndorsement: true,
    accent: "primary",
    level: "Beginner",
  },
  ifr: {
    id: "ifr",
    short: "Instrument Rating",
    tagline: "Fly by reference to instruments and pass the IRA written.",
    route: "/ifr",
    examId: "ira",
    examCode: "IRA",
    examName: "Instrument Rating Airplane (IRA) knowledge test",
    needsEndorsement: true,
    accent: "magenta",
    level: "Intermediate",
  },
  uas: {
    id: "uas",
    short: "Part 107 Drone",
    tagline: "Become an FAA-certificated remote pilot and fly drones commercially.",
    route: "/uas",
    examId: "uag",
    examCode: "UAG",
    examName: "Remote Pilot Small UAS (UAG) knowledge test",
    needsEndorsement: false,
    accent: "ok",
    level: "Beginner",
  },
};

/** Courses in catalogue order (only those whose content is loaded). */
export function catalog(): { course: Course; meta: CourseMeta }[] {
  const order: CourseId[] = ["vfr", "uas", "ifr"];
  return order
    .map((id) => ({ course: getCourse(id), meta: COURSE_META[id] }))
    .filter((c): c is { course: Course; meta: CourseMeta } => !!c.course);
}

export function isCourseId(id: string): id is CourseId {
  return id === "vfr" || id === "ifr" || id === "uas";
}

/* ------------------------------------------------------------------------------------------ */
/* Progress                                                                                    */
/* ------------------------------------------------------------------------------------------ */

/** Module exams (and the sign-off) use these passing standards. */
export const MODULE_PASS_PCT = 70;
export const SIGNOFF_PASS_PCT = 80;
export const SIGNOFF_EXAMS_REQUIRED = 2;

export interface CourseProgress {
  done: number;
  total: number;
  /** 0–100, lessons only */
  pct: number;
  minutesTotal: number;
  minutesLeft: number;
  modulesComplete: number;
  modulesTotal: number;
  /** modules whose module exam has a best score ≥ MODULE_PASS_PCT */
  examsPassed: number;
}

export function bestModuleExamPct(
  state: Pick<TrainingState, "quizzes">,
  courseId: string,
  moduleId: string,
): number | null {
  let best: number | null = null;
  for (const q of state.quizzes) {
    if (!q.final || q.course !== courseId || q.moduleId !== moduleId || q.total <= 0) continue;
    const pct = Math.round((q.score / q.total) * 100);
    if (best === null || pct > best) best = pct;
  }
  return best;
}

export function courseProgress(
  course: Course,
  state: Pick<TrainingState, "lessons" | "quizzes">,
): CourseProgress {
  let done = 0;
  let total = 0;
  let minutesTotal = 0;
  let minutesLeft = 0;
  let modulesComplete = 0;
  let examsPassed = 0;
  for (const m of course.modules) {
    let mDone = 0;
    for (const l of m.lessons) {
      total++;
      minutesTotal += l.minutes;
      if (state.lessons[l.id]) {
        done++;
        mDone++;
      } else minutesLeft += l.minutes;
    }
    if (m.lessons.length && mDone === m.lessons.length) modulesComplete++;
    const best = bestModuleExamPct(state, course.id, m.id);
    if (best !== null && best >= MODULE_PASS_PCT) examsPassed++;
  }
  return {
    done,
    total,
    pct: total ? (done / total) * 100 : 0,
    minutesTotal,
    minutesLeft,
    modulesComplete,
    modulesTotal: course.modules.length,
    examsPassed,
  };
}

export interface LessonTarget {
  mod: Module;
  lesson: Lesson;
  /** 1-based lesson number within the module */
  n: number;
  /** true when this is where the pilot last was (rather than simply the first open lesson) */
  resumed: boolean;
}

function locate(course: Course, lessonId: string): { mi: number; li: number } | null {
  for (let mi = 0; mi < course.modules.length; mi++) {
    const li = course.modules[mi]!.lessons.findIndex((l) => l.id === lessonId);
    if (li >= 0) return { mi, li };
  }
  return null;
}

/**
 * Where "Continue" should take the pilot: the last lesson they opened if it is unfinished,
 * otherwise the next unfinished lesson after it, otherwise the first unfinished lesson.
 * Null when every lesson is complete.
 */
export function resumeTarget(
  course: Course,
  state: Pick<TrainingState, "lessons" | "lastLesson">,
): LessonTarget | null {
  const flat: { mod: Module; lesson: Lesson; n: number }[] = [];
  for (const mod of course.modules)
    mod.lessons.forEach((lesson, i) => flat.push({ mod, lesson, n: i + 1 }));
  const last = state.lastLesson?.[course.id];
  if (last) {
    const at = locate(course, last.lessonId);
    if (at) {
      const start = flat.findIndex((f) => f.lesson.id === last.lessonId);
      for (let i = start; i < flat.length; i++) {
        const f = flat[i]!;
        if (!state.lessons[f.lesson.id]) return { ...f, resumed: i === start };
      }
    }
  }
  const first = flat.find((f) => !state.lessons[f.lesson.id]);
  return first ? { ...first, resumed: false } : null;
}

/* ------------------------------------------------------------------------------------------ */
/* Written-test sign-off                                                                       */
/* ------------------------------------------------------------------------------------------ */

export interface SignoffItem {
  id: "lessons" | "modules" | "exams";
  label: string;
  detail: string;
  done: boolean;
  /** 0–1 */
  progress: number;
}

export interface SignoffStatus {
  items: SignoffItem[];
  ready: boolean;
  /** Full-length timed practice exams scored at or above SIGNOFF_PASS_PCT, newest first. */
  qualifying: ExamAttempt[];
  /** Date the last requirement was met (for the certificate), if ready. */
  completedOn: string | null;
}

/** A practice exam counts toward the sign-off when it is timed and full length. */
export function isFullLengthTimed(e: ExamAttempt, examId: string): boolean {
  if (e.examId !== examId || e.mode !== "timed") return false;
  const def = getExam(examId);
  return !!def && e.total >= def.questionCount;
}

export function signoffStatus(
  courseId: CourseId,
  state: Pick<TrainingState, "lessons" | "quizzes" | "exams">,
): SignoffStatus | null {
  const course = getCourse(courseId);
  if (!course) return null;
  const meta = COURSE_META[courseId];
  const p = courseProgress(course, state);
  const timed = state.exams.filter((e) => isFullLengthTimed(e, meta.examId));
  const qualifying = timed.filter((e) => e.scorePct >= SIGNOFF_PASS_PCT);
  const def = getExam(meta.examId);
  const items: SignoffItem[] = [
    {
      id: "lessons",
      label: `Complete all ${p.total} lessons`,
      detail: `${p.done} of ${p.total} done`,
      done: p.total > 0 && p.done >= p.total,
      progress: p.total ? p.done / p.total : 0,
    },
    {
      id: "modules",
      label: `Pass every module exam (${MODULE_PASS_PCT}%+)`,
      detail: `${p.examsPassed} of ${p.modulesTotal} passed`,
      done: p.modulesTotal > 0 && p.examsPassed >= p.modulesTotal,
      progress: p.modulesTotal ? p.examsPassed / p.modulesTotal : 0,
    },
    {
      id: "exams",
      label: `Score ${SIGNOFF_PASS_PCT}%+ on ${SIGNOFF_EXAMS_REQUIRED} timed ${meta.examCode} practice exams`,
      detail: def
        ? `${Math.min(qualifying.length, SIGNOFF_EXAMS_REQUIRED)} of ${SIGNOFF_EXAMS_REQUIRED} · full length (${def.questionCount} questions)${
            timed.length ? ` · best ${Math.round(Math.max(...timed.map((e) => e.scorePct)))}%` : ""
          }`
        : "Practice exam unavailable",
      done: qualifying.length >= SIGNOFF_EXAMS_REQUIRED,
      progress: Math.min(1, qualifying.length / SIGNOFF_EXAMS_REQUIRED),
    },
  ];
  const ready = items.every((i) => i.done);
  let completedOn: string | null = null;
  if (ready) {
    const lessonDates = course.modules.flatMap((m) =>
      m.lessons.map((l) => state.lessons[l.id] ?? ""),
    );
    const quizDates = course.modules.map((m) => {
      const passing = state.quizzes
        .filter(
          (q) =>
            q.final &&
            q.course === courseId &&
            q.moduleId === m.id &&
            q.total > 0 &&
            (q.score / q.total) * 100 >= MODULE_PASS_PCT,
        )
        .map((q) => q.date)
        .sort();
      return passing[0] ?? "";
    });
    const examDates = qualifying
      .map((e) => e.date)
      .sort()
      .slice(0, SIGNOFF_EXAMS_REQUIRED);
    completedOn = [...lessonDates, ...quizDates, ...examDates].sort().at(-1) ?? null;
  }
  return { items, ready, qualifying, completedOn };
}

/* ------------------------------------------------------------------------------------------ */
/* Test readiness                                                                              */
/* ------------------------------------------------------------------------------------------ */

export interface Readiness {
  /** 0–100 estimate (0 when there is no attempt yet) */
  score: number;
  label: string;
  level: ReadinessLevel;
  detail: string;
  /** Share of the exam's question pool the pilot has answered at least once (0–1). */
  coverage: number;
  poolSize: number;
  seen: number;
}

/**
 * Readiness for a written exam — the same estimate the Written Exams page shows (recent attempts,
 * newest weighted most) — plus how much of the question pool the pilot has practised.
 */
export function examReadiness(
  examId: string,
  state: Pick<TrainingState, "exams" | "questionStats">,
): Readiness {
  const def = getExam(examId);
  const pool = def ? examPool(def) : [];
  let seen = 0;
  for (const q of pool) if (state.questionStats?.[q.id]) seen++;
  const r = readinessFor(state.exams, examId);
  return {
    score: r.estimate === null ? 0 : Math.round(r.estimate),
    label: r.label,
    level: r.level,
    detail: r.detail,
    coverage: pool.length ? seen / pool.length : 0,
    poolSize: pool.length,
    seen,
  };
}

/* ------------------------------------------------------------------------------------------ */
/* Study streak & daily goal                                                                   */
/* ------------------------------------------------------------------------------------------ */

export interface StudyStreak {
  /** Consecutive study days ending today (or yesterday, if today has no study yet). */
  current: number;
  best: number;
  studiedToday: boolean;
  todayMinutes: number;
  goalMinutes: number;
  /** Last 7 days, oldest first. */
  week: { day: string; label: string; minutes: number; active: boolean }[];
  /** Last 12 weeks × 7 days (oldest first) for an activity heat map. */
  heat: { day: string; minutes: number; active: boolean }[];
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Days with any training (the same days the achievements' streaks use) → study minutes. */
export function activeDays(state: TrainingState): Map<string, number> {
  const out = new Map<string, number>();
  for (const k of activityDays(state).keys()) out.set(k, state.studyMinutes?.[k] ?? 0);
  return out;
}

export function studyStreak(state: TrainingState, today: Date = new Date()): StudyStreak {
  const days = activeDays(state);
  const todayK = dayKey(today);
  const studiedToday = days.has(todayK);
  let current = 0;
  let cursor = studiedToday ? today : addDays(today, -1);
  while (days.has(dayKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }
  // Best streak over every recorded day.
  const sorted = [...days.keys()].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of sorted) {
    if (prev) {
      const [y, m, d] = prev.split("-").map(Number) as [number, number, number];
      run = dayKey(addDays(new Date(y, m - 1, d), 1)) === k ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run);
    prev = k;
  }
  best = Math.max(best, current);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    const k = dayKey(d);
    return {
      day: k,
      label: d.toLocaleDateString(undefined, { weekday: "narrow" }),
      minutes: days.get(k) ?? 0,
      active: days.has(k),
    };
  });
  // Heat map: 12 full weeks ending with the current week (weeks start on Sunday).
  const start = addDays(today, -(7 * 11 + today.getDay()));
  const heat = Array.from({ length: 84 }, (_, i) => {
    const k = dayKey(addDays(start, i));
    return { day: k, minutes: days.get(k) ?? 0, active: days.has(k) };
  });
  return {
    current,
    best,
    studiedToday,
    todayMinutes: Math.round(state.studyMinutes?.[todayK] ?? 0),
    goalMinutes: state.settings?.training?.dailyGoalMin ?? 30,
    week,
    heat,
  };
}

/* ------------------------------------------------------------------------------------------ */
/* Spaced review (Leitner boxes)                                                               */
/* ------------------------------------------------------------------------------------------ */

/** Days before a question in each box comes due again. */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;

export function isDue(stat: QuestionStat, now: Date = new Date()): boolean {
  const days = BOX_INTERVAL_DAYS[Math.min(stat.box, BOX_INTERVAL_DAYS.length - 1)] ?? 0;
  return new Date(stat.last).getTime() + days * 86_400_000 <= now.getTime();
}

export interface ReviewPlan {
  /** Ids chosen for the session, due first. */
  ids: string[];
  due: number;
  unseen: number;
  mastered: number;
}

/**
 * Build a smart-review session from a question pool: questions that are due (missed ones
 * first), then questions never answered, then the least recently answered.
 */
export function smartReview(
  poolIds: readonly string[],
  stats: Record<string, QuestionStat>,
  count: number,
  now: Date = new Date(),
  rand: () => number = Math.random,
): ReviewPlan {
  const due: { id: string; box: number; last: string }[] = [];
  const unseen: string[] = [];
  const later: { id: string; last: string }[] = [];
  let mastered = 0;
  for (const id of poolIds) {
    const s = stats[id];
    if (!s) unseen.push(id);
    else if (isDue(s, now)) due.push({ id, box: s.box, last: s.last });
    else later.push({ id, last: s.last });
    if (s && s.box >= 4) mastered++;
  }
  due.sort((a, b) => a.box - b.box || a.last.localeCompare(b.last));
  const shuffled = unseen.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  later.sort((a, b) => a.last.localeCompare(b.last));
  const ids = [...due.map((d) => d.id), ...shuffled, ...later.map((l) => l.id)].slice(
    0,
    Math.max(0, count),
  );
  return { ids, due: due.length, unseen: unseen.length, mastered };
}

/** Counts for the review card on the test centre. */
export function reviewSummary(
  poolIds: readonly string[],
  stats: Record<string, QuestionStat>,
  now: Date = new Date(),
): { due: number; unseen: number; mastered: number; total: number } {
  let due = 0;
  let unseen = 0;
  let mastered = 0;
  for (const id of poolIds) {
    const s = stats[id];
    if (!s) unseen++;
    else {
      if (isDue(s, now)) due++;
      if (s.box >= 4) mastered++;
    }
  }
  return { due, unseen, mastered, total: poolIds.length };
}

/** All lessons of all courses, for search and bookmarks. */
export function lessonIndex(): {
  course: Course;
  mod: Module;
  lesson: Lesson;
  n: number;
}[] {
  const out: { course: Course; mod: Module; lesson: Lesson; n: number }[] = [];
  for (const course of COURSES)
    for (const mod of course.modules)
      mod.lessons.forEach((lesson, i) => out.push({ course, mod, lesson, n: i + 1 }));
  return out;
}
