import type { WorldDepth } from "./types";

export interface WorldDepthPsychRoot {
  rootTitle: string;
  rootText: string;
}

export interface HellPsychHudOverride {
  caption?: string;
  anchorLocked?: string;
  anchorOpen?: string;
  hudTitle?: string;
  hudLeft?: string;
  hudRight?: string;
  hudCurve?: string;
}

export interface WorldPsychMeta {
  name: string;
  rootByDepth: Record<WorldDepth, WorldDepthPsychRoot>;
  hudOverrides?: Partial<Record<WorldDepth, HellPsychHudOverride>>;
}

export const WORLD_PSYCH_META: Record<string, WorldPsychMeta> = {
  hell: {
    name: "Despair",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Learned Helplessness & Affect Labeling",
        rootText:
          "Under prolonged entrapment, the nervous system alternates between wired agitation and frozen shutdown. Naming exact sensations breaks global verdicts.",
      },
      understand: {
        rootTitle: "Psychological lens · Self-Sealing Avoidance Loop",
        rootText:
          "Maier & Seligman (2016) showed passivity is the unlearned default under uncontrollable load—and agency is re-learned through one verifiable micro-step inside your control.",
      },
      deeper: {
        rootTitle: "Psychological lens · Post-Traumatic Growth & Psychological Flexibility",
        rootText:
          "When distress is held with acceptance and values-based action rather than suppression, painful experience becomes soil for deeper empathy and steadiness.",
      },
      gold: {
        rootTitle: "Psychological lens · Observing Self & Shared Humanity",
        rootText:
          "Distinguishing the observing self from acute helplessness reveals that human dignity remains intact even inside dark emotional weather.",
      },
    },
    hudOverrides: {
      understand: {
        caption:
          "X-ray cutaway exposes the feedback loop: fighting distress feeds the very cycle tightening around your agency.",
        anchorLocked: "FEEDBACK LOOP LOCKED",
        anchorOpen: "DETENT RELEASED · AGENCY FREE",
        hudTitle: "Loop × Agency",
        hudLeft: "Shutdown",
        hudRight: "Spiral",
        hudCurve: "Agency Threshold",
      },
      deeper: {
        caption:
          "Nothing is amputated: redirected from within, lived distress fuels steadier courage and empathy for others.",
        anchorLocked: "ISOLATED LOOP · FIELD DIM",
        anchorOpen: "PRESSURE TURNED TO STEADINESS",
        hudTitle: "Hardship → Agency",
        hudLeft: "Frozen",
        hudRight: "Blazing",
        hudCurve: "Pain → Growth",
      },
      gold: {
        caption:
          "Even inside intense despair, observing capacity stays intact; one concrete step turns distress into shared care.",
        anchorLocked: "OBSERVING SELF INTACT",
        anchorOpen: "OPEN PRESENCE",
        hudTitle: "Dual Awareness",
        hudLeft: "Frozen",
        hudRight: "Blazing",
        hudCurve: "Integration",
      },
    },
  },
  hunger: {
    name: "Craving",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Wanting vs. Liking (Berridge)",
        rootText:
          "Dopaminergic wanting can spike loudly even when what you chase brings little satisfaction—creating an endless loop of scanning for the next hit.",
      },
      understand: {
        rootTitle: "Psychological lens · Scarcity & Hedonic Treadmill",
        rootText:
          "Scarcity narrows cognitive bandwidth into compulsive extraction. Introducing a 3-second pause widens awareness to separate genuine needs from reflexive urges.",
      },
      deeper: {
        rootTitle: "Psychological lens · Self-Determination & Intrinsic Fuel",
        rootText:
          "Sustainable motivation comes from autonomy, competence, and relatedness—turning restless external validation-seeking into steady chosen care.",
      },
      gold: {
        rootTitle: "Psychological lens · Redirected Motivation",
        rootText:
          "Desire itself is healthy vital energy; when no longer forced to fix self-worth, wanting serves clear long-term values.",
      },
    },
  },
  animality: {
    name: "Survival mode",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Threat Detection & Polyvagal Defense",
        rootText:
          "When safety feels uncertain, subcortical threat circuits narrow perception to hierarchy, placating, or rapid escape before reflective thought catches up.",
      },
      understand: {
        rootTitle: "Psychological lens · Dual-Process Regulation",
        rootText:
          "Slowing arousal down through breath and orientation re-engages prefrontal appraisal, turning blanket threat reflexes into proportionate risk assessment.",
      },
      deeper: {
        rootTitle: "Psychological lens · Courage & Clear Boundaries",
        rootText:
          "Healthy self-protection belongs inside integrity: you keep survival vigilance for actual danger without sacrificing direct honesty or fairness.",
      },
      gold: {
        rootTitle: "Psychological lens · Grounded Assertiveness",
        rootText:
          "Fierce instinctive energy matures from submission or coercion into calm, unhurried boundary clarity.",
      },
    },
  },
  anger: {
    name: "Rivalry",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Social Rank & Cognitive Fusion",
        rootText:
          "Competitive anger narrows the room into one-up vs. one-down scorekeeping—blending legitimate standards with fragile status defense.",
      },
      understand: {
        rootTitle: "Psychological lens · Secondary Emotion & Armor",
        rootText:
          "In emotion-focused therapy, competitive hostility often shields softer primary hurts like fear of disrespect, rejection, or powerlessness.",
      },
      deeper: {
        rootTitle: "Psychological lens · Differentiation & Assertive Care",
        rootText:
          "Dropping superiority doesn’t mean dropping boundaries; true firmness separates your clear conviction from needing to defeat the other person.",
      },
      gold: {
        rootTitle: "Psychological lens · Principled Clarity",
        rootText:
          "Sharp discernment works best when decoupled from ego defense—protecting fairness without humiliating anyone.",
      },
    },
  },
  humanity: {
    name: "Steadiness",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Window of Tolerance",
        rootText:
          "In balanced arousal, prefrontal reasoning, emotional warmth, and social engagement operate in quiet harmony.",
      },
      understand: {
        rootTitle: "Psychological lens · Homeostasis & Deliberate Attention",
        rootText:
          "Steadiness isn’t numbness; it is active equilibrium. Left completely on autopilot, however, calm routine can subtly slip into comfort-zone stagnation.",
      },
      deeper: {
        rootTitle: "Psychological lens · Everyday Prosocial Grit",
        rootText:
          "Durable psychological health is built through small, reliable daily promises rather than dramatic peak experiences.",
      },
      gold: {
        rootTitle: "Psychological lens · Grounded Equanimity",
        rootText:
          "Ordinary moments carry full dignity when met with present attention and steady goodwill.",
      },
    },
  },
  heaven: {
    name: "Elation",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Hedonic Peaks & Temporary Relief",
        rootText:
          "High positive emotion floods the system with relief and optimism—yet fades quickly if treated as a permanent destination or clung to anxiously.",
      },
      understand: {
        rootTitle: "Psychological lens · Broaden-and-Build (Fredrickson)",
        rootText:
          "Positive affect widens attention and behavioral flexibility. Used wisely, temporary joy builds durable skills and relationships that outlast the mood.",
      },
      deeper: {
        rootTitle: "Psychological lens · Savoring Without Clinging",
        rootText:
          "Savoring genuine warmth without bracing for loss or inflating promises turns fleeting euphoria into resilient confidence.",
      },
      gold: {
        rootTitle: "Psychological lens · Transitory Joy as Fuel",
        rootText:
          "Appreciating bright seasons without dependency keeps you steady when ordinary weather returns.",
      },
    },
  },
  learning: {
    name: "Learning from others",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Cognitive Apprenticeship & Frameworks",
        rootText:
          "Absorbing tested models and mentor wisdom accelerates skill—until over-reliance on external certainty stalls independent action.",
      },
      understand: {
        rootTitle: "Psychological lens · Deliberate Practice vs. Preparation Loop",
        rootText:
          "Collecting concepts feels productive with zero social exposure. Real competence consolidates only when models meet live, imperfect practice.",
      },
      deeper: {
        rootTitle: "Psychological lens · Epistemic Humility",
        rootText:
          "Mature learners hold frameworks lightly—valuing precision while letting direct human reality update the map.",
      },
      gold: {
        rootTitle: "Psychological lens · Wisdom in Action",
        rootText:
          "Knowledge fulfills its purpose when shared simply to clarify and serve real human lives.",
      },
    },
  },
  realization: {
    name: "Insight",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Metacognition & Pattern Recognition",
        rootText:
          "Stepping back from noisy crowds reveals fresh connections and inner autonomy—yet risks sliding into cool detachment.",
      },
      understand: {
        rootTitle: "Psychological lens · Decentering Without Withdrawal",
        rootText:
          "Healthy metacognitive distance observes thoughts clearly; hyper-detachment uses clarity to stay insulated from relational messiness.",
      },
      deeper: {
        rootTitle: "Psychological lens · Embodied & Relational Integration",
        rootText:
          "Personal breakthroughs mature when translated into clear, humble communication with people right beside you.",
      },
      gold: {
        rootTitle: "Psychological lens · Awake Inside Engagement",
        rootText:
          "Inner stillness and wholehearted participation belong together without retreating to the sidelines.",
      },
    },
  },
  bodhisattva: {
    name: "Compassion in action",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Empathic Concern & Prosocial Action",
        rootText:
          "Healthy compassion stays warm and energized by shared dignity, unlike empathic distress which burns out trying to rescue everyone.",
      },
      understand: {
        rootTitle: "Psychological lens · Wise Boundaries in Caregiving",
        rootText:
          "Klipfel & Neff’s research distinguishes sustainable compassion (clear boundaries, respect for others’ agency) from over-functioning compulsion.",
      },
      deeper: {
        rootTitle: "Psychological lens · Sustainable Generosity",
        rootText:
          "Empowering others rather than carrying their tasks preserves both your nervous system and their dignity.",
      },
      gold: {
        rootTitle: "Psychological lens · Mutual Elevation",
        rootText:
          "True care sees equal capacity in both helper and recipient—acting cleanly without martyrdom or ego.",
      },
    },
  },
  buddhahood: {
    name: "Wholehearted presence",
    rootByDepth: {
      glance: {
        rootTitle: "Psychological lens · Psychological Flexibility & Self-as-Context",
        rootText:
          "High openness, present-moment grounding, and values alignment let you meet shifting emotions without collapsing or hardening.",
      },
      understand: {
        rootTitle: "Psychological lens · Integration Across Systems",
        rootText:
          "Threat, drive, and soothing systems cooperate fluidly—allowing tenderness and fierce boundary clarity to coexist.",
      },
      deeper: {
        rootTitle: "Psychological lens · Eudaimonic Flourishing",
        rootText:
          "Meaning, humility, and humor remain accessible in ordinary setbacks as well as joyful seasons.",
      },
      gold: {
        rootTitle: "Psychological lens · Wide Awareness in Everyday Life",
        rootText:
          "Integration shows up not as detachment above life, but as warm, responsive presence inside ordinary moments.",
      },
    },
  },
};
