/**
 * App-style bottom tab bar for phones: the four places a student goes most, plus "More" for the
 * full menu. Hidden on tablets/desktops (the sidebar is always there) and on full-screen
 * experiences such as the simulator and a running exam.
 */
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpenCheck,
  LayoutDashboard,
  Library,
  Menu,
  PlaneTakeoff,
  type LucideIcon,
} from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface Tab {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Path prefixes that light this tab up. */
  match: RegExp;
}

const TABS: Tab[] = [
  { to: "/", label: "Home", icon: LayoutDashboard, match: /^\/$/ },
  {
    to: "/courses",
    label: "Courses",
    icon: Library,
    match: /^\/(courses|vfr|ifr|uas|academy|certificate|training)(\/|$)/,
  },
  {
    to: "/practice-tests",
    label: "Test prep",
    icon: BookOpenCheck,
    match: /^\/(practice-tests|written-exams|oral-exam|checkrides)(\/|$)/,
  },
  {
    to: "/simulator",
    label: "Fly",
    icon: PlaneTakeoff,
    match: /^\/(simulator|flightgear|avionics|atc|ai-atc)(\/|$)/,
  },
];

/** Routes that use the whole screen (no tab bar). */
const FULL_SCREEN = /^\/(simulator|flightgear|exam|cockpits)(\/|$)/;

export function useShowTabBar(): boolean {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return !FULL_SCREEN.test(pathname);
}

export function MobileTabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setOpenMobile, openMobile } = useSidebar();
  if (FULL_SCREEN.test(pathname)) return null;
  const anyActive = TABS.some((t) => t.match.test(pathname));
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-18px_oklch(0_0_0/0.9)] backdrop-blur-xl md:hidden print:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {TABS.map((t) => {
          const active = t.match.test(pathname);
          return (
            <li key={t.to}>
              <Link
                to={t.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active ? (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
                ) : null}
                <t.icon className="size-5" />
                {t.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={() => setOpenMobile(!openMobile)}
            aria-expanded={openMobile}
            className={cn(
              "flex h-full w-full flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors",
              !anyActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Menu className="size-5" />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}
