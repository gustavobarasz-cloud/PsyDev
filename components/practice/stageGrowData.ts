import type { StageGrowGuide } from "../exhibits/types";
import { CONVENTIONAL_GROW_GUIDES } from "./stageGrowConventional";
import { POST_GROW_GUIDES } from "./stageGrowPost";

export const STAGE_GROW_GUIDES: Record<string, StageGrowGuide> = {
  ...CONVENTIONAL_GROW_GUIDES,
  ...POST_GROW_GUIDES,
};
