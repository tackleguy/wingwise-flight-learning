import type { Course } from "./types";
import { basics } from "./uas/basics";
import { operatingRules } from "./uas/operating-rules";
import { airspace } from "./uas/airspace";
import { charts } from "./uas/charts";
import { weather } from "./uas/weather";
import { loadingPerformance } from "./uas/loading-performance";
import { airportRadio } from "./uas/airport-radio";
import { humanFactors } from "./uas/human-factors";
import { emergenciesMaintenance } from "./uas/emergencies-maintenance";

/**
 * Part 107 Remote Pilot (small UAS) ground school. Content is based on 14 CFR Part 107 (as amended
 * in 2021), Part 89 (Remote ID), the Remote Pilot sUAS Study Guide (FAA-G-8082-22), AC 107-2A, the
 * Pilot's Handbook of Aeronautical Knowledge (FAA-H-8083-25) and the AIM. It is training material,
 * not legal advice or a substitute for current FAA publications.
 */
export const UAS_COURSE: Course = {
  id: "uas",
  title: "Part 107 Remote Pilot Ground School",
  description:
    "Everything you need to pass the FAA Part 107 knowledge test and fly as a commercial drone pilot: the rules, airspace and authorizations, sectional charts, weather, loading and performance, airport operations, decision-making, batteries, maintenance and emergencies.",
  modules: [
    basics,
    operatingRules,
    airspace,
    charts,
    weather,
    loadingPerformance,
    airportRadio,
    humanFactors,
    emergenciesMaintenance,
  ],
};
