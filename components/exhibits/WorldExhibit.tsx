"use client";

import React from "react";
import { WorldExhibitShell, type WorldSceneRenderProps } from "./WorldExhibitShell";
import { WORLDS_DATA, type WorldExhibitId } from "./worldsData";
import { HungerScene, AnimalityScene, AngerScene } from "./scenes/LowerWorldsScenes";
import { HumanityScene, HeavenScene, LearningScene } from "./scenes/MiddleWorldsScenes";
import {
  RealizationScene,
  BodhisattvaScene,
  BuddhahoodScene,
} from "./scenes/NobleWorldsScenes";
import type { TermMode, WorldDepth } from "./types";

const WORLD_SCENE_MAP: Record<
  WorldExhibitId,
  (props: WorldSceneRenderProps) => React.ReactNode
> = {
  hunger: HungerScene,
  animality: AnimalityScene,
  anger: AngerScene,
  humanity: HumanityScene,
  heaven: HeavenScene,
  learning: LearningScene,
  realization: RealizationScene,
  bodhisattva: BodhisattvaScene,
  buddhahood: BuddhahoodScene,
};

export interface WorldExhibitProps {
  worldId: WorldExhibitId;
  depth: WorldDepth;
  termMode?: TermMode;
}

export function WorldExhibit({ worldId, depth, termMode = "b" }: WorldExhibitProps) {
  const config = WORLDS_DATA[worldId];
  const renderScene = WORLD_SCENE_MAP[worldId];

  return (
    <WorldExhibitShell
      config={config}
      depth={depth}
      termMode={termMode}
      renderScene={renderScene}
    />
  );
}
