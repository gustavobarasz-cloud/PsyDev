import type { PracticeGuidesRegistry } from "../exhibits/types";
import { STAGE_GROW_GUIDES } from "./stageGrowData";
import { WORLD_PROCESS_GUIDES } from "./worldProcessData";

export const PRACTICE_GUIDES: PracticeGuidesRegistry = {
  worlds: WORLD_PROCESS_GUIDES,
  stages: STAGE_GROW_GUIDES,
};
