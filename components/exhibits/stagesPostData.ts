import type { StageLensConfig } from "./stagesData";

export const POST_STAGES_LENS_DATA: Record<string, StageLensConfig> = {
  pluralist: {
    id: "pluralist",
    stageName: "The Pluralist",
    orderTag: "Kegan Order 4/5 · Cook-Greuter 4/5",
    ariaLabel:
      "The Pluralist interactive 2.5D kaleidoscope prisms and grounded compass exhibit",
    pokeLabel: "Test a firm call needed",
    colors: {
      left: "#3B6B4F",
      mid: "#C86B3B",
      open: "#D9A441",
    },
    defaultScenarioId: "decision",
    initialSlider: -10,
    detentLabel: "GROUNDED COMPASS",
    leverTitle: "Nuance / Grounded Call Lever",
    scaleLabels: [
      "−100% Drifting in Prisms",
      "0% Endless Dialogue",
      "+100% Humble Conviction (Object)",
    ],
    readoutLabels: {
      fused: "Drifting in Prisms",
      edge: "Stuck in Dialogue",
      objectEarly: "Grounded Compass (Object)",
      objectFull: "Humble Decisiveness",
    },
    presets: [
      { label: "Drifting Prisms", value: -82, isActive: (s) => s <= -30 },
      { label: "Endless Dialogue", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "Grounded Call", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Humble Spine", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Inside relativism: every lens glitters equally, leaving you with no ground to stand on when action is needed.",
      edge:
        "Anti-ranking becomes its own rigid rule: you keep unpacking context so nobody gets excluded—while inertia decides for you.",
      object:
        "Grounded compass: every prism stays lit on the ring while your needle points cleanly—partial, humble, and decisive.",
      pokeFused:
        "When a firm decision was needed, the prisms scattered further—refusing to rank any view left no steering wheel.",
      pokeEdge:
        "Feel the dialogue loop tighten: validating six angles feels fairer than choosing one, yet the clock keeps running.",
      pokeObject:
        "You honored every prism in the room and still set a clear 2-week direction—humility and spine together.",
    },
    layers: {
      glance: {
        badge: "Glance · Kaleidoscope & Compass",
        caption:
          "Seeing every perspective is a gift—until ‘never rank a frame’ freezes you. Drop the golden compass needle to choose with humble spine.",
        anchorFused: "ALL ANGLES · NO NEEDLE",
        anchorEdge: "DIALOGUE LOOP · STALLED",
        anchorObject: "PARTIAL MAP · CLEAR STEP",
        hudTitle: "Nuance × Action",
        hudLeft: "Relative",
        hudRight: "Hedging",
        hudTop: "Clear Call",
        hudCurve: "Order 4/5 → 5",
        hudBadges: { fused: "DRIFT", edge: "HEDGE", object: "COMPASS" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray reveals the invisible absolute inside relativism: equating *any* firm boundary with coercion keeps the compass unplanted.",
        anchorFused: "SUBJECT: ANTI-RANKING",
        anchorEdge: "FEAR OF COERCION",
        anchorObject: "PROVISIONAL COMMITMENT",
        hudTitle: "Subject ↔ Object",
        hudLeft: "Relativism",
        hudRight: "Caveats",
        hudTop: "Stewardship",
        hudCurve: "4/5 → 5",
        hudBadges: { fused: "SUBJECT", edge: "STALL", object: "OBJECT" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Differentiated pluralism listens deeply to excluded voices *and* traditional folks alike—acting cleanly without pretending to be absolute.",
        anchorFused: "SUPERIOR TO CERTAINTY",
        anchorEdge: "PARALYSIS BY CONTEXT",
        anchorObject: "HUMBLE CONVICTION",
        hudTitle: "Empathy × Spine",
        hudLeft: "Detached",
        hudRight: "Hesitant",
        hudTop: "Principled",
        hudCurve: "Strategist Edge",
        hudBadges: { fused: "FLOAT", edge: "PAUSE", object: "STEADY" },
      },
      gold: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Differentiated pluralism listens deeply to excluded voices *and* traditional folks alike—acting cleanly without pretending to be absolute.",
        anchorFused: "SUPERIOR TO CERTAINTY",
        anchorEdge: "PARALYSIS BY CONTEXT",
        anchorObject: "HUMBLE CONVICTION",
        hudTitle: "Empathy × Spine",
        hudLeft: "Detached",
        hudRight: "Hesitant",
        hudTop: "Principled",
        hudCurve: "Strategist Edge",
        hudBadges: { fused: "FLOAT", edge: "PAUSE", object: "STEADY" },
      },
    },
    xray: {
      objectSees:
        "Your own Achiever frame as one partial, culturally shaped map among many—opening deep empathy and spotting excluded voices.",
      subjectRuns:
        "The anti-ranking rule itself: insisting that no frame can be chosen cleanly makes firm boundaries look coercive.",
      bargain:
        "Keep every option open and hedge every claim so nobody feels imposed upon—even when the group needs direction.",
      fallbackTrigger:
        "Tight deadlines, organizational crisis, or fatigue with endless nuance.",
      fallbackTo: "The Achiever (Order 4 decisive execution)",
    },
    ripening: {
      horizontal:
        "Organismic empathy and genuine dialogue that welcomes traditional voices too—turning systemic awareness into practical relief rather than endless critique.",
      stretchTrap:
        "Quiet intellectual snobbery toward ‘conventional’ people or perpetual deconstruction that refuses to take responsibility.",
      nextHorizon: "The Strategist · Principled Systems Stewardship",
      scholarship:
        "Robert Kegan (Order 4/5), Susanne Cook-Greuter (Individualist 4/5), William Torbert (Redefining), and Daisaku Ikeda (dialogue across difference).",
    },
    scenarios: [
      {
        id: "decision",
        label: "Team stuck in nuance",
        defaultSlider: -10,
        seedSentence:
          "If I state a firm boundary or call, I’m imposing my frame on others",
        fused: {
          thoughts: [
            "“Every side has valid truth.”",
            "“Don’t rank one above another.”",
          ],
          bodyCue:
            "Open shoulders yet a floating belly—adding one more caveat to every point until momentum evaporates.",
          innerVoice:
            "“Who am I to prioritize one direction when six lenses are alive in this room?”",
          microStep: {
            b: "Summarize the two main perspectives warmly, then name one clear 2-week test—humility plus action.",
            p: "Name both valid perspectives cleanly, then recommend one concrete 2-week trial without hedging.",
          },
        },
        edge: {
          thoughts: [
            "“Let’s schedule one more sync.”",
            "“What if someone feels unheard?”",
          ],
          bodyCue:
            "Mental fatigue behind the eyes from holding six competing threads open without picking up a needle.",
          innerVoice:
            "“I know we need traction, yet choosing feels like silencing the corners that didn’t win.”",
          microStep: {
            b: "Bring this exact edge to Grow Step 6—practice one clean provisional call this week.",
            p: "Test one clean provisional decision in Grow Step 6 and see whether the team actually feels relieved.",
          },
        },
        object: {
          thoughts: [
            "“Partial map, clean step.”",
            "“Reversible, not absolute.”",
          ],
          bodyCue:
            "Warm chest, grounded feet—speaking plainly in 15 words while staying completely open to revision.",
          innerVoice:
            "“Our map is partial AND taking a clear step today is how we serve the people waiting on us.”",
          microStep: {
            b: "Make one clear recommendation today using ‘Here is my best read right now—let’s test it together.’",
            p: "State one clear call in plain words today—open to feedback, free of caveats.",
          },
        },
      },
      {
        id: "traditional",
        label: "Plain traditional voice",
        defaultSlider: -45,
        seedSentence:
          "Anyone speaking in plain certainties hasn’t unpacked their conditioning yet",
        fused: {
          thoughts: [
            "“They haven’t unpacked that.”",
            "“So oversimplified…”",
          ],
          bodyCue:
            "Subtle tightening behind the eyes—staying polite outward while feeling three steps removed inside.",
          innerVoice:
            "“How do I talk warmly when their language sounds completely black-and-white?”",
          microStep: {
            b: "Listen for the living care underneath their plain traditional phrasing—cherry, plum, peach, and damson includes them too.",
            p: "Listen past their vocabulary for the real human concern they are trying to protect.",
          },
        },
        edge: {
          thoughts: [
            "“Should I nudge them?”",
            "“Wait—am I ranking too?”",
          ],
          bodyCue:
            "Catching the ironic contradiction in your chest: quietly grading someone else for grading things.",
          innerVoice:
            "“I critique hierarchy, yet part of me is placing nuance above plain sincerity.”",
          microStep: {
            b: "Honor their plain wisdom directly—ask what real life taught them that works.",
            p: "Ask one genuine question about what practical truth their experience taught them.",
          },
        },
        object: {
          thoughts: [
            "“Different words, shared earth.”",
            "“I can learn from plainness.”",
          ],
          bodyCue:
            "Soft jaw, relaxed belly—meeting people cleanly in their own idiom without translation games.",
          innerVoice:
            "“Plain devotion and nuanced reflection both carry dignity I don’t own alone.”",
          microStep: {
            b: "Affirm one person’s sincere heart today using warm, plain everyday language.",
            p: "Have one wholehearted conversation today without subtle intellectual distance.",
          },
        },
      },
      {
        id: "boundary",
        label: "Holding a personal limit",
        defaultSlider: 10,
        seedSentence:
          "If people feel uncomfortable after I decide, I didn’t hold enough dialogue",
        fused: {
          thoughts: [
            "“Maybe I should explain more.”",
            "“Let’s process why this stings.”",
          ],
          bodyCue:
            "Over-explaining until tired, turning a 2-sentence limit into a 40-minute processing session.",
          innerVoice:
            "“If they feel frustrated by my boundary, maybe I didn’t hold space skillfully enough.”",
          microStep: {
            b: "Offer two warm, plain sentences for your boundary and stop talking while it lands.",
            p: "State one simple boundary kindly in two sentences without unpacking all the context.",
          },
        },
        edge: {
          thoughts: [
            "“Warmth AND a line.”",
            "“Discomfort isn’t harm.”",
          ],
          bodyCue:
            "Noticing your throat itch to add qualifiers while your feet remind you the limit is fair.",
          innerVoice:
            "“Can a boundary be kind and clear even when the other person feels briefly disappointed?”",
          microStep: {
            b: "Practice Adler’s separation of tasks in Grow: clarity is yours; their disappointment is theirs.",
            p: "Let brief discomfort sit cleanly after a fair limit without rushing to over-process it.",
          },
        },
        object: {
          thoughts: [
            "“Kind, simple, steady.”",
            "“Clear limits protect love.”",
          ],
          bodyCue:
            "Even breath, open face—holding a clean boundary that frees both of you.",
          innerVoice:
            "“Clear limits keep real goodwill alive far better than vague availability.”",
          microStep: {
            b: "Say one warm, clear ‘no’ today with zero meta-commentary.",
            p: "Hold one clean personal boundary today in plain, friendly words.",
          },
        },
      },
    ],
  },
  strategist: {
    id: "strategist",
    stageName: "The Strategist",
    orderTag: "Kegan Order 5 · Cook-Greuter 5",
    ariaLabel:
      "The Strategist interactive 2.5D living systems mobile and open hands exhibit",
    pokeLabel: "Test an unexpected disruption",
    colors: {
      left: "#3B597A",
      mid: "#C86B3B",
      open: "#D9A441",
    },
    defaultScenarioId: "balcony",
    initialSlider: -10,
    detentLabel: "OPEN HANDS",
    leverTitle: "Steer the Arc / Open Hands Lever",
    scaleLabels: [
      "−100% Over-Steering System",
      "0% Polished Story",
      "+100% Unhurried Stewardship (Object)",
    ],
    readoutLabels: {
      fused: "Over-Steering the Arc",
      edge: "Polished Vulnerability",
      objectEarly: "Open Hands (Object)",
      objectFull: "Unhurried Presence",
    },
    presets: [
      { label: "Over-Steering", value: -82, isActive: (s) => s <= -30 },
      { label: "Polished Story", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "Open Hands", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Plain Presence", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Over-steering: grabbing the upper beam to force every hanging arc into coherence actually sends the whole mobile oscillating harder.",
      edge:
        "Polished vulnerability: narrating your flaw gracefully from 30,000 feet still keeps you in control of the story.",
      object:
        "Open hands: releasing the conductor’s baton lets the living mobile find its own natural balance while you meet the room eye-to-eye.",
      pokeFused:
        "When an unexpected disruption hit, trying to manage everyone’s pacing amplified the wobble across every beam.",
      pokeEdge:
        "Notice the reflex to immediately package this disruption into a wise developmental lesson.",
      pokeObject:
        "You stayed plain and grounded right inside the disruption—no over-steering, no polished spin, real contact.",
    },
    layers: {
      glance: {
        badge: "Glance · Living Systems Mobile",
        caption:
          "Systems balance through rhythm, not force. Tap the disruption button to see how over-steering shakes the mobile—while open hands let it settle.",
        anchorFused: "FORCED COHERENCE WOBBLES",
        anchorEdge: "CURATED GROWTH STORY",
        anchorObject: "OPEN HANDS · EYE LEVEL",
        hudTitle: "Steer × Presence",
        hudLeft: "Over-Steer",
        hudRight: "Polished",
        hudTop: "Open Hands",
        hudCurve: "Order 5 → 5/6",
        hudBadges: { fused: "STEER", edge: "CURATED", object: "OPEN" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray exposes the invisible mapmaker: the habit of continually stitching reality into a wise self-story and orchestrating others’ speed.",
        anchorFused: "SUBJECT: THE MAPMAKER",
        anchorEdge: "POLISHED VULNERABILITY",
        anchorObject: "PARTICIPANT NOT CONDUCTOR",
        hudTitle: "Subject ↔ Object",
        hudLeft: "Narrator",
        hudRight: "Calibrate",
        hudTop: "Unspun",
        hudCurve: "5 → 5/6",
        hudBadges: { fused: "SUBJECT", edge: "SPIN", object: "OBJECT" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "True stewardship delivers truth at the room’s speed, welcomes unflattering feedback, and lets yourself be ordinary and unfinished.",
        anchorFused: "BALCONY ISOLATION",
        anchorEdge: "WRONG SPEED",
        anchorObject: "UNHURRIED STEWARD",
        hudTitle: "Altitude × Ground",
        hudLeft: "Balcony",
        hudRight: "Managed",
        hudTop: "Grounded",
        hudCurve: "Construct Edge",
        hudBadges: { fused: "ABOVE", edge: "PACING", object: "BESIDE" },
      },
      gold: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "True stewardship delivers truth at the room’s speed, welcomes unflattering feedback, and lets yourself be ordinary and unfinished.",
        anchorFused: "BALCONY ISOLATION",
        anchorEdge: "WRONG SPEED",
        anchorObject: "UNHURRIED STEWARD",
        hudTitle: "Altitude × Ground",
        hudLeft: "Balcony",
        hudRight: "Managed",
        hudTop: "Grounded",
        hudCurve: "Construct Edge",
        hudBadges: { fused: "ABOVE", edge: "PACING", object: "BESIDE" },
      },
    },
    xray: {
      objectSees:
        "Multiple systems, developmental arcs, and how your own lens shapes the very system you’re trying to help.",
      subjectRuns:
        "The mapmaker itself—believing that building a wiser, integrated narrative and steering the developmental arc is the main point.",
      bargain:
        "Keep holding the big picture and calibrating others’ readiness so nothing spirals into raw chaos or un-integrated embarrassment.",
      fallbackTrigger:
        "Chronic overload, political threat, or deep personal wounding.",
      fallbackTo: "The Achiever (Order 4 strategic control)",
    },
    ripening: {
      horizontal:
        "Unhurried stewardship over years, welcoming raw feedback that punctures your blind spots, and participating simply without running the room.",
      stretchTrap:
        "‘Polished vulnerability’ (turning flaws into eloquent badges), delivering complexity too fast, or quietly looking down on earlier rhythms.",
      nextHorizon: "Construct-Aware · Seeing Through Mapmaking",
      scholarship:
        "Robert Kegan (Order 5), Susanne Cook-Greuter (Autonomous 5), William Torbert (Strategist), and Daisaku Ikeda (trusting another’s own pace).",
    },
    scenarios: [
      {
        id: "balcony",
        label: "Over-steering a room",
        defaultSlider: -10,
        seedSentence:
          "I can see the wider pattern faster, so I should steer how this unfolds",
        fused: {
          thoughts: [
            "“They don’t see the 2nd-order effect.”",
            "“Let me nudge the room’s timing.”",
          ],
          bodyCue:
            "Leaning back slightly with cool eyes—tracking everyone’s readiness while holding back your direct human reaction.",
          innerVoice:
            "“If I don’t hold the whole frame together, this conversation will get reactive and narrow.”",
          microStep: {
            b: "Step down from the balcony for one meeting—speak simply on one plain detail and trust *engi* (dependent origination).",
            p: "Drop meta-framing for one meeting and participate simply as one peer tackling a concrete step.",
          },
        },
        edge: {
          thoughts: [
            "“Hold back 80% of the map.”",
            "“Am I helping or conducting?”",
          ],
          bodyCue:
            "Catching your hand reaching for the conductor’s baton just as the room hits healthy friction.",
          innerVoice:
            "“Can I let this group find its own center without subtly steering the outcome?”",
          microStep: {
            b: "Run the Work experiment in Grow Step 6—let someone else synthesize the close.",
            p: "Stay quiet on process framing in one meeting today and see what self-organizes.",
          },
        },
        object: {
          thoughts: [
            "“Beside them, not above.”",
            "“Right speed, plain words.”",
          ],
          bodyCue:
            "Relaxed shoulders, warm eyes—offering just the one piece that fits today’s pace.",
          innerVoice:
            "“My job isn’t to conduct everyone’s arc; it’s to walk cleanly beside them today.”",
          microStep: {
            b: "Offer one humble practical hand today instead of the highest-altitude summary.",
            p: "Do one simple, helpful teammate task today with zero meta-commentary.",
          },
        },
      },
      {
        id: "polished",
        label: "Polished vulnerability",
        defaultSlider: -45,
        seedSentence:
          "If I share a flaw gracefully enough, people will trust my depth",
        fused: {
          thoughts: [
            "“I’m noticing my shadow here…”",
            "“…what a rich growth edge!”",
          ],
          bodyCue:
            "Smooth, composed chest even while talking about a flaw—already turning an awkward sting into a wise debrief.",
          innerVoice:
            "“Even owning this mistake gracefully shows how integrated I am.”",
          microStep: {
            b: "Let one clumsy moment stay simply clumsy today—no silver-lining story for 24 hours.",
            p: "Admit one plain stumble today without wrapping it in a graceful insight.",
          },
        },
        edge: {
          thoughts: [
            "“Wait—who is curating this?”",
            "“Can I just say it hurt?”",
          ],
          bodyCue:
            "Noticing the split second your narrator starts editing raw sadness into an eloquent paragraph.",
          innerVoice:
            "“What if I didn’t spin this into wisdom right away—and just let it feel unfinished?”",
          microStep: {
            b: "Share one plain, unadorned feeling with someone safe without adding the lesson.",
            p: "Say ‘I’m honestly bruised and confused by this’ and stop before reframing.",
          },
        },
        object: {
          thoughts: [
            "“Unfinished and okay.”",
            "“No lesson needed yet.”",
          ],
          bodyCue:
            "Warm, honest throat; unarmored face—reachable right inside an un-curated moment.",
          innerVoice:
            "“I don’t have to look integrated to be worthy of love and trust.”",
          microStep: {
            b: "Sit quietly for 5 minutes with a raw feeling without translating it into words.",
            p: "Share one plain, unpolished feeling today and let it stay messy.",
          },
        },
      },
      {
        id: "pacing",
        label: "Somebody’s slower pace",
        defaultSlider: 10,
        seedSentence:
          "They aren’t ready for the deeper layer yet—I need to calibrate it for them",
        fused: {
          thoughts: [
            "“They’re at Order 3 right now.”",
            "“I’ll craft the right nudge.”",
          ],
          bodyCue:
            "Subtle mental distance—treating a living friend as a developmental case to steward.",
          innerVoice:
            "“If I pitch this at their exact edge, maybe I can help them shift faster.”",
          microStep: {
            b: "Drop every stage label completely in your next call—honor their Buddhahood right as they stand.",
            p: "Forget every framework for your next conversation and meet the person with zero agenda.",
          },
        },
        edge: {
          thoughts: [
            "“Am I reading or meeting?”",
            "“Let them walk their own road.”",
          ],
          bodyCue:
            "Noticing your mind silently diagnosing while they are simply telling you about their Tuesday.",
          innerVoice:
            "“When did caring turn into quietly managing their developmental speed?”",
          microStep: {
            b: "Ask one simple, non-strategic question: ‘What made you smile this week?’",
            p: "Practice Adler’s separation of tasks in Grow: their growth timeline belongs to them.",
          },
        },
        object: {
          thoughts: [
            "“Trust their own timing.”",
            "“Two equals sharing tea.”",
          ],
          bodyCue:
            "Easy breathing, genuine laughter—surprised by wisdom coming from places your map didn’t predict.",
          innerVoice:
            "“They have things to teach me that my smartest map can’t see.”",
          microStep: {
            b: "Ask someone you normally mentor for their genuine perspective on your own week.",
            p: "Spend one full hangout today purely as friends on level earth.",
          },
        },
      },
    ],
  },
  "construct-aware": {
    id: "construct-aware",
    stageName: "Construct-Aware",
    orderTag: "Far Edge of Order 5 · Cook-Greuter 5/6",
    ariaLabel:
      "Construct-Aware interactive 2.5D hall of masks and plain earth exhibit",
    pokeLabel: "Test a raw, simple feeling",
    colors: {
      left: "#2B3A67",
      mid: "#9C5B44",
      open: "#D9A441",
    },
    defaultScenarioId: "dissect",
    initialSlider: -10,
    detentLabel: "PLAIN EARTH",
    leverTitle: "Watcher Loop / Plain Earth Lever",
    scaleLabels: [
      "−100% Infinite Watcher Loop",
      "0% Ironic Distance",
      "+100% Wise Fool on Plain Earth (Object)",
    ],
    readoutLabels: {
      fused: "Recursive Watcher Loop",
      edge: "Ironic Detachment",
      objectEarly: "Plain Earth (Object)",
      objectFull: "Warm Mirth & Presence",
    },
    presets: [
      { label: "Watcher Loop", value: -82, isActive: (s) => s <= -30 },
      { label: "Ironic Distance", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "Plain Earth", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Wise Fool", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Recursive loop: catching an illusion spins up a new watcher watching the watcher—leaving you hovering above real life.",
      edge:
        "Ironic detachment: winking at every earnest statement keeps you safe from seeming naive, yet behind glass from love.",
      object:
        "Plain earth: the masks hang lightly, the hyper-vigilant watcher clocks out, and you stand warmly in ordinary mud.",
      pokeFused:
        "A raw, simple feeling hit—and three nested watcher rings instantly spun up to dissect whether the feeling was ‘just a construct.’",
      pokeEdge:
        "Notice the urge to make a wry joke or meta-caveat instead of letting the plain feeling touch your chest.",
      pokeObject:
        "You let the raw feeling land simply in your body without policing or dissecting it—earnest, luminous, and free.",
    },
    layers: {
      glance: {
        badge: "Glance · Hall of Masks & Earth",
        caption:
          "Seeing through every mask frees you—until watching the mind turns compulsive. Test a raw feeling to watch the watcher rings vs. plain earth.",
        anchorFused: "WATCHER WATCHING THE WATCHER",
        anchorEdge: "SAFE BEHIND IRONY",
        anchorObject: "MASKS LOWERED · PLAIN EARTH",
        hudTitle: "Meta × Embodiment",
        hudLeft: "Recursive",
        hudRight: "Ironic",
        hudTop: "Embodied",
        hudCurve: "5/6 → 6",
        hudBadges: { fused: "LOOP", edge: "IRONY", object: "EARTH" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray exposes the hyper-vigilant monitor itself: trying never to be fooled by language becomes the last hidden armor.",
        anchorFused: "SUBJECT: VIGILANT WATCHER",
        anchorEdge: "FEAR OF NAIVETY",
        anchorObject: "LUCID PARTICIPATION",
        hudTitle: "Subject ↔ Object",
        hudLeft: "Watcher",
        hudRight: "Caveats",
        hudTop: "Plainness",
        hudCurve: "Order 5/6 → 6",
        hudBadges: { fused: "SUBJECT", edge: "ARMOR", object: "OBJECT" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Warm mirth of the Wise Fool: holding every construct lightly *and* speaking earnestly, washing bowls, and crying real tears.",
        anchorFused: "ALIENATED FROM MUD",
        anchorEdge: "DETACHED COMMENTARY",
        anchorObject: "WISE FOOL IN THE MUD",
        hudTitle: "Lucidity × Heart",
        hudLeft: "Ghostly",
        hudRight: "Wry",
        hudTop: "Wholehearted",
        hudCurve: "Sahā Embodiment",
        hudBadges: { fused: "FLOAT", edge: "WRY", object: "WARM" },
      },
      gold: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Warm mirth of the Wise Fool: holding every construct lightly *and* speaking earnestly, washing bowls, and crying real tears.",
        anchorFused: "ALIENATED FROM MUD",
        anchorEdge: "DETACHED COMMENTARY",
        anchorObject: "WISE FOOL IN THE MUD",
        hudTitle: "Lucidity × Heart",
        hudLeft: "Ghostly",
        hudRight: "Wry",
        hudTop: "Wholehearted",
        hudCurve: "Sahā Embodiment",
        hudBadges: { fused: "FLOAT", edge: "WRY", object: "WARM" },
      },
    },
    xray: {
      objectSees:
        "The entire enterprise of mapmaking—systems, developmental stages, language, and the ego’s habit of building permanent stories.",
      subjectRuns:
        "The hyper-vigilant watcher itself—compulsively monitoring the mind to catch the next subtle illusion or ego trick.",
      bargain:
        "Stay ironic, meta-aware, and slightly un-committed so you are never fooled by a naive construct again.",
      fallbackTrigger:
        "Existential vertigo, loneliness, or needing to function inside dense institutions.",
      fallbackTo: "The Strategist (Order 5 coherent mission)",
    },
    ripening: {
      horizontal:
        "Epistemic humility with warm affection for human earnestness—laughing gently at your own mind while acting with full heart in the mud.",
      stretchTrap:
        "Recursive over-analysis, ironic cynicism, or dissecting raw feelings into dust instead of simply living them.",
      nextHorizon: "Unitive · Unassuming Presence in Ordinary Life",
      scholarship:
        "Susanne Cook-Greuter (Construct-Aware 5/6), Robert Kegan (far edge of Order 5), and Lotus Sutra (Bodhisattvas emerging from the earth of the Sahā world).",
    },
    scenarios: [
      {
        id: "dissect",
        label: "Dissecting a raw feeling",
        defaultSlider: -10,
        seedSentence:
          "As soon as I name what I’m feeling, I’m trapping it in a false construct",
        fused: {
          thoughts: [
            "“Who is feeling this hurt?”",
            "“Just a linguistic story…”",
          ],
          bodyCue:
            "Head humming with three nested meta-observations while your chest feels strangely cold and untouched.",
          innerVoice:
            "“If I just inhabit plain sorrow or delight directly, I’m getting hypnotized by the ego.”",
          microStep: {
            b: "Touch your physical chest or a warm cup for 60 seconds with zero concepts—let the body feel simply.",
            p: "Stay with one plain physical sensation in your chest for 60 seconds without dissecting it.",
          },
        },
        edge: {
          thoughts: [
            "“Wait—the watcher is looping.”",
            "“Let me drop the microscope.”",
          ],
          bodyCue:
            "A weary sigh behind the forehead as you notice the monitor auditing its own monitoring.",
          innerVoice:
            "“Even trying not to be fooled by constructs is turning into one tense performance.”",
          microStep: {
            b: "Run the Inner experiment in Grow Step 6—let the watcher clock out for 10 quiet minutes.",
            p: "Notice the inner monitor, smile gently, and let thoughts pass un-audited for 10 minutes.",
          },
        },
        object: {
          thoughts: [
            "“Words are clumsy—still warm.”",
            "“Real feet on real earth.”",
          ],
          bodyCue:
            "Warm belly, relaxed eyes, easy chuckle—able to feel deeply without needing feelings to be eternal.",
          innerVoice:
            "“The map is just paper, and crying or laughing right here is completely real.”",
          microStep: {
            b: "Speak one sincere, plain line to someone you love today with zero irony.",
            p: "Say one heartfelt thing today simply and earnestly—no meta-caveats.",
          },
        },
      },
      {
        id: "irony",
        label: "Winking behind irony",
        defaultSlider: -45,
        seedSentence:
          "If I speak earnestly without irony, I sound naive",
        fused: {
          thoughts: [
            "“Not to sound literal, but…”",
            "“Everything is provisional.”",
          ],
          bodyCue:
            "Slight half-smile hedging every heartfelt sentence before it even lands.",
          innerVoice:
            "“If I sound completely earnest, people might think I haven’t seen through the framing.”",
          microStep: {
            b: "Drop the wink for one honest conversation—commit to one sincere sentence.",
            p: "Drop ironic disclaimers for one whole conversation and speak directly.",
          },
        },
        edge: {
          thoughts: [
            "“Why am I hedging care?”",
            "“Earnestness isn’t naivety.”",
          ],
          bodyCue:
            "Noticing how lonely irony feels when someone across the table is hoping for plain warmth.",
          innerVoice:
            "“Knowing the play is a play doesn’t stop me from acting wholeheartedly on stage.”",
          microStep: {
            b: "Practice the Work experiment in Grow: one earnest, caveat-free sentence.",
            p: "Offer one simple, caveat-free ‘I care about this’ today.",
          },
        },
        object: {
          thoughts: [
            "“Lucid AND wholehearted.”",
            "“Plain speech heals distance.”",
          ],
          bodyCue:
            "Warm gaze, steady voice—no defensive cleverness between you and the room.",
          innerVoice:
            "“Simplicity on the far side of deconstruction is freedom, not regression.”",
          microStep: {
            b: "Encourage someone today in plain, warm everyday words.",
            p: "Show up earnestly for a friend or project today without hedging.",
          },
        },
      },
      {
        id: "ritual",
        label: "Ordinary group forms",
        defaultSlider: 10,
        seedSentence:
          "People take their stories way too literally for me to just join in",
        fused: {
          thoughts: [
            "“Such rigid group tropes…”",
            "“I’ll stay on the edge.”",
          ],
          bodyCue:
            "Standing metaphorically near the doorway of community gatherings—present in body, detached in eye.",
          innerVoice:
            "“How do I join an ordinary meeting without pretending these symbols are literal?”",
          microStep: {
            b: "Participate in one ordinary chant or meeting purely for human warmth—letting symbols carry care without literalism.",
            p: "Join one ordinary community gathering purely to enjoy the human warmth inside imperfect rituals.",
          },
        },
        edge: {
          thoughts: [
            "“They’re pointing at the moon.”",
            "“Don’t sneer at the finger.”",
          ],
          bodyCue:
            "Softening tightness in the chest as you remember that imperfect words still carry real love.",
          innerVoice:
            "“Every language is partial—including mine. Why keep myself lonely outside the circle?”",
          microStep: {
            b: "Join the Community experiment in Grow Step 6—enter one ordinary gathering with zero inner critique.",
            p: "Attend one gathering this week focused purely on kindness to the people present.",
          },
        },
        object: {
          thoughts: [
            "“Right inside the Sahā world.”",
            "“Warmth needs no perfection.”",
          ],
          bodyCue:
            "Loose shoulders, easy breath—sitting comfortably in the ring without needing to fix anyone’s framing.",
          innerVoice:
            "“True freedom can wear ordinary clothes and join the village dance.”",
          microStep: {
            b: "Share one warm, ordinary moment with your community today.",
            p: "Take part simply in an ordinary shared ritual or meal today.",
          },
        },
      },
    ],
  },
  unitive: {
    id: "unitive",
    stageName: "Unitive",
    orderTag: "Beyond Order 5 · Cook-Greuter 6",
    ariaLabel:
      "Unitive interactive 2.5D wide horizon and single table lantern exhibit",
    pokeLabel: "Test an ordinary human mess",
    colors: {
      left: "#68558A",
      mid: "#A66B48",
      open: "#D9A441",
    },
    defaultScenarioId: "bypass",
    initialSlider: -10,
    detentLabel: "AT THE TABLE",
    leverTitle: "Floating Halo / At the Table Lever",
    scaleLabels: [
      "−100% Floating Above (Bypass)",
      "0% Ideal of Serenity",
      "+100% Ordinary Human Warmth (Object)",
    ],
    readoutLabels: {
      fused: "Floating Above the Mud",
      edge: "Maintaining ‘Presence’",
      objectEarly: "Down at the Table (Object)",
      objectFull: "Ordinary Warmth & Action",
    },
    presets: [
      { label: "Floating Above", value: -82, isActive: (s) => s <= -30 },
      { label: "Serenity Ideal", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "At the Table", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Everyday Care", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Spiritual bypass: floating up in a serene sky halo leaves the actual person across the table sitting alone in the dark.",
      edge:
        "Even ‘presence’ turns into a subtle perfection project when you shame yourself for feeling ordinary irritation or grief.",
      object:
        "Down at the table: wide sky descends to illuminate one ordinary two-person table—warm, unassuming, and fiercely engaged.",
      pokeFused:
        "An ordinary human mess landed—and retreating into calm cosmic detachment left the real boundary or hurt untouched.",
      pokeEdge:
        "Notice the quiet reflex to smooth over your own real sting so you stay looking unruffled.",
      pokeObject:
        "You met the messy detail eye-to-eye at the table—feeling the sting, holding the boundary cleanly, and staying warm.",
    },
    layers: {
      glance: {
        badge: "Glance · Sky Horizon & Table",
        caption:
          "True Unitive maturity doesn’t float above daily friction—test an ordinary mess to see serene bypass vs. coming down to the table.",
        anchorFused: "SERENE ABOVE · TABLE COLD",
        anchorEdge: "PRESENCE AS PERFORMANCE",
        anchorObject: "SKY INSIDE ONE LANTERN",
        hudTitle: "Horizon × Contact",
        hudLeft: "Bypass",
        hudRight: "Ideal",
        hudTop: "Embodied",
        hudCurve: "Jikkai Gogu",
        hudBadges: { fused: "FLOAT", edge: "IDEAL", object: "TABLE" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray exposes spiritual bypassing: treating serenity or non-duality as an exit from concrete grief, anger, and small responsibilities.",
        anchorFused: "SUBJECT: DETACHED PEACE",
        anchorEdge: "SERENITY PERFECTIONISM",
        anchorObject: "NINE WORLDS INCLUDED",
        hudTitle: "Subject ↔ Object",
        hudLeft: "Detached",
        hudRight: "Policed",
        hudTop: "Ordinary",
        hudCurve: "All Stages In",
        hudBadges: { fused: "BYPASS", edge: "IDEAL", object: "WHOLE" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Where developmental measurement ends: washing bowls, setting firm limits without hatred, and re-entering every earlier stage warmly.",
        anchorFused: "UNREACHABLE CALM",
        anchorEdge: "SKIPPING DETAILS",
        anchorObject: "FAITH EQUALS DAILY LIFE",
        hudTitle: "Boundless × Small",
        hudLeft: "Distant",
        hudRight: "Vague",
        hudTop: "Concrete",
        hudCurve: "Everyday Life",
        hudBadges: { fused: "ALOOF", edge: "VAGUE", object: "HERE" },
      },
      gold: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Where developmental measurement ends: washing bowls, setting firm limits without hatred, and re-entering every earlier stage warmly.",
        anchorFused: "UNREACHABLE CALM",
        anchorEdge: "SKIPPING DETAILS",
        anchorObject: "FAITH EQUALS DAILY LIFE",
        hudTitle: "Boundless × Small",
        hudLeft: "Distant",
        hudRight: "Vague",
        hudTop: "Concrete",
        hudCurve: "Everyday Life",
        hudBadges: { fused: "ALOOF", edge: "VAGUE", object: "HERE" },
      },
    },
    xray: {
      objectSees:
        "The hyper-vigilant witness itself, the entire arc of ego development, and the human hunger for permanence and specialness.",
      subjectRuns:
        "Whatever lies past language—plus the subtle temptation to treat peaceful non-dual framing as an excuse to float past messy human life.",
      bargain:
        "Stay serene and spacious above conflict so small details and sharp feelings never ruffle your equanimity.",
      fallbackTrigger:
        "Deep fatigue, grief, or getting pulled back into abstract philosophical loops.",
      fallbackTo: "Construct-Aware (Order 5/6 mind-watching)",
    },
    ripening: {
      horizontal:
        "Unassuming, non-demanding presence paired with crisp, un-anxious action—meeting every earlier stage in yourself and others with warmth.",
      stretchTrap:
        "Spiritual bypassing—using non-dual vocabulary or serene detachment to skip concrete grief, injustice, or practical follow-through.",
      nextHorizon: "Ordinary Human Life · All Stages & Ten Worlds Included",
      scholarship:
        "Susanne Cook-Greuter (Unitive Stage 6), John Welwood (spiritual bypassing), and Nichiren / Ikeda (shinjin soku seikatsu & jikkai gogu).",
    },
    scenarios: [
      {
        id: "bypass",
        label: "Skipping messy pain",
        defaultSlider: -10,
        seedSentence:
          "Everything is already whole, so I don’t need to wade into messy conflict",
        fused: {
          thoughts: [
            "“Nothing is really broken.”",
            "“Rise above the small storm.”",
          ],
          bodyCue:
            "Light, cool stillness in the upper chest—floating gently above someone else’s hot tears or an overdue boundary.",
          innerVoice:
            "“From the wider view, this conflict is tiny—why get pulled down into the mud?”",
          microStep: {
            b: "Step down into the room today: say ‘That really hurt’ or hold one clear boundary cleanly without cosmic reframing.",
            p: "Wrestle cleanly with one small real-world friction today instead of floating above it.",
          },
        },
        edge: {
          thoughts: [
            "“Am I calm—or avoiding?”",
            "“Don’t polish this away.”",
          ],
          bodyCue:
            "Noticing a quiet tightness behind your peaceful smile when someone actually wants you to push back or cry.",
          innerVoice:
            "“Am I resting in wholeness right now, or quietly hiding behind serenity?”",
          microStep: {
            b: "Use the Family experiment in Grow Step 6—sit right inside someone’s pain with zero perspective-giving.",
            p: "Validate a loved one’s sharp upset directly without offering calm silver linings.",
          },
        },
        object: {
          thoughts: [
            "“Right here in one room.”",
            "“Firm, warm, completely human.”",
          ],
          bodyCue:
            "Warm hands, relaxed belly, steady spine—fully reachable in tears, laughter, and firm boundaries alike.",
          innerVoice:
            "“Wholeness doesn’t avoid the dishpan or the hard talk; it meets them warmly.”",
          microStep: {
            b: "Handle one concrete detail or honest talk today with zero fuss—faith equals daily life.",
            p: "Take care of one specific small human need right in front of you today.",
          },
        },
      },
      {
        id: "ideal",
        label: "Policing serenity",
        defaultSlider: -45,
        seedSentence:
          "If I feel sharp anger or grief, I must have fallen out of presence",
        fused: {
          thoughts: [
            "“I shouldn’t feel annoyed.”",
            "“Get back to equanimity.”",
          ],
          bodyCue:
            "Subtly tightening against an ordinary wave of irritation—treating human weather like a spiritual failure.",
          innerVoice:
            "“If I were really mature, this petty snag wouldn’t even touch me.”",
          microStep: {
            b: "Remember *jikkai gogu*: Buddhahood contains all nine worlds—greet the irritation warmly like an old neighbor.",
            p: "Let an ordinary grumpy mood pass through without auditing it against an ideal.",
          },
        },
        edge: {
          thoughts: [
            "“Presence isn’t a badge.”",
            "“Nine worlds still live here.”",
          ],
          bodyCue:
            "Feeling relief soften your ribs the instant you stop demanding permanent serenity from yourself.",
          innerVoice:
            "“Even turning ‘non-attachment’ into an ideal is one more subtle performance.”",
          microStep: {
            b: "Run the Inner experiment in Grow Step 6—drop ‘presence’ as a standard for 24 hours.",
            p: "Admit one petty human feeling openly today with affectionate humor.",
          },
        },
        object: {
          thoughts: [
            "“Annoyed AND completely okay.”",
            "“Nothing left out.”",
          ],
          bodyCue:
            "Easy breathing right inside normal human ups and downs—no pedestal to defend.",
          innerVoice:
            "“All weather is welcome inside an ordinary day.”",
          microStep: {
            b: "Let today be utterly unremarkable and honest.",
            p: "Respond kindly to yourself the next time an ordinary petty mood pops up.",
          },
        },
      },
      {
        id: "detail",
        label: "The small neglected detail",
        defaultSlider: 10,
        seedSentence:
          "This ordinary detail is too small to matter in the grand whole",
        fused: {
          thoughts: [
            "“Don’t sweat tiny logistics.”",
            "“Look at the cosmic view.”",
          ],
          bodyCue:
            "Gaze drifting past the cluttered counter or unanswered email toward timeless peace.",
          innerVoice:
            "“In the vastness of things, one small reply or dish barely registers.”",
          microStep: {
            b: "Pick up that one small concrete detail and handle it with full care—the whole sky shines in one dewdrop.",
            p: "Handle one neglected mundane detail cleanly right now for someone else’s ease.",
          },
        },
        edge: {
          thoughts: [
            "“Somebody else ends up carrying it.”",
            "“Wash the bowl cleanly.”",
          ],
          bodyCue:
            "Noticing how lofty detachment quietly leaves practical chores on someone else’s shoulders.",
          innerVoice:
            "“True care shows up in the exact small thing I was tempted to overlook.”",
          microStep: {
            b: "Take the Work experiment in Grow Step 6—resolve one neglected practical snag cleanly.",
            p: "Lift one small practical burden for someone close today without announcing it.",
          },
        },
        object: {
          thoughts: [
            "“One lantern on one table.”",
            "“Small is never separate.”",
          ],
          bodyCue:
            "Warm, attentive hands grounded in real motion—no split between sacred and mundane.",
          innerVoice:
            "“Washing this bowl well and loving my neighbor are the exact same act.”",
          microStep: {
            b: "Give full, unhurried care to the very next small task your hands touch.",
            p: "Finish one tiny everyday task today cleanly and warmly.",
          },
        },
      },
    ],
  },
};
