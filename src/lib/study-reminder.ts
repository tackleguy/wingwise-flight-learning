/**
 * "Study reminders" (Settings → Notifications): once a day, in the evening, if the pilot has a
 * study streak going but hasn't studied yet today, show a gentle in-app nudge with a one-tap
 * "Continue" into their course. Nothing is sent anywhere; it only appears while the app is open.
 */
import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { getCourse } from "@/lib/content";
import { resumeTarget, studyStreak } from "@/lib/learning";
import { dayKey, getState } from "@/lib/store";

const KEY = "skyready-reminder-day";
/** Local hour from which the reminder may appear. */
const FROM_HOUR = 17;

export function useStudyReminder() {
  const router = useRouter();
  useEffect(() => {
    const t = window.setTimeout(() => {
      const s = getState();
      if (!s.settings.notifications.studyReminders) return;
      const now = new Date();
      if (now.getHours() < FROM_HOUR) return;
      const today = dayKey(now);
      try {
        if (window.localStorage.getItem(KEY) === today) return;
      } catch {
        return;
      }
      const streak = studyStreak(s, now);
      if (streak.studiedToday || streak.current < 1) return;
      const last = Object.entries(s.lastLesson).sort((a, b) =>
        b[1].date.localeCompare(a[1].date),
      )[0];
      const course = last ? getCourse(last[0]) : undefined;
      const target = course ? resumeTarget(course, s) : null;
      try {
        window.localStorage.setItem(KEY, today);
      } catch {
        /* ignore */
      }
      void import("sonner").then(({ toast }) =>
        toast(`Keep your ${streak.current}-day streak going`, {
          description: target
            ? `${target.lesson.minutes} minutes: ${target.lesson.title}`
            : "A few practice questions is all it takes today.",
          duration: 12000,
          action: {
            label: target ? "Continue" : "Review",
            onClick: () =>
              void router.navigate({
                href:
                  target && course
                    ? `/academy/${course.id}/${target.mod.id}?lesson=${target.n}`
                    : "/exam/review?mode=study&review=smart&count=10",
              }),
          },
        }),
      );
    }, 4000);
    return () => window.clearTimeout(t);
  }, [router]);
}
