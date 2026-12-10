import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import type { FlightReplay } from "@/core/replay";
import { SimControl } from "./FlightDeck";

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export function ReplayControls({ replay, onClose }: { replay: FlightReplay; onClose: () => void }) {
  const [status, setStatus] = useState(replay.status);
  useEffect(() => { const id = setInterval(() => setStatus(replay.status), 100); return () => clearInterval(id); }, [replay]);
  return <section aria-label="Flight replay" className="replay-controls">
    <header><strong>FLIGHT REPLAY</strong><span>{time(status.at)} / {time(status.end)}</span><SimControl title="Return to live flight" aria-label="Return to live flight" onClick={onClose}><X size={18} /></SimControl></header>
    <input aria-label="Replay timeline" type="range" min={status.start} max={status.end} step="0.05" value={status.at} onChange={e => { replay.playing = false; replay.seek(Number(e.target.value)); setStatus(replay.status); }} />
    <div className="replay-actions">
      <SimControl aria-label="Restart replay" title="Restart replay" onClick={() => { replay.seek(status.start); replay.playing = true; }}><RotateCcw size={18} /></SimControl>
      <SimControl aria-label={status.playing ? "Pause replay" : "Play replay"} title={status.playing ? "Pause replay" : "Play replay"} onClick={() => { if (status.at >= status.end) replay.seek(status.start); replay.playing = !replay.playing; }}>{status.playing ? <Pause size={18} /> : <Play size={18} />}</SimControl>
      <select aria-label="Replay speed" value={status.speed} onChange={e => { replay.speed = Number(e.target.value); }}>{[0.25, 0.5, 1, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}</select>
      <select aria-label="Replay moment" value="" onChange={e => { if (e.target.value !== "") replay.open(Number(e.target.value)); }}><option value="">Flight moments</option>{status.moments.map((m, i) => <option key={i} value={m.at}>{m.label} · {time(m.at)}</option>)}</select>
    </div>
  </section>;
}