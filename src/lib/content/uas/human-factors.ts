import type { Module } from "../types";
import { caution, check, h, link, ol, p, q, table, tip, ul, warning } from "../builders";

export const humanFactors: Module = {
  id: "human-factors",
  number: 8,
  title: "Human Factors, CRM & ADM",
  summary:
    "Decision-making tools such as IMSAFE, PAVE, DECIDE and the 3P model, the five hazardous attitudes, crew resource management, situational awareness and the physiology of a fit remote pilot.",
  lessons: [
    {
      id: "uas.human-factors.1",
      title: "Aeronautical Decision-Making Tools",
      minutes: 10,
      objectives: [
        "Use IMSAFE to assess your own fitness to fly",
        "Apply PAVE to identify risks before a mission",
        "Work through DECIDE and the 3P model during a flight",
      ],
      blocks: [
        h("What ADM is"),
        p(
          "Aeronautical decision-making (ADM) is a systematic way of thinking through what you see, what it means and what to do about it. Most aviation accidents involve human error rather than a mechanical failure, and drone operations are no different. The good news is that decision-making is a skill you can practice. The FAA teaches several short memory aids that turn good judgment into a habit.",
        ),
        h("IMSAFE: are you fit to fly?"),
        table(
          ["Letter", "Ask yourself"],
          [
            ["I – Illness", "Am I sick, or do I have symptoms that could distract me?"],
            [
              "M – Medication",
              "Am I taking anything, prescription or over-the-counter, that could affect alertness or judgment?",
            ],
            ["S – Stress", "Are work, family or money worries on my mind?"],
            [
              "A – Alcohol",
              "Have I had a drink in the last 8 hours, or do I still feel any effects?",
            ],
            ["F – Fatigue", "Did I sleep well? Am I tired after a long day?"],
            ["E – Emotion", "Am I upset, angry or grieving?"],
          ],
        ),
        h("PAVE: spot the risks"),
        ul(
          "P – Pilot: your IMSAFE results, experience with this aircraft and this kind of job, and recent practice.",
          "A – Aircraft: condition, batteries, firmware, and whether this aircraft is right for the task.",
          "V – enVironment: weather, airspace, obstacles, people on the ground, radio interference, terrain and lighting.",
          "E – External pressures: client deadlines, wanting to impress, getting 'the shot', or the cost of rescheduling.",
        ),
        tip(
          "External pressures are the sneakiest",
          "Set personal minimums before you reach the job site — maximum wind, minimum battery reserve, minimum visibility — and agree with your client ahead of time that weather may postpone the job. Decisions made calmly at home are better than decisions made under pressure in the field.",
        ),
        h("DECIDE: a step-by-step model"),
        ol(
          "Detect that a change has occurred, such as a rising wind or a warning on the screen.",
          "Estimate whether you need to react to it.",
          "Choose a desirable outcome for the flight.",
          "Identify actions that could successfully control the change.",
          "Do the necessary actions.",
          "Evaluate the effect of those actions, and repeat if needed.",
        ),
        h("The 3P model"),
        p(
          "The 3P model is a simple, continuous loop: Perceive, Process, Perform. First, perceive the hazards — anything that could contribute to an accident. Then process them by asking how each could hurt you; the CARE checklist (Consequences, Alternatives, Reality, External factors) helps here. Finally, perform by acting on the risk, using TEAM: Transfer it, Eliminate it, Accept it, or Mitigate it. Then start the loop again, because conditions keep changing throughout a flight.",
        ),
        p(
          "Here's how it works in practice. Midway through a roof inspection, you perceive that the gusts are getting stronger and the drone is drifting near a tree line. You process the risk: a gust could push the aircraft into the branches, and the battery is draining faster than planned. You perform by mitigating — moving the aircraft away from the trees, shortening the mission and landing early — and you keep watching for the next change.",
        ),
        caution(
          "Don't let the plan fly you",
          "Plan continuation bias — pressing on with the original plan even as conditions get worse — is behind many accidents. Decide in advance what will make you land, and honor that decision.",
        ),
        check({
          id: "uas.human-factors.1.k1",
          kind: "mc",
          prompt: "In the PAVE checklist, what does the E stand for?",
          choices: ["Emotion", "External pressures", "Equipment"],
          answer: 1,
          explanation:
            "PAVE stands for Pilot, Aircraft, enVironment and External pressures. Emotion is the E in IMSAFE, which is part of the Pilot item.",
          subject: "ADM",
          reference: "PHAK Ch. 2; FAA-G-8082-22 Ch. 11",
        }),
        check({
          id: "uas.human-factors.1.k2",
          kind: "mc",
          prompt: "What is the first step of the 3P model?",
          choices: ["Perform", "Process", "Perceive"],
          answer: 2,
          explanation:
            "You must perceive a hazard before you can process its risk and perform an action. Performing first would mean acting before understanding the problem.",
          subject: "ADM",
          reference: "PHAK Ch. 2",
        }),
      ],
    },
    {
      id: "uas.human-factors.2",
      title: "Hazardous Attitudes, CRM and Situational Awareness",
      minutes: 11,
      objectives: [
        "Recognize the five hazardous attitudes and their antidotes",
        "Apply crew resource management with visual observers and other crew members",
        "Maintain situational awareness and manage workload",
      ],
      blocks: [
        h("The five hazardous attitudes"),
        p(
          "The FAA has identified five attitudes that lead pilots into poor decisions. Everyone has them sometimes; the skill is recognizing the thought as it happens and answering it with its antidote. Say the antidote to yourself, out loud if it helps. The knowledge test often describes a pilot's thinking and asks you to name the attitude.",
        ),
        table(
          ["Attitude", "Sounds like", "Antidote"],
          [
            [
              "Anti-authority",
              "'Don't tell me what to do.'",
              "'Follow the rules. They are usually right.'",
            ],
            ["Impulsivity", "'Do something — quickly!'", "'Not so fast. Think first.'"],
            ["Invulnerability", "'It won't happen to me.'", "'It could happen to me.'"],
            ["Macho", "'I can do it.'", "'Taking chances is foolish.'"],
            ["Resignation", "'What's the use?'", "'I'm not helpless. I can make a difference.'"],
          ],
        ),
        p(
          "In drone work these attitudes show up in familiar ways. Anti-authority is skipping a LAANC request because 'nobody will notice'. Impulsivity is launching before the preflight is finished because the light is perfect. Invulnerability is flying a swollen battery one more time, macho is threading the drone between wires to impress a client, and resignation is letting a fly-away go without trying to regain control or warn anyone.",
        ),
        warning(
          "Watch for 'get-the-shot-itis'",
          "The drone version of 'get-there-itis' is the urge to get the shot no matter what. A client who wants one more pass, or a sunset that won't wait, can push you past your limits. No image is worth an accident.",
        ),
        h("Crew resource management"),
        p(
          "Crew resource management (CRM) means using every resource available — people, equipment and information — to fly safely. On a drone crew that includes the remote PIC, any person manipulating the controls, visual observers, and others such as a camera operator or site safety lead. Part 107 requires the crew to maintain effective communication at all times, and the remote PIC keeps final authority. Good CRM turns a group of individuals into a team that catches each other's mistakes.",
        ),
        ul(
          "Brief before every flight: the mission, roles, hazards, callouts, and emergency and contingency procedures (107.49).",
          "Use short, standard callouts such as 'Traffic, east, low' or 'Lost visual'.",
          "Keep talk to essentials during takeoff, landing and other critical moments.",
          "Make it clear that anyone may call 'stop' for a safety concern.",
          "Debrief afterward: what went well, and what to do differently next time.",
        ),
        tip(
          "Agree on directions in advance",
          "Clock positions or compass directions only work if the whole crew uses the same reference. Settle on it during the briefing, for example compass directions from the launch point.",
        ),
        h("Situational awareness"),
        p(
          "Situational awareness is the accurate perception and understanding of everything affecting the flight — the pilot, aircraft, environment and external pressures — before, during and after it. Drone pilots lose it most often by staring at the screen while the aircraft and the airspace around it go unwatched. Fatigue, stress, work overload and complacency all erode it. Recognizing those threats is the first step to protecting yourself from them.",
        ),
        table(
          ["Threat to awareness", "Countermeasure"],
          [
            [
              "Fixation on the camera screen",
              "Look up often, and let the VO watch the aircraft and airspace",
            ],
            ["Task saturation", "Split duties, simplify the mission, or pause in a stable hover"],
            [
              "Complacency on routine jobs",
              "Use the checklist every time, even for familiar sites",
            ],
            [
              "Losing track of the aircraft's orientation",
              "Keep the nose pointed away when you can, and use orientation lights and the app's map",
            ],
            ["Fatigue at the end of a long day", "Set duty limits and take regular breaks"],
          ],
        ),
        check({
          id: "uas.human-factors.2.k1",
          kind: "scenario",
          context:
            "A remote pilot thinks: 'Those rules are written for beginners. They don't really apply to someone with my experience.'",
          prompt: "Which hazardous attitude is this, and what is its antidote?",
          choices: [
            "Invulnerability — 'It could happen to me.'",
            "Anti-authority — 'Follow the rules. They are usually right.'",
            "Macho — 'Taking chances is foolish.'",
          ],
          answer: 1,
          explanation:
            "Resenting or dismissing rules is anti-authority. Invulnerability is believing accidents happen only to others, which is a different thought.",
          subject: "ADM",
          reference: "PHAK Ch. 2; FAA-G-8082-22 Ch. 11",
        }),
        check({
          id: "uas.human-factors.2.k2",
          kind: "mc",
          prompt: "Which of these is an example of effective crew resource management?",
          choices: [
            "The remote PIC briefs roles, callouts and emergency procedures before the flight",
            "The VO stays quiet about traffic to avoid distracting the remote PIC",
            "The person manipulating the controls changes the mission plan without telling anyone",
          ],
          answer: 0,
          explanation:
            "A thorough briefing builds shared understanding, which is the heart of CRM. A VO who withholds traffic calls defeats the purpose of having a VO.",
          subject: "Human Factors",
          reference: "FAA-G-8082-22 Ch. 7; 14 CFR 107.49",
        }),
      ],
    },
    {
      id: "uas.human-factors.3",
      title: "Physiology: Staying Fit for the Mission",
      minutes: 10,
      objectives: [
        "Recognize and prevent dehydration, heatstroke and hyperventilation",
        "Explain how stress, fatigue, alcohol and medications degrade performance",
        "Use an effective visual scanning technique",
      ],
      blocks: [
        h("Your body is part of the system"),
        p(
          "Remote pilots often stand outside for hours in sun, heat, wind or cold, juggling a controller, a client and a busy site. Your body's condition directly affects your judgment, reaction time and vision. Section 107.17 says you may not act as a crew member if you know or have reason to know of a physical or mental condition that would interfere with safe operation. Learning the warning signs lets you catch problems before they cause mistakes.",
        ),
        table(
          ["Condition", "Warning signs", "Prevention and response"],
          [
            [
              "Dehydration",
              "Headache, fatigue, cramps, dizziness, dry mouth",
              "Drink water regularly before you feel thirsty, use shade, and limit caffeine",
            ],
            [
              "Heatstroke",
              "The body can no longer control its temperature: confusion, hot skin, collapse",
              "Rest in the shade and cool down; treat severe symptoms as a medical emergency",
            ],
            [
              "Hyperventilation",
              "Breathing too fast from stress or anxiety; dizziness, tingling, visual changes",
              "Slow your breathing rate; talking aloud or breathing into a paper bag helps",
            ],
            [
              "Fatigue",
              "Poor concentration, slow reactions, careless mistakes",
              "Get enough sleep, set duty limits and take breaks",
            ],
            [
              "Stress",
              "Distraction, tunnel vision, poor decisions",
              "Recognize it, manage workload, and postpone if you're overwhelmed",
            ],
          ],
        ),
        h("Stress and fatigue"),
        p(
          "Acute stress is your reaction to an immediate threat, like a sudden warning on the screen. Chronic stress builds over time from ongoing problems such as money or relationship troubles, and it can quietly wear down your performance. Fatigue also comes in two forms: acute fatigue from a long day, which rest fixes, and chronic fatigue that builds over days or weeks. Fatigue is especially dangerous because you may not notice it until you've already made a serious mistake.",
        ),
        h("Alcohol and medications"),
        p(
          "Alcohol is a depressant that impairs judgment, coordination and vision even in small amounts, and a hangover keeps degrading performance after the alcohol itself is gone. The 8-hour and 0.04 percent limits are legal minimums, not a guarantee that you are safe. Many common over-the-counter medicines — antihistamines, some cold remedies, sleep aids and certain pain relievers — can cause drowsiness or slow your reactions. Read the label; if it warns against driving or operating machinery, don't fly, and remember that the illness you're treating can be a problem too.",
        ),
        warning(
          "Legal isn't the same as safe",
          "91.17, applied to drone crews by 107.27, prohibits acting as a crew member while using any drug that affects your faculties in a way contrary to safety. Marijuana remains illegal under federal law, even where a state allows it. When in doubt, don't fly.",
        ),
        h("Vision and scanning"),
        p(
          "Spotting other aircraft is mostly a visual job, and your eyes have limits. Switching between a bright screen up close and a distant aircraft takes time to refocus, and staring at an empty sky lets your eyes relax to a short focal distance, called empty-field myopia. The recommended technique is a series of short, regularly spaced eye movements, each no more than about 10°, pausing on each area for at least a second. Sweep the whole sky this way, not just where the drone is.",
        ),
        tip(
          "No movement is the warning sign",
          "An aircraft on a collision course shows little or no movement against the background, then seems to grow suddenly as it gets close. If something isn't moving across your view but is getting bigger, act immediately.",
        ),
        ul(
          "At night, your eyes need about 30 minutes to fully adapt to the dark, and a bright screen can undo that adaptation — dim it.",
          "To see a dim object at night, look slightly to one side of it rather than straight at it.",
          "A single light stared at against a dark sky can seem to move (autokinesis); keep your eyes moving.",
          "Polarized sunglasses can make some controller screens hard to read, so check before the flight.",
        ),
        check({
          id: "uas.human-factors.3.k1",
          kind: "mc",
          prompt: "What is the best way to recover from hyperventilation?",
          choices: [
            "Slow the breathing rate; talking aloud or breathing into a paper bag helps",
            "Breathe faster and deeper to get more oxygen",
            "Drink a caffeinated beverage",
          ],
          answer: 0,
          explanation:
            "Hyperventilation is caused by breathing too fast, which drives down carbon dioxide; slowing down restores the balance. Breathing faster makes it worse.",
          subject: "Human Factors",
          reference: "PHAK Ch. 17; FAA-G-8082-22 Ch. 10",
        }),
        check({
          id: "uas.human-factors.3.k2",
          kind: "mc",
          prompt: "Which scanning technique does the FAA recommend for spotting other aircraft?",
          choices: [
            "Sweep the eyes continuously across the sky without stopping",
            "Use short, regularly spaced eye movements, pausing on each area for about a second",
            "Stare at one point and rely on peripheral vision",
          ],
          answer: 1,
          explanation:
            "Your eyes detect objects best when they stop briefly on each area. A continuous sweep doesn't give them time to focus, and staring invites empty-field myopia.",
          subject: "Human Factors",
          reference: "AIM 8-1-6; PHAK Ch. 17",
        }),
      ],
    },
  ],
  flashcards: [
    {
      id: "uas.human-factors.f1",
      front: "IMSAFE",
      back: "Illness, Medication, Stress, Alcohol, Fatigue, Emotion.",
    },
    {
      id: "uas.human-factors.f2",
      front: "PAVE",
      back: "Pilot, Aircraft, enVironment, External pressures.",
    },
    {
      id: "uas.human-factors.f3",
      front: "DECIDE",
      back: "Detect, Estimate, Choose, Identify, Do, Evaluate.",
    },
    {
      id: "uas.human-factors.f4",
      front: "3P model",
      back: "Perceive, Process, Perform — repeated throughout the flight.",
    },
    {
      id: "uas.human-factors.f5",
      front: "Antidote to impulsivity",
      back: "'Not so fast. Think first.'",
    },
    {
      id: "uas.human-factors.f6",
      front: "Treating hyperventilation",
      back: "Slow the breathing rate; talking aloud or breathing into a paper bag helps.",
    },
  ],
  quiz: [
    q({
      id: "uas.human-factors.q1",
      kind: "mc",
      prompt: "What is the antidote to the hazardous attitude of resignation?",
      choices: [
        "'Not so fast. Think first.'",
        "'I'm not helpless. I can make a difference.'",
        "'Taking chances is foolish.'",
      ],
      answer: 1,
      explanation:
        "Resignation is the feeling that nothing you do matters, and its antidote is 'I'm not helpless.' 'Not so fast' answers impulsivity.",
      subject: "ADM",
      reference: "PHAK Ch. 2",
    }),
    q({
      id: "uas.human-factors.q2",
      kind: "scenario",
      context:
        "A remote pilot keeps flying as a thunderstorm approaches, thinking, 'Lightning strikes happen to other people.'",
      prompt: "Which hazardous attitude is this?",
      choices: ["Invulnerability", "Macho", "Impulsivity"],
      answer: 0,
      explanation:
        "Believing accidents only happen to others is invulnerability. Macho is about proving yourself, which is a different motive.",
      subject: "ADM",
      reference: "PHAK Ch. 2; FAA-G-8082-22 Ch. 11",
    }),
    q({
      id: "uas.human-factors.q3",
      kind: "mc",
      prompt: "In the DECIDE model, what comes right after 'Choose a desirable outcome'?",
      choices: ["Detect the problem", "Evaluate the effect", "Identify solutions"],
      answer: 2,
      explanation:
        "The order is Detect, Estimate, Choose, Identify, Do, Evaluate. Evaluating comes last, after you have acted.",
      subject: "ADM",
      reference: "PHAK Ch. 2",
    }),
    q({
      id: "uas.human-factors.q4",
      kind: "mc",
      prompt: "Which is the best example of crew resource management?",
      choices: [
        "Using the VO to call out traffic and hazards with agreed phrases",
        "Having the remote PIC handle every task alone",
        "Turning off the radio to reduce distraction",
      ],
      answer: 0,
      explanation:
        "CRM is about using all available resources, including your crew. Doing everything alone throws away the help a VO provides.",
      subject: "Human Factors",
      reference: "FAA-G-8082-22 Ch. 7",
    }),
    q({
      id: "uas.human-factors.q5",
      kind: "mc",
      prompt:
        "Which condition results from breathing too rapidly, lowering the carbon dioxide level in the blood?",
      choices: ["Hypoxia", "Hyperventilation", "Dehydration"],
      answer: 1,
      explanation:
        "Hyperventilation is excessive breathing that drives down carbon dioxide. Hypoxia is a lack of oxygen, which is rarely a factor at drone operating altitudes.",
      subject: "Human Factors",
      reference: "PHAK Ch. 17; FAA-G-8082-22 Ch. 10",
    }),
    q({
      id: "uas.human-factors.q6",
      kind: "mc",
      prompt:
        "Under 91.17, as applied by 107.27, a crew member may not act within how many hours after drinking alcohol?",
      choices: ["4 hours", "12 hours", "8 hours"],
      answer: 2,
      explanation:
        "The rule is 8 hours, plus no impairment and less than 0.04 percent alcohol. Waiting 12 hours is a sensible personal choice, but it isn't the regulation.",
      subject: "Regulations",
      reference: "14 CFR 107.27; 14 CFR 91.17",
    }),
    q({
      id: "uas.human-factors.q7",
      kind: "mc",
      prompt: "Which statement about fatigue is correct?",
      choices: [
        "It may not be apparent until serious errors are made",
        "It is easy to recognize and rarely leads to errors",
        "A cup of coffee eliminates chronic fatigue",
      ],
      answer: 0,
      explanation:
        "Fatigue is hazardous precisely because it is hard to notice in yourself. Caffeine can mask tiredness but doesn't cure chronic fatigue.",
      subject: "Human Factors",
      reference: "PHAK Ch. 17; FAA-G-8082-22 Ch. 10",
    }),
    q({
      id: "uas.human-factors.q8",
      kind: "mc",
      prompt: "In the PAVE checklist, a client's tight deadline belongs under:",
      choices: ["Pilot", "External pressures", "enVironment"],
      answer: 1,
      explanation:
        "Deadlines and client expectations are external pressures. The environment item covers weather, airspace, terrain and the site itself.",
      subject: "ADM",
      reference: "PHAK Ch. 2",
    }),
  ],
  practice: [link("/weather", "Practice go/no-go decisions with weather scenarios")],
};
