"use client";

import React from "react";
import { clamp, lerp, project3D } from "../WorldExhibitShell";
import type { StageLensMode } from "../stagesData";
import type { WorldDepth } from "../types";
import {
  ConstructAwareScene,
  PluralistScene,
  StrategistScene,
  UnitiveScene,
} from "./PostStageScenes";

export interface StageSceneRenderProps {
  depth: WorldDepth;
  mode: StageLensMode;
  slider: number;
  openness: number;
  tension: number;
  fusedWeight: number;
  frownPulse: number;
  frownMember: number;
  onPokeMember: (index: number) => void;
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

const LANTERN_COLORS = ["#D97B8A", "#9B6FA8", "#E5985A", "#6A82B5", "#6A9477"];

/**
 * #1 Early Self (Order 2): Zero-Sum Seesaw & Level Shared Table
 */
export function EarlyScene({
  mode,
  openness,
  tension,
  fusedWeight,
  frownPulse,
  onPokeMember,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: StageSceneRenderProps) {
  // Seesaw tilts sharply down on My Want when fused; hearing 'no' slams it hard; levels to 0deg on Object
  const baseTilt =
    mode === "object"
      ? lerp(-18, 0, openness)
      : mode === "fused"
      ? -18 - fusedWeight * 10 - frownPulse * 14
      : -10 + Math.sin(tick * 12) * tension * 3 - frownPulse * 10;

  return (
    <g>
      {showField && (
        <ellipse
          cx="240"
          cy="176"
          rx={136 * zoom}
          ry={44 * zoom}
          fill="none"
          stroke="#D9A441"
          strokeWidth="1.2"
          strokeOpacity="0.38"
          strokeDasharray="4 4"
        />
      )}

      <g transform={`translate(240, 174) scale(${zoom.toFixed(3)})`}>
        {/* Fulcrum Triangle / Table Base */}
        <polygon
          points="0,0 -22,34 22,34"
          fill={mode === "object" ? "#D9A441" : "#5A4D43"}
          stroke="#2B2621"
          strokeWidth="1.4"
        />

        {/* Tilting Plank -> Level Table */}
        <g transform={`rotate(${baseTilt.toFixed(1)})`}>
          <rect
            x="-106"
            y="-6"
            width="212"
            height="11"
            rx="5"
            fill={mode === "object" ? "#E8D5A3" : "#443A32"}
            stroke="#2B2621"
            strokeWidth="1.3"
          />

          {/* Left: My Want / Self-Advocacy */}
          <g transform="translate(-76, -8)">
            <circle
              cx="0"
              cy="-14"
              r={mode === "object" ? 18 : 11}
              fill="url(#stage-halo)"
              opacity={mode === "object" ? 0.85 : 0.35}
            />
            <path d="M -9,2 L -6,-18 Q 0,-21 6,-18 L 9,2 Z" fill="#2B2621" />
            <circle cx="0" cy="-24" r="4.8" fill="#2B2621" />
            <circle
              cx="-13"
              cy="-12"
              r="4.5"
              fill={mode === "object" ? "#D9A441" : colors.left}
              stroke="#2B2621"
              strokeWidth="0.9"
            />
            {cutaway && (
              <text x="0" y="22" textAnchor="middle" fontSize="6.5" fontWeight="700" fill={colors.left}>
                MY WANT
              </text>
            )}
          </g>

          {/* Right: Their 'No' (clickable!) */}
          <g
            transform="translate(76, -8)"
            style={{ cursor: "pointer" }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onPokeMember(0);
            }}
            role="button"
            tabIndex={0}
            aria-label="Test hearing no from the other person"
          >
            <circle cx="0" cy="-12" r="22" fill="transparent" />
            {frownPulse > 0.04 && (
              <circle
                cx="0"
                cy="-12"
                r={14 + (1 - frownPulse) * 16}
                fill="none"
                stroke={mode === "object" ? "#D9A441" : colors.mid}
                strokeWidth="1.6"
                strokeOpacity={frownPulse}
              />
            )}
            <path
              d="M -9,2 L -6,-18 Q 0,-21 6,-18 L 9,2 Z"
              fill={frownPulse > 0.2 && mode !== "object" ? "#6C4448" : "#2B2621"}
            />
            <circle cx="0" cy="-24" r="4.8" fill="#2B2621" />
            <circle
              cx="13"
              cy="-12"
              r="4.5"
              fill={mode === "object" ? "#D9A441" : "#6C7F94"}
              stroke="#2B2621"
              strokeWidth="0.9"
            />
            {cutaway && (
              <text x="0" y="22" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#4F6882">
                {mode === "object" ? "THEIR WORLD" : "BLOCK / RIVAL"}
              </text>
            )}
          </g>
        </g>

        {cutaway && (
          <text
            x="0"
            y="50"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="700"
            fill={mode === "object" ? "#9B701D" : colors.mid}
          >
            {mode === "object" ? "TWO REAL INNER WORLDS" : "ZERO-SUM LEVERAGE"}
          </text>
        )}
      </g>
    </g>
  );
}

/**
 * #2 Diplomat (Order 3): Tethered Circle & Own Footing 2.5D Kinetic Scene
 */
export function DiplomatScene({
  mode,
  openness,
  tension,
  fusedWeight,
  frownPulse,
  frownMember,
  onPokeMember,
  yaw,
  pitch,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: StageSceneRenderProps) {
  const memberCount = 5;
  const ringRadius = lerp(1.52, 1.88, openness) + (showField ? 0.14 : 0);

  const members = Array.from({ length: memberCount }).map((_, i) => {
    const angle = (i / memberCount) * Math.PI * 2 - Math.PI / 2 + 0.28;
    const wx = Math.cos(angle) * ringRadius;
    const wz = Math.sin(angle) * ringRadius;
    const wy = 0.08 + Math.sin(angle * 2 + tick * 0.7) * 0.03;
    const p = project3D(wx, wy, wz, yaw * 0.48, pitch, zoom);
    return { index: i, sx: p.sx, sy: p.sy, pz: p.pz };
  });

  const activeTarget = members[frownMember] || members[0];
  const dxToTarget = activeTarget.sx - 240;
  const dyToTarget = activeTarget.sy - 166;

  const pullStrength =
    mode === "object"
      ? (1 - openness) * 0.1
      : mode === "fused"
      ? 0.24 + fusedWeight * 0.22
      : 0.15 + tension * 0.1;

  const idleLean =
    mode === "fused" ? Math.sin(tick * 1.4) * (2.5 + fusedWeight * 3) : 0;
  const pullX = dxToTarget * pullStrength * frownPulse + idleLean;
  const pullY = dyToTarget * pullStrength * frownPulse * 0.55;

  const selfX = 240 + pullX;
  const selfY = 166 + pullY;
  const selfLeanDeg = clamp(pullX * 0.36, -18, 18);

  const shudder =
    mode !== "object" && (tension > 0.45 || frownPulse > 0.15)
      ? Math.sin(tick * 34) * (tension * 1.8 + frownPulse * 2.2)
      : 0;

  const sortedMembers = [...members].sort((a, b) => a.pz - b.pz);

  const renderMember = (m: (typeof members)[number]) => {
    const isFrowning = m.index === frownMember && frownPulse > 0.03;
    const depthScale = clamp(0.86 + (m.pz + 1.8) * 0.08, 0.78, 1.08) * zoom;
    const lanternBase = showField || openness > 0.45 ? LANTERN_COLORS[m.index] : "#D9A441";
    const lanternCol = isFrowning ? "#6C7F94" : lanternBase;
    const memberTilt = isFrowning ? -9 * frownPulse : 0;

    return (
      <g
        key={`mem-${m.index}`}
        transform={`translate(${m.sx.toFixed(1)}, ${m.sy.toFixed(1)}) scale(${depthScale.toFixed(3)}) rotate(${memberTilt.toFixed(1)})`}
        style={{ cursor: "pointer" }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onPokeMember(m.index);
        }}
        role="button"
        tabIndex={0}
        aria-label={`Test flicker of disapproval from circle member ${m.index + 1}`}
      >
        <circle cx="0" cy="-6" r="21" fill="transparent" />

        {(cutaway || (mode === "object" && isFrowning)) && (
          <g opacity={isFrowning ? 0.92 : 0.42}>
            <circle
              cx="0"
              cy="-6"
              r={18 + (isFrowning ? frownPulse * 5 : 0)}
              fill="none"
              stroke={isFrowning ? "#6C7F94" : colors.left}
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            {cutaway && isFrowning && (
              <text x="0" y="-28" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#4F6882">
                THEIR MOOD
              </text>
            )}
          </g>
        )}

        {isFrowning && (
          <circle
            cx="0"
            cy="-6"
            r={12 + (1 - frownPulse) * 18}
            fill="none"
            stroke="#5D738A"
            strokeWidth="1.5"
            strokeOpacity={frownPulse * 0.8}
          />
        )}

        <ellipse cx="0" cy="10" rx="11" ry="3.4" fill="#9AA4A0" fillOpacity="0.4" />
        <path
          d="M -7.5,9 L -5,-7 Q 0,-10 5,-7 L 7.5,9 Z"
          fill={isFrowning ? "#485461" : "#2B2621"}
        />
        <circle cx="0" cy="-13" r="4.3" fill={isFrowning ? "#485461" : "#2B2621"} />
        <line x1="4" y1="-4" x2="10" y2="-9" stroke="#6E5835" strokeWidth="1.1" />
        <circle
          cx="11"
          cy="-9"
          r={isFrowning ? 4.5 : 7.5}
          fill={lanternCol}
          fillOpacity={isFrowning ? 0.18 : 0.24 + openness * 0.24}
        />
        <circle cx="11" cy="-9" r="3.4" fill={lanternCol} stroke="#2B2621" strokeWidth="0.7" />
      </g>
    );
  };

  return (
    <g>
      {(showField || openness > 0.35) && (
        <ellipse
          cx="240"
          cy="160"
          rx={lerp(136, 178, openness) * zoom}
          ry={lerp(56, 76, openness) * zoom}
          fill="none"
          stroke="#D9A441"
          strokeWidth={1.1 + openness * 0.9}
          strokeOpacity={0.2 + openness * 0.45}
          strokeDasharray="5 4"
        />
      )}

      {sortedMembers.filter((m) => m.pz < 0).map(renderMember)}

      {members.map((m) => {
        const isTarget = m.index === frownMember && frownPulse > 0.03;
        const anchorStartX = selfX + (m.sx - selfX) * (mode === "object" ? 0.16 : 0.04);
        const anchorStartY = selfY - 8 + (m.sy - selfY) * (mode === "object" ? 0.16 : 0.04);
        const endX = m.sx;
        const endY = m.sy - 6;
        const midX = (anchorStartX + endX) / 2;
        const midY = (anchorStartY + endY) / 2 + lerp(shudder, 14, openness);

        const cordColor =
          mode === "object"
            ? "#D9A441"
            : isTarget
            ? "#C8432B"
            : mode === "fused"
            ? colors.left
            : colors.mid;

        const cordWidth =
          mode === "object"
            ? 1.5
            : isTarget
            ? 2.2 + frownPulse * 1.4
            : 1.4 + fusedWeight * 0.8;

        return (
          <g key={`cord-${m.index}`}>
            <path
              d={`M ${anchorStartX.toFixed(1)},${anchorStartY.toFixed(1)} Q ${midX.toFixed(
                1
              )},${midY.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`}
              fill="none"
              stroke={cordColor}
              strokeWidth={cordWidth}
              strokeOpacity={
                mode === "object" ? 0.42 + openness * 0.45 : isTarget ? 0.95 : 0.65
              }
              strokeDasharray={mode === "object" ? "4 3" : undefined}
            />
            {mode !== "object" && (
              <circle
                cx={midX}
                cy={midY}
                r={isTarget ? 3.8 : 2.3}
                fill={cordColor}
                stroke="#FAF9F4"
                strokeWidth="0.7"
              />
            )}
            {mode === "object" && isTarget && (
              <circle
                cx={lerp(anchorStartX, endX, 1 - frownPulse)}
                cy={lerp(anchorStartY, endY, 1 - frownPulse)}
                r="4"
                fill="#F8E3A0"
                stroke="#D9A441"
                strokeWidth="1.1"
              />
            )}
          </g>
        );
      })}

      <g transform={`translate(240, 178) scale(${zoom.toFixed(3)})`}>
        <ellipse
          cx="0"
          cy="0"
          rx={lerp(18, 38, openness)}
          ry={lerp(6, 13, openness)}
          fill={mode === "object" ? "#F8E3A0" : "#DCE2DD"}
          fillOpacity={mode === "object" ? 0.55 + openness * 0.35 : 0.42}
          stroke={mode === "object" ? "#D9A441" : "#9BA4A8"}
          strokeWidth={mode === "object" ? 2 : 1}
        />
        {cutaway && (
          <g>
            <ellipse
              cx="0"
              cy="-14"
              rx="32"
              ry="34"
              fill="none"
              stroke={mode === "object" ? "#D9A441" : colors.mid}
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x="0"
              y="22"
              textAnchor="middle"
              fontSize="6.8"
              fontWeight="700"
              letterSpacing="0.06em"
              fill={mode === "object" ? "#9B701D" : "#525B5E"}
            >
              {mode === "object" ? "YOUR HONESTY" : "PULLED BY ROOM"}
            </text>
          </g>
        )}
      </g>

      <g
        transform={`translate(${selfX.toFixed(1)}, ${selfY.toFixed(1)}) scale(${zoom.toFixed(
          3
        )}) rotate(${selfLeanDeg.toFixed(1)})`}
      >
        <circle
          cx="0"
          cy="-16"
          r={lerp(9, 24, openness) * (1 - frownPulse * (mode === "fused" ? 0.45 : 0))}
          fill="url(#stage-halo)"
          opacity={mode === "object" ? 0.95 : 0.45}
        />
        <path
          d="M -11,11 L -7,-12 Q 0,-16 7,-12 L 11,11 Z"
          fill="#2B2621"
          stroke={mode === "object" ? "#D9A441" : colors.left}
          strokeWidth={mode === "object" ? 1.5 : 1}
        />
        <circle
          cx="0"
          cy="-20"
          r="5.6"
          fill="#2B2621"
          stroke={mode === "object" ? "#D9A441" : undefined}
          strokeWidth="1.1"
        />
        <circle
          cx="0"
          cy="-7"
          r={lerp(2.4, 5.2, openness)}
          fill={mode === "object" ? "#F8E3A0" : "#E8B7A8"}
          stroke={mode === "object" ? "#9B701D" : colors.left}
          strokeWidth="0.9"
        />
      </g>

      {sortedMembers.filter((m) => m.pz >= 0).map(renderMember)}
    </g>
  );
}

/**
 * #3 Expert (Order 3/4): Precision Caliper & Shared Blueprint
 */
export function ExpertScene({
  mode,
  openness,
  tension,
  fusedWeight,
  frownPulse,
  onPokeMember,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: StageSceneRenderProps) {
  const jawGap = lerp(12, 74, openness);
  const shudder =
    mode !== "object" && (tension > 0.4 || frownPulse > 0.1)
      ? Math.sin(tick * 34) * (1.2 + frownPulse * 2.5)
      : 0;

  return (
    <g>
      <g transform={`translate(240, 162) scale(${zoom.toFixed(3)})`}>
        {/* Wide Golden Blueprint Paper unfolds behind as jaws open */}
        <rect
          x={lerp(-24, -108, openness)}
          y={lerp(-18, -52, openness)}
          width={lerp(48, 216, openness)}
          height={lerp(36, 104, openness)}
          rx="6"
          fill="#FFF8E3"
          fillOpacity={0.25 + openness * 0.7}
          stroke="#D9A441"
          strokeWidth={mode === "object" ? 1.8 : 0.9}
          strokeDasharray={mode === "object" ? undefined : "4 3"}
        />

        {/* Blueprint grid lines visible on Object / Understand */}
        {(mode === "object" || cutaway) && (
          <g opacity={0.25 + openness * 0.55} stroke="#B88A33" strokeWidth="0.8">
            <line x1="-88" y1="-20" x2="88" y2="-20" />
            <line x1="-88" y1="20" x2="88" y2="20" />
            <line x1="-44" y1="-44" x2="-44" y2="44" />
            <line x1="44" y1="-44" x2="44" y2="44" />
          </g>
        )}

        {/* Tiny gear in center being pinched or freed (clickable!) */}
        <g
          transform={`rotate(${(tick * (mode === "object" ? 28 : 4)).toFixed(1)})`}
          style={{ cursor: "pointer" }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onPokeMember(0);
          }}
          role="button"
          tabIndex={0}
          aria-label="Test a critique or alternate draft"
        >
          <circle cx="0" cy="0" r="24" fill="transparent" />
          <circle
            cx="0"
            cy="0"
            r="14"
            fill={mode === "object" ? "#D9A441" : "#6E5D4E"}
            stroke="#2B2621"
            strokeWidth="1.2"
          />
          <circle cx="0" cy="0" r="5" fill="#FAF9F4" />
        </g>

        {/* Left & Right Caliper Jaws */}
        <g transform={`translate(${(-jawGap - 8 + shudder).toFixed(1)}, 0)`}>
          <path
            d="M 0,-42 L 10,-42 L 10,38 L 0,24 Z"
            fill={mode === "object" ? "#B88A33" : colors.left}
            stroke="#2B2621"
            strokeWidth="1.2"
          />
        </g>
        <g transform={`translate(${(jawGap + 8 - shudder).toFixed(1)}, 0)`}>
          <path
            d="M 0,-42 L -10,-42 L -10,38 L 0,24 Z"
            fill={mode === "object" ? "#B88A33" : colors.left}
            stroke="#2B2621"
            strokeWidth="1.2"
          />
        </g>

        {/* Critique sparks when clamped + poked */}
        {frownPulse > 0.05 && mode !== "object" && (
          <g stroke={colors.mid} strokeWidth="1.8" opacity={frownPulse}>
            <line x1="-18" y1="-16" x2="-30" y2="-28" />
            <line x1="18" y1="-16" x2="30" y2="-28" />
            <line x1="-22" y1="8" x2="-34" y2="14" />
            <line x1="22" y1="8" x2="34" y2="14" />
          </g>
        )}

        {/* Secondary Blueprint nodes in Go Deeper */}
        {(showField || openness > 0.5) && (
          <g opacity={0.35 + openness * 0.65}>
            <circle cx="-68" cy="0" r="9" fill="#5A9367" stroke="#2B2621" strokeWidth="1" />
            <circle cx="68" cy="0" r="9" fill="#4F7FA3" stroke="#2B2621" strokeWidth="1" />
          </g>
        )}

        {cutaway && (
          <text
            x="0"
            y="64"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="700"
            fill={mode === "object" ? "#9B701D" : colors.left}
          >
            {mode === "object"
              ? "STANDARDS SERVE SHARED GOAL"
              : `METHOD CLAMPED (${Math.round((1 - openness) * 100)}%)`}
          </text>
        )}
        {mode === "fused" && fusedWeight > 0.3 && frownPulse > 0.1 && (
          <text x="0" y="-54" textAnchor="middle" fontSize="7" fontWeight="700" fill={colors.mid}>
            “YES, BUT…”
          </text>
        )}
      </g>
    </g>
  );
}

/**
 * #4 Achiever (Order 4): Linear Speed Tunnel & Open Horizon
 */
export function AchieverScene({
  mode,
  openness,
  tension,
  frownPulse,
  onPokeMember,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: StageSceneRenderProps) {
  const blinderGap = lerp(24, 138, openness);
  const pulseSpeed = mode === "object" ? 1 : 3.2 + tension * 2;
  const dashOffset = -(tick * 28 * pulseSpeed) % 24;

  return (
    <g>
      {/* Wide panoramic horizon sun/halo emerging behind blinders */}
      <circle
        cx="240"
        cy="132"
        r={lerp(22, 86, openness) * zoom}
        fill="url(#stage-halo)"
        opacity={0.25 + openness * 0.72}
      />

      <g transform={`translate(240, 166) scale(${zoom.toFixed(3)})`}>
        {/* Forward Linear Track */}
        <polygon
          points="-22,-58 22,-58 68,48 -68,48"
          fill={mode === "object" ? "#FFF7DA" : "#E3E6E2"}
          stroke={mode === "object" ? "#D9A441" : "#6E767A"}
          strokeWidth="1.4"
        />
        <line
          x1="0"
          y1="-56"
          x2="0"
          y2="46"
          stroke={mode === "object" ? "#D9A441" : colors.mid}
          strokeWidth="2"
          strokeDasharray="8 6"
          strokeDashoffset={dashOffset}
        />

        {/* Interruption Ping across the road (clickable!) */}
        <g
          transform="translate(0, -14)"
          style={{ cursor: "pointer" }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onPokeMember(0);
          }}
          role="button"
          tabIndex={0}
          aria-label="Test an unscheduled interruption"
        >
          <circle cx="0" cy="0" r="22" fill="transparent" />
          {frownPulse > 0.04 && (
            <circle
              cx="0"
              cy="0"
              r={10 + (1 - frownPulse) * 24}
              fill="none"
              stroke={mode === "object" ? "#D9A441" : colors.mid}
              strokeWidth="1.8"
              strokeOpacity={frownPulse}
            />
          )}
          {/* Central Runner / Author */}
          <path d="M -8,14 L -5,-6 Q 0,-9 5,-6 L 8,14 Z" fill="#2B2621" />
          <circle cx="0" cy="-12" r="4.6" fill="#2B2621" />
        </g>

        {/* Left & Right Tunnel Blinders (pull wide open as Author becomes Object) */}
        <rect
          x={(-blinderGap - 66).toFixed(1)}
          y="-64"
          width="66"
          height="116"
          rx="6"
          fill={colors.left}
          fillOpacity={lerp(0.86, 0.14, openness)}
          stroke="#2B2621"
          strokeWidth="1.1"
        />
        <rect
          x={blinderGap.toFixed(1)}
          y="-64"
          width="66"
          height="116"
          rx="6"
          fill={colors.left}
          fillOpacity={lerp(0.86, 0.14, openness)}
          stroke="#2B2621"
          strokeWidth="1.1"
        />

        {/* Unmeasured moments floating outside the track when open */}
        {(showField || openness > 0.35) && (
          <g opacity={openness}>
            <circle cx="-88" cy="-18" r="6" fill="#5A9367" />
            <circle cx="88" cy="-14" r="6" fill="#D97B8A" />
            <circle cx="-74" cy="22" r="5" fill="#4F7FA3" />
            <circle cx="76" cy="24" r="5" fill="#D9A441" />
          </g>
        )}

        {cutaway && (
          <text
            x="0"
            y="66"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="700"
            fill={mode === "object" ? "#9B701D" : colors.left}
          >
            {mode === "object" ? "BLINDERS LIFTED · FILTER VISIBLE" : "PROJECT FILTER ACTIVE"}
          </text>
        )}
      </g>
    </g>
  );
}

export const STAGE_SCENE_MAP: Record<
  string,
  (props: StageSceneRenderProps) => React.ReactNode
> = {
  early: EarlyScene,
  diplomat: DiplomatScene,
  expert: ExpertScene,
  achiever: AchieverScene,
  pluralist: PluralistScene,
  strategist: StrategistScene,
  "construct-aware": ConstructAwareScene,
  unitive: UnitiveScene,
};
