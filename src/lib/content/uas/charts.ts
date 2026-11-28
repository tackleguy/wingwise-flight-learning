import type { Module } from "../types";
import { caution, check, exercise, h, info, link, p, q, table, tip } from "../builders";

export const charts: Module = {
  id: "charts",
  number: 4,
  title: "Reading Sectional Charts",
  summary:
    "Find a location by latitude and longitude, read airspace boundaries and altitudes, decode airport data blocks and obstructions, and convert between MSL and AGL.",
  lessons: [
    {
      id: "uas.charts.1",
      title: "Latitude, Longitude and Airspace on the Sectional",
      minutes: 11,
      objectives: [
        "Locate a point using latitude and longitude",
        "Identify Class B, C, D and E boundaries by color and line style",
        "Decode airspace ceiling and floor numbers in hundreds of feet MSL",
      ],
      blocks: [
        h("The sectional chart"),
        p(
          "The VFR sectional aeronautical chart is the FAA's main map for low-altitude flying. It shows airspace, airports, terrain, towers and other obstacles, and navigation aids at a scale of 1:500,000. Sectionals are revised on a regular 56-day cycle, and the knowledge test includes excerpts from them, so you need to read one fluently. Drone apps draw much of the same information, but they use the same symbols and the same rules underneath.",
        ),
        h("Latitude and longitude"),
        p(
          "Lines of latitude run east and west and measure distance north or south of the equator, from 0° to 90°. Lines of longitude run north and south and measure distance east or west of the prime meridian in Greenwich, England, from 0° to 180°. Each degree is divided into 60 minutes. The entire United States is in north latitude and west longitude, and coordinates are always given latitude first.",
        ),
        tip(
          "Reading coordinates on a sectional",
          "Sectionals draw latitude and longitude lines every 30 minutes with a tick mark for each minute. Find the latitude line just south of your point and count ticks north. Then find the longitude line just east of the point and count ticks west, because west longitude numbers grow as you go west. One minute of latitude is about 1 nautical mile.",
        ),
        h("Airspace depictions"),
        table(
          ["What you see", "What it means"],
          [
            ["Solid blue lines", "Class B airspace"],
            ["Solid magenta lines", "Class C airspace"],
            ["Dashed blue line", "Class D airspace"],
            ["Dashed magenta line", "Class E airspace that begins at the surface"],
            [
              "Magenta vignette (a band that fades away from the line)",
              "On the shaded side, Class E begins at 700 ft AGL",
            ],
            [
              "Blue vignette",
              "On the shaded side, Class E begins at 1,200 ft AGL; on the other side, Class G extends higher",
            ],
          ],
        ),
        p(
          "Class B and Class C sectors are labeled with two numbers stacked like a fraction. The top number is the ceiling and the bottom is the floor, both in hundreds of feet MSL; SFC means the surface. Class D uses a single ceiling number inside a dashed box. A minus sign in front of the Class D ceiling means 'up to but not including' that altitude, usually because Class C or B begins there.",
        ),
        table(
          ["Label", "How to read it"],
          [
            ["100 over SFC (blue)", "Class B from the surface to 10,000 ft MSL"],
            ["80 over 40 (blue)", "Class B from 4,000 ft MSL to 8,000 ft MSL"],
            ["48 over SFC (magenta)", "Class C from the surface to 4,800 ft MSL"],
            ["48 over 25 (magenta)", "Class C shelf from 2,500 ft MSL to 4,800 ft MSL"],
            ["[32] in a dashed box", "Class D up to and including 3,200 ft MSL"],
            ["[-25] in a dashed box", "Class D up to but not including 2,500 ft MSL"],
          ],
        ),
        caution(
          "Chart altitudes are MSL; your drone shows height above takeoff",
          "Airspace numbers on the sectional are in feet above mean sea level. Your drone's altitude readout usually shows height above the takeoff point, which is roughly AGL at your launch site. You have to convert one to the other before you can tell whether you're inside a shelf.",
        ),
        info(
          "The Chart Supplement",
          "The chart can't hold everything. The Chart Supplement (formerly the Airport/Facility Directory) lists tower hours, what airspace becomes when a tower closes, runway details, frequencies and local procedures.",
        ),
        check({
          id: "uas.charts.1.k1",
          kind: "chart",
          context: "A segment of solid magenta line is labeled 40 over 12.",
          prompt: "What does this label mean?",
          choices: [
            "Class C from 1,200 ft MSL to 4,000 ft MSL",
            "Class C from 1,200 ft AGL to 4,000 ft AGL",
            "Class B from 1,200 ft MSL to 4,000 ft MSL",
          ],
          answer: 0,
          explanation:
            "Solid magenta is Class C, and the numbers are hundreds of feet MSL: floor 1,200 ft, ceiling 4,000 ft. Class B uses solid blue, and the numbers are not AGL.",
          subject: "Charts",
          reference: "FAA Aeronautical Chart User's Guide; FAA-G-8082-22 Ch. 2",
        }),
        check({
          id: "uas.charts.1.k2",
          kind: "chart",
          prompt: "On a sectional chart, a magenta vignette indicates:",
          choices: [
            "Class E airspace that begins at the surface",
            "The outer shelf of Class C airspace",
            "Class E airspace that begins at 700 ft AGL on the shaded side",
          ],
          answer: 2,
          explanation:
            "The fading magenta band marks where Class E drops to 700 ft AGL. A Class E surface area uses a dashed magenta line, and Class C uses solid magenta.",
          subject: "Charts",
          reference: "FAA Aeronautical Chart User's Guide",
        }),
      ],
    },
    {
      id: "uas.charts.2",
      title: "Airports, Obstacles, Terrain and Altitude Math",
      minutes: 12,
      objectives: [
        "Decode an airport data block",
        "Read obstruction symbols, maximum elevation figures and MTR labels",
        "Convert between MSL and AGL altitudes",
      ],
      blocks: [
        h("Airport symbols and data blocks"),
        p(
          "Airport symbols are blue when the airport has an operating control tower and magenta when it doesn't. Next to each airport is a data block with its name, identifier, frequencies, elevation, lighting and runway length. Reading it tells you whether you'll need an authorization, which frequency local pilots are using, and how busy the airport might be. The example below is a made-up airport, but the format is the real one.",
        ),
        table(
          ["Data block item", "Example", "Meaning"],
          [
            ["Name and identifier", "RIVERBEND (RBX)", "Airport name and its location identifier"],
            ["CT and a frequency", "CT – 118.3", "The airport has a control tower on 118.3"],
            [
              "Star after the tower frequency",
              "CT – 118.3 ★",
              "The tower is part-time; check the Chart Supplement for hours",
            ],
            [
              "Ⓒ next to a frequency",
              "118.3 Ⓒ",
              "That frequency is the Common Traffic Advisory Frequency (CTAF)",
            ],
            [
              "ATIS, AWOS or ASOS",
              "ATIS 127.25",
              "Frequency for recorded weather and airport information",
            ],
            ["Elevation", "1047", "Field elevation, 1,047 ft MSL"],
            ["L", "L", "Runway lighting operates from sunset to sunrise"],
            ["*L", "*L", "Lighting has limitations or is part-time; see the Chart Supplement"],
            ["Runway length", "65", "Longest runway is 6,500 ft (hundreds of feet)"],
            ["Last frequency", "122.95", "UNICOM frequency"],
          ],
        ),
        h("Obstructions"),
        p(
          "Towers, antennas, stacks and other tall objects are marked with obstruction symbols. The bold number next to the symbol is the elevation of the top in feet MSL, and the number in parentheses is the object's height above the ground (AGL). Obstructions 1,000 ft AGL or taller use a larger symbol, lighted obstructions show small rays at the top, and closely spaced towers can appear as a group obstruction. For a drone pilot, the AGL figure tells you how tall the hazard is, and the MSL figure lets you compare it with airspace floors.",
        ),
        tip(
          "Guy wires are the hidden hazard",
          "Tall towers are often held up by guy wires that run a long way out from the base and are almost invisible from a distance. Plan inspection flights to stay well clear of them.",
        ),
        h("Maximum elevation figures and military training routes"),
        p(
          "Each quadrangle bounded by the ticked latitude and longitude lines contains a maximum elevation figure (MEF). It is printed with a large number for thousands of feet and a smaller one for hundreds, so a large 3 with a small 5 means 3,500 ft MSL. The MEF is based on the highest known feature in that quadrangle, including terrain and obstructions, so it gives you a quick sense of how high the terrain and towers reach.",
        ),
        p(
          "Military training routes appear as thin gray lines labeled IR (flown under instrument rules) or VR (flown under visual rules). A four-digit route number, such as VR1257, means the route is flown at or below 1,500 ft AGL. A three-digit number, such as IR341, means at least one segment is above 1,500 ft AGL. Either way, a jet on a low-level route may pass very low and very fast, so stay alert near any MTR.",
        ),
        h("Converting MSL and AGL"),
        p(
          "Two formulas do all the work: MSL = AGL + ground elevation, and AGL = MSL − ground elevation. Get the ground elevation from the airport elevation, a nearby spot elevation, terrain contours or your app. Then compare everything in the same unit before you decide whether you're in a shelf or near an obstacle. The examples below show the kinds of problems the knowledge test asks.",
        ),
        table(
          ["Situation", "Math", "Result"],
          [
            [
              "Drone at 400 ft AGL; ground elevation 1,150 ft MSL",
              "400 + 1,150",
              "Drone is at 1,550 ft MSL",
            ],
            [
              "Class C shelf labeled 40 over 15; ground 1,200 ft MSL",
              "1,500 − 1,200",
              "Floor is 300 ft AGL, so a drone at 350 ft AGL would be inside Class C",
            ],
            [
              "Obstruction labeled 1,749 (549)",
              "1,749 − 549",
              "Ground at the tower's base is about 1,200 ft MSL",
            ],
            [
              "Class D ceiling [32]; airport elevation 680 ft MSL",
              "3,200 − 680",
              "Class D extends 2,520 ft above the airport",
            ],
          ],
        ),
        exercise("sectional-symbols", "Identify sectional chart symbols"),
        check({
          id: "uas.charts.2.k1",
          kind: "chart",
          context: "An obstruction on the sectional is labeled 1,312 (412).",
          prompt: "How tall is the obstruction, and what is the elevation of its top?",
          choices: [
            "412 ft tall; top at 1,312 ft MSL",
            "1,312 ft tall; top at 412 ft MSL",
            "900 ft tall; top at 1,312 ft MSL",
          ],
          answer: 0,
          explanation:
            "The number in parentheses is the height AGL (412 ft) and the bold number is the top in MSL (1,312 ft). The 900 ft figure is the ground elevation, not the height.",
          subject: "Charts",
          reference: "FAA Aeronautical Chart User's Guide",
        }),
        check({
          id: "uas.charts.2.k2",
          kind: "calc",
          context:
            "A Class B shelf over your site is labeled 100 over 30. The ground elevation at your site is 2,750 ft MSL.",
          prompt: "How high above the ground does Class B begin at your site?",
          choices: ["3,000 ft AGL", "250 ft AGL", "400 ft AGL"],
          answer: 1,
          explanation:
            "The floor is 3,000 ft MSL: 3,000 − 2,750 = 250 ft AGL. Reading the floor as 3,000 ft AGL forgets that chart altitudes are MSL — and a drone at 300 ft AGL here would need a Class B authorization.",
          subject: "Charts",
          reference: "FAA-G-8082-22 Ch. 2",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.charts.f1",
      front: "Class B, C, D and E-surface depictions",
      back: "B: solid blue. C: solid magenta. D: dashed blue. E surface area: dashed magenta.",
    },
    {
      id: "uas.charts.f2",
      front: "Magenta vignette vs. blue vignette",
      back: "Magenta: Class E begins at 700 ft AGL. Blue: Class E begins at 1,200 ft AGL (shaded side).",
    },
    {
      id: "uas.charts.f3",
      front: "Ceiling and floor numbers",
      back: "Hundreds of feet MSL; 40 over 15 means 1,500 to 4,000 ft MSL.",
    },
    {
      id: "uas.charts.f4",
      front: "Obstruction labeled 1,549 (1,149)",
      back: "Top at 1,549 ft MSL; height 1,149 ft AGL.",
    },
    {
      id: "uas.charts.f5",
      front: "Four-digit vs. three-digit MTR numbers",
      back: "Four digits: at or below 1,500 ft AGL. Three digits: one or more segments above 1,500 ft AGL.",
    },
    {
      id: "uas.charts.f6",
      front: "Star (★) after a tower frequency",
      back: "The tower is part-time; check the Chart Supplement for hours and the airspace when it's closed.",
    },
  ],
  quiz: [
    q({
      id: "uas.charts.q1",
      kind: "chart",
      context: "A blue airport symbol has a data block that includes 'CT – 120.2 ★ Ⓒ'.",
      prompt: "What does this tell you?",
      choices: [
        "The tower is part-time, and 120.2 serves as the CTAF when it is closed",
        "The airport has no tower; 120.2 is the UNICOM frequency",
        "The tower operates 24 hours, and 120.2 is the ATIS",
      ],
      answer: 0,
      explanation:
        "CT shows a tower, the star means part-time, and Ⓒ marks the CTAF. A blue symbol with CT means a tower exists, so it isn't a non-towered UNICOM field.",
      subject: "Charts",
      reference: "FAA Aeronautical Chart User's Guide",
    }),
    q({
      id: "uas.charts.q2",
      kind: "chart",
      prompt: "A dashed blue line on a sectional chart marks:",
      choices: ["Class B airspace", "Class D airspace", "A Class E surface area"],
      answer: 1,
      explanation:
        "Dashed blue is Class D. Class B uses solid blue lines, and a Class E surface area uses a dashed magenta line.",
      subject: "Charts",
      reference: "FAA Aeronautical Chart User's Guide",
    }),
    q({
      id: "uas.charts.q3",
      kind: "chart",
      context: "Inside a dashed blue boundary, a box shows [-25].",
      prompt: "What is the ceiling of this airspace?",
      choices: [
        "Up to and including 2,500 ft MSL",
        "2,500 ft AGL",
        "Up to but not including 2,500 ft MSL",
      ],
      answer: 2,
      explanation:
        "The minus sign means up to but not including 2,500 ft MSL, usually because other airspace begins there. Chart altitudes are MSL, not AGL.",
      subject: "Charts",
      reference: "FAA Aeronautical Chart User's Guide",
    }),
    q({
      id: "uas.charts.q4",
      kind: "chart",
      context: "A gray line on the sectional near your site is labeled VR1257.",
      prompt: "What does the route number tell you?",
      choices: [
        "The route is flown at or below 1,500 ft AGL",
        "At least one segment is flown above 1,500 ft AGL",
        "The route is used only above 10,000 ft MSL",
      ],
      answer: 0,
      explanation:
        "Four-digit MTR numbers mean the whole route is at or below 1,500 ft AGL. Three-digit numbers indicate at least one segment above 1,500 ft AGL.",
      subject: "Charts",
      reference: "AIM 3-5-2",
    }),
    q({
      id: "uas.charts.q5",
      kind: "calc",
      context: "The ground elevation at your site is 840 ft MSL. You plan to fly at 400 ft AGL.",
      prompt: "What is your altitude in feet MSL?",
      choices: ["440 ft MSL", "1,240 ft MSL", "1,640 ft MSL"],
      answer: 1,
      explanation:
        "MSL = AGL + ground elevation: 400 + 840 = 1,240 ft MSL. 440 ft subtracts instead of adding.",
      subject: "Charts",
      reference: "FAA-G-8082-22 Ch. 2",
    }),
    q({
      id: "uas.charts.q6",
      kind: "chart",
      context:
        "A quadrangle on the sectional shows a large 2 followed by a smaller 8 (a maximum elevation figure).",
      prompt: "What does this figure represent?",
      choices: [
        "A minimum safe altitude of 280 ft AGL",
        "Class E airspace beginning at 2,800 ft AGL",
        "A figure of 2,800 ft MSL based on the highest known terrain or obstruction in the quadrangle",
      ],
      answer: 2,
      explanation:
        "The MEF is in thousands and hundreds of feet MSL and reflects the highest known feature in the quadrangle. It says nothing about airspace floors.",
      subject: "Charts",
      reference: "FAA Aeronautical Chart User's Guide",
    }),
    q({
      id: "uas.charts.q7",
      kind: "mc",
      prompt: "When coordinates are given, which value comes first?",
      choices: [
        "Latitude, measured north or south of the equator",
        "Longitude, measured east or west of the prime meridian",
        "Whichever value is larger",
      ],
      answer: 0,
      explanation:
        "Latitude is always stated first, then longitude. Longitude measures east or west of the prime meridian.",
      subject: "Navigation",
      reference: "PHAK Ch. 16",
    }),
    q({
      id: "uas.charts.q8",
      kind: "chart",
      context:
        "Your site is inside a solid magenta boundary labeled 42 over SFC around the primary airport.",
      prompt: "What do you need to fly a drone there at 200 ft AGL?",
      choices: [
        "Only a position report on the CTAF",
        "ATC authorization, because it is Class C airspace beginning at the surface",
        "Nothing, because 200 ft AGL is below the Class C floor",
      ],
      answer: 1,
      explanation:
        "Solid magenta with SFC is the Class C surface area, so 107.41 requires ATC authorization. The floor is the surface, so you can't be under it.",
      subject: "Airspace",
      reference: "14 CFR 107.41",
    }),
  ],
  practice: [
    link("/navigation", "Sectional chart reading practice"),
    link("/airports", "Compare chart data with the airport database"),
  ],
};
