import type { Module } from "../types";
import { caution, check, diagram, exercise, h, link, p, q, table, tip, ul } from "../builders";

export const airportRadio: Module = {
  id: "airport-radio",
  number: 7,
  title: "Airport Operations & Radio",
  summary:
    "Traffic patterns, runway numbers and markings, wind indicators, CTAF and UNICOM, the phonetic alphabet, and how to listen for manned aircraft and give them the right of way.",
  lessons: [
    {
      id: "uas.airport-radio.1",
      title: "Traffic Patterns, Runways and Airport Markings",
      minutes: 11,
      objectives: [
        "Name the legs of a standard traffic pattern and typical pattern altitudes",
        "Determine runway direction from runway numbers",
        "Interpret runway markings, wind indicators and the segmented circle",
      ],
      blocks: [
        h("Why drone pilots study airports"),
        p(
          "Most manned aircraft fly lowest within a few miles of an airport, right where many drone jobs happen. If you know where airplanes and helicopters will be as they take off, circle and land, you can plan your flight to stay out of their way. Section 107.43 forbids interfering with operations and traffic patterns at any airport, heliport or seaplane base, and that applies in Class G airspace as much as in controlled airspace. You also need to understand airport layouts for the knowledge test, which includes airport diagrams and position-report questions.",
        ),
        h("The traffic pattern"),
        p(
          "At non-towered airports, airplanes follow a standard rectangular traffic pattern so everyone knows where to look. Turns are to the left unless the airport publishes right traffic, which is shown on the segmented circle and in the Chart Supplement, or by 'RP' and the runway numbers on the sectional. Light airplanes commonly fly the pattern at about 1,000 ft AGL, and larger or faster aircraft often fly higher. Arriving pilots usually enter at a 45° angle to the downwind leg at pattern altitude.",
        ),
        diagram(
          "traffic-pattern",
          "A standard left-hand traffic pattern with a 45° entry to downwind.",
        ),
        table(
          ["Leg", "Description"],
          [
            ["Departure", "Straight out along the extended runway centerline after takeoff"],
            ["Crosswind", "Flown at a right angle to the runway, off its departure end"],
            [
              "Downwind",
              "Parallel to the runway, in the opposite direction of landing, at pattern altitude",
            ],
            ["Base", "At a right angle to the runway, beyond the approach end, usually descending"],
            ["Final", "Lined up with the runway on the extended centerline, descending to land"],
            [
              "Upwind",
              "Parallel to the landing runway, in the direction of landing (for example, after a go-around)",
            ],
          ],
        ),
        caution(
          "Approach and departure paths are at drone altitudes",
          "An airplane on final approach may be only a few hundred feet up a mile or more from the runway. Never fly along an extended runway centerline near an airport, and keep clear of base and final legs.",
        ),
        h("Runway numbers"),
        p(
          "A runway's number is its magnetic heading rounded to the nearest 10°, with the last zero dropped. A runway pointing 268° magnetic is Runway 27, and its opposite end, pointing about 090°, is Runway 9. The two ends always differ by 18 (180°). Parallel runways add L, C or R for left, center and right, as seen by a pilot looking down the runway in the direction of travel.",
        ),
        h("Runway markings and wind indicators"),
        diagram(
          "runway-markings",
          "Runway designators, centerline, threshold, displaced threshold and hold-short markings.",
        ),
        ul(
          "Runway designator: the large number (and letter, if any) at each end of the runway.",
          "Centerline: a line of white dashes down the middle of the runway.",
          "Threshold markings: white stripes showing where the usable landing area begins.",
          "Displaced threshold: white arrows leading to a white bar. The arrowed area may be used for taxi and takeoff, and by aircraft landing from the opposite direction for rollout, but not for touchdown.",
          "Yellow chevrons: a blast pad or stopway that is not to be used for taxi, takeoff or landing.",
          "X markings on a runway: the runway is closed.",
          "Hold-short lines: two solid and two dashed yellow lines across a taxiway; aircraft on the solid-line side must stop before crossing.",
        ),
        p(
          "Many airports have a segmented circle near the runways. In or near it you'll find a wind indicator, landing strip indicators showing how the runways are aligned, and L-shaped traffic pattern indicators that show the direction of the turn onto final for each runway. A wind sock stretches out downwind, so its large open end faces the direction the wind is coming from; a fully extended sock means strong wind, roughly 15 knots or more. A tetrahedron points its small end into the wind, which is the direction of landing.",
        ),
        check({
          id: "uas.airport-radio.1.k1",
          kind: "mc",
          prompt: "An airplane landing on Runway 27 is heading approximately:",
          choices: ["027° magnetic", "270° true", "270° magnetic"],
          answer: 2,
          explanation:
            "Runway numbers come from the magnetic heading with the last zero dropped, so Runway 27 is about 270° magnetic. Runway numbers are not based on true north.",
          subject: "Airport Operations",
          reference: "AIM 2-3-3; FAA-G-8082-22 Ch. 12",
        }),
        check({
          id: "uas.airport-radio.1.k2",
          kind: "mc",
          prompt: "What do L-shaped traffic pattern indicators next to a segmented circle show?",
          choices: [
            "The direction of the turn onto final for each runway",
            "The location of the fuel pumps",
            "The wind direction and speed",
          ],
          answer: 0,
          explanation:
            "Traffic pattern indicators show whether a runway uses left or right traffic by showing the base-to-final turn. Wind is shown by the wind sock or tetrahedron.",
          subject: "Airport Operations",
          reference: "AIM 4-3-4",
        }),
      ],
    },
    {
      id: "uas.airport-radio.2",
      title: "Listening to the Radio and Sharing the Sky",
      minutes: 11,
      objectives: [
        "Use the phonetic alphabet and aviation number pronunciation",
        "Find and monitor the CTAF or UNICOM frequency at a non-towered airport",
        "Interpret common position reports and give way to manned aircraft",
      ],
      blocks: [
        h("Why listen?"),
        p(
          "Part 107 doesn't require a radio, but listening to local traffic is one of the best ways to know what's coming before you can see it. An inexpensive handheld aviation-band receiver or transceiver lets you hear pilots announcing where they are and what they plan to do. Transmitting on aviation frequencies from the ground generally requires proper FCC licensing and a good reason, so most remote pilots listen only. When coordination is needed, a phone call to the airport manager or ATC facility before the flight is usually the better choice.",
        ),
        h("CTAF, UNICOM and MULTICOM"),
        p(
          "At an airport without an operating control tower, pilots announce their own positions on the Common Traffic Advisory Frequency (CTAF). The CTAF is marked with Ⓒ in the sectional data block and is listed in the Chart Supplement. Often it is the airport's UNICOM frequency, a non-government station usually run by the fixed-base operator. Where there is no tower, Flight Service station or UNICOM, pilots use MULTICOM, 122.9 MHz, and at a part-time tower airport the tower frequency usually becomes the CTAF when the tower closes.",
        ),
        h("Phonetic alphabet and numbers"),
        table(
          ["Letter", "Word", "Letter", "Word"],
          [
            ["A", "Alfa", "N", "November"],
            ["B", "Bravo", "O", "Oscar"],
            ["C", "Charlie", "P", "Papa"],
            ["D", "Delta", "Q", "Quebec"],
            ["E", "Echo", "R", "Romeo"],
            ["F", "Foxtrot", "S", "Sierra"],
            ["G", "Golf", "T", "Tango"],
            ["H", "Hotel", "U", "Uniform"],
            ["I", "India", "V", "Victor"],
            ["J", "Juliett", "W", "Whiskey"],
            ["K", "Kilo", "X", "X-ray"],
            ["L", "Lima", "Y", "Yankee"],
            ["M", "Mike", "Z", "Zulu"],
          ],
        ),
        ul(
          "Numbers are spoken digit by digit, with a few special pronunciations: 3 is 'tree', 4 is 'fower', 5 is 'fife' and 9 is 'niner'.",
          "Runways and headings are spoken as digits: Runway 27 is 'runway two seven'.",
          "Altitudes use thousands and hundreds: 4,500 ft is 'four thousand five hundred'.",
          "Frequencies are spoken with 'point': 122.8 is 'one two two point eight'.",
          "Times are given in UTC as four digits: 1430Z is 'one four three zero Zulu'.",
        ),
        h("Decoding position reports"),
        p(
          "A typical self-announcement follows a simple pattern: the airport name, who is calling, where they are, what they intend to do, and the airport name again. For example: 'Riverbend traffic, Skyhawk two three four five Lima, left downwind runway two seven, full stop, Riverbend.' Learn to turn calls like this into a picture of where the aircraft is and where it is going next. The table assumes standard left traffic for Runway 27.",
        ),
        table(
          ["Call you hear", "Where the aircraft is", "What it means for you"],
          [
            [
              "“Five miles south, inbound to land runway two seven, will enter left downwind on the forty-five”",
              "About 5 NM south of the airport, heading toward it",
              "It will soon cross the area south of the field to join downwind",
            ],
            [
              "“Left downwind runway two seven”",
              "South of the runway, flying east (about 090°) at pattern altitude",
              "Next it turns north onto base, east of the airport",
            ],
            [
              "“Left base runway two seven”",
              "East of the airport, flying north and descending",
              "Low and slow; close to drone altitudes",
            ],
            [
              "“Final runway two seven”",
              "On the extended centerline east of the field, descending",
              "Stay clear of the entire approach path",
            ],
            [
              "“Departing runway two seven, northbound departure”",
              "Climbing out west of the field, then turning north",
              "Watch the area northwest of the airport",
            ],
          ],
        ),
        exercise("radio-phraseology", "Build and decode common radio calls"),
        h("Giving way to manned aircraft"),
        p(
          "Under 107.37 your drone must yield to every manned aircraft, and the other pilot will very rarely see you. If you see or hear traffic heading your way, descend and move away from its path right away. Keep in mind that helicopters don't always follow airplane patterns, and that some aircraft legally fly without radios at non-towered airports. Hearing nothing on the CTAF doesn't mean the sky is empty — your eyes, and your VO's, remain the main way to spot traffic.",
        ),
        tip(
          "Plan your escape before launch",
          "Before you fly near an airport, note where the pattern and approach paths are relative to your site, agree on a short 'traffic' callout with your VO, and choose a safe area where you can quickly descend and hold low.",
        ),
        check({
          id: "uas.airport-radio.2.k1",
          kind: "mc",
          prompt: "Which phonetic word represents the letter J?",
          choices: ["Juliett", "Jackson", "Jupiter"],
          answer: 0,
          explanation:
            "The ICAO phonetic alphabet uses Juliett for J. The other words aren't part of the standard alphabet.",
          subject: "Radio & ATC",
          reference: "AIM 4-2-7",
        }),
        check({
          id: "uas.airport-radio.2.k2",
          kind: "scenario",
          context:
            "You are flying 1 mile south of a non-towered airport. You hear: 'Left downwind runway two seven.' The airport uses standard left traffic.",
          prompt: "Where should you expect to see the aircraft?",
          choices: [
            "North of the airport, flying west",
            "South of the airport, flying east — close to your location",
            "East of the airport, on final approach",
          ],
          answer: 1,
          explanation:
            "Left traffic for Runway 27 puts the downwind leg south of the runway, flying east. North of the field would only be correct for right traffic.",
          subject: "Airport Operations",
          reference: "AIM 4-3-3; FAA-G-8082-22 Ch. 8",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.airport-radio.f1",
      front: "Standard traffic pattern direction",
      back: "Left turns, unless right traffic is indicated (segmented circle, Chart Supplement or 'RP' on the chart).",
    },
    {
      id: "uas.airport-radio.f2",
      front: "How runways are numbered",
      back: "Magnetic heading rounded to the nearest 10°, last zero dropped; Runway 27 ≈ 270° magnetic.",
    },
    {
      id: "uas.airport-radio.f3",
      front: "CTAF",
      back: "Common Traffic Advisory Frequency for self-announced position reports at non-towered airports (marked Ⓒ).",
    },
    {
      id: "uas.airport-radio.f4",
      front: "MULTICOM frequency",
      back: "122.9 MHz, used where there is no tower, Flight Service station or UNICOM.",
    },
    {
      id: "uas.airport-radio.f5",
      front: "Displaced threshold",
      back: "White arrows: usable for taxi, takeoff and landing rollout from the opposite direction, but not for touchdown.",
    },
    {
      id: "uas.airport-radio.f6",
      front: "Radio pronunciation of 3, 4, 5 and 9",
      back: "Tree, fower, fife, niner.",
    },
  ],
  quiz: [
    q({
      id: "uas.airport-radio.q1",
      kind: "mc",
      prompt:
        "Which leg of the traffic pattern is flown parallel to the landing runway, in the opposite direction of landing?",
      choices: ["Base", "Downwind", "Crosswind"],
      answer: 1,
      explanation:
        "The downwind leg runs parallel to the runway, opposite the landing direction. Base and crosswind are flown at right angles to the runway.",
      subject: "Airport Operations",
      reference: "AIM 4-3-3; FAA-G-8082-22 Ch. 12",
    }),
    q({
      id: "uas.airport-radio.q2",
      kind: "mc",
      prompt: "What is the designation of the opposite end of Runway 18?",
      choices: ["Runway 9", "Runway 36", "Runway 27"],
      answer: 1,
      explanation:
        "The two ends of a runway differ by 180°, so 18 plus 18 is Runway 36. Runway 9 would be at a right angle to Runway 18.",
      subject: "Airport Operations",
      reference: "AIM 2-3-3",
    }),
    q({
      id: "uas.airport-radio.q3",
      kind: "mc",
      prompt:
        "Which frequency do pilots generally use to self-announce their positions at a non-towered airport?",
      choices: ["ATIS", "Ground control", "CTAF"],
      answer: 2,
      explanation:
        "The CTAF is used for self-announced position reports at non-towered airports. ATIS is a recorded broadcast, and ground control exists only at towered airports.",
      subject: "Radio & ATC",
      reference: "AIM 4-1-9; FAA-G-8082-22 Ch. 8",
    }),
    q({
      id: "uas.airport-radio.q4",
      kind: "scenario",
      context:
        "You hear: 'Riverbend traffic, Cherokee four four two Tango, right base runway three six, Riverbend.'",
      prompt: "Where is the aircraft?",
      choices: [
        "South of the airport, flying west and descending toward final",
        "North of the airport, flying east",
        "Directly over the runway at pattern altitude",
      ],
      answer: 0,
      explanation:
        "Runway 36 lands to the north, so its approach end is the south end, and right traffic places the downwind on the east side heading south. The right turn onto base puts the airplane south of the field, flying west toward final. North of the field would be the departure end.",
      subject: "Airport Operations",
      reference: "AIM 4-3-3; FAA-G-8082-22 Ch. 8",
    }),
    q({
      id: "uas.airport-radio.q5",
      kind: "mc",
      prompt: "How is an altitude of 4,500 ft spoken on the radio?",
      choices: ["Forty-five hundred", "Four thousand five hundred", "Four five zero zero"],
      answer: 1,
      explanation:
        "Altitudes are spoken in thousands and hundreds: 'four thousand five hundred.' Digit-by-digit pronunciation is used for runways, headings and frequencies.",
      subject: "Radio & ATC",
      reference: "AIM 4-2-9",
    }),
    q({
      id: "uas.airport-radio.q6",
      kind: "mc",
      prompt: "Under 107.37, when a manned aircraft approaches your operating area:",
      choices: [
        "The manned aircraft must yield because your drone was there first",
        "You may continue as long as you have a LAANC authorization",
        "You must yield and may not pass over, under or ahead of it unless well clear",
      ],
      answer: 2,
      explanation:
        "A small UAS must yield to all manned aircraft. Being there first or holding an authorization gives you no right of way.",
      subject: "Regulations",
      reference: "14 CFR 107.37",
    }),
    q({
      id: "uas.airport-radio.q7",
      kind: "mc",
      prompt: "A wind sock shows the wind is blowing from the direction that:",
      choices: ["The large open end faces", "The narrow tail points", "The active runway points"],
      answer: 0,
      explanation:
        "Wind enters the large open end and pushes the sock downwind, so the tail points away from the wind. The runway in use doesn't directly tell you the wind direction.",
      subject: "Airport Operations",
      reference: "AIM 4-3-4; FAA-G-8082-22 Ch. 12",
    }),
    q({
      id: "uas.airport-radio.q8",
      kind: "mc",
      prompt: "When a part-time control tower closes, pilots generally use the tower frequency as:",
      choices: ["An emergency-only frequency", "The ATIS frequency", "The CTAF"],
      answer: 2,
      explanation:
        "At part-time tower airports, the tower frequency typically becomes the CTAF when the tower is closed. The Chart Supplement confirms the details.",
      subject: "Radio & ATC",
      reference: "AIM 4-1-9",
    }),
  ],
  practice: [
    link("/atc", "Practice radio phraseology in the ATC simulator"),
    link("/airports", "Look up runways and CTAF frequencies"),
  ],
};
