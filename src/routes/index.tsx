import { createFileRoute } from "@tanstack/react-router";
import { WorldSimulator } from "@/components/WorldSimulator";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "SkyReady — World Flight Simulator" },
    { name: "description", content: "Fly the World Flight Simulator with real terrain, aircraft, airport maps and replay for landings and flight moments." },
    { property: "og:title", content: "SkyReady — World Flight Simulator" },
    { property: "og:description", content: "Explore the world by air and replay your landings and flight moments." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: WorldSimulator,
});
