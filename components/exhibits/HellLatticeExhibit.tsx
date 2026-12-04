"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { handoffToPractice, playDetentClick } from "./bridge";
import { WORLD_PSYCH_META } from "./worldPsychTerms";
import type { TermMode, WorldDepth } from "./types";

interface HellLatticeExhibitProps {
  depth: WorldDepth;
  termMode?: TermMode;
}

type ClimateMode = "hot" | "cold" | "open";
type ScenarioId = "spiral" | "numb" | "conflict";

interface ScenarioModeCopy {
  thoughts: [string, string];
  bodyCue: string;
  innerVoice: string;
  microStep: string;
}

interface ScenarioConfig {
  id: ScenarioId;
  label: string;
  defaultSlider: number;
  cold: ScenarioModeCopy;
  hot: ScenarioModeCopy;
  open: ScenarioModeCopy;
}

interface ProjectedRib {
  index: number;
  depthZ: number;
  path: string;
  innerPath: string;
  jointX: number;
  jointY: number;
  isFrontCutaway: boolean;
}

interface BreakBannerState {
  kind: ClimateMode;
  message: string;
}

const RIB_COUNT = 12;
const TEN_FACTORS_COUNT = 10;
const FIELD_LANTERN_COUNT = 6;

const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  spiral: {
    id: "spiral",
    label: "Late-night spiral",
    defaultSlider: 0,
    hot: {
      thoughts: ["“Why did I say that?”", "“This will never end.”"],
      bodyCue: "Chest tight, jaw locked, eyes wide in the dark—bracing against your own thoughts.",
      innerVoice: "“If I replay this one more time, maybe I can undo it tonight.”",
      microStep: "Uncurl your jaw, sit up, and drink one slow glass of water without solving tomorrow.",
    },
    cold: {
      thoughts: ["“Nothing changes anyway.”", "“Why even try?”"],
      bodyCue: "Heavy limbs, shallow breathing, pulling the covers over the whole week.",
      innerVoice: "“I’m just being realistic—this is simply how my life is now.”",
      microStep: "Put both bare feet on the floor for 60 seconds and name three real objects in the room.",
    },
    open: {
      thoughts: ["“One breath at a time.”", "“Just this square inch.”"],
      bodyCue: "Shoulders dropping, chest softening—still hurting, yet no longer fighting the walls.",
      innerVoice: "“I don’t need the whole future tonight. I only need one honest 2-minute step.”",
      microStep: "Chant Nam-myoho-renge-kyo for 3 minutes—or write one honest line in your notebook.",
    },
  },
  numb: {
    id: "numb",
    label: "Heavy numb day",
    defaultSlider: -85,
    hot: {
      thoughts: ["“I’m falling behind!”", "“Why can’t I move?”"],
      bodyCue: "Restless static under exhaustion—whipping yourself for having nothing left in the tank.",
      innerVoice: "“Other people handle normal days—what is wrong with me?”",
      microStep: "Drop the whip for 2 minutes; rest one hand on your chest and slow your exhale.",
    },
    cold: {
      thoughts: ["“Too heavy to answer.”", "“Better to disappear.”"],
      bodyCue: "Dragging wet concrete—even replying to a single text feels behind thick glass.",
      innerVoice: "“Leave me alone until I magically feel strong again.”",
      microStep: "Send a 4-word honest text to one trusted friend or SGI member: “Heavy day—thinking of you.”",
    },
    open: {
      thoughts: ["“Small motion first.”", "“The root is still alive.”"],
      bodyCue: "Warmth returning to hands and feet; momentum arrives after the tiny step, not before.",
      innerVoice: "“I don’t have to feel hopeful to take one small, real action.”",
      microStep: "Wash one dish, open one curtain, or step outside for two breaths of daylight.",
    },
  },
  conflict: {
    id: "conflict",
    label: "Stuck in conflict",
    defaultSlider: 6,
    hot: {
      thoughts: ["“They’ll never hear me.”", "“I have to prove it!”"],
      bodyCue: "Heat rising in the throat and hands—every argument rehearsed makes the walls clamp tighter.",
      innerVoice: "“If I stop pushing back, they win and nothing will ever be fair.”",
      microStep: "Pause before typing; step into another room for 2 minutes and tap slowly left–right.",
    },
    cold: {
      thoughts: ["“I’m shutting the door.”", "“Not worth speaking.”"],
      bodyCue: "Ice in the stomach, arms crossed tight, cutting off connection to avoid more hurt.",
      innerVoice: "“If I expect nothing from anyone, nobody can reach me.”",
      microStep: "Feel the chair holding your back and separate clean hurt from the verdict ‘nobody cares.’",
    },
    open: {
      thoughts: ["“We’re both carrying pain.”", "“Speak from steady ground.”"],
      bodyCue: "Grounded spine, steady voice—holding boundaries without burning the bridge.",
      innerVoice: "“Pain doesn’t get to dictate who I become in the next two minutes.”",
      microStep: "Write what actually matters to you in one calm sentence—without sending it yet.",
    },
  },
};

const SCENARIO_ORDER: ScenarioId[] = ["spiral", "numb", "conflict"];

const LAYER_COPY: Record<
  WorldDepth,
  {
    badge: string;
    caption: string;
    anchorLocked: string;
    anchorOpen: string;
    rootTitle: string;
    rootText: string;
    hudTitle: string;
    hudLeft: string;
    hudRight: string;
    hudTop: string;
    hudCurve: string;
    hudBadges: Record<ClimateMode, string>;
  }
> = {
  glance: {
    badge: "Glance · Lived Feel",
    caption:
      "Pushing harder against suffering cinches the enclosure tighter; one gentle 2-minute step unlocks freedom from within.",
    anchorLocked: "PUSHING TIGHTENS THE CAGE",
    anchorOpen: "ONE MICRO-STEP UNLOCKS",
    rootTitle: "Classical root · Naraka / Jigoku (地獄)",
    rootText:
      "Buddhist texts describe Eight Hot Hells (blazing fury) and Eight Cold Hells (frozen numbness)—different climates, same loss of freedom.",
    hudTitle: "Inside the Moment",
    hudLeft: "Shut Down",
    hudRight: "Spiraling",
    hudTop: "1 Step",
    hudCurve: "Turning Point",
    hudBadges: { cold: "SHUT DOWN", hot: "SPIRALING", open: "OPENING" },
  },
  understand: {
    badge: "Understand · Cutaway Mechanism",
    caption:
      "X-ray cutaway exposes the Ten-Factor cam-ring: resistance feeds the very loop locking around your unbreakable core.",
    anchorLocked: "TEN-FACTOR CAM LOCKED",
    anchorOpen: "DETENT RELEASED · CORE FREE",
    rootTitle: "Classical root · Tetsui (Iron Enclosure) & Ten Factors",
    rootText:
      "Nichiren writes “Rage is the world of hell”—the enclosure is forged moment by moment by our own Ten Factors, not an outside jailer.",
    hudTitle: "Ten Factors × Agency",
    hudLeft: "Cold Hell",
    hudRight: "Hot Hell",
    hudTop: "Act",
    hudCurve: "Agency Threshold",
    hudBadges: { cold: "FROZEN", hot: "LOCKED", open: "UNLOCKED" },
  },
  deeper: {
    badge: "Go Deeper · Lantern & Field",
    caption:
      "Nothing is amputated: turned from within, the exact same ribs channel your lived furnace into light for others.",
    anchorLocked: "PRIVATE FURNACE · FIELD DIM",
    anchorOpen: "THE FURNACE BECOMES LANTERN",
    rootTitle: "Classical root · Jigoku Soku Jakkō & Hendokuiyaku",
    rootText:
      "In the Lotus Sutra (Devadatta) and Nichiren’s Gosho, the lotus root drinks from the mud—“Hell itself becomes the Land of Tranquil Light.”",
    hudTitle: "Jigoku Soku Jakkō",
    hudLeft: "Frozen",
    hudRight: "Blazing",
    hudTop: "Lantern",
    hudCurve: "Poison → Medicine",
    hudBadges: { cold: "FROZEN", hot: "FURNACE", open: "LANTERN" },
  },
  gold: {
    badge: "Deep Gold · Bidirectional Mirror",
    caption:
      "Even inside the tightest iron shell, the lotus seed stays unbroken; one concrete step turns agony into fierce empathy.",
    anchorLocked: "LOTUS SEED UNBROKEN",
    anchorOpen: "MUTUAL ILLUMINATION",
    rootTitle: "Classical root · Chih-li’s Oneness & Devadatta",
    rootText:
      "Shōaku (inherent darkness) and Buddhahood are not two separate rooms—illuminated by action, the pressure itself teaches the root how deep to drink.",
    hudTitle: "Mutual Possession",
    hudLeft: "Frozen",
    hudRight: "Blazing",
    hudTop: "Vow",
    hudCurve: "Intersubsumption",
    hudBadges: { cold: "FROZEN", hot: "FURNACE", open: "LANTERN" },
  },
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Projects a 3D point onto the 2D SVG stage (480x300 viewBox) with simple perspective.
 */
function project3D(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  zoom: number
): { sx: number; sy: number; pz: number } {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  const rx = x * cy - z * sy;
  const rz1 = x * sy + z * cy;
  const ry = y * cp - rz1 * sp;
  const rz = y * sp + rz1 * cp;

  const camDist = 5.4;
  const persp = camDist / Math.max(1.8, camDist - rz);
  const scale = 104 * zoom * persp;
  return {
    sx: 240 + rx * scale,
    sy: 154 - ry * scale,
    pz: rz,
  };
}

/**
 * Builds depth-sorted 2.5D curved Kumiko ribs that either lock inward as a sphere
 * or invert outward into an open Rinpa Gold lantern.
 */
function buildKumikoRibs(
  openness: number,
  squeeze: number,
  yaw: number,
  pitch: number,
  zoom: number,
  cutawayActive: boolean,
  shudder: number
): ProjectedRib[] {
  const ribs: ProjectedRib[] = [];
  const radius = lerp(1.0 - squeeze * 0.2, 1.32, openness);
  const shear = lerp(0.24 + squeeze * 0.32, -0.44, openness);
  const flare = lerp(-0.32 + squeeze * 0.14, 0.74, openness);

  for (let i = 0; i < RIB_COUNT; i++) {
    const baseAngle = (i / RIB_COUNT) * Math.PI * 2;
    const alt = i % 2 === 0 ? 1 : -1;
    const points: Array<{ sx: number; sy: number; pz: number }> = [];
    const innerPoints: Array<{ sx: number; sy: number; pz: number }> = [];
    const steps = 9;

    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const phi = (u - 0.5) * Math.PI * 0.88;
      const arch = Math.cos(phi);
      const v = Math.sin(phi);

      const radial =
        radius *
        (0.32 + 0.72 * arch + flare * Math.pow(Math.abs(u - 0.5) * 2, 1.7));
      const theta = baseAngle + alt * shear * (u - 0.5) + shudder * alt * 0.014;

      const px = Math.cos(theta) * radial;
      const pz = Math.sin(theta) * radial;
      const py = v * lerp(1.02 - squeeze * 0.13, 0.82, openness);

      points.push(project3D(px, py, pz, yaw, pitch, zoom));
      innerPoints.push(project3D(px * 0.89, py * 0.94, pz * 0.89, yaw, pitch, zoom));
    }

    const mid = points[Math.floor(points.length / 2)];
    const avgZ = points.reduce((acc, p) => acc + p.pz, 0) / points.length;

    const forwardCmd = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.sx.toFixed(1)},${p.sy.toFixed(1)}`)
      .join(" ");
    const backCmd = [...innerPoints]
      .reverse()
      .map((p) => `L${p.sx.toFixed(1)},${p.sy.toFixed(1)}`)
      .join(" ");

    const innerLine = innerPoints
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.sx.toFixed(1)},${p.sy.toFixed(1)}`)
      .join(" ");

    ribs.push({
      index: i,
      depthZ: avgZ,
      path: `${forwardCmd} ${backCmd} Z`,
      innerPath: innerLine,
      jointX: mid.sx,
      jointY: mid.sy,
      isFrontCutaway: cutawayActive && avgZ > 0.18,
    });
  }

  return ribs.sort((a, b) => a.depthZ - b.depthZ);
}

/**
 * Renders the dignified sumi-ink / woodblock human figure inside the lattice,
 * morphing cleanly across Cold Shutdown, Hot Bracing, Micro-Step Breath, and Open Lantern.
 */
function HumanFigure({
  mode,
  openness,
  coldness,
  squeeze,
  zoom,
  tick,
}: {
  mode: ClimateMode;
  openness: number;
  coldness: number;
  squeeze: number;
  zoom: number;
  tick: number;
}) {
  const breathe = Math.sin(tick * 2.1) * 0.5 + 0.5;
  const cx = 240;
  const baseY = 198;
  const s = zoom;

  const lotusBloom = clamp((openness - 0.12) / 0.88, 0, 1);

  return (
    <g aria-hidden="true">
      <g transform={`translate(${cx}, ${baseY}) scale(${s.toFixed(3)})`}>
        {/* Soil roots drinking from the dark */}
        <path
          d="M 0,4 C -6,12 -14,16 -22,19 M 0,4 C 6,12 15,17 24,19 M 0,5 C -2,14 -3,20 -1,24 M 0,5 C 3,13 5,19 8,23"
          fill="none"
          stroke="#9B701D"
          strokeWidth="1.1"
          strokeOpacity={0.55 + lotusBloom * 0.35}
          strokeLinecap="round"
        />
        {/* One square inch of ground */}
        <ellipse
          cx="0"
          cy="3"
          rx={lerp(24, 38, lotusBloom)}
          ry={lerp(5, 7.5, lotusBloom)}
          fill={mode === "open" ? "#F8E3A0" : mode === "cold" ? "#DCE4EC" : "#F3DFD6"}
          fillOpacity={0.75}
          stroke={mode === "open" ? "#D9A441" : "#9BA4A8"}
          strokeWidth="1"
        />
        {/* Lotus petals unfolding as agency opens */}
        {lotusBloom > 0.08 && (
          <g opacity={lotusBloom}>
            <path
              d={`M 0,2 Q ${(-16 * lotusBloom).toFixed(1)},${(-10 * lotusBloom).toFixed(1)} ${(-22 * lotusBloom).toFixed(1)},0 Q ${(-10 * lotusBloom).toFixed(1)},4 0,2 Z`}
              fill="#FCE9A4"
              stroke="#B88A33"
              strokeWidth="0.9"
            />
            <path
              d={`M 0,2 Q ${(16 * lotusBloom).toFixed(1)},${(-10 * lotusBloom).toFixed(1)} ${(22 * lotusBloom).toFixed(1)},0 Q ${(10 * lotusBloom).toFixed(1)},4 0,2 Z`}
              fill="#FCE9A4"
              stroke="#B88A33"
              strokeWidth="0.9"
            />
          </g>
        )}
        {/* Unbroken Lotus Seed */}
        <circle
          cx="0"
          cy="2"
          r={3.2 + lotusBloom * 1.4}
          fill="#D9A441"
          stroke="#7A5612"
          strokeWidth="0.9"
        />

        {/* Subtle Kan-jigoku Frost Crystals in Cold Mode */}
        {mode === "cold" && (
          <g
            opacity={0.45 + coldness * 0.4}
            stroke="#4F6882"
            strokeWidth="1"
            fill="none"
          >
            <path d="M -32,-18 L -24,-24 L -18,-14 M 30,-20 L 22,-26 L 16,-14" />
            <polygon points="-36,-6 -31,-11 -26,-6 -31,-1" fill="#E6EEF5" />
            <polygon points="28,-8 33,-13 38,-8 33,-3" fill="#E6EEF5" />
          </g>
        )}

        {/* Posture 1: Cold Shutdown — Seated curled inward, knees drawn, head bowed */}
        {mode === "cold" && (
          <g transform="translate(0, -4)">
            <path
              d="M -17,3 C -20,-12 -12,-28 -2,-31 C 9,-34 18,-22 18,-6 C 18,1 12,4 0,4 C -10,4 -15,4 -17,3 Z"
              fill="#2B323A"
              stroke="#7A93AC"
              strokeWidth="1.2"
            />
            <path
              d="M -11,-11 C -4,-15 4,-14 10,-7"
              fill="none"
              stroke="#9DB4CA"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle
              cx="5"
              cy="-35"
              r="7.2"
              fill="#2B323A"
              stroke="#89A1B8"
              strokeWidth="1.1"
            />
          </g>
        )}

        {/* Posture 2: Hot Replay — Upright, braced, pushing BOTH hands hard against the tightening ribs */}
        {mode === "hot" && (
          <g transform="translate(0, -3)">
            <path
              d="M -14,2 L -8,-38 Q 0,-42 8,-38 L 14,2 Q 0,4 -14,2 Z"
              fill="#2B2320"
              stroke="#EE7A62"
              strokeWidth="1.2"
            />
            <path
              d={`M -7,-32 L ${(-24 - squeeze * 9).toFixed(1)},-28 L ${(-30 - squeeze * 8).toFixed(1)},-36`}
              fill="none"
              stroke="#2B2320"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M 7,-32 L ${(24 + squeeze * 9).toFixed(1)},-28 L ${(30 + squeeze * 8).toFixed(1)},-36`}
              fill="none"
              stroke="#2B2320"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx={-31 - squeeze * 8}
              cy={-37}
              r={3.2 + breathe * 1.4}
              fill="#C8432B"
              fillOpacity="0.85"
            />
            <circle
              cx={31 + squeeze * 8}
              cy={-37}
              r={3.2 + breathe * 1.4}
              fill="#C8432B"
              fillOpacity="0.85"
            />
            <circle
              cx="0"
              cy="-48"
              r="7.5"
              fill="#2B2320"
              stroke="#EE7A62"
              strokeWidth="1.1"
            />
          </g>
        )}

        {/* Posture 3 & 4: Micro-Step Breath -> Open Lantern */}
        {mode === "open" && (
          <g transform="translate(0, -3)">
            <circle
              cx="0"
              cy="-28"
              r={15 + openness * 10 + breathe * 4}
              fill="none"
              stroke="#D9A441"
              strokeWidth="1.2"
              strokeOpacity={0.35 + (1 - breathe) * 0.25}
              strokeDasharray="3 3"
            />
            <path
              d="M -13,2 L -7,-39 Q 0,-43 7,-39 L 13,2 Q 0,5 -13,2 Z"
              fill="#24201C"
              stroke="#E6B84C"
              strokeWidth="1.3"
            />
            {openness < 0.65 ? (
              <>
                <path
                  d="M -7,-33 Q -14,-21 -11,-12"
                  fill="none"
                  stroke="#24201C"
                  strokeWidth="4.3"
                  strokeLinecap="round"
                />
                <path
                  d="M 7,-33 Q 18,-25 26,-19"
                  fill="none"
                  stroke="#24201C"
                  strokeWidth="4.3"
                  strokeLinecap="round"
                />
                <circle cx="27" cy="-19" r="3" fill="#D9A441" />
              </>
            ) : (
              <>
                <path
                  d="M -7,-33 Q -19,-26 -26,-34"
                  fill="none"
                  stroke="#24201C"
                  strokeWidth="4.3"
                  strokeLinecap="round"
                />
                <path
                  d="M 7,-33 Q 19,-26 26,-34"
                  fill="none"
                  stroke="#24201C"
                  strokeWidth="4.3"
                  strokeLinecap="round"
                />
              </>
            )}
            <circle
              cx="0"
              cy="-49"
              r="7.6"
              fill="#24201C"
              stroke="#F5D982"
              strokeWidth="1.3"
            />
          </g>
        )}
      </g>
    </g>
  );
}

export function HellLatticeExhibit({ depth, termMode = "b" }: HellLatticeExhibitProps) {
  const [scenario, setScenario] = useState<ScenarioId>("spiral");
  const [slider, setSlider] = useState<number>(6);
  const [animState, setAnimState] = useState({
    openness: 0,
    squeeze: 0.85,
    coldness: 0,
    yaw: 0.3,
    pitch: 0.16,
    zoom: 1,
    tick: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [breakBanner, setBreakBanner] = useState<BreakBannerState | null>(null);

  const sliderRef = useRef(slider);
  sliderRef.current = slider;
  const depthRef = useRef(depth);
  depthRef.current = depth;

  const physicsRef = useRef({
    openness: 0,
    openVel: 0,
    squeeze: 0.85,
    squeezeVel: 0,
    coldness: 0,
    yaw: 0.3,
    targetYaw: 0.3,
    pitch: 0.16,
    targetPitch: 0.16,
    zoom: 1,
    unlocked: false,
    breakShown: "",
  });

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });

  const breakTimerRef = useRef<number | null>(null);

  const triggerBreak = (kind: ClimateMode, message: string) => {
    setBreakBanner({ kind, message });
    if (breakTimerRef.current !== null) {
      window.clearTimeout(breakTimerRef.current);
    }
    breakTimerRef.current = window.setTimeout(() => {
      setBreakBanner(null);
    }, 3800);
  };

  useEffect(() => {
    return () => {
      if (breakTimerRef.current !== null) {
        window.clearTimeout(breakTimerRef.current);
      }
    };
  }, []);

  const mode: ClimateMode = slider >= 25 ? "open" : slider <= -30 ? "cold" : "hot";

  useEffect(() => {
    const ph = physicsRef.current;
    const isNowOpen = slider >= 25;
    if (isNowOpen !== ph.unlocked) {
      ph.unlocked = isNowOpen;
      playDetentClick(isNowOpen);
      if (isNowOpen) {
        triggerBreak(
          "open",
          "Agency returns before hope does. One 2-minute verifiable step unlocks the enclosure."
        );
      }
    }

    if (slider >= -10 && slider <= 14 && ph.breakShown !== "hotmax") {
      ph.breakShown = "hotmax";
      triggerBreak(
        "hot",
        "Fighting pain adds dirty pain on top of clean pain — pushing harder seals the walls."
      );
    } else if (slider <= -90 && ph.breakShown !== "coldmax") {
      ph.breakShown = "coldmax";
      triggerBreak(
        "cold",
        "Cold Hell: passivity feels ‘realistic,’ starving your life of new evidence."
      );
    } else if (slider > -80 && slider < 25 && (slider < -12 || slider > 16)) {
      ph.breakShown = "";
    }
  }, [slider]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const s = sliderRef.current;
      const curDepth = depthRef.current;
      const ph = physicsRef.current;

      const targetOpen = s < 25 ? 0 : (s - 25) / 75;
      const targetSqueeze =
        s >= 25 ? 0 : s <= -30 ? 0.55 : 0.65 + (1 - Math.abs(s) / 30) * 0.35;
      const targetCold = s <= -30 ? clamp((-30 - s) / 70, 0, 1) : 0;
      const targetZoom =
        curDepth === "deeper" || curDepth === "gold"
          ? 0.72
          : curDepth === "understand"
          ? 1.05
          : 1.0;
      const targetPitch = curDepth === "deeper" || curDepth === "gold" ? 0.4 : 0.16;

      if (reduced) {
        ph.openness = targetOpen;
        ph.squeeze = targetSqueeze;
        ph.coldness = targetCold;
        ph.zoom = targetZoom;
        ph.pitch = targetPitch;
      } else {
        const openForce = (targetOpen - ph.openness) * 34;
        ph.openVel += (openForce - ph.openVel * 7.2) * dt;
        ph.openness = clamp(ph.openness + ph.openVel * dt, 0, 1.04);

        const sqForce = (targetSqueeze - ph.squeeze) * 42;
        ph.squeezeVel += (sqForce - ph.squeezeVel * 8.0) * dt;
        ph.squeeze = clamp(ph.squeeze + ph.squeezeVel * dt, 0, 1.05);

        ph.coldness = lerp(ph.coldness, targetCold, Math.min(1, dt * 6));
        ph.zoom = lerp(ph.zoom, targetZoom, Math.min(1, dt * 4.5));
        ph.pitch = lerp(ph.pitch, targetPitch, Math.min(1, dt * 4.5));

        if (!dragRef.current.active) {
          const spinSpeed = s <= -30 ? 0.015 : s >= 25 ? 0.11 : 0.045;
          ph.targetYaw += dt * spinSpeed;
        }
        ph.yaw = lerp(ph.yaw, ph.targetYaw, Math.min(1, dt * 8));
      }

      setAnimState({
        openness: ph.openness,
        squeeze: ph.squeeze,
        coldness: ph.coldness,
        yaw: ph.yaw,
        pitch: ph.pitch,
        zoom: ph.zoom,
        tick: reduced ? 0 : now * 0.001,
      });

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const cutawayActive = depth === "understand";
  const showField = depth === "deeper" || depth === "gold" || animState.openness > 0.55;
  const shudder =
    mode === "hot" && animState.squeeze > 0.72
      ? Math.sin(animState.tick * 36) * (animState.squeeze - 0.6)
      : 0;

  const ribs = useMemo(
    () =>
      buildKumikoRibs(
        animState.openness,
        animState.squeeze,
        animState.yaw,
        animState.pitch,
        animState.zoom,
        cutawayActive,
        shudder
      ),
    [
      animState.openness,
      animState.squeeze,
      animState.yaw,
      animState.pitch,
      animState.zoom,
      cutawayActive,
      shudder,
    ]
  );

  const anchorPos = useMemo(() => {
    const p = project3D(
      0,
      cutawayActive ? 0.16 : 1.08,
      0,
      animState.yaw,
      animState.pitch,
      animState.zoom
    );
    return {
      x: clamp(p.sx, 112, 368),
      y: clamp(p.sy - 14, 34, 240),
    };
  }, [cutawayActive, animState.yaw, animState.pitch, animState.zoom]);

  const hudCoords = useMemo(() => {
    const x =
      mode === "open"
        ? 78 - animState.openness * 10
        : mode === "cold"
        ? 24 + (1 - animState.coldness) * 26
        : 92 + (1 - Math.abs(slider) / 30) * 12;
    const y = mode === "open" ? 42 - animState.openness * 25 : 72;
    return { x: clamp(x, 18, 106), y: clamp(y, 14, 78) };
  }, [mode, slider, animState.openness, animState.coldness]);

  const baseLayerInfo = LAYER_COPY[depth];
  const hellPsych = termMode === "p" ? WORLD_PSYCH_META.hell : undefined;
  const hellDisplayName = hellPsych?.name || "Hell";
  const layerInfo = hellPsych
    ? {
        ...baseLayerInfo,
        ...(hellPsych.rootByDepth[depth] || {}),
        ...(hellPsych.hudOverrides?.[depth] || {}),
      }
    : baseLayerInfo;
  const scenarioCfg = SCENARIOS[scenario];
  const humanCopy = scenarioCfg[mode];

  const anchorLabel =
    mode === "open"
      ? layerInfo.anchorOpen
      : mode === "cold"
      ? "COLD SHUTDOWN · NO MOTION"
      : layerInfo.anchorLocked;

  const leverReadout =
    mode === "open"
      ? slider >= 80
        ? `Open Lantern (+${slider}%)`
        : `Unlocked · Micro-Step (+${slider}%)`
      : mode === "cold"
      ? `Cold Shutdown (${slider}%)`
      : `Hot Replay · Fighting (${slider}%)`;

  const handleSelectScenario = (nextId: ScenarioId) => {
    setScenario(nextId);
    if (slider < 25) {
      setSlider(SCENARIOS[nextId].defaultSlider);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: 0,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.moved += Math.hypot(dx, dy);
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    physicsRef.current.targetYaw += dx * 0.011;
    physicsRef.current.targetPitch = clamp(
      physicsRef.current.targetPitch + dy * 0.005,
      -0.35,
      0.72
    );

    if (Math.abs(dy) > 0.5) {
      setSlider((prev) => clamp(Math.round(prev - dy * 0.45), -100, 100));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    if (dragRef.current.moved < 8) {
      setSlider((prev) => (prev < 25 ? 36 : Math.min(100, prev + 28)));
    }
  };

  const handleHandoff = () => {
    const returnTo = `world/hell/${depth}`;
    if (mode === "open") {
      handoffToPractice({
        route: "run/act",
        fromLabel: `From ${hellDisplayName} · ${scenarioCfg.label} (Unlocked)`,
        note: humanCopy.microStep,
        pivot: "acceptance",
        world: hellDisplayName,
        worldId: "hell",
        scenarioLabel: scenarioCfg.label,
        returnTo,
      });
    } else if (mode === "cold") {
      handoffToPractice({
        route: "run/arrive",
        fromLabel: `From ${hellDisplayName} · ${scenarioCfg.label} (Cold Shutdown)`,
        note: humanCopy.microStep,
        way: "arrive",
        world: hellDisplayName,
        worldId: "hell",
        scenarioLabel: scenarioCfg.label,
        returnTo,
      });
    } else {
      handoffToPractice({
        route: "run/process",
        fromLabel: `From ${hellDisplayName} · ${scenarioCfg.label} (Hot Replay)`,
        note: humanCopy.microStep,
        way: "tap",
        world: hellDisplayName,
        worldId: "hell",
        scenarioLabel: scenarioCfg.label,
        returnTo,
      });
    }
  };

  const coreRadius = lerp(34, 46, animState.openness) * animState.zoom;
  const camRadius = lerp(52, 68, animState.openness) * animState.zoom;
  const hudBadgeText = layerInfo.hudBadges[mode];
  const floatOffset = Math.sin(animState.tick * 1.5) * 2.2;

  return (
    <section
      className="psy-exhibit-card"
      aria-label="Hell (Jigoku) human-centered 2.5D interactive exhibit"
    >
      {/* Relatable Everyday Scenario Selector */}
      <div
        className="psy-ex-scenarios"
        role="group"
        aria-label="Everyday situations where Hell shows up"
      >
        <span className="psy-ex-sc-label">Picture this moment:</span>
        {SCENARIO_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className="psy-ex-sc-btn"
            aria-pressed={scenario === id}
            onClick={() => handleSelectScenario(id)}
          >
            {SCENARIOS[id].label}
          </button>
        ))}
      </div>

      <div className={`psy-ex-stage${isDragging ? " is-dragging" : ""}`}>
        <div className="psy-ex-layer" data-mode={mode}>
          <span className="psy-ex-layer-dot" aria-hidden="true" />
          <span>{layerInfo.badge}</span>
        </div>

        {/* Bret Victor Linked 2D Phase-Space Instrument (adapts terminology by depth) */}
        <aside
          className={`psy-ex-hud${mode === "open" ? " is-open" : ""}`}
          data-mode={mode}
          aria-label={`${layerInfo.hudTitle} live readout`}
        >
          <div className="psy-ex-hud-head">
            <span>{layerInfo.hudTitle}</span>
            <span className="psy-ex-hud-badge">{hudBadgeText}</span>
          </div>
          <svg
            className="psy-ex-hud-svg"
            viewBox="0 0 120 96"
            aria-hidden="true"
          >
            <rect
              x="14"
              y="6"
              width="96"
              height="68"
              rx="4"
              fill="rgba(255,255,255,0.55)"
              stroke="var(--line, #D2D8D4)"
            />
            <line
              x1="14"
              y1="40"
              x2="110"
              y2="40"
              stroke="var(--line, #D2D8D4)"
              strokeDasharray="2 2"
            />
            <line
              x1="62"
              y1="6"
              x2="62"
              y2="74"
              stroke="var(--line, #D2D8D4)"
              strokeDasharray="2 2"
            />
            <path
              d="M 14 66 Q 62 44 110 12"
              fill="none"
              stroke="#D9A441"
              strokeWidth="1.7"
              strokeDasharray="3 2"
            />
            <text
              x="107"
              y="16"
              textAnchor="end"
              fontSize="6.3"
              fontWeight="700"
              fill="#9B701D"
            >
              {layerInfo.hudCurve}
            </text>
            <text
              x="16"
              y="86"
              fontSize="6.6"
              fontWeight="600"
              fill="#4F6882"
            >
              {layerInfo.hudLeft}
            </text>
            <text
              x="108"
              y="86"
              textAnchor="end"
              fontSize="6.6"
              fontWeight="600"
              fill="#C8432B"
            >
              {layerInfo.hudRight}
            </text>
            <text
              x="8"
              y="14"
              fontSize="6.3"
              fontWeight="700"
              fill="#9B701D"
              textAnchor="middle"
            >
              {layerInfo.hudTop}
            </text>
            <text
              x="8"
              y="70"
              fontSize="6"
              fill="#525B5E"
              textAnchor="middle"
            >
              0
            </text>
            <circle
              cx={hudCoords.x}
              cy={hudCoords.y}
              r="7"
              fill={
                mode === "open"
                  ? "#D9A441"
                  : mode === "cold"
                  ? "#4F6882"
                  : "#C8432B"
              }
              opacity="0.24"
            />
            <circle
              cx={hudCoords.x}
              cy={hudCoords.y}
              r="3.6"
              fill={
                mode === "open"
                  ? "#D9A441"
                  : mode === "cold"
                  ? "#4F6882"
                  : "#C8432B"
              }
              stroke="#FAF9F4"
              strokeWidth="1.2"
            />
          </svg>
        </aside>

        {/* Main 2.5D Illustrated Kumiko Lattice + Human Figure */}
        <svg
          className="psy-ex-svg"
          viewBox="0 0 480 300"
          role="img"
          aria-label={`Interactive illustration of a person in ${scenarioCfg.label} inside the Kumiko lattice`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <radialGradient id="hellWashiGlow" cx="50%" cy="50%" r="55%">
              <stop
                offset="0%"
                stopColor={
                  mode === "open"
                    ? "#FFF2C8"
                    : mode === "cold"
                    ? "#E6EEF5"
                    : "#FCECE6"
                }
                stopOpacity={mode === "open" ? 0.96 : 0.78}
              />
              <stop offset="65%" stopColor="#F3F0E6" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#E9ECE8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hellInnerHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7DA" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#F5D982" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#D9A441" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hellRibLacquer" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={mode === "cold" ? "#4F6882" : "#3B3128"}
              />
              <stop
                offset="100%"
                stopColor={mode === "cold" ? "#394B5E" : "#1F1B18"}
              />
            </linearGradient>
          </defs>

          <circle cx="240" cy="154" r="144" fill="url(#hellWashiGlow)" />
          <circle
            cx="240"
            cy="154"
            r="120"
            fill="none"
            stroke="#C9D0CB"
            strokeWidth="0.9"
            strokeDasharray="3 5"
          />

          {/* Go Deeper / Mastery: 6 Community People Holding Paper Lanterns */}
          {showField &&
            Array.from({ length: FIELD_LANTERN_COUNT }).map((_, i) => {
              const a = (i / FIELD_LANTERN_COUNT) * Math.PI * 2 + 0.32;
              const p = project3D(
                Math.cos(a) * 2.24,
                Math.sin(a * 2) * 0.14 - 0.14,
                Math.sin(a) * 2.24,
                animState.yaw * 0.42,
                animState.pitch,
                animState.zoom
              );
              const lit = animState.openness;
              const isLit = lit > 0.3;
              return (
                <g
                  key={`community-${i}`}
                  opacity={depth === "deeper" || depth === "gold" ? 0.95 : lit}
                >
                  {lit > 0.25 && (
                    <line
                      x1="240"
                      y1="154"
                      x2={p.sx}
                      y2={p.sy - 4}
                      stroke="#D9A441"
                      strokeWidth={1 + lit * 1.4}
                      strokeOpacity={0.22 + lit * 0.48}
                      strokeDasharray="4 4"
                    />
                  )}
                  <circle
                    cx={p.sx + 7}
                    cy={p.sy - 7}
                    r={8 + lit * 6}
                    fill={isLit ? "#F8E3A0" : "#D7DDD9"}
                    fillOpacity={0.35 + lit * 0.5}
                  />
                  <g transform={`translate(${p.sx.toFixed(1)}, ${p.sy.toFixed(1)})`}>
                    <path
                      d="M -5,8 L -3,-4 Q 0,-6 3,-4 L 5,8 Z"
                      fill={isLit ? "#2B2621" : "#6B7478"}
                    />
                    <circle
                      cx="0"
                      cy="-8"
                      r="3"
                      fill={isLit ? "#2B2621" : "#6B7478"}
                    />
                    <line
                      x1="3"
                      y1="-2"
                      x2="7"
                      y2="-7"
                      stroke={isLit ? "#9B701D" : "#7A8488"}
                      strokeWidth="1"
                    />
                    <circle
                      cx="7"
                      cy="-7"
                      r="3.1"
                      fill={isLit ? "#D9A441" : "#9BA4A8"}
                      stroke="#2B2621"
                      strokeWidth="0.6"
                    />
                  </g>
                </g>
              );
            })}

          {/* Back Kumiko Ribs */}
          {ribs
            .filter((r) => r.depthZ <= 0)
            .map((r) => (
              <g key={`rib-b-${r.index}`} opacity={0.82}>
                <path
                  d={r.path}
                  fill="url(#hellRibLacquer)"
                  stroke={mode === "open" ? "#D9A441" : "#221D19"}
                  strokeWidth={mode === "open" ? 1.1 : 0.7}
                />
                <path
                  d={r.innerPath}
                  fill="none"
                  stroke={
                    mode === "open"
                      ? "#F5D982"
                      : mode === "cold"
                      ? "#89A1B8"
                      : "#C8432B"
                  }
                  strokeWidth="1.2"
                  strokeOpacity={mode === "open" ? 0.85 : 0.48}
                />
              </g>
            ))}

          {/* Understand Cutaway: Ten-Factor Internal Cam-Ring */}
          <g
            opacity={
              cutawayActive ? 0.96 : mode === "open" ? 0.62 : 0.24
            }
          >
            <circle
              cx="240"
              cy="154"
              r={camRadius}
              fill="none"
              stroke={
                mode === "open"
                  ? "#D9A441"
                  : mode === "cold"
                  ? "#4F6882"
                  : "#C8432B"
              }
              strokeWidth={cutawayActive ? 3.0 : 1.7}
              strokeDasharray={mode === "open" ? "none" : "6 3"}
            />
            {Array.from({ length: TEN_FACTORS_COUNT }).map((_, k) => {
              const theta =
                (k / TEN_FACTORS_COUNT) * Math.PI * 2 +
                (mode === "open" ? animState.tick * 0.22 : 0);
              const nx = 240 + Math.cos(theta) * camRadius;
              const ny = 154 + Math.sin(theta) * camRadius * 0.86;
              return (
                <circle
                  key={`cam-${k}`}
                  cx={nx}
                  cy={ny}
                  r={cutawayActive ? 3.0 : 2.0}
                  fill={mode === "open" ? "#D9A441" : "#2B2621"}
                  stroke="#FAF9F4"
                  strokeWidth="0.7"
                />
              );
            })}
          </g>

          {/* Warm Inner Golden Aura behind the Person (Inherent Buddhahood) */}
          <circle
            cx="240"
            cy="154"
            r={coreRadius * (1.25 + animState.openness * 0.65)}
            fill="url(#hellInnerHalo)"
            opacity={mode === "cold" ? 0.42 : 0.92}
          />

          {/* Dignified Woodblock / Sumi-Ink Human Figure inside the Lattice */}
          <HumanFigure
            mode={mode}
            openness={animState.openness}
            coldness={animState.coldness}
            squeeze={animState.squeeze}
            zoom={animState.zoom}
            tick={animState.tick}
          />

          {/* Front Kumiko Ribs (translucent in Understand cutaway or around figure so person stays clear) */}
          {ribs
            .filter((r) => r.depthZ > 0)
            .map((r) => (
              <g
                key={`rib-f-${r.index}`}
                opacity={r.isFrontCutaway ? 0.2 : mode === "open" ? 0.88 : 0.72}
              >
                <path
                  d={r.path}
                  fill="url(#hellRibLacquer)"
                  stroke={
                    mode === "open"
                      ? "#E6B84C"
                      : mode === "cold"
                      ? "#7A93AC"
                      : "#3B3128"
                  }
                  strokeWidth={mode === "open" ? 1.3 : 0.9}
                />
                <path
                  d={r.innerPath}
                  fill="none"
                  stroke={
                    mode === "open"
                      ? "#FFF1B8"
                      : mode === "cold"
                      ? "#9DB4CA"
                      : "#C8432B"
                  }
                  strokeWidth={mode === "hot" ? 1.8 : 1.3}
                  strokeOpacity={mode === "open" ? 0.95 : 0.85}
                />
                <circle
                  cx={r.jointX}
                  cy={r.jointY}
                  r={mode === "hot" ? 3.1 : 2.5}
                  fill={
                    mode === "open"
                      ? "#F8E3A0"
                      : mode === "cold"
                      ? "#8AA4BD"
                      : "#EE7A62"
                  }
                  stroke="#1F1B18"
                  strokeWidth="0.8"
                />
              </g>
            ))}

          {/* Floating Human Thought Whispers (safely positioned clear of HUDs) */}
          <g pointerEvents="none">
            <g transform={`translate(82, ${(122 + floatOffset).toFixed(1)})`}>
              <rect
                x="-68"
                y="-13"
                width="136"
                height="24"
                rx="12"
                fill="rgba(252, 251, 248, 0.92)"
                stroke={
                  mode === "open"
                    ? "#D9A441"
                    : mode === "cold"
                    ? "#7A93AC"
                    : "#C8432B"
                }
                strokeWidth="1"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                fontFamily="var(--serif, Georgia, serif)"
                fontSize="9.3"
                fontStyle="italic"
                fill="#191E21"
              >
                {humanCopy.thoughts[0]}
              </text>
            </g>
            <g transform={`translate(394, ${(206 - floatOffset).toFixed(1)})`}>
              <rect
                x="-70"
                y="-13"
                width="140"
                height="24"
                rx="12"
                fill="rgba(252, 251, 248, 0.92)"
                stroke={
                  mode === "open"
                    ? "#D9A441"
                    : mode === "cold"
                    ? "#7A93AC"
                    : "#C8432B"
                }
                strokeWidth="1"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                fontFamily="var(--serif, Georgia, serif)"
                fontSize="9.3"
                fontStyle="italic"
                fill="#191E21"
              >
                {humanCopy.thoughts[1]}
              </text>
            </g>
          </g>

          {/* Anchored 2.5D Mechanical Callout Pill */}
          <g transform={`translate(${anchorPos.x.toFixed(1)}, ${anchorPos.y.toFixed(1)})`}>
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="14"
              stroke={
                mode === "open"
                  ? "#9B701D"
                  : mode === "cold"
                  ? "#4F6882"
                  : "#C8432B"
              }
              strokeWidth="1.3"
            />
            <circle
              cx="0"
              cy="15"
              r="2.8"
              fill={
                mode === "open"
                  ? "#D9A441"
                  : mode === "cold"
                  ? "#4F6882"
                  : "#C8432B"
              }
            />
            <rect
              x="-90"
              y="-22"
              width="180"
              height="22"
              rx="11"
              fill="rgba(252, 251, 248, 0.95)"
              stroke={
                mode === "open"
                  ? "#D9A441"
                  : mode === "cold"
                  ? "#4F6882"
                  : "#C8432B"
              }
              strokeWidth="1.3"
            />
            <text
              x="0"
              y="-8"
              textAnchor="middle"
              fontFamily="var(--serif, Georgia, serif)"
              fontSize="9.2"
              fontWeight="700"
              letterSpacing="0.06em"
              fill="#191E21"
            >
              {anchorLabel}
            </text>
          </g>
        </svg>

        {breakBanner && (
          <div
            className="psy-ex-break show"
            data-kind={breakBanner.kind}
            role="status"
            aria-live="polite"
          >
            {breakBanner.message}
          </div>
        )}

        <div className="psy-ex-hint">Drag lattice to test · Tap to unlock</div>
      </div>

      {/* Live Human Body & Inner Voice Readout */}
      <div className="psy-ex-human" data-mode={mode} aria-live="polite">
        <div className="psy-ex-human-cell">
          <span className="psy-ex-human-k">In the body</span>
          <p className="psy-ex-human-v">{humanCopy.bodyCue}</p>
        </div>
        <div className="psy-ex-human-cell">
          <span className="psy-ex-human-k">What it sounds like inside</span>
          <p className="psy-ex-human-voice">{humanCopy.innerVoice}</p>
        </div>
        <div className="psy-ex-human-cell psy-ex-human-step">
          <span className="psy-ex-human-k">
            {mode === "open"
              ? "The 2-minute step that unlocked it"
              : "One 2-minute step that breaks the lock"}
          </span>
          <p className="psy-ex-human-v">{humanCopy.microStep}</p>
        </div>
      </div>

      <p className="psy-ex-caption">{layerInfo.caption}</p>

      {/* Tactile Lever + Repeat-Visitor Quick Chips */}
      <div className="psy-ex-controls">
        <div className="psy-ex-lever-head">
          <span className="psy-ex-lever-title">Tension / Agency Lever</span>
          <span className="psy-ex-lever-readout">{leverReadout}</span>
        </div>

        <div className="psy-ex-slider-wrap">
          <div className="psy-ex-detent" aria-hidden="true" />
          <input
            type="range"
            className="psy-ex-slider"
            min={-100}
            max={100}
            value={slider}
            aria-label="Tension and agency lever from Cold Shutdown through Hot Replay to One Micro-Step"
            onChange={(e) => setSlider(Number(e.target.value))}
          />
        </div>

        <div className="psy-ex-scale" aria-hidden="true">
          <span>−100% Shut Down</span>
          <span>0% Fighting / Spiral</span>
          <span>+100% Open Lantern</span>
        </div>

        <div className="psy-ex-chips" role="group" aria-label="Quick state presets">
          <button
            type="button"
            className="psy-ex-chip"
            aria-pressed={slider <= -85}
            onClick={() => setSlider(-95)}
          >
            Cold Shutdown
          </button>
          <button
            type="button"
            className="psy-ex-chip"
            aria-pressed={slider >= -12 && slider <= 14}
            onClick={() => setSlider(0)}
          >
            Hot Replay
          </button>
          <button
            type="button"
            className="psy-ex-chip"
            aria-pressed={slider >= 25 && slider < 75}
            onClick={() => setSlider(36)}
          >
            One 2-Min Step
          </button>
          <button
            type="button"
            className="psy-ex-chip"
            aria-pressed={slider >= 75}
            onClick={() => setSlider(96)}
          >
            Open Lantern
          </button>
        </div>
      </div>

      {/* Historical Buddhist Root Footnote */}
      <div className="psy-ex-root">
        <strong>{layerInfo.rootTitle}:</strong> {layerInfo.rootText}
      </div>

      {/* Always-available Study -> Practice Handoff */}
      <div className="psy-ex-handoff" data-mode={mode}>
        <div className="psy-ex-handoff-copy">
          <span className="psy-ex-handoff-kicker">
            Study → Practice Handoff · {scenarioCfg.label} ·{" "}
            {mode === "open"
              ? "Unlocked"
              : mode === "cold"
              ? "Cold Shutdown"
              : "Hot Replay"}
          </span>
          <p className="psy-ex-handoff-desc">{humanCopy.microStep}</p>
        </div>
        <button
          type="button"
          className="psy-ex-handoff-cta"
          onClick={handleHandoff}
        >
          {mode === "open"
            ? "Lock in this 2-min step · ACT →"
            : mode === "cold"
            ? "Bring this heaviness to Arrive →"
            : "Bring this spiral to Slow Tapping →"}
        </button>
      </div>
    </section>
  );
}
