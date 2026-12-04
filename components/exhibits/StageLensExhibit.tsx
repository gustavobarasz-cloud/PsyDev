"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { handoffToPractice, playDetentClick } from "./bridge";
import { DiplomatScene, STAGE_SCENE_MAP } from "./scenes/StageScenes";
import { clamp, lerp } from "./WorldExhibitShell";
import {
  STAGES_LENS_DATA,
  type StageLensConfig,
  type StageLensMode,
} from "./stagesData";
import type { DualText, TermMode, WorldDepth } from "./types";

interface StageLensExhibitProps {
  stageId: string;
  depth: WorldDepth;
  termMode: TermMode;
}

function pickText(value: DualText, termMode: TermMode): string {
  if (typeof value === "string") return value;
  return value[termMode] || value.b || value.p;
}

export function StageLensExhibit({
  stageId,
  depth,
  termMode,
}: StageLensExhibitProps) {
  const config: StageLensConfig | undefined = STAGES_LENS_DATA[stageId];
  if (!config) return null;

  const [scenarioId, setScenarioId] = useState<string>(config.defaultScenarioId);
  const [slider, setSlider] = useState<number>(config.initialSlider);
  const [frownMember, setFrownMember] = useState<number>(0);
  const [animState, setAnimState] = useState({
    openness: config.initialSlider >= 25 ? (config.initialSlider - 25) / 75 : 0,
    tension: 0.72,
    fusedWeight: config.initialSlider <= -30 ? (-30 - config.initialSlider) / 70 : 0,
    frownPulse: 0,
    yaw: 0.24,
    pitch: 0.2,
    zoom: 1,
    tick: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [breakBanner, setBreakBanner] = useState<{
    kind: StageLensMode;
    message: string;
  } | null>(null);

  const sliderRef = useRef(slider);
  sliderRef.current = slider;
  const depthRef = useRef(depth);
  depthRef.current = depth;

  const physicsRef = useRef({
    openness: config.initialSlider >= 25 ? (config.initialSlider - 25) / 75 : 0,
    openVel: 0,
    tension: 0.72,
    tensionVel: 0,
    fusedWeight: config.initialSlider <= -30 ? (-30 - config.initialSlider) / 70 : 0,
    frownPulse: 0,
    yaw: 0.24,
    targetYaw: 0.24,
    pitch: 0.2,
    targetPitch: 0.2,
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

  const triggerBreak = (kind: StageLensMode, message: string) => {
    setBreakBanner({ kind, message });
    if (breakTimerRef.current !== null) {
      window.clearTimeout(breakTimerRef.current);
    }
    breakTimerRef.current = window.setTimeout(() => {
      setBreakBanner(null);
    }, 3900);
  };

  useEffect(() => {
    const SceneComponent = STAGE_SCENE_MAP[config.id] || DiplomatScene;

  return () => {
      if (breakTimerRef.current !== null) {
        window.clearTimeout(breakTimerRef.current);
      }
    };
  }, []);

  const mode: StageLensMode =
    slider >= 25 ? "object" : slider <= -30 ? "fused" : "edge";

  // Detent click & Nicky Case Break States
  useEffect(() => {
    const ph = physicsRef.current;
    const isNowOpen = slider >= 25;
    if (isNowOpen !== ph.unlocked) {
      ph.unlocked = isNowOpen;
      playDetentClick(isNowOpen);
      if (isNowOpen) {
        triggerBreak("object", config.breakMessages.object);
      }
    }

    if (slider >= -10 && slider <= 14 && ph.breakShown !== "edge") {
      ph.breakShown = "edge";
      triggerBreak("edge", config.breakMessages.edge);
    } else if (slider <= -86 && ph.breakShown !== "fused") {
      ph.breakShown = "fused";
      triggerBreak("fused", config.breakMessages.fused);
    } else if (slider > -76 && slider < 25 && (slider < -12 || slider > 16)) {
      ph.breakShown = "";
    }
  }, [
    slider,
    config.breakMessages.fused,
    config.breakMessages.edge,
    config.breakMessages.object,
  ]);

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
      const targetFused = s <= -30 ? clamp((-30 - s) / 70, 0, 1) : 0;
      const targetZoom =
        curDepth === "deeper" || curDepth === "gold"
          ? 0.84
          : curDepth === "understand"
          ? 1.03
          : 0.98;
      const targetPitch = curDepth === "deeper" || curDepth === "gold" ? 0.32 : 0.2;

      if (reduced) {
        ph.openness = targetOpen;
        ph.tension = targetTension;
        ph.fusedWeight = targetFused;
        ph.zoom = targetZoom;
        ph.pitch = targetPitch;
        ph.frownPulse = Math.max(0, ph.frownPulse - dt * 0.65);
      } else {
        const openForce = (targetOpen - ph.openness) * 34;
        ph.openVel += (openForce - ph.openVel * 7.2) * dt;
        ph.openness = clamp(ph.openness + ph.openVel * dt, 0, 1.04);

        const tenForce = (targetTension - ph.tension) * 40;
        ph.tensionVel += (tenForce - ph.tensionVel * 7.8) * dt;
        ph.tension = clamp(ph.tension + ph.tensionVel * dt, 0, 1.05);

        ph.fusedWeight = lerp(ph.fusedWeight, targetFused, Math.min(1, dt * 6));
        ph.zoom = lerp(ph.zoom, targetZoom, Math.min(1, dt * 4.5));
        ph.pitch = lerp(ph.pitch, targetPitch, Math.min(1, dt * 4.5));
        ph.frownPulse = Math.max(0, ph.frownPulse - dt * 0.52);

        if (!dragRef.current.active) {
          const spinSpeed = s <= -30 ? 0.015 : s >= 25 ? 0.06 : 0.032;
          ph.targetYaw += dt * spinSpeed;
        }
        ph.yaw = lerp(ph.yaw, ph.targetYaw, Math.min(1, dt * 8));
      }

      setAnimState({
        openness: ph.openness,
        tension: ph.tension,
        fusedWeight: ph.fusedWeight,
        frownPulse: ph.frownPulse,
        yaw: ph.yaw,
        pitch: ph.pitch,
        zoom: ph.zoom,
        tick: reduced ? 0 : now * 0.001,
      });

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    const SceneComponent = STAGE_SCENE_MAP[config.id] || DiplomatScene;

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

  const modeCopy = scenarioCfg[mode];
  const layerInfo = config.layers[depth];
  const hudMode = mode === "object" ? "open" : mode === "fused" ? "left" : "mid";
  const modeColor =
    mode === "object"
      ? config.colors.open
      : mode === "fused"
      ? config.colors.left
      : config.colors.mid;

  const hudCoords = useMemo(() => {
    const pullJitter =
      mode === "fused"
        ? animState.frownPulse * 10
        : mode === "edge"
        ? animState.frownPulse * 6
        : 0;
    const x =
      mode === "object"
        ? 78 - animState.openness * 12
        : mode === "fused"
        ? 24 + (1 - animState.fusedWeight) * 24 - pullJitter
        : 92 + (1 - Math.abs(slider) / 30) * 10 + pullJitter;
    const y =
      mode === "object"
        ? 40 - animState.openness * 24
        : 68 + animState.frownPulse * 5;
    return { x: clamp(x, 18, 106), y: clamp(y, 14, 76) };
  }, [mode, slider, animState.openness, animState.fusedWeight, animState.frownPulse]);

  const anchorLabel =
    mode === "object"
      ? layerInfo.anchorObject
      : mode === "fused"
      ? layerInfo.anchorFused
      : layerInfo.anchorEdge;

  const leverReadout =
    mode === "object"
      ? slider >= 78
        ? `${config.readoutLabels.objectFull} (+${slider}%)`
        : `${config.readoutLabels.objectEarly} (+${slider}%)`
      : mode === "fused"
      ? `${config.readoutLabels.fused} (${slider}%)`
      : `${config.readoutLabels.edge} (${slider}%)`;

  const floatOffset = Math.sin(animState.tick * 1.5) * 2.0;

  const handleSelectScenario = (nextId: string) => {
    setScenarioId(nextId);
    const next = config.scenarios.find((s) => s.id === nextId);
    if (next && slider < 25) {
      setSlider(next.defaultSlider);
    }
  };

  const handlePokeMember = (memberIdx: number) => {
    setFrownMember(memberIdx);
    physicsRef.current.frownPulse = 1;
    playDetentClick(mode === "object");
    if (mode === "object") {
      triggerBreak("object", config.breakMessages.pokeObject);
    } else if (mode === "fused") {
      triggerBreak("fused", config.breakMessages.pokeFused);
    } else {
      triggerBreak("edge", config.breakMessages.pokeEdge);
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
      -0.25,
      0.65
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
      setSlider((prev) => (prev < 25 ? 44 : Math.min(100, prev + 26)));
    }
  };

  const handleGrowHandoff = () => {
    handoffToPractice({
      route: "run/grow",
      stageId: config.id,
      scenarioLabel: scenarioCfg.label,
      seedSentence: scenarioCfg.seedSentence,
      fromLabel: `From ${config.stageName} · ${scenarioCfg.label}`,
      note: pickText(modeCopy.microStep, termMode),
      returnTo: `stage/${config.id}/${depth}`,
    });
  };

  const cardStyle = {
    "--ex-left": config.colors.left,
    "--ex-mid": config.colors.mid,
    "--ex-open": config.colors.open,
  } as React.CSSProperties;

  const SceneComponent = STAGE_SCENE_MAP[config.id] || DiplomatScene;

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
        aria-label={`Everyday moments where ${config.stageName} shows up`}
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
        <div className="psy-ex-layer" data-mode={hudMode}>
          <span className="psy-ex-layer-dot" aria-hidden="true" />
          <span>{layerInfo.badge}</span>
        </div>

        {/* Bret Victor 2D Phase-Space Readout */}
        <aside
          className={`psy-ex-hud${mode === "object" ? " is-open" : ""}`}
          data-mode={hudMode}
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
          aria-label={`Interactive 2.5D visual for ${config.stageName} (${scenarioCfg.label})`}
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
                  mode === "object"
                    ? "#FFF2C8"
                    : mode === "fused"
                    ? "#F4E8EA"
                    : "#FBECE6"
                }
                stopOpacity={mode === "object" ? 0.96 : 0.78}
              />
              <stop offset="65%" stopColor="#F3F0E6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#E9ECE8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="stage-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7DA" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#F5D982" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#D9A441" stopOpacity="0" />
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

          <SceneComponent
            depth={depth}
            mode={mode}
            slider={slider}
            openness={animState.openness}
            tension={animState.tension}
            fusedWeight={animState.fusedWeight}
            frownPulse={animState.frownPulse}
            frownMember={frownMember}
            onPokeMember={handlePokeMember}
            yaw={animState.yaw}
            pitch={animState.pitch}
            zoom={animState.zoom}
            tick={animState.tick}
            cutaway={cutaway}
            showField={showField}
            colors={config.colors}
          />

          {/* Floating Human Thought Whispers (clear of top HUDs & bottom controls) */}
          <g pointerEvents="none">
            <g transform={`translate(82, ${(116 + floatOffset).toFixed(1)})`}>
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
                {modeCopy.thoughts[0]}
              </text>
            </g>
            <g transform={`translate(394, ${(204 - floatOffset).toFixed(1)})`}>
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
                {modeCopy.thoughts[1]}
              </text>
            </g>
          </g>

          {/* Anchored 2.5D Mechanical Callout Pill */}
          <g transform="translate(240, 44)" pointerEvents="none">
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
              x="-96"
              y="-22"
              width="192"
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
              fontSize="9"
              fontWeight="700"
              letterSpacing="0.06em"
              fill="#191E21"
            >
              {anchorLabel}
            </text>
          </g>
        </svg>

        {/* Direct Stage Action */}
        <button
          type="button"
          className="psy-st-poke-btn"
          data-mode={hudMode}
          onClick={() => handlePokeMember((frownMember + 1) % 5)}
        >
          {config.pokeLabel}
        </button>

        {breakBanner && (
          <div
            className="psy-ex-break show"
            data-kind={
              breakBanner.kind === "object"
                ? "open"
                : breakBanner.kind === "fused"
                ? "left"
                : "mid"
            }
            role="status"
            aria-live="polite"
          >
            {breakBanner.message}
          </div>
        )}

        <div className="psy-ex-hint">Tap any figure or drag to step back</div>
      </div>

      {/* Live Body, Inner Voice & 1-Inch Micro-Step Strip */}
      <div className="psy-ex-human" data-mode={hudMode} aria-live="polite">
        <div className="psy-ex-human-cell">
          <span className="psy-ex-human-k">In the body</span>
          <p className="psy-ex-human-v">{modeCopy.bodyCue}</p>
        </div>
        <div className="psy-ex-human-cell">
          <span className="psy-ex-human-k">What it sounds like inside</span>
          <p className="psy-ex-human-voice">{modeCopy.innerVoice}</p>
        </div>
        <div className="psy-ex-human-cell psy-ex-human-step">
          <span className="psy-ex-human-k">
            {mode === "object"
              ? "Clean 1-inch move from here"
              : "One gentle step out of the lens"}
          </span>
          <p className="psy-ex-human-v">{pickText(modeCopy.microStep, termMode)}</p>
        </div>
      </div>

      <p className="psy-ex-caption">{layerInfo.caption}</p>

      {/* Tactile Lever + Quick Presets */}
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

        <div className="psy-ex-chips" role="group" aria-label="Lens distance presets">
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

      {/* Direct Stage -> Grow Handoff Bar */}
      <div className="psy-ex-handoff" data-mode={hudMode}>
        <div className="psy-ex-handoff-copy">
          <span className="psy-ex-handoff-kicker">
            Stage → Grow Handoff · {config.stageName} · {scenarioCfg.label}
          </span>
          <p className="psy-ex-handoff-desc">
            Seed sentence: “{scenarioCfg.seedSentence}.”
          </p>
        </div>
        <button
          type="button"
          className="psy-ex-handoff-cta"
          onClick={handleGrowHandoff}
        >
          Work with this in Grow →
        </button>
      </div>
    </section>
  );
}
