import { POST_STAGES_LENS_DATA } from "./stagesPostData";
import type { DualText, WorldDepth } from "./types";

export type StageLensMode = "fused" | "edge" | "object";

export interface StageScenarioModeCopy {
  thoughts: [string, string];
  bodyCue: string;
  innerVoice: string;
  microStep: DualText;
}

export interface StageScenarioConfig {
  id: string;
  label: string;
  defaultSlider: number;
  seedSentence: string;
  fused: StageScenarioModeCopy;
  edge: StageScenarioModeCopy;
  object: StageScenarioModeCopy;
}

export interface StageLayerCopyConfig {
  badge: string;
  caption: string;
  anchorFused: string;
  anchorEdge: string;
  anchorObject: string;
  hudTitle: string;
  hudLeft: string;
  hudRight: string;
  hudTop: string;
  hudCurve: string;
  hudBadges: Record<StageLensMode, string>;
}

export interface StageLensConfig {
  id: string;
  stageName: string;
  orderTag: string;
  ariaLabel: string;
  pokeLabel: string;
  colors: {
    left: string;
    mid: string;
    open: string;
  };
  defaultScenarioId: string;
  initialSlider: number;
  detentLabel: string;
  leverTitle: string;
  scaleLabels: [string, string, string];
  readoutLabels: {
    fused: string;
    edge: string;
    objectEarly: string;
    objectFull: string;
  };
  presets: [
    { label: string; value: number; isActive: (s: number) => boolean },
    { label: string; value: number; isActive: (s: number) => boolean },
    { label: string; value: number; isActive: (s: number) => boolean },
    { label: string; value: number; isActive: (s: number) => boolean }
  ];
  breakMessages: {
    fused: string;
    edge: string;
    object: string;
    pokeFused: string;
    pokeEdge: string;
    pokeObject: string;
  };
  layers: Record<WorldDepth, StageLayerCopyConfig>;
  xray: {
    objectSees: string;
    subjectRuns: string;
    bargain: string;
    fallbackTrigger: string;
    fallbackTo: string;
  };
  ripening: {
    horizontal: string;
    stretchTrap: string;
    nextHorizon: string;
    scholarship: string;
  };
  scenarios: StageScenarioConfig[];
}

export const STAGES_LENS_DATA: Record<string, StageLensConfig> = {
  early: {
    id: "early",
    stageName: "The Early Self",
    orderTag: "Kegan Order 2 · Cook-Greuter 2 / 2-3",
    ariaLabel:
      "The Early Self interactive 2.5D zero-sum seesaw and shared table exhibit",
    pokeLabel: "Test hearing ‘no’",
    colors: {
      left: "#8E3B46",
      mid: "#C8432B",
      open: "#D9A441",
    },
    defaultScenarioId: "no",
    initialSlider: -10,
    detentLabel: "LEVEL TABLE",
    leverTitle: "Win-Lose / Shared Ground Lever",
    scaleLabels: [
      "−100% Zero-Sum Seesaw",
      "0% Scorekeeper Guard",
      "+100% Level Table (Object)",
    ],
    readoutLabels: {
      fused: "Zero-Sum Seesaw",
      edge: "Keeping Score",
      objectEarly: "Level Table (Object)",
      objectFull: "Firm & Fair",
    },
    presets: [
      { label: "Zero-Sum Tilt", value: -82, isActive: (s) => s <= -30 },
      { label: "Keeping Score", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "Level Table", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Firm & Fair", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Zero-sum lens: every ‘no’ feels like a physical slam on the seesaw—either you win or you get played.",
      edge:
        "Scorekeeping: holding back politely while tracking every slight still keeps the lever tilted.",
      object:
        "Level table: you keep your concrete backbone AND step inside the other person’s eyes as equally real.",
      pokeFused:
        "Hearing ‘no’ slammed the seesaw down—your impulse immediately braced to push harder or take what’s yours.",
      pokeEdge:
        "Feel the ledger click: ‘Fine, I’ll remember this later’ keeps you guarding every inch.",
      pokeObject:
        "The ‘no’ landed without tilting the table—you paused 10 seconds, heard their constraint, and kept your own spine.",
    },
    layers: {
      glance: {
        badge: "Glance · Seesaw & Table",
        caption:
          "From inside the Early Self, life tilts like a win-lose seesaw. Test hearing ‘no’ to see what tips the plank—and what levels it.",
        anchorFused: "WIN OR GET PLAYED",
        anchorEdge: "SILENT SCOREBOARD",
        anchorObject: "FIRM SPINE · FAIR GROUND",
        hudTitle: "Leverage × Fairness",
        hudLeft: "Win/Lose",
        hudRight: "Guarded",
        hudTop: "Mutual",
        hudCurve: "Order 2 → 3",
        hudBadges: { fused: "SEESAW", edge: "LEDGER", object: "LEVEL" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray shows why trust feels risky here: when ‘what I want’ is Subject, another person’s inner life only reads as helper or obstacle.",
        anchorFused: "SUBJECT: OWN WANTS",
        anchorEdge: "PROTECTIVE GUARD",
        anchorObject: "TWO INNER WORLDS",
        hudTitle: "Subject ↔ Object",
        hudLeft: "My Want",
        hudRight: "Armor",
        hudTop: "Empathy",
        hudCurve: "2 → 3",
        hudBadges: { fused: "SUBJECT", edge: "GUARD", object: "OBJECT" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Grit",
        caption:
          "Survival grit isn’t a flaw to erase—when anchored in fairness, concrete self-advocacy protects safety without burning allies.",
        anchorFused: "TRUST IS A TRAP",
        anchorEdge: "BLAME OUTSIDE",
        anchorObject: "GRIT + RELIABILITY",
        hudTitle: "Grit × Trust",
        hudLeft: "Hard",
        hudRight: "Suspicious",
        hudTop: "Reliable",
        hudCurve: "Safe Belonging",
        hudBadges: { fused: "HARD", edge: "WARY", object: "STEADY" },
      },
      gold: {
        badge: "Go Deeper · Ripened Grit",
        caption:
          "Survival grit isn’t a flaw to erase—when anchored in fairness, concrete self-advocacy protects safety without burning allies.",
        anchorFused: "TRUST IS A TRAP",
        anchorEdge: "BLAME OUTSIDE",
        anchorObject: "GRIT + RELIABILITY",
        hudTitle: "Grit × Trust",
        hudLeft: "Hard",
        hudRight: "Suspicious",
        hudTop: "Reliable",
        hudCurve: "Safe Belonging",
        hudBadges: { fused: "HARD", edge: "WARY", object: "STEADY" },
      },
    },
    xray: {
      objectSees:
        "Your immediate physical perceptions and impulses—enough to pause, strategize, and aim concrete actions.",
      subjectRuns:
        "Your own immediate wants and single point of view—seeing another person mainly as helper, rival, or obstacle.",
      bargain:
        "Keep my guard up and win the immediate exchange so nobody can control, trap, or outplay me.",
      fallbackTrigger:
        "Acute threat, exhaustion, or sudden loss of safety.",
      fallbackTo: "Raw Impulse (Order 1–2)",
    },
    ripening: {
      horizontal:
        "Clean self-advocacy, keeping small promises, and channeling street-smart grit into steady reliability.",
      stretchTrap:
        "Forcing fake politeness or people-pleasing before real trust and fairness exist.",
      nextHorizon: "The Diplomat · Shared Bonds & Mutual Interiority",
      scholarship:
        "Robert Kegan (Order 2 Instrumental Mind), Susanne Cook-Greuter (Stage 2 / 2-3 Self-Protective), and Ikeda on courage & reliability.",
    },
    scenarios: [
      {
        id: "no",
        label: "Someone blocks my ‘yes’",
        defaultSlider: -10,
        seedSentence:
          "When someone tells me no, they’re trying to take what’s mine",
        fused: {
          thoughts: [
            "“Don’t let them push you.”",
            "“Push back harder now.”",
          ],
          bodyCue:
            "Square jaw, clenched fists, instant heat behind the eyes—ready to force the issue or walk out.",
          innerVoice:
            "“If I back down on this ‘no,’ they’ll think they own me.”",
          microStep: {
            b: "Plant both heels for 10 full seconds before answering—separate a simple boundary from an attack.",
            p: "Wait 10 slow seconds before answering and ask one plain question: ‘What constraint are you working with?’",
          },
        },
        edge: {
          thoughts: [
            "“Fine—I’ll remember this.”",
            "“Wait for my turn.”",
          ],
          bodyCue:
            "Flat tone, tight arms crossed—holding back words while logging the slight on a private scoreboard.",
          innerVoice:
            "“I’ll play along for now, but nobody gets one over on me twice.”",
          microStep: {
            b: "Bring this to Grow Step 6—test asking plainly without keeping a secret tally.",
            p: "Check what happens when you ask directly rather than keeping score silently.",
          },
        },
        object: {
          thoughts: [
            "“I know what I want…”",
            "“…and their limit is real too.”",
          ],
          bodyCue:
            "Grounded feet, clear firm voice—advocating directly without turning the other person into an enemy.",
          innerVoice:
            "“Saying what I need cleanly doesn’t require beating anyone.”",
          microStep: {
            b: "State your concrete need plainly once, and hear their side cleanly too.",
            p: "State what works for you plainly while asking what works on their side.",
          },
        },
      },
      {
        id: "blame",
        label: "Backlash after a sharp move",
        defaultSlider: -45,
        seedSentence:
          "If I don’t look out for myself first, nobody else will",
        fused: {
          thoughts: [
            "“They started it!”",
            "“Not my fault they snapped.”",
          ],
          bodyCue:
            "Chest puffed defensively, scanning strictly for what the other person did wrong.",
          innerVoice:
            "“Why is everyone coming at me when I was just protecting my end?”",
          microStep: {
            b: "Trace back just one step: what tone or move of mine sparked their backlash?",
            p: "Look back one move and spot the 10% ripple your own action sent out.",
          },
        },
        edge: {
          thoughts: [
            "“If I own 10%, I lose.”",
            "“Don’t give them leverage.”",
          ],
          bodyCue:
            "Tight throat resisting the smallest admission because apologizing feels like handing over a weapon.",
          innerVoice:
            "“The second I admit any piece, they’ll pin the whole blame on me.”",
          microStep: {
            b: "Test owning one tiny 10% piece with a safe friend—watch whether trust rises instead.",
            p: "Test owning one small piece plainly with a reliable person without dropping your boundary.",
          },
        },
        object: {
          thoughts: [
            "“My ripple shapes the room.”",
            "“Owning 10% takes real grit.”",
          ],
          bodyCue:
            "Steady spine, calm eyes—seeing cause and effect clearly from both chairs.",
          innerVoice:
            "“Owning my piece cleanly makes me stronger and more trusted, not weaker.”",
          microStep: {
            b: "Own one small piece cleanly today without blaming outward.",
            p: "Cleanly acknowledge your part in one small snag without over-apologizing.",
          },
        },
      },
      {
        id: "favor",
        label: "Keeping a private ledger",
        defaultSlider: 10,
        seedSentence:
          "Whoever blinks first loses this round",
        fused: {
          thoughts: [
            "“They owe me two favors.”",
            "“Don’t be a sucker.”",
          ],
          bodyCue:
            "Guarded shoulders calculating return on every small gesture.",
          innerVoice:
            "“If I give without tracking payback, I’ll end up carrying everyone.”",
          microStep: {
            b: "Do one small generous thing today with zero ledger attached—feel the freedom in your ribs.",
            p: "Offer one small practical help today without tracking when it gets returned.",
          },
        },
        edge: {
          thoughts: [
            "“Can I drop one tally?”",
            "“What if they take it?”",
          ],
          bodyCue:
            "Restless hand checking whether someone appreciated your effort yet.",
          innerVoice:
            "“I want real closeness, yet dropping score feels foolish.”",
          microStep: {
            b: "Test the Family experiment in Grow Step 6—drop one tally this week.",
            p: "Run the Family experiment in Grow Step 6 with someone fundamentally reliable.",
          },
        },
        object: {
          thoughts: [
            "“Firm limits, free gifts.”",
            "“No ledger needed here.”",
          ],
          bodyCue:
            "Warm hands, relaxed chest—giving freely where chosen and saying ‘no’ cleanly where needed.",
          innerVoice:
            "“Strong boundaries let me be genuinely generous without feeling used.”",
          microStep: {
            b: "Give one unannounced kindness today purely because you want to.",
            p: "Do one small favor cleanly today with zero strings attached.",
          },
        },
      },
    ],
  },
  diplomat: {
    id: "diplomat",
    stageName: "The Diplomat",
    orderTag: "Kegan Order 3 · Cook-Greuter 3",
    ariaLabel:
      "The Diplomat interactive 2.5D tethered circle and own footing exhibit",
    pokeLabel: "Test a flicker of disapproval",
    colors: {
      left: "#8E3B46",
      mid: "#C8432B",
      open: "#D9A441",
    },
    defaultScenarioId: "work",
    initialSlider: -10,
    detentLabel: "OWN FOOTING",
    leverTitle: "Belonging / Own Footing Lever",
    scaleLabels: [
      "−100% Fused in the Circle",
      "0% Bargain Seam",
      "+100% Own Footing (Object)",
    ],
    readoutLabels: {
      fused: "Fused in the Circle",
      edge: "At the Bargain Seam",
      objectEarly: "Own Footing (Object)",
      objectFull: "Differentiated Warmth",
    },
    presets: [
      { label: "Fused in Circle", value: -82, isActive: (s) => s <= -30 },
      { label: "Bargain Seam", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "Own Footing", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Ripened Gift", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Inside the lens: every crimson cord pulls straight on your ribs—disapproval feels like losing the floor.",
      edge:
        "Reactive rebellion still leaves you tied to the circle: pushing back angrily just shakes the same taut cords.",
      object:
        "Standing on your own footing: the cords relax into golden bridges—your care stays warm without surrendering center.",
      pokeFused:
        "One flicker of disapproval yanked your center toward them—when belonging is Subject, their mood moves your body.",
      pokeEdge:
        "Feel the crimson knot buzz: part of you wants to speak, while the bargain warns you not to upset the room.",
      pokeObject:
        "Their reaction stayed inside their own boundary while your footing held steady—warmth crossed the bridge without erasing you.",
    },
    layers: {
      glance: {
        badge: "Glance · Tethered Circle",
        caption:
          "In The Diplomat, belonging feels like the floor under your feet—tap any circle member to test how one flicker of disapproval moves you.",
        anchorFused: "THEIR MOOD MOVES YOUR CENTER",
        anchorEdge: "TAUT BARGAIN · FOOT ON THE BRAKE",
        anchorObject: "OWN FOOTING · WARM BRIDGE",
        hudTitle: "Lens × Own Voice",
        hudLeft: "Merged",
        hudRight: "Reactive",
        hudTop: "Own Voice",
        hudCurve: "Both / And",
        hudBadges: { fused: "FUSED", edge: "SEAM", object: "OBJECT" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray exposes the crimson cords of the Hidden Protective Bargain—and the Adler task boundary separating your honesty from their reaction.",
        anchorFused: "SUBJECT: CIRCLE CONSENSUS",
        anchorEdge: "COMPETING COMMITMENT ACTIVE",
        anchorObject: "TASK BOUNDARY · CLEAN BRIDGE",
        hudTitle: "Subject ↔ Object",
        hudLeft: "Fused",
        hudRight: "Bargain",
        hudTop: "Object",
        hudCurve: "Order 3 → 4",
        hudBadges: { fused: "SUBJECT", edge: "BARGAIN", object: "OBJECT" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Differentiated warmth widens the circle: each lantern keeps its own color (cherry, plum, peach, damson) on one shared ring.",
        anchorFused: "ANXIOUS MERGING",
        anchorEdge: "REACTIVE PUSHBACK",
        anchorObject: "UNITY IN DIFFERENCE",
        hudTitle: "Differentiation",
        hudLeft: "Enmeshed",
        hudRight: "Cutoff",
        hudTop: "Solid Self",
        hudCurve: "Bowen Balance",
        hudBadges: { fused: "MERGED", edge: "TENSION", object: "RIPENED" },
      },
      gold: {
        badge: "Go Deeper · Ripened Citizenship",
        caption:
          "Differentiated warmth widens the circle: each lantern keeps its own color (cherry, plum, peach, damson) on one shared ring.",
        anchorFused: "ANXIOUS MERGING",
        anchorEdge: "REACTIVE PUSHBACK",
        anchorObject: "UNITY IN DIFFERENCE",
        hudTitle: "Differentiation",
        hudLeft: "Enmeshed",
        hudRight: "Cutoff",
        hudTop: "Solid Self",
        hudCurve: "Bowen Balance",
        hudBadges: { fused: "MERGED", edge: "TENSION", object: "RIPENED" },
      },
    },
    xray: {
      objectSees:
        "Your immediate impulses and another person’s real feelings—you can keep promises, read nuance, and hold up your end of a community.",
      subjectRuns:
        "The circle’s shared expectations and approval—their consensus feels like plain reality rather than one culture you can weigh.",
      bargain:
        "Keep the bond warm and stay inside the circle by shrinking or delaying my real preference.",
      fallbackTrigger:
        "Sudden exclusion, betrayal, or being cornered by two competing loyalties.",
      fallbackTo: "The Early Self (Order 2 self-protection)",
    },
    ripening: {
      horizontal:
        "Grounded, unanxious citizenship: warm loyalty that isn’t fragile, widening who counts as ‘us,’ keeping promises cleanly, and resting in belonging without constantly auditing it.",
      stretchTrap:
        "Performative independence—forcing blunt pushback just to prove you aren’t a ‘conformist,’ or mistaking cold detachment for maturity (Bowen: reactive rebellion is still governed by the group).",
      nextHorizon: "The Expert · Own Craft & Independent Judgment",
      scholarship:
        "Robert Kegan (In Over Our Heads, Order 3), Susanne Cook-Greuter (Ego Development Stage 3), Murray Bowen (differentiation), and Daisaku Ikeda (cherry, plum, peach, and damson).",
    },
    scenarios: [
      {
        id: "work",
        label: "Disagreeing at work",
        defaultSlider: -10,
        seedSentence:
          "If I disagree openly with my circle, they will pull away",
        fused: {
          thoughts: [
            "“Don’t be the difficult one.”",
            "“Wait and see what they want.”",
          ],
          bodyCue:
            "Shoulders angled forward, scanning faces mid-sentence, swallowing your real reservation with an agreeable nod.",
          innerVoice:
            "“If I sound out of step with the team, they’ll quietly freeze me out.”",
          microStep: {
            b: "Notice the urge to nod first—exhale to your feet and name one plain fact before polling anyone.",
            p: "Catch the automatic nod—exhale into your feet and write down your own read before checking the room.",
          },
        },
        edge: {
          thoughts: [
            "“I’m keeping the peace…”",
            "“…yet I’m resenting it later.”",
          ],
          bodyCue:
            "Tight smile paired with a quiet knot in the stomach—one foot pressing the gas, one foot standing on the brake.",
          innerVoice:
            "“I want to speak up, but keeping everyone comfortable feels safer than risking tension.”",
          microStep: {
            b: "Bring this exact bargain into Grow Step 6—test one low-stakes preference in one sentence today.",
            p: "Bring this protective bargain into Grow Step 6 and test one low-stakes preference in one plain sentence.",
          },
        },
        object: {
          thoughts: [
            "“I care about us AND differ.”",
            "“Their surprise is theirs to hold.”",
          ],
          bodyCue:
            "Steady spine, warm tone, grounded heels—staying connected without shrinking your point.",
          innerVoice:
            "“I value this team, and sharing my honest read is part of being trustworthy.”",
          microStep: {
            b: "State your view warmly in one sentence without three apologies—and chant briefly to stay steady in goodwill.",
            p: "State your view warmly in one sentence without three apologies—and stay present while they take it in.",
          },
        },
      },
      {
        id: "family",
        label: "Family expectation",
        defaultSlider: -45,
        seedSentence:
          "When someone I care about is disappointed in me, I must fix the mood right away",
        fused: {
          thoughts: [
            "“They’ll feel hurt if I say no.”",
            "“A good child/partner agrees.”",
          ],
          bodyCue:
            "Chest fluttering at a slight sigh on the phone; saying ‘sure, I can make that work’ before checking your calendar.",
          innerVoice:
            "“If someone I love is disappointed, I have to smooth it over immediately.”",
          microStep: {
            b: "Buy twenty-four hours before answering: ‘Let me check tonight and get back to you warmly tomorrow.’",
            p: "Pause before saying yes: ‘Let me check my week tonight and message you tomorrow.’",
          },
        },
        edge: {
          thoughts: [
            "“Whose mood am I carrying?”",
            "“I hate feeling selfish.”",
          ],
          bodyCue:
            "Guilt buzzing behind the ribs as you draft and delete three overly long excuses.",
          innerVoice:
            "“I know I’m stretched too thin, yet saying no plainly feels like breaking love itself.”",
          microStep: {
            b: "Separate Adler’s tasks in Grow: kindness is mine; how they metabolize a brief ‘no’ is theirs.",
            p: "Practice separating tasks: warm honesty is yours; their brief disappointment belongs to them.",
          },
        },
        object: {
          thoughts: [
            "“Love survives a warm no.”",
            "“Honesty keeps the bond clean.”",
          ],
          bodyCue:
            "Soft shoulders, clear voice—offering real affection without sacrificing your own limits.",
          innerVoice:
            "“I can love them fiercely and still decline what doesn’t fit.”",
          microStep: {
            b: "Decline one optional request in one warm sentence—and stay warmly in touch tomorrow with zero guilt.",
            p: "Decline one optional favor in one warm sentence without an excuse—and stay warmly in touch tomorrow.",
          },
        },
      },
      {
        id: "circle",
        label: "In the group circle",
        defaultSlider: 10,
        seedSentence:
          "I shouldn't share a real preference until I know what everyone else wants",
        fused: {
          thoughts: [
            "“Say what lifts the room.”",
            "“Keep doubts to yourself.”",
          ],
          bodyCue:
            "Rehearsing the polished, expected answer in your head while hiding what is actually heavy or unclear.",
          innerVoice:
            "“If I share an unpolished struggle or different angle, I won’t truly belong here.”",
          microStep: {
            b: "Remember ‘cherry, plum, peach, and damson’—your genuine voice is how real unity in difference breathes.",
            p: "Notice the script you’re about to perform—swap one polished line for one honest question.",
          },
        },
        edge: {
          thoughts: [
            "“Everyone else looks sure.”",
            "“Is this view actually mine?”",
          ],
          bodyCue:
            "Mild constriction in the throat as the group nods together; wondering silently if you’re borrowing the room’s certainty.",
          innerVoice:
            "“I love belonging here, yet part of me is tired of echoing the safest line.”",
          microStep: {
            b: "Bring this to Grow’s Weekly Lab: share one real, unfinished question at your next meeting or call.",
            p: "Bring this to Grow’s Weekly Lab: share one real, unpolished thought in a trusted group this week.",
          },
        },
        object: {
          thoughts: [
            "“Real contact over performance.”",
            "“I belong as myself.”",
          ],
          bodyCue:
            "Open breath in the belly; listening closely to others without erasing your own corner of truth.",
          innerVoice:
            "“The circle gets stronger—not weaker—when each person brings their honest self.”",
          microStep: {
            b: "Offer one authentic experience or honest question in your circle today without polishing it for approval.",
            p: "Offer one authentic question or perspective in your group today without polishing it for approval.",
          },
        },
      },
    ],
  },
  expert: {
    id: "expert",
    stageName: "The Expert",
    orderTag: "Kegan Order 3/4 · Cook-Greuter 3/4",
    ariaLabel:
      "The Expert interactive 2.5D precision caliper and shared blueprint exhibit",
    pokeLabel: "Test a critique or sloppy way",
    colors: {
      left: "#B5623A",
      mid: "#C8432B",
      open: "#D9A441",
    },
    defaultScenarioId: "draft",
    initialSlider: -10,
    detentLabel: "OPEN BLUEPRINT",
    leverTitle: "Tight Caliper / Wide Blueprint Lever",
    scaleLabels: [
      "−100% Locked on Flaws",
      "0% ‘Yes, But…’ Seam",
      "+100% Open Blueprint (Object)",
    ],
    readoutLabels: {
      fused: "Caliper Clamped",
      edge: "‘Yes, But…’ Armor",
      objectEarly: "Open Blueprint (Object)",
      objectFull: "Craft Serving Outcomes",
    },
    presets: [
      { label: "Caliper Clamped", value: -82, isActive: (s) => s <= -30 },
      { label: "‘Yes, But…’ Seam", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "Open Blueprint", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Master & Mentor", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Caliper clamped: zooming 10× onto one tiny gear locks you in defense and hides the whole blueprint.",
      edge:
        "‘Yes, but…’ armor: correcting every minor detail first drains curiosity and stalls collaboration.",
      object:
        "Open blueprint: your craft stays sharp AND serves the larger goal—more than one method can build something true.",
      pokeFused:
        "Spotting a flaw clamped the brass jaws shut and threw sparks—correction felt like protecting your own standing.",
      pokeEdge:
        "Hear the instant ‘Yes, but…’ catch in your throat—your expertise wanted to fix it before listening.",
      pokeObject:
        "You heard the rough take without clamping down—separating real safety standards from personal method pride.",
    },
    layers: {
      glance: {
        badge: "Glance · Caliper & Blueprint",
        caption:
          "Mastery shines—until ‘being right’ clamps the calipers shut. Test a critique or sloppy draft to watch jaw tension vs. open blueprint.",
        anchorFused: "STAKED ON BEING RIGHT",
        anchorEdge: "‘YES, BUT…’ REFLEX",
        anchorObject: "CRAFT SERVES THE GOAL",
        hudTitle: "Detail × Outcome",
        hudLeft: "Clamped",
        hudRight: "Defending",
        hudTop: "Blueprint",
        hudCurve: "Order 3/4 → 4",
        hudBadges: { fused: "CLAMP", edge: "ARMOR", object: "OPEN" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray shows the invisible rulebook: when your craft standard is Subject, any other method feels like carelessness.",
        anchorFused: "SUBJECT: ONE RIGHT METHOD",
        anchorEdge: "FEAR OF SLOPPINESS",
        anchorObject: "ONE LENS AMONG SEVERAL",
        hudTitle: "Subject ↔ Object",
        hudLeft: "Dogma",
        hudRight: "Perfecting",
        hudTop: "Steer",
        hudCurve: "3/4 → 4",
        hudBadges: { fused: "SUBJECT", edge: "BOTTLENECK", object: "OBJECT" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Craft",
        caption:
          "Horizontal mastery welcomes feedback without shame, ships 80% drafts early, and mentors others without rewriting their work.",
        anchorFused: "SOLO BOTTLENECK",
        anchorEdge: "RED-PEN FATIGUE",
        anchorObject: "GENEROUS MASTERY",
        hudTitle: "Rigor × Freedom",
        hudLeft: "Rigid",
        hudRight: "Overwork",
        hudTop: "Mentor",
        hudCurve: "Achiever Horizon",
        hudBadges: { fused: "RIGID", edge: "TENSE", object: "MENTOR" },
      },
      gold: {
        badge: "Go Deeper · Ripened Craft",
        caption:
          "Horizontal mastery welcomes feedback without shame, ships 80% drafts early, and mentors others without rewriting their work.",
        anchorFused: "SOLO BOTTLENECK",
        anchorEdge: "RED-PEN FATIGUE",
        anchorObject: "GENEROUS MASTERY",
        hudTitle: "Rigor × Freedom",
        hudLeft: "Rigid",
        hudRight: "Overwork",
        hudTop: "Mentor",
        hudCurve: "Achiever Horizon",
        hudBadges: { fused: "RIGID", edge: "TENSE", object: "MENTOR" },
      },
    },
    xray: {
      objectSees:
        "Group norms and your own traits seen from outside—able to argue from evidence and stand apart from consensus.",
      subjectRuns:
        "The craft standard or rulebook itself—mistaking *your* disciplined method for the single objective way.",
      bargain:
        "Polish every detail yourself and catch every flaw first so nobody can expose you as sloppy or average.",
      fallbackTrigger:
        "Rejection by an admired mentor, peer group, or professional guild.",
      fallbackTo: "The Diplomat (Order 3 belonging)",
    },
    ripening: {
      horizontal:
        "Welcoming sharp feedback with curiosity, discerning which 2 details actually matter, and teaching others cleanly.",
      stretchTrap:
        "Throwing rigor away to play ‘big-picture’ executive before learning to weigh tradeoffs.",
      nextHorizon: "The Achiever · Owning Outcomes & Shared Systems",
      scholarship:
        "Robert Kegan (Order 3/4), Susanne Cook-Greuter (Stage 3/4 Self-Conscious), and William Torbert (Expert).",
    },
    scenarios: [
      {
        id: "draft",
        label: "Sharing an unfinished draft",
        defaultSlider: -10,
        seedSentence:
          "If I share an unfinished draft, I’ll look incompetent",
        fused: {
          thoughts: [
            "“Check every footnote first.”",
            "“Not ready for eyes yet.”",
          ],
          bodyCue:
            "Tight neck hunched close to the screen at midnight, polishing formatting nobody asked for.",
          innerVoice:
            "“If I send this before it’s airtight, people will spot a gap and discount my rigor.”",
          microStep: {
            b: "Send a 5-bullet rough outline early marked ‘Early cut—checking direction’ and watch if clarity beats polish.",
            p: "Share an 80% draft with one trusted peer today before refining margins.",
          },
        },
        edge: {
          thoughts: [
            "“Almost polished enough…”",
            "“…maybe one more pass.”",
          ],
          bodyCue:
            "Eyes squinting over tiny tweaks while the deadline silently steals your sleep.",
          innerVoice:
            "“I know early feedback helps, yet putting my name on rough edges makes my stomach tighten.”",
          microStep: {
            b: "Pick the Work experiment in Grow Step 6—test one rough draft this week.",
            p: "Run the Work experiment in Grow Step 6 to gather real evidence on rough drafts.",
          },
        },
        object: {
          thoughts: [
            "“Direction first, polish second.”",
            "“Feedback sharpens craft.”",
          ],
          bodyCue:
            "Open shoulders, calm breath—treating early critique as free fuel rather than a verdict.",
          innerVoice:
            "“Shipping an honest 80% draft early respects everyone’s time and makes the final piece stronger.”",
          microStep: {
            b: "Share one early work-in-progress today and thank the first person who spots a blind spot.",
            p: "Ask for directional feedback on a rough draft today without apologizing for it.",
          },
        },
      },
      {
        id: "sloppy",
        label: "Watching someone’s ‘wrong’ way",
        defaultSlider: -45,
        seedSentence:
          "If I don’t catch every flaw myself, nobody else will do it properly",
        fused: {
          thoughts: [
            "“That’s inefficient…”",
            "“Let me just take over.”",
          ],
          bodyCue:
            "Twitching hands itching to grab the keyboard or redo the kitchen chore cleanly.",
          innerVoice:
            "“It takes twice as long to fix afterward if I let them do it that sloppy way.”",
          microStep: {
            b: "Keep your hands in your pockets for 2 minutes—let them finish their own method start to finish.",
            p: "Let one person finish a shared task their own way today without offering one correction.",
          },
        },
        edge: {
          thoughts: [
            "“Yes, but look at the risk…”",
            "“What actually matters here?”",
          ],
          bodyCue:
            "Jaw holding back ‘actually…’ while deciding if this flaw truly threatens the outcome.",
          innerVoice:
            "“Is this an essential standard, or just my personal preference dressed up as law?”",
          microStep: {
            b: "Name the 1 non-negotiable safety or quality requirement, and release everything else.",
            p: "Ask: ‘Does this method hurt the real outcome, or just look unfamiliar to me?’",
          },
        },
        object: {
          thoughts: [
            "“Two paths, same good end.”",
            "“Let them learn by doing.”",
          ],
          bodyCue:
            "Relaxed arms, warm curiosity—enjoying how someone else solves the same puzzle differently.",
          innerVoice:
            "“Teaching principles while letting others own their method builds a far stronger team.”",
          microStep: {
            b: "Delegate one discrete piece cleanly this week and celebrate their finish.",
            p: "Hand off one small piece cleanly today without checking behind them.",
          },
        },
      },
      {
        id: "idk",
        label: "Not knowing the answer",
        defaultSlider: 10,
        seedSentence:
          "Admitting I don’t know in front of peers lowers my standing",
        fused: {
          thoughts: [
            "“Pivot to what I know.”",
            "“Don’t look unprepared.”",
          ],
          bodyCue:
            "Chest heat spiking when a question lands outside your notes—brain scrambling fast for a smart-sounding bridge.",
          innerVoice:
            "“If I just say ‘I don’t know,’ they’ll question my competence on the whole topic.”",
          microStep: {
            b: "Say ‘I don’t know that piece yet—let’s check’ once today with steady shoulders.",
            p: "Say ‘I don’t know yet’ plainly without scrambling to prove expertise somewhere else.",
          },
        },
        edge: {
          thoughts: [
            "“Craft isn’t omniscience.”",
            "“Seeking spirit beats bluffing.”",
          ],
          bodyCue:
            "Pause in the throat between bluffing a smooth answer and owning an honest gap.",
          innerVoice:
            "“Real mastery admits limits cleanly—why does my pulse jump at three plain words?”",
          microStep: {
            b: "Test the Inner experiment in Grow Step 6—say ‘I don’t know’ cleanly once this week.",
            p: "Use Grow Step 6 to test saying ‘I don’t know yet’ in one peer conversation.",
          },
        },
        object: {
          thoughts: [
            "“Curious beginner’s mind.”",
            "“Trust grows on honesty.”",
          ],
          bodyCue:
            "Relaxed jaw, bright eyes—genuinely excited to discover something new together.",
          innerVoice:
            "“Admitting where my knowledge ends is the fastest way people know they can trust what I do know.”",
          microStep: {
            b: "Ask one genuinely curious beginner question in your circle today.",
            p: "Ask someone outside your specialty to teach you one thing today.",
          },
        },
      },
    ],
  },
  achiever: {
    id: "achiever",
    stageName: "The Achiever",
    orderTag: "Kegan Order 4 · Cook-Greuter 4",
    ariaLabel:
      "The Achiever interactive 2.5D linear track and blind-spot radar exhibit",
    pokeLabel: "Test an unscheduled interruption",
    colors: {
      left: "#B3841F",
      mid: "#C8432B",
      open: "#D9A441",
    },
    defaultScenarioId: "rest",
    initialSlider: -10,
    detentLabel: "OPEN HORIZON",
    leverTitle: "Speed Tunnel / Open Horizon Lever",
    scaleLabels: [
      "−100% Project Tunnel",
      "0% Optimization Brake",
      "+100% Unfiltered Horizon (Object)",
    ],
    readoutLabels: {
      fused: "Inside the Speed Tunnel",
      edge: "Metrics Running You",
      objectEarly: "Open Horizon (Object)",
      objectFull: "Agency + Wonder",
    },
    presets: [
      { label: "Speed Tunnel", value: -82, isActive: (s) => s <= -30 },
      { label: "Metrics Seam", value: 0, isActive: (s) => s > -30 && s < 25 },
      { label: "Open Horizon", value: 44, isActive: (s) => s >= 25 && s < 78 },
      { label: "Whole Life", value: 92, isActive: (s) => s >= 78 },
    ],
    breakMessages: {
      fused:
        "Speed tunnel: narrowing side blinders boost forward velocity while filtering out rest, grief, and surprises outside your plan.",
      edge:
        "Even ‘rest’ turns into strategic recovery to fuel tomorrow’s list—the author holding the pen never clocks out.",
      object:
        "Blinders lifted: your effectiveness stays intact, and now wide peripheral life—unmeasured joy, real listening, mystery—steps in.",
      pokeFused:
        "An unexpected interruption hit the track—blinders snapped tighter and urgency spiked to get back on schedule.",
      pokeEdge:
        "Notice the urge to convert this interruption immediately into a new action item or metric.",
      pokeObject:
        "You stayed open when the plan got interrupted—hearing the human truth outside your roadmap without losing agency.",
    },
    layers: {
      glance: {
        badge: "Glance · Tunnel & Horizon",
        caption:
          "Agency builds real things—until your roadmap filters out life itself. Test an interruption to see tunnel blinders vs. open horizon.",
        anchorFused: "LIFE AS PROJECT TUNNEL",
        anchorEdge: "REST AS GUILT / RECOVERY",
        anchorObject: "AUTHOR + WIDE HORIZON",
        hudTitle: "Drive × Presence",
        hudLeft: "Tunnel",
        hudRight: "Restless",
        hudTop: "Open",
        hudCurve: "Order 4 → 4/5",
        hudBadges: { fused: "TUNNEL", edge: "DRIVEN", object: "WIDE" },
      },
      understand: {
        badge: "Understand · Cutaway Mechanism",
        caption:
          "X-ray reveals the invisible filter: you can revise any goal *except* the premise that a good life is a linear project to optimize.",
        anchorFused: "SUBJECT: LINEAR PROJECT",
        anchorEdge: "FEAR OF FALLING BEHIND",
        anchorObject: "MAP IS NOT TERRITORY",
        hudTitle: "Subject ↔ Object",
        hudLeft: "Project",
        hudRight: "Optimize",
        hudTop: "Witness",
        hudCurve: "4 → 4/5",
        hudBadges: { fused: "SUBJECT", edge: "FILTER", object: "OBJECT" },
      },
      deeper: {
        badge: "Go Deeper · Ripened Agency",
        caption:
          "At the Conventional → Postconventional watershed, effectiveness pairs with unhurried listening, asking for help, and unmeasured joy.",
        anchorFused: "FILTERED BLIND SPOTS",
        anchorEdge: "HEROIC OVERLOAD",
        anchorObject: "GENEROUS AGENCY",
        hudTitle: "Results × Mystery",
        hudLeft: "Closed",
        hudRight: "Heroic",
        hudTop: "Receptive",
        hudCurve: "Watershed",
        hudBadges: { fused: "CLOSED", edge: "SOLO", object: "OPEN" },
      },
      gold: {
        badge: "Go Deeper · Ripened Agency",
        caption:
          "At the Conventional → Postconventional watershed, effectiveness pairs with unhurried listening, asking for help, and unmeasured joy.",
        anchorFused: "FILTERED BLIND SPOTS",
        anchorEdge: "HEROIC OVERLOAD",
        anchorObject: "GENEROUS AGENCY",
        hudTitle: "Results × Mystery",
        hudLeft: "Closed",
        hudRight: "Heroic",
        hudTop: "Receptive",
        hudCurve: "Watershed",
        hudBadges: { fused: "CLOSED", edge: "SOLO", object: "OPEN" },
      },
    },
    xray: {
      objectSees:
        "Roles, competing expectations, and your own personal history seen as parts of a coherent life you actively steer.",
      subjectRuns:
        "The author holding the pen—assuming life is a linear project to optimize and quietly screening out truths outside your filter.",
      bargain:
        "Keep moving, measuring, and solving independently so momentum never slips and helplessness never catches up.",
      fallbackTrigger:
        "High-stakes ambiguity where your plan stalls or metrics stop working.",
      fallbackTo: "The Expert (Order 3/4 method defense)",
    },
    ripening: {
      horizontal:
        "Clean follow-through paired with real rest, asking for support early, and staying reachable to unfixable human feelings.",
      stretchTrap:
        "Dropping all commitments or structure to feel ‘postconventional,’ leaving responsibilities stranded.",
      nextHorizon: "The Pluralist · Seeing the Filter & Multiple Frames",
      scholarship:
        "Robert Kegan (Order 4 Self-Authoring Mind), Susanne Cook-Greuter (Conscientious 4), and Ikeda on value creation vs. mere efficiency.",
    },
    scenarios: [
      {
        id: "rest",
        label: "Trying to rest",
        defaultSlider: -10,
        seedSentence:
          "Rest is something I only earn once the whole list is cleared",
        fused: {
          thoughts: [
            "“Still 4 items left today.”",
            "“Don’t lose momentum.”",
          ],
          bodyCue:
            "Shoulders slightly raised even on the couch, thumb mentally checking tomorrow’s calendar.",
          innerVoice:
            "“If I stop pushing now, things will pile up and slip by Monday.”",
          microStep: {
            b: "Take 20 unscheduled minutes today with zero metrics—let your life breathe apart from output.",
            p: "Take a 20-minute walk without podcasts, step checks, or planning.",
          },
        },
        edge: {
          thoughts: [
            "“Strategic recharge counts.”",
            "“Why does stillness itch?”",
          ],
          bodyCue:
            "Turning rest into another optimized habit—feeling guilty if leisure has no measurable benefit.",
          innerVoice:
            "“I know burnout hurts results, yet sitting without a goal feels oddly unsafe.”",
          microStep: {
            b: "Test the Inner experiment in Grow Step 6—experience one unmeasured half-hour.",
            p: "Use Grow Step 6 to test 20 minutes with zero agenda or takeaway.",
          },
        },
        object: {
          thoughts: [
            "“Worth isn’t a progress bar.”",
            "“Lists wait cleanly.”",
          ],
          bodyCue:
            "Soft belly, wide gaze—tasting evening life simply because you’re alive, unfinished list and all.",
          innerVoice:
            "“I steer my projects well—and my projects do not own my right to breathe tonight.”",
          microStep: {
            b: "Close work cleanly at a chosen hour tonight and enjoy one human moment completely.",
            p: "Cap your real priorities at 3 today and close cleanly afterward.",
          },
        },
      },
      {
        id: "listening",
        label: "Unfixable conversation",
        defaultSlider: -45,
        seedSentence:
          "If a feeling doesn’t help solve the problem, it’s just slowing me down",
        fused: {
          thoughts: [
            "“So what’s the action item?”",
            "“How do we solve this?”",
          ],
          bodyCue:
            "Leaning forward with problem-solving fingers drumming lightly while someone just wants to be heard.",
          innerVoice:
            "“Sitting in sadness without a plan feels helpless and unproductive.”",
          microStep: {
            b: "Put away every fix for 10 minutes—just sit beside them and hear what hurts.",
            p: "Listen for 10 full minutes without suggesting one next step.",
          },
        },
        edge: {
          thoughts: [
            "“Just stay in the room.”",
            "“Not everything is a task.”",
          ],
          bodyCue:
            "Catching your mouth about to pivot to ‘Here’s what you could try…’ and gently closing it.",
          innerVoice:
            "“Why does sitting without fixing feel like failing them?”",
          microStep: {
            b: "Run the Family experiment in Grow Step 6—15 minutes with zero agenda.",
            p: "Practice listening without fixing in Grow Step 6 this week.",
          },
        },
        object: {
          thoughts: [
            "“Presence IS the gift.”",
            "“No optimization needed.”",
          ],
          bodyCue:
            "Calm eyes, unhurried chest—letting relationship move at human speed rather than project speed.",
          innerVoice:
            "“Being fully present with someone I love is already the whole point.”",
          microStep: {
            b: "Leave your phone in another room for 15 minutes with someone close today.",
            p: "Give one person 15 minutes of phone-free, zero-agenda attention tonight.",
          },
        },
      },
      {
        id: "blindspot",
        label: "What my plan misses",
        defaultSlider: 10,
        seedSentence:
          "If I don’t keep pushing the outcome forward, everything will slip",
        fused: {
          thoughts: [
            "“My roadmap is solid.”",
            "“Stay focused, tune out noise.”",
          ],
          bodyCue:
            "Locked forward gaze dismissing wandering or unconventional feedback as ‘off-track.’",
          innerVoice:
            "“If we keep entertaining side angles, we’ll never hit our targets.”",
          microStep: {
            b: "Ask one person who sees differently: ‘What does my plan completely miss right now?’",
            p: "Ask a peer what your current roadmap filters out—and take notes without defending.",
          },
        },
        edge: {
          thoughts: [
            "“Wait—what IS my filter?”",
            "“Maps edit out mystery.”",
          ],
          bodyCue:
            "Moment of quiet curiosity as you realize your neat coherence hides blind spots.",
          innerVoice:
            "“Every clarity also creates a shadow—what am I screening out?”",
          microStep: {
            b: "Test the Work experiment in Grow Step 6—invite a blind-spot critique cleanly.",
            p: "Run the Work experiment in Grow Step 6 and record their exact words.",
          },
        },
        object: {
          thoughts: [
            "“Strong plan, open filter.”",
            "“Surprises welcome here.”",
          ],
          bodyCue:
            "Grounded posture with wide peripheral awareness—steering clearly while genuinely open to correction.",
          innerVoice:
            "“My map is one useful lens, not the whole territory.”",
          microStep: {
            b: "Adjust one small detail of your plan this week based on unexpected feedback.",
            p: "Welcome one unexpected perspective today and let it sharpen your direction.",
          },
        },
      },
    ],
  },
  ...POST_STAGES_LENS_DATA,
};
