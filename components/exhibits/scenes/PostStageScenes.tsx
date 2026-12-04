"use client";

import React from "react";
import { clamp, lerp, project3D } from "../WorldExhibitShell";
import type { StageSceneRenderProps } from "./StageScenes";

const PRISM_COLORS = ["#D97B8A", "#C86B3B", "#5A9367", "#4F7FA3", "#7E649E", "#D9A441"];

/**
 * #5 Pluralist (Order 4/5): Kaleidoscope Prisms & Grounded Compass
 */
export function PluralistScene({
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
  const count = 6;
  const ringR = lerp(1.55, 1.9, openness) + (showField ? 0.14 : 0);

  const prisms = Array.from({ length: count }).map((_, i) => {
    const drift = mode === "fused" ? Math.sin(tick * 1.4 + i * 1.1) * (0.14 + frownPulse * 0.25) : 0;
    const angle = (i / count) * Math.PI * 2 + drift;
    const p = project3D(
      Math.cos(angle) * ringR,
      Math.sin(i * 1.7 + tick) * (mode === "object" ? 0.05 : 0.18),
      Math.sin(angle) * ringR,
      yaw * 0.45,
      pitch,
      zoom
    );
    return { index: i, sx: p.sx, sy: p.sy, pz: p.pz };
  });

  // Compass needle spins indecisively when fused/edge + poked, locks cleanly at -32deg when Object
  const needleAngle =
    mode === "object"
      ? lerp(Math.sin(tick * 2.5) * 45, -32, openness)
      : tick * (38 + frownPulse * 140) + frownMember * 48;

  const sorted = [...prisms].sort((a, b) => a.pz - b.pz);

  const renderPrism = (m: (typeof prisms)[number]) => {
    const col = PRISM_COLORS[m.index % PRISM_COLORS.length];
    const active = m.index === frownMember && frownPulse > 0.03;
    const sc = clamp(0.84 + (m.pz + 1.8) * 0.08, 0.76, 1.08) * zoom;
    return (
      <g
        key={`pr-${m.index}`}
        transform={`translate(${m.sx.toFixed(1)}, ${m.sy.toFixed(1)}) scale(${sc.toFixed(3)})`}
        style={{ cursor: "pointer" }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onPokeMember(m.index % 5);
        }}
        role="button"
        tabIndex={0}
        aria-label={`Inspect perspective prism ${m.index + 1}`}
      >
        <circle cx="0" cy="0" r="18" fill="transparent" />
        <polygon
          points="0,-13 11,0 0,13 -11,0"
          fill={col}
          fillOpacity={mode === "object" ? 0.88 : 0.72}
          stroke={active ? "#191E21" : "#2B2621"}
          strokeWidth={active ? 1.8 : 1.1}
        />
        {active && (
          <circle
            cx="0"
            cy="0"
            r={14 + (1 - frownPulse) * 14}
            fill="none"
            stroke={col}
            strokeWidth="1.4"
            strokeOpacity={frownPulse}
          />
        )}
      </g>
    );
  };

  return (
    <g>
      {(showField || openness > 0.35) && (
        <ellipse
          cx="240"
          cy="160"
          rx={lerp(132, 182, openness) * zoom}
          ry={lerp(56, 78, openness) * zoom}
          fill="none"
          stroke="#D9A441"
          strokeWidth="1.3"
          strokeOpacity={0.25 + openness * 0.45}
          strokeDasharray="4 4"
        />
      )}

      {sorted.filter((p) => p.pz < 0).map(renderPrism)}

      {/* Soft sightlines from each prism toward center */}
      {prisms.map((m) => (
        <line
          key={`pl-${m.index}`}
          x1="240"
          y1="162"
          x2={m.sx}
          y2={m.sy}
          stroke={mode === "object" ? "#D9A441" : PRISM_COLORS[m.index % PRISM_COLORS.length]}
          strokeWidth={mode === "object" ? 1.3 : 1}
          strokeOpacity={mode === "object" ? 0.48 : 0.28 + fusedWeight * 0.2}
          strokeDasharray={mode === "object" ? "3 3" : "2 4"}
        />
      ))}

      {/* Central Grounded Compass (drops and locks cleanly past detent) */}
      <g transform={`translate(240, 162) scale(${zoom.toFixed(3)})`}>
        <circle
          cx="0"
          cy="0"
          r={lerp(24, 34, openness)}
          fill={mode === "object" ? "#FFF7DA" : "#EEF2EE"}
          fillOpacity={mode === "object" ? 0.94 : 0.72}
          stroke={mode === "object" ? "#D9A441" : colors.mid}
          strokeWidth={mode === "object" ? 2.2 : 1.3}
          strokeDasharray={mode === "object" ? undefined : "4 3"}
        />
        {cutaway && (
          <text
            x="0"
            y="46"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="700"
            fill={mode === "object" ? "#9B701D" : "#525B5E"}
          >
            {mode === "object" ? "HUMBLE CONVICTION" : "ANTI-RANKING RULE"}
          </text>
        )}
        <g transform={`rotate(${needleAngle.toFixed(1)})`}>
          <polygon
            points="0,-24 5.5,0 0,7 -5.5,0"
            fill={mode === "object" ? "#D9A441" : colors.left}
            stroke="#2B2621"
            strokeWidth="0.9"
          />
          <polygon points="0,20 4,0 0,-5 -4,0" fill="#8C969A" />
          <circle cx="0" cy="0" r="3.6" fill="#2B2621" />
        </g>
        {mode !== "object" && tension > 0.4 && (
          <text
            x="0"
            y="-32"
            textAnchor="middle"
            fontSize="6.6"
            fontWeight="700"
            fill={colors.mid}
          >
            WHICH WAY?
          </text>
        )}
      </g>

      {sorted.filter((p) => p.pz >= 0).map(renderPrism)}
    </g>
  );
}

/**
 * #6 Strategist (Order 5): Living Systems Mobile & Open Hands
 */
export function StrategistScene({
  mode,
  openness,
  tension,
  fusedWeight,
  frownPulse,
  onPokeMember,
  yaw,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: StageSceneRenderProps) {
  // Over-steering amplifies oscillation; Open Hands dampens into calm breathing sway
  const wobbleAmp =
    mode === "object"
      ? lerp(12, 2.5, openness) + frownPulse * 4
      : 10 + fusedWeight * 10 + tension * 6 + frownPulse * 18;
  const beam1Angle = Math.sin(tick * (mode === "object" ? 0.9 : 2.8)) * wobbleAmp;
  const beam2Angle = Math.cos(tick * (mode === "object" ? 1.1 : 3.4)) * wobbleAmp * 1.15;

  const anchorGrabOpacity = mode === "object" ? Math.max(0, 1 - openness * 1.5) : 0.85;

  return (
    <g>
      {showField && (
        <circle
          cx="240"
          cy="156"
          r={116 * zoom}
          fill="none"
          stroke="#D9A441"
          strokeWidth="1.2"
          strokeOpacity="0.35"
          strokeDasharray="5 4"
        />
      )}

      {/* Living Calder-style 2.5D Systems Mobile */}
      <g transform={`translate(240, 86) scale(${zoom.toFixed(3)})`}>
        {/* Suspension line */}
        <line x1="0" y1="-22" x2="0" y2="8" stroke="#6E5835" strokeWidth="1.4" />

        {/* Primary Upper Beam */}
        <g transform={`rotate(${beam1Angle.toFixed(1)})`}>
          <line x1="-88" y1="8" x2="88" y2="8" stroke="#2B2621" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="0" cy="8" r="4" fill={mode === "object" ? "#D9A441" : colors.left} />

          {/* Left Weight (People / Readiness) */}
          <g
            transform={`translate(-84, 8) rotate(${(-beam1Angle * 0.5).toFixed(1)})`}
            style={{ cursor: "pointer" }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onPokeMember(0);
            }}
          >
            <line x1="0" y1="0" x2="0" y2="34" stroke="#6E5835" strokeWidth="1.2" />
            <circle cx="0" cy="42" r="13" fill="#4F7FA3" fillOpacity="0.88" stroke="#2B2621" strokeWidth="1.1" />
            <text x="0" y="44.5" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#FAF9F4">
              PACE
            </text>
          </g>

          {/* Right Sub-Beam (System + Story) */}
          <g transform={`translate(76, 8) rotate(${beam2Angle.toFixed(1)})`}>
            <line x1="0" y1="0" x2="0" y2="24" stroke="#6E5835" strokeWidth="1.2" />
            <line x1="-44" y1="24" x2="44" y2="24" stroke="#2B2621" strokeWidth="1.9" strokeLinecap="round" />

            <g
              transform="translate(-44, 24)"
              style={{ cursor: "pointer" }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onPokeMember(1);
              }}
            >
              <line x1="0" y1="0" x2="0" y2="26" stroke="#6E5835" strokeWidth="1" />
              <circle cx="0" cy="34" r="10.5" fill="#D9A441" stroke="#2B2621" strokeWidth="1" />
              <text x="0" y="36.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="#191E21">
                ARC
              </text>
            </g>

            <g
              transform="translate(44, 24)"
              style={{ cursor: "pointer" }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onPokeMember(2);
              }}
            >
              <line x1="0" y1="0" x2="0" y2="26" stroke="#6E5835" strokeWidth="1" />
              <circle cx="0" cy="34" r="10.5" fill="#C86B3B" stroke="#2B2621" strokeWidth="1" />
              <text x="0" y="36.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="#FAF9F4">
                RAW
              </text>
            </g>
          </g>
        </g>

        {/* Cutaway label */}
        {cutaway && (
          <text
            x="0"
            y="102"
            textAnchor="middle"
            fontSize="7"
            fontWeight="700"
            fill={mode === "object" ? "#9B701D" : colors.left}
          >
            {mode === "object" ? "SELF-BALANCING · UNSPUN" : "MAPMAKER GRIPPING BEAM"}
          </text>
        )}

        {/* Hands below: grabbing/steering when Fused vs open/resting when Object */}
        <g transform={`translate(${(Math.sin(yaw) * 6).toFixed(1)}, ${lerp(66, 118, openness).toFixed(1)})`}>
          {anchorGrabOpacity > 0.08 && (
            <line
              x1="0"
              y1="0"
              x2="0"
              y2={-58 + lerp(0, 32, openness)}
              stroke={colors.mid}
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity={anchorGrabOpacity}
            />
          )}
          <ellipse cx="0" cy="14" rx="26" ry="6" fill="#DCE2DD" fillOpacity="0.6" />
          <path
            d="M -11,13 L -7,-8 Q 0,-11 7,-8 L 11,13 Z"
            fill="#2B2621"
            stroke={mode === "object" ? "#D9A441" : colors.left}
            strokeWidth="1.3"
          />
          <circle cx="0" cy="-15" r="5.2" fill="#2B2621" />
          {/* Open palms outward when Object */}
          <path
            d={
              mode === "object"
                ? "M -7,-4 Q -18,-10 -22,-3 M 7,-4 Q 18,-10 22,-3"
                : "M -7,-4 L -12,-18 M 7,-4 L 12,-18"
            }
            fill="none"
            stroke="#2B2621"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </g>
    </g>
  );
}

/**
 * #7 Construct-Aware (Order 5/6): Hall of Masks & Plain Earth
 */
export function ConstructAwareScene({
  mode,
  openness,
  tension,
  fusedWeight,
  frownPulse,
  onPokeMember,
  yaw,
  pitch,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: StageSceneRenderProps) {
  const ringCount = mode === "object" ? 1 : 3 + Math.round(frownPulse * 2);
  const maskCount = 4;

  const masks = Array.from({ length: maskCount }).map((_, i) => {
    const a = (i / maskCount) * Math.PI * 2 + 0.4;
    const r = lerp(1.25, 1.78, openness);
    const p = project3D(Math.cos(a) * r, 0.35 + (i % 2) * 0.22, Math.sin(a) * r, yaw * 0.45, pitch, zoom);
    return { index: i, sx: p.sx, sy: p.sy };
  });

  return (
    <g>
      {/* Plain warm earth disc at the bottom */}
      <g transform={`translate(240, 198) scale(${zoom.toFixed(3)})`}>
        <ellipse
          cx="0"
          cy="0"
          rx={lerp(28, 72, openness)}
          ry={lerp(8, 22, openness)}
          fill={mode === "object" ? "#F8E3A0" : "#DCE2DD"}
          fillOpacity={mode === "object" ? 0.65 : 0.42}
          stroke={mode === "object" ? "#D9A441" : "#9BA4A8"}
          strokeWidth={mode === "object" ? 2 : 1}
        />
        {cutaway && (
          <text
            x="0"
            y="30"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="700"
            fill={mode === "object" ? "#9B701D" : colors.left}
          >
            {mode === "object" ? "ORDINARY MUD · NO WATCHER" : "NESTED WATCHER RINGS"}
          </text>
        )}
      </g>

      {/* Nested Hyper-Vigilant Watcher Rings orbiting the head when Fused/Edge */}
      {Array.from({ length: ringCount }).map((_, i) => {
        const rr = (24 + i * 14 + frownPulse * 10) * zoom;
        const ringAlpha =
          mode === "object" ? 0.16 * (1 - openness * 0.7) : 0.45 + fusedWeight * 0.35;
        return (
          <ellipse
            key={`wr-${i}`}
            cx="240"
            cy={lerp(136, 174, openness)}
            rx={rr * 1.35}
            ry={rr * 0.58}
            transform={`rotate(${(Math.sin(tick * (1.5 + i * 0.6)) * (mode === "object" ? 4 : 18)).toFixed(1)}, 240, ${lerp(
              136,
              174,
              openness
            ).toFixed(1)})`}
            fill="none"
            stroke={i === 0 ? colors.mid : colors.left}
            strokeWidth="1.3"
            strokeDasharray="4 3"
            opacity={ringAlpha}
          />
        );
      })}

      {/* Floating Masks / Construct Frames (set aside softly on Object) */}
      {masks.map((m) => (
        <g
          key={`mk-${m.index}`}
          transform={`translate(${m.sx.toFixed(1)}, ${m.sy.toFixed(1)}) scale(${zoom.toFixed(3)})`}
          opacity={mode === "object" ? 0.42 : 0.92}
          style={{ cursor: "pointer" }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onPokeMember(m.index);
          }}
        >
          <rect
            x="-12"
            y="-14"
            width="24"
            height="28"
            rx="5"
            fill="#FAF9F4"
            stroke={mode === "object" ? "#9BA4A8" : colors.left}
            strokeWidth="1.2"
          />
          <circle cx="-4" cy="-3" r="1.8" fill="#525B5E" />
          <circle cx="4" cy="-3" r="1.8" fill="#525B5E" />
          <path d="M -5,5 Q 0,8 5,5" fill="none" stroke="#525B5E" strokeWidth="1.1" />
        </g>
      ))}

      {/* Central Figure: floating/hovering in mind-loops when Fused -> grounded on plain earth when Object */}
      <g
        transform={`translate(240, ${lerp(144, 186, openness).toFixed(1)}) scale(${zoom.toFixed(3)})`}
      >
        <circle
          cx="0"
          cy="-12"
          r={lerp(10, 26, openness)}
          fill="url(#stage-halo)"
          opacity={mode === "object" ? 0.95 : 0.35}
        />
        <path
          d="M -11,11 L -7,-12 Q 0,-16 7,-12 L 11,11 Z"
          fill="#2B2621"
          stroke={mode === "object" ? "#D9A441" : colors.left}
          strokeWidth="1.3"
        />
        <circle cx="0" cy="-20" r="5.5" fill="#2B2621" />
        {/* Warm smile / heart light when Wise Fool lands */}
        {mode === "object" && (
          <circle cx="0" cy="-6" r="4" fill="#F8E3A0" stroke="#9B701D" strokeWidth="0.9" />
        )}
      </g>

      {showField && (
        <circle
          cx="240"
          cy="168"
          r={104 * zoom}
          fill="none"
          stroke="#D9A441"
          strokeWidth="1"
          strokeOpacity="0.28"
          strokeDasharray="3 5"
        />
      )}
      {tension > 0.5 && mode !== "object" && frownPulse > 0.1 && (
        <text x="240" y="92" textAnchor="middle" fontSize="7" fontWeight="700" fill={colors.mid}>
          “WHO IS FEELING THIS?”
        </text>
      )}
    </g>
  );
}

/**
 * #8 Unitive (Stage 6): Wide Horizon & Single Lantern on an Ordinary Table
 */
export function UnitiveScene({
  mode,
  openness,
  fusedWeight,
  frownPulse,
  onPokeMember,
  zoom,
  tick,
  cutaway,
  colors,
}: StageSceneRenderProps) {
  // Spiritual bypass: wide halo floats high at y=86 leaving the table cold.
  // Embodied Unitive: halo descends gently to y=162 to light the ordinary two-person table.
  const haloY = lerp(88, 162, openness);
  const haloR = lerp(34, 62, openness) + Math.sin(tick * 1.4) * 2;
  const tableGlow = mode === "object" ? 0.55 + openness * 0.45 : 0.18;

  return (
    <g>
      {/* Distant sky ring when detached */}
      <ellipse
        cx="240"
        cy={haloY}
        rx={haloR * 1.45 * zoom}
        ry={haloR * 0.55 * zoom}
        fill="url(#stage-halo)"
        opacity={mode === "object" ? 0.85 : 0.45 + fusedWeight * 0.25}
      />

      {/* Ordinary Two-Person Table below (240, 184) */}
      <g transform={`translate(240, 186) scale(${zoom.toFixed(3)})`}>
        {/* Warm wooden table top */}
        <ellipse
          cx="0"
          cy="0"
          rx="68"
          ry="17"
          fill={mode === "object" ? "#EDE0C4" : "#DFE3E0"}
          stroke={mode === "object" ? "#B88A33" : "#7A8488"}
          strokeWidth="1.6"
        />
        <line x1="-38" y1="14" x2="-38" y2="30" stroke="#7A6A58" strokeWidth="2.4" />
        <line x1="38" y1="14" x2="38" y2="30" stroke="#7A6A58" strokeWidth="2.4" />

        {/* Left Figure (You) */}
        <g transform={`translate(-46, ${lerp(-18, -4, openness).toFixed(1)})`}>
          <path d="M -9,12 L -6,-10 Q 0,-13 6,-10 L 9,12 Z" fill="#2B2621" />
          <circle cx="0" cy="-16" r="4.8" fill="#2B2621" />
        </g>

        {/* Right Figure (Neighbor / Messy Reality — clickable!) */}
        <g
          transform="translate(46, -4)"
          style={{ cursor: "pointer" }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onPokeMember(0);
          }}
          role="button"
          tabIndex={0}
          aria-label="Test an ordinary human mess across the table"
        >
          <circle cx="0" cy="-4" r="20" fill="transparent" />
          {frownPulse > 0.04 && (
            <circle
              cx="0"
              cy="-6"
              r={12 + (1 - frownPulse) * 16}
              fill="none"
              stroke={mode === "object" ? "#D9A441" : "#C8432B"}
              strokeWidth="1.5"
              strokeOpacity={frownPulse}
            />
          )}
          <path
            d="M -9,12 L -6,-10 Q 0,-13 6,-10 L 9,12 Z"
            fill={frownPulse > 0.2 && mode !== "object" ? "#6C4B4B" : "#2B2621"}
          />
          <circle cx="0" cy="-16" r="4.8" fill="#2B2621" />
        </g>

        {/* Single Lantern at the center of the table */}
        <circle cx="0" cy="-8" r={12 + tableGlow * 14} fill="#F8E3A0" fillOpacity={tableGlow * 0.55} />
        <rect
          x="-6"
          y="-15"
          width="12"
          height="14"
          rx="3"
          fill={mode === "object" ? "#D9A441" : "#A0A8AC"}
          stroke="#2B2621"
          strokeWidth="1"
        />

        {cutaway && (
          <text
            x="0"
            y="42"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="700"
            fill={mode === "object" ? "#9B701D" : colors.left}
          >
            {mode === "object" ? "ALL NINE WORLDS PRESENT HERE" : "SPIRITUAL BYPASS GAP"}
          </text>
        )}
      </g>
    </g>
  );
}
