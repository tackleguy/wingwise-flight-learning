import type { Module } from "../types";
import { caution, check, h, info, link, ol, p, q, table, tip, ul, warning } from "../builders";

export const operatingRules: Module = {
  id: "operating-rules",
  number: 2,
  title: "Operating Rules",
  summary:
    "The Part 107 flight limits, visual line of sight, right of way, prohibited conduct, alcohol rules, night and twilight flight, operations over people, preflight duties, emergencies and waivers.",
  lessons: [
    {
      id: "uas.operating-rules.1",
      title: "Flight Limits, Line of Sight and Right of Way",
      minutes: 11,
      objectives: [
        "State the 107.51 speed, altitude, visibility and cloud-clearance limits",
        "Explain visual line of sight and how a visual observer may help",
        "Apply the right-of-way and one-aircraft-at-a-time rules",
      ],
      blocks: [
        h("The operating limitations (107.51)"),
        p(
          "Section 107.51 sets four hard limits that apply to every Part 107 flight unless you hold a waiver. They cover how fast you fly, how high you fly, how far you must be able to see, and how far you must stay from clouds. Together they keep drones low, slow and in conditions where you and manned pilots can see each other. Memorize them — they show up on the knowledge test and in nearly every flight decision you will make.",
        ),
        table(
          ["Limit", "Value", "Notes"],
          [
            [
              "Speed",
              "87 knots (100 mph) groundspeed",
              "Groundspeed, not airspeed — a tailwind counts against you",
            ],
            [
              "Altitude",
              "400 ft AGL",
              "Higher only when within a 400-ft radius of a structure, and no more than 400 ft above its top",
            ],
            ["Flight visibility", "At least 3 statute miles", "As seen from the control station"],
            ["Distance below clouds", "At least 500 ft", "Measured from the cloud base"],
            ["Horizontal distance from clouds", "At least 2,000 ft", "In any direction"],
          ],
        ),
        p(
          "The structure exception lets you inspect tall objects. If a tower is 300 ft tall, you may fly up to 700 ft AGL as long as you stay within 400 ft of it horizontally. The exception only changes the altitude limit; it does not change airspace rules. If the airspace above or around the structure is controlled, you still need ATC authorization for every foot you climb.",
        ),
        tip(
          "Subtract 500 from the cloud base",
          "Your highest legal altitude is the lower of 400 ft AGL and the cloud base minus 500 ft. With a ceiling of 700 ft AGL, that's 200 ft AGL.",
        ),
        caution(
          "Speed is groundspeed",
          "A fixed-wing drone flying at 75 knots of airspeed with a 20-knot tailwind has a groundspeed of 95 knots — over the limit. Most camera multirotors can't fly that fast, but some fixed-wing and racing drones can.",
        ),
        h("Visual line of sight (107.31)"),
        p(
          "You must be able to see the aircraft with your own eyes throughout the flight. Corrective lenses such as glasses or contacts are allowed, but binoculars, telescopes, first-person-view goggles and the camera feed on your screen are not. With that unaided vision, you must be able to know where the aircraft is, determine its attitude, altitude and direction, watch the airspace for other traffic and hazards, and be sure it is not endangering anyone's life or property.",
        ),
        p(
          "Everyone on the crew must be positioned so they could see the aircraft, but at any moment the actual watching can be done either by the remote PIC and the person manipulating the controls, or by a visual observer. That means that if a VO keeps unaided eyes on the drone, the remote PIC may look down at the screen, adjust the camera, or even fly with FPV goggles. Without a VO, the person flying must keep the aircraft in sight personally.",
        ),
        h("Visual observers and one aircraft at a time"),
        ul(
          "A VO is optional and needs no certificate, but the remote PIC must make sure the VO can see the aircraft as 107.31 requires.",
          "The remote PIC, the person manipulating the controls and the VO must maintain effective communication with each other at all times (107.33).",
          "The whole crew coordinates to scan the airspace and keep track of the aircraft's position by direct observation.",
          "No one may act as remote PIC or VO for more than one unmanned aircraft at the same time (107.35).",
        ),
        h("Right of way and moving vehicles"),
        p(
          "Under 107.37, a small UAS must yield the right of way to all aircraft, airborne vehicles, and launch and reentry vehicles. Yielding means giving way; you may not pass over, under or ahead of the other aircraft unless you are well clear. You also may not fly so close to another aircraft that you create a collision hazard. In practice, when you see or hear manned traffic, descend and move away — the other pilot probably cannot see your drone at all.",
        ),
        check({
          id: "uas.operating-rules.1.k1",
          kind: "calc",
          context: "The reported cloud base at your site is 800 ft AGL.",
          prompt:
            "What is the highest altitude you may fly while meeting Part 107 cloud clearance?",
          choices: ["300 ft AGL", "400 ft AGL", "500 ft AGL"],
          answer: 0,
          explanation:
            "You must stay at least 500 ft below clouds: 800 − 500 = 300 ft AGL. The normal 400-ft limit does not help when the clouds are low.",
          subject: "Regulations",
          reference: "14 CFR 107.51(d)",
        }),
        check({
          id: "uas.operating-rules.1.k2",
          kind: "mc",
          prompt: "Which of these meets the visual line-of-sight requirement?",
          choices: [
            "Watching the live video feed on the controller",
            "Tracking the aircraft through binoculars",
            "Seeing the aircraft directly while wearing prescription glasses",
          ],
          answer: 2,
          explanation:
            "Corrective lenses are the only vision aid allowed for VLOS. Video feeds and binoculars do not count as unaided vision.",
          subject: "Regulations",
          reference: "14 CFR 107.31",
        }),
      ],
    },
    {
      id: "uas.operating-rules.2",
      title: "Prohibited Conduct, Alcohol and Drugs, and Night Flight",
      minutes: 10,
      objectives: [
        "Recognize careless or reckless operation and the rules on dropping objects, hazardous materials and moving vehicles",
        "Apply the alcohol and drug rules of 91.17 to every member of the crew",
        "Meet the requirements for civil twilight and night operations",
      ],
      blocks: [
        h("Hazardous operation (107.23)"),
        p(
          "No one may operate a small UAS in a careless or reckless manner that endangers the life or property of another. Examples include flying low over a crowd just to get a dramatic shot, buzzing people or animals, or launching an aircraft you know is damaged. Section 107.23 also says you may not allow an object to be dropped from the aircraft in a way that creates an undue hazard to people or property. Dropping something is not banned outright, but the drop must be planned so nobody and nothing on the ground is put at risk.",
        ),
        table(
          ["Rule", "What it says", "Waivable?"],
          [
            [
              "107.23(a) Careless or reckless",
              "No operation that endangers the life or property of another",
              "No",
            ],
            [
              "107.23(b) Dropping objects",
              "No dropping objects in a way that creates an undue hazard",
              "No",
            ],
            [
              "107.36 Hazardous materials",
              "A small UAS may not carry hazardous materials as defined by the Department of Transportation",
              "No",
            ],
            [
              "107.25 Moving vehicles",
              "No operation from a moving aircraft; from a moving land or water vehicle only over a sparsely populated area, and not while carrying another person's property for compensation or hire",
              "Yes",
            ],
          ],
        ),
        p(
          "Hazardous materials include things like fuels, explosives, compressed gases and many chemicals. Operations such as spraying crops have their own rules and approvals beyond Part 107. The moving-vehicle rule matters for jobs like filming from a boat or a truck: it is legal only over sparsely populated areas, and a waiver is needed for anything else.",
        ),
        h("Alcohol and drugs (107.27)"),
        p(
          "Section 107.27 applies the manned-aviation rules of 91.17 and 91.19 to the remote PIC, the person manipulating the controls and the visual observer. None of them may act as a crew member within 8 hours after drinking any alcohol, while under the influence of alcohol, with a blood or breath alcohol concentration of 0.04 percent or more, or while using any drug that affects their faculties in a way contrary to safety. Section 91.19 also prohibits knowingly carrying illegal drugs on an aircraft, except as authorized by law.",
        ),
        warning(
          "Eight hours is the minimum, not the goal",
          "You can still be impaired, or over 0.04 percent, more than 8 hours after a heavy night of drinking, and hangover effects degrade judgment too. Nothing speeds up the process — not coffee, food or exercise. Only time removes alcohol from your body.",
        ),
        h("Daylight, civil twilight and night (107.29)"),
        p(
          "Since the 2021 amendments, Part 107 allows routine night flight without a waiver if two conditions are met. First, the remote PIC must have passed the initial knowledge test, or completed the FAA's current initial or recurrent training, after April 6, 2021, because that material covers night operations. Second, the aircraft must have lighted anti-collision lighting visible for at least 3 statute miles, with a flash rate sufficient to avoid a collision. The same lighting is required during civil twilight.",
        ),
        table(
          ["Period", "Definition (outside Alaska)", "Requirement"],
          [
            ["Daylight", "Official sunrise to official sunset", "No special lighting required"],
            [
              "Civil twilight",
              "30 minutes before official sunrise until sunrise, and official sunset until 30 minutes after",
              "Lighted anti-collision lighting visible for at least 3 SM",
            ],
            [
              "Night",
              "The time between the end of evening civil twilight and the beginning of morning civil twilight",
              "Anti-collision lighting visible for at least 3 SM, plus the post-April 2021 test or training",
            ],
          ],
        ),
        tip(
          "Dim the light, never turn it off",
          "The remote PIC may reduce the intensity of the anti-collision lighting if conditions make that safer, but may not extinguish it. Part 107 does not require position lights — the anti-collision light is the requirement.",
        ),
        caution(
          "Night illusions affect drone pilots too",
          "In the dark it is hard to judge a drone's distance and orientation, and a single light stared at against a black sky can appear to move (autokinesis). Survey the site in daylight to find wires and obstacles, keep the drone closer than you would by day, and use a visual observer.",
        ),
        check({
          id: "uas.operating-rules.2.k1",
          kind: "mc",
          prompt: "What is required to fly a small UAS at night under Part 107 without a waiver?",
          choices: [
            "Anti-collision lighting visible for at least 3 SM, and knowledge test or training completed after April 6, 2021",
            "Position lights visible for 1 SM, and a visual observer",
            "A night waiver issued under 107.205",
          ],
          answer: 0,
          explanation:
            "107.29 allows night flight with 3-SM anti-collision lighting and updated knowledge or training. Position lights are not the requirement, and a waiver is no longer needed for routine night flight.",
          subject: "Night Operations",
          reference: "14 CFR 107.29",
        }),
        check({
          id: "uas.operating-rules.2.k2",
          kind: "scenario",
          context: "Your visual observer had a beer 6 hours before the planned flight.",
          prompt: "May she act as your VO?",
          choices: [
            "Yes, because the 8-hour rule applies only to the remote PIC",
            "No, because 107.27 applies the 8-hour rule of 91.17 to visual observers too",
            "Yes, as long as her blood alcohol is below 0.04 percent",
          ],
          answer: 1,
          explanation:
            "107.27 covers the remote PIC, the person manipulating the controls and the VO. Being under 0.04 percent does not cancel the separate 8-hour rule.",
          subject: "Regulations",
          reference: "14 CFR 107.27; 14 CFR 91.17",
        }),
      ],
    },
    {
      id: "uas.operating-rules.3",
      title: "Operations Over People, Preflight Duties, Emergencies and Waivers",
      minutes: 12,
      objectives: [
        "Describe when you may fly over people and the four operating categories",
        "List the remote PIC's responsibilities and preflight duties under 107.19 and 107.49",
        "Explain emergency deviation authority and how waivers work",
      ],
      blocks: [
        h("Flying over people (107.39)"),
        p(
          "As a starting point, you may not fly a small UAS over a human being. There are three ways around that rule. You may fly over people who are directly participating in the operation, such as your crew. You may fly over people who are under a covered structure or inside a stationary vehicle that can reasonably protect them from a falling drone. Or your aircraft and operation can meet one of the four operating categories added in 2021.",
        ),
        table(
          ["Category", "Who qualifies", "Key operating limits"],
          [
            [
              "Category 1",
              "Weighs 0.55 lb (250 g) or less on takeoff and throughout the flight, including everything on board or attached",
              "No sustained flight over open-air assemblies unless the drone meets Remote ID",
            ],
            [
              "Category 2",
              "Would cause less injury than a rigid object transferring 11 ft-lb of kinetic energy; no exposed rotating parts that could lacerate skin; no safety defects; manufacturer's FAA-accepted declaration of compliance and label",
              "Sustained flight over open-air assemblies only with Remote ID",
            ],
            [
              "Category 3",
              "Same as Category 2, but with a 25 ft-lb kinetic energy limit",
              "Never over open-air assemblies; over people only inside a closed- or restricted-access site where everyone has been told a drone may fly overhead, or with no sustained flight over people who are not participating or protected",
            ],
            [
              "Category 4",
              "Holds an airworthiness certificate issued under Part 21",
              "Fly within the operating limitations of its approved flight manual; sustained flight over open-air assemblies only with Remote ID",
            ],
          ],
        ),
        p(
          "Two phrases matter here. Sustained flight means hovering over people or flying back and forth above them, as opposed to briefly passing over on the way somewhere else. An open-air assembly is a gathering of people outdoors, such as a concert, parade or sporting event. For Categories 2 and 3, the manufacturer — not the pilot — declares that the model meets the requirements, and the FAA must accept that declaration before you rely on it.",
        ),
        info(
          "Flying over moving vehicles (107.145)",
          "To fly over people inside moving vehicles, the drone must qualify for one of the categories. Unless it is a Category 4 aircraft, you must either stay within or over a closed- or restricted-access site where everyone in the vehicles knows a drone may fly overhead, or avoid sustained flight over the moving vehicles.",
        ),
        h("Your responsibilities as remote PIC (107.19)"),
        ul(
          "Be designated as remote PIC before or during the flight.",
          "Be directly responsible for, and the final authority on, the operation.",
          "Ensure the small UAS will pose no undue hazard to people, other aircraft or property if control is lost for any reason.",
          "Ensure the operation complies with every applicable regulation.",
          "Have the ability to direct the aircraft to ensure compliance, including taking over from a person manipulating the controls.",
        ),
        h("Preflight familiarization and inspection (107.49)"),
        ol(
          "Assess the operating environment: local weather, local airspace and flight restrictions, the location of people and property on the surface, and other ground hazards.",
          "Brief everyone directly participating on operating conditions, emergency and contingency procedures, roles and responsibilities, and potential hazards.",
          "Make sure all control links between the control station and the aircraft are working properly.",
          "Make sure there is enough power for the aircraft to fly for the intended operating time.",
          "Make sure any attached or carried object is secure and does not adversely affect flight characteristics or controllability.",
          "Check that the small UAS is in a condition for safe operation (107.15), and stop the flight if it no longer is.",
        ),
        h("In-flight emergencies (107.21)"),
        p(
          "If an in-flight emergency requires immediate action, the remote PIC may deviate from any rule of Part 107 to the extent necessary to meet that emergency. For example, if a medical helicopter suddenly appears, you might climb or fly over an empty lot outside your planned area to get out of its way. The authority covers only what the emergency requires — once it is over, you return to normal compliance. If the FAA asks, you must send a written report of the deviation.",
        ),
        h("Waivers (107.200 and 107.205)"),
        p(
          "When a job needs something the rules don't allow, you can apply for a certificate of waiver through FAADroneZone. You must show the FAA that the operation can be conducted safely under the terms of the waiver, usually by describing the operation, the hazards and your mitigations in detail. Sections that can be waived include 107.25 (moving vehicles), 107.29 lighting for night and twilight, 107.31 (visual line of sight), 107.33 (visual observer), 107.35 (more than one aircraft), 107.37(a) (yielding right of way), 107.39 (over people), 107.41 (certain airspace), 107.51 (operating limitations) and 107.145 (over moving vehicles). Rules such as careless or reckless operation and the alcohol and drug rules cannot be waived.",
        ),
        tip(
          "Apply early and be specific",
          "Waiver reviews can take weeks to months. A request that clearly explains where, when and how you will fly, and exactly how you will manage each risk, has a much better chance than a vague one.",
        ),
        check({
          id: "uas.operating-rules.3.k1",
          kind: "mc",
          prompt: "Which operation is never allowed for a Category 3 small UAS?",
          choices: [
            "Sustained flight over an open-air assembly of people",
            "Flight over a person inside a stationary car",
            "Flight over a crew member directly participating in the operation",
          ],
          answer: 0,
          explanation:
            "Category 3 aircraft may not fly over open-air assemblies at all. People in stationary vehicles and directly participating crew may be overflown under the basic 107.39 exceptions.",
          subject: "Regulations",
          reference: "14 CFR 107.130",
        }),
        check({
          id: "uas.operating-rules.3.k2",
          kind: "mc",
          prompt:
            "After deviating from a Part 107 rule during an in-flight emergency, what must the remote PIC do?",
          choices: [
            "Nothing; emergency deviations are never reported",
            "Send a written report of the deviation to the FAA if requested",
            "File a report with the NTSB within 10 days",
          ],
          answer: 1,
          explanation:
            "107.21 requires a written report upon FAA request. The NTSB is notified of accidents involving serious injury or death, not of every emergency deviation.",
          subject: "Emergency Procedures",
          reference: "14 CFR 107.21",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.operating-rules.f1",
      front: "Maximum speed (107.51)",
      back: "87 knots (100 mph) groundspeed.",
    },
    {
      id: "uas.operating-rules.f2",
      front: "Altitude limit and structure exception",
      back: "400 ft AGL, or within a 400-ft radius of a structure, up to 400 ft above its top.",
    },
    {
      id: "uas.operating-rules.f3",
      front: "Visibility and cloud clearance",
      back: "3 SM visibility from the control station; 500 ft below and 2,000 ft horizontally from clouds.",
    },
    {
      id: "uas.operating-rules.f4",
      front: "Alcohol rule for the sUAS crew",
      back: "Not within 8 hours of drinking, not under the influence, and below 0.04% alcohol (91.17 via 107.27).",
    },
    {
      id: "uas.operating-rules.f5",
      front: "Night and civil twilight lighting",
      back: "Anti-collision lighting visible for at least 3 SM with a sufficient flash rate; may be dimmed, never turned off.",
    },
    {
      id: "uas.operating-rules.f6",
      front: "Category 1 for operations over people",
      back: "0.55 lb or less on takeoff and throughout the flight, including everything attached. (The no-exposed-rotating-parts rule applies to Categories 2 and 3.)",
    },
  ],
  quiz: [
    q({
      id: "uas.operating-rules.q1",
      kind: "mc",
      prompt: "What is the maximum groundspeed permitted for a small unmanned aircraft?",
      choices: ["87 knots (100 mph)", "100 knots (115 mph)", "75 knots (87 mph)"],
      answer: 0,
      explanation:
        "107.51(a) limits groundspeed to 87 knots, which is 100 mph. The other choices mix up the knot and mph figures.",
      subject: "Regulations",
      reference: "14 CFR 107.51",
    }),
    q({
      id: "uas.operating-rules.q2",
      kind: "calc",
      context: "You are inspecting a 280-ft-tall communications tower in Class G airspace.",
      prompt:
        "What is the highest altitude you may fly while staying within 400 ft horizontally of the tower?",
      choices: ["400 ft AGL", "880 ft AGL", "680 ft AGL"],
      answer: 2,
      explanation:
        "Within a 400-ft radius of a structure you may fly up to 400 ft above its top: 280 + 400 = 680 ft AGL. 880 ft wrongly adds 400 ft twice, and 400 ft AGL ignores the structure exception.",
      subject: "Regulations",
      reference: "14 CFR 107.51(b)",
    }),
    q({
      id: "uas.operating-rules.q3",
      kind: "weather",
      context: "METAR KOSU 101651Z 24008KT 4SM BR BKN009 OVC015 12/10 A2996",
      prompt:
        "Assuming these conditions exist at your nearby work site, what is the highest altitude you may fly while meeting cloud clearance?",
      choices: ["200 ft AGL", "400 ft AGL", "You may not fly because visibility is below 5 SM"],
      answer: 1,
      explanation:
        "The ceiling is broken at 900 ft AGL, and 900 − 500 = 400 ft AGL. Visibility of 4 SM meets the 3-SM minimum, so 5 SM is not the standard.",
      subject: "Regulations",
      reference: "14 CFR 107.51",
    }),
    q({
      id: "uas.operating-rules.q4",
      kind: "mc",
      prompt:
        "While the remote PIC watches the camera feed, who may maintain visual line of sight on the aircraft?",
      choices: [
        "No one; the remote PIC must watch the aircraft at all times",
        "A visual observer using unaided vision",
        "Any crew member using binoculars",
      ],
      answer: 1,
      explanation:
        "107.31 allows a VO to provide the required visual line of sight. Binoculars are not unaided vision, so they don't satisfy the rule.",
      subject: "Regulations",
      reference: "14 CFR 107.31, 107.33",
    }),
    q({
      id: "uas.operating-rules.q5",
      kind: "mc",
      prompt: "To fly during civil twilight, a small unmanned aircraft must have:",
      choices: [
        "No lighting, because civil twilight counts as daytime",
        "Position lights visible for 1 SM",
        "Lighted anti-collision lighting visible for at least 3 SM",
      ],
      answer: 2,
      explanation:
        "107.29 requires 3-SM anti-collision lighting during civil twilight as well as at night. Position lights are not what the rule requires.",
      subject: "Night Operations",
      reference: "14 CFR 107.29",
    }),
    q({
      id: "uas.operating-rules.q6",
      kind: "mc",
      prompt: "You may operate a small UAS from a moving land vehicle only if:",
      choices: [
        "You are over a sparsely populated area and not carrying another person's property for compensation or hire",
        "The vehicle is traveling slower than 25 mph",
        "A visual observer is driving the vehicle",
      ],
      answer: 0,
      explanation:
        "107.25 allows operation from a moving land or water vehicle only over sparsely populated areas and not while carrying property for hire. The rule sets no vehicle speed limit.",
      subject: "Regulations",
      reference: "14 CFR 107.25",
    }),
    q({
      id: "uas.operating-rules.q7",
      kind: "mc",
      prompt: "Which Part 107 rule may be waived under 107.205?",
      choices: [
        "107.31, visual line of sight",
        "107.23, careless or reckless operation",
        "107.27, alcohol or drugs",
      ],
      answer: 0,
      explanation:
        "VLOS is on the 107.205 list of waivable rules. The careless-or-reckless and alcohol-and-drug rules are never waived.",
      subject: "Regulations",
      reference: "14 CFR 107.205",
    }),
    q({
      id: "uas.operating-rules.q8",
      kind: "mc",
      prompt: "Which of these is NOT part of the preflight assessment required by 107.49?",
      choices: [
        "Local weather conditions",
        "The location of people and property on the surface",
        "Filing a flight plan with Flight Service",
      ],
      answer: 2,
      explanation:
        "107.49 requires assessing weather, airspace and restrictions, people and property, and ground hazards. Part 107 does not require a flight plan.",
      subject: "UAS Operations",
      reference: "14 CFR 107.49",
    }),
  ],
  practice: [
    link("/weather", "Check visibility and ceilings against the 107.51 limits"),
    link("/planner", "Practice preflight briefing and NOTAM checks"),
  ],
};
