import { createFileRoute } from "@tanstack/react-router";
import { WorldSimulator } from "@/components/WorldSimulator";

export const Route = createFileRoute("/flightgear")({
  head: () => ({ meta: [
    { title: "World Flight Simulator — SkyReady" },
    { name: "description", content: "Full-screen world flying with airport maps, realistic aircraft and flight replay." },
    { property: "og:title", content: "World Flight Simulator — SkyReady" },
    { property: "og:description", content: "Fly worldwide and review landings with flight replay." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: WorldSimulator,
});
