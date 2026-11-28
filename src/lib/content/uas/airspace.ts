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

export const airspace: Module = {
  id: "airspace",
  number: 3,
  title: "Airspace & Authorizations",
  summary:
    "How the airspace classes affect drone flights, when and how to get ATC authorization through LAANC or FAADroneZone, and how to handle special use airspace, TFRs and NOTAMs.",
  lessons: [
    {
      id: "uas.airspace.1",
      title: "Airspace Classes Through a Drone Pilot's Eyes",
      minutes: 11,
      objectives: [
        "Describe the general shape of Classes A, B, C, D, E and G",
        "Identify which classes require ATC authorization for a small UAS",
        "Recognize how part-time towers change the airspace at an airport",
      ],
      blocks: [
        h("Controlled and uncontrolled airspace"),
        p(
          "The FAA divides the sky over the United States into classes. Classes A, B, C, D and E are controlled airspace, where air traffic control provides services to aircraft. Class G is uncontrolled airspace. For a drone pilot flying at or below 400 ft, the important question is not the whole layer cake but which class sits at the surface where you launch, and whether that changes between the ground and your planned altitude.",
        ),
        diagram(
          "airspace-classes",
          "Cross-section of US airspace. Notice which classes reach down to the surface where drones fly.",
        ),
        table(
          ["Class", "Typical shape", "What it means for a Part 107 flight"],
          [
            ["A", "18,000 ft MSL up to and including FL600", "Far above any Part 107 operation"],
            [
              "B",
              "Surface to about 10,000 ft MSL around the busiest airports, in layers like an upside-down wedding cake",
              "Authorization required in the surface area, and anywhere a shelf's floor is at or below your altitude",
            ],
            [
              "C",
              "Surface area about 5 NM in radius up to about 4,000 ft above the airport; a shelf out to about 10 NM starting about 1,200 ft above the airport",
              "Authorization required in the surface area; under the shelf you are usually below Class C",
            ],
            [
              "D",
              "Surface to about 2,500 ft above airport elevation around airports with an operating control tower; size tailored to each airport",
              "Authorization required from the surface up",
            ],
            [
              "E",
              "Controlled airspace that isn't A, B, C or D; some begins at the surface around airports, but most begins at 700 or 1,200 ft AGL",
              "Authorization required only in a Class E surface area designated for an airport",
            ],
            [
              "G",
              "Uncontrolled; from the surface up to the overlying Class E",
              "No ATC authorization needed; every other Part 107 rule still applies",
            ],
          ],
        ),
        p(
          "Section 107.41 states the rule plainly: you may not operate in Class B, C or D airspace, or within the lateral boundaries of the surface area of Class E airspace designated for an airport, without prior authorization from ATC. Notice the word surface for Class E. Class E that begins at 700 or 1,200 ft AGL is far above you, so flying in the Class G beneath it needs no authorization.",
        ),
        p(
          "Class B and Class C shelves deserve a careful look. A shelf's floor is published in feet MSL, and the terrain under it varies. Where the ground is high, a Class B or C floor can come down to only a few hundred feet above the surface — and then a drone at 400 ft AGL would be inside it. You will practice this MSL-to-AGL math in the charts module.",
        ),
        caution(
          "When the tower closes",
          "Many Class D airports have part-time towers. When the tower closes, the airspace usually becomes a Class E surface area, which still requires authorization, or Class G, which does not. The Chart Supplement lists tower hours and what the airspace becomes.",
        ),
        h("Class G: uncontrolled but not unregulated"),
        p(
          "Much rural flying happens in Class G airspace, where no ATC authorization is needed. That doesn't make it empty. Crop dusters, medical helicopters, pipeline patrols and aircraft using small airports all fly low in Class G. Section 107.43 also forbids interfering with operations and traffic patterns at any airport, heliport or seaplane base, controlled or not.",
        ),
        tip(
          "Ask the right question",
          "Before every flight ask: what class of airspace is at the surface where I'm launching, and does it change anywhere between the ground and my highest planned altitude?",
        ),
        exercise("airspace-identify", "Identify the airspace at a launch site"),
        check({
          id: "uas.airspace.1.k1",
          kind: "mc",
          prompt: "Under 107.41, ATC authorization is required to fly a small UAS in:",
          choices: [
            "Class G airspace within 5 miles of any airport",
            "Class B, C or D airspace, or the surface area of Class E designated for an airport",
            "Any airspace above 200 ft AGL",
          ],
          answer: 1,
          explanation:
            "107.41 names Class B, C, D and Class E surface areas. Class G requires no authorization, even near an airport, and there is no 200-ft trigger.",
          subject: "Airspace",
          reference: "14 CFR 107.41",
        }),
        check({
          id: "uas.airspace.1.k2",
          kind: "scenario",
          context:
            "You will fly at 300 ft AGL, 7 NM from a Class C airport. You are under the Class C shelf, whose floor is 1,200 ft above the surface at your site. No other controlled airspace reaches the surface there.",
          prompt: "Do you need a Class C authorization?",
          choices: [
            "No, because you are below the shelf's floor and outside the Class C surface area",
            "Yes, because you are within 10 NM of the primary airport",
            "Yes, because all airspace near a Class C airport is Class C",
          ],
          answer: 0,
          explanation:
            "Class C begins at the shelf floor, 1,200 ft above you, so at 300 ft you are in the airspace below it. Distance from the airport alone does not put you in Class C.",
          subject: "Airspace",
          reference: "14 CFR 107.41; AIM 3-2-4",
        }),
      ],
    },
    {
      id: "uas.airspace.2",
      title: "Getting ATC Authorization: LAANC and FAADroneZone",
      minutes: 10,
      objectives: [
        "Read a UAS Facility Map grid to find the altitude the FAA may approve",
        "Request authorization through LAANC or FAADroneZone",
        "Avoid interfering with airport operations under 107.43",
      ],
      blocks: [
        h("Why authorization exists"),
        p(
          "Controlled airspace around airports is where manned aircraft are lowest and busiest: departing, approaching and flying patterns. ATC authorization lets the FAA check that your drone flight will not conflict with that traffic. It is not a formality. An authorization tells you exactly where, how high and when you may fly, and those limits are as binding as any regulation.",
        ),
        h("UAS Facility Maps"),
        p(
          "The FAA publishes UAS Facility Maps that divide the controlled airspace around airports into a grid. Each grid square shows the maximum altitude, in feet AGL, that the FAA may authorize there without further safety review. Values are typically 0, 50, 100, 200, 300 or 400 ft. Squares near runway ends and approach paths have the lowest numbers because that's where manned aircraft are closest to the ground.",
        ),
        table(
          ["Grid value", "What it means"],
          [
            ["400", "The FAA may authorize flight up to 400 ft AGL in that square"],
            [
              "50 to 300",
              "The FAA may authorize flight up to that altitude; higher requests need more review",
            ],
            [
              "0",
              "Not eligible for automatic approval; a request through FAADroneZone needs extra safety justification",
            ],
          ],
        ),
        h("LAANC"),
        p(
          "The Low Altitude Authorization and Notification Capability, or LAANC, is a partnership between the FAA and approved UAS Service Suppliers that offer it through their apps. When you request a flight at or below the facility map altitude at a participating airport, LAANC can approve it in near real time — often within seconds. You enter your location, maximum altitude, start time and duration, and the app returns an approval with a reference code. Some facilities also accept 'further coordination' requests above the grid altitude, which take longer to review.",
        ),
        ol(
          "Open an FAA-approved LAANC app and draw or select your operating area.",
          "Check the facility map altitude for each grid square you will use.",
          "Enter your maximum altitude, date, start time and duration.",
          "Confirm your remote pilot certificate and aircraft registration information.",
          "Submit and save the approval; fly only within its area, altitude and time window.",
          "Check NOTAMs and TFRs separately — an authorization doesn't clear you of them.",
        ),
        h("FAADroneZone requests"),
        p(
          "When LAANC is not available at an airport, when the grid shows 0, or when you need a long-term or complex authorization, apply through FAADroneZone. Your request describes the location, altitude, times and the safety measures you will use. These reviews take considerably longer than LAANC, so submit them well before the job. The same portal is used to request waivers.",
        ),
        h("Airport operations (107.43)"),
        p(
          "Even where no authorization is needed — for example near a small airport in Class G airspace — you may not interfere with operations and traffic patterns at any airport, heliport or seaplane base. Stay clear of the traffic pattern and especially of the approach and departure paths off each runway end. It is good practice to contact the airport manager before flying nearby, and to remember that helicopters may arrive and depart in directions other than the runways.",
        ),
        warning(
          "Authorization doesn't give you right of way",
          "Manned aircraft keep the right of way inside your authorized area. Medical, police and news helicopters often fly very low near airports, hospitals and incident scenes. If one appears, descend and give way immediately.",
        ),
        check({
          id: "uas.airspace.2.k1",
          kind: "chart",
          context:
            "The UAS Facility Map grid square where you want to fly, inside Class D airspace, shows the number 100.",
          prompt: "What is the highest altitude LAANC can approve for you there in near real time?",
          choices: ["400 ft AGL", "100 ft AGL", "100 ft MSL"],
          answer: 1,
          explanation:
            "Facility map values are maximum altitudes in feet AGL that can be approved without further review, so 100 ft AGL. Grid values are not MSL, and 400 ft would need further coordination.",
          subject: "Airspace",
          reference: "AC 107-2A; FAA-G-8082-22 Ch. 2",
        }),
        check({
          id: "uas.airspace.2.k2",
          kind: "mc",
          prompt:
            "Which statement about flying near a small airport in Class G airspace is correct?",
          choices: [
            "No ATC authorization is required, but you must not interfere with the airport's operations or traffic pattern",
            "You need a LAANC authorization to fly within 5 NM",
            "Drones are prohibited within 3 NM of any airport",
          ],
          answer: 0,
          explanation:
            "Class G requires no ATC authorization, but 107.43 still prohibits interfering with any airport's operations. There is no blanket 3-NM or 5-NM ban in Part 107.",
          subject: "Airport Operations",
          reference: "14 CFR 107.43",
        }),
      ],
    },
    {
      id: "uas.airspace.3",
      title: "Special Use Airspace, TFRs and NOTAMs",
      minutes: 11,
      objectives: [
        "Identify the types of special use airspace and what each means for a drone",
        "Recognize other airspace areas such as MTRs, TRSAs and parachute jump areas",
        "Check for TFRs and NOTAMs, including stadium and security restrictions",
      ],
      blocks: [
        h("Special use airspace"),
        p(
          "Special use airspace marks areas where activities must be confined because of their nature, or where aircraft that are not part of those activities face limits. Some types are effectively off-limits, while others are legal to fly in but demand extra care. Under 107.45, you may not operate in a prohibited or restricted area unless you have permission from the using or controlling agency. Charts show most special use airspace with blue or magenta hatched borders and a label.",
        ),
        table(
          ["Type", "Chart label", "What to do as a drone pilot"],
          [
            [
              "Prohibited area",
              "P- and a number (for example P-56 in Washington, DC)",
              "Flight is prohibited for security or national welfare; don't fly there",
            ],
            [
              "Restricted area",
              "R- and a number",
              "Invisible hazards such as artillery, missiles or aerial gunnery; fly only with permission from the using or controlling agency",
            ],
            [
              "Warning area",
              "W- and a number",
              "Similar hazards over international waters beginning 3 NM off the US coast; avoid when active",
            ],
            [
              "Military operations area (MOA)",
              "Name followed by MOA",
              "Separates military training from IFR traffic; not prohibited, but expect fast, low military aircraft when active",
            ],
            [
              "Alert area",
              "A- and a number",
              "High volume of pilot training or unusual aerial activity; legal to fly, but stay extra alert",
            ],
            [
              "Controlled firing area",
              "Not charted",
              "Hazardous activity that is suspended when an aircraft approaches; no action required, but be aware",
            ],
          ],
        ),
        p(
          "National security areas cover sensitive ground facilities, and pilots are asked to avoid them voluntarily; flight there can become temporarily prohibited by NOTAM. The FAA also publishes drone-specific restrictions over certain military bases and other sensitive federal sites under special security instructions (14 CFR 99.7). These show up in LAANC apps and on the FAA's UAS data maps.",
        ),
        h("Other airspace areas"),
        ul(
          "Military training routes (MTRs): corridors where military aircraft fly low and fast, sometimes faster than 250 knots. They are shown as gray lines labeled IR (instrument) or VR (visual).",
          "Terminal radar service areas (TRSAs): airspace around some Class D airports where ATC offers radar service to VFR aircraft. A TRSA does not change the underlying airspace class.",
          "Parachute jump areas: marked with a parachute symbol and listed in the Chart Supplement. Jumpers and jump aircraft can descend right through drone altitudes.",
          "Published VFR routes and flyways around busy airspace, where light aircraft may be concentrated.",
        ),
        h("TFRs and NOTAMs (107.47)"),
        p(
          "Section 107.47 requires remote pilots to comply with temporary flight restrictions issued under 91.137 through 91.145 and with special security instructions under 99.7. TFRs are announced through NOTAMs and can appear with little notice — for a wildfire, a presidential visit or a rocket launch. Check the FAA's TFR list and NOTAM search, your LAANC app, or Flight Service before every flight, and again right before launch.",
        ),
        table(
          ["TFR type", "Rule", "Typical example"],
          [
            ["Disaster or hazard areas", "91.137", "Wildfire, chemical spill, search and rescue"],
            ["Presidential and other VIP movements", "91.141", "A visit by the President"],
            ["Space flight operations", "91.143", "A rocket launch or reentry"],
            ["Aerial demonstrations and major sporting events", "91.145", "An airshow"],
            [
              "Special security instructions",
              "99.7",
              "Washington, DC, Flight Restricted Zone; restrictions over sensitive facilities",
            ],
          ],
        ),
        info(
          "The standing stadium restriction",
          "Drones are prohibited within 3 NM of a qualifying stadium, from the surface up to 3,000 ft AGL, starting 1 hour before the scheduled start until 1 hour after the end of the event. It applies to Major League Baseball, National Football League and NCAA Division I football games at stadiums with 30,000 or more seats, and to major motor speedway events.",
        ),
        warning(
          "If you fly, they can't",
          "When a drone is spotted near a wildfire or other emergency, firefighting and rescue aircraft may be grounded until it leaves. Never fly near an emergency response, even if you can't find a TFR for it yet.",
        ),
        check({
          id: "uas.airspace.3.k1",
          kind: "mc",
          prompt:
            "For a qualifying sporting event, when is the stadium flight restriction in effect?",
          choices: [
            "From 1 hour before the scheduled start until 1 hour after the event ends",
            "Only while the game is being played",
            "From 3 hours before the start until 3 hours after the end",
          ],
          answer: 0,
          explanation:
            "The restriction runs from 1 hour before to 1 hour after the event. It isn't limited to game time, and 3 is the radius in NM, not hours.",
          subject: "Airspace",
          reference: "14 CFR 107.47; FAA-G-8082-22 Ch. 2",
        }),
        check({
          id: "uas.airspace.3.k2",
          kind: "mc",
          prompt: "An active MOA covers your work site. Which statement is correct?",
          choices: [
            "Drone flights are prohibited whenever the MOA is active",
            "You may fly, but should use extra vigilance for fast, low-flying military aircraft",
            "You need written permission from the controlling agency under 107.45",
          ],
          answer: 1,
          explanation:
            "MOAs are not prohibited airspace, but military training can bring fast traffic down low. The 107.45 permission requirement applies to prohibited and restricted areas, not MOAs.",
          subject: "Airspace",
          reference: "AIM 3-4-5",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.airspace.f1",
      front: "Airspace that requires ATC authorization (107.41)",
      back: "Class B, C, D and the surface area of Class E designated for an airport.",
    },
    {
      id: "uas.airspace.f2",
      front: "LAANC",
      back: "Low Altitude Authorization and Notification Capability: near-real-time authorization at or below UAS Facility Map altitudes through FAA-approved apps.",
    },
    {
      id: "uas.airspace.f3",
      front: "UAS Facility Map grid value",
      back: "The highest altitude (ft AGL) the FAA may authorize in that square without further review; 0 means no automatic approval.",
    },
    {
      id: "uas.airspace.f4",
      front: "Stadium flight restriction",
      back: "3 NM radius, surface to 3,000 ft AGL, from 1 hour before to 1 hour after the event.",
    },
    {
      id: "uas.airspace.f5",
      front: "Prohibited vs. restricted area",
      back: "Prohibited (P-): flight not allowed. Restricted (R-): invisible hazards; permission from the using or controlling agency required (107.45).",
    },
    {
      id: "uas.airspace.f6",
      front: "107.47 flight restrictions",
      back: "Comply with TFRs and NOTAMs issued under 91.137–91.145 and special security instructions under 99.7.",
    },
  ],
  quiz: [
    q({
      id: "uas.airspace.q1",
      kind: "mc",
      prompt: "Which airspace requires ATC authorization for a small UAS under 107.41?",
      choices: ["Class G", "Class E beginning at 700 ft AGL", "Class D"],
      answer: 2,
      explanation:
        "Class D is on the 107.41 list. Class G is uncontrolled, and Class E beginning at 700 ft AGL is above Part 107 altitudes — only Class E surface areas need authorization.",
      subject: "Airspace",
      reference: "14 CFR 107.41",
    }),
    q({
      id: "uas.airspace.q2",
      kind: "mc",
      prompt: "What are the typical vertical limits of Class D airspace?",
      choices: [
        "Surface to about 2,500 ft above the airport elevation",
        "Surface to 10,000 ft MSL",
        "1,200 ft AGL to 18,000 ft MSL",
      ],
      answer: 0,
      explanation:
        "Class D normally extends from the surface to about 2,500 ft above the airport. Surface to 10,000 ft MSL describes typical Class B.",
      subject: "Airspace",
      reference: "AIM 3-2-5",
    }),
    q({
      id: "uas.airspace.q3",
      kind: "mc",
      prompt: "What does a warning area on a chart indicate?",
      choices: [
        "An area of high-volume pilot training over land",
        "Airspace over international waters, beginning 3 NM off the US coast, that may contain hazardous activity",
        "Airspace where flight is always prohibited",
      ],
      answer: 1,
      explanation:
        "Warning areas are offshore airspace with restricted-area-type hazards. High-volume training is an alert area, and prohibited flight is a prohibited area.",
      subject: "Airspace",
      reference: "AIM 3-4-4",
    }),
    q({
      id: "uas.airspace.q4",
      kind: "scenario",
      context: "You receive a LAANC authorization to fly up to 200 ft AGL in Class D airspace.",
      prompt: "Which statement is correct?",
      choices: [
        "You must still check NOTAMs and TFRs and give way to manned aircraft",
        "You may climb to 400 ft AGL if conditions are good",
        "Manned aircraft must now remain clear of your operating area",
      ],
      answer: 0,
      explanation:
        "An authorization covers only the airspace class; NOTAMs, TFRs and right-of-way rules still apply. Its 200-ft limit is binding, and it gives you no priority over manned aircraft.",
      subject: "Airspace",
      reference: "14 CFR 107.37, 107.41, 107.47",
    }),
    q({
      id: "uas.airspace.q5",
      kind: "mc",
      prompt: "Under 107.45, you may fly a small UAS in a restricted area:",
      choices: [
        "If you stay below 400 ft AGL",
        "Whenever the area is not shown on your app",
        "Only with permission from the using or controlling agency",
      ],
      answer: 2,
      explanation:
        "107.45 requires permission from the using or controlling agency for prohibited and restricted areas. Staying below 400 ft AGL creates no exception.",
      subject: "Airspace",
      reference: "14 CFR 107.45",
    }),
    q({
      id: "uas.airspace.q6",
      kind: "mc",
      prompt: "Which class of airspace is uncontrolled?",
      choices: ["Class E", "Class G", "Class A"],
      answer: 1,
      explanation:
        "Class G is the only uncontrolled class. Class E is controlled even though it often begins well above the ground.",
      subject: "Airspace",
      reference: "AIM 3-3-1",
    }),
    q({
      id: "uas.airspace.q7",
      kind: "mc",
      prompt: "What is the purpose of a military operations area (MOA)?",
      choices: [
        "To separate certain military training activities from IFR traffic",
        "To prohibit all civil flight in the area",
        "To mark the boundary of an air defense zone",
      ],
      answer: 0,
      explanation:
        "MOAs separate military training from IFR traffic. They do not prohibit civil flight; drone and VFR pilots may fly there but should be very alert.",
      subject: "Airspace",
      reference: "AIM 3-4-5",
    }),
    q({
      id: "uas.airspace.q8",
      kind: "mc",
      prompt: "What altitudes does the standing stadium flight restriction cover?",
      choices: ["Surface to 1,000 ft AGL", "Surface to 18,000 ft MSL", "Surface to 3,000 ft AGL"],
      answer: 2,
      explanation:
        "The stadium restriction covers the surface up to 3,000 ft AGL within 3 NM. A 1,000-ft ceiling is too low.",
      subject: "Airspace",
      reference: "14 CFR 107.47; FAA-G-8082-22 Ch. 2",
    }),
  ],
  practice: [
    link("/navigation", "Sectional chart reading practice"),
    link("/airports", "Look up an airport's airspace and frequencies"),
  ],
};
