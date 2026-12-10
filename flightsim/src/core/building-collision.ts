import { M_PER_FT } from "./math";
import { toLocal, type LocalFrame } from "@/scenery/geo";

export interface SolidBuilding { polygon: readonly (readonly [number, number])[]; bottom: number; top: number; label: string }
export interface FlightPoint { lat: number; lon: number; altMslFt: number }
type V3 = readonly [number, number, number];
const GRID = 100;
const RADIUS = 1.2;
function inside(p: readonly [number, number], ring: SolidBuilding["polygon"]) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if (a && b && (a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}
function pointDistance(p: readonly [number, number], a: readonly [number, number], b: readonly [number, number]) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t);
}
export function sweptBuilding(a: V3, b: V3, building: SolidBuilding): boolean {
  let lo = 0, hi = 1;
  const dz = b[2] - a[2];
  if (Math.abs(dz) < 1e-8) { if (a[2] < building.bottom - RADIUS || a[2] > building.top + RADIUS) return false; }
  else { const x = (building.bottom - RADIUS - a[2]) / dz, y = (building.top + RADIUS - a[2]) / dz; lo = Math.max(0, Math.min(x, y)); hi = Math.min(1, Math.max(x, y)); if (lo > hi) return false; }
  const p: [number, number] = [a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo];
  const q: [number, number] = [a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi];
  if (inside(p, building.polygon) || inside(q, building.polygon)) return true;
  for (let i = 0; i < building.polygon.length; i++) {
    const c = building.polygon[i], d = building.polygon[(i + 1) % building.polygon.length];
    if (!c || !d) continue;
    const rx = q[0] - p[0], ry = q[1] - p[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) > 1e-8) { const t = ((c[0] - p[0]) * sy - (c[1] - p[1]) * sx) / den, u = ((c[0] - p[0]) * ry - (c[1] - p[1]) * rx) / den; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true; }
    if (Math.min(pointDistance(p, c, d), pointDistance(q, c, d), pointDistance(c, p, q), pointDistance(d, p, q)) <= RADIUS) return true;
  }
  return false;
}
export class BuildingCollisions {
  private groups = new Map<string, { frame: LocalFrame; grid: Map<string, SolidBuilding[]> }>();
  register(key: string, frame: LocalFrame, solids: SolidBuilding[]) {
    const grid = new Map<string, SolidBuilding[]>();
    for (const s of solids) {
      if (!s.polygon.length) continue;
      const xs = s.polygon.map(p => p[0]), ys = s.polygon.map(p => p[1]);
      for (let x = Math.floor((Math.min(...xs) - RADIUS) / GRID); x <= Math.floor((Math.max(...xs) + RADIUS) / GRID); x++) for (let y = Math.floor((Math.min(...ys) - RADIUS) / GRID); y <= Math.floor((Math.max(...ys) + RADIUS) / GRID); y++) {
        const cell = `${x},${y}`; const list = grid.get(cell) ?? []; list.push(s); grid.set(cell, list);
      }
    }
    this.groups.set(key, { frame, grid });
  }
  remove(key: string) { this.groups.delete(key); }
  clear() { this.groups.clear(); }
  hit(a: FlightPoint, b: FlightPoint): string | null {
    for (const { frame, grid } of this.groups.values()) {
      if (Math.abs(b.lat - frame.lat0) > 0.15 || Math.abs(b.lon - frame.lon0) * Math.cos(frame.lat0 * Math.PI / 180) > 0.15) continue;
      const p: [number, number, number] = [0, 0, 0], q: [number, number, number] = [0, 0, 0];
      toLocal(frame, a.lat, a.lon, a.altMslFt * M_PER_FT, p);
      toLocal(frame, b.lat, b.lon, b.altMslFt * M_PER_FT, q);
      const checked = new Set<SolidBuilding>();
      for (let x = Math.floor(Math.min(p[0], q[0]) / GRID); x <= Math.floor(Math.max(p[0], q[0]) / GRID); x++) for (let y = Math.floor(Math.min(p[1], q[1]) / GRID); y <= Math.floor(Math.max(p[1], q[1]) / GRID); y++) {
        for (const s of grid.get(`${x},${y}`) ?? []) { if (checked.has(s)) continue; checked.add(s); if (sweptBuilding(p, q, s)) return s.label; }
      }
    }
    return null;
  }
}