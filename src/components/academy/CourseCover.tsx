/**
 * Course cover artwork (drawn, no image files) and a small progress ring, shared by the course
 * hub, course pages and the dashboard.
 */
import type { CSSProperties } from "react";
import type { CourseId } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const ACCENT: Record<CourseId, string> = {
  vfr: "var(--primary)",
  ifr: "var(--magenta)",
  uas: "var(--ok)",
};

export function courseAccent(id: CourseId): string {
  return ACCENT[id];
}

/** Round to keep SSR and client markup identical. */
const r2 = (n: number) => Math.round(n * 100) / 100;

function VfrArt() {
  // Rolling hills, a runway in perspective and an aircraft climbing out on a dotted path.
  return (
    <>
      <defs>
        <linearGradient id="cv-vfr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(0.33 0.09 250)" />
          <stop offset="0.7" stopColor="oklch(0.5 0.1 230)" />
          <stop offset="1" stopColor="oklch(0.72 0.09 70)" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#cv-vfr-sky)" />
      <circle cx="250" cy="112" r="30" fill="oklch(0.88 0.12 80)" opacity=".55" />
      <path d="M0 128 Q60 108 120 122 T240 118 T320 124 V180 H0Z" fill="oklch(0.36 0.06 160)" />
      <path d="M0 142 Q80 126 170 140 T320 136 V180 H0Z" fill="oklch(0.29 0.05 160)" />
      <path d="M148 180 L168 134 L176 134 L206 180Z" fill="oklch(0.24 0.01 260)" />
      <path
        d="M171 138 v6 M172 150 v8 M174 164 v10"
        stroke="white"
        strokeOpacity=".8"
        strokeWidth="1.4"
      />
      <path
        d="M176 132 C 200 110, 222 84, 262 56"
        fill="none"
        stroke="white"
        strokeOpacity=".7"
        strokeWidth="1.5"
        strokeDasharray="3 5"
      />
      <g transform="translate(266 52) rotate(-34)">
        <path d="M-14 0 L12 -1.6 Q16 0 12 1.6 L-14 0Z" fill="white" />
        <path d="M-2 0 L-6 -11 L-2 -11 L4 0 L-2 11 L-6 11Z" fill="white" opacity=".95" />
        <path d="M-12 0 L-15 -5 L-13 -5 L-10 0 L-13 5 L-15 5Z" fill="white" opacity=".9" />
      </g>
    </>
  );
}

function IfrArt() {
  // Clouds over an approach: a glideslope wedge, localizer centreline and a CDI.
  return (
    <>
      <defs>
        <linearGradient id="cv-ifr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(0.22 0.05 290)" />
          <stop offset="1" stopColor="oklch(0.34 0.06 280)" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#cv-ifr-sky)" />
      {[
        [40, 40, 46],
        [120, 28, 38],
        [230, 46, 52],
        [300, 30, 34],
      ].map(([x, y, w], i) => (
        <g key={i} fill="white" opacity={0.08 + i * 0.02}>
          <ellipse cx={x} cy={y} rx={w} ry={w! * 0.32} />
          <ellipse cx={x! + w! * 0.4} cy={y! - 6} rx={w! * 0.55} ry={w! * 0.3} />
        </g>
      ))}
      <path d="M20 150 L300 118 L300 128 Z" fill="var(--magenta)" opacity=".22" />
      <path d="M20 150 L300 123" stroke="var(--magenta)" strokeWidth="1.6" strokeDasharray="6 4" />
      <path d="M0 160 H320" stroke="white" strokeOpacity=".15" />
      <g transform="translate(246 86)">
        <circle
          r="34"
          fill="oklch(0.16 0.02 270)"
          stroke="white"
          strokeOpacity=".25"
          strokeWidth="1.5"
        />
        {Array.from({ length: 5 }, (_, i) => (
          <circle key={i} cx={-20 + i * 10} cy="0" r="1.6" fill="white" opacity=".6" />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <circle key={i} cx="0" cy={-20 + i * 10} r="1.6" fill="white" opacity=".6" />
        ))}
        <path d="M4 -24 V24" stroke="var(--ok)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M-24 -4 H24" stroke="var(--magenta)" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <g transform="translate(70 112) rotate(-6)" fill="white">
        <path d="M-12 0 L11 -1.4 Q14 0 11 1.4 Z" />
        <path d="M-1 0 L-5 -10 L-1.5 -10 L4 0 L-1.5 10 L-5 10Z" />
      </g>
    </>
  );
}

function UasArt() {
  // Top-down quadcopter over a map grid with range rings and a 400 ft ceiling marker.
  const rotors = [
    [-26, -26],
    [26, -26],
    [-26, 26],
    [26, 26],
  ] as const;
  return (
    <>
      <defs>
        <linearGradient id="cv-uas-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.25 0.05 170)" />
          <stop offset="1" stopColor="oklch(0.2 0.04 220)" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#cv-uas-bg)" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={`v${i}`} d={`M${i * 40} 0 V180`} stroke="white" strokeOpacity=".06" />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <path key={`h${i}`} d={`M0 ${i * 40} H320`} stroke="white" strokeOpacity=".06" />
      ))}
      <path
        d="M0 132 C 70 120, 110 150, 180 136 S 290 118, 320 126"
        stroke="oklch(0.6 0.08 220)"
        strokeOpacity=".5"
        strokeWidth="6"
        fill="none"
      />
      {[70, 52, 34].map((r, i) => (
        <circle
          key={r}
          cx="214"
          cy="88"
          r={r}
          fill="none"
          stroke="var(--ok)"
          strokeOpacity={0.18 + i * 0.12}
          strokeDasharray={i === 0 ? "4 6" : undefined}
        />
      ))}
      <g transform="translate(214 88)">
        <path
          d="M-26 -26 L26 26 M26 -26 L-26 26"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".9"
        />
        <rect x="-11" y="-11" width="22" height="22" rx="6" fill="white" />
        <circle r="3.5" fill="var(--ok)" />
        {rotors.map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            <circle r="13" fill="white" opacity=".14" />
            <circle r="13" fill="none" stroke="white" strokeOpacity=".5" />
            <path d={`M${r2(-11)} 0 H11`} stroke="white" strokeWidth="2" strokeLinecap="round" />
            <circle r="2.4" fill="white" />
          </g>
        ))}
      </g>
      <g transform="translate(48 104)" fill="white">
        <text fontFamily="var(--font-mono)" fontSize="11" opacity=".8">
          400 FT AGL
        </text>
        <path d="M0 8 H92" stroke="var(--ok)" strokeWidth="1.5" strokeDasharray="4 3" />
      </g>
    </>
  );
}

export function CourseCover({
  id,
  className,
  label,
}: {
  id: CourseId;
  className?: string;
  /** Optional small caption in the corner (e.g. the FAA test code). */
  label?: string;
}) {
  return (
    <div
      className={cn("tx-night-tint relative overflow-hidden rounded-xl", className)}
      style={{ "--cover": ACCENT[id] } as CSSProperties}
    >
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        className="block size-full"
        aria-hidden
      >
        {id === "vfr" ? <VfrArt /> : id === "ifr" ? <IfrArt /> : <UasArt />}
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,oklch(0_0_0/0.45))]" />
      {label ? (
        <span className="absolute top-2.5 left-2.5 rounded-md border border-white/15 bg-black/35 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white backdrop-blur-sm">
          {label}
        </span>
      ) : null}
    </div>
  );
}

/** Circular progress (0–100) with the number in the middle. */
export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  color = "var(--primary)",
  label,
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  /** Text under the number (screen readers always get the percentage). */
  label?: string;
  className?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  return (
    <div
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(v)}% ${label ?? "complete"}`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${r2((C * v) / 100)} ${r2(C)}`}
          className="transition-[stroke-dasharray] duration-700 ease-[var(--ease-out-expo)]"
          style={{ filter: v > 0 ? `drop-shadow(0 0 4px ${color})` : undefined }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-center leading-none">
        <span>
          <span className="font-mono text-[13px] font-semibold tabular">{Math.round(v)}%</span>
          {label ? (
            <span className="mt-0.5 block text-[9px] text-muted-foreground">{label}</span>
          ) : null}
        </span>
      </span>
    </div>
  );
}
