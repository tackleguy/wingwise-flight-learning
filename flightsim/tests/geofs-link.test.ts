import { expect, it } from "vitest";
import { geoFsFlightLink } from "@/core/geofs-link";

it("shares worldwide coordinates with GeoFS", () => {
  const url = new URL(geoFsFlightLink({ lat: -33.8568, lon: 151.2153, altFtMsl: 5000, headingTrue: 270, kias: 110, onGround: false }));
  expect(url.origin).toBe("https://www.geo-fs.com");
  expect(url.searchParams.get("la")).toBe("-33.8568");
  expect(url.searchParams.get("lo")).toBe("151.2153");
});
it("converts selected altitude from feet to GeoFS meters", () => {
  const url = new URL(geoFsFlightLink({ lat: 48.8584, lon: 2.2945, altFtMsl: 5000, headingTrue: 270, kias: 115, onGround: false }));
  expect(Number(url.searchParams.get("al"))).toBe(1524);
  expect(url.searchParams.get("apa")).toBe("5000");
});
it("passes selected speed as a GeoFS autopilot target", () => {
  const url = new URL(geoFsFlightLink({ lat: 48.8584, lon: 2.2945, altFtMsl: 5000, headingTrue: 270, kias: 115, onGround: false }));
  expect(url.searchParams.get("aps")).toBe("115");
});
it("shares a stationary ground start without enabling airborne autopilot", () => {
  const url = new URL(geoFsFlightLink({ lat: 37, lon: -122, altFtMsl: 200, headingTrue: 90, kias: 0, onGround: true }));
  expect(url.searchParams.get("al")).toBe("0");
  expect(url.searchParams.has("aps")).toBe(false);
});