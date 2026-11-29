import { describe, expect, it } from "vitest";
import { getCourse } from "@/lib/content";
import { getExam } from "@/lib/exams/catalog";
import {
  SIGNOFF_PASS_PCT,
  courseProgress,
  isDue,
  resumeTarget,
  signoffStatus,
  smartReview,
  studyStreak,
} from "./learning";
import { INITIAL_STATE, dayKey, type ExamAttempt, type TrainingState } from "./store";

const vfr = getCourse("vfr")!;
const allVfrLessons = vfr.modules.flatMap((m) => m.lessons);

function state(patch: Partial<TrainingState>): TrainingState {
  return { ...INITIAL_STATE, ...patch };
}

function exam(scorePct: number, patch: Partial<ExamAttempt> = {}): ExamAttempt {
  const def = getExam("par")!;
  return {
    id: Math.random().toString(36),
    date: "2026-11-01T10:00:00.000Z",
    examId: "par",
    title: "PAR",
    mode: "timed",
    correct: Math.round((scorePct / 100) * def.questionCount),
    incorrect: 0,
    unanswered: 0,
    total: def.questionCount,
    scorePct,
    passed: scorePct >= 70,
    timeUsedSec: 3600,
    bySubject: {},
    missedQuestionIds: [],
    ...patch,
  };
}

describe("resumeTarget", () => {
  it("starts at the first lesson of a new course", () => {
    const t = resumeTarget(vfr, state({}));
    expect(t?.lesson.id).toBe(allVfrLessons[0]!.id);
    expect(t?.resumed).toBe(false);
  });

  it("returns to the last opened lesson when it is unfinished", () => {
    const m = vfr.modules[3]!;
    const l = m.lessons[1]!;
    const t = resumeTarget(
      vfr,
      state({ lastLesson: { vfr: { moduleId: m.id, n: 2, lessonId: l.id, date: "x" } } }),
    );
    expect(t?.lesson.id).toBe(l.id);
    expect(t?.n).toBe(2);
    expect(t?.resumed).toBe(true);
  });

  it("moves on to the next unfinished lesson after a finished last lesson", () => {
    const a = allVfrLessons[4]!;
    const b = allVfrLessons[5]!;
    const t = resumeTarget(
      vfr,
      state({
        lessons: { [a.id]: "d" },
        lastLesson: { vfr: { moduleId: "?", n: 1, lessonId: a.id, date: "x" } },
      }),
    );
    expect(t?.lesson.id).toBe(b.id);
    expect(t?.resumed).toBe(false);
  });

  it("is null when every lesson is done", () => {
    const lessons = Object.fromEntries(allVfrLessons.map((l) => [l.id, "d"]));
    expect(resumeTarget(vfr, state({ lessons }))).toBeNull();
  });
});

describe("signoffStatus", () => {
  const lessons = Object.fromEntries(allVfrLessons.map((l) => [l.id, "2026-10-01T00:00:00.000Z"]));
  const quizzes = vfr.modules.map((m) => ({
    id: m.id,
    date: "2026-10-02T00:00:00.000Z",
    course: "vfr",
    moduleId: m.id,
    title: m.title,
    score: m.quiz.length,
    total: m.quiz.length,
    final: true,
  }));

  it("needs lessons, module exams and two full-length timed exams at 80%+", () => {
    const s = signoffStatus("vfr", state({}))!;
    expect(s.ready).toBe(false);
    expect(s.items.map((i) => i.done)).toEqual([false, false, false]);

    const one = signoffStatus("vfr", state({ lessons, quizzes, exams: [exam(90)] }))!;
    expect(one.items.map((i) => i.done)).toEqual([true, true, false]);
    expect(one.ready).toBe(false);

    const two = signoffStatus(
      "vfr",
      state({ lessons, quizzes, exams: [exam(90), exam(SIGNOFF_PASS_PCT)] }),
    )!;
    expect(two.ready).toBe(true);
    expect(two.completedOn).toBe("2026-11-01T10:00:00.000Z");
  });

  it("does not count study mode, short quizzes or scores under 80%", () => {
    const s = signoffStatus(
      "vfr",
      state({
        lessons,
        quizzes,
        exams: [
          exam(95, { mode: "study" }),
          exam(95, { total: 10 }),
          exam(79),
          exam(85, { examId: "ira" }),
        ],
      }),
    )!;
    expect(s.qualifying).toHaveLength(0);
    expect(s.ready).toBe(false);
  });

  it("reports course progress consistently", () => {
    const p = courseProgress(vfr, state({ lessons, quizzes }));
    expect(p.pct).toBe(100);
    expect(p.examsPassed).toBe(vfr.modules.length);
    expect(p.minutesLeft).toBe(0);
  });
});

describe("studyStreak", () => {
  const today = new Date(2026, 10, 28, 15, 0, 0);
  const d = (offset: number) => dayKey(new Date(2026, 10, 28 + offset));

  it("counts consecutive days ending today", () => {
    const s = studyStreak(
      state({ studyMinutes: { [d(0)]: 12, [d(-1)]: 30, [d(-2)]: 5, [d(-4)]: 40 } }),
      today,
    );
    expect(s.current).toBe(3);
    expect(s.studiedToday).toBe(true);
    expect(s.todayMinutes).toBe(12);
    expect(s.week).toHaveLength(7);
    expect(s.heat).toHaveLength(84);
  });

  it("keeps yesterday's streak alive until today is over", () => {
    const s = studyStreak(state({ studyMinutes: { [d(-1)]: 10, [d(-2)]: 10 } }), today);
    expect(s.current).toBe(2);
    expect(s.studiedToday).toBe(false);
  });

  it("remembers the best streak", () => {
    const s = studyStreak(
      state({
        studyMinutes: { [d(-10)]: 1, [d(-9)]: 1, [d(-8)]: 1, [d(-7)]: 1, [d(0)]: 1 },
      }),
      today,
    );
    expect(s.current).toBe(1);
    expect(s.best).toBe(4);
  });
});

describe("smart review", () => {
  const now = new Date("2026-11-28T12:00:00.000Z");
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();

  it("uses Leitner intervals", () => {
    expect(isDue({ seen: 1, correct: 0, box: 0, last: daysAgo(0), lastCorrect: false }, now)).toBe(
      true,
    );
    expect(isDue({ seen: 1, correct: 1, box: 1, last: daysAgo(0.5), lastCorrect: true }, now)).toBe(
      false,
    );
    expect(isDue({ seen: 3, correct: 3, box: 3, last: daysAgo(8), lastCorrect: true }, now)).toBe(
      true,
    );
  });

  it("puts due questions first (missed before known), then unseen", () => {
    const stats = {
      a: { seen: 2, correct: 2, box: 2, last: daysAgo(1), lastCorrect: true }, // not due (3 days)
      b: { seen: 1, correct: 0, box: 0, last: daysAgo(0), lastCorrect: false }, // due now
      c: { seen: 3, correct: 3, box: 1, last: daysAgo(2), lastCorrect: true }, // due
    };
    const plan = smartReview(["a", "b", "c", "d", "e"], stats, 4, now, () => 0);
    expect(plan.ids.slice(0, 2)).toEqual(["b", "c"]);
    expect(plan.ids).toHaveLength(4);
    expect(plan.ids).not.toContain("a");
    expect(plan.due).toBe(2);
    expect(plan.unseen).toBe(2);
  });
});
