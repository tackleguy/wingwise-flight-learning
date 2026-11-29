/**
 * Content integrity: every course, lesson, flashcard and question is well formed, ids are unique
 * and every answer key points at a real choice. Runs over all courses and the whole question bank,
 * so new content is checked automatically.
 */
import { describe, expect, it } from "vitest";
import { COURSES } from "@/lib/content";
import type { QuizQuestion } from "@/lib/content/types";
import { EXAMS, EXAM_SUBJECTS, QUESTION_BANK, examPool, getExam } from "@/lib/exams/catalog";

function checkQuestion(q: QuizQuestion, where: string) {
  expect(q.id, where).toBeTruthy();
  expect(q.prompt.trim().length, `${q.id} prompt`).toBeGreaterThan(5);
  expect(q.choices.length, `${q.id} choices`).toBeGreaterThanOrEqual(2);
  expect(q.choices.length, `${q.id} choices`).toBeLessThanOrEqual(5);
  expect(Number.isInteger(q.answer), `${q.id} answer`).toBe(true);
  expect(q.answer, `${q.id} answer`).toBeGreaterThanOrEqual(0);
  expect(q.answer, `${q.id} answer`).toBeLessThan(q.choices.length);
  expect(
    new Set(q.choices.map((c) => c.trim().toLowerCase())).size,
    `${q.id} duplicate choice`,
  ).toBe(q.choices.length);
  expect(q.explanation.trim().length, `${q.id} explanation`).toBeGreaterThan(10);
  expect(
    (EXAM_SUBJECTS as readonly string[]).includes(q.subject),
    `${q.id} subject ${q.subject}`,
  ).toBe(true);
}

describe("ground-school courses", () => {
  it("have unique ids everywhere", () => {
    const ids = new Set<string>();
    const add = (id: string) => {
      expect(ids.has(id), `duplicate id ${id}`).toBe(false);
      ids.add(id);
    };
    for (const c of COURSES)
      for (const m of c.modules) {
        add(`${c.id}/${m.id}`);
        for (const l of m.lessons) {
          add(l.id);
          for (const b of l.blocks) if (b.type === "check") add(b.question.id);
        }
        for (const f of m.flashcards) add(f.id);
        for (const q of m.quiz) add(q.id);
      }
  });

  for (const c of COURSES) {
    describe(c.title, () => {
      it("is complete and well formed", () => {
        expect(c.modules.length).toBeGreaterThan(0);
        c.modules.forEach((m, i) => {
          expect(m.number, `${c.id}/${m.id} number`).toBe(i + 1);
          expect(m.lessons.length, `${m.id} lessons`).toBeGreaterThan(0);
          expect(m.quiz.length, `${m.id} module exam`).toBeGreaterThanOrEqual(5);
          expect(m.flashcards.length, `${m.id} flashcards`).toBeGreaterThan(0);
          for (const l of m.lessons) {
            expect(l.id.startsWith(`${c.id}.${m.id}.`), `${l.id} prefix`).toBe(true);
            expect(l.minutes, `${l.id} minutes`).toBeGreaterThan(0);
            expect(l.blocks.length, `${l.id} blocks`).toBeGreaterThan(3);
            for (const b of l.blocks) {
              if (b.type === "check") checkQuestion(b.question, l.id);
              if (b.type === "table")
                for (const r of b.rows)
                  expect(r.length, `${l.id} table row width`).toBe(b.headers.length);
            }
          }
          for (const q of m.quiz) checkQuestion(q, m.id);
          for (const f of m.flashcards) {
            expect(f.front.trim(), f.id).toBeTruthy();
            expect(f.back.trim(), f.id).toBeTruthy();
          }
        });
      });
    });
  }
});

describe("question bank", () => {
  it("has unique, well-formed questions", () => {
    const ids = new Set<string>();
    for (const q of QUESTION_BANK) {
      expect(ids.has(q.id), `duplicate ${q.id}`).toBe(false);
      ids.add(q.id);
      expect(q.id, "id format").toMatch(/^[a-z]{3}-\d{3}$/);
      checkQuestion(q, "bank");
      expect(q.reference, `${q.id} reference`).toBeTruthy();
    }
  });

  it("has no repeated prompts", () => {
    const seen = new Map<string, string>();
    for (const q of QUESTION_BANK) {
      const key = `${q.context ?? ""}|${q.prompt}`.trim().toLowerCase();
      expect(seen.get(key), `${q.id} repeats ${seen.get(key)}`).toBeUndefined();
      seen.set(key, q.id);
    }
  });

  it("can fill every exam", () => {
    for (const e of EXAMS) {
      expect(examPool(e).length, e.id).toBeGreaterThanOrEqual(e.questionCount);
      expect(e.questionCount, e.id).toBeGreaterThan(0);
    }
  });

  it("keeps drone questions out of airplane topic tests and the custom quiz", () => {
    const custom = getExam("custom")!;
    expect(examPool(custom).some((q) => q.id.startsWith("uag-"))).toBe(false);
    for (const e of EXAMS.filter((x) => x.category === "topic" && !x.code.startsWith("107")))
      expect(
        examPool(e).some((q) => q.id.startsWith("uag-")),
        e.id,
      ).toBe(false);
    expect(examPool(getExam("review")!).length).toBe(QUESTION_BANK.length);
  });
});
