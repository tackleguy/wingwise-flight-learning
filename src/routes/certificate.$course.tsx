import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Award, Printer } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { EmptyState, Page, formatDate } from "@/components/app/page";
import { SignoffChecklist, useSignoff } from "@/components/academy/Signoff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCourse } from "@/lib/content";
import { useAccount } from "@/lib/account";
import { COURSE_META, bestModuleExamPct, courseProgress, isCourseId } from "@/lib/learning";
import { useHydrated, useStore } from "@/lib/store";

export const Route = createFileRoute("/certificate/$course")({
  loader: ({ params }) => {
    const course = isCourseId(params.course) ? getCourse(params.course) : undefined;
    if (!course) throw notFound();
    return { title: course.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Certificate of Completion — ${loaderData?.title ?? "Course"} — SkyReady` },
      {
        name: "description",
        content:
          "Your SkyReady course completion certificate and training record. Training completion only — not an FAA certificate, rating or endorsement.",
      },
    ],
  }),
  notFoundComponent: () => (
    <Page>
      <EmptyState
        icon={Award}
        title="Course not found"
        action={{ to: "/courses", label: "My courses" }}
      />
    </Page>
  ),
  component: CertificatePage,
});

/** Short, stable reference so a printed certificate can be matched to the pilot's record. */
function certRef(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).toUpperCase().padStart(7, "0").slice(0, 7);
}

function CertificatePage() {
  const { course: courseId } = Route.useParams();
  const course = isCourseId(courseId) ? getCourse(courseId) : undefined;
  const hydrated = useHydrated();
  const profile = useStore((s) => s.profile);
  const lessons = useStore((s) => s.lessons);
  const quizzes = useStore((s) => s.quizzes);
  const { data: account } = useAccount();
  const accountName = account?.profile?.display_name;
  const [nameOverride, setNameOverride] = useState<string | null>(null);
  const signoff = useSignoff(isCourseId(courseId) ? courseId : "vfr");

  const p = useMemo(
    () => (course ? courseProgress(course, { lessons, quizzes }) : null),
    [course, lessons, quizzes],
  );
  if (!course || !p || !signoff || !isCourseId(courseId)) return null;
  const meta = COURSE_META[courseId];
  const name = nameOverride ?? accountName ?? profile?.name ?? "";
  const earned = hydrated && signoff.ready;
  const date = signoff.completedOn ?? new Date().toISOString();
  const ref = certRef(`${profile?.id ?? "local"}|${courseId}|${signoff.completedOn ?? ""}`);
  const hours = Math.round((p.minutesTotal / 60) * 10) / 10;

  return (
    <Page className="max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          to={meta.route}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {course.title}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            Name on certificate
            <Input
              value={name}
              onChange={(e) => setNameOverride(e.target.value)}
              placeholder="Your name"
              className="h-8 w-48"
              maxLength={60}
            />
          </label>
          <Button onClick={() => window.print()} variant={earned ? "default" : "outline"}>
            <Printer /> {earned ? "Print or save as PDF" : "Print training record"}
          </Button>
        </div>
      </div>

      {!earned && hydrated ? (
        <div className="mb-8 print:hidden">
          <p className="mb-4 text-sm text-muted-foreground">
            This is a preview. The certificate unlocks when every requirement below is met.
          </p>
          <SignoffChecklist courseId={courseId} />
        </div>
      ) : null}

      {/* The certificate itself — fixed light "paper" colours so it prints well. */}
      <div className="print-area relative">
        <div
          className="relative mx-auto aspect-[1.414/1] w-full max-w-[960px] overflow-hidden rounded-lg bg-[#fbf8f1] text-[#1d2433] shadow-[0_30px_80px_-30px_rgba(0,0,0,.6)] print:max-w-none print:rounded-none print:shadow-none"
          style={{ containerType: "inline-size" }}
        >
          <div className="absolute inset-[2.2cqw] rounded-[0.6cqw] border-[0.25cqw] border-[#1d2433]/80" />
          <div className="absolute inset-[3cqw] rounded-[0.4cqw] border-[0.1cqw] border-[#b08a3e]" />
          <div className="relative flex h-full flex-col items-center px-[9cqw] pt-[6.5cqw] pb-[5cqw] text-center">
            <div className="flex items-center gap-[1cqw]">
              <LogoMark size={40} animated={false} className="size-[4.2cqw]" />
              <span className="font-display text-[2.6cqw] font-bold tracking-tight">
                Sky<span className="text-[#1a7fd1]">Ready</span>
              </span>
            </div>
            <p className="mt-[3cqw] font-display text-[1.35cqw] font-semibold tracking-[0.35em] text-[#b08a3e] uppercase">
              Certificate of Completion
            </p>
            <p className="mt-[2.4cqw] text-[1.5cqw] text-[#4a5468]">This certifies that</p>
            <p className="mt-[1cqw] min-h-[5cqw] border-b-[0.12cqw] border-[#1d2433]/30 px-[4cqw] font-display text-[4.2cqw] leading-tight font-semibold">
              {name || " "}
            </p>
            <p className="mt-[2cqw] max-w-[62cqw] text-[1.55cqw] leading-relaxed text-[#4a5468]">
              has completed all {p.total} lessons and {p.modulesTotal} module exams of the
            </p>
            <p className="mt-[0.6cqw] font-display text-[2.5cqw] font-bold">{course.title}</p>
            <p className="mt-[0.8cqw] text-[1.4cqw] text-[#4a5468]">
              {hours} hours of study · two timed {meta.examCode} practice exams passed at 80% or
              higher
            </p>

            <div className="mt-auto grid w-full grid-cols-3 items-end gap-[3cqw] text-[1.15cqw] text-[#4a5468]">
              <div className="text-left">
                <p className="font-mono text-[1.4cqw] text-[#1d2433]">
                  {earned ? formatDate(date) : "—"}
                </p>
                <p className="mt-[0.4cqw] border-t-[0.1cqw] border-[#1d2433]/40 pt-[0.4cqw]">
                  Date completed
                </p>
              </div>
              <div className="grid place-items-center">
                <div className="grid size-[9cqw] place-items-center rounded-full border-[0.35cqw] border-[#b08a3e] bg-[radial-gradient(circle,#f3e3b8,#d9b766)] text-[#5c4413] shadow-[inset_0_0_0_0.5cqw_rgba(255,255,255,.35)]">
                  <Award className="size-[4.5cqw]" />
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-[1.4cqw] text-[#1d2433]">SR-{ref}</p>
                <p className="mt-[0.4cqw] border-t-[0.1cqw] border-[#1d2433]/40 pt-[0.4cqw]">
                  Certificate reference
                </p>
              </div>
            </div>
            <p className="mt-[2cqw] max-w-[70cqw] text-[1cqw] leading-snug text-[#6b7385]">
              Training completion only. This is not an FAA airman certificate, rating or endorsement
              and does not authorize any flight operation.
              {meta.needsEndorsement
                ? " The knowledge-test endorsement required by 14 CFR 61.35 must be given by an authorized instructor."
                : ""}
            </p>
          </div>
          {!earned ? (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="-rotate-12 rounded-lg border-[0.4cqw] border-[#c2410c]/60 px-[3cqw] py-[1cqw] font-display text-[5cqw] font-bold tracking-widest text-[#c2410c]/60 uppercase">
                Not yet earned
              </span>
            </div>
          ) : null}
        </div>

        {/* Training record — what an instructor wants to see before endorsing a home-study course. */}
        <section className="mx-auto mt-8 max-w-[960px] rounded-lg bg-[#fbf8f1] p-6 text-[#1d2433] print:mt-0 print:break-before-page print:rounded-none">
          <h2 className="font-display text-lg font-bold">Training record — {course.title}</h2>
          <p className="mt-1 text-xs text-[#4a5468]">
            {name ? `${name} · ` : ""}Prepared {formatDate(new Date().toISOString())} · Reference
            SR-
            {ref}
          </p>
          <table className="mt-4 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1d2433]/20 text-[#4a5468]">
                <th className="py-1.5 font-medium">Module</th>
                <th className="py-1.5 text-right font-medium">Lessons</th>
                <th className="py-1.5 text-right font-medium">Module exam (best)</th>
              </tr>
            </thead>
            <tbody>
              {course.modules.map((m) => {
                const d = m.lessons.filter((l) => lessons[l.id]).length;
                const best = bestModuleExamPct({ quizzes }, course.id, m.id);
                return (
                  <tr key={m.id} className="border-b border-[#1d2433]/10">
                    <td className="py-1.5">
                      {m.number}. {m.title}
                    </td>
                    <td className="py-1.5 text-right font-mono">
                      {hydrated ? d : "—"}/{m.lessons.length}
                    </td>
                    <td className="py-1.5 text-right font-mono">
                      {hydrated && best !== null ? `${best}%` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <h3 className="mt-5 text-sm font-semibold">
            Timed {meta.examCode} practice exams (80%+)
          </h3>
          <p className="mt-1 text-xs text-[#4a5468]">
            {hydrated && signoff.qualifying.length
              ? signoff.qualifying
                  .map(
                    (e) =>
                      `${formatDate(e.date)}: ${Math.round(e.scorePct)}% (${e.correct}/${e.total})`,
                  )
                  .join(" · ")
              : "None yet."}
          </p>
          <p className="mt-4 text-[11px] leading-snug text-[#6b7385]">
            Practice questions are original, unofficial study material — not FAA test questions.
            Scores are self-reported from this browser.
          </p>
        </section>
      </div>
    </Page>
  );
}
