import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileQuestion } from "lucide-react";
import { EmptyState, Page } from "@/components/app/page";
import { ExamRunner } from "@/components/exams/ExamRunner";
import { EXAM_SUBJECTS, WRITTEN_EXAMS, examPool, getExam } from "@/lib/exams/catalog";
import { smartReview } from "@/lib/learning";
import { recentMissedIds } from "@/lib/exams/analytics";
import { getState, useHydrated } from "@/lib/store";

export interface ExamSearch {
  mode: "timed" | "study";
  count?: number;
  subjects?: string;
  /** missed: recently missed · smart: spaced review (due first) · saved: the pilot's saved questions */
  review?: "missed" | "smart" | "saved";
}

function validateSearch(search: Record<string, unknown>): ExamSearch {
  const out: ExamSearch = { mode: search["mode"] === "study" ? "study" : "timed" };
  const c = Number(search["count"]);
  if (Number.isFinite(c) && c >= 1) out.count = Math.min(200, Math.floor(c));
  if (typeof search["subjects"] === "string" && search["subjects"].trim())
    out.subjects = search["subjects"];
  const r = search["review"];
  if (r === "missed" || r === "smart" || r === "saved") out.review = r;
  return out;
}

export const Route = createFileRoute("/exam/$examId")({
  validateSearch,
  head: ({ params }) => {
    const def = getExam(params.examId);
    const name = def
      ? def.category === "written"
        ? `${def.code} Practice Exam`
        : def.title
      : "Practice Exam";
    return {
      meta: [
        { title: `${name} — SkyReady` },
        {
          name: "description",
          content:
            "Timed or study-mode practice exam with instant scoring, subject breakdown and full explanations. Unofficial study material — not FAA test questions.",
        },
      ],
    };
  },
  component: ExamPage,
});

function ExamPage() {
  const { examId } = Route.useParams();
  const search = Route.useSearch();
  // Review sessions started from the old "custom" links use the whole-bank review exam.
  const def = getExam(search.review && examId === "custom" ? "review" : examId);
  const hydrated = useHydrated();

  const subjects = useMemo(() => {
    if (!search.subjects) return undefined;
    const valid = new Set<string>(EXAM_SUBJECTS);
    const list = search.subjects
      .split(",")
      .map((s) => s.trim())
      .filter((s) => valid.has(s));
    return list.length ? list : undefined;
  }, [search.subjects]);

  // Snapshot the review set once, so recording this attempt doesn't change the running exam.
  const [missedSnap, setMissedSnap] = useState<string[] | null>(null);
  useEffect(() => {
    if (!search.review || !hydrated || missedSnap !== null || !def) return;
    const st = getState();
    if (search.review === "missed") setMissedSnap(recentMissedIds(st.exams));
    else if (search.review === "saved") setMissedSnap(Object.keys(st.savedQuestions));
    else {
      let pool = examPool(def, subjects).map((q) => q.id);
      if (def.id === "review") {
        // Whole-bank smart review: what the pilot has already studied, due first. Someone who has
        // studied nothing yet starts on the written exam that matches their goal.
        const seen = pool.filter((id) => st.questionStats[id]);
        if (seen.length >= 5) pool = seen;
        else {
          const goal = st.profile?.goal;
          const exam =
            WRITTEN_EXAMS.find((e) => goal && e.recommendedFor.includes(goal)) ?? getExam("par");
          if (exam) pool = examPool(exam).map((q) => q.id);
        }
      }
      setMissedSnap(smartReview(pool, st.questionStats, search.count ?? 20).ids);
    }
  }, [search.review, search.count, hydrated, missedSnap, def, subjects]);
  const missed = search.review ? (missedSnap ?? undefined) : undefined;

  if (!def) {
    return (
      <Page>
        <EmptyState
          icon={FileQuestion}
          title="Exam not found"
          description={`There is no practice exam with the id "${examId}".`}
          action={{ to: "/practice-tests", label: "Go to Practice Test Center" }}
        />
      </Page>
    );
  }

  const isWritten = def.category === "written";
  const backTo = isWritten ? "/written-exams" : "/practice-tests";
  const backLabel = isWritten ? "Back to Written Exams" : "Back to Practice Test Center";

  if (search.review && (!hydrated || missedSnap === null)) {
    return (
      <Page>
        <p className="py-16 text-center text-sm text-muted-foreground">
          {search.review === "smart"
            ? "Choosing the questions due for review…"
            : search.review === "saved"
              ? "Loading your saved questions…"
              : "Loading your missed questions…"}
        </p>
      </Page>
    );
  }

  if (search.review && missed && missed.length === 0) {
    return (
      <Page>
        <EmptyState
          icon={FileQuestion}
          title={search.review === "saved" ? "No saved questions yet" : "No questions to review"}
          description={
            search.review === "saved"
              ? "Tap Save on any question during a practice test or in your results, and it will be collected here."
              : "Questions you miss in practice tests and written exams are collected here for focused review. Take a test first."
          }
          action={{ to: "/practice-tests", label: "Go to Practice Test Center" }}
        />
      </Page>
    );
  }

  const title =
    search.review === "missed"
      ? "Missed-Question Review"
      : search.review === "saved"
        ? "Saved Questions"
        : search.review === "smart"
          ? def.id === "review"
            ? "Smart Review"
            : `Smart Review — ${def.category === "written" ? def.code : def.title}`
          : def.category === "custom"
            ? subjects && subjects.length <= 3
              ? `Custom Quiz — ${subjects.join(", ")}`
              : subjects
                ? `Custom Quiz — ${subjects.length} subjects`
                : "Custom Quiz — All subjects"
            : isWritten
              ? `${def.code} — ${def.title} (practice)`
              : `${def.title} Practice Test`;

  const runKey = [
    examId,
    search.mode,
    search.count ?? "",
    search.subjects ?? "",
    search.review ?? "",
  ].join("|");

  return (
    <Page className="max-w-6xl">
      <ExamRunner
        key={runKey}
        def={def}
        title={title}
        mode={search.mode}
        count={search.count}
        subjects={subjects}
        onlyIds={missed}
        backTo={backTo}
        backLabel={backLabel}
      />
    </Page>
  );
}
