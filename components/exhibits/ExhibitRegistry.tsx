"use client";

import React from "react";
import { HellLatticeExhibit } from "./HellLatticeExhibit";
import { StageLensExhibit } from "./StageLensExhibit";
import { WorldExhibit } from "./WorldExhibit";
import { STAGES_LENS_DATA } from "./stagesData";
import { WORLDS_DATA, type WorldExhibitId } from "./worldsData";
import type { ExhibitRegistryMap, TermMode, WorldDepth } from "./types";

export const REGISTERED_EXHIBITS: ExhibitRegistryMap = {
  world: {
    hell: true,
    hunger: true,
    animality: true,
    anger: true,
    humanity: true,
    heaven: true,
    learning: true,
    realization: true,
    bodhisattva: true,
    buddhahood: true,
  },
  stage: {
    early: true,
    diplomat: true,
    expert: true,
    achiever: true,
    pluralist: true,
    strategist: true,
    "construct-aware": true,
    unitive: true,
  },
};

function isWorldExhibitId(id: string): id is WorldExhibitId {
  return Object.prototype.hasOwnProperty.call(WORLDS_DATA, id);
}

function isStageExhibitId(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(STAGES_LENS_DATA, id);
}

export function renderExhibit(
  kind: "world" | "stage",
  id: string,
  depth: WorldDepth,
  termMode: TermMode = "b"
): React.ReactNode {
  if (kind === "world") {
    if (id === "hell") {
      return <HellLatticeExhibit depth={depth} termMode={termMode} />;
    }
    if (isWorldExhibitId(id)) {
      return <WorldExhibit worldId={id} depth={depth} termMode={termMode} />;
    }
  }
  if (kind === "stage" && isStageExhibitId(id)) {
    return <StageLensExhibit stageId={id} depth={depth} termMode={termMode} />;
  }
  return null;
}
