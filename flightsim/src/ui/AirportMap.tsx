/**
 * Interactive airport diagram for any real-world airport in WorldData.
 * Displays runways at true orientation, parallel taxiway, connectors, terminal & Gate G1,
 * wind indicator, clickable runway/gate selectors (in setup), and live aircraft icon (in flight).
 */
import type { Airport } from "@/data/world-data";

export function windComponents(windDirTrue: number, windKt: number, runwayHeadingTrue: number) {
  const diff = ((windDirTrue - runwayHeadingTrue) * Math.PI) / 180;
  const headwind = Math.round(windKt * Math.cos(diff));
  const crosswind = Math.round(windKt * Math.sin(diff));
  return { headwind, crosswind };
}

interface AirportMapProps {
  airport: Airport;
  selectedRunwayEndId?: string | null;
  gateSelected?: boolean;
  onSelectRunway?: (endId: string) => void;
  onSelectGate?: () => void;
  windDirTrue?: number;
  windKt?: number;
  aircraft?: { lat: number; lon: number; headingTrue: number } | null;
  compact?: boolean;
}

export function AirportMap({
  airport,
  selectedRunwayEndId,
  gateSelected,
  onSelectRunway,
  onSelectGate,
  windDirTrue = 0,
  windKt = 0,
  aircraft,
  compact = false,
}: AirportMapProps) {
  const cosLat = Math.cos((airport.lat * Math.PI) / 180);
  const toFt = (lat: number, lon: number) => ({
    e: (lon - airport.lon) * cosLat * 364567,
    n: (lat - airport.lat) * 364567,
  });

  const rwList = airport.runways.slice(0, 8).map((rw) => {
    const a = toFt(rw.ends[0].lat, rw.ends[0].lon);
    const b = toFt(rw.ends[1].lat, rw.ends[1].lon);
    return { rw, a, b };
  });

  let maxExtent = 2200;
  for (const r of rwList) {
    maxExtent = Math.max(maxExtent, Math.abs(r.a.e), Math.abs(r.a.n), Math.abs(r.b.e), Math.abs(r.b.n));
  }
  const acFt = aircraft ? toFt(aircraft.lat, aircraft.lon) : null;
  if (acFt) {
    maxExtent = Math.max(maxExtent, Math.min(9000, Math.hypot(acFt.e, acFt.n) * 1.1));
  }
  const span = maxExtent * 2.55;
  const size = 240;
  const scale = size / span;
  const cx = size / 2;
  const cy = size / 2;
  const sx = (e: number) => cx + e * scale;
  const sy = (n: number) => cy - n * scale;

  // Main runway drives procedural parallel taxiway, apron & Gate G1 position
  const main = rwList.reduce<(typeof rwList)[number] | null>(
    (best, r) => (!best || r.rw.lengthFt > best.rw.lengthFt ? r : best),
    null,
  );
  let taxiLine: { x1: number; y1: number; x2: number; y2: number; gateX: number; gateY: number; termX: number; termY: number; hdgDeg: number } | null = null;
  const connectors: { x1: number; y1: number; x2: number; y2: number }[] = [];
  if (main) {
    const dx = main.b.e - main.a.e;
    const dy = main.b.n - main.a.n;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const rx = uy;
    const ry = -ux;
    const twyOff = main.rw.widthFt / 2 + 225;
    const p1e = main.a.e + ux * len * 0.06 + rx * twyOff;
    const p1n = main.a.n + uy * len * 0.06 + ry * twyOff;
    const p2e = main.a.e + ux * len * 0.94 + rx * twyOff;
    const p2n = main.a.n + uy * len * 0.94 + ry * twyOff;
    const midE = main.a.e + ux * len * 0.48;
    const midN = main.a.n + uy * len * 0.48;
    const gateOff = main.rw.widthFt / 2 + 375;
    const termOff = main.rw.widthFt / 2 + 475;
    taxiLine = {
      x1: sx(p1e),
      y1: sy(p1n),
      x2: sx(p2e),
      y2: sy(p2n),
      gateX: sx(midE + rx * gateOff),
      gateY: sy(midN + ry * gateOff),
      termX: sx(midE + rx * termOff),
      termY: sy(midN + ry * termOff),
      hdgDeg: main.rw.ends[0].headingTrue,
    };
    for (const frac of [0.1, 0.36, 0.64, 0.9]) {
      const re = main.a.e + ux * len * frac;
      const rn = main.a.n + uy * len * frac;
      connectors.push({ x1: sx(re), y1: sy(rn), x2: sx(re + rx * twyOff), y2: sy(rn + ry * twyOff) });
    }
  }

  return (
    <div className={`relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950/90 ${compact ? "p-2" : "p-2.5"}`}>
      <div className="mb-1 flex items-center justify-between text-[11px] text-slate-300">
        <span className="font-semibold text-slate-100">{airport.ident} Airport Diagram</span>
        <span className="font-mono text-sky-300">
          {windKt > 0 ? `WIND ${String(Math.round(windDirTrue)).padStart(3, "0")}° / ${Math.round(windKt)}kt` : "WIND CALM"}
        </span>
      </div>
      <svg viewBox={`0 0 ${size} ${size}`} className={`w-full rounded-lg bg-slate-900/90 ${compact ? "h-44" : "h-48"}`}>
        {/* Subtle grid */}
        <g stroke="rgba(148,163,184,0.08)" strokeWidth="1">
          {[60, 120, 180].map((g) => (
            <g key={g}>
              <line x1={g} y1={0} x2={g} y2={size} />
              <line x1={0} y1={g} x2={size} y2={g} />
            </g>
          ))}
        </g>

        {/* Parallel taxiway & connectors */}
        {taxiLine && (
          <g>
            {connectors.map((c, i) => (
              <line key={i} x1={c.x1} y1={c.y1} x2={c.x2} y2={c.y2} stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            ))}
            <line x1={taxiLine.x1} y1={taxiLine.y1} x2={taxiLine.x2} y2={taxiLine.y2} stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <line x1={taxiLine.x1} y1={taxiLine.y1} x2={taxiLine.x2} y2={taxiLine.y2} stroke="#eab308" strokeWidth="1" strokeDasharray="4 3" />
            {/* Terminal block */}
            <rect
              x={taxiLine.termX - 10}
              y={taxiLine.termY - 5}
              width={20}
              height={10}
              rx={2}
              fill="#64748b"
              stroke="#94a3b8"
              strokeWidth="1"
              transform={`rotate(${taxiLine.hdgDeg} ${taxiLine.termX} ${taxiLine.termY})`}
            />
            {/* Clickable Gate G1 */}
            <g
              className={onSelectGate ? "cursor-pointer" : undefined}
              onClick={() => onSelectGate?.()}
            >
              <circle
                cx={taxiLine.gateX}
                cy={taxiLine.gateY}
                r={gateSelected ? 8 : 6}
                fill={gateSelected ? "#0ea5e9" : "#1e293b"}
                stroke={gateSelected ? "#e0f2fe" : "#38bdf8"}
                strokeWidth="1.5"
              />
              <text x={taxiLine.gateX} y={taxiLine.gateY + 3} textAnchor="middle" fill="#f8fafc" fontSize="6.5" fontWeight="700">
                G1
              </text>
            </g>
          </g>
        )}

        {/* Runways */}
        {rwList.map(({ rw, a, b }) => {
          const x1 = sx(a.e);
          const y1 = sy(a.n);
          const x2 = sx(b.e);
          const y2 = sy(b.n);
          const selected = selectedRunwayEndId === rw.ends[0].id || selectedRunwayEndId === rw.ends[1].id;
          return (
            <g key={rw.index}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={selected ? "#38bdf8" : "#94a3b8"} strokeWidth={selected ? 9 : 7} strokeLinecap="butt" opacity={selected ? 0.35 : 0.15} />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={rw.paved ? "#1e293b" : "#3f6212"} strokeWidth="6" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f8fafc" strokeWidth="1" strokeDasharray="4 4" opacity="0.85" />
              {([0, 1] as const).map((idx) => {
                const end = rw.ends[idx];
                const px = idx === 0 ? x1 : x2;
                const py = idx === 0 ? y1 : y2;
                const isSel = selectedRunwayEndId === end.id && !gateSelected;
                return (
                  <g
                    key={end.id}
                    className={onSelectRunway ? "cursor-pointer" : undefined}
                    onClick={() => onSelectRunway?.(end.id)}
                  >
                    <circle cx={px} cy={py} r={isSel ? 9 : 7} fill={isSel ? "#0284c7" : "#0f172a"} stroke={isSel ? "#7dd3fc" : "#64748b"} strokeWidth="1.4" />
                    <text x={px} y={py + 2.8} textAnchor="middle" fill="#f8fafc" fontSize="6.5" fontWeight="700" fontFamily="monospace">
                      {end.id}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Live aircraft marker */}
        {acFt && aircraft && (
          <g transform={`translate(${sx(acFt.e)} ${sy(acFt.n)}) rotate(${aircraft.headingTrue})`}>
            <polygon points="0,-8 5,5 0,2 -5,5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.2" />
          </g>
        )}

        {/* North arrow */}
        <g transform="translate(22 22)">
          <circle r="11" fill="rgba(15,23,42,0.8)" stroke="#475569" strokeWidth="1" />
          <text x="0" y="3.5" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">
            N
          </text>
        </g>
      </svg>
    </div>
  );
}