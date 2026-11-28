import type { Module } from "../types";
import { caution, check, h, info, link, ol, p, q, table, tip, ul, warning } from "../builders";

export const basics: Module = {
  id: "basics",
  number: 1,
  title: "Part 107 Basics & Your Remote Pilot Certificate",
  summary:
    "What Part 107 covers, the key crew definitions, how to earn and keep a remote pilot certificate, and how to register your drone and meet Remote ID.",
  lessons: [
    {
      id: "uas.basics.1",
      title: "What Part 107 Covers",
      minutes: 10,
      objectives: [
        "Decide whether a flight falls under Part 107 or the recreational exception",
        "Define small UAS, remote PIC, person manipulating the flight controls, visual observer and control station",
        "Explain who is responsible for the safety of a Part 107 operation",
      ],
      blocks: [
        h("What Part 107 is"),
        p(
          "Title 14 of the Code of Federal Regulations, Part 107 — usually just called Part 107 — is the FAA rule for flying small unmanned aircraft systems in the national airspace. It took effect in 2016 and was updated in 2021 to allow routine night flights and some flights over people. If you fly a drone for anything other than pure fun, such as real estate photos, roof inspections, mapping, filming for a client, or even work for your own business, you are flying under Part 107. That means you need a remote pilot certificate and you must follow every rule in this course unless the FAA waives one for you.",
        ),
        info(
          "Check the current rules",
          "This course is training material, not legal advice. Regulations, FAA guidance and app procedures change, so always confirm the current text of 14 CFR Part 107 and related FAA publications before you fly.",
        ),
        h("Part 107 or recreational?"),
        p(
          "Federal law (49 U.S.C. 44809) creates a separate path for limited recreational flying. A recreational flyer must fly strictly for fun, follow the safety guidelines of a community-based organization, keep the drone within visual line of sight, give way to manned aircraft, get authorization before entering controlled airspace, stay at or below 400 ft in Class G airspace, pass The Recreational UAS Safety Test (TRUST), and register and mark the drone. The deciding factor is the purpose of the flight, not the type of drone. The moment a flight supports a business, a job or an organization's mission, it is no longer recreational.",
        ),
        table(
          ["Question", "Part 107", "Recreational (49 U.S.C. 44809)"],
          [
            [
              "Purpose",
              "Any purpose that is not purely recreational: work, business, research, or flying for an organization",
              "Strictly for fun or personal enjoyment",
            ],
            [
              "Pilot credential",
              "Remote pilot certificate with a small UAS rating",
              "Pass TRUST and carry proof of passing",
            ],
            [
              "Registration",
              "Every drone registered individually, regardless of weight",
              "Required for drones over 0.55 lb (250 g); one number for all of the owner's recreational drones",
            ],
            [
              "Controlled airspace",
              "ATC authorization through LAANC or FAADroneZone",
              "Prior authorization, usually through LAANC",
            ],
            [
              "Rules followed",
              "All of Part 107, with waivers available for some rules",
              "The statute's conditions plus a community-based organization's safety guidelines",
            ],
          ],
        ),
        caution(
          "When in doubt, fly under Part 107",
          "A flight that helps a business is not recreational, even if nobody pays you for that particular flight. If you can't say with confidence that a flight is purely for fun, treat it as a Part 107 operation.",
        ),
        p(
          "Some flights are outside Part 107 entirely. Government agencies may fly as public aircraft under their own authority, air carrier operations follow other rules, and unmanned aircraft weighing 55 lb or more need a separate FAA exemption or approval. Kites, amateur rockets, moored balloons and unmanned free balloons are covered by Part 101 instead.",
        ),
        h("Key definitions"),
        table(
          ["Term", "What it means"],
          [
            [
              "Small unmanned aircraft",
              "An unmanned aircraft weighing less than 55 lb at takeoff, including everything on board or attached",
            ],
            [
              "Small unmanned aircraft system (small UAS)",
              "The aircraft plus everything needed to fly it safely: control station, communication links and related components",
            ],
            [
              "Remote pilot in command (remote PIC)",
              "The certificated remote pilot with final authority and responsibility for the operation and safety of the flight",
            ],
            [
              "Person manipulating the flight controls",
              "Someone other than the remote PIC who is flying the aircraft under the remote PIC's direct supervision",
            ],
            [
              "Visual observer (VO)",
              "A person the remote PIC designates to help the crew see and avoid other air traffic and objects in the air or on the ground",
            ],
            [
              "Control station",
              "The interface the pilot uses to control the aircraft's flight path, such as a handheld controller, tablet or laptop",
            ],
          ],
        ),
        p(
          "The remote PIC must be designated before or during the flight and is directly responsible for it. A person without a certificate may fly the aircraft only while a remote PIC directly supervises and can immediately take over the controls, for example by standing next to them or using a second controller. Visual observers do not need a certificate, but the remote PIC must brief them and stay in effective communication with them throughout the flight.",
        ),
        tip(
          "Think 'system', not 'drone'",
          "The rules talk about the whole small UAS: the aircraft, the controller, the radio links and the software. A preflight that only looks at the aircraft misses half of the system.",
        ),
        check({
          id: "uas.basics.1.k1",
          kind: "scenario",
          prompt:
            "A real estate agent with no FAA certificate wants to photograph a listing with her own drone. Which statement is correct?",
          choices: [
            "She may fly under the recreational exception because she owns the drone",
            "The flight is a Part 107 operation, so a certificated remote pilot must act as remote PIC",
            "No FAA rules apply because the drone weighs less than 55 lb",
          ],
          answer: 1,
          explanation:
            "Photos that support her business make the flight non-recreational, so Part 107 applies and a certificated remote PIC is required. Owning the drone has nothing to do with whether a flight is recreational.",
          subject: "Regulations",
          reference: "14 CFR 107.1; AC 107-2A",
        }),
        check({
          id: "uas.basics.1.k2",
          kind: "mc",
          prompt: "Under Part 107, a visual observer is a person who:",
          choices: [
            "Must hold a remote pilot certificate and may fly the aircraft at any time",
            "Supervises the remote PIC and has final authority over the flight",
            "Is designated by the remote PIC to help see and avoid other traffic and hazards",
          ],
          answer: 2,
          explanation:
            "A VO assists with see-and-avoid and needs no certificate. Final authority always stays with the remote PIC, never the VO.",
          subject: "Regulations",
          reference: "14 CFR 107.3",
        }),
      ],
    },
    {
      id: "uas.basics.2",
      title: "Earning and Keeping Your Remote Pilot Certificate",
      minutes: 11,
      objectives: [
        "List the eligibility requirements for a remote pilot certificate",
        "Describe each step from the knowledge test to the permanent certificate",
        "Explain recurrent training, carrying the certificate and reporting an address change",
      ],
      blocks: [
        h("Who can get a certificate"),
        p(
          "The requirements for a remote pilot certificate are short and simple. You do not need an FAA medical certificate, a flight instructor or any logged flight time. What you do need is to show the FAA that you understand the rules, airspace, weather and decision-making covered in this course. Most people do that by passing the initial aeronautical knowledge test.",
        ),
        ul(
          "Be at least 16 years old.",
          "Be able to read, speak, write and understand English (the FAA may add operating limits if a medical reason prevents this).",
          "Not know or have reason to know of any physical or mental condition that would interfere with safely flying a small UAS.",
          "Pass the initial aeronautical knowledge test, or, if you already hold a Part 61 pilot certificate and a current flight review, complete the FAA's initial training course.",
          "Pass a Transportation Security Administration (TSA) security background check.",
        ),
        h("Step by step: from test to certificate"),
        ol(
          "Create a profile in IACRA, the FAA's online certification system, to get an FAA Tracking Number (FTN).",
          "Schedule the Unmanned Aircraft General – Small (UAG) knowledge test at an FAA-approved testing center, using your FTN. Bring a government-issued photo ID on test day.",
          "Pass the test. Your knowledge test report shows your score and an exam ID.",
          "After your result posts (allow a few days), log back in to IACRA and complete FAA Form 8710-13, the remote pilot certificate application, using that exam ID.",
          "The TSA performs a security background check.",
          "When vetting is complete, the FAA emails you instructions to print a temporary certificate from IACRA.",
          "Your permanent plastic certificate arrives by mail after FAA processing is finished.",
        ),
        table(
          ["Item", "Detail"],
          [
            ["Knowledge test", "Unmanned Aircraft General – Small (UAG)"],
            ["Format", "60 multiple-choice questions, each with three answer choices"],
            ["Time allowed", "2 hours"],
            ["Passing score", "70%"],
            ["Application", "FAA Form 8710-13 through IACRA"],
            ["Security check", "TSA background vetting before the certificate is issued"],
            [
              "Temporary certificate",
              "Printed from IACRA; valid until the permanent card arrives (up to 120 days)",
            ],
          ],
        ),
        info(
          "Already a manned-aircraft pilot?",
          "If you hold a Part 61 pilot certificate (other than a student pilot certificate) and have completed a flight review within the previous 24 calendar months, you may skip the knowledge test. Complete the FAA's free online initial small UAS training, fill out the application in IACRA, and have your identity verified by a flight instructor, designated examiner, airman certification representative or FAA office.",
        ),
        h("Staying current: recurrent training"),
        p(
          "Your remote pilot certificate does not expire, but your privilege to use it does. Under 107.65, you may not act as remote PIC unless, within the previous 24 calendar months, you have passed the initial knowledge test or completed the FAA's recurrent training. The recurrent training is free and online through the FAA Safety Team website, and it now includes material on night operations. Keep the completion certificate with your records so you can show you are current.",
        ),
        tip(
          "Count calendar months",
          "A calendar month runs to its last day. If you complete recurrent training on March 10, 2025, you stay current through March 31, 2027 — not just March 10.",
        ),
        h("Carrying, showing and updating your certificate"),
        p(
          "Whenever you exercise remote pilot privileges, keep your certificate and a government-issued photo ID in your physical possession and readily accessible. You must present them on request to the FAA, the NTSB, the TSA, or any federal, state or local law enforcement officer. You must also make your small UAS, and any required documents, records or reports, available to the FAA for inspection or testing on request. If you move, notify the FAA of your new permanent mailing address; after 30 days you may not exercise your certificate privileges until you have done so.",
        ),
        warning(
          "Drug and alcohol offenses affect your certificate",
          "A conviction under a federal or state drug law, or violating the alcohol and drug rules of 91.17 or 91.19, can lead the FAA to deny an application for up to one year, or to suspend or revoke a certificate. Refusing a required alcohol test, or refusing to provide the results, has the same consequences.",
        ),
        check({
          id: "uas.basics.2.k1",
          kind: "mc",
          prompt:
            "To keep exercising remote pilot privileges, how often must you pass the knowledge test or complete recurrent training?",
          choices: [
            "Every 12 calendar months",
            "Every 24 calendar months",
            "Every 36 calendar months",
          ],
          answer: 1,
          explanation:
            "107.65 requires knowledge currency within the previous 24 calendar months. Twelve months is too short, and 36 months would leave you out of currency for a full year.",
          subject: "Regulations",
          reference: "14 CFR 107.65",
        }),
        check({
          id: "uas.basics.2.k2",
          kind: "mc",
          prompt:
            "You moved to a new permanent address. After how many days may you no longer exercise remote pilot privileges if you have not notified the FAA?",
          choices: ["30 days", "60 days", "90 days"],
          answer: 0,
          explanation:
            "107.77 gives you 30 days to report a change of permanent mailing address. After that, you may not use the certificate until the FAA has been notified.",
          subject: "Regulations",
          reference: "14 CFR 107.77",
        }),
      ],
    },
    {
      id: "uas.basics.3",
      title: "Registration and Remote ID",
      minutes: 10,
      objectives: [
        "Register a drone for Part 107 use and mark it correctly",
        "Compare standard Remote ID, broadcast modules and FAA-Recognized Identification Areas",
        "Include a Remote ID check in every preflight",
      ],
      blocks: [
        h("Registering your drone"),
        p(
          "Before a small unmanned aircraft flies under Part 107, it must be registered with the FAA (107.13 and 14 CFR Part 48). You register online through FAADroneZone and pay a small fee. Under Part 107, each drone is registered individually no matter how little it weighs — even one under 0.55 lb. Registration is valid for three years, and you will enter the drone's make and model plus the serial number of its Remote ID equipment.",
        ),
        ul(
          "Mark the registration number on an external surface of the aircraft where it can be seen on inspection.",
          "Keep the registration certificate (paper or electronic) available whenever you fly.",
          "Renew before the three-year registration expires.",
          "Update the registration if you sell, transfer or retire the drone, or if your information changes.",
        ),
        caution(
          "Inside the battery bay doesn't count",
          "Registration numbers once could be placed inside a battery compartment. That is no longer allowed: the number must be on an external surface so a first responder or inspector can read it without opening the aircraft.",
        ),
        h("What Remote ID is"),
        p(
          "Remote ID, required by 14 CFR Part 89, is often described as a digital license plate. During flight, the drone broadcasts identification and location information by radio, which people nearby and authorities can receive with an ordinary phone or receiver. Operators have been expected to comply since March 2024. Because Part 89 applies to every drone that must be registered, and every Part 107 drone must be registered, all Part 107 drones need some form of Remote ID.",
        ),
        table(
          ["Method", "How it works", "Key limits"],
          [
            [
              "Standard Remote ID drone",
              "Remote ID is built in and broadcasts from takeoff to shutdown: drone ID, drone position, altitude and velocity, control station position and elevation, a time mark and emergency status",
              "Self-tests before takeoff and will not take off if Remote ID is not working",
            ],
            [
              "Remote ID broadcast module",
              "An add-on device attached to an older drone; broadcasts the module's serial number, drone position, altitude and velocity, and the takeoff location instead of the control station",
              "The drone must stay within visual line of sight; the module's serial number must be listed on the drone's registration",
            ],
            [
              "FAA-Recognized Identification Area (FRIA)",
              "A defined site, sponsored by a community-based organization or educational institution, where drones without Remote ID may fly",
              "Fly only within visual line of sight and inside the FRIA's boundaries",
            ],
          ],
        ),
        p(
          "A broadcast module can be moved from one drone to another, but the FAA must know which aircraft it is on, so update your registration each time you move it. Remote ID does not replace the registration number marked on the airframe; you need both. Remote ID also does not grant any airspace permission — it only identifies you.",
        ),
        tip(
          "Make Remote ID part of every preflight",
          "Before takeoff, confirm that your app or controller shows Remote ID working, or that your broadcast module's status light shows it is broadcasting. A standard Remote ID drone that fails its self-test should not be able to take off at all.",
        ),
        info(
          "If Remote ID fails in flight",
          "If a standard Remote ID drone or a broadcast module stops broadcasting during a flight, Part 89 requires you to land as soon as practicable.",
        ),
        h("Your ready-to-fly checklist"),
        ol(
          "Remote pilot certificate and photo ID in your possession.",
          "Knowledge currency within the previous 24 calendar months.",
          "Drone registered for Part 107 use, with the number marked on an external surface.",
          "Remote ID method confirmed: standard Remote ID, a registered broadcast module, or a FRIA.",
          "Registration certificate available during the flight.",
        ),
        check({
          id: "uas.basics.3.k1",
          kind: "mc",
          prompt:
            "Where must the FAA registration number be displayed on a small unmanned aircraft?",
          choices: [
            "On an external surface of the aircraft",
            "Inside the battery compartment",
            "On the controller only",
          ],
          answer: 0,
          explanation:
            "The number must be on an external surface so it can be seen without opening the aircraft. Battery-compartment marking is no longer acceptable, and the controller is not part of the aircraft.",
          subject: "UAS Operations",
          reference: "14 CFR 48.205",
        }),
        check({
          id: "uas.basics.3.k2",
          kind: "mc",
          prompt:
            "You attach a registered Remote ID broadcast module to an older drone. What operating limit applies?",
          choices: [
            "The drone may only fly inside a FRIA",
            "The drone must remain within visual line of sight",
            "The drone may not fly above 200 ft AGL",
          ],
          answer: 1,
          explanation:
            "Drones using a broadcast module must stay within visual line of sight. The FRIA option is for drones with no Remote ID at all, and there is no special 200-ft limit.",
          subject: "UAS Operations",
          reference: "14 CFR 89.115",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.basics.f1",
      front: "Small unmanned aircraft weight limit",
      back: "Less than 55 lb at takeoff, including everything on board or attached.",
    },
    {
      id: "uas.basics.f2",
      front: "Minimum age for a remote pilot certificate",
      back: "16 years old.",
    },
    {
      id: "uas.basics.f3",
      front: "Knowledge currency (107.65)",
      back: "Pass the initial test or complete recurrent training within the previous 24 calendar months.",
    },
    {
      id: "uas.basics.f4",
      front: "Change of permanent mailing address",
      back: "Notify the FAA; after 30 days you may not exercise certificate privileges until you do.",
    },
    {
      id: "uas.basics.f5",
      front: "Part 107 drone registration",
      back: "Each drone registered individually through FAADroneZone, valid 3 years, number marked on an external surface.",
    },
    {
      id: "uas.basics.f6",
      front: "Three ways to meet Remote ID",
      back: "Standard Remote ID drone, Remote ID broadcast module (VLOS only), or fly within VLOS inside a FRIA.",
    },
  ],
  quiz: [
    q({
      id: "uas.basics.q1",
      kind: "mc",
      prompt: "Which operation must be conducted under 14 CFR Part 107?",
      choices: [
        "Flying a drone in your backyard purely for fun",
        "Photographing a roof for a roofing company's repair estimate",
        "Flying a kite on a string at the beach",
      ],
      answer: 1,
      explanation:
        "Roof photos for a company's estimate support a business, so the flight is not recreational and Part 107 applies. Backyard flying for fun can use the recreational exception, and kites are covered by Part 101.",
      subject: "Regulations",
      reference: "14 CFR 107.1; 49 U.S.C. 44809",
    }),
    q({
      id: "uas.basics.q2",
      kind: "mc",
      prompt:
        "What is the minimum age to be eligible for a remote pilot certificate with a small UAS rating?",
      choices: ["14 years", "16 years", "18 years"],
      answer: 1,
      explanation:
        "107.61 sets the minimum age at 16. Eighteen is a common age limit elsewhere in life, but not for this certificate.",
      subject: "Regulations",
      reference: "14 CFR 107.61",
    }),
    q({
      id: "uas.basics.q3",
      kind: "mc",
      prompt: "A small unmanned aircraft is defined as one that weighs:",
      choices: [
        "Less than 55 lb on takeoff, including everything on board or attached",
        "55 lb or less, not counting the payload",
        "Less than 55 lb, not counting the battery",
      ],
      answer: 0,
      explanation:
        "The 55-lb limit counts everything on board or attached at takeoff, including batteries and payload. Leaving out the payload or battery would understate the takeoff weight.",
      subject: "Regulations",
      reference: "14 CFR 107.3",
    }),
    q({
      id: "uas.basics.q4",
      kind: "mc",
      prompt:
        "On request, a remote pilot must present the remote pilot certificate and identification to:",
      choices: [
        "Only an FAA inspector",
        "The owner of any property the drone flies over",
        "The FAA, NTSB, TSA, or any federal, state or local law enforcement officer",
      ],
      answer: 2,
      explanation:
        "107.7 lists the FAA, NTSB, TSA and any federal, state or local law enforcement officer. Limiting it to FAA inspectors is too narrow, and property owners are not on the list.",
      subject: "Regulations",
      reference: "14 CFR 107.7",
    }),
    q({
      id: "uas.basics.q5",
      kind: "calc",
      context: "You completed the FAA's online recurrent training on June 15, 2024.",
      prompt: "Through what date are you current to act as remote PIC?",
      choices: ["June 15, 2026", "June 30, 2026", "June 30, 2025"],
      answer: 1,
      explanation:
        "Currency lasts 24 calendar months, which runs to the end of the month: June 30, 2026. June 15, 2026 ignores the calendar-month rule, and June 30, 2025 is only 12 months.",
      subject: "Regulations",
      reference: "14 CFR 107.65",
    }),
    q({
      id: "uas.basics.q6",
      kind: "mc",
      prompt:
        "Who has final authority and responsibility for the operation and safety of a Part 107 flight?",
      choices: [
        "The person manipulating the flight controls",
        "The visual observer",
        "The remote pilot in command",
      ],
      answer: 2,
      explanation:
        "107.19 makes the remote PIC directly responsible for, and the final authority on, the operation. A person manipulating the controls flies only under the remote PIC's supervision.",
      subject: "Regulations",
      reference: "14 CFR 107.19",
    }),
    q({
      id: "uas.basics.q7",
      kind: "mc",
      prompt: "Which option allows a drone with no Remote ID equipment to fly legally?",
      choices: [
        "Flying within visual line of sight inside an FAA-Recognized Identification Area",
        "Flying below 100 ft AGL in Class G airspace",
        "Flying with a visual observer who carries the registration certificate",
      ],
      answer: 0,
      explanation:
        "A FRIA is the only option for drones without Remote ID, and only within VLOS and inside its boundaries. Altitude and having a VO do not create an exception.",
      subject: "UAS Operations",
      reference: "14 CFR 89.115",
    }),
    q({
      id: "uas.basics.q8",
      kind: "mc",
      prompt:
        "A private pilot with a flight review completed last year wants a remote pilot certificate. Which path is available?",
      choices: [
        "She must take the UAG knowledge test like everyone else",
        "She may complete the FAA's online initial training instead of the test, then apply through IACRA",
        "Her private pilot certificate already authorizes Part 107 operations",
      ],
      answer: 1,
      explanation:
        "Part 61 certificate holders with a current flight review may complete the online initial training in place of the knowledge test. A pilot certificate alone does not authorize Part 107 flying; a remote pilot certificate is still required.",
      subject: "Regulations",
      reference: "14 CFR 107.61, 107.63",
    }),
  ],
  practice: [link("/planner", "Practice preflight briefing and NOTAM checks")],
};
