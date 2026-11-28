import type { Module } from "../types";
import { caution, check, h, info, link, ol, p, q, table, tip, ul, warning } from "../builders";

export const emergenciesMaintenance: Module = {
  id: "emergencies-maintenance",
  number: 9,
  title: "Preflight, Maintenance & Emergencies",
  summary:
    "A thorough preflight inspection, firmware and maintenance records, lithium battery safety, lost link, GPS loss and fly-aways, and when to report an accident to the FAA or NTSB.",
  lessons: [
    {
      id: "uas.emergencies-maintenance.1",
      title: "Preflight Inspection, Firmware and Maintenance",
      minutes: 11,
      objectives: [
        "Perform a thorough preflight inspection of the aircraft and control station",
        "Manage firmware updates safely",
        "Keep maintenance and flight records that reveal trends",
      ],
      blocks: [
        h("The preflight inspection"),
        p(
          "Section 107.15 says you may not fly a small UAS unless it is in a condition for safe operation, and you must check it before every flight. Section 107.49 adds that the control links must work properly, there must be enough power for the planned flight, and any payload must be secure. Start with the manufacturer's checklist, then add your own items for your aircraft and type of work. Inspect the whole system — aircraft, controller, software and links — not just the airframe.",
        ),
        table(
          ["Area", "What to check"],
          [
            ["Airframe", "Cracks, loose or missing screws, damaged arms, secure landing gear"],
            [
              "Propellers",
              "Nicks, cracks or chips; correct type and rotation direction; firmly attached",
            ],
            ["Motors", "With power off, they spin freely by hand without grinding, debris or play"],
            ["Battery", "Charge level, swelling or damage, clean contacts, securely latched"],
            [
              "Camera, gimbal and payload",
              "Gimbal moves freely, lens clean, payload and mounts secure",
            ],
            [
              "Control station",
              "Charged, antennas undamaged, app ready, screen readable in sunlight",
            ],
            [
              "Navigation and links",
              "Satellite lock, healthy compass, strong control and video links, home point recorded",
            ],
            [
              "Remote ID and lighting",
              "Remote ID broadcasting; anti-collision light working if you'll fly in twilight or at night",
            ],
            [
              "Return-to-home settings",
              "Return altitude above the tallest obstacle and within your authorized altitude; low-battery behavior set",
            ],
          ],
        ),
        tip(
          "Use a written checklist every time",
          "Memory fails under time pressure and on familiar jobs. A checklist on paper or in an app keeps your preflight consistent and gives you a record that it was done.",
        ),
        h("Firmware and software"),
        p(
          "Firmware updates fix bugs and add features, but they can also change how the aircraft behaves, such as return-to-home logic, geofencing or obstacle sensing. Install updates at home, not at the job site, and read the release notes so you know what changed. Update the aircraft, controller, batteries (smart batteries have firmware too) and app as the manufacturer directs, so the versions match. Then make a short test flight in a safe, open area before you take the aircraft on a real job.",
        ),
        caution(
          "Don't let an update ground you on site",
          "Some apps demand an update when you connect. Check for updates the day before a job, so you aren't forced to choose between an untested update and an out-of-date system in front of a client.",
        ),
        h("Maintenance and records"),
        p(
          "For a small UAS, maintenance includes scheduled and unscheduled repair, inspection, modification, replacement of parts, and system software upgrades. Follow the manufacturer's maintenance schedule where one exists; where it doesn't, set your own based on flight hours or cycles. Replace parts such as propellers before they wear out, not after they fail. Records let you spot problems that build slowly, and they help if you ever need to show the FAA how your aircraft has been maintained.",
        ),
        ul(
          "Date, location and duration of each flight",
          "Battery identification and cycle count",
          "Firmware versions installed and when",
          "Maintenance performed and parts replaced",
          "Anomalies, such as compass errors, unexplained drift or unusual vibration",
          "Any damage and how it was repaired",
        ),
        info(
          "Decide your grounding criteria in advance",
          "Know what takes an aircraft out of service before you get to the field: a cracked propeller, a swollen battery, repeated compass errors or unexplained vibration. If the aircraft isn't in a condition for safe operation, 107.15 says it doesn't fly.",
        ),
        check({
          id: "uas.emergencies-maintenance.1.k1",
          kind: "mc",
          prompt:
            "When must the remote PIC check that the small UAS is in a condition for safe operation?",
          choices: ["Once per day", "Before each flight", "Every 10 flight hours"],
          answer: 1,
          explanation:
            "107.15 requires the check before each flight. A once-a-day check would miss damage from an earlier flight that same day.",
          subject: "UAS Operations",
          reference: "14 CFR 107.15",
        }),
        check({
          id: "uas.emergencies-maintenance.1.k2",
          kind: "mc",
          prompt: "What is the best practice for firmware updates?",
          choices: [
            "Install them at the job site just before takeoff",
            "Never install firmware updates",
            "Install them in advance, read the release notes and test fly in a safe area",
          ],
          answer: 2,
          explanation:
            "Updating ahead of time and test flying lets you discover behavior changes safely. Skipping updates entirely can leave known problems unfixed.",
          subject: "UAS Operations",
          reference: "FAA-G-8082-22 Ch. 13",
        }),
      ],
    },
    {
      id: "uas.emergencies-maintenance.2",
      title: "Lithium Battery Safety",
      minutes: 10,
      objectives: [
        "Charge, store and transport lithium-polymer batteries safely",
        "Recognize swollen or damaged cells and retire them",
        "Respond safely to a battery fire",
      ],
      blocks: [
        h("Why lithium batteries demand respect"),
        p(
          "Lithium-polymer (LiPo) and lithium-ion batteries pack a lot of energy into a small, light package, which is why nearly every small UAS uses them. That same energy makes them dangerous when they are damaged, overcharged, over-discharged or short-circuited. A failing cell can enter thermal runaway, a self-sustaining reaction that produces intense heat, toxic smoke and fire. Each cell is about 3.7 volts nominal and roughly 4.2 volts when fully charged.",
        ),
        h("Charging"),
        ul(
          "Use only the charger the manufacturer approves for that battery.",
          "Never leave charging batteries unattended.",
          "Charge on a nonflammable surface or in a fire-resistant container, away from anything that can burn.",
          "Let a pack cool after flight before you charge it.",
          "Never charge a damaged, punctured or swollen pack.",
          "For packs you balance-charge yourself, make sure every cell is charged evenly.",
        ),
        h("Storage and transport"),
        p(
          "If a battery won't be used for a while, store it at a partial charge rather than full or empty; many smart batteries discharge themselves to a storage level automatically. Keep batteries in a cool, dry place out of direct sun, and never leave them in a hot car. Protect the terminals so nothing metal can short them, and consider a fire-resistant storage box. When flying on an airline, spare lithium batteries must be in carry-on baggage with their terminals protected.",
        ),
        table(
          ["Battery rating", "Spare batteries on a passenger airline"],
          [
            ["Up to 100 Wh", "Carry-on only; generally allowed"],
            ["101–160 Wh", "Carry-on only; airline approval required; no more than two spares"],
            ["Over 160 Wh", "Not allowed in passenger baggage"],
          ],
        ),
        h("Swollen, damaged and old packs"),
        p(
          "A swollen or 'puffy' battery is a sign that gas has built up inside from internal damage or chemical breakdown. Never fly it, charge it, press it flat or puncture it. After a crash, put the battery in a safe place away from anything flammable and watch it for a while, because damage may not show right away. Dispose of retired batteries through a battery recycling program or as your local hazardous-waste rules require — never in household trash.",
        ),
        warning(
          "Never fly a swollen battery",
          "A puffed pack can lose power suddenly in flight or catch fire. Take it out of service immediately and dispose of it properly.",
        ),
        h("If a battery catches fire"),
        ol(
          "Move everyone away from the battery and the smoke, which is toxic.",
          "Don't try to pick up or carry a burning or smoking pack.",
          "Call 911 if the fire is spreading or anyone is hurt.",
          "If it is safe to do so, cool the pack and its surroundings with plenty of water, or smother it with sand, to keep the fire from spreading.",
          "Expect it to flare up again; keep watching after the flames are out and let it cool completely in a safe place.",
        ),
        tip(
          "Pack a fire kit",
          "Keep a fire extinguisher, a fire-resistant battery bag and a bucket of sand in your vehicle and charging area. You won't have time to look for them once a battery starts venting.",
        ),
        check({
          id: "uas.emergencies-maintenance.2.k1",
          kind: "mc",
          prompt: "You notice a battery has swollen slightly after a hot day. What should you do?",
          choices: [
            "Fly it once more, then replace it",
            "Remove it from service and dispose of it through recycling or local hazardous-waste rules",
            "Press it back into shape and charge it slowly",
          ],
          answer: 1,
          explanation:
            "Swelling means internal damage, so the pack must be retired. Flying it 'once more' risks sudden power loss or fire.",
          subject: "UAS Operations",
          reference: "FAA-G-8082-22 Ch. 13",
        }),
        check({
          id: "uas.emergencies-maintenance.2.k2",
          kind: "mc",
          prompt: "Which is the safest way to charge LiPo batteries?",
          choices: [
            "Charge them right after landing while they are still warm",
            "Charge them overnight unattended to save time",
            "Use the approved charger on a nonflammable surface and stay nearby",
          ],
          answer: 2,
          explanation:
            "An approved charger, a nonflammable surface and supervision reduce the fire risk. Charging a hot pack, or leaving one unattended, increases it.",
          subject: "UAS Operations",
          reference: "FAA-G-8082-22 Ch. 13",
        }),
      ],
    },
    {
      id: "uas.emergencies-maintenance.3",
      title: "Emergencies and Accident Reporting",
      minutes: 12,
      objectives: [
        "Predict how your aircraft responds to lost link and GPS loss",
        "Handle fly-aways and other in-flight emergencies",
        "Know when to report an accident to the FAA and when the NTSB must be notified",
      ],
      blocks: [
        h("Plan for the emergency before it happens"),
        p(
          "Section 107.49 requires you to brief your crew on emergency and contingency procedures before the flight, and 107.19 makes you responsible for making sure the aircraft poses no undue hazard if you lose control. That means you need to know exactly what your aircraft does when things go wrong, and what you will do in response. Read the manual's sections on failsafes, practice flying without GPS assistance in a safe area, and rehearse your emergency callouts with your crew.",
        ),
        h("Lost link and return to home"),
        p(
          "A lost link happens when the control signal between the controller and the aircraft is interrupted, often by distance, obstacles or radio interference. Most aircraft then follow a programmed failsafe: return to home (RTH), hover in place, or land. A typical RTH climbs to a preset altitude, flies straight back toward the recorded home point and lands. Set the RTH altitude above the tallest obstacle along the way, but no higher than your authorized altitude or the 400-ft limit, and update the home point if you move your launch position.",
        ),
        caution(
          "A straight line home isn't always clear",
          "RTH usually flies a straight path. If a tower, building or tree line stands between the aircraft and the home point and the RTH altitude is too low, the aircraft can fly right into it. Obstacle sensors may not cover every direction or work in low light.",
        ),
        h("GPS loss and compass problems"),
        p(
          "If a multirotor loses its satellite signal, many models switch to an attitude mode with no position hold. The aircraft will drift with the wind, and RTH may not work. Stay calm, fly it manually by countering the drift with the sticks, bring it closer, and land as soon as practical. Compass interference from steel structures, reinforced concrete, vehicles or power lines can cause erratic flight, such as a widening circle; launch away from metal, and calibrate only when the app asks you to and only away from interference.",
        ),
        h("Fly-aways and other emergencies"),
        table(
          ["Situation", "Immediate actions"],
          [
            [
              "Lost link",
              "Point the controller's antennas toward the aircraft, move to improve line of sight, let the failsafe work, keep the VO watching, and clear people from the landing area",
            ],
            [
              "GPS loss or drift",
              "Fly manually, counter the drift, reduce distance and land as soon as practical",
            ],
            [
              "Fly-away",
              "Try to regain control or trigger RTH; note the last known position, altitude, heading and battery level; if it may reach an airport or controlled airspace, notify the nearest ATC facility right away",
            ],
            ["Manned aircraft approaching", "Descend and move away immediately; give way"],
            [
              "Critically low battery or a failing motor",
              "Land at the nearest safe spot away from people",
            ],
            [
              "People or vehicles enter the area",
              "Hold or reposition away from them, or land; don't fly over them unless your operation qualifies",
            ],
          ],
        ),
        p(
          "Under 107.21 you may deviate from any Part 107 rule to the extent an in-flight emergency requires, and you must send a written report to the FAA if asked. Sometimes the safest choice is to end the flight deliberately: a controlled landing, or even a crash landing, in an empty field is far better than an uncontrolled descent over people.",
        ),
        h("Accident reporting (107.9)"),
        p(
          "Within 10 calendar days of an operation, the remote PIC must report it to the FAA if it caused serious injury to any person or any loss of consciousness, or damage to any property other than the small UAS itself. Property damage is reportable unless the cost of repair, including materials and labor, is $500 or less, or, if the property is a total loss, its fair market value is $500 or less. A serious injury is one that rates level 3 or higher on the Abbreviated Injury Scale, such as an injury needing hospital treatment like a broken bone. Report online through FAADroneZone or to your local Flight Standards District Office.",
        ),
        table(
          ["Event", "Report to the FAA within 10 days?"],
          [
            ["A person is knocked unconscious by the drone", "Yes"],
            [
              "A person suffers a broken bone that needs hospital treatment",
              "Yes — serious injury",
            ],
            [
              "The drone hits a parked car; repair estimate $1,200",
              "Yes — property damage over $500",
            ],
            [
              "The drone is destroyed, but nothing else is damaged",
              "No — damage to the small UAS itself doesn't count",
            ],
            [
              "A fence panel worth $300 is broken beyond repair",
              "No — fair market value under $500",
            ],
          ],
        ),
        info(
          "When the NTSB must be notified",
          "Under 49 CFR Part 830, the NTSB must be notified immediately of an unmanned aircraft accident in which any person suffers death or serious injury, or in which an unmanned aircraft with a maximum gross takeoff weight of 300 lb or more is substantially damaged. NTSB notification does not replace the FAA report under 107.9.",
        ),
        check({
          id: "uas.emergencies-maintenance.3.k1",
          kind: "scenario",
          context:
            "Your drone crashes into a parked car. Nobody is hurt, and the repair estimate is $650.",
          prompt: "What must the remote PIC do?",
          choices: [
            "Nothing, because no one was hurt",
            "Report the accident to the FAA within 10 calendar days",
            "Notify the NTSB immediately",
          ],
          answer: 1,
          explanation:
            "Damage to property other than the drone that costs more than $500 to repair must be reported to the FAA within 10 days. The NTSB is notified for death or serious injury, not property damage alone, with a small UAS.",
          subject: "Emergency Procedures",
          reference: "14 CFR 107.9",
        }),
        check({
          id: "uas.emergencies-maintenance.3.k2",
          kind: "mc",
          prompt:
            "Your drone loses its control link with RTH set as the failsafe. What typically happens?",
          choices: [
            "It climbs to the RTH altitude, flies back toward the home point and lands",
            "It immediately stops its motors",
            "It continues the mission until the battery is depleted",
          ],
          answer: 0,
          explanation:
            "That is the usual RTH sequence, which is why the RTH altitude must clear obstacles. Stopping the motors in flight would be a crash, not a failsafe.",
          subject: "UAS Operations",
          reference: "FAA-G-8082-22 Ch. 6",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.emergencies-maintenance.f1",
      front: "Accident report deadline (107.9)",
      back: "Within 10 calendar days, to the FAA.",
    },
    {
      id: "uas.emergencies-maintenance.f2",
      front: "Accidents that must be reported to the FAA",
      back: "Serious injury or any loss of consciousness, or damage to property other than the sUAS over $500 (repair cost, or fair market value if a total loss).",
    },
    {
      id: "uas.emergencies-maintenance.f3",
      front: "When the NTSB must be notified",
      back: "Immediately, for death or serious injury, or substantial damage to an unmanned aircraft of 300 lb or more maximum gross takeoff weight.",
    },
    {
      id: "uas.emergencies-maintenance.f4",
      front: "Swollen LiPo battery",
      back: "Remove from service; never fly, charge or puncture it; dispose of it properly.",
    },
    {
      id: "uas.emergencies-maintenance.f5",
      front: "Setting the RTH altitude",
      back: "Above the tallest obstacle on the return path, but within your authorized altitude and the 400-ft limit.",
    },
    {
      id: "uas.emergencies-maintenance.f6",
      front: "GPS loss in a multirotor",
      back: "Many revert to attitude mode with no position hold and drift with the wind — fly manually and land.",
    },
  ],
  quiz: [
    q({
      id: "uas.emergencies-maintenance.q1",
      kind: "mc",
      prompt: "Within how many days must a reportable small UAS accident be reported to the FAA?",
      choices: ["10 calendar days", "30 days", "24 hours"],
      answer: 0,
      explanation:
        "107.9 requires a report within 10 calendar days. Thirty days is the window for reporting an address change, a common mix-up.",
      subject: "Emergency Procedures",
      reference: "14 CFR 107.9",
    }),
    q({
      id: "uas.emergencies-maintenance.q2",
      kind: "mc",
      prompt: "Which event must be reported to the FAA under 107.9?",
      choices: [
        "Damage to the drone itself costing $900 to repair",
        "A person who loses consciousness after being struck by the drone",
        "A cracked propeller found during preflight",
      ],
      answer: 1,
      explanation:
        "Any loss of consciousness is reportable. Damage to the small UAS itself never counts toward the $500 threshold.",
      subject: "Emergency Procedures",
      reference: "14 CFR 107.9",
    }),
    q({
      id: "uas.emergencies-maintenance.q3",
      kind: "mc",
      prompt: "Under 107.9, property damage must be reported when:",
      choices: [
        "Any damage at all occurs",
        "The damage exceeds $5,000",
        "Property other than the sUAS costs more than $500 to repair, or is worth more than $500 if it is a total loss",
      ],
      answer: 2,
      explanation:
        "The threshold is $500, measured by repair cost or by fair market value for a total loss, and only for property other than the drone. Not every minor scratch is reportable.",
      subject: "Emergency Procedures",
      reference: "14 CFR 107.9",
    }),
    q({
      id: "uas.emergencies-maintenance.q4",
      kind: "scenario",
      context:
        "In flight, your drone loses its satellite signal and starts drifting with the wind.",
      prompt: "What has most likely happened, and how should you respond?",
      choices: [
        "It has switched to attitude mode; fly manually to counter the drift and land",
        "The compass is calibrating; wait for it to finish",
        "It has entered RTH; let go of the sticks",
      ],
      answer: 0,
      explanation:
        "Without satellites, many drones lose position hold and drift. RTH depends on GPS, so it may not work in this situation.",
      subject: "UAS Operations",
      reference: "FAA-G-8082-22 Ch. 6",
    }),
    q({
      id: "uas.emergencies-maintenance.q5",
      kind: "mc",
      prompt: "Which is the safest way to store lithium-polymer batteries between jobs?",
      choices: [
        "Fully charged in a hot vehicle",
        "Loose in a bag where the terminals can touch metal tools",
        "At a partial charge in a cool, dry place away from flammables",
      ],
      answer: 2,
      explanation:
        "Partial charge, moderate temperatures and protected terminals reduce stress on the cells and fire risk. Heat and exposed terminals invite failures and short circuits.",
      subject: "UAS Operations",
      reference: "FAA-G-8082-22 Ch. 13",
    }),
    q({
      id: "uas.emergencies-maintenance.q6",
      kind: "mc",
      prompt: "Before relying on return to home, what is most important to verify?",
      choices: [
        "That the camera is recording",
        "That the RTH altitude is above the obstacles along the return path",
        "That the VO is holding the registration certificate",
      ],
      answer: 1,
      explanation:
        "RTH usually flies a straight line, so its altitude must clear any obstacle in the way. Camera recording has nothing to do with a safe return.",
      subject: "UAS Operations",
      reference: "FAA-G-8082-22 Ch. 6",
    }),
    q({
      id: "uas.emergencies-maintenance.q7",
      kind: "mc",
      prompt:
        "During an in-flight emergency that requires immediate action, 107.21 allows the remote PIC to:",
      choices: [
        "Deviate only after receiving ATC permission",
        "Deviate from any Part 107 rule to the extent necessary to meet the emergency",
        "Deviate from any rule, but only while flying below 200 ft AGL",
      ],
      answer: 1,
      explanation:
        "The remote PIC may deviate as needed to meet the emergency and must report in writing if the FAA asks. No ATC permission or altitude condition applies.",
      subject: "Emergency Procedures",
      reference: "14 CFR 107.21",
    }),
    q({
      id: "uas.emergencies-maintenance.q8",
      kind: "mc",
      prompt: "Which event involving a small UAS requires immediate notification of the NTSB?",
      choices: [
        "A serious injury to a person",
        "Damage to a fence costing $600 to repair",
        "A fly-away with no injuries or damage",
      ],
      answer: 0,
      explanation:
        "The NTSB must be notified of unmanned aircraft accidents involving death or serious injury. Property damage alone is reported to the FAA, not the NTSB, for a small UAS.",
      subject: "Emergency Procedures",
      reference: "49 CFR 830.2, 830.5",
    }),
  ],
  practice: [link("/planner", "Practice a preflight briefing with contingency planning")],
};
