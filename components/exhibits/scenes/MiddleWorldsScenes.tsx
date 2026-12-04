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
 * #5 Humanity (Nin): Suspended Tensegrity Stone, Raked Gravel, & Poised Figure
 */
export function HumanityScene({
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

  // Stone and gimbal tilt/tremor
  const tremorX =
    mode === "mid" ? Math.sin(tick * 15) * (1.5 + tension * 2.4) : 0;
  const tiltDeg =
    mode === "open"
      ? Math.sin(tick * 1.4) * lerp(4.5, 1.5, openness)
      : mode === "left"
      ? -10 - leftWeight * 7
      : 11 + tension * 8;

  // Gimbal ring projected points in 2.5D around (244, 134)
  const ringPts = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2 + (mode === "open" ? tick * 0.25 : 0);
    const p = project3D(
      Math.cos(a) * 68,
      Math.sin(a) * 14,
      Math.sin(a) * 42,
      yaw,
      pitch + 0.14,
      zoom
    );
    return `${(244 + p.sx).toFixed(1)},${(128 + p.sy).toFixed(1)}`;
  }).join(" ");

  const gravelColor =
    mode === "open"
      ? "#D4A338"
      : mode === "left"
      ? "#8B939C"
      : "#B97D52";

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

      {/* Raked Zen Gravel Bed */}
      <g opacity={0.85}>
        {[0, 1, 2, 3, 4].map((row) => {
          const yBase = 218 + row * 11;
          const waveAmp =
            mode === "open"
              ? 3.8 + openness * 2.2
              : mode === "left"
              ? 0.4
              : 2.2;
          const phase = mode === "open" ? tick * 1.3 + row * 0.4 : row * 0.6;
          return (
            <path
              key={row}
              d={`M 96,${yBase} Q 170,${(
                yBase -
                waveAmp * Math.sin(phase)
              ).toFixed(1)} 244,${yBase} T 392,${yBase}`}
              fill="none"
              stroke={gravelColor}
              strokeWidth={mode === "open" ? 1.5 : 1.1}
              strokeOpacity={mode === "open" ? 0.52 - row * 0.06 : 0.32}
              strokeDasharray={mode === "left" ? "6 4" : undefined}
            />
          );
        })}
      </g>

      {/* Window-of-Tolerance X-Ray Band (revealed in Understand cutaway) */}
      {cutaway && (
        <g opacity={0.88}>
          <rect
            x="130"
            y="84"
            width="228"
            height="108"
            rx="14"
            fill="#8DB3A1"
            fillOpacity={0.12}
            stroke="#3C6B5E"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <line
            x1="136"
            y1="106"
            x2="352"
            y2="106"
            stroke="#B35C3E"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1="136"
            y1="172"
            x2="352"
            y2="172"
            stroke="#5D748D"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x="346"
            y="101"
            textAnchor="end"
            fontSize="7.5"
            fontFamily="var(--font-sans)"
            fontWeight="700"
            fill="#B35C3E"
          >
            UPPER LIMIT
          </text>
          <text
            x="346"
            y="184"
            textAnchor="end"
            fontSize="7.5"
            fontFamily="var(--font-sans)"
            fontWeight="700"
            fill="#5D748D"
          >
            NUMB FLOOR
          </text>
        </g>
      )}

      {/* 2.5D Suspended Brass Tensegrity Gimbal */}
      <g transform={`translate(${tremorX.toFixed(1)}, 0)`}>
        {/* Outer bamboo frame arch */}
        <path
          d="M 156,222 L 172,70 Q 244,44 316,70 L 332,222"
          fill="none"
          stroke="#4F443A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Projected tilted brass ring */}
        <polygon
          points={ringPts}
          fill="none"
          stroke={mode === "open" ? "#C59736" : "#6D6257"}
          strokeWidth={cutaway ? 1.3 : 2.1}
          strokeOpacity={0.85}
        />

        {/* Tension cables holding the stone */}
        <line
          x1="178"
          y1="76"
          x2="244"
          y2={122 + tiltDeg * 0.4}
          stroke={mode === "mid" ? "#B85335" : "#6A6056"}
          strokeWidth={mode === "mid" ? 1.8 : 1.1}
          strokeDasharray={mode === "left" ? "3 3" : undefined}
        />
        <line
          x1="310"
          y1="76"
          x2="244"
          y2={122 - tiltDeg * 0.4}
          stroke={mode === "mid" ? "#B85335" : "#6A6056"}
          strokeWidth={mode === "mid" ? 1.8 : 1.1}
          strokeDasharray={mode === "left" ? "3 3" : undefined}
        />
        <line
          x1="170"
          y1="202"
          x2="244"
          y2="146"
          stroke={mode === "open" ? "#C59736" : "#786E64"}
          strokeWidth="1.1"
        />
        <line
          x1="318"
          y1="202"
          x2="244"
          y2="146"
          stroke={mode === "open" ? "#C59736" : "#786E64"}
          strokeWidth="1.1"
        />

        {/* Balanced Zen River Stone */}
        <g
          transform={`translate(244, 134) rotate(${tiltDeg.toFixed(1)}) scale(${zoom.toFixed(3)})`}
        >
          <path
            d="M -28,-4 C -26,-19 24,-21 28,-2 C 31,14 -24,18 -28,-4 Z"
            fill={mode === "open" ? "#EFE5CA" : "#D6D1C6"}
            fillOpacity={cutaway ? 0.35 : 0.94}
            stroke={mode === "open" ? "#B88A33" : "#38322D"}
            strokeWidth={cutaway ? 1.3 : 1.8}
          />
          {/* Brittle stress crack lines when rigid/flatlined */}
          {mode === "left" && (
            <path
              d="M -14,-8 L -5,-1 L -10,6 M 8,-9 L 3,0 L 11,5"
              fill="none"
              stroke="#6B7885"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          )}
          {/* Inner poise core / spring damper */}
          <circle
            cx="0"
            cy="-1"
            r={cutaway ? 6 + breathe * 2 : 3.5}
            fill={modeCol}
            fillOpacity={cutaway ? 0.78 : 0.65}
          />
        </g>
      </g>

      {/* Seated Calm Human Figure in front of the gravel bed (centered 244, 210) */}
      <g
        transform={`translate(${(244 + tremorX * 0.4).toFixed(1)}, ${(
          208 +
          (mode === "open" ? -breathe * 1.4 : 0)
        ).toFixed(1)})`}
      >
        {/* Ground cushion shadow */}
        <ellipse
          cx="0"
          cy="22"
          rx="26"
          ry="6"
          fill="#2B241E"
          fillOpacity={0.14}
        />
        {/* Golden poise aura when open */}
        {mode === "open" && (
          <circle
            cx="0"
            cy="-4"
            r={24 + openness * 16 + breathe * 3}
            fill="#F4C75C"
            fillOpacity={0.14 + openness * 0.14}
          />
        )}
        {/* Seated legs (crossed) */}
        <path
          d="M -20,18 Q -10,9 0,14 Q 10,9 20,18 Q 0,24 -20,18 Z"
          fill="#26201B"
        />
        {/* Torso / kimono robe */}
        <path
          d={
            mode === "left"
              ? "M -11,15 C -12,2 -10,-9 -4,-13 L 4,-13 C 10,-9 12,2 11,15 Z"
              : "M -11,15 C -12,0 -8,-12 -4,-16 L 4,-16 C 8,-12 12,0 11,15 Z"
          }
          fill="#2E2721"
        />
        {/* Arms: resting calmly on lap (open), slumped (left), bracing outward (mid) */}
        {mode === "mid" ? (
          <path
            d="M -9,-10 L -22,-2 L -17,4 M 9,-10 L 22,-2 L 17,4"
            fill="none"
            stroke="#26201B"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M -8,-10 Q -14,2 -3,7 M 8,-10 Q 14,2 3,7"
            fill="none"
            stroke="#26201B"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}
        {/* Head */}
        <circle
          cx={mode === "left" ? 1.5 : 0}
          cy={mode === "left" ? -20 : -23}
          r="6.2"
          fill="#26201B"
        />
        {/* Warm heart light inside chest */}
        <circle
          cx="0"
          cy="-4"
          r={mode === "open" ? 3.5 + breathe : 2}
          fill={mode === "open" ? "#FFD86B" : modeCol}
          fillOpacity={mode === "open" ? 0.95 : 0.55}
        />
      </g>
    </g>
  );
}

/**
 * #6 Heaven (Ten): Crystal Wind-Chime Pendulum, Hedonic Peak, & Neighboring Chimes
 */
export function HeavenScene({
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
  const breathe = Math.sin(tick * 2.3) * 0.5 + 0.5;
  const modeCol =
    mode === "open" ? colors.open : mode === "left" ? colors.left : colors.mid;

  // Pendulum swing angle from pivot (240, 62)
  const swingDeg =
    mode === "open"
      ? Math.sin(tick * 1.9) * lerp(26, 16, openness)
      : mode === "mid"
      ? 42 + Math.sin(tick * 16) * (1.2 + tension * 1.5)
      : -24 + Math.sin(tick * 5.2) * (14 + leftWeight * 12);

  const chimeRad = (swingDeg * Math.PI) / 180;
  const chimeLen = 104;
  const bellX = 240 + Math.sin(chimeRad) * chimeLen;
  const bellY = 62 + Math.cos(chimeRad) * chimeLen;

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

      {/* Neighboring Chimes (visible faintly, resonating brightly in open/showField) */}
      {[-120, -72, 72, 120].map((dx, idx) => {
        const res = mode === "open" ? 0.35 + openness * 0.65 : showField ? 0.25 : 0.14;
        const smallSwing =
          mode === "open"
            ? Math.sin(tick * 2.1 + idx * 0.9) * 8 * openness
            : 0;
        const nx = 240 + dx;
        return (
          <g
            key={dx}
            transform={`translate(${nx}, 74) rotate(${smallSwing.toFixed(1)})`}
            opacity={res}
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="52"
              stroke={mode === "open" ? "#C59736" : "#8A7E72"}
              strokeWidth="1.2"
            />
            <path
              d="M -9,52 C -9,42 9,42 9,52 L 11,64 L -11,64 Z"
              fill={mode === "open" ? "#FFE694" : "#E5DFD3"}
              stroke={mode === "open" ? "#B8862D" : "#7A6F63"}
              strokeWidth="1.2"
            />
            {mode === "open" && (
              <circle
                cx="0"
                cy="58"
                r={12 + breathe * 6}
                fill="none"
                stroke="#E5B74B"
                strokeWidth="0.9"
                strokeOpacity={0.45}
              />
            )}
          </g>
        );
      })}

      {/* Wooden Torii Crossbeam Frame */}
      <g>
        <path
          d="M 104,64 Q 240,48 376,64"
          fill="none"
          stroke="#4A3B31"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line x1="138" y1="62" x2="130" y2="236" stroke="#4A3B31" strokeWidth="4" />
        <line x1="342" y1="62" x2="350" y2="236" stroke="#4A3B31" strokeWidth="4" />
      </g>

      {/* Hedonic Adaptation Arc (revealed in Understand cutaway) */}
      {cutaway && (
        <g opacity={0.85}>
          <path
            d="M 146,160 Q 240,210 334,160"
            fill="none"
            stroke="#B8862D"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
          <circle
            cx="240"
            cy="185"
            r="3.5"
            fill="#8D6E48"
          />
          <text
            x="240"
            y="198"
            textAnchor="middle"
            fontSize="7.5"
            fontFamily="var(--font-sans)"
            fontWeight="700"
            fill="#6C5537"
          >
            HEDONIC BASELINE
          </text>
        </g>
      )}

      {/* Main Crystal Chime Pendulum */}
      <g>
        <circle cx="240" cy="62" r="4.5" fill="#B8862D" />
        <line
          x1="240"
          y1="62"
          x2={bellX.toFixed(1)}
          y2={bellY.toFixed(1)}
          stroke={mode === "mid" ? "#C45D3A" : "#5D4E42"}
          strokeWidth={mode === "mid" ? 2.2 : 1.6}
        />

        {/* Crystal Bell & Paper Tanzaku Strip */}
        <g
          transform={`translate(${bellX.toFixed(1)}, ${bellY.toFixed(1)}) rotate(${(
            -swingDeg * 0.65
          ).toFixed(1)}) scale(${zoom.toFixed(3)})`}
        >
          {/* Glow ring */}
          {mode === "open" && (
            <circle
              cx="0"
              cy="6"
              r={26 + breathe * 9}
              fill="#F7CC60"
              fillOpacity={0.22}
            />
          )}
          <path
            d="M -18,12 C -19,-14 19,-14 18,12 L 22,26 L -22,26 Z"
            fill={
              mode === "open"
                ? "#FFF1BD"
                : mode === "mid"
                ? "#FDE5D8"
                : "#E6ECEF"
            }
            fillOpacity={cutaway ? 0.35 : 0.86}
            stroke={mode === "mid" ? "#B85335" : "#B4832E"}
            strokeWidth={cutaway ? 1.4 : 2}
          />
          {/* Crystal Clapper */}
          <circle cx="0" cy="24" r="4" fill={modeCol} />
          {/* Tanzaku slip fluttering underneath */}
          <path
            d={`M -4,28 L 4,28 L ${(5 + Math.sin(tick * 3) * 3).toFixed(1)},56 L ${(
              -3 +
              Math.sin(tick * 3) * 3
            ).toFixed(1)},56 Z`}
            fill={mode === "open" ? "#E8B749" : "#D4C9BA"}
            fillOpacity={0.85}
          />
          {/* Hairline crystal stress fractures when clamped at peak */}
          {mode === "mid" && (
            <path
              d="M -10,-2 L -2,5 L -9,14 M 9,-1 L 4,8 L 12,16"
              fill="none"
              stroke="#B84B31"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          )}
        </g>
      </g>

      {/* Human Figure beneath the pendulum */}
      <g
        transform={`translate(${
          mode === "mid" ? 292 : mode === "left" ? 208 : 240
        }, 224)`}
      >
        <ellipse cx="0" cy="14" rx="22" ry="5" fill="#2B241E" fillOpacity={0.14} />
        {/* Legs */}
        <path
          d="M -5,0 L -8,14 M 5,0 L 8,14"
          stroke="#26201B"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Torso */}
        <path d="M -8,1 L -6,-20 L 6,-20 L 8,1 Z" fill="#2B241E" />
        {/* Arms: clutching/reaching desperately in mid/left; welcoming open in open */}
        {mode === "open" ? (
          <path
            d="M -6,-17 Q -16,-11 -18,-4 M 6,-17 Q 16,-11 18,-4"
            fill="none"
            stroke="#26201B"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M -5,-17 L -10,-36 M 5,-17 L 11,-37"
            fill="none"
            stroke="#26201B"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        )}
        <circle cx="0" cy="-27" r="5.8" fill="#26201B" />
        <circle
          cx="0"
          cy="-11"
          r={mode === "open" ? 3 + breathe : 1.8}
          fill={mode === "open" ? "#FFD86B" : modeCol}
        />
      </g>
    </g>
  );
}

/**
 * #7 Learning (Shomon): Rotating Bamboo Scroll Rings, Studious Figure, & Shoji Doorway
 */
export function LearningScene({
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

  // Shoji door slide aperture (0 = sealed shut, 1 = wide open pouring golden light)
  const doorOpen =
    mode === "open" ? clamp(0.35 + openness * 0.65, 0, 1) : 0.04;
  const doorSlideX = lerp(0, 44, doorOpen);

  // Build projected 3D scroll ring ellipses
  const buildRing = (rx: number, rz: number, speed: number, tilt: number) =>
    Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2 + tick * speed;
      const p = project3D(
        Math.cos(a) * rx,
        Math.sin(a) * tilt,
        Math.sin(a) * rz,
        yaw + 0.25,
        pitch + 0.2,
        zoom
      );
      return `${(198 + p.sx).toFixed(1)},${(156 + p.sy).toFixed(1)}`;
    }).join(" ");

  const spinRate = mode === "mid" ? 0.9 + tension * 0.9 : mode === "open" ? 0.22 : 0.45;
  const outerRing = buildRing(78, 56, spinRate, 14);
  const innerRing = buildRing(54, 38, -spinRate * 1.3, -10);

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

      {/* Golden Threshold Light Beam pouring from the opening Shoji Doorway */}
      {doorOpen > 0.12 && (
        <polygon
          points={`348,88 394,88 450,248 258,248`}
          fill="#F7CC60"
          fillOpacity={doorOpen * 0.26}
        />
      )}

      {/* Shoji Screen Doorway on the right (x: 342..412, y: 78..228) */}
      <g>
        {/* Outer wooden frame */}
        <rect
          x="342"
          y="78"
          width="66"
          height="148"
          fill={doorOpen > 0.2 ? "#FFF4CE" : "#DCD5C7"}
          stroke="#4F4033"
          strokeWidth="2.8"
        />
        {/* Waiting Community Silhouettes visible beyond open doorway */}
        {doorOpen > 0.22 && (
          <g opacity={clamp((doorOpen - 0.15) * 1.1, 0, 0.92)}>
            <circle cx="368" cy="176" r="5" fill="#9A7228" />
            <path d="M 361,222 L 363,183 L 373,183 L 375,222 Z" fill="#9A7228" />
            <circle cx="388" cy="182" r="4.5" fill="#B58531" />
            <path d="M 382,222 L 384,188 L 392,188 L 394,222 Z" fill="#B58531" />
          </g>
        )}
        {/* Sliding Washi Shoji Panel */}
        <g transform={`translate(${doorSlideX.toFixed(1)}, 0)`}>
          <rect
            x="344"
            y="80"
            width="62"
            height="144"
            fill="#F9F5EA"
            fillOpacity={cutaway ? 0.45 : 0.95}
            stroke="#5A4A3C"
            strokeWidth="1.8"
          />
          {/* Shoji lattice bars */}
          {[116, 152, 188].map((ly) => (
            <line
              key={ly}
              x1="344"
              y1={ly}
              x2="406"
              y2={ly}
              stroke="#6E5D4E"
              strokeWidth="1"
            />
          ))}
          <line x1="375" y1="80" x2="375" y2="224" stroke="#6E5D4E" strokeWidth="1" />
        </g>
      </g>

      {/* Concentric 2.5D Rotating Scroll Rings orbiting the scholar */}
      <g>
        <polygon
          points={outerRing}
          fill={mode === "mid" ? "#D6CFC0" : "none"}
          fillOpacity={mode === "mid" && !cutaway ? 0.25 : 0}
          stroke={mode === "open" ? "#C59736" : "#6F6458"}
          strokeWidth={cutaway ? 1.3 : 2}
          strokeDasharray={mode === "open" ? "8 4" : undefined}
        />
        <polygon
          points={innerRing}
          fill="none"
          stroke={mode === "mid" ? "#B35C3E" : mode === "open" ? "#D8AA46" : "#7D8590"}
          strokeWidth={cutaway ? 1.2 : 1.7}
        />

        {/* Floating Scroll Cylinders on the Orbit */}
        {[0, 1, 2, 3].map((idx) => {
          const a = (idx / 4) * Math.PI * 2 + tick * spinRate;
          const p = project3D(
            Math.cos(a) * 74,
            Math.sin(a) * 12,
            Math.sin(a) * 52,
            yaw + 0.25,
            pitch + 0.2,
            zoom
          );
          return (
            <g
              key={idx}
              transform={`translate(${(198 + p.sx).toFixed(1)}, ${(
                156 + p.sy
              ).toFixed(1)})`}
            >
              <rect
                x="-11"
                y="-5"
                width="22"
                height="10"
                rx="3"
                fill={mode === "open" ? "#FFF2C8" : "#EDE6D8"}
                fillOpacity={cutaway ? 0.45 : 0.94}
                stroke={mode === "open" ? "#B8862D" : "#4A4036"}
                strokeWidth="1.2"
              />
              {cutaway && (
                <line
                  x1="-6"
                  y1="0"
                  x2="6"
                  y2="0"
                  stroke="#3C6B5E"
                  strokeWidth="1"
                />
              )}
            </g>
          );
        })}
      </g>

      {/* Studious Sumi-Ink Figure at (198, 206) */}
      <g transform="translate(198, 208)">
        <ellipse cx="0" cy="18" rx="22" ry="5" fill="#2B241E" fillOpacity={0.14} />
        <path d="M -9,14 L -7,-12 L 7,-12 L 9,14 Z" fill="#27211C" />
        {/* Held open sutra scroll */}
        <g
          transform={
            mode === "open"
              ? "translate(15, -4) rotate(-8)"
              : mode === "left"
              ? "translate(0, 6)"
              : "translate(2, -5)"
          }
        >
          <rect
            x="-12"
            y="-5"
            width="24"
            height="10"
            rx="1.5"
            fill="#FFF7DF"
            stroke="#8B6F42"
            strokeWidth="1.3"
          />
        </g>
        {/* Arms */}
        <path
          d={
            mode === "open"
              ? "M -6,-9 L 6,-4 M 6,-9 L 20,-4"
              : "M -6,-9 L -4,1 M 6,-9 L 4,1"
          }
          stroke="#27211C"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle
          cx={mode === "open" ? 2 : 0}
          cy={mode === "left" ? -18 + leftWeight * 2 : -20}
          r="5.8"
          fill="#27211C"
        />
        <circle
          cx="0"
          cy="-4"
          r={mode === "open" ? 3 + breathe : 1.8}
          fill={mode === "open" ? "#FFD86B" : modeCol}
        />
      </g>
    </g>
  );
}
