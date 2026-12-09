/**
 * Interactive SVG Airport Diagram: shows all runways with designators, parallel taxiways,
 * apron & numbered gates, control tower, live wind arrow (with headwind/crosswind readout),
 * and optional live aircraft position icon in-flight.
 */
import { useMemo } from "react";
import type { Airport } from "@/lib/data/types";
import { localOffsetFt, toRad } from "@/lib/geo";

export type StartPositionMode = "runway" | "gate" | "final" | "downwind";

interface Props {
  airport: Airport;
  selectedRunwayId?: string;
  startMode?: StartPositionMode;
  windDir?: number;
  windKt?: number;
  /** Optional live aircraft position for in-flight moving airport map */
  aircraft?: { lat: number; lon: number; heading: number } | null;
  onSelectRunway?: (endId: string) => void;
  onSelectGate?: () => void;
  className?: string;
}

export function windComponents(runwayHdg: number, windDir: number, windKt: number) {
  const diff = toRad(windDir - runwayHdg);
  const head = Math.round(windKt * Math.cos(diff));
  const cross = Math.round(windKt * Math.sin(diff));
  return { head, cross };
}

export function AirportDiagram({
  airport,
  selectedRunwayId,
  startMode = "runway",
  windDir = 0,
  windKt = 0,
  aircraft,
  onSelectRunway,
  onSelectGate,
  className,
}: Props) {
  const geom = useMemo(() => {
    let minX = -600;
    let maxX = 600;
    let minY = -600;
    let maxY = 600;

    const runways = airport.runways.map((rw) => {
      const a = localOffsetFt(airport.lat, airport.lon, rw.ends[0].threshold.lat, rw.ends[0].threshold.lon);
      const b = localOffsetFt(airport.lat, airport.lon, rw.ends[1].threshold.lat, rw.ends[1].threshold.lon);
      const ax = a.east;
      const ay = -a.north;
      const bx = b.east;
      const by = -b.north;
      minX = Math.min(minX, ax, bx);
      maxX = Math.max(maxX, ax, bx);
      minY = Math.min(minY, ay, by);
      maxY = Math.max(maxY, ay, by);
      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      // Right-hand perpendicular vector matching World3D taxiway/apron placement
      const rx = -dy / len;
      const ry = dx / len;
      return { rw, ax, ay, bx, by, mx: (ax + bx) / 2, my: (ay + by) / 2, rx, ry, len };
    });

    const primary = runways[0];
    const pad = Math.max(950, Math.max(maxX - minX, maxY - minY) * 0.25);
    const vbX = minX - pad;
    const vbY = minY - pad;
    const vbW = maxX - minX + pad * 2;
    const vbH = maxY - minY + pad * 2;
    const scale = Math.max(vbW, vbH) / 400;

    return { runways, primary, vbX, vbY, vbW, vbH, scale };
  }, [airport]);

  const acPos = useMemo(() => {
    if (!aircraft) return null;
    const o = localOffsetFt(airport.lat, airport.lon, aircraft.lat, aircraft.lon);
    return { x: o.east, y: -o.north, heading: aircraft.heading };
  }, [airport.lat, airport.lon, aircraft]);

  const s = geom.scale;
  const p0 = geom.primary;
  const twOff = p0 ? p0.rw.widthFt / 2 + 350 : 400;
  const gateX = p0 ? p0.mx + p0.rx * (twOff + 320) : 0;
  const gateY = p0 ? p0.my + p0.ry * (twOff + 320) : 0;

  return (
    <div className={className}>
      <svg
        viewBox={`${geom.vbX} ${geom.vbY} ${geom.vbW} ${geom.vbH}`}
        className="h-full w-full rounded-md border border-border/70 bg-[#0d1724]"
      >
        {/* Subtle grid */}
        <defs>
          <pattern id={`grid-${airport.icao}`} width={1000} height={1000} patternUnits="userSpaceOnUse">
            <path d="M 1000 0 L 0 0 0 1000" fill="none" stroke="rgba(148,163,184,0.09)" strokeWidth={s * 0.8} />
          </pattern>
        </defs>
        <rect x={geom.vbX} y={geom.vbY} width={geom.vbW} height={geom.vbH} fill={`url(#grid-${airport.icao})`} />

        {/* Parallel taxiways & apron for each runway */}
        {geom.runways.map((r, idx) => {
          const off = r.rw.widthFt / 2 + 350;
          const taxA = { x: r.ax + r.rx * off, y: r.ay + r.ry * off };
          const taxB = { x: r.bx + r.rx * off, y: r.by + r.ry * off };
          return (
            <g key={idx}>
              <line
                x1={taxA.x}
                y1={taxA.y}
                x2={taxB.x}
                y2={taxB.y}
                stroke="#475569"
                strokeWidth={Math.max(50, s * 5)}
                strokeLinecap="round"
              />
              <line
                x1={taxA.x}
                y1={taxA.y}
                x2={taxB.x}
                y2={taxB.y}
                stroke="#eab308"
                strokeWidth={Math.max(12, s * 1.1)}
                strokeDasharray={`${s * 4} ${s * 3}`}
              />
              {[0.02, 0.34, 0.66, 0.98].map((f) => {
                const cx1 = r.ax + (r.bx - r.ax) * f;
                const cy1 = r.ay + (r.by - r.ay) * f;
                return (
                  <line
                    key={f}
                    x1={cx1}
                    y1={cy1}
                    x2={cx1 + r.rx * off}
                    y2={cy1 + r.ry * off}
                    stroke="#475569"
                    strokeWidth={Math.max(40, s * 4)}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Terminal Apron & Clickable Gate Stand */}
        {p0 ? (
          <g
            onClick={onSelectGate}
            className={onSelectGate ? "cursor-pointer" : undefined}
          >
            <circle
              cx={gateX}
              cy={gateY}
              r={s * 14}
              fill={startMode === "gate" ? "rgba(56,189,248,0.28)" : "rgba(100,116,139,0.35)"}
              stroke={startMode === "gate" ? "#38bdf8" : "#94a3b8"}
              strokeWidth={s * 1.6}
            />
            <text
              x={gateX}
              y={gateY + s * 3.5}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize={s * 9.5}
              fontWeight="700"
              fontFamily="monospace"
            >
              G1
            </text>
            {airport.towered ? (
              <g>
                <circle
                  cx={p0.mx + p0.rx * (p0.rw.widthFt / 2 + 860)}
                  cy={p0.my + p0.ry * (p0.rw.widthFt / 2 + 860)}
                  r={s * 7}
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth={s * 1.4}
                />
                <text
                  x={p0.mx + p0.rx * (p0.rw.widthFt / 2 + 860)}
                  y={p0.my + p0.ry * (p0.rw.widthFt / 2 + 860) + s * 3}
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize={s * 8}
                  fontWeight="700"
                >
                  T
                </text>
              </g>
            ) : null}
          </g>
        ) : null}

        {/* Runways & Clickable Threshold Ends */}
        {geom.runways.map((r, idx) => (
          <g key={`rw-${idx}`}>
            <line
              x1={r.ax}
              y1={r.ay}
              x2={r.bx}
              y2={r.by}
              stroke="#1e293b"
              strokeWidth={Math.max(r.rw.widthFt, s * 11)}
              strokeLinecap="butt"
            />
            <line
              x1={r.ax}
              y1={r.ay}
              x2={r.bx}
              y2={r.by}
              stroke="#cbd5e1"
              strokeWidth={s * 1.3}
              strokeDasharray={`${s * 8} ${s * 6}`}
            />
            {[
              { end: r.rw.ends[0], x: r.ax, y: r.ay },
              { end: r.rw.ends[1], x: r.bx, y: r.by },
            ].map(({ end, x, y }) => {
              const active = selectedRunwayId === end.id && startMode !== "gate";
              return (
                <g
                  key={end.id}
                  onClick={() => onSelectRunway?.(end.id)}
                  className={onSelectRunway ? "cursor-pointer" : undefined}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={s * 14}
                    fill={active ? "#0284c7" : "#0f172a"}
                    stroke={active ? "#7dd3fc" : "#64748b"}
                    strokeWidth={s * 1.8}
                  />
                  <text
                    x={x}
                    y={y + s * 3.8}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={s * 10}
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {end.id}
                  </text>
                </g>
              );
            })}
          </g>
        ))}

        {/* Live Aircraft Icon (in-flight mode) */}
        {acPos ? (
          <g transform={`translate(${acPos.x} ${acPos.y}) rotate(${acPos.heading})`}>
            <polygon
              points={`0,${-s * 12} ${s * 9},${s * 8} 0,${s * 4} ${-s * 9},${s * 8}`}
              fill="#facc15"
              stroke="#0f172a"
              strokeWidth={s * 1.4}
            />
          </g>
        ) : null}

        {/* North & Wind Indicator Badge (top-right inside diagram) */}
        <g transform={`translate(${geom.vbX + geom.vbW - s * 32} ${geom.vbY + s * 32})`}>
          <circle r={s * 18} fill="rgba(15,23,42,0.85)" stroke="#334155" strokeWidth={s * 1.2} />
          <text y={-s * 11} textAnchor="middle" fill="#94a3b8" fontSize={s * 7} fontWeight="700">
            N
          </text>
          {windKt > 0 ? (
            <g transform={`rotate(${windDir + 180})`}>
              <line y1={s * 9} y2={-s * 7} stroke="#38bdf8" strokeWidth={s * 2} />
              <polygon points={`0,${-s * 11} ${-s * 4},${-s * 4} ${s * 4},${-s * 4}`} fill="#38bdf8" />
            </g>
          ) : null}
          <text y={s * 28} textAnchor="middle" fill="#cbd5e1" fontSize={s * 7.5} fontFamily="monospace">
            {windKt > 0 ? `${Math.round(windDir)}°/${Math.round(windKt)}kt` : "CALM"}
          </text>
        </g>
      </svg>
    </div>
  );
}