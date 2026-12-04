export type WorldDepth = "glance" | "understand" | "deeper" | "gold";

export type TermMode = "b" | "p";

export type DualText = string | { b: string; p: string };

export interface PracticeHandoffPayload {
  route:
    | "run/process"
    | "run/arrive"
    | "run/act"
    | "run/feel"
    | "run/life"
    | "run/grow"
    | "run/chant";
  fromLabel: string;
  title?: string;
  note: string;
  way?: string;
  pivot?: string;
  world?: string;
  worldId?: string;
  stageId?: string;
  cluster?: string;
  scenarioLabel?: string;
  seedSentence?: string;
  growTab?: "ripen" | "frame" | "step";
  returnTo?: string;
}

export type SomaticPivotId =
  | "head"
  | "window"
  | "doses"
  | "rhythm"
  | "breath"
  | "finish";

export type FeelPivotId =
  | "name"
  | "armor"
  | "verdict"
  | "need"
  | "brace"
  | "dignity";

export type ActPivotId =
  | "defusion"
  | "acceptance"
  | "presence"
  | "self"
  | "values"
  | "action";

export type ProcessPivotId = SomaticPivotId | FeelPivotId | ActPivotId;

export type RipenPivotId =
  | "autonomy"
  | "competence"
  | "relate"
  | "gift"
  | "root"
  | "vitality";

export type FramePivotId =
  | "lens"
  | "brake"
  | "law"
  | "aim"
  | "both"
  | "experiment";

export type StepPivotId =
  | "tasks"
  | "equality"
  | "imperfect"
  | "agency"
  | "contribution"
  | "today";

export type GrowPivotId = RipenPivotId | FramePivotId | StepPivotId;

export interface WorldProcessGuide {
  id: string;
  name: DualText;
  feel: {
    keyPivots?: FeelPivotId[];
    surfaceClusters: string[];
    hiddenClusters: string[];
    starterWords: string[];
    whatPrompt: DualText;
    whatPh: string;
    underneathCue: DualText;
    likelyNeeds: string[];
    likelyDignity: string[];
    revealInsight: DualText;
    worldMoves: Array<{ label: string; text: DualText }>;
  };
  act: {
    keyPivots: ActPivotId[];
    mapSummary: DualText;
    situPrompt: string;
    situPh: string;
    fusionTraps: string[];
    willingHint: DualText;
    selfStoryTraps: string[];
    actionMicroSteps: DualText[];
    walkNote: DualText;
  };
  somatic: {
    keyPivots?: SomaticPivotId[];
    recommendedWay: "sense" | "tap" | "breath" | "arrive";
    nervousSystemNote: DualText;
    likelyZones: string[];
    likelySensations: string[];
    pendulationCue: DualText;
  };
  pivotNotes?: Partial<Record<ProcessPivotId, DualText>>;
  growPivotNotes?: Partial<Record<GrowPivotId, DualText>>;
}

export interface StageGrowExperiment {
  id: string;
  arena: DualText;
  title: string;
  summary: DualText;
  commitment: DualText;
  instead: DualText;
  hidden: DualText;
  assumption: DualText;
  test: DualText;
}

export interface StageTurnOverride {
  ex: [DualText, DualText, DualText, DualText];
  tryIt: DualText;
  featured?: boolean;
}

export interface StageGrowGuide {
  id: string;
  name: string;
  whyHere: DualText;
  runningSentences: string[];
  reframeReflection: DualText;
  protectiveBargains: string[];
  braverWays: DualText[];
  weeklyExperiments: StageGrowExperiment[];
  turnOverrides: {
    ripen?: Record<string, StageTurnOverride>;
    frame?: Record<string, StageTurnOverride>;
    step?: Record<string, StageTurnOverride>;
  };
}

export interface PracticeGuidesRegistry {
  worlds: Record<string, WorldProcessGuide>;
  stages: Record<string, StageGrowGuide>;
}

export interface ExhibitMount {
  key: string;
  kind: "world" | "stage";
  id: string;
  depth: WorldDepth;
  termMode: TermMode;
  el: HTMLElement;
}

export interface ExhibitRegistryMap {
  world: Record<string, boolean>;
  stage?: Record<string, boolean>;
}

declare global {
  interface Window {
    __psydevBooted?: boolean;
    __PSY_REACT_EXHIBITS?: ExhibitRegistryMap;
    __PSY_PRACTICE_GUIDES?: PracticeGuidesRegistry;
    __psyReactSync?: (route?: string) => void;
    App?: {
      ui?: { render?: () => void; go?: (route: string) => void };
      _ux?: {
        handoff?: (payload: PracticeHandoffPayload) => void;
        render?: () => void;
        go?: (route: string) => void;
        mode?: () => TermMode;
      };
    };
  }
}
