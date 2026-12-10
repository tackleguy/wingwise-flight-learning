import type { SpawnRequest } from "./types";

/** Reject invalid input rather than silently moving a flight to the equator. */
export function validateSpawnRequest(req: SpawnRequest): void {
  for (const [name, value, min, max] of [
    ["Latitude", req.lat, -90, 90],
    ["Longitude", req.lon, -180, 180],
    ["Altitude", req.altFtMsl, -1500, 100000],
    ["Height above ground", req.heightAboveGroundFt, 300, 100000],
    ["Airspeed", req.kias, 1, 2000],
    ["Heading", req.headingTrue, 0, 360],
  ] as const) {
    if (value !== undefined && (!Number.isFinite(value) || value < min || value > max)) {
      throw new Error(`${name} must be between ${min} and ${max}.`);
    }
  }
  if ((req.lat === undefined) !== (req.lon === undefined)) throw new Error("Enter both latitude and longitude.");
  if (req.kind === "ground" && (req.lat === undefined || req.lon === undefined)) throw new Error("Choose a ground position.");
}