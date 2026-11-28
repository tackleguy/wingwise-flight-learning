import type { Module } from "../types";
import { caution, check, diagram, h, info, link, p, q, table, tip, ul } from "../builders";

export const loadingPerformance: Module = {
  id: "loading-performance",
  number: 6,
  title: "Loading & Performance",
  summary:
    "How weight, balance and payload placement affect a small UAS, why load factor rises in turns, and how density altitude, temperature and battery state change performance and endurance.",
  lessons: [
    {
      id: "uas.loading-performance.1",
      title: "Weight, Balance and Payloads",
      minutes: 10,
      objectives: [
        "Explain how weight affects small UAS performance",
        "Keep the center of gravity within limits when adding payloads",
        "Calculate total takeoff weight and compare it with the manufacturer's maximum",
      ],
      blocks: [
        h("Why weight matters"),
        p(
          "Every aircraft must produce enough lift or thrust to support its weight. For a multirotor, the rotors themselves must hold the full weight up, so every extra ounce means the motors spin faster and draw more power. A heavier aircraft climbs more slowly, responds more sluggishly, has less reserve power for gusts, and runs out of battery sooner. The manufacturer's maximum takeoff weight is the limit, and flying near it leaves little margin for anything unexpected.",
        ),
        p(
          "Takeoff weight includes everything on board or attached to the aircraft: the battery, camera, gimbal, propeller guards, lights, mounts and payload. This matters for regulations as well as performance. Part 107's 55-lb limit and the 0.55-lb limit for Category 1 operations over people both count the whole aircraft as it actually flies.",
        ),
        caution(
          "A light accessory can change your category",
          "A drone that weighs just under 0.55 lb (250 g) can go over that limit once you add a strobe, propeller guards or a larger battery. At that point it no longer qualifies as Category 1 for flight over people.",
        ),
        h("Center of gravity"),
        p(
          "The center of gravity (CG) is the point where the aircraft balances. Manufacturers design their aircraft around a CG range and specify where payloads may be mounted. A multirotor's flight controller can keep a slightly off-center aircraft level by running some motors faster than others, but that uses extra energy and leaves less control authority for wind and maneuvering. If the imbalance is large enough, the motors on one side can reach their limit and the aircraft can become uncontrollable.",
        ),
        table(
          ["CG condition", "Multirotor", "Fixed-wing"],
          [
            ["Within limits", "Normal handling and endurance", "Normal stability and control"],
            [
              "Forward of limits",
              "Motors on one side work harder; shorter flight time; less control margin",
              "Nose-heavy; higher stall speed; harder to raise the nose for landing",
            ],
            [
              "Aft of limits",
              "Same imbalance on the other side; risk of losing control",
              "Less stable; stall and spin recovery may be difficult or impossible",
            ],
          ],
        ),
        h("Securing the payload"),
        p(
          "Section 107.49 requires the remote PIC to make sure any object attached to or carried by the aircraft is secure and does not adversely affect its flight characteristics or controllability. A payload that shifts in flight moves the CG while you're in the air, and a loose part can fall on someone below. Check mounts, fasteners and cables before every flight, and remember that any planned release must not create an undue hazard to people or property (107.23).",
        ),
        h("Weight check example"),
        table(
          ["Item", "Weight (lb)"],
          [
            ["Aircraft with battery", "10.6"],
            ["Gimbal and camera", "2.1"],
            ["Anti-collision strobe", "0.1"],
            ["Sensor payload", "2.0"],
            ["Total takeoff weight", "14.8"],
            ["Manufacturer's maximum takeoff weight (example)", "15.4"],
            ["Margin remaining", "0.6"],
          ],
        ),
        p(
          "This aircraft is legal to fly, but 0.6 lb of margin is not much. Expect noticeably shorter flight times and less ability to fight wind, especially on a hot day or at a high-elevation site. If the mission allows it, a lighter payload or a shorter flight plan will leave more reserve.",
        ),
        tip(
          "Weigh it, don't guess",
          "A simple luggage or kitchen scale lets you weigh the aircraft in its actual flying configuration. Write the number in your records whenever the setup changes.",
        ),
        check({
          id: "uas.loading-performance.1.k1",
          kind: "mc",
          prompt:
            "What is likely to happen when a multirotor's payload is mounted well off-center?",
          choices: [
            "The flight controller works some motors harder, reducing endurance and control margin",
            "The aircraft flies faster in the direction of the payload",
            "Nothing, because multirotors are not affected by CG",
          ],
          answer: 0,
          explanation:
            "The flight controller compensates for the imbalance with uneven motor speeds, which costs energy and control margin. Multirotors are definitely affected by CG.",
          subject: "Weight & Balance",
          reference: "FAA-G-8082-22 Ch. 5",
        }),
        check({
          id: "uas.loading-performance.1.k2",
          kind: "calc",
          context:
            "Aircraft with battery: 6.8 lb. Camera: 1.4 lb. Payload: 1.1 lb. Manufacturer's maximum takeoff weight: 9.0 lb.",
          prompt: "Is the aircraft within its weight limit?",
          choices: [
            "Yes, the total is 8.2 lb",
            "No, the total is 9.3 lb, which exceeds the maximum",
            "Yes, because the battery doesn't count toward takeoff weight",
          ],
          answer: 1,
          explanation:
            "6.8 + 1.4 + 1.1 = 9.3 lb, which is 0.3 lb over the 9.0-lb maximum. The battery always counts, because it is on board at takeoff.",
          subject: "Weight & Balance",
          reference: "FAA-G-8082-22 Ch. 5",
        }),
      ],
    },
    {
      id: "uas.loading-performance.2",
      title: "Load Factor, Density Altitude and Battery Performance",
      minutes: 11,
      objectives: [
        "Calculate load factor and stall-speed increase in banked turns",
        "Predict how density altitude and temperature affect performance",
        "Plan endurance using battery state and manufacturer limits",
      ],
      blocks: [
        h("Load factor"),
        p(
          "Load factor is the ratio of the total load the wings or rotors are supporting to the aircraft's actual weight, measured in G. In straight-and-level flight it is 1 G. In a level, coordinated turn, the wing must produce extra lift to keep the aircraft from descending, and the load factor rises with bank angle. At 60° of bank the load factor is 2 G, so the aircraft effectively weighs twice as much.",
        ),
        diagram("load-factor", "Load factor climbs steeply as bank angle increases."),
        table(
          ["Bank angle", "Load factor", "Stall speed increase"],
          [
            ["0°", "1.0 G", "None"],
            ["30°", "About 1.15 G", "About 7%"],
            ["45°", "About 1.41 G", "About 19%"],
            ["60°", "2.0 G", "About 41%"],
          ],
        ),
        p(
          "Stall speed increases in proportion to the square root of the load factor. At 2 G, the square root is about 1.41, so a fixed-wing sUAS that stalls at 20 knots in level flight will stall at about 28 knots in a level 60° banked turn. A fixed-wing drone flying slowly in a steep turn can stall without warning. Multirotors don't stall in the same way, but they must also produce more thrust in steep banks and abrupt maneuvers, and a heavy aircraft at high density altitude may simply lose altitude when the motors run out of extra power.",
        ),
        check({
          id: "uas.loading-performance.2.k1",
          kind: "calc",
          context: "A fixed-wing small UAS stalls at 24 knots in level flight.",
          prompt: "About what will its stall speed be in a level 60° banked turn?",
          choices: ["About 26 knots", "About 34 knots", "About 48 knots"],
          answer: 1,
          explanation:
            "At 60° the load factor is 2 G, and the square root of 2 is about 1.41: 24 × 1.41 ≈ 34 knots. Doubling to 48 knots wrongly multiplies by the load factor itself.",
          subject: "Aerodynamics",
          reference: "FAA-G-8082-22 Ch. 5; PHAK Ch. 5",
        }),
        h("Density altitude and temperature"),
        p(
          "On a hot day at a high-elevation site, the air is thin, and rotors and propellers produce less thrust for each revolution. The aircraft needs more power just to hover, so climb rate, payload capacity and flight time all shrink. Many manufacturers publish a maximum service ceiling in feet above sea level, and flying near it can leave little reserve power. Heat also adds stress to motors, batteries and electronics, which may already be running hard.",
        ),
        h("Battery state and endurance"),
        p(
          "Most small UAS use lithium-polymer (LiPo) or lithium-ion batteries. Capacity is rated in milliamp-hours or watt-hours; watt-hours equal volts times amp-hours, so a 15.4-volt, 5.0-amp-hour pack holds about 77 Wh. As a battery discharges its voltage drops, and under heavy load — climbing, fighting wind or carrying weight — it sags further. Cold raises a battery's internal resistance, which can trigger low-voltage warnings early, and every battery loses capacity as it ages through charge cycles.",
        ),
        table(
          ["Factor", "Effect on endurance", "What to do"],
          [
            [
              "Cold temperatures",
              "Less usable capacity; sudden voltage sag",
              "Keep packs warm, hover briefly after takeoff, and land with extra reserve",
            ],
            [
              "Heat",
              "Motors and batteries overheat",
              "Shade your equipment, allow cooling between flights, and never charge a hot pack",
            ],
            [
              "Strong wind",
              "More power to hold position and to fly upwind",
              "Fly the upwind leg first and shorten the mission",
            ],
            [
              "Heavy payload",
              "Higher current draw",
              "Stay well below maximum takeoff weight when you can",
            ],
            [
              "Old or damaged battery",
              "Reduced capacity and higher risk of failure",
              "Track cycles and retire weak or swollen packs",
            ],
          ],
        ),
        h("Respect the manufacturer's limits"),
        ul(
          "Maximum takeoff weight and approved payloads",
          "Maximum wind resistance",
          "Operating temperature range",
          "Maximum service ceiling above sea level",
          "Maximum speed and climb or descent rates",
          "Precipitation and moisture limits",
          "Approved propellers, batteries and chargers",
        ),
        info(
          "Descend with care",
          "A multirotor that descends straight down quickly can settle into its own downwash, a condition called vortex ring state, and lose lift or start to wobble. Descend at a moderate rate, or add some forward motion during the descent.",
        ),
        tip(
          "Set a personal reserve",
          "Decide before the flight how much battery you want left when you land, and treat the low-battery warning as 'land now'. Voltage can drop quickly once a pack is nearly empty.",
        ),
        check({
          id: "uas.loading-performance.2.k2",
          kind: "mc",
          prompt: "Why does a cold battery often trigger an early low-voltage warning?",
          choices: [
            "Cold raises the battery's internal resistance, so voltage sags under load",
            "Cold air is less dense, so the motors draw less current",
            "Cold makes the aircraft lighter",
          ],
          answer: 0,
          explanation:
            "Higher internal resistance in cold cells causes voltage to sag when current is drawn. Cold air is actually denser, not thinner.",
          subject: "UAS Operations",
          reference: "FAA-G-8082-22 Ch. 9",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.loading-performance.f1",
      front: "Load factor in a level 60° bank",
      back: "2 G; stall speed increases about 41%.",
    },
    {
      id: "uas.loading-performance.f2",
      front: "How stall speed changes with load factor",
      back: "Stall speed increases with the square root of the load factor.",
    },
    {
      id: "uas.loading-performance.f3",
      front: "Forward CG (fixed-wing)",
      back: "Nose-heavy, higher stall speed, harder to raise the nose.",
    },
    {
      id: "uas.loading-performance.f4",
      front: "What counts toward takeoff weight",
      back: "Everything on board or attached: battery, camera, gimbal, guards, lights and payload.",
    },
    {
      id: "uas.loading-performance.f5",
      front: "Effect of cold on lithium batteries",
      back: "Higher internal resistance, voltage sag and less usable capacity.",
    },
    {
      id: "uas.loading-performance.f6",
      front: "Watt-hours",
      back: "Volts × amp-hours; a 15.4 V, 5.0 Ah pack holds about 77 Wh.",
    },
  ],
  quiz: [
    q({
      id: "uas.loading-performance.q1",
      kind: "mc",
      prompt: "What is the load factor in a level, coordinated 60° banked turn?",
      choices: ["1.41 G", "2.0 G", "3.0 G"],
      answer: 1,
      explanation:
        "At 60° of bank the load factor is 2 G. 1.41 G is the load factor at 45° — and also the stall-speed multiplier at 60°, which is why it's tempting.",
      subject: "Aerodynamics",
      reference: "FAA-G-8082-22 Ch. 5; PHAK Ch. 5",
    }),
    q({
      id: "uas.loading-performance.q2",
      kind: "calc",
      context: "A fixed-wing small UAS stalls at 30 knots in level flight.",
      prompt: "About what is its stall speed in a level 60° banked turn?",
      choices: ["About 42 knots", "About 60 knots", "About 35 knots"],
      answer: 0,
      explanation:
        "Stall speed rises by the square root of the 2-G load factor (about 1.41): 30 × 1.41 ≈ 42 knots. 60 knots doubles the speed instead of using the square root.",
      subject: "Aerodynamics",
      reference: "FAA-G-8082-22 Ch. 5",
    }),
    q({
      id: "uas.loading-performance.q3",
      kind: "mc",
      prompt: "Increasing the weight of a small UAS will generally:",
      choices: [
        "Increase flight time",
        "Not affect performance unless the CG changes",
        "Decrease endurance and climb performance",
      ],
      answer: 2,
      explanation:
        "More weight requires more thrust and power, so endurance and climb rate drop. Weight affects performance even when the CG stays the same.",
      subject: "Weight & Balance",
      reference: "FAA-G-8082-22 Ch. 5",
    }),
    q({
      id: "uas.loading-performance.q4",
      kind: "mc",
      prompt: "On a hot day at a high-elevation site, a multirotor will most likely:",
      choices: [
        "Need more power to hover and have shorter endurance",
        "Hover more efficiently because hot air rises",
        "Perform the same as at sea level",
      ],
      answer: 0,
      explanation:
        "High density altitude means thin air, so the rotors must work harder. Rising warm air doesn't make up for the lost thrust.",
      subject: "Performance",
      reference: "FAA-G-8082-22 Ch. 4, Ch. 9",
    }),
    q({
      id: "uas.loading-performance.q5",
      kind: "mc",
      prompt: "What does 14 CFR 107.49 require regarding objects carried by a small UAS?",
      choices: [
        "They must weigh less than 5 lb",
        "They must be secure and not adversely affect flight characteristics or controllability",
        "They must be approved by the FAA before flight",
      ],
      answer: 1,
      explanation:
        "107.49 requires payloads to be secure and not degrade handling. Part 107 sets no separate payload weight limit or FAA payload approval.",
      subject: "Weight & Balance",
      reference: "14 CFR 107.49",
    }),
    q({
      id: "uas.loading-performance.q6",
      kind: "mc",
      prompt: "An aft CG in a fixed-wing small UAS tends to make the aircraft:",
      choices: [
        "Nose-heavy",
        "More stable and harder to stall",
        "Less stable, with possibly difficult stall recovery",
      ],
      answer: 2,
      explanation:
        "An aft CG reduces stability and can make stall and spin recovery difficult. Nose-heavy handling comes from a forward CG.",
      subject: "Weight & Balance",
      reference: "PHAK Ch. 10; FAA-G-8082-22 Ch. 5",
    }),
    q({
      id: "uas.loading-performance.q7",
      kind: "mc",
      prompt: "What is the best response to a low-battery warning in flight?",
      choices: [
        "Land promptly, because voltage can drop quickly once the warning appears",
        "Continue the mission; the warning has a large built-in margin",
        "Climb higher to improve the signal",
      ],
      answer: 0,
      explanation:
        "Remaining capacity falls fast near the end of a discharge, especially under load or in the cold. Climbing uses even more power.",
      subject: "UAS Operations",
      reference: "FAA-G-8082-22 Ch. 9",
    }),
    q({
      id: "uas.loading-performance.q8",
      kind: "mc",
      prompt:
        "Before flying a heavy payload at a mountain site, which manufacturer limits are most important to check?",
      choices: [
        "Maximum transmission range only",
        "Maximum service ceiling and maximum takeoff weight",
        "Maximum horizontal speed only",
      ],
      answer: 1,
      explanation:
        "High elevation and a heavy payload both cut into thrust margin, so the service ceiling and weight limit are critical. Range and speed matter, but they don't address that risk.",
      subject: "Performance",
      reference: "FAA-G-8082-22 Ch. 9",
    }),
  ],
  practice: [
    link("/navigation", "Use the E6B calculator for performance math"),
    link("/weather", "Practice density altitude and go/no-go scenarios"),
  ],
};
