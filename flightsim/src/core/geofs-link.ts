import { validateSpawnRequest } from "./spawn-options";

/** GeoFS's own share-link uses meters for altitude and knots for autopilot speed. */
export function geoFsFlightLink(p: { lat: number; lon: number; altFtMsl: number; headingTrue: number; kias: number; onGround: boolean }): string {
  validateSpawnRequest({ kind: "air", lat: p.lat, lon: p.lon, altFtMsl: p.altFtMsl, headingTrue: p.headingTrue, ...(!p.onGround ? { kias: p.kias } : {}) });
  const url = new URL("https://www.geo-fs.com/fly");
  url.searchParams.set("a", "1");
  url.searchParams.set("la", String(p.lat));
  url.searchParams.set("lo", String(p.lon));
  url.searchParams.set("al", String(p.onGround ? 0 : p.altFtMsl * 0.3048));
  url.searchParams.set("h", String(p.headingTrue));
  if (!p.onGround) {
    url.searchParams.set("aps", String(p.kias));
    url.searchParams.set("apa", String(p.altFtMsl));
    url.searchParams.set("aph", String(p.headingTrue));
  }
  return url.toString();
}