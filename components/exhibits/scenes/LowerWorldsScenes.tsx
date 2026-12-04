"use client";

import React from "react";
import {
  CommunityLanternRing,
  clamp,
  lerp,
  type WorldSceneRenderProps,
} from "../WorldExhibitShell";

/**
 * #2 Hunger (Gaki): Hourglass Siphon, Retreating Persimmon/Gold Bait, & Reaching Figure
 */
export function HungerScene({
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
  const breathe = Math.sin(tick * 2.2) * 0.5 + 0.5;
  const modeCol =
    mode === "open" ? colors.open : mode === "left" ? colors.left : colors.mid;

  // Tilt vessel steeply when chasing; slightly tipped backward when hoarding; level when open
  const vesselTiltDeg =
    mode === "open"
      ? lerp(14, 0, openness)
      : mode === "left"
      ? -12 - leftWeight * 8
      : 18 + tension * 8;

  const throatGap = lerp(4.5, 19, openness);
  const baitX =
    mode === "open"
      ? 240
      : mode === "left"
      ? 214
      : 298 + Math.sin(tick * 2.8) * 14;
  const baitY =
    mode === "open"
      ? 148
      : mode === "left"
      ? 138
      : 108 + Math.cos(tick * 3.1) * 10;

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

      {/* Brass Hourglass Siphon Vessel centered slightly right (254, 158) */}
      <g
        transform={`translate(256, 160) scale(${zoom.toFixed(3)}) rotate(${vesselTiltDeg.toFixed(1)})`}
      >
        {/* Outer silhouette (translucent in Understand cutaway) */}
        <path
          d={`M -48,-54 C -46,-18 -${throatGap.toFixed(1)},-8 -${throatGap.toFixed(1)},0 C -${throatGap.toFixed(1)},8 -44,24 -46,56 L 46,56 C 44,24 ${throatGap.toFixed(1)},8 ${throatGap.toFixed(1)},0 C ${throatGap.toFixed(1)},-8 46,-18 48,-54 Z`}
          fill={mode === "open" ? "#FFF5D6" : "#EAE6DC"}
          fillOpacity={cutaway ? 0.28 : 0.88}
          stroke={mode === "open" ? "#B88A33" : "#3B3128"}
          strokeWidth={cutaway ? 1.3 : 1.9}
        />

        {/* Upper Rim Ring */}
        <ellipse
          cx="0"
          cy="-54"
          rx="48"
          ry="9"
          fill="none"
          stroke="#D9A441"
          strokeWidth="2.4"
        />

        {/* Constricted Needle Throat Ring (highlighted in Cutaway) */}
        <ellipse
          cx="0"
          cy="0"
          rx={throatGap + 3}
          ry="5.5"
          fill="none"
          stroke={modeCol}
          strokeWidth={cutaway ? 3.2 : 2.2}
        />

        {/* Cutaway Dopamine / Wanting-vs-Liking Loop */}
        {cutaway && (
          <g opacity="0.9">
            <circle
              cx="0"
              cy="0"
              r="34"
              fill="none"
              stroke={modeCol}
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <text
              x="0"
              y="-38"
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="700"
              fill={modeCol}
            >
              THROAT: {mode === "open" ? "OPEN" : "PINCHED"}
            </text>
          </g>
        )}

        {/* Golden Nourishment Core gathering inside upper bowl when leveled */}
        <ellipse
          cx="0"
          cy={lerp(-18, -28, openness)}
          rx={lerp(12, 34, openness)}
          ry={lerp(6, 15, openness)}
          fill="#D9A441"
          fillOpacity={0.22 + openness * 0.65}
        />

        {/* Flowing / Spilling Drops */}
        {Array.from({ length: 10 }).map((_, i) => {
          const phase = ((tick * (mode === "mid" ? 1.8 : 0.7) + i * 0.1) % 1);
          if (mode === "open") {
            const a = (i / 10) * Math.PI * 2 + tick * 0.5;
            const rr = 14 + (i % 3) * 8;
            return (
              <circle
                key={`drop-${i}`}
                cx={Math.cos(a) * rr}
                cy={-26 + Math.sin(a) * 5}
                r="2.8"
                fill="#D9A441"
              />
            );
          }
          const dy = -42 + phase * 112;
          const spread = Math.abs(dy) < 12 ? 2.5 : 8 + (i % 3) * 5;
          return (
            <circle
              key={`drop-${i}`}
              cx={Math.sin(i * 2.1) * spread}
              cy={dy}
              r="2.6"
              fill={mode === "left" ? colors.left : "#D9A441"}
              fillOpacity={1 - phase * 0.6}
            />
          );
        })}
      </g>

      {/* Retreating Bait Orb (Settles calmly into bowl when paused) */}
      <g transform={`translate(${baitX.toFixed(1)}, ${baitY.toFixed(1)})`}>
        <circle
          cx="0"
          cy="0"
          r={14 + breathe * 4}
          fill={modeCol}
          fillOpacity="0.22"
        />
        <polygon
          points="0,-10 9,0 0,10 -9,0"
          fill={modeCol}
          stroke="#2B2621"
          strokeWidth="1.1"
        />
      </g>

      {/* Expressive Woodblock Human Figure beside Vessel */}
      <g
        transform={`translate(${lerp(178, 198, openness).toFixed(1)}, 196) scale(${zoom.toFixed(3)})`}
      >
        {/* Ground shadow */}
        <ellipse cx="0" cy="4" rx="22" ry="5" fill="#B8C1BC" fillOpacity="0.45" />
        {mode === "mid" && (
          <g>
            {/* Leaning eagerly forward toward the bait */}
            <path
              d="M -10,2 L 4,-38 Q 12,-41 18,-36 L 10,2 Z"
              fill="#2B2320"
              stroke={colors.mid}
              strokeWidth="1.2"
            />
            <path
              d="M 14,-33 L 44,-46"
              fill="none"
              stroke="#2B2320"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <circle cx="14" cy="-47" r="7.3" fill="#2B2320" stroke={colors.mid} strokeWidth="1.1" />
          </g>
        )}
        {mode === "left" && (
          <g>
            {/* Hunched inward clutching arms over chest in scarcity fear */}
            <path
              d="M -14,2 L -10,-36 Q 0,-40 10,-36 L 13,2 Z"
              fill="#2D2736"
              stroke={colors.left}
              strokeWidth="1.2"
            />
            <path
              d="M -8,-28 Q 2,-18 10,-26"
              fill="none"
              stroke="#B297D8"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="0" cy="-45" r="7.3" fill="#2D2736" stroke={colors.left} strokeWidth="1.1" />
          </g>
        )}
        {mode === "open" && (
          <g>
            {/* Upright calm figure resting hands warmly toward the leveled bowl */}
            <path
              d="M -12,2 L -7,-39 Q 0,-43 7,-39 L 12,2 Z"
              fill="#24201C"
              stroke="#D9A441"
              strokeWidth="1.3"
            />
            <path
              d="M 6,-31 Q 20,-24 30,-28"
              fill="none"
              stroke="#24201C"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="0" cy="-49" r="7.5" fill="#24201C" stroke="#F5D982" strokeWidth="1.3" />
          </g>
        )}
      </g>
    </g>
  );
}

/**
 * #3 Animality (Chikushō): Folding Horizon Mountain Ridge & Pecking-Order Posture
 */
export function AnimalityScene({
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
  const modeCol =
    mode === "open" ? colors.open : mode === "left" ? colors.left : colors.mid;

  // Horizon width compresses into a narrow 5-minute sliver when rushing; unfolds wide when open
  const horizonSpan = lerp(34 + (1 - tension) * 20, 154, openness);
  const pulse = Math.sin(tick * 3.2) * 0.5 + 0.5;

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

      {/* Folding Terraced Landscape */}
      <g transform={`translate(240, 186) scale(${zoom.toFixed(3)})`}>
        {/* Compressed vs. Unfolded Horizon Ridges */}
        {[3, 2, 1, 0].map((layer) => {
          const w = horizonSpan * (0.55 + layer * 0.16);
          const yOff = -layer * lerp(4, 16, openness);
          const ridgeFill =
            mode === "open"
              ? layer === 0
                ? "#F5E2AC"
                : "#EAD396"
              : mode === "left"
              ? "#DCE3EA"
              : "#F2DDD5";
          return (
            <path
              key={`ridge-${layer}`}
              d={`M ${(-w).toFixed(1)},${(yOff + 14).toFixed(1)} Q ${(-w * 0.45).toFixed(1)},${(yOff - 14 - layer * 4).toFixed(1)} 0,${(yOff - 8).toFixed(1)} Q ${(w * 0.45).toFixed(1)},${(yOff - 16 - layer * 4).toFixed(1)} ${w.toFixed(1)},${(yOff + 14).toFixed(1)} Z`}
              fill={ridgeFill}
              fillOpacity={cutaway ? 0.35 : 0.82 - layer * 0.12}
              stroke={mode === "open" ? "#B88A33" : modeCol}
              strokeWidth={layer === 0 ? 1.5 : 1}
            />
          );
        })}

        {/* Understand Cutaway: Time-Horizon Scale Lines */}
        {cutaway && (
          <g>
            <line
              x1={-horizonSpan}
              y1="26"
              x2={horizonSpan}
              y2="26"
              stroke={modeCol}
              strokeWidth="2"
            />
            <text
              x="0"
              y="38"
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="700"
              fill={modeCol}
            >
              {mode === "open"
                ? "HORIZON: WEEKS & YEARS VISIBLE"
                : "PRESENT BIAS: 5-MINUTE SLIVER"}
            </text>
          </g>
        )}

        {/* Tomorrow's Golden Milestones lighting up along the unfolded ridge */}
        {openness > 0.25 &&
          [-0.7, -0.35, 0.35, 0.7].map((pos, idx) => (
            <g
              key={`mile-${idx}`}
              transform={`translate(${(pos * horizonSpan).toFixed(1)}, ${(-18 - idx * 2).toFixed(1)})`}
              opacity={clamp((openness - 0.25) / 0.5, 0, 1)}
            >
              <circle cx="0" cy="0" r="6" fill="#F8E3A0" fillOpacity="0.6" />
              <circle cx="0" cy="0" r="3" fill="#D9A441" stroke="#7A5612" strokeWidth="0.8" />
            </g>
          ))}

        {/* Pecking-order looming shadow on left mode */}
        {mode === "left" && (
          <g transform={`translate(-56, -12)`} opacity={0.45 + leftWeight * 0.35}>
            <path d="M -16,18 L -11,-44 L 11,-44 L 16,18 Z" fill="#4F6882" />
            <circle cx="0" cy="-54" r="9" fill="#4F6882" />
          </g>
        )}

        {/* Human Figure Posture: Crouched Rush / Bowed Fawn / Upright Lion King */}
        <g transform="translate(0, 6)">
          {mode === "mid" && (
            <g>
              {/* Leaning sharply into a reactive sprint */}
              <path
                d="M -14,2 L 4,-30 L 20,-26 L 8,2 Z"
                fill="#2B2320"
                stroke={colors.mid}
                strokeWidth="1.2"
              />
              <circle
                cx={18 + pulse * 2}
                cy="-35"
                r="7.2"
                fill="#2B2320"
                stroke={colors.mid}
                strokeWidth="1.1"
              />
              {/* Urgent speed lines */}
              <line x1="-34" y1="-22" x2="-14" y2="-22" stroke={colors.mid} strokeWidth="1.4" />
              <line x1="-38" y1="-12" x2="-18" y2="-12" stroke={colors.mid} strokeWidth="1.2" />
            </g>
          )}
          {mode === "left" && (
            <g>
              {/* Shrinking / bowing under pecking-order fear */}
              <path
                d="M -12,2 C -14,-16 -4,-28 8,-26 L 14,2 Z"
                fill="#2B323A"
                stroke={colors.left}
                strokeWidth="1.2"
              />
              <circle cx="11" cy="-31" r="6.8" fill="#2B323A" stroke="#89A1B8" strokeWidth="1" />
            </g>
          )}
          {mode === "open" && (
            <g>
              {/* Lion-King upright stillness surveying the whole ridge */}
              <circle
                cx="0"
                cy="-28"
                r={18 + openness * 8}
                fill="none"
                stroke="#D9A441"
                strokeWidth="1.1"
                strokeDasharray="3 3"
                strokeOpacity="0.6"
              />
              <path
                d="M -12,2 L -7,-40 Q 0,-44 7,-40 L 12,2 Z"
                fill="#24201C"
                stroke="#E6B84C"
                strokeWidth="1.3"
              />
              <circle cx="0" cy="-50" r="7.5" fill="#24201C" stroke="#F5D982" strokeWidth="1.3" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/**
 * #4 Anger (Shura): Counter-Weighted Pedestals & Stepping Off the Scoreboard
 */
export function AngerScene({
  mode,
  openness,
  tension,
  leftWeight,
  yaw,
  pitch,
  zoom,
  cutaway,
  showField,
  colors,
}: WorldSceneRenderProps) {
  const modeCol =
    mode === "open" ? colors.open : mode === "left" ? colors.left : colors.mid;

  // Raising your column lifts the rival's column higher; stepping off puts both at y=0
  const yourLift =
    mode === "open"
      ? lerp(22, 0, openness)
      : mode === "left"
      ? 26 + leftWeight * 12
      : 22 + tension * 14;
  const rivalLift =
    mode === "open"
      ? lerp(34, 0, openness)
      : mode === "left"
      ? 14
      : yourLift + 16;

  const baseY = 206;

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

      <g transform={`translate(240, ${baseY}) scale(${zoom.toFixed(3)})`}>
        {/* Shared Earth Ground Line */}
        <line
          x1="-150"
          y1="0"
          x2="150"
          y2="0"
          stroke={mode === "open" ? "#D9A441" : "#9BA4A8"}
          strokeWidth={mode === "open" ? 2.4 : 1.5}
        />

        {/* Understand Cutaway: Hidden Coupled Pulley System Under Floor */}
        <g opacity={cutaway ? 0.96 : 0.2}>
          <path
            d={`M -68,0 L -68,28 L 68,28 L 68,0`}
            fill="none"
            stroke={modeCol}
            strokeWidth="2"
            strokeDasharray={cutaway ? "none" : "4 3"}
          />
          <circle cx="-68" cy="28" r="9" fill="#FAF9F4" stroke={modeCol} strokeWidth="2" />
          <circle cx="68" cy="28" r="9" fill="#FAF9F4" stroke={modeCol} strokeWidth="2" />
          {cutaway && (
            <text x="0" y="46" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={modeCol}>
              COUPLED PULLEY: {mode === "open" ? "UNHOOKED" : "LIFT ONE → LIFT BOTH"}
            </text>
          )}
        </g>

        {/* Strained Fulcrum Beam connecting pedestals when comparing */}
        {openness < 0.9 && (
          <path
            d={`M -68,${(-yourLift).toFixed(1)} Q 0,${(-Math.max(yourLift, rivalLift) + 12).toFixed(1)} 68,${(-rivalLift).toFixed(1)}`}
            fill="none"
            stroke={modeCol}
            strokeWidth="2"
            strokeOpacity={1 - openness}
            strokeDasharray="4 3"
          />
        )}

        {/* Golden Eye-Level Connection Arc when off the scale */}
        {openness > 0.25 && (
          <path
            d="M -62,-44 Q 0,-66 62,-44"
            fill="none"
            stroke="#D9A441"
            strokeWidth="2"
            strokeOpacity={openness}
          />
        )}

        {/* Left Pedestal + Your Human Figure */}
        <g transform={`translate(-68, ${(-yourLift).toFixed(1)})`}>
          {yourLift > 2 && (
            <rect
              x="-20"
              y="0"
              width="40"
              height={yourLift}
              rx="3"
              fill={mode === "left" ? "#D8E0E8" : "#EED9D2"}
              stroke={modeCol}
              strokeWidth="1.3"
            />
          )}
          <g transform="translate(0, -2)">
            <path
              d="M -11,2 L -7,-37 Q 0,-41 7,-37 L 11,2 Z"
              fill="#24201C"
              stroke={modeCol}
              strokeWidth="1.2"
            />
            {mode === "mid" && (
              <path
                d="M 7,-30 L 26,-36"
                fill="none"
                stroke="#24201C"
                strokeWidth="4"
                strokeLinecap="round"
              />
            )}
            {mode === "left" && (
              <path
                d="M -8,-24 Q 0,-18 8,-24"
                fill="none"
                stroke="#89A1B8"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            )}
            {mode === "open" && (
              <path
                d="M 7,-31 Q 18,-26 24,-30"
                fill="none"
                stroke="#24201C"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            )}
            <circle cx="0" cy="-46" r="7.2" fill="#24201C" stroke={modeCol} strokeWidth="1.2" />
            <text x="0" y="16" textAnchor="middle" fontSize="8" fontWeight="700" fill="#525B5E">
              YOU
            </text>
          </g>
        </g>

        {/* Right Pedestal + Other Person */}
        <g transform={`translate(68, ${(-rivalLift).toFixed(1)})`}>
          {rivalLift > 2 && (
            <rect
              x="-20"
              y="0"
              width="40"
              height={rivalLift}
              rx="3"
              fill="#E5E9E6"
              stroke="#6B7478"
              strokeWidth="1.3"
            />
          )}
          <g transform="translate(0, -2)">
            <path
              d="M -11,2 L -7,-37 Q 0,-41 7,-37 L 11,2 Z"
              fill={mode === "open" ? "#24201C" : "#5D666B"}
              stroke={mode === "open" ? "#D9A441" : "#4A5256"}
              strokeWidth="1.2"
            />
            {mode === "open" && (
              <path
                d="M -7,-31 Q -18,-26 -24,-30"
                fill="none"
                stroke="#24201C"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            )}
            <circle
              cx="0"
              cy="-46"
              r="7.2"
              fill={mode === "open" ? "#24201C" : "#5D666B"}
              stroke={mode === "open" ? "#D9A441" : "#4A5256"}
              strokeWidth="1.2"
            />
            <text x="0" y="16" textAnchor="middle" fontSize="8" fontWeight="700" fill="#525B5E">
              OTHER
            </text>
          </g>
        </g>
      </g>
    </g>
  );
}
