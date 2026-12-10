import { useEffect, useState, type ButtonHTMLAttributes } from "react";
import type { Sim } from "@/core/sim";

export function SimControl({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`sim-control ${className}`} {...props} />;
}
export function FlightDeck({ sim, readOnly }: { sim: Sim; readOnly: boolean }) {
  const [s, setS] = useState(() => structuredClone(sim.state));
  const [c, setC] = useState(() => structuredClone(sim.controls));
  useEffect(() => { const id = setInterval(() => { setS(structuredClone(sim.state)); setC(structuredClone(sim.controls)); }, 150); return () => clearInterval(id); }, [sim]);
  return <section aria-label="Digital flight deck" className="flight-deck">
    <div className="deck-pfd">
      <svg viewBox="0 0 360 180" aria-label="Primary flight display">
        <defs><clipPath id="deck-attitude"><rect x="60" y="12" width="240" height="150" rx="4" /></clipPath></defs>
        <g clipPath="url(#deck-attitude)">
          <g transform={`translate(180 ${88 + s.ind.attPitch * 2}) rotate(${-s.ind.attRoll})`}>
            <rect x="-240" y="-500" width="480" height="500" className="deck-sky" />
            <rect x="-240" y="0" width="480" height="500" className="deck-earth" />
            <path d="M-240 0H240" className="deck-line" />
            {[-30, -20, -10, 10, 20, 30].map(a => <g key={a} transform={`translate(0 ${-a * 2})`}><path d={`M-${Math.abs(a) % 20 === 0 ? 45 : 25} 0H${Math.abs(a) % 20 === 0 ? 45 : 25}`} className="deck-line" /><text x="52" y="4">{Math.abs(a)}</text></g>)}
          </g>
        </g>
        <path d="M115 88h42v5h-10 M245 88h-42v5h10 M175 88h10" className="deck-reference" />
        <rect x="2" y="60" width="55" height="50" rx="3" className="deck-tape" /><text x="29" y="80" textAnchor="middle" fontSize="10">IAS KT</text><text x="29" y="102" textAnchor="middle" fontSize="22">{Math.round(s.ind.ias)}</text>
        <rect x="302" y="60" width="56" height="50" rx="3" className="deck-tape" /><text x="330" y="80" textAnchor="middle" fontSize="10">ALT FT</text><text x="330" y="102" textAnchor="middle" fontSize="18">{Math.round(s.ind.alt)}</text>
        <text x="180" y="178" textAnchor="middle">HDG {String(Math.round(s.ind.dgMag)).padStart(3, "0")}° · VS {Math.round(s.ind.vs)} FPM</text>
      </svg>
    </div>
    <div className="deck-systems">
      <header><strong>{sim.aircraft.shortName}</strong><span>{s.stalled ? "STALL" : s.sys.engineRunning ? "ENGINE RUNNING" : "ENGINE OFF"}</span></header>
      <div className="deck-readouts"><span>POWER <b>{Math.round(c.throttle * 100)}%</b></span><span>FUEL <b>{Math.round(s.fuelLeftGal + s.fuelRightGal)} GAL</b></span><span>G LOAD <b>{s.nz.toFixed(1)}</b></span><span>GEAR <b>{s.gearPosNorm > 0.95 ? "DOWN" : s.gearPosNorm < 0.05 ? "UP" : "MOVING"}</b></span></div>
      <fieldset disabled={readOnly}>
        <label>Throttle <input aria-label="Throttle" type="range" min="0" max="1" step="0.01" value={c.throttle} onChange={e => { sim.controls.throttle = Number(e.target.value); }} /></label>
        <label>Pitch trim <input aria-label="Pitch trim" type="range" min="-1" max="1" step="0.01" value={c.trim} onChange={e => { sim.controls.trim = Number(e.target.value); }} /></label>
        <div className="deck-switches">
          <label>Flaps <select aria-label="Flaps" value={c.flapIndex} onChange={e => { sim.controls.flapIndex = Number(e.target.value); }}>{sim.aircraft.flapDetentsDeg.map((n, i) => <option key={i} value={i}>{n}°</option>)}</select></label>
          {sim.aircraft.retractableGear && <SimControl aria-pressed={c.gearDown} onClick={() => { sim.controls.gearDown = !sim.controls.gearDown; }}>Gear {c.gearDown ? "down" : "up"}</SimControl>}
          <SimControl aria-pressed={c.parkingBrake} onClick={() => { sim.controls.parkingBrake = !sim.controls.parkingBrake; }}>Parking brake</SimControl>
          <SimControl aria-pressed={c.lights.taxi} onClick={() => { sim.controls.lights.taxi = !sim.controls.lights.taxi; }}>Taxi light</SimControl>
          <SimControl aria-pressed={c.lights.landing} onClick={() => { sim.controls.lights.landing = !sim.controls.lights.landing; }}>Landing light</SimControl>
        </div>
      </fieldset>
    </div>
  </section>;
}