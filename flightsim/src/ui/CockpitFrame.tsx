import { useEffect, useRef } from "react";
import type { Sim } from "@/core/sim";
import type { ViewsModule } from "@/views";

function styleFor(id: string): "fighter" | "airliner" | "ga" {
  if (id === "f16" || id === "f15" || id === "fa18" || id === "t6texan2" || id === "p51d") return "fighter";
  if (id === "A320" || id === "b738" || id === "B747" || id === "fokker100" || id === "B17") return "airliner";
  return "ga";
}

/**
 * Realistic cockpit windshield pillars / canopy bow and live animated control yoke/stick,
 * shown only in cockpit view when not crashed.
 */
export function CockpitFrame({ sim, views }: { sim: Sim; views: ViewsModule }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const yokeRef = useRef<SVGGElement>(null);
  const warnRef = useRef<SVGRectElement>(null);
  const hudTextRef = useRef<SVGTextElement>(null);
  const style = styleFor(sim.aircraft.id);

  useEffect(() => {
    let raf = 0;
    let roll = 0;
    let pitch = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const show = views.mode === "cockpit" && !sim.state.crash;
      if (rootRef.current) rootRef.current.style.opacity = show ? "1" : "0";
      if (!show || !yokeRef.current) return;
      roll += (sim.controls.aileron - roll) * 0.22;
      pitch += (sim.controls.elevator - pitch) * 0.22;
      const deg = roll * (style === "fighter" ? 22 : 52);
      const ty = pitch * 14;
      const sc = 1 + pitch * 0.06;
      yokeRef.current.setAttribute(
        "transform",
        `translate(160 ${110 + ty}) rotate(${deg.toFixed(1)}) scale(${sc.toFixed(3)}) translate(-160 -110)`,
      );
      if (warnRef.current) {
        const alert = sim.state.stalled || sim.state.sys.stallHorn;
        warnRef.current.setAttribute("fill", alert ? "#ef4444" : "#3a1616");
      }
      if (hudTextRef.current) {
        hudTextRef.current.textContent = `IAS ${Math.round(sim.state.ind.ias)}  ALT ${Math.round(sim.state.ind.alt)}  HDG ${String(Math.round(sim.state.ind.dgMag)).padStart(3, "0")}`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sim, views, style]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-150"
    >
      {/* Windshield pillars / canopy frame */}
      <svg className="h-full w-full" viewBox="0 0 1000 600" preserveAspectRatio="none">
        <defs>
          <linearGradient id="cockpit-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#12151b" />
            <stop offset="50%" stopColor="#262b35" />
            <stop offset="100%" stopColor="#0f1217" />
          </linearGradient>
          <linearGradient id="glass-sheen" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="35%" stopColor="rgba(255,255,255,0.0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.08)" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="1000" height="600" fill="url(#glass-sheen)" />
        {style === "fighter" ? (
          <>
            <path d="M 40 600 Q 120 40 500 32 Q 880 40 960 600" fill="none" stroke="url(#cockpit-metal)" strokeWidth="18" opacity="0.88" />
            <rect x="425" y="130" width="150" height="125" rx="6" fill="rgba(56,242,138,0.05)" stroke="rgba(110,231,183,0.35)" strokeWidth="2" />
            <circle cx="500" cy="192" r="8" fill="none" stroke="rgba(110,231,183,0.75)" strokeWidth="1.8" />
            <line x1="476" y1="192" x2="492" y2="192" stroke="rgba(110,231,183,0.75)" strokeWidth="1.8" />
            <line x1="508" y1="192" x2="524" y2="192" stroke="rgba(110,231,183,0.75)" strokeWidth="1.8" />
            <line x1="500" y1="184" x2="500" y2="174" stroke="rgba(110,231,183,0.75)" strokeWidth="1.8" />
            <line x1="452" y1="168" x2="478" y2="168" stroke="rgba(110,231,183,0.5)" strokeWidth="1.4" />
            <line x1="522" y1="168" x2="548" y2="168" stroke="rgba(110,231,183,0.5)" strokeWidth="1.4" />
            <line x1="452" y1="216" x2="478" y2="216" stroke="rgba(110,231,183,0.5)" strokeWidth="1.4" />
            <line x1="522" y1="216" x2="548" y2="216" stroke="rgba(110,231,183,0.5)" strokeWidth="1.4" />
            <text ref={hudTextRef} x="500" y="150" textAnchor="middle" fill="rgba(110,231,183,0.85)" fontSize="11" fontFamily="monospace">
              IAS 0  ALT 0  HDG 000
            </text>
          </>
        ) : style === "airliner" ? (
          <>
            <path d="M 0 0 L 1000 0 L 1000 32 L 0 32 Z" fill="url(#cockpit-metal)" opacity="0.92" />
            {/* Overhead panel switches & translucent sun visors */}
            <rect x="110" y="28" width="230" height="22" rx="3" fill="rgba(15,23,42,0.42)" stroke="rgba(148,163,184,0.2)" />
            <rect x="665" y="28" width="230" height="22" rx="3" fill="rgba(15,23,42,0.42)" stroke="rgba(148,163,184,0.2)" />
            <rect x="435" y="8" width="130" height="16" rx="2" fill="#181e28" stroke="#334155" />
            <circle cx="455" cy="16" r="2.5" fill="#38bdf8" />
            <circle cx="480" cy="16" r="2.5" fill="#38bdf8" />
            <circle cx="505" cy="16" r="2.5" fill="#fbbf24" />
            <circle cx="530" cy="16" r="2.5" fill="#38bdf8" />
            <polygon points="0,0 78,0 18,600 0,600" fill="url(#cockpit-metal)" opacity="0.92" />
            <polygon points="922,0 1000,0 1000,600 982,600" fill="url(#cockpit-metal)" opacity="0.92" />
            <polygon points="618,22 642,22 652,600 626,600" fill="url(#cockpit-metal)" opacity="0.82" />
            <rect ref={warnRef} x="278" y="544" width="26" height="14" rx="2" fill="#3a1616" stroke="#64748b" strokeWidth="1" />
          </>
        ) : (
          <>
            <path d="M 0 0 L 1000 0 L 1000 22 L 0 22 Z" fill="url(#cockpit-metal)" opacity="0.9" />
            <rect x="95" y="20" width="220" height="18" rx="3" fill="rgba(15,23,42,0.38)" />
            <rect x="680" y="20" width="220" height="18" rx="3" fill="rgba(15,23,42,0.38)" />
            <polygon points="0,0 56,0 14,600 0,600" fill="url(#cockpit-metal)" opacity="0.9" />
            <polygon points="944,0 1000,0 1000,600 986,600" fill="url(#cockpit-metal)" opacity="0.9" />
            <polygon points="565,18 575,18 579,600 569,600" fill="url(#cockpit-metal)" opacity="0.65" />
            <rect ref={warnRef} x="260" y="546" width="24" height="13" rx="2" fill="#3a1616" stroke="#64748b" strokeWidth="1" />
          </>
        )}
      </svg>

      <svg
        className="absolute left-1/2 w-56 -translate-x-1/2 opacity-90 drop-shadow-[0_6px_14px_rgba(0,0,0,0.75)]"
        style={{ bottom: "max(0px, calc(var(--skyready-panel-height, 0px) - 56px))" }}
        viewBox="0 0 320 140"
      >
        <g ref={yokeRef}>
          {style === "fighter" ? (
            <>
              <rect x="151" y="42" width="18" height="98" rx="7" fill="#181b21" stroke="#3c424f" strokeWidth="2" />
              <rect x="145" y="28" width="30" height="24" rx="6" fill="#232833" stroke="#525a6a" strokeWidth="2" />
              <circle cx="160" cy="39" r="4" fill="#ef4444" />
            </>
          ) : (
            <>
              <rect x="148" y="92" width="24" height="50" rx="6" fill="#2b303b" stroke="#525a6a" strokeWidth="2" />
              <path
                d="M 54 34 C 52 78, 70 106, 112 106 L 208 106 C 250 106, 268 78, 266 34"
                fill="none"
                stroke="#181b21"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M 54 34 C 52 78, 70 106, 112 106 L 208 106 C 250 106, 268 78, 266 34"
                fill="none"
                stroke="#3a4150"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect x="134" y="88" width="52" height="32" rx="7" fill="#20242d" stroke="#525a6a" strokeWidth="2" />
              <circle cx="160" cy="104" r="6" fill="#38bdf8" opacity="0.6" />
            </>
          )}
        </g>
      </svg>
    </div>
  );
}