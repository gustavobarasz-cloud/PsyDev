"use client";

import React from "react";
import {
  CommunityLanternRing,
  clamp,
  lerp,
  project3D,
  type WorldSceneRenderProps,
} from "../WorldExhibitShell";

/**
 * #8 Realization (Engaku): 12-Link Brass Mobile, Drifting Maple Leaf, & Bell-Jar Dome
 */
export function RealizationScene({
  mode,
  openness,
  tension,
  leftWeight,
  yaw,
  pitch,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: WorldSceneRenderProps) {
  const breathe = Math.sin(tick * 2.1) * 0.5 + 0.5;
  const modeCol =
    mode === "open" ? colors.open : mode === "left" ? colors.left : colors.mid;

  // Bell-jar lift (0 = sealed onto plinth, 1 = lifted above mobile letting community breeze in)
  const jarLift =
    mode === "open" ? lerp(18, 92, openness) : mode === "left" ? 6 : 0;

  // Gentle mobile sway when open vs tight clamped sway in mid vs drooped in left
  const armSway =
    mode === "open"
      ? Math.sin(tick * 1.4) * 10
      : mode === "mid"
      ? Math.sin(tick * 0.7) * 3
      : -12 - leftWeight * 8;

  // 12 causal nodes arranged across 3 balanced Calder mobile arms
  const mobileLinks: Array<{ x: number; y: number; r: number }> = [
    { x: 240, y: 84, r: 4.2 },
    { x: 194, y: 102 + armSway * 0.45, r: 3.6 },
    { x: 286, y: 102 - armSway * 0.45, r: 3.6 },
    { x: 170, y: 126 + armSway * 0.7, r: 3.2 },
    { x: 214, y: 128 + armSway * 0.3, r: 3.2 },
    { x: 266, y: 128 - armSway * 0.3, r: 3.2 },
    { x: 310, y: 126 - armSway * 0.7, r: 3.2 },
    { x: 158, y: 152 + armSway * 0.85, r: 2.8 },
    { x: 184, y: 152 + armSway * 0.55, r: 2.8 },
    { x: 296, y: 152 - armSway * 0.55, r: 2.8 },
    { x: 322, y: 152 - armSway * 0.85, r: 2.8 },
    { x: 240, y: 136, r: 4.0 },
  ];

  // Drifting autumn maple leaf
  const leafX =
    mode === "open"
      ? 282 + Math.sin(tick * 1.5) * 28 + openness * 24
      : mode === "mid"
      ? 268 + Math.sin(tick * 1.1) * 7
      : 218;
  const leafY =
    mode === "open"
      ? 152 + Math.cos(tick * 1.3) * 14
      : mode === "mid"
      ? 148 + Math.cos(tick * 0.9) * 5
      : 224;

  return (
    <g>
      {showField && (
        <CommunityLanternRing
          openness={openness}
          yaw={yaw}
          pitch={pitch}
          zoom={zoom}
          alwaysVisible={showField && openness < 0.1}
        />
      )}

      {/* Plinth Base */}
      <ellipse
        cx="240"
        cy="232"
        rx="108"
        ry="15"
        fill={mode === "open" ? "#E8DFC5" : "#D6CEC0"}
        stroke="#5A4D41"
        strokeWidth="1.6"
      />

      {/* Community Wind Ribbons flowing freely once bell jar lifts */}
      {(mode === "open" || showField) && (
        <g opacity={mode === "open" ? 0.35 + openness * 0.55 : 0.25}>
          <path
            d={`M 92,164 Q 166,${(146 + Math.sin(tick * 1.7) * 10).toFixed(
              1
            )} 240,162 T 388,${(152 + Math.cos(tick * 1.5) * 10).toFixed(1)}`}
            fill="none"
            stroke="#D6A438"
            strokeWidth="1.6"
            strokeDasharray="6 4"
          />
          <path
            d={`M 106,190 Q 178,${(204 + Math.cos(tick * 1.4) * 8).toFixed(
              1
            )} 248,186 T 382,178`}
            fill="none"
            stroke="#C7922E"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* 12-Link Brass Calder Mobile */}
      <g>
        <line x1="240" y1="62" x2="240" y2="84" stroke="#8A6E3B" strokeWidth="1.4" />
        {/* Main primary balance rod */}
        <line
          x1="194"
          y1={102 + armSway * 0.45}
          x2="286"
          y2={102 - armSway * 0.45}
          stroke="#9E7E3D"
          strokeWidth="1.8"
        />
        <line x1="240" y1="84" x2="194" y2={102 + armSway * 0.45} stroke="#9E7E3D" strokeWidth="1.1" />
        <line x1="240" y1="84" x2="286" y2={102 - armSway * 0.45} stroke="#9E7E3D" strokeWidth="1.1" />
        <line x1="240" y1="84" x2="240" y2="136" stroke="#9E7E3D" strokeWidth="1.1" />
        {/* Secondary sub-arms */}
        <line
          x1="170"
          y1={126 + armSway * 0.7}
          x2="214"
          y2={128 + armSway * 0.3}
          stroke="#9E7E3D"
          strokeWidth="1.4"
        />
        <line
          x1="266"
          y1={128 - armSway * 0.3}
          x2="310"
          y2={126 - armSway * 0.7}
          stroke="#9E7E3D"
          strokeWidth="1.4"
        />
        <line x1="170" y1={126 + armSway * 0.7} x2="158" y2={152 + armSway * 0.85} stroke="#9E7E3D" strokeWidth="1" />
        <line x1="170" y1={126 + armSway * 0.7} x2="184" y2={152 + armSway * 0.55} stroke="#9E7E3D" strokeWidth="1" />
        <line x1="310" y1={126 - armSway * 0.7} x2="296" y2={152 - armSway * 0.55} stroke="#9E7E3D" strokeWidth="1" />
        <line x1="310" y1={126 - armSway * 0.7} x2="322" y2={152 - armSway * 0.85} stroke="#9E7E3D" strokeWidth="1" />

        {/* 12 Causal Nodes (numbered/highlighted in Understand cutaway) */}
        {mobileLinks.map((node, idx) => (
          <g key={idx}>
            <circle
              cx={node.x}
              cy={node.y}
              r={cutaway ? node.r + 1.5 : node.r}
              fill={
                cutaway
                  ? "#3C6B5E"
                  : mode === "open"
                  ? "#E5B44A"
                  : mode === "mid"
                  ? "#A7947A"
                  : "#7E848C"
              }
              stroke="#FFFBF0"
              strokeWidth="0.9"
            />
            {cutaway && (
              <text
                x={node.x}
                y={node.y + 2.4}
                textAnchor="middle"
                fontSize="5.5"
                fontFamily="var(--font-sans)"
                fontWeight="700"
                fill="#FFFFFF"
              >
                {idx + 1}
              </text>
            )}
          </g>
        ))}
      </g>

      {/* Drifting Autumn Maple Leaf */}
      <g
        transform={`translate(${leafX.toFixed(1)}, ${leafY.toFixed(1)}) rotate(${(
          Math.sin(tick * 2) * 18
        ).toFixed(1)})`}
      >
        <path
          d="M 0,-7 L 2,-2 L 7,-3 L 3,1 L 5,6 L 0,3 L -5,6 L -3,1 L -7,-3 L -2,-2 Z"
          fill={mode === "open" ? "#D97B2B" : "#C46E41"}
          stroke="#7A3C1D"
          strokeWidth="0.8"
        />
      </g>

      {/* Contemplative Sumi-Ink Human Figure on Plinth */}
      <g transform="translate(232, 210)">
        <ellipse cx="0" cy="18" rx="18" ry="4.5" fill="#2B241E" fillOpacity={0.14} />
        <path d="M -8,14 L -6,-11 L 6,-11 L 8,14 Z" fill="#27211C" />
        {/* Arm pointing / opening outward */}
        <path
          d={
            mode === "open"
              ? "M -6,-8 L -18,-2 M 6,-8 L 22,-5"
              : mode === "mid"
              ? "M -6,-8 L -2,-16 M 6,-8 L 10,-15"
              : "M -6,-8 L -4,3 M 6,-8 L 4,3"
          }
          stroke="#27211C"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle
          cx={mode === "left" ? 1 : 0}
          cy={mode === "left" ? -17 : -20}
          r="5.6"
          fill="#27211C"
        />
        <circle
          cx="0"
          cy="-4"
          r={mode === "open" ? 3 + breathe : 1.7}
          fill={mode === "open" ? "#FFD86B" : modeCol}
        />
      </g>

      {/* Crystal Bell-Jar Dome (clamped onto plinth when closed; lifted when open) */}
      <g
        transform={`translate(0, ${(-jarLift).toFixed(1)}) scale(${zoom.toFixed(
          3
        )})`}
        style={{ transformOrigin: "240px 150px" }}
      >
        <path
          d="M 136,228 L 136,134 C 136,62 344,62 344,134 L 344,228 Z"
          fill={mode === "mid" ? "#DCE8ED" : "#F3F7F9"}
          fillOpacity={cutaway ? 0.14 : mode === "open" ? 0.16 : 0.34}
          stroke={mode === "mid" ? "#5F7B8A" : "#8F9AA1"}
          strokeWidth={mode === "mid" ? 2.2 : 1.4}
        />
        {/* Glass reflection highlight */}
        <path
          d="M 152,196 L 152,134 C 152,96 184,78 214,76"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeOpacity={0.55}
          strokeLinecap="round"
        />
        {/* Knob at apex */}
        <circle
          cx="240"
          cy="72"
          r="6"
          fill={mode === "open" ? "#D9A83E" : "#9BA4AA"}
          stroke="#4E463F"
          strokeWidth="1.2"
        />
        {mode === "mid" && tension > 0.25 && (
          <text
            x="240"
            y="60"
            textAnchor="middle"
            fontSize="7.5"
            fontFamily="var(--font-sans)"
            fontWeight="700"
            fill="#5F7B8A"
          >
            SEALED DOME
          </text>
        )}
      </g>
    </g>
  );
}

/**
 * #9 Bodhisattva (Bosatsu): Two Coupled Stone Wells, Shared Underground Aquifer, & Mutual Dignity
 */
export function BodhisattvaScene({
  mode,
  openness,
  tension,
  leftWeight,
  yaw,
  pitch,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: WorldSceneRenderProps) {
  const breathe = Math.sin(tick * 2.1) * 0.5 + 0.5;
  const modeCol =
    mode === "open" ? colors.open : mode === "left" ? colors.left : colors.mid;

  // Helper platform height (raised pedestal above neighbor in Hero-Fixer mid mode; level 0 in open)
  const helperOffsetY =
    mode === "mid" ? -26 - tension * 10 : mode === "left" ? 4 : 0;

  // Water fill heights inside the wells (0..1)
  const leftWater =
    mode === "open"
      ? clamp(0.45 + openness * 0.45, 0, 0.95)
      : mode === "mid"
      ? 0.28
      : clamp(0.14 - leftWeight * 0.08, 0.04, 0.2);
  const rightWater =
    mode === "open"
      ? clamp(0.42 + openness * 0.48, 0, 0.95)
      : mode === "mid"
      ? 0.34
      : 0.16;

  return (
    <g>
      {showField && (
        <CommunityLanternRing
          openness={openness}
          yaw={yaw}
          pitch={pitch}
          zoom={zoom}
          alwaysVisible={showField && openness < 0.1}
        />
      )}

      {/* Ground Horizon Line */}
      <line
        x1="70"
        y1="196"
        x2="410"
        y2="196"
        stroke="#6B5C4E"
        strokeWidth="1.6"
        strokeOpacity={0.6}
      />

      {/* Subterranean Shared Aquifer Chamber (revealed clearly in Understand cutaway & subtly in open) */}
      <g opacity={cutaway ? 0.95 : mode === "open" ? 0.42 + openness * 0.35 : 0.12}>
        <path
          d="M 116,246 C 142,272 338,272 364,246 L 352,226 C 310,238 170,238 128,226 Z"
          fill={mode === "open" ? "#E8C367" : "#6AA5AE"}
          fillOpacity={0.35}
          stroke={mode === "open" ? "#C5942E" : "#3E7A85"}
          strokeWidth={cutaway ? 1.8 : 1.1}
          strokeDasharray={cutaway ? undefined : "4 3"}
        />
        {/* Flowing aquifer arrows */}
        {cutaway && (
          <text
            x="240"
            y="256"
            textAnchor="middle"
            fontSize="7.5"
            fontFamily="var(--font-sans)"
            fontWeight="700"
            fill="#2B5B66"
          >
            SHARED AQUIFER (CO-RISING)
          </text>
        )}
      </g>

      {/* Left Well + Helper Figure */}
      <g transform={`translate(166, ${(196 + helperOffsetY).toFixed(1)})`}>
        {/* Stone pedestal visible in Hero-Fixer mode */}
        {helperOffsetY < -4 && (
          <rect
            x="-42"
            y="0"
            width="84"
            height={Math.abs(helperOffsetY)}
            fill="#CFC7B8"
            stroke="#5D5146"
            strokeWidth="1.4"
          />
        )}
        {/* Stone Well Rim & Shaft */}
        <rect
          x="-28"
          y="-22"
          width="56"
          height="48"
          rx="4"
          fill="#EAE3D5"
          fillOpacity={cutaway ? 0.38 : 0.92}
          stroke="#4F443A"
          strokeWidth="1.8"
        />
        {/* Water Column */}
        <rect
          x="-24"
          y={(24 - leftWater * 38).toFixed(1)}
          width="48"
          height={(leftWater * 38).toFixed(1)}
          fill={mode === "open" ? "#F3CA62" : "#6BA8B3"}
          fillOpacity={0.72}
        />
        {/* Helper Figure standing beside left well */}
        <g transform="translate(-44, -6)">
          <ellipse cx="0" cy="6" rx="14" ry="3.5" fill="#2B241E" fillOpacity={0.14} />
          <path
            d={
              mode === "left"
                ? "M -7,5 L -5,-11 L 7,-11 L 6,5 Z"
                : "M -6,5 L -5,-19 L 5,-19 L 6,5 Z"
            }
            fill="#26201B"
          />
          <path
            d={
              mode === "open"
                ? "M 5,-16 L 19,-11"
                : mode === "mid"
                ? "M 5,-16 L 26,-6"
                : "M 4,-9 L 13,-2"
            }
            stroke="#26201B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle
            cx={mode === "left" ? 2 : 0}
            cy={mode === "left" ? -16 : -25}
            r="5.2"
            fill="#26201B"
          />
          <circle
            cx="0"
            cy="-11"
            r={mode === "open" ? 2.8 + breathe : 1.6}
            fill={mode === "open" ? "#FFD86B" : modeCol}
          />
        </g>
      </g>

      {/* Right Well + Neighbor Figure */}
      <g transform="translate(314, 196)">
        <rect
          x="-28"
          y="-22"
          width="56"
          height="48"
          rx="4"
          fill="#EAE3D5"
          fillOpacity={cutaway ? 0.38 : 0.92}
          stroke="#4F443A"
          strokeWidth="1.8"
        />
        <rect
          x="-24"
          y={(24 - rightWater * 38).toFixed(1)}
          width="48"
          height={(rightWater * 38).toFixed(1)}
          fill={mode === "open" ? "#F3CA62" : "#6BA8B3"}
          fillOpacity={0.72}
        />
        {/* Neighbor Figure beside right well */}
        <g transform="translate(44, -6)">
          <ellipse cx="0" cy="6" rx="14" ry="3.5" fill="#2B241E" fillOpacity={0.14} />
          <path d="M -6,5 L -5,-19 L 5,-19 L 6,5 Z" fill="#3B3128" />
          <path
            d={
              mode === "open"
                ? "M -5,-16 L -19,-11"
                : "M -4,-13 L -11,-4"
            }
            stroke="#3B3128"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="0" cy="-25" r="5.2" fill="#3B3128" />
          {mode === "open" && (
            <circle cx="0" cy="-11" r={2.6 + breathe} fill="#FFD86B" />
          )}
        </g>
      </g>

      {/* Strained tilted bucket-plank in Hero-Fixer mode vs level shared bridge in Open */}
      {mode === "mid" ? (
        <line
          x1="194"
          y1={172 + helperOffsetY}
          x2="286"
          y2="176"
          stroke="#B35C3E"
          strokeWidth="2.4"
          strokeDasharray="5 3"
        />
      ) : mode === "open" ? (
        <path
          d={`M 194,174 Q 240,${(166 - breathe * 4).toFixed(1)} 286,174`}
          fill="none"
          stroke="#D6A438"
          strokeWidth="2.4"
        />
      ) : null}
    </g>
  );
}

/**
 * #10 Buddhahood (Butsu): 2.5D Solar Orrery of Mutual Possession & Ordinary Center Figure
 */
export function BuddhahoodScene({
  mode,
  openness,
  tension,
  leftWeight,
  yaw,
  pitch,
  zoom,
  tick,
  cutaway,
  showField,
  colors,
}: WorldSceneRenderProps) {
  const breathe = Math.sin(tick * 2.0) * 0.5 + 0.5;
  const modeCol =
    mode === "open" ? colors.open : mode === "left" ? colors.left : colors.mid;

  // 9 other worlds orbiting the luminous solar core (240, 148)
  const orbitWorlds = [
    { label: "Hell", r: 96, speed: 0.25, color: "#7B848E", yAmp: 12 },
    { label: "Hunger", r: 84, speed: 0.34, color: "#C47D45", yAmp: -10 },
    { label: "Animality", r: 74, speed: 0.42, color: "#9E6D4B", yAmp: 14 },
    { label: "Anger", r: 90, speed: -0.31, color: "#B85335", yAmp: -14 },
    { label: "Humanity", r: 62, speed: 0.28, color: "#688E7B", yAmp: 8 },
    { label: "Heaven", r: 78, speed: -0.24, color: "#D4A338", yAmp: -6 },
    { label: "Learning", r: 68, speed: 0.37, color: "#587D93", yAmp: 11 },
    { label: "Realization", r: 88, speed: -0.29, color: "#7D7094", yAmp: -9 },
    { label: "Bodhisattva", r: 54, speed: 0.45, color: "#C58C35", yAmp: 6 },
  ];

  // Push-away multiplier when perfectionist shields push dark worlds outward
  const exileBoost = mode === "mid" ? 1.24 + tension * 0.16 : 1.0;

  // Human position: outside edge in Self-Doubt, braced shield in mid, calm center in open
  const humanX =
    mode === "left"
      ? 116 - leftWeight * 12
      : mode === "open"
      ? lerp(196, 240, openness)
      : 240;
  const humanY = mode === "left" ? 214 : 186;

  // Projected solar orbit ring
  const buildOrbitRing = (rx: number) =>
    Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const p = project3D(
        Math.cos(a) * rx,
        Math.sin(a) * 10,
        Math.sin(a) * (rx * 0.62),
        yaw,
        pitch + 0.22,
        zoom
      );
      return `${(240 + p.sx).toFixed(1)},${(146 + p.sy).toFixed(1)}`;
    }).join(" ");

  return (
    <g>
      {showField && (
        <CommunityLanternRing
          openness={openness}
          yaw={yaw}
          pitch={pitch}
          zoom={zoom}
          alwaysVisible={showField && openness < 0.1}
        />
      )}

      {/* Soft Solar Core Aura */}
      <circle
        cx="240"
        cy="146"
        r={mode === "open" ? 44 + openness * 38 + breathe * 6 : 26}
        fill={mode === "open" ? "#F7CB59" : "#D6CDBB"}
        fillOpacity={mode === "open" ? 0.22 + openness * 0.2 : 0.18}
      />

      {/* Concentric Orrery Track Ellipses */}
      {[56, 78, 98].map((rx) => (
        <polygon
          key={rx}
          points={buildOrbitRing(rx)}
          fill="none"
          stroke={mode === "open" ? "#D6A339" : "#8A7F73"}
          strokeWidth={1}
          strokeOpacity={mode === "open" ? 0.46 : 0.28}
          strokeDasharray={mode === "left" ? "4 4" : undefined}
        />
      ))}

      {/* Rigid Perfectionist Glass Wall in Mid mode */}
      {mode === "mid" && (
        <circle
          cx="240"
          cy="146"
          r="50"
          fill="none"
          stroke="#B85335"
          strokeWidth="2.4"
          strokeDasharray="6 3"
        />
      )}

      {/* 9 Orbiting World Spheres + Mutual Possession Threads */}
      {orbitWorlds.map((w, idx) => {
        const angle = (idx / orbitWorlds.length) * Math.PI * 2 + tick * w.speed;
        const isLower = idx < 4;
        const radius = w.r * (isLower ? exileBoost : 1);
        const p = project3D(
          Math.cos(angle) * radius,
          Math.sin(angle) * w.yAmp,
          Math.sin(angle) * (radius * 0.62),
          yaw,
          pitch + 0.22,
          zoom
        );
        const sx = 240 + p.sx;
        const sy = 146 + p.sy;
        const depthScale = clamp(1 + p.pz * 0.004, 0.72, 1.24);
        const sphereR = 7.5 * depthScale;

        return (
          <g key={w.label}>
            {/* Mutual Possession filament thread (Understand cutaway & Open) */}
            {(cutaway || mode === "open") && (
              <line
                x1="240"
                y1="146"
                x2={sx.toFixed(1)}
                y2={sy.toFixed(1)}
                stroke={cutaway ? "#3C6B5E" : "#E0AD3E"}
                strokeWidth={cutaway ? 1.2 : 0.9}
                strokeOpacity={cutaway ? 0.72 : 0.35 + openness * 0.45}
                strokeDasharray={cutaway ? "3 2" : undefined}
              />
            )}
            <circle
              cx={sx.toFixed(1)}
              cy={sy.toFixed(1)}
              r={sphereR.toFixed(1)}
              fill={mode === "left" ? "#A6A096" : w.color}
              fillOpacity={mode === "mid" && isLower ? 0.45 : 0.88}
              stroke="#FFFBF0"
              strokeWidth="1"
            />
            {/* Tiny golden Buddhahood spark inside each of the 9 worlds when Open/Cutaway */}
            {(mode === "open" || cutaway) && (
              <circle
                cx={sx.toFixed(1)}
                cy={sy.toFixed(1)}
                r={(2.2 * depthScale).toFixed(1)}
                fill="#FFE57F"
              />
            )}
          </g>
        );
      })}

      {/* Ordinary Upright Human Figure inside/outside the Orrery */}
      <g
        transform={`translate(${humanX.toFixed(1)}, ${humanY.toFixed(1)})`}
      >
        <ellipse cx="0" cy="18" rx="18" ry="4.5" fill="#2B241E" fillOpacity={0.15} />
        <path d="M -8,14 L -6,-12 L 6,-12 L 8,14 Z" fill="#26201B" />
        {/* Arms: warm open embrace in Open; pushing away in Mid; arms down in Self-Doubt */}
        <path
          d={
            mode === "open"
              ? "M -6,-9 Q -18,-6 -22,1 M 6,-9 Q 18,-6 22,1"
              : mode === "mid"
              ? "M -6,-9 L -18,-13 M 6,-9 L 18,-13"
              : "M -6,-9 L -8,3 M 6,-9 L 8,3"
          }
          stroke="#26201B"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle cx="0" cy="-20" r="5.8" fill="#26201B" />
        {/* Luminous solar heart */}
        <circle
          cx="0"
          cy="-4"
          r={mode === "open" ? 4.2 + breathe * 1.4 : 2.1}
          fill={mode === "open" ? "#FFE074" : modeCol}
        />
      </g>
    </g>
  );
}
