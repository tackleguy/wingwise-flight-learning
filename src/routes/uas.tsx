import { createFileRoute } from "@tanstack/react-router";
import { Drone } from "lucide-react";
import { CourseOverview } from "@/components/academy/CourseOverview";

export const Route = createFileRoute("/uas")({
  head: () => ({
    meta: [
      { title: "Part 107 Remote Pilot Ground School — SkyReady" },
      {
        name: "description",
        content:
          "Part 107 drone ground school: regulations, airspace and authorizations, sectional charts, weather, loading and performance, airport operations, crew resource management and emergencies — with module exams and a full UAG practice test.",
      },
    ],
  }),
  component: UasPage,
});

const RELATED = [
  {
    to: "/navigation",
    label: "Sectional chart practice",
    text: "Find airspace, obstacles and airport information on a training chart.",
  },
  {
    to: "/weather",
    label: "Weather Lab",
    text: "Decode METARs and TAFs and make go/no-go decisions.",
  },
  {
    to: "/airports",
    label: "Airport Database",
    text: "Runways, frequencies and airspace around real-world-inspired airports.",
  },
];

function UasPage() {
  return <CourseOverview courseId="uas" eyebrow="Drone training" icon={Drone} related={RELATED} />;
}
