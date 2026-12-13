import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evolvePath } from "@remotion/paths";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const { fontFamily: SERIF } = loadPlayfair("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});
const { fontFamily: SANS } = loadInter("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});
const { fontFamily: MONO } = loadMono("normal", {
  weights: ["400", "700", "800"],
  subsets: ["latin"],
});

// Strict 4-color Documentary Visual Bible (Chief of Staff Gate #1)
const C = {
  obsidian: "#0B0D10",
  surface: "#12161D",
  paper: "#F2EFE9",
  paperInk: "#171A21",
  crimson: "#E63946",
  amber: "#D4A373",
  muted: "#8B95A5",
  mint: "#34D399",
  line: "rgba(242,239,233,0.10)",
};

export interface BeatWindow {
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface EditorialCaption {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface FourteenDayTrapProps {
  fps: number;
  durationInFrames: number;
  totalSec: number;
  titleStartFrame: number;
  audioFile: string;
  beats: Record<string, BeatWindow>;
  captions: EditorialCaption[];
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const SourceBadge: React.FC<{ label: string; frame: number; start: number }> = ({
  label,
  frame,
  start,
}) => {
  const op = interpolate(frame, [start, start + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        left: 64,
        opacity: op,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "7px 14px",
        background: "rgba(11,13,16,0.82)",
        border: "1px solid rgba(242,239,233,0.16)",
        borderRadius: 6,
        fontFamily: MONO,
        fontSize: 15,
        letterSpacing: "0.08em",
        color: C.amber,
        zIndex: 20,
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: 99,
          background: C.crimson,
          display: "inline-block",
        }}
      />
      {label}
    </div>
  );
};

// Reusable Archival Paper Excerpt Card with Animated Marker Highlighter Sweep
const ArchivalExcerpt: React.FC<{
  docHeader: string;
  title: string;
  beforeText: string;
  highlightText: string;
  afterText: string;
  highlightColor?: string;
  highlightProgress: number;
  rotateDeg?: number;
}> = ({
  docHeader,
  title,
  beforeText,
  highlightText,
  afterText,
  highlightColor = "rgba(230, 57, 70, 0.32)",
  highlightProgress,
  rotateDeg = -2.2,
}) => {
  const pct = Math.round(clamp01(highlightProgress) * 100);
  return (
    <div
      style={{
        width: 680,
        background: C.paper,
        color: C.paperInk,
        padding: "38px 42px",
        borderRadius: 6,
        transform: `rotate(${rotateDeg}deg)`,
        boxShadow: "0 30px 70px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderBottom: "2px solid #171A21",
          paddingBottom: 10,
          marginBottom: 18,
          fontFamily: MONO,
          fontSize: 13,
          letterSpacing: "0.1em",
          color: "#4B5563",
        }}
      >
        <span>{docHeader}</span>
        <span>EXCERPT // ARCHIVE</span>
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: 30,
          fontWeight: 700,
          lineHeight: 1.2,
          marginBottom: 18,
          color: "#0F1115",
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 22,
          lineHeight: 1.6,
          color: "#272C36",
        }}
      >
        {beforeText}{" "}
        <span
          style={{
            position: "relative",
            fontWeight: 700,
            color: "#0B0D10",
            backgroundImage: `linear-gradient(90deg, ${highlightColor} ${pct}%, transparent ${pct}%)`,
            padding: "2px 6px",
            borderRadius: 3,
          }}
        >
          {highlightText}
        </span>{" "}
        {afterText}
      </div>
    </div>
  );
};

// ============================================================================
// SCENE 1 (f0 -> f512): Immediate Frame-1 Fake 40% Off Autopsy ($59 -> $99 -> $59.40)
// ============================================================================
const Scene1FakeDiscount: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const driftScale = interpolate(frame, [0, 512], [1.0, 1.045]);
  const driftX = interpolate(frame, [0, 512], [0, -16]);

  // Price timeline:
  // f0..130: $59.00 flat
  // f133..255: quietly climbs $59.00 -> $99.00
  // f268: heavy crimson 40% OFF stamp slams down with camera shake -> drops to $59.40!
  const inflateP = interpolate(frame, [133, 252], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const stampSpring = spring({
    frame: frame - 266,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.9 },
  });
  const stamped = frame >= 266;
  const dropP = interpolate(frame, [270, 325], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Damped camera shake on stamp impact
  const shakeDecay = stamped ? Math.exp(-(frame - 266) * 0.25) : 0;
  const shakeX = stamped ? Math.sin((frame - 266) * 2.4) * 7 * shakeDecay : 0;
  const shakeY = stamped ? Math.cos((frame - 266) * 3.1) * 5 * shakeDecay : 0;

  const displayPrice = stamped
    ? 99.0 - 39.6 * dropP
    : 59.0 + 40.0 * inflateP;

  // SVG 30-day price-history path (x: 60..760, y: 340=$40 .. 80=$110)
  // $59 => y=269, $99 => y=120, $59.40 => y=267
  const linePath = "M 60 269 L 280 269 L 470 120 L 530 120 L 560 267 L 750 267";
  const pathProgress = interpolate(
    frame,
    [10, 130, 255, 270, 340, 460],
    [0.02, 0.34, 0.68, 0.75, 0.92, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const evolved = evolvePath(pathProgress, linePath);

  const proofOp = interpolate(frame, [385, 408], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        perspective: 1400,
        transform: `translate(${driftX + shakeX}px, ${shakeY}px) scale(${driftScale})`,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 56,
        padding: "0 86px 70px",
      }}
    >
      {/* Left: Realistic macOS E-Commerce Browser Card */}
      <div
        style={{
          width: 680,
          background: "#131720",
          borderRadius: 14,
          border: "1px solid rgba(242,239,233,0.14)",
          boxShadow: "0 36px 90px rgba(0,0,0,0.7)",
          transform: "rotateY(6deg) rotateX(2deg)",
          overflow: "hidden",
        }}
      >
        {/* macOS Chrome Bar */}
        <div
          style={{
            height: 42,
            background: "#1A1F2B",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            gap: 8,
          }}
        >
          <span style={{ width: 11, height: 11, borderRadius: 99, background: "#FF5F56" }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, background: "#FFBD2E" }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, background: "#27C93F" }} />
          <div
            style={{
              marginLeft: 16,
              flex: 1,
              height: 24,
              borderRadius: 6,
              background: "rgba(0,0,0,0.35)",
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              fontFamily: MONO,
              fontSize: 13,
              color: C.muted,
            }}
          >
            nordic-atelier.shop/winter-parka-wool
          </div>
        </div>

        {/* Product Content */}
        <div style={{ padding: 34, position: "relative" }}>
          <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
            {/* Editorial Coat Illustration */}
            <div
              style={{
                width: 220,
                height: 270,
                borderRadius: 10,
                background: "linear-gradient(155deg, #1E2533 0%, #0E1117 100%)",
                border: "1px solid rgba(242,239,233,0.10)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <svg width="150" height="200" viewBox="0 0 150 200" fill="none">
                <path
                  d="M48 22 L75 34 L102 22 L126 52 L114 176 L36 176 L24 52 Z"
                  fill="#2A3346"
                  stroke="#D4A373"
                  strokeWidth="2"
                />
                <path d="M75 34 L75 176" stroke="rgba(242,239,233,0.35)" strokeWidth="2" />
                <path d="M52 24 L75 68 L98 24" stroke="#F2EFE9" strokeWidth="2" fill="none" />
                <rect x="46" y="112" width="18" height="26" rx="3" stroke="rgba(242,239,233,0.35)" strokeWidth="1.5" />
                <rect x="86" y="112" width="18" height="26" rx="3" stroke="rgba(242,239,233,0.35)" strokeWidth="1.5" />
              </svg>
              {stamped && (
                <div
                  style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    background: C.crimson,
                    color: "#FFF",
                    fontFamily: MONO,
                    fontWeight: 800,
                    fontSize: 22,
                    padding: "8px 14px",
                    borderRadius: 6,
                    transform: `rotate(-8deg) scale(${interpolate(stampSpring, [0, 1], [2.4, 1])})`,
                    opacity: clamp01(stampSpring * 1.4),
                    boxShadow: "0 12px 30px rgba(230,57,70,0.55)",
                  }}
                >
                  40% OFF
                </div>
              )}
            </div>

            {/* Product Pricing Column */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 13,
                  letterSpacing: "0.12em",
                  color: C.amber,
                  marginBottom: 8,
                }}
              >
                {frame < 133 ? "NOVEMBER 14" : frame < 266 ? "DECEMBER 05 (PRE-SALE)" : "DECEMBER 11 (HOLIDAY SALE)"}
              </div>
              <div
                style={{
                  fontFamily: SERIF,
                  fontSize: 32,
                  fontWeight: 700,
                  color: C.paper,
                  lineHeight: 1.15,
                  marginBottom: 18,
                }}
              >
                Wool Winter Parka
              </div>

              {stamped && (
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 24,
                    color: C.muted,
                    textDecoration: "line-through",
                    textDecorationColor: C.crimson,
                    textDecorationThickness: 3,
                    marginBottom: 4,
                  }}
                >
                  $99.00
                </div>
              )}
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 64,
                  fontWeight: 800,
                  color: stamped ? C.crimson : inflateP > 0.15 ? C.amber : C.paper,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.0,
                }}
              >
                ${displayPrice.toFixed(2)}
              </div>

              <div
                style={{
                  marginTop: 22,
                  padding: "13px 20px",
                  borderRadius: 8,
                  background: stamped ? C.crimson : "#252C3A",
                  color: "#FFF",
                  fontFamily: SANS,
                  fontWeight: 700,
                  fontSize: 16,
                  textAlign: "center",
                  letterSpacing: "0.04em",
                }}
              >
                {stamped ? "CLAIM HOLIDAY DEAL →" : "ADD TO BAG"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Animated 30-Day Price History Graph */}
      <div
        style={{
          width: 820,
          background: "rgba(18,22,29,0.88)",
          border: "1px solid rgba(242,239,233,0.12)",
          borderRadius: 14,
          padding: "28px 30px",
          transform: "rotateY(-4deg)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.65)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <span style={{ fontFamily: MONO, fontSize: 14, letterSpacing: "0.1em", color: C.amber }}>
            30-DAY PRICE HISTORY AUDIT
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 14,
              color: stamped ? C.crimson : C.muted,
              fontWeight: 700,
            }}
          >
            {stamped ? "ANCHOR INFLATION DETECTED" : "TRACKING BASELINE"}
          </span>
        </div>

        <svg width="760" height="390" viewBox="0 0 780 390">
          {/* Grid Lines */}
          {[120, 195, 269, 340].map((y, idx) => (
            <g key={y}>
              <line x1="60" y1={y} x2="750" y2={y} stroke="rgba(242,239,233,0.09)" strokeWidth="1" />
              <text x="10" y={y + 5} fill={C.muted} fontFamily={MONO} fontSize="14">
                {["$99", "$79", "$59", "$40"][idx]}
              </text>
            </g>
          ))}

          {/* November Baseline Proof Dashed Line */}
          <line
            x1="60"
            y1="269"
            x2="750"
            y2="269"
            stroke={C.amber}
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity={0.55}
          />

          {/* Animated Price Curve */}
          <path
            d={linePath}
            fill="none"
            stroke={stamped ? C.crimson : C.amber}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
          />

          {/* Peak Callout ($99) */}
          {frame >= 245 && (
            <g>
              <circle cx="470" cy="120" r="8" fill={C.amber} />
              <text x="412" y="96" fill={C.amber} fontFamily={MONO} fontWeight="700" fontSize="18">
                INFLATED: $99.00
              </text>
            </g>
          )}

          {/* Proof Callout (+$0.40 higher than November!) */}
          {frame >= 385 && (
            <g opacity={proofOp}>
              <circle cx="655" cy="267" r="9" fill={C.crimson} />
              <rect x="458" y="294" width="290" height="44" rx="6" fill="rgba(230,57,70,0.2)" stroke={C.crimson} strokeWidth="2" />
              <text x="476" y="322" fill={C.paper} fontFamily={MONO} fontWeight="700" fontSize="16">
                $59.40 (+$0.40 VS. NOV)
              </text>
            </g>
          )}

          {/* X-axis dates */}
          <text x="60" y="372" fill={C.muted} fontFamily={MONO} fontSize="14">NOV 12</text>
          <text x="260" y="372" fill={C.muted} fontFamily={MONO} fontSize="14">NOV 28</text>
          <text x="450" y="372" fill={C.muted} fontFamily={MONO} fontSize="14">DEC 05</text>
          <text x="680" y="372" fill={C.crimson} fontFamily={MONO} fontWeight="700" fontSize="14">DEC 11</text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 2 (f512 -> f752): Shipping Cutoff Compression + Cognitive Bandwidth Drain + 5 Toggles
// ============================================================================
const Scene2PanicWindow: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const local = frame - 512;
  const drift = interpolate(local, [0, 240], [1.0, 1.05]);
  const wallCompress = interpolate(local, [0, 120], [0, 220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const bandwidth = Math.round(
    interpolate(local, [10, 120], [100, 28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const switches = ["ANCHOR", "URGENCY", "DECOY", "BNPL", "SCARCITY"];

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${drift})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
        padding: "0 110px 80px",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: "0.18em", color: C.crimson, marginBottom: 10 }}>
          TWO WEEKS BEFORE CHRISTMAS  •  TIME-SCARCITY SHIFT
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 54, fontWeight: 700, color: C.paper }}>
          Shipping Deadlines Close In. Skepticism Drops.
        </div>
      </div>

      {/* Compressing Deadline Bar */}
      <div
        style={{
          width: 1320,
          height: 110,
          background: C.surface,
          border: "1px solid rgba(242,239,233,0.14)",
          borderRadius: 12,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 40px",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: wallCompress,
            background: "linear-gradient(90deg, rgba(230,57,70,0.45), rgba(230,57,70,0.08))",
            borderRight: `3px solid ${C.crimson}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: wallCompress,
            background: "linear-gradient(270deg, rgba(230,57,70,0.45), rgba(230,57,70,0.08))",
            borderLeft: `3px solid ${C.crimson}`,
          }}
        />
        <span style={{ fontFamily: MONO, fontSize: 22, color: C.muted, zIndex: 2 }}>DEC 11</span>
        <span style={{ fontFamily: MONO, fontSize: 28, fontWeight: 800, color: C.crimson, zIndex: 2 }}>
          14-DAY SHIPPING CUTOFF WINDOW
        </span>
        <span style={{ fontFamily: MONO, fontSize: 22, color: C.muted, zIndex: 2 }}>DEC 24</span>
      </div>

      {/* Bandwidth Meter + 5 Cascade Switches */}
      <div style={{ display: "flex", gap: 40, width: 1320 }}>
        <div
          style={{
            flex: 1,
            background: C.surface,
            border: "1px solid rgba(242,239,233,0.12)",
            borderRadius: 12,
            padding: "24px 30px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 16, marginBottom: 14 }}>
            <span style={{ color: C.muted }}>PRICE-COMPARISON SKEPTICISM</span>
            <span style={{ color: bandwidth < 50 ? C.crimson : C.amber, fontWeight: 800 }}>{bandwidth}%</span>
          </div>
          <div style={{ height: 20, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div
              style={{
                width: `${bandwidth}%`,
                height: "100%",
                background: bandwidth < 50 ? C.crimson : C.amber,
                borderRadius: 99,
              }}
            />
          </div>
        </div>

        <div
          style={{
            flex: 1.4,
            background: C.surface,
            border: "1px solid rgba(242,239,233,0.12)",
            borderRadius: 12,
            padding: "20px 26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {switches.map((sw, idx) => {
            const on = local >= 95 + idx * 14;
            const s = spring({ frame: local - (95 + idx * 14), fps, config: { damping: 14, stiffness: 220 } });
            return (
              <div key={sw} style={{ textAlign: "center" }}>
                <div
                  style={{
                    width: 66,
                    height: 36,
                    borderRadius: 99,
                    background: on ? C.crimson : "#252B36",
                    padding: 4,
                    margin: "0 auto 8px",
                    boxShadow: on ? "0 0 22px rgba(230,57,70,0.6)" : "none",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 99,
                      background: C.paper,
                      transform: `translateX(${on ? Math.round(30 * clamp01(s)) : 0}px)`,
                    }}
                  />
                </div>
                <div style={{ fontFamily: MONO, fontSize: 12, color: on ? C.paper : C.muted, fontWeight: 700 }}>
                  {sw}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 3 (f752 -> f1060): Resetting 14:00 Countdown + Refresh Click + Z-Push DevTools
// ============================================================================
const Scene3FakeTimer: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const local = frame - 752;
  // Refresh happens at local = 148 (f900)
  const refreshed = local >= 148;
  const secondsLeft = refreshed
    ? Math.max(838, 840 - Math.floor((local - 148) / 28))
    : Math.max(835, 840 - Math.floor(local / 28));
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  // Cursor moves smoothly to refresh button (x=156, y=24 inside browser)
  const curP = interpolate(local, [110, 145], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const curX = interpolate(curP, [0, 1], [620, 134]);
  const curY = interpolate(curP, [0, 1], [310, 26]);
  const flashOp = local >= 148 && local <= 154 ? interpolate(local, [148, 154], [0.75, 0]) : 0;

  // 3D Z-Axis Push-Through into DevTools at local >= 195 (f947)
  const devP = spring({ frame: local - 195, fps, config: { damping: 16, stiffness: 110 } });
  const browserShiftX = interpolate(devP, [0, 1], [0, -290]);
  const browserRotY = interpolate(devP, [0, 1], [0, 16]);
  const devOp = clamp01(devP * 1.4);

  return (
    <AbsoluteFill
      style={{
        perspective: 1400,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: 70,
      }}
    >
      {/* Main Browser Window */}
      <div
        style={{
          width: 1020,
          background: "#141821",
          borderRadius: 14,
          border: "1px solid rgba(242,239,233,0.16)",
          boxShadow: "0 40px 100px rgba(0,0,0,0.75)",
          transform: `translateX(${browserShiftX}px) rotateY(${browserRotY}deg) scale(${interpolate(local, [0, 308], [0.98, 1.03])})`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Browser Chrome with Refresh Button */}
        <div
          style={{
            height: 52,
            background: "#1C2230",
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            gap: 14,
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 99, background: "#FF5F56" }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, background: "#FFBD2E" }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, background: "#27C93F" }} />
          {/* Refresh Button */}
          <div
            style={{
              marginLeft: 18,
              width: 32,
              height: 32,
              borderRadius: 8,
              background: local >= 145 && local <= 158 ? "rgba(230,57,70,0.35)" : "rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontSize: 18,
              color: C.paper,
            }}
          >
            ↻
          </div>
          <div
            style={{
              flex: 1,
              height: 30,
              borderRadius: 6,
              background: "rgba(0,0,0,0.35)",
              display: "flex",
              alignItems: "center",
              padding: "0 14px",
              fontFamily: MONO,
              fontSize: 14,
              color: C.muted,
            }}
          >
            https://holiday-flash-deals.store/checkout
          </div>
        </div>

        {/* Urgency Banner */}
        <div style={{ padding: "54px 60px", textAlign: "center" }}>
          <div
            style={{
              display: "inline-block",
              padding: "8px 18px",
              borderRadius: 99,
              background: "rgba(230,57,70,0.18)",
              border: `1px solid ${C.crimson}`,
              fontFamily: MONO,
              fontSize: 15,
              color: C.crimson,
              letterSpacing: "0.1em",
              marginBottom: 22,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 9, height: 9, borderRadius: 99, background: C.crimson, display: "inline-block" }} />
              19 SHOPPERS VIEWING THIS RIGHT NOW
            </span>
          </div>
          <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, color: C.paper, marginBottom: 14 }}>
            HOLIDAY OFFER EXPIRES IN:
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 118,
              fontWeight: 800,
              color: C.crimson,
              letterSpacing: "0.04em",
              textShadow: "0 0 40px rgba(230,57,70,0.45)",
            }}
          >
            00:{mm}:{ss}
          </div>
          {refreshed && (
            <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 18, color: C.amber }}>
              ↻ PAGE RELOADED — TIMER RESET TO 00:14:00
            </div>
          )}
        </div>

        {/* Animated Cursor + Click Ripple */}
        {local >= 105 && local <= 190 && (
          <div
            style={{
              position: "absolute",
              left: curX,
              top: curY,
              pointerEvents: "none",
              zIndex: 10,
            }}
          >
            {local >= 145 && local <= 165 && (
              <div
                style={{
                  position: "absolute",
                  left: -18,
                  top: -18,
                  width: 36,
                  height: 36,
                  borderRadius: 99,
                  border: `3px solid ${C.amber}`,
                  transform: `scale(${interpolate(local, [145, 165], [0.4, 2.2])})`,
                  opacity: interpolate(local, [145, 165], [1, 0]),
                }}
              />
            )}
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#FFF" stroke="#000" strokeWidth="1.5">
              <path d="M4 2 L4 20 L9.5 14.5 L14 22 L16.8 20.6 L12.3 13.2 L19.5 13.2 Z" />
            </svg>
          </div>
        )}

        {/* White Reload Flash */}
        {flashOp > 0 && (
          <div style={{ position: "absolute", inset: 0, background: "#FFF", opacity: flashOp }} />
        )}
      </div>

      {/* DevTools Inspector Sliding Out in 3D Parallax */}
      {local >= 195 && (
        <div
          style={{
            position: "absolute",
            right: 92,
            width: 640,
            background: "#0D1117",
            border: `1px solid ${C.crimson}`,
            borderRadius: 12,
            padding: "26px 30px",
            opacity: devOp,
            transform: `translateX(${interpolate(devP, [0, 1], [140, 0])}px) rotateY(-8deg)`,
            boxShadow: "0 30px 90px rgba(0,0,0,0.85)",
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 13, color: C.muted, marginBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 10 }}>
            DEVTOOLS // urgency-banner.min.js
          </div>
          <pre
            style={{
              fontFamily: MONO,
              fontSize: 20,
              lineHeight: 1.65,
              color: "#E2E8F0",
              margin: 0,
            }}
          >
            <span style={{ color: "#8B95A5" }}>{"// Fake urgency loop"}</span>
            {"\n"}
            <span style={{ color: C.paper }}>window</span>.addEventListener(
            <span style={{ color: C.amber }}>'load'</span>, () =&gt; {"{\n"}
            {"  "}let timer = <span style={{ color: C.amber }}>840</span>;{" "}
            <span style={{ color: "#8B95A5" }}>// 14:00</span>
            {"\n  "}
            <span
              style={{
                background: "rgba(230,57,70,0.32)",
                color: "#FFF",
                padding: "2px 6px",
                borderRadius: 4,
              }}
            >
              resetCountdown(timer);
            </span>
            {"\n}"});
          </pre>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 4 (f1060 -> f1326): Archival EU CPC Report Excerpt + 20x20 Dot-Matrix Grid
// ============================================================================
const Scene4EuAudit: React.FC<{ frame: number }> = ({ frame }) => {
  const local = frame - 1060;
  const drift = interpolate(local, [0, 266], [1.0, 1.04]);
  const hlP = interpolate(local, [35, 115], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const litCount = Math.round(
    interpolate(local, [25, 130], [0, 148], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })
  );

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${drift})`,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 64,
        padding: "0 90px 70px",
      }}
    >
      <SourceBadge label="SOURCE: EUROPEAN COMMISSION CPC SWEEP (2023)" frame={frame} start={1064} />

      <ArchivalExcerpt
        docHeader="EUROPEAN COMMISSION • CPC NETWORK"
        title="Dark Patterns Retail Sweep (399 Websites)"
        beforeText="Authorities inspected 399 online retail shops across Europe and found that"
        highlightText="148 stores (37%) deployed manipulative dark patterns"
        afterText="including fake countdown timers, hidden delivery fees, and deceptive scarcity prompts."
        highlightColor="rgba(230,57,70,0.34)"
        highlightProgress={hlP}
      />

      {/* 20x20 Store Dot Matrix */}
      <div
        style={{
          width: 680,
          background: C.surface,
          border: "1px solid rgba(242,239,233,0.12)",
          borderRadius: 14,
          padding: "28px 34px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
          <span style={{ fontFamily: MONO, fontSize: 15, color: C.muted }}>399 AUDITED RETAILERS</span>
          <span style={{ fontFamily: MONO, fontSize: 38, fontWeight: 800, color: C.crimson }}>
            {Math.round((litCount / 399) * 100)}% CAUGHT
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 9 }}>
          {Array.from({ length: 400 }).map((_, idx) => {
            const active = idx < litCount;
            return (
              <div
                key={idx}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 4,
                  background: active ? C.crimson : "rgba(242,239,233,0.12)",
                  boxShadow: active ? "0 0 8px rgba(230,57,70,0.55)" : "none",
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 5 (f1326 -> f1566): BNPL Shadow-Fade Checkout ($96 recedes -> 4 x $24 glows)
// ============================================================================
const Scene5Bnpl: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const local = frame - 1326;
  const splitP = spring({ frame: local - 55, fps, config: { damping: 14, stiffness: 120 } });
  const totalOpacity = interpolate(splitP, [0, 1], [1, 0.16]);
  const totalBlur = interpolate(splitP, [0, 1], [0, 3.5]);
  const pillScale = interpolate(splitP, [0, 1], [0.82, 1.08]);

  return (
    <AbsoluteFill
      style={{
        perspective: 1400,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: 70,
        transform: `scale(${interpolate(local, [0, 240], [0.99, 1.03])})`,
      }}
    >
      <div
        style={{
          width: 920,
          background: "#131720",
          borderRadius: 18,
          border: "1px solid rgba(242,239,233,0.14)",
          padding: "52px 64px",
          boxShadow: "0 40px 100px rgba(0,0,0,0.75)",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: "0.14em", color: C.muted, marginBottom: 16 }}>
          EXPRESS CHECKOUT  •  ORDER TOTAL
        </div>

        {/* Real $96 Total Fading Into Shadow */}
        <div
          style={{
            opacity: totalOpacity,
            filter: `blur(${totalBlur}px)`,
            transform: `scale(${interpolate(splitP, [0, 1], [1, 0.86])})`,
            marginBottom: 34,
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 88, fontWeight: 800, color: C.paper }}>$96.00</div>
          <div style={{ fontFamily: SANS, fontSize: 18, color: C.muted }}>Pay in full today</div>
        </div>

        {/* Glowing BNPL Button Expanding Front-and-Center */}
        <div
          style={{
            display: "inline-block",
            padding: "28px 54px",
            borderRadius: 16,
            background: "linear-gradient(135deg, #F2EFE9 0%, #E7D7C1 100%)",
            color: "#0B0D10",
            transform: `scale(${pillScale})`,
            boxShadow: `0 0 ${Math.round(50 * splitP)}px rgba(212,163,115,0.45), 0 22px 50px rgba(0,0,0,0.6)`,
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, letterSpacing: "0.12em", color: "#4B5563", marginBottom: 6 }}>
            BUY NOW, PAY LATER  •  0% TODAY
          </div>
          <div style={{ fontFamily: MONO, fontSize: 54, fontWeight: 800, color: "#0B0D10" }}>
            4 × $24.00
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 6 (f1566 -> f1804): Anterior Insula Brain + ECG Pain-of-Paying Flatline
// ============================================================================
const Scene6NeuroFlatline: React.FC<{ frame: number }> = ({ frame }) => {
  const local = frame - 1566;
  const flatP = interpolate(local, [120, 155], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const insulaGlow = 1 - flatP;

  // Generate live scrolling ECG points that collapse into a flatline
  const pts: string[] = [];
  for (let x = 0; x <= 760; x += 6) {
    const phase = (x + local * 10) % 140;
    let spike = 0;
    if (phase > 55 && phase < 65) spike = -22;
    else if (phase >= 65 && phase < 73) spike = 78;
    else if (phase >= 73 && phase < 82) spike = -44;
    const amp = spike * (1 - flatP);
    pts.push(`${x},${120 - amp}`);
  }

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 70,
        padding: "0 90px 70px",
        transform: `scale(${interpolate(local, [0, 238], [1.0, 1.04])})`,
      }}
    >
      <SourceBadge label="SOURCE: KNUTSON ET AL., NEURON (fMRI PAIN OF PAYING)" frame={frame} start={1571} />

      {/* Detailed Anatomical Sagittal Wireframe Brain */}
      <div style={{ width: 540, textAlign: "center" }}>
        <svg width="480" height="400" viewBox="0 0 480 400" fill="none">
          {/* Subtle Concentric fMRI Scan Rings */}
          <circle cx="235" cy="185" r="158" stroke="rgba(242,239,233,0.06)" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="235" cy="185" r="112" stroke="rgba(242,239,233,0.08)" strokeWidth="1" />
          {/* Cerebrum Outer Contour (Frontal, Parietal, Occipital, Temporal Lobes) */}
          <path
            d="M118 228 C92 212 84 176 96 142 C108 106 142 78 188 68 C236 58 296 66 340 94 C378 118 398 158 392 198 C386 234 358 258 326 264 C308 267 290 264 276 268 C258 273 246 292 246 318 C246 334 236 344 224 344 C212 344 204 332 204 314 C204 286 196 266 178 260 C154 252 136 240 118 228 Z"
            stroke="rgba(242,239,233,0.62)"
            strokeWidth="2.8"
            fill="rgba(242,239,233,0.04)"
          />
          {/* Cerebellum Lobe */}
          <path
            d="M276 266 C306 262 342 268 354 290 C362 306 348 326 320 330 C292 334 268 318 262 296"
            stroke="rgba(242,239,233,0.42)"
            strokeWidth="2.2"
            fill="rgba(242,239,233,0.03)"
          />
          <path d="M278 286 C302 284 328 288 344 296" stroke="rgba(242,239,233,0.22)" strokeWidth="1.4" />
          <path d="M274 302 C298 302 322 306 338 312" stroke="rgba(242,239,233,0.22)" strokeWidth="1.4" />
          {/* Cortical Sulci / Gyri Folds */}
          <path d="M138 148 C166 124 204 122 232 142 C256 158 286 152 316 130" stroke="rgba(242,239,233,0.26)" strokeWidth="2" />
          <path d="M126 188 C154 170 188 172 214 190 C244 210 288 212 334 190" stroke="rgba(242,239,233,0.26)" strokeWidth="2" />
          <path d="M220 74 C228 104 246 124 266 138" stroke="rgba(242,239,233,0.22)" strokeWidth="1.8" />
          <path d="M292 84 C290 112 302 138 326 156" stroke="rgba(242,239,233,0.22)" strokeWidth="1.8" />
          <path d="M162 228 C192 222 222 230 248 244" stroke="rgba(242,239,233,0.22)" strokeWidth="1.8" />
          {/* Anterior Insula Highlight & Crosshair */}
          <circle cx="212" cy="186" r={36 + insulaGlow * 18} fill={`rgba(230,57,70,${0.34 * insulaGlow})`} />
          <circle cx="212" cy="186" r="22" stroke={flatP > 0.7 ? "#64748B" : C.crimson} strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="212" cy="186" r="11" fill={flatP > 0.7 ? "#475569" : C.crimson} />
          <line x1="212" y1="156" x2="212" y2="216" stroke={flatP > 0.7 ? "rgba(100,116,139,0.5)" : "rgba(230,57,70,0.6)"} strokeWidth="1" />
          <line x1="182" y1="186" x2="242" y2="186" stroke={flatP > 0.7 ? "rgba(100,116,139,0.5)" : "rgba(230,57,70,0.6)"} strokeWidth="1" />
          <text x="118" y="384" fill={flatP > 0.7 ? C.muted : C.crimson} fontFamily={MONO} fontSize="16" fontWeight="700">
            ANTERIOR INSULA: {flatP > 0.7 ? "SUPPRESSED" : "LOSS ALARM ACTIVE"}
          </text>
        </svg>
      </div>

      {/* Live ECG Pain-of-Paying Monitor with Oscilloscope Grid */}
      <div
        style={{
          width: 820,
          background: C.surface,
          border: `1px solid ${flatP > 0.7 ? "rgba(242,239,233,0.14)" : C.crimson}`,
          borderRadius: 14,
          padding: "28px 30px",
          boxShadow: "0 30px 70px rgba(0,0,0,0.65)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 15, marginBottom: 16 }}>
          <span style={{ color: C.muted }}>NEURAL PAIN-OF-PAYING SIGNAL</span>
          <span style={{ color: flatP > 0.7 ? C.muted : C.crimson, fontWeight: 800 }}>
            {flatP > 0.7 ? "FLATLINE (4 × $24)" : "ALERT ($96 FULL PAY)"}
          </span>
        </div>
        <svg width="760" height="240" viewBox="0 0 760 240">
          {[40, 80, 120, 160, 200].map((y) => (
            <line key={y} x1="0" y1={y} x2="760" y2={y} stroke="rgba(242,239,233,0.06)" strokeWidth="1" />
          ))}
          {[120, 240, 360, 480, 600, 720].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="240" stroke="rgba(242,239,233,0.05)" strokeWidth="1" />
          ))}
          <line x1="0" y1="120" x2="760" y2="120" stroke="rgba(242,239,233,0.16)" strokeDasharray="5 5" />
          <polyline
            points={pts.join(" ")}
            fill="none"
            stroke={flatP > 0.7 ? "#64748B" : C.crimson}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 7 (f1804 -> f1981): Harvard Business School Excerpt + +20% Spending Curve
// ============================================================================
const Scene7HbsStudy: React.FC<{ frame: number }> = ({ frame }) => {
  const local = frame - 1804;
  const hlP = interpolate(local, [25, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const curvePath = "M 50 240 L 260 240 L 315 110 L 690 102";
  const ev = evolvePath(
    interpolate(local, [10, 120], [0.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    curvePath
  );

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 64,
        padding: "0 90px 70px",
        transform: `scale(${interpolate(local, [0, 177], [1.0, 1.04])})`,
      }}
    >
      <SourceBadge label="SOURCE: HARVARD BUSINESS SCHOOL (DI MAGGIO ET AL., 2022)" frame={frame} start={1809} />

      <ArchivalExcerpt
        docHeader="HARVARD BUSINESS SCHOOL • WORKING PAPER"
        title="Buy Now, Pay (Pain?) Later"
        beforeText="Tracking transaction-level consumer accounts, researchers documented a"
        highlightText="permanent ~20%+ increase in retail spending"
        afterText="following BNPL adoption, accompanied by lower checking balances and higher overdraft exposure."
        highlightColor="rgba(212,163,115,0.45)"
        highlightProgress={hlP}
        rotateDeg={-1.8}
      />

      <div
        style={{
          width: 740,
          background: C.surface,
          border: "1px solid rgba(242,239,233,0.12)",
          borderRadius: 14,
          padding: "28px 30px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 15, marginBottom: 10 }}>
          <span style={{ color: C.muted }}>WEEKLY RETAIL SPEND</span>
          <span style={{ color: C.crimson, fontWeight: 800 }}>+20% PERMANENT LIFT</span>
        </div>
        <svg width="700" height="320" viewBox="0 0 720 320">
          <line x1="275" y1="30" x2="275" y2="280" stroke={C.amber} strokeDasharray="6 6" strokeWidth="2" />
          <text x="286" y="52" fill={C.amber} fontFamily={MONO} fontSize="14">BNPL ACTIVATED</text>
          <path
            d={curvePath}
            fill="none"
            stroke={C.crimson}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={ev.strokeDasharray}
            strokeDashoffset={ev.strokeDashoffset}
          />
          <text x="55" y="272" fill={C.muted} fontFamily={MONO} fontSize="14">PRE-BNPL BASELINE</text>
          <text x="480" y="88" fill={C.crimson} fontFamily={MONO} fontWeight="800" fontSize="22">+20% SUSTAINED</text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 8 (f1981 -> f2214): 3D Perspective January Credit Statement Cascade
// ============================================================================
const Scene8JanuaryDebt: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const local = frame - 1981;
  const rows = [
    ["DEC 12 • WINTER PARKA (1/4)", "-$24.00"],
    ["DEC 14 • GIFT BUNDLE (1/4)", "-$24.75"],
    ["DEC 16 • EXPRESS SHIPPING", "-$19.99"],
    ["DEC 19 • LAST-MINUTE TECH", "-$189.00"],
    ["DEC 22 • HOLIDAY DINNER", "-$142.50"],
  ];
  const debtCounter = Math.round(
    interpolate(local, [25, 130], [96, 1181], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );

  return (
    <AbsoluteFill
      style={{
        perspective: 1400,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 72,
        padding: "0 100px 70px",
        transform: `scale(${interpolate(local, [0, 233], [0.99, 1.035])})`,
      }}
    >
      <SourceBadge label="SOURCE: LENDINGTREE HOLIDAY DEBT SURVEY (2024)" frame={frame} start={1986} />

      {/* 3D Tilted Statement Paper */}
      <div
        style={{
          width: 720,
          background: C.paper,
          color: C.paperInk,
          borderRadius: 8,
          padding: "36px 40px",
          transform: "rotateY(10deg) rotateX(4deg)",
          boxShadow: "0 36px 90px rgba(0,0,0,0.75)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #171A21", paddingBottom: 12, marginBottom: 20, fontFamily: MONO, fontSize: 14 }}>
          <span style={{ fontWeight: 700 }}>JANUARY CREDIT STATEMENT</span>
          <span style={{ color: C.crimson, fontWeight: 800 }}>PAYMENT DUE: JAN 15</span>
        </div>
        {rows.map(([lbl, amt], i) => {
          const s = spring({ frame: local - i * 10, fps, config: { damping: 16, stiffness: 150 } });
          return (
            <div
              key={lbl}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "13px 0",
                borderBottom: "1px solid rgba(23,26,33,0.12)",
                fontFamily: MONO,
                fontSize: 18,
                opacity: clamp01(s),
                transform: `translateY(${interpolate(s, [0, 1], [16, 0])}px)`,
              }}
            >
              <span>{lbl}</span>
              <span style={{ color: C.crimson, fontWeight: 700 }}>{amt}</span>
            </div>
          );
        })}
      </div>

      {/* Big Shock Numbers */}
      <div style={{ width: 520 }}>
        <div style={{ fontFamily: MONO, fontSize: 16, color: C.amber, letterSpacing: "0.14em", marginBottom: 10 }}>
          THE JANUARY AMBUSH
        </div>
        <div style={{ fontFamily: MONO, fontSize: 112, fontWeight: 800, color: C.crimson, lineHeight: 1.0 }}>
          36%
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 34, color: C.paper, marginBottom: 26 }}>
          of holiday shoppers wake up in debt
        </div>
        <div
          style={{
            padding: "20px 26px",
            background: "rgba(230,57,70,0.14)",
            border: `1px solid ${C.crimson}`,
            borderRadius: 10,
            fontFamily: MONO,
          }}
        >
          <div style={{ fontSize: 14, color: C.muted, marginBottom: 6 }}>AVERAGE HOLIDAY DEBT CARRIED</div>
          <div style={{ fontSize: 54, fontWeight: 800, color: C.paper }}>-${debtCounter.toLocaleString()}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 9 (f2214 -> f2511): 5-Trap Blueprints + REDACTED 3-Step Checkout Firewall
// ============================================================================
const Scene9OpenLoopFirewall: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const local = frame - 2214;
  const traps = [
    ["01", "FAKE ANCHOR"],
    ["02", "RESET TIMER"],
    ["03", "DECOY TIER"],
    ["04", "FREE SHIPPING"],
    ["05", "BNPL CREDIT"],
  ];
  const firewallP = spring({ frame: local - 135, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 42,
        padding: "0 90px 70px",
        transform: `scale(${interpolate(local, [0, 297], [1.0, 1.03])})`,
      }}
    >
      {/* 5 Blueprint Cards */}
      <div style={{ display: "flex", gap: 22 }}>
        {traps.map(([n, title], idx) => {
          const s = spring({ frame: local - idx * 8, fps, config: { damping: 15, stiffness: 170 } });
          return (
            <div
              key={n}
              style={{
                width: 280,
                background: C.surface,
                border: "1px solid rgba(230,57,70,0.45)",
                borderRadius: 12,
                padding: "22px 24px",
                opacity: clamp01(s),
                transform: `translateY(${interpolate(s, [0, 1], [28, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 800, color: C.crimson, marginBottom: 6 }}>
                {n}
              </div>
              <div style={{ fontFamily: SANS, fontSize: 19, fontWeight: 700, color: C.paper }}>{title}</div>
            </div>
          );
        })}
      </div>

      {/* REDACTED 3-Step Checkout Firewall (Protects the Open Loop!) */}
      <div
        style={{
          width: 1488,
          background: "rgba(242,239,233,0.04)",
          border: `1px solid ${C.amber}`,
          borderRadius: 14,
          padding: "28px 36px",
          opacity: clamp01(firewallP),
          transform: `translateY(${interpolate(firewallP, [0, 1], [34, 0])}px)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 15, color: C.amber, marginBottom: 20 }}>
          <span>THE 3-STEP CHECKOUT FIREWALL  •  UNLOCKED IN ACT 4</span>
          <span>[ REDACTED UNTIL FULL BREAKDOWN ]</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {["STEP 01", "STEP 02", "STEP 03"].map((step) => (
            <div
              key={step}
              style={{
                background: "#12161D",
                border: "1px dashed rgba(212,163,115,0.45)",
                borderRadius: 10,
                padding: "22px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontFamily: MONO, fontSize: 14, color: C.amber, marginBottom: 6 }}>{step}</div>
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 22,
                    fontWeight: 700,
                    color: C.paper,
                    filter: "blur(6px)",
                    userSelect: "none",
                  }}
                >
                  CLASSIFIED PROTOCOL
                </div>
              </div>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.amber} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 10 (f2511 -> f2615): 0.65s Dead Silence -> Brutalist Documentary Title Slam
// ============================================================================
const Scene10TitleSlam: React.FC<{ frame: number; fps: number; titleStartFrame: number }> = ({
  frame,
  fps,
  titleStartFrame,
}) => {
  if (frame < titleStartFrame) {
    return <AbsoluteFill style={{ background: C.obsidian }} />;
  }
  const slam = spring({
    frame: frame - titleStartFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.9 },
  });
  const scale = interpolate(slam, [0, 1], [1.18, 1.0]);
  return (
    <AbsoluteFill
      style={{
        background: C.obsidian,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${scale})`,
        opacity: clamp01(slam * 1.6),
      }}
    >
      <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: "0.28em", color: C.amber, marginBottom: 20 }}>
        TWO WEEKS BEFORE CHRISTMAS
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: 94,
          fontWeight: 800,
          color: C.paper,
          letterSpacing: "0.01em",
          wordSpacing: "0.14em",
          textAlign: "center",
          lineHeight: 1.08,
        }}
      >
        THE 14-DAY CHECKOUT TRAP
      </div>
      <div
        style={{
          width: interpolate(slam, [0, 1], [0, 420]),
          height: 4,
          background: C.crimson,
          marginTop: 26,
        }}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// MASTER COMPOSITION
// ============================================================================
export const FourteenDayTrap: React.FC<FourteenDayTrapProps> = ({
  audioFile,
  titleStartFrame,
  captions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCaption = captions.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );

  // Subtle drifting architectural background grid + ambient edge light-leak
  const gridShift = (frame * 0.35) % 48;

  return (
    <AbsoluteFill style={{ background: C.obsidian, overflow: "hidden" }}>
      <Audio src={staticFile(audioFile)} />

      {/* Subtle Editorial Architectural Grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(242,239,233,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,239,233,0.03) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          backgroundPosition: `${gridShift}px ${gridShift}px`,
        }}
      />

      {/* Ambient Documentary Light Leak */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 18% 20%, rgba(230,57,70,0.10), transparent 45%), radial-gradient(circle at 82% 80%, rgba(212,163,115,0.09), transparent 45%)",
          pointerEvents: "none",
        }}
      />

      {/* Frame-Exact Documentary Scene Router */}
      {frame < 512 && <Scene1FakeDiscount frame={frame} fps={fps} />}
      {frame >= 512 && frame < 752 && <Scene2PanicWindow frame={frame} fps={fps} />}
      {frame >= 752 && frame < 1060 && <Scene3FakeTimer frame={frame} fps={fps} />}
      {frame >= 1060 && frame < 1326 && <Scene4EuAudit frame={frame} />}
      {frame >= 1326 && frame < 1566 && <Scene5Bnpl frame={frame} fps={fps} />}
      {frame >= 1566 && frame < 1804 && <Scene6NeuroFlatline frame={frame} />}
      {frame >= 1804 && frame < 1981 && <Scene7HbsStudy frame={frame} />}
      {frame >= 1981 && frame < 2214 && <Scene8JanuaryDebt frame={frame} fps={fps} />}
      {frame >= 2214 && frame < 2511 && <Scene9OpenLoopFirewall frame={frame} fps={fps} />}
      {frame >= 2511 && (
        <Scene10TitleSlam frame={frame} fps={fps} titleStartFrame={titleStartFrame} />
      )}

      {/* Clean Static Netflix/Vox Lower Captions (Strictly Bottom 12% Safe Zone — ZERO Bouncing!) */}
      {activeCaption && frame < 2511 && (
        <div
          style={{
            position: "absolute",
            bottom: 42,
            left: 160,
            right: 160,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 30,
          }}
        >
          <div
            style={{
              background: "rgba(11, 13, 16, 0.80)",
              border: "1px solid rgba(242,239,233,0.10)",
              padding: "11px 24px",
              borderRadius: 8,
              fontFamily: SANS,
              fontSize: 32,
              fontWeight: 600,
              color: C.paper,
              textAlign: "center",
              lineHeight: 1.32,
              boxShadow: "0 10px 28px rgba(0,0,0,0.55)",
            }}
          >
            {activeCaption.text}
          </div>
        </div>
      )}

      {/* Global 35mm Documentary Vignette (Fine 35mm film grain applied in FFmpeg post-pass) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.62) 100%)",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />
    </AbsoluteFill>
  );
};
