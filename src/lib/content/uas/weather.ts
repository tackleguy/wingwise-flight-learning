import type { Module } from "../types";
import {
  caution,
  check,
  diagram,
  exercise,
  h,
  info,
  link,
  ol,
  p,
  q,
  table,
  tip,
  ul,
  warning,
} from "../builders";

export const weather: Module = {
  id: "weather",
  number: 5,
  title: "Weather for Remote Pilots",
  summary:
    "Where to get official weather, how to decode METARs and TAFs, and how wind, density altitude, stability, fog, fronts, thunderstorms and icing affect small unmanned aircraft.",
  lessons: [
    {
      id: "uas.weather.1",
      title: "Weather Sources, METARs and TAFs",
      minutes: 12,
      objectives: [
        "Choose official sources for an aviation weather briefing",
        "Decode a METAR element by element",
        "Read a TAF's change groups and convert UTC to local time",
      ],
      blocks: [
        h("Where to get aviation weather"),
        p(
          "Phone weather apps are handy, but aviation weather products are built for flying and use standard formats you'll see on the knowledge test. The Aviation Weather Center at aviationweather.gov publishes observations, forecasts and advisories for free. Flight Service, at 1800wxbrief.com or by phone at 1-800-WX-BRIEF, provides full briefings and NOTAMs. Many airports also broadcast current conditions on ASOS, AWOS or ATIS, which you can hear on a radio or, for many automated stations, by telephone.",
        ),
        table(
          ["Product", "What it gives you", "Why a drone pilot cares"],
          [
            [
              "METAR / SPECI",
              "Routine hourly surface observation at an airport; a SPECI is an unscheduled special report",
              "Current wind, visibility and ceiling near your site",
            ],
            [
              "TAF",
              "Forecast for the area within 5 SM of an airport, usually covering 24 or 30 hours",
              "Will conditions hold for the whole job?",
            ],
            [
              "Graphical Forecasts for Aviation (GFA)",
              "Maps of clouds, weather, winds and hazards between airports",
              "The bigger picture where there's no TAF",
            ],
            [
              "AIRMET, SIGMET, Convective SIGMET",
              "Advisories for hazards such as turbulence, strong surface winds, icing and thunderstorms",
              "Red flags for your area and time",
            ],
            [
              "PIREP",
              "Reports from pilots of actual conditions aloft",
              "Real turbulence, wind and cloud reports",
            ],
          ],
        ),
        h("Decoding a METAR"),
        p(
          "A METAR is written in a fixed order, so once you learn the sequence you can read any of them. Here is a sample report: METAR KMKC 151753Z 21014G24KT 10SM SCT045 BKN120 29/17 A2988 RMK AO2. Read it left to right using the table below. Times are always in UTC (Zulu), wind directions are relative to true north, and cloud heights are above ground level.",
        ),
        table(
          ["Element", "Example", "Meaning"],
          [
            ["Type", "METAR", "Routine report (SPECI would be a special report)"],
            ["Station", "KMKC", "Kansas City Downtown Airport"],
            ["Date and time", "151753Z", "15th day of the month at 1753 UTC"],
            ["Wind", "21014G24KT", "From 210° true at 14 knots, gusting to 24 knots"],
            ["Visibility", "10SM", "10 statute miles"],
            [
              "Sky condition",
              "SCT045 BKN120",
              "Scattered clouds at 4,500 ft AGL; broken at 12,000 ft AGL, which is the ceiling",
            ],
            [
              "Temperature / dewpoint",
              "29/17",
              "Temperature 29 °C, dewpoint 17 °C (M means minus)",
            ],
            ["Altimeter", "A2988", "29.88 inches of mercury"],
            ["Remarks", "RMK AO2", "Automated station with a precipitation sensor"],
          ],
        ),
        info(
          "Sky cover and ceilings",
          "FEW means 1/8 to 2/8 of the sky is covered, SCT 3/8 to 4/8, BKN 5/8 to 7/8, and OVC 8/8. The ceiling is the lowest broken or overcast layer, or the vertical visibility (VV) into an obscuration such as fog. Heights are in hundreds of feet AGL, so BKN008 is a ceiling of 800 ft.",
        ),
        exercise("metar-decode", "Decode METARs element by element"),
        h("Reading a TAF"),
        p(
          "A TAF follows the same codes as a METAR but adds time periods and change groups. FM (from) starts a new set of conditions at a specific time; TEMPO describes temporary changes expected for less than half of the period; PROB30 or PROB40 gives the chance of something happening; and BECMG describes a gradual change. P6SM means visibility greater than 6 statute miles, and VC means in the vicinity of the airport, roughly 5 to 10 SM away. Here is a sample TAF, line by line.",
        ),
        table(
          ["TAF line", "Plain English"],
          [
            [
              "TAF KOKC 181730Z 1818/1918 18012KT P6SM SCT050",
              "Issued on the 18th at 1730Z; valid from 1800Z on the 18th to 1800Z on the 19th. Wind 180° at 12 kt, visibility more than 6 SM, scattered clouds at 5,000 ft",
            ],
            [
              "FM182300 20015G25KT P6SM VCTS BKN040CB",
              "From 2300Z on the 18th: wind 200° at 15 kt gusting 25, thunderstorms in the vicinity, broken cumulonimbus clouds at 4,000 ft",
            ],
            [
              "TEMPO 1900/1903 2SM TSRA BKN025CB",
              "Temporarily between 0000Z and 0300Z on the 19th: visibility 2 SM in thunderstorms with moderate rain, broken cumulonimbus at 2,500 ft",
            ],
            [
              "FM190600 34010KT P6SM SKC",
              "From 0600Z on the 19th: wind 340° at 10 kt, visibility more than 6 SM, sky clear",
            ],
          ],
        ),
        tip(
          "Convert Zulu to local time",
          "UTC is ahead of US time zones. In Central Daylight Time, subtract 5 hours, so 2300Z is 6:00 p.m. CDT. In Central Standard Time, subtract 6 hours. In this TAF, the storms arrive in the early evening — plan to finish the job by mid-afternoon.",
        ),
        exercise("taf-decode", "Decode a TAF and pick the best flight window"),
        check({
          id: "uas.weather.1.k1",
          kind: "weather",
          context: "METAR KAPA 041653Z 34009KT 10SM BKN008 OVC015 06/04 A3011",
          prompt:
            "If this cloud layer is over your work site, what is the ceiling, and how high may you fly while meeting Part 107 cloud clearance?",
          choices: [
            "Ceiling 800 ft; up to 300 ft AGL",
            "Ceiling 1,500 ft; up to 400 ft AGL",
            "Ceiling 800 ft; up to 400 ft AGL",
          ],
          answer: 0,
          explanation:
            "BKN008 is the lowest broken layer, so the ceiling is 800 ft AGL, and 800 − 500 = 300 ft AGL. The overcast layer at 1,500 ft is not the ceiling because a lower broken layer exists.",
          subject: "Weather Services",
          reference: "FAA-H-8083-28; 14 CFR 107.51",
        }),
        check({
          id: "uas.weather.1.k2",
          kind: "mc",
          prompt: "In a METAR or TAF, wind direction is reported relative to:",
          choices: ["Magnetic north", "True north", "The runway heading"],
          answer: 1,
          explanation:
            "Written reports use true north. Winds given by a control tower or ATIS broadcast are magnetic, which is the most common mix-up.",
          subject: "Weather Services",
          reference: "FAA-H-8083-28; FAA-G-8082-22 Ch. 3",
        }),
      ],
    },
    {
      id: "uas.weather.2",
      title: "Wind, Density Altitude, Stability and Fog",
      minutes: 11,
      objectives: [
        "Predict how wind, gusts and obstructions affect a small aircraft",
        "Explain how density altitude reduces rotor and propeller performance",
        "Relate stability, inversions and temperature–dewpoint spread to visibility and fog",
      ],
      blocks: [
        h("Wind and gusts"),
        p(
          "Wind is the weather factor that grounds drones most often. A small aircraft has limited power, so a strong headwind can slow it to a crawl and drain the battery fast. Wind usually gets stronger with height, so the breeze you feel on the ground may be much stronger at 300 ft. Gusts are sudden changes in speed that can push the aircraft off course or tilt it, and a large gust spread — the difference between steady wind and gusts — is a sign of turbulent air.",
        ),
        ul(
          "Buildings, trees and hills create mechanical turbulence and swirling eddies, especially on their downwind side.",
          "Wind can speed up as it is squeezed between buildings or through gaps in terrain.",
          "Wind shear — a sudden change in wind speed or direction over a short distance — often occurs near the top of a temperature inversion and around thunderstorms.",
          "Coastal sea breezes and mountain and valley winds can change direction during the day.",
        ),
        tip(
          "Fly upwind first",
          "Start the mission flying into the wind, so the return trip — when the battery is lower — has a tailwind. Check your manufacturer's maximum wind rating and remember that gusts count.",
        ),
        h("Density altitude"),
        p(
          "Density altitude is pressure altitude corrected for non-standard temperature; in plain terms, it is the altitude the aircraft 'feels' it is at. The standard atmosphere at sea level is 15 °C (59 °F) with an altimeter setting of 29.92 inches of mercury. When the air is hot, high or humid, it is less dense, so each turn of a rotor or propeller moves less air and produces less thrust. The motors must spin faster and draw more current to do the same job, which reduces climb performance, payload capacity and flight time.",
        ),
        diagram(
          "density-altitude",
          "Density altitude rises with field elevation, temperature and humidity.",
        ),
        table(
          ["Condition", "Effect on air density", "Effect on a small UAS"],
          [
            ["Higher elevation", "Lower density", "Less thrust per revolution; shorter endurance"],
            [
              "Higher temperature",
              "Lower density",
              "Same, plus extra heat in motors and batteries",
            ],
            ["Higher humidity", "Slightly lower density", "A small additional loss of performance"],
            ["Lower air pressure", "Lower density", "Higher density altitude"],
          ],
        ),
        h("Stability and inversions"),
        p(
          "Stable air resists vertical movement; unstable air encourages it. Stability depends on how quickly temperature drops with height, called the lapse rate. A temperature inversion is a layer where temperature increases with height — very stable air that traps haze, smoke and fog below it. Ground-based inversions are common on clear, calm nights as the ground cools, and they often bring smooth air near the surface with a wind shear layer at the inversion's top.",
        ),
        table(
          ["Characteristic", "Stable air", "Unstable air"],
          [
            ["Clouds", "Stratiform (layered)", "Cumuliform (heaped, towering)"],
            ["Turbulence", "Smooth", "Bumpy"],
            ["Visibility", "Fair to poor in haze or smoke", "Good, except in showers"],
            ["Precipitation", "Steady", "Showery"],
          ],
        ),
        h("Temperature–dewpoint spread and fog"),
        p(
          "The dewpoint is the temperature to which air must cool to become saturated. When the temperature and dewpoint are only a few degrees apart and getting closer, expect fog or low clouds to form. Fog is simply a cloud at the surface, and it can drop visibility below the 3-SM minimum within minutes. Watch the spread in METARs, especially in the evening and early morning.",
        ),
        ul(
          "Radiation fog: forms on clear, calm nights as the ground cools; collects in low areas and usually burns off after sunrise.",
          "Advection fog: moist air moves over a colder surface, common along coasts; it needs some wind and can be deep and long-lasting.",
          "Upslope fog: moist, stable air is pushed up sloping terrain and cools as it rises.",
          "Steam fog: cold air moves over warmer water, and moisture evaporating from the water condenses into fog.",
          "Ice fog: forms in very cold temperatures when water vapor turns directly into ice crystals.",
        ),
        check({
          id: "uas.weather.2.k1",
          kind: "mc",
          prompt: "Which combination produces the highest density altitude?",
          choices: [
            "Low elevation, cool and dry",
            "High elevation, hot and humid",
            "High elevation, cold and dry",
          ],
          answer: 1,
          explanation:
            "High, hot and humid all lower air density. Cold, dry air is dense, so it gives a lower density altitude even at a high elevation.",
          subject: "Performance",
          reference: "FAA-G-8082-22 Ch. 4; PHAK Ch. 11",
        }),
        check({
          id: "uas.weather.2.k2",
          kind: "scenario",
          context:
            "It is a clear, calm evening. At sunset the temperature–dewpoint spread is 2 °C and narrowing.",
          prompt: "Which type of fog is most likely by morning?",
          choices: ["Radiation fog", "Advection fog", "Steam fog"],
          answer: 0,
          explanation:
            "Clear skies and calm wind let the ground cool overnight, producing radiation fog. Advection fog needs wind moving moist air over a colder surface.",
          subject: "Weather",
          reference: "PHAK Ch. 12",
        }),
      ],
    },
    {
      id: "uas.weather.3",
      title: "Fronts, Thunderstorms, Microbursts and Icing",
      minutes: 10,
      objectives: [
        "Compare cold and warm fronts and the weather each brings",
        "Describe the three stages of a thunderstorm and the danger of microbursts",
        "Recognize icing and cold-weather hazards for small UAS",
      ],
      blocks: [
        h("Air masses and fronts"),
        p(
          "An air mass is a large body of air with fairly uniform temperature and moisture. A front is the boundary where two air masses meet. Crossing a front always brings a wind shift and a change in temperature, and the pressure usually falls ahead of a front and rises behind it. Fronts often bring the worst weather of the week, so knowing when one will pass helps you schedule jobs.",
        ),
        table(
          ["Feature", "Cold front", "Warm front"],
          [
            [
              "Movement",
              "Fast; cold air pushes under warm air",
              "Slower; warm air slides up over cold air",
            ],
            [
              "Clouds",
              "Cumuliform, often towering, in a narrow band",
              "Stratiform, spread over a wide area ahead of the front",
            ],
            [
              "Precipitation",
              "Showery, possibly heavy, with thunderstorms",
              "Steady and widespread",
            ],
            [
              "Visibility",
              "Poor in showers, then usually excellent behind the front",
              "Often poor, with low ceilings and fog",
            ],
            [
              "After it passes",
              "Cooler, drier, gusty winds, rising pressure",
              "Warmer and more humid",
            ],
          ],
        ),
        h("Thunderstorms"),
        p(
          "A thunderstorm needs three ingredients: enough moisture, an unstable lapse rate, and something to lift the air, such as a front, heated ground or rising terrain. Storms produce lightning, hail, heavy rain, strong gusty winds and severe turbulence, and any of these can destroy a small aircraft. Each storm cell goes through three stages.",
        ),
        ol(
          "Cumulus stage: strong updrafts build the cloud upward.",
          "Mature stage: precipitation begins falling from the cloud base, signaling that downdrafts have developed alongside the updrafts. This is the most violent stage.",
          "Dissipating stage: downdrafts dominate, and the storm rains itself out.",
        ),
        warning(
          "Storms reach far beyond the rain",
          "A gust front can race miles ahead of a storm, abruptly changing wind speed and direction, and lightning can strike well away from the rain shaft. If you can hear thunder, you are close enough to be struck: land, pack up and get to shelter.",
        ),
        h("Microbursts"),
        p(
          "A microburst is a small, intense downdraft that hits the ground and spreads out in all directions. According to the AIM, microbursts are typically less than about a mile across, can have downdrafts as strong as 6,000 ft per minute and surface winds as strong as about 45 knots, and seldom last longer than about 15 minutes. They can occur under heavy rain or under virga — rain that evaporates before reaching the ground. Signs include a ring of blowing dust and a sudden, sharp change in wind.",
        ),
        caution(
          "A small aircraft can't out-climb a microburst",
          "A drone's climb rate is tiny compared with a microburst's downdraft, and the outflow winds can exceed the aircraft's wind limits. Stay well away from any convective activity.",
        ),
        h("Icing and cold weather"),
        p(
          "Structural icing needs two things: visible moisture, such as rain, drizzle, fog or cloud, and an aircraft surface temperature at or below freezing. Ice on propellers is especially dangerous because it reduces thrust, adds weight and can unbalance the blades, causing vibration. Freezing rain builds ice fastest. Most small UAS have no ice protection, and many manufacturers prohibit flight in precipitation or freezing conditions, so frost and ice must be cleared before takeoff.",
        ),
        tip(
          "Cold-weather routine",
          "Keep batteries warm until launch, hover low for a minute so they warm under load, watch the voltage closely and plan to land early. Cold batteries lose capacity and can sag suddenly.",
        ),
        info(
          "Hot weather has hazards too",
          "Heat raises density altitude, can overheat batteries and electronics, and creates thermals and bumpy air in the afternoon. Bright sun can also make a controller screen hard to read.",
        ),
        check({
          id: "uas.weather.3.k1",
          kind: "mc",
          prompt: "In which stage of a thunderstorm do downdrafts dominate?",
          choices: ["Cumulus", "Mature", "Dissipating"],
          answer: 2,
          explanation:
            "Downdrafts take over in the dissipating stage. The mature stage has both updrafts and downdrafts, and the cumulus stage is mostly updrafts.",
          subject: "Weather",
          reference: "PHAK Ch. 12",
        }),
        check({
          id: "uas.weather.3.k2",
          kind: "mc",
          prompt: "Structural icing requires:",
          choices: [
            "Visible moisture and an aircraft surface temperature at or below freezing",
            "Clear skies and high humidity",
            "Heavy rain with temperatures well above freezing",
          ],
          answer: 0,
          explanation:
            "Both visible moisture and freezing temperatures are needed. Rain above freezing does not form ice, and clear air has no visible moisture.",
          subject: "Weather",
          reference: "PHAK Ch. 12; FAA-G-8082-22 Ch. 4",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.weather.f1",
      front: "Ceiling (in a METAR)",
      back: "The lowest broken or overcast layer, or vertical visibility; heights in hundreds of feet AGL.",
    },
    {
      id: "uas.weather.f2",
      front: "P6SM in a TAF",
      back: "Visibility forecast to be greater than 6 statute miles.",
    },
    {
      id: "uas.weather.f3",
      front: "Conditions that raise density altitude",
      back: "High elevation, high temperature, high humidity and low pressure — less thrust and shorter flight time.",
    },
    {
      id: "uas.weather.f4",
      front: "Characteristics of stable air",
      back: "Stratiform clouds, smooth air, steady precipitation, and fair to poor visibility.",
    },
    {
      id: "uas.weather.f5",
      front: "Thunderstorm stages",
      back: "Cumulus (updrafts), mature (precipitation begins; updrafts and downdrafts), dissipating (downdrafts).",
    },
    {
      id: "uas.weather.f6",
      front: "Radiation fog",
      back: "Forms on clear, calm nights with a small temperature–dewpoint spread; collects in low areas and burns off after sunrise.",
    },
  ],
  quiz: [
    q({
      id: "uas.weather.q1",
      kind: "weather",
      context: "METAR KICT 221656Z 19016G27KT 10SM FEW050 32/18 A2985",
      prompt: "What are the reported wind conditions?",
      choices: [
        "From 190° true at 16 knots, gusting to 27 knots",
        "From 190° magnetic at 27 knots, gusting to 16 knots",
        "From 160° true at 19 knots, gusting to 27 knots",
      ],
      answer: 0,
      explanation:
        "The first three digits are direction (190° true), the next two are speed (16 kt), and G27 is the gust. METAR winds are true, not magnetic.",
      subject: "Weather Services",
      reference: "FAA-H-8083-28; FAA-G-8082-22 Ch. 3",
    }),
    q({
      id: "uas.weather.q2",
      kind: "weather",
      context: "TAF KMSP 121130Z 1212/1318 15008KT P6SM BKN035 TEMPO 1215/1218 4SM -SHRA BKN020",
      prompt: "What is forecast between 1500Z and 1800Z on the 12th?",
      choices: [
        "Prevailing visibility of 4 SM in light rain showers for the entire period",
        "Temporary periods of 4 SM visibility in light rain showers, with broken clouds at 2,000 ft",
        "A permanent change to rain from 1500Z onward",
      ],
      answer: 1,
      explanation:
        "TEMPO means temporary fluctuations lasting less than half of the period. A lasting change would be shown with FM or BECMG.",
      subject: "Weather Services",
      reference: "FAA-H-8083-28; FAA-G-8082-22 Ch. 3",
    }),
    q({
      id: "uas.weather.q3",
      kind: "mc",
      prompt: "Which is an official source for a complete aviation weather briefing?",
      choices: [
        "A local TV weather forecast",
        "A social media weather group",
        "Flight Service, through 1800wxbrief.com or 1-800-WX-BRIEF",
      ],
      answer: 2,
      explanation:
        "Flight Service provides official preflight briefings, including advisories and NOTAMs. TV and social media forecasts are not built for aviation decisions.",
      subject: "Weather Services",
      reference: "FAA-G-8082-22 Ch. 3",
    }),
    q({
      id: "uas.weather.q4",
      kind: "mc",
      prompt: "How does high density altitude affect a multirotor?",
      choices: [
        "Its rotors produce more thrust, increasing endurance",
        "Its rotors produce less thrust per revolution, so the motors work harder and flight time decreases",
        "It has no effect because the aircraft is electric",
      ],
      answer: 1,
      explanation:
        "Thin air reduces thrust for any rotor or propeller, electric or not. The motors must spin faster and draw more power, reducing endurance.",
      subject: "Performance",
      reference: "FAA-G-8082-22 Ch. 4",
    }),
    q({
      id: "uas.weather.q5",
      kind: "mc",
      prompt:
        "Fog that forms when moist air moves over a colder surface, common in coastal areas, is called:",
      choices: ["Advection fog", "Radiation fog", "Upslope fog"],
      answer: 0,
      explanation:
        "Advection fog is created by moist air moving over a cooler surface. Radiation fog forms in calm air as the ground cools overnight.",
      subject: "Weather",
      reference: "PHAK Ch. 12",
    }),
    q({
      id: "uas.weather.q6",
      kind: "mc",
      prompt: "Which set of characteristics describes unstable air?",
      choices: [
        "Cumuliform clouds, turbulence, showery precipitation and good visibility outside of showers",
        "Stratiform clouds, smooth air and poor visibility",
        "Fog and steady drizzle",
      ],
      answer: 0,
      explanation:
        "Unstable air rises readily, building cumuliform clouds, turbulence and showers. Stratiform clouds, smooth air and poor visibility describe stable air.",
      subject: "Weather",
      reference: "PHAK Ch. 12; FAA-G-8082-22 Ch. 4",
    }),
    q({
      id: "uas.weather.q7",
      kind: "mc",
      prompt: "Microburst downdrafts can be as strong as about:",
      choices: ["600 ft per minute", "6,000 ft per minute", "60,000 ft per minute"],
      answer: 1,
      explanation:
        "The AIM describes microburst downdrafts of up to about 6,000 ft per minute, far beyond what any small UAS can climb against. 600 ft per minute greatly understates the hazard.",
      subject: "Weather",
      reference: "AIM Ch. 7; FAA-G-8082-22 Ch. 4",
    }),
    q({
      id: "uas.weather.q8",
      kind: "weather",
      context: "METAR KBDL 080553Z 00000KT 1/4SM FG VV002 03/03 A3020",
      prompt: "Could you fly a Part 107 operation in these conditions without a waiver?",
      choices: [
        "Yes, because the wind is calm",
        "Yes, if you stay below 200 ft AGL",
        "No, because visibility is below the 3-SM minimum",
      ],
      answer: 2,
      explanation:
        "Visibility is 1/4 SM in fog, well below the 3-SM minimum, and the sky is obscured with vertical visibility of only 200 ft. Calm wind doesn't make up for that.",
      subject: "Weather",
      reference: "14 CFR 107.51",
    }),
  ],
  practice: [
    link("/weather", "Decode METARs and TAFs in the Weather Lab"),
    link("/planner", "Practice a preflight weather and NOTAM briefing"),
  ],
};
