"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { handoffToPractice, playDetentClick } from "./bridge";
import { WORLD_PSYCH_META } from "./worldPsychTerms";
import type { PracticeHandoffPayload, TermMode, WorldDepth } from "./types";

export type ExhibitMode = "left" | "mid" | "open";

export interface ScenarioModeCopy {
  thoughts: [string, string];
  bodyCue: string;
  innerVoice: string;
  microStep: string;
}

export interface ScenarioConfig {
  id: string;
  label: string;
  defaultSlider: number;
  left: ScenarioModeCopy;
  mid: ScenarioModeCopy;
  open: ScenarioModeCopy;
}

export interface LayerCopyConfig {
  badge: string;
  caption: string;
  anchorLocked: string;
  anchorLeft?: string;
  anchorOpen: string;
  rootTitle: string;
  rootText: string;
  hudTitle: string;
  hudLeft: string;
  hudRight: string;
  hudTop: string;
  hudCurve: string;
  hudBadges: Record<ExhibitMode, string>;
}

export interface WorldHandoffModeSpec {
  route: PracticeHandoffPayload["route"];
  ctaLabel: string;
  kickerMode: string;
  way?: string;
  pivot?: string;
  cluster?: string;
  stageId?: string;
}

export interface WorldPresetChip {
  label: string;
  value: number;
  isActive: (slider: number) => boolean;
}

export interface WorldExhibitConfig {
  id: string;
  worldName: string;
  ariaLabel: string;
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
    left: string;
    mid: string;
    openEarly: string;
    openFull: string;
  };
  presets: [WorldPresetChip, WorldPresetChip, WorldPresetChip, WorldPresetChip];
  breakMessages: {
    left: string;
    mid: string;
    open: string;
  };
  stepPromptLocked: string;
  stepPromptUnlocked: string;
  hintText: string;
  anchorPos?: {
    locked: [number, number];
    understand?: [number, number];
    open?: [number, number];
  };
  scenarios: ScenarioConfig[];
  layers: Record<WorldDepth, LayerCopyConfig>;
  handoffs: Record<ExhibitMode, WorldHandoffModeSpec>;
}

export interface WorldSceneRenderProps {
  depth: WorldDepth;
  mode: ExhibitMode;
  slider: number;
  openness: number;
  tension: number;
  leftWeight: number;
  yaw: number;
  pitch: number;
  zoom: number;
  tick: number;
  cutaway: boolean;
  showField: boolean;
  colors: {
    left: string;
    mid: string;
    open: string;
  };
}

interface WorldExhibitShellProps {
  config: WorldExhibitConfig;
  depth: WorldDepth;
  termMode?: TermMode;
  renderScene: (props: WorldSceneRenderProps) => React.ReactNode;
}

interface BreakBannerState {
  kind: ExhibitMode;
  message: string;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Projects a 3D point onto the 480x300 2.5D SVG stage with gentle perspective.
 */
export function project3D(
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
 * Shared community ring of human silhouettes holding small paper lanterns
 * used in Go Deeper / mastery views across Worlds.
 */
export function CommunityLanternRing({
  openness,
  yaw,
  pitch,
  zoom,
  alwaysVisible,
  count = 6,
  radius = 2.24,
}: {
  openness: number;
  yaw: number;
  pitch: number;
  zoom: number;
  alwaysVisible: boolean;
  count?: number;
  radius?: number;
}) {
  const isLit = openness > 0.3;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + 0.32;
        const p = project3D(
          Math.cos(a) * radius,
          Math.sin(a * 2) * 0.14 - 0.14,
          Math.sin(a) * radius,
          yaw * 0.42,
          pitch,
          zoom
        );
        return (
          <g key={`comm-${i}`} opacity={alwaysVisible ? 0.95 : openness}>
            {openness > 0.25 && (
              <line
                x1="240"
                y1="154"
                x2={p.sx}
                y2={p.sy - 4}
                stroke="#D9A441"
                strokeWidth={1 + openness * 1.3}
                strokeOpacity={0.22 + openness * 0.45}
                strokeDasharray="4 4"
              />
            )}
            <circle
              cx={p.sx + 7}
              cy={p.sy - 7}
              r={8 + openness * 5}
              fill={isLit ? "#F8E3A0" : "#D7DDD9"}
              fillOpacity={0.32 + openness * 0.5}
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
                r="3"
                fill={isLit ? "#D9A441" : "#9BA4A8"}
                stroke="#2B2621"
                strokeWidth="0.6"
              />
            </g>
          </g>
        );
      })}
    </g>
  );
}

export function WorldExhibitShell({
  config,
  depth,
  termMode = "b",
  renderScene,
}: WorldExhibitShellProps) {
  const [scenarioId, setScenarioId] = useState<string>(config.defaultScenarioId);
  const [slider, setSlider] = useState<number>(config.initialSlider);
  const [animState, setAnimState] = useState({
    openness: config.initialSlider >= 25 ? (config.initialSlider - 25) / 75 : 0,
    tension: 0.72,
    leftWeight: config.initialSlider <= -30 ? (-30 - config.initialSlider) / 70 : 0,
    yaw: 0.28,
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
    openness: config.initialSlider >= 25 ? (config.initialSlider - 25) / 75 : 0,
    openVel: 0,
    tension: 0.72,
    tensionVel: 0,
    leftWeight: config.initialSlider <= -30 ? (-30 - config.initialSlider) / 70 : 0,
    yaw: 0.28,
    targetYaw: 0.28,
    pitch: 0.16,
    targetPitch: 0.16,
    zoom: 1,
    unlocked: config.initialSlider >= 25,
    breakShown: "",
  });

  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });

  const breakTimerRef = useRef<number | null>(null);

  const triggerBreak = (kind: ExhibitMode, message: string) => {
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

  const mode: ExhibitMode =
    slider >= 25 ? "open" : slider <= -30 ? "left" : "mid";

  // Detent click & Nicky Case Break States
  useEffect(() => {
    const ph = physicsRef.current;
    const isNowOpen = slider >= 25;
    if (isNowOpen !== ph.unlocked) {
      ph.unlocked = isNowOpen;
      playDetentClick(isNowOpen);
      if (isNowOpen) {
        triggerBreak("open", config.breakMessages.open);
      }
    }

    if (slider >= -10 && slider <= 14 && ph.breakShown !== "midmax") {
      ph.breakShown = "midmax";
      triggerBreak("mid", config.breakMessages.mid);
    } else if (slider <= -90 && ph.breakShown !== "leftmax") {
      ph.breakShown = "leftmax";
      triggerBreak("left", config.breakMessages.left);
    } else if (slider > -80 && slider < 25 && (slider < -12 || slider > 16)) {
      ph.breakShown = "";
    }
  }, [slider, config.breakMessages.left, config.breakMessages.mid, config.breakMessages.open]);

  // Spring physics & depth camera interpolation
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
      const targetTension =
        s >= 25 ? 0 : s <= -30 ? 0.45 : 0.65 + (1 - Math.abs(s) / 30) * 0.35;
      const targetLeft = s <= -30 ? clamp((-30 - s) / 70, 0, 1) : 0;
      const targetZoom =
        curDepth === "deeper" || curDepth === "gold"
          ? 0.78
          : curDepth === "understand"
          ? 1.04
          : 1.0;
      const targetPitch = curDepth === "deeper" || curDepth === "gold" ? 0.34 : 0.16;

      if (reduced) {
        ph.openness = targetOpen;
        ph.tension = targetTension;
        ph.leftWeight = targetLeft;
        ph.zoom = targetZoom;
        ph.pitch = targetPitch;
      } else {
        const openForce = (targetOpen - ph.openness) * 34;
        ph.openVel += (openForce - ph.openVel * 7.2) * dt;
        ph.openness = clamp(ph.openness + ph.openVel * dt, 0, 1.04);

        const tenForce = (targetTension - ph.tension) * 40;
        ph.tensionVel += (tenForce - ph.tensionVel * 7.8) * dt;
        ph.tension = clamp(ph.tension + ph.tensionVel * dt, 0, 1.05);

        ph.leftWeight = lerp(ph.leftWeight, targetLeft, Math.min(1, dt * 6));
        ph.zoom = lerp(ph.zoom, targetZoom, Math.min(1, dt * 4.5));
        ph.pitch = lerp(ph.pitch, targetPitch, Math.min(1, dt * 4.5));

        if (!dragRef.current.active) {
          const spinSpeed = s <= -30 ? 0.015 : s >= 25 ? 0.085 : 0.04;
          ph.targetYaw += dt * spinSpeed;
        }
        ph.yaw = lerp(ph.yaw, ph.targetYaw, Math.min(1, dt * 8));
      }

      setAnimState({
        openness: ph.openness,
        tension: ph.tension,
        leftWeight: ph.leftWeight,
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

  const cutaway = depth === "understand";
  const showField = depth === "deeper" || depth === "gold" || animState.openness > 0.55;

  const scenarioCfg = useMemo(
    () =>
      config.scenarios.find((sc) => sc.id === scenarioId) ||
      config.scenarios[0],
    [config.scenarios, scenarioId]
  );

  const humanCopy = scenarioCfg[mode];
  const baseLayerInfo = config.layers[depth];
  const psychMeta = termMode === "p" ? WORLD_PSYCH_META[config.id] : undefined;
  const displayWorldName = psychMeta?.name || config.worldName;
  const psychRoot = psychMeta?.rootByDepth?.[depth];
  const layerInfo = psychRoot
    ? { ...baseLayerInfo, rootTitle: psychRoot.rootTitle, rootText: psychRoot.rootText }
    : baseLayerInfo;

  const modeColor =
    mode === "open"
      ? config.colors.open
      : mode === "left"
      ? config.colors.left
      : config.colors.mid;

  const hudCoords = useMemo(() => {
    const x =
      mode === "open"
        ? 76 - animState.openness * 12
        : mode === "left"
        ? 24 + (1 - animState.leftWeight) * 24
        : 92 + (1 - Math.abs(slider) / 30) * 12;
    const y = mode === "open" ? 42 - animState.openness * 25 : 70;
    return { x: clamp(x, 18, 106), y: clamp(y, 14, 76) };
  }, [mode, slider, animState.openness, animState.leftWeight]);

  const anchorLabel =
    mode === "open"
      ? layerInfo.anchorOpen
      : mode === "left" && layerInfo.anchorLeft
      ? layerInfo.anchorLeft
      : layerInfo.anchorLocked;

  const leverReadout =
    mode === "open"
      ? slider >= 80
        ? `${config.readoutLabels.openFull} (+${slider}%)`
        : `${config.readoutLabels.openEarly} (+${slider}%)`
      : mode === "left"
      ? `${config.readoutLabels.left} (${slider}%)`
      : `${config.readoutLabels.mid} (${slider}%)`;

  const anchorCoords = useMemo(() => {
    const ap = config.anchorPos;
    if (mode === "open" && ap?.open) return ap.open;
    if (cutaway && ap?.understand) return ap.understand;
    if (ap?.locked) return ap.locked;
    return [240, 44] as [number, number];
  }, [config.anchorPos, mode, cutaway]);

  const floatOffset = Math.sin(animState.tick * 1.5) * 2.1;

  const handleSelectScenario = (nextId: string) => {
    setScenarioId(nextId);
    const next = config.scenarios.find((s) => s.id === nextId);
    if (next && slider < 25) {
      setSlider(next.defaultSlider);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = {
      active: true,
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

    physicsRef.current.targetYaw += dx * 0.01;
    physicsRef.current.targetPitch = clamp(
      physicsRef.current.targetPitch + dy * 0.005,
      -0.32,
      0.68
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
    const spec = config.handoffs[mode];
    handoffToPractice({
      route: spec.route,
      fromLabel: `From ${displayWorldName} · ${scenarioCfg.label} (${spec.kickerMode})`,
      note: humanCopy.microStep,
      way: spec.way,
      pivot: spec.pivot,
      cluster: spec.cluster,
      stageId: spec.stageId,
      world: displayWorldName,
      worldId: config.id,
      scenarioLabel: scenarioCfg.label,
      returnTo: `world/${config.id}/${depth}`,
    });
  };

  const cardStyle = {
    "--ex-left": config.colors.left,
    "--ex-mid": config.colors.mid,
    "--ex-open": config.colors.open,
  } as React.CSSProperties;

  const handoffSpec = config.handoffs[mode];

  return (
    <section
      className="psy-exhibit-card"
      style={cardStyle}
      aria-label={config.ariaLabel}
    >
      {/* Relatable Everyday Scenario Selector */}
      <div
        className="psy-ex-scenarios"
        role="group"
        aria-label={`Everyday situations where ${displayWorldName} shows up`}
      >
        <span className="psy-ex-sc-label">Picture this moment:</span>
        {config.scenarios.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className="psy-ex-sc-btn"
            aria-pressed={scenarioId === sc.id}
            onClick={() => handleSelectScenario(sc.id)}
          >
            {sc.label}
          </button>
        ))}
      </div>

      {/* 2.5D Interactive SVG Stage */}
      <div className={`psy-ex-stage${isDragging ? " is-dragging" : ""}`}>
        <div className="psy-ex-layer" data-mode={mode}>
          <span className="psy-ex-layer-dot" aria-hidden="true" />
          <span>{layerInfo.badge}</span>
        </div>

        {/* Bret Victor 2D Phase-Space Readout */}
        <aside
          className={`psy-ex-hud${mode === "open" ? " is-open" : ""}`}
          data-mode={mode}
          aria-label={`${layerInfo.hudTitle} live readout`}
        >
          <div className="psy-ex-hud-head">
            <span>{layerInfo.hudTitle}</span>
            <span className="psy-ex-hud-badge">{layerInfo.hudBadges[mode]}</span>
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
              fill="rgba(255,255,255,0.58)"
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
              stroke={config.colors.open}
              strokeWidth="1.7"
              strokeDasharray="3 2"
            />
            <text
              x="107"
              y="16"
              textAnchor="end"
              fontSize="6.2"
              fontWeight="700"
              fill="#9B701D"
            >
              {layerInfo.hudCurve}
            </text>
            <text
              x="16"
              y="86"
              fontSize="6.4"
              fontWeight="600"
              fill={config.colors.left}
            >
              {layerInfo.hudLeft}
            </text>
            <text
              x="108"
              y="86"
              textAnchor="end"
              fontSize="6.4"
              fontWeight="600"
              fill={config.colors.mid}
            >
              {layerInfo.hudRight}
            </text>
            <text
              x="8"
              y="14"
              fontSize="6.2"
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
              fill={modeColor}
              opacity="0.24"
            />
            <circle
              cx={hudCoords.x}
              cy={hudCoords.y}
              r="3.6"
              fill={modeColor}
              stroke="#FAF9F4"
              strokeWidth="1.2"
            />
          </svg>
        </aside>

        <svg
          className="psy-ex-svg"
          viewBox="0 0 480 300"
          role="img"
          aria-label={`Interactive 2.5D visual for ${displayWorldName} (${scenarioCfg.label})`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <radialGradient id={`washi-${config.id}`} cx="50%" cy="50%" r="55%">
              <stop
                offset="0%"
                stopColor={
                  mode === "open"
                    ? "#FFF2C8"
                    : mode === "left"
                    ? "#E8EDF3"
                    : "#FBECE6"
                }
                stopOpacity={mode === "open" ? 0.96 : 0.78}
              />
              <stop offset="65%" stopColor="#F3F0E6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#E9ECE8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`halo-${config.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7DA" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#F5D982" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#D9A441" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="240" cy="154" r="144" fill={`url(#washi-${config.id})`} />
          <circle
            cx="240"
            cy="154"
            r="122"
            fill="none"
            stroke="#C9D0CB"
            strokeWidth="0.9"
            strokeDasharray="3 5"
          />

          {renderScene({
            depth,
            mode,
            slider,
            openness: animState.openness,
            tension: animState.tension,
            leftWeight: animState.leftWeight,
            yaw: animState.yaw,
            pitch: animState.pitch,
            zoom: animState.zoom,
            tick: animState.tick,
            cutaway,
            showField,
            colors: config.colors,
          })}

          {/* Floating Human Thought Whispers (clear of top HUDs) */}
          <g pointerEvents="none">
            <g transform={`translate(82, ${(120 + floatOffset).toFixed(1)})`}>
              <rect
                x="-68"
                y="-13"
                width="136"
                height="24"
                rx="12"
                fill="rgba(252, 251, 248, 0.92)"
                stroke={modeColor}
                strokeWidth="1"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                fontFamily="var(--serif, Georgia, serif)"
                fontSize="9.2"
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
                stroke={modeColor}
                strokeWidth="1"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                fontFamily="var(--serif, Georgia, serif)"
                fontSize="9.2"
                fontStyle="italic"
                fill="#191E21"
              >
                {humanCopy.thoughts[1]}
              </text>
            </g>
          </g>

          {/* Anchored 2.5D Mechanical Callout Pill */}
          <g
            transform={`translate(${clamp(anchorCoords[0], 112, 368).toFixed(1)}, ${clamp(
              anchorCoords[1],
              34,
              240
            ).toFixed(1)})`}
            pointerEvents="none"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="14"
              stroke={modeColor}
              strokeWidth="1.3"
            />
            <circle cx="0" cy="15" r="2.8" fill={modeColor} />
            <rect
              x="-92"
              y="-22"
              width="184"
              height="22"
              rx="11"
              fill="rgba(252, 251, 248, 0.95)"
              stroke={modeColor}
              strokeWidth="1.3"
            />
            <text
              x="0"
              y="-8"
              textAnchor="middle"
              fontFamily="var(--serif, Georgia, serif)"
              fontSize="9.1"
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

        <div className="psy-ex-hint">{config.hintText}</div>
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
              ? config.stepPromptUnlocked
              : config.stepPromptLocked}
          </span>
          <p className="psy-ex-human-v">{humanCopy.microStep}</p>
        </div>
      </div>

      <p className="psy-ex-caption">{layerInfo.caption}</p>

      {/* Tactile Lever + Repeat-Visitor Quick Chips */}
      <div className="psy-ex-controls">
        <div className="psy-ex-lever-head">
          <span className="psy-ex-lever-title">{config.leverTitle}</span>
          <span className="psy-ex-lever-readout">{leverReadout}</span>
        </div>

        <div className="psy-ex-slider-wrap">
          <div
            className="psy-ex-detent"
            data-label={config.detentLabel}
            aria-hidden="true"
          />
          <input
            type="range"
            className="psy-ex-slider"
            min={-100}
            max={100}
            value={slider}
            aria-label={config.leverTitle}
            onChange={(e) => setSlider(Number(e.target.value))}
          />
        </div>

        <div className="psy-ex-scale" aria-hidden="true">
          <span>{config.scaleLabels[0]}</span>
          <span>{config.scaleLabels[1]}</span>
          <span>{config.scaleLabels[2]}</span>
        </div>

        <div className="psy-ex-chips" role="group" aria-label="Quick state presets">
          {config.presets.map((p) => (
            <button
              key={p.label}
              type="button"
              className="psy-ex-chip"
              aria-pressed={p.isActive(slider)}
              onClick={() => setSlider(p.value)}
            >
              {p.label}
            </button>
          ))}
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
            {handoffSpec.kickerMode}
          </span>
          <p className="psy-ex-handoff-desc">{humanCopy.microStep}</p>
        </div>
        <button
          type="button"
          className="psy-ex-handoff-cta"
          onClick={handleHandoff}
        >
          {handoffSpec.ctaLabel}
        </button>
      </div>
    </section>
  );
}
