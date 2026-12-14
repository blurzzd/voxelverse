import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutCubic,
  getWordProgress,
  type EffectRenderProps,
} from "./types";

/**
 * HYPE CUT — 1:1 Kinetic Music-Video Typography Effect
 * Alternates across the 6 signature visual shots from the reference edit:
 *  0: Fisheye Barrel Stack (small gold prev + curved huge red hero + minimal accent icon)
 *  1: Editorial Sticker Box (gold prev + high-contrast cream sticker block + italic next)
 *  2: 3D Extruded Block Tilt (tilted red prev + deep golden 3D extruded hero + mirrored echo)
 *  3: Quad-Corner Music Notes Hero (massive 2-word red hero + 4 corner golden ♪ notes)
 *  4: Stacked Tilted Punch (tightly interlocked giant tilted red word stack)
 *  5: Curved Arcs + Mahogany Shadow (hero flanked by kinetic arcs + deep burgundy sub-word)
 * Plus rapid radial zoom-blur burst on word entry and warm film-grain edge glow.
 */
export const HypeCutEffect: React.FC<EffectRenderProps> = ({
  lines,
  activeIndex,
  effectiveTimeMs,
  settings,
  params,
  activeColor,
  effectiveFontSize,
  singleLine = false,
  reducedMotion,
}) => {
  const center = activeIndex < 0 ? 0 : activeIndex;
  const activeLine = lines[center];
  if (!activeLine) return null;

  const intensity = params.intensity / 100;
  const distortion = params.distortion / 100;
  const speed = Math.max(0.4, params.speed);

  // Iconic vermilion red + warm amber gold palette (adapts to album art if enabled, otherwise 1:1 video palette)
  const heroRed = settings.matchAlbumArtColor ? activeColor : "#ff2e12";
  const accentGold = "#d99220";
  const deepBurgundy = "#6b180c";
  const stickerCream = "#f8be82";

  // Flatten active + adjacent line words so transitions across line boundaries stay seamless
  const prevLine = center > 0 ? lines[center - 1] : null;
  const nextLine = center < lines.length - 1 ? lines[center + 1] : null;

  const words = activeLine.words;
  let activeWordIdx = words.findIndex(
    (w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs
  );
  if (activeWordIdx === -1) {
    // Between words or past last word in line
    const nextIdx = words.findIndex((w) => w.startMs > effectiveTimeMs);
    activeWordIdx = nextIdx === -1 ? Math.max(0, words.length - 1) : Math.max(0, nextIdx - 1);
  }

  const currentWord = words[activeWordIdx];
  if (!currentWord) return null;

  const prevWordText =
    activeWordIdx > 0
      ? words[activeWordIdx - 1].text
      : prevLine?.words[prevLine.words.length - 1]?.text ?? "";
  const nextWordText =
    activeWordIdx < words.length - 1
      ? words[activeWordIdx + 1].text
      : nextLine?.words[0]?.text ?? "";

  const wordProg = getWordProgress(currentWord, effectiveTimeMs);
  const wordAgeMs = Math.max(0, effectiveTimeMs - currentWord.startMs);

  // Brief snappy motion-blur snap on word hit (first ~140ms)
  const snapT = clamp01(wordAgeMs / (145 / speed));
  const entryBlur = reducedMotion ? 0 : (1 - easeOutCubic(snapT)) * 5.5 * intensity;
  const radialBurst = !reducedMotion && wordAgeMs < 170 / speed ? (1 - snapT) * intensity : 0;

  // Deterministic global word index to cycle cleanly through the 6 signature shots
  const globalWordIndex = center * 7 + activeWordIdx;
  const shotMode = singleLine ? 1 : Math.floor(globalWordIndex / 2) % 6;

  // Heavy, ultra-tight grotesque typography matching the reference
  const heavyFont: React.CSSProperties = {
    fontFamily: '"Inter", "Plus Jakarta Sans", "Arial Black", sans-serif',
    fontWeight: 900,
    letterSpacing: "-0.055em",
    lineHeight: 0.88,
  };

  // Auto-fit hero size so long words never clip
  const wordLen = Math.max(2, currentWord.text.length);
  const fitScale = Math.min(1.55, Math.max(0.82, 8.5 / Math.sqrt(wordLen * 5.2)));
  const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.92 : 1.52) * fitScale);
  const subPx = Math.round(heroPx * 0.44);

  // 3D stacked extrusion shadow string for Shot 2
  const extrude3D =
    "1px 1px 0 #d97706, 2px 2px 0 #d97706, 3px 3px 0 #c2610c, 4px 4px 0 #c2610c, 5px 5px 0 #b45309, 6px 6px 0 #b45309, 7px 7px 0 #9a3412, 8px 8px 0 #9a3412, 9px 9px 0 #7c2d12, 10px 10px 14px rgba(0,0,0,0.75)";

  // Helper for curved fisheye barrel characters (Shot 0)
  const renderCurvedHero = (text: string) => {
    const chars = Array.from(text);
    const mid = (chars.length - 1) / 2;
    const curveStrength = 0.75 + distortion * 0.65;
    return (
      <span className="inline-flex items-baseline justify-center">
        {chars.map((ch, i) => {
          const norm = chars.length > 1 ? (i - mid) / Math.max(1, mid) : 0;
          const r = Math.abs(norm);
          const yCurve = -(r * r * 14 * curveStrength); // Slight upward smile/barrel bow
          const scaleY = 1 + (1 - r * r) * 0.16 * curveStrength;
          const rotZ = norm * -6 * curveStrength;
          return (
            <span
              key={i}
              className="inline-block"
              style={{
                transform: reducedMotion
                  ? "none"
                  : `translate3d(0, ${yCurve.toFixed(1)}px, 0) scaleY(${scaleY.toFixed(3)}) rotate(${rotZ.toFixed(1)}deg)`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <div
      className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden px-6"
      style={heavyFont}
    >
      {/* Subtle warm amber/vermilion film-grain edge glow (only prominent on non-transparent or subtly framing) */}
      {!singleLine && (
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 48%, rgba(217, 146, 32, 0.35) 85%, rgba(255, 46, 18, 0.28) 100%)",
          }}
        />
      )}

      {/* Shot 3: Quad-Corner Golden Eighth Notes */}
      {shotMode === 3 && !singleLine && (
        <>
          {["top-4 left-6", "top-4 right-6", "bottom-4 left-6", "bottom-4 right-6"].map((pos, idx) => (
            <span
              key={pos}
              className={`pointer-events-none absolute ${pos} text-2xl select-none`}
              style={{
                color: accentGold,
                opacity: 0.75,
                transform: reducedMotion
                  ? "none"
                  : `translateY(${(Math.sin(effectiveTimeMs / 280 + idx) * 4).toFixed(1)}px) rotate(${idx % 2 === 0 ? -8 : 8}deg)`,
              }}
            >
              ♪
            </span>
          ))}
        </>
      )}

      {/* Shot 5: Flanking Curved Motion Arcs */}
      {shotMode === 5 && !singleLine && (
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          viewBox="0 0 400 200"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            d="M 62 42 Q 36 100 62 158"
            fill="none"
            stroke={accentGold}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 338 42 Q 364 100 338 158"
            fill="none"
            stroke={accentGold}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeLine.id}-hc-${activeWordIdx}`}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0.25, scale: 0.84, y: 12 }
          }
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.1, y: -10 }
          }
          transition={{ duration: Math.max(0.08, 0.14 / speed), ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-col items-center justify-center text-center max-w-full"
          style={{
            filter: entryBlur > 0.2 ? `blur(${entryBlur.toFixed(1)}px)` : "none",
          }}
        >
          {/* Radial zoom-blur burst trail behind hero on punch-in */}
          {radialBurst > 0.05 && (
            <>
              {[1.18, 1.34].map((sc, i) => (
                <div
                  key={`burst-${i}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
                  style={{
                    fontSize: `${heroPx}px`,
                    color: i === 0 ? accentGold : heroRed,
                    opacity: radialBurst * (0.34 - i * 0.12),
                    transform: `scale(${sc})`,
                    filter: `blur(${2 + i * 2}px)`,
                  }}
                >
                  {currentWord.text}
                </div>
              ))}
            </>
          )}

          {/* SHOT 0: Fisheye Barrel Stack */}
          {shotMode === 0 && (
            <div className="flex flex-col items-center gap-1">
              {prevWordText && (
                <div
                  className="flex items-center gap-2 uppercase tracking-tight"
                  style={{ fontSize: `${subPx}px`, color: accentGold }}
                >
                  <span className="text-[0.75em] opacity-85">✦</span>
                  <span>{prevWordText}</span>
                </div>
              )}
              <div
                style={{
                  fontSize: `${heroPx}px`,
                  color: heroRed,
                  textShadow: "0 8px 24px rgba(0,0,0,0.75)",
                }}
              >
                {renderCurvedHero(currentWord.text)}
              </div>
            </div>
          )}

          {/* SHOT 1: Editorial Sticker Box */}
          {shotMode === 1 && (
            <div className="flex flex-col items-center gap-2">
              {prevWordText && !singleLine && (
                <div style={{ fontSize: `${Math.round(subPx * 0.85)}px`, color: accentGold }}>
                  {prevWordText}
                </div>
              )}
              <div
                className="px-4 py-1.5 rounded-[4px] shadow-2xl"
                style={{
                  backgroundColor: stickerCream,
                  color: heroRed,
                  fontSize: `${Math.round(heroPx * 0.88)}px`,
                  boxShadow: "0 12px 30px rgba(0,0,0,0.65)",
                }}
              >
                {currentWord.text}
              </div>
              {nextWordText && !singleLine && (
                <div
                  className="italic opacity-85"
                  style={{ fontSize: `${Math.round(subPx * 0.72)}px`, color: accentGold }}
                >
                  ({nextWordText})
                </div>
              )}
            </div>
          )}

          {/* SHOT 2: 3D Extruded Golden Block Tilt */}
          {shotMode === 2 && (
            <div className="flex flex-col items-center gap-1.5" style={{ perspective: "540px" }}>
              {prevWordText && (
                <div
                  style={{
                    fontSize: `${Math.round(subPx * 0.95)}px`,
                    color: heroRed,
                    transform: "rotate(-6deg)",
                  }}
                >
                  {prevWordText}
                </div>
              )}
              <div
                className="will-change-transform"
                style={{
                  fontSize: `${Math.round(heroPx * 0.96)}px`,
                  color: "#fbbf24",
                  transform: reducedMotion
                    ? "none"
                    : `rotate(${(-7 + wordProg * 4).toFixed(1)}deg) rotateY(-12deg)`,
                  textShadow: extrude3D,
                }}
              >
                {currentWord.text}
              </div>
              {nextWordText && (
                <div
                  className="opacity-65"
                  style={{
                    fontSize: `${Math.round(subPx * 0.8)}px`,
                    color: heroRed,
                    transform: "scaleY(-1) rotate(5deg)",
                    filter: "blur(0.6px)",
                  }}
                >
                  {nextWordText}
                </div>
              )}
            </div>
          )}

          {/* SHOT 3: Quad-Corner Music Notes Hero (2-word horizontal punch) */}
          {shotMode === 3 && (
            <div
              className="flex items-center justify-center gap-4 flex-wrap"
              style={{
                fontSize: `${Math.round(heroPx * 0.94)}px`,
                color: heroRed,
                textShadow: "0 8px 26px rgba(0,0,0,0.8)",
              }}
            >
              <span>{currentWord.text}</span>
              {nextWordText && <span className="opacity-90">{nextWordText}</span>}
            </div>
          )}

          {/* SHOT 4: Stacked Tilted Punch */}
          {shotMode === 4 && (
            <div
              className="flex flex-col items-center"
              style={{
                transform: reducedMotion ? "none" : `rotate(${activeWordIdx % 2 === 0 ? -5 : 4}deg)`,
                lineHeight: 0.82,
              }}
            >
              {prevWordText && (
                <div
                  style={{
                    fontSize: `${Math.round(heroPx * 0.72)}px`,
                    color: heroRed,
                    opacity: 0.92,
                  }}
                >
                  {prevWordText}
                </div>
              )}
              <div
                style={{
                  fontSize: `${heroPx}px`,
                  color: heroRed,
                  textShadow: "0 8px 24px rgba(0,0,0,0.8)",
                }}
              >
                {currentWord.text}
              </div>
              {nextWordText && (
                <div
                  style={{
                    fontSize: `${Math.round(heroPx * 0.62)}px`,
                    color: heroRed,
                    opacity: 0.85,
                  }}
                >
                  {nextWordText}
                </div>
              )}
            </div>
          )}

          {/* SHOT 5: Arc-Framed Hero + Deep Mahogany Sub-Word */}
          {shotMode === 5 && (
            <div className="flex flex-col items-center gap-1">
              <div
                style={{
                  fontSize: `${heroPx}px`,
                  color: heroRed,
                  textShadow: "0 8px 24px rgba(0,0,0,0.8)",
                }}
              >
                {currentWord.text}
              </div>
              {nextWordText && (
                <div
                  style={{
                    fontSize: `${Math.round(heroPx * 0.76)}px`,
                    color: deepBurgundy,
                    textShadow: "0 4px 14px rgba(0,0,0,0.7)",
                  }}
                >
                  {nextWordText}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
