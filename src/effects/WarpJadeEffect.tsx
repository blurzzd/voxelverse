import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutCubic,
  type EffectRenderProps,
} from "./types";

/**
 * WARP JADE — 1:1 Kinetic Effect from 08-warp-jade.mp4
 * Alternates across the 5 iconic shots from the reference:
 *  0: Stutter-Echo Lead (opening character stutters 3x and collapses into the word in bold jade)
 *  1: Giant Single-Word Jade Punch (massive electric jade hero filling the frame)
 *  2: Perspective Pinch Pair (pale-mint prev + electric-jade current on a 3D perspective warp slant)
 *  3: Oversized Pale-Mint Full-Bleed Hero (massive mint-ice word spanning the viewport)
 *  4: Inverted Warped Jade Card (full jade-emerald card with crisp black centered lettering)
 * Framed by a grainy jade-emerald & dusty-mauve corner vignette aura.
 */
export const WarpJadeEffect: React.FC<EffectRenderProps> = ({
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

  // Signature jade-emerald + pale mint-ice + dusty mauve palette
  const jadeGreen = settings.matchAlbumArtColor ? activeColor : "#25ce95";
  const mintIce = "#b7ddd0";
  const mauveGlow = "rgba(201, 142, 184, 0.38)";
  const jadeGlow = "rgba(37, 206, 149, 0.36)";

  const prevLine = center > 0 ? lines[center - 1] : null;
  const words = activeLine.words;
  let activeWordIdx = words.findIndex(
    (w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs
  );
  if (activeWordIdx === -1) {
    const nextIdx = words.findIndex((w) => w.startMs > effectiveTimeMs);
    activeWordIdx = nextIdx === -1 ? Math.max(0, words.length - 1) : Math.max(0, nextIdx - 1);
  }

  const currentWord = words[activeWordIdx];
  if (!currentWord) return null;

  const prevWordText =
    activeWordIdx > 0
      ? words[activeWordIdx - 1].text
      : prevLine?.words[prevLine.words.length - 1]?.text ?? "";

  const wordAgeMs = Math.max(0, effectiveTimeMs - currentWord.startMs);
  const snapT = clamp01(wordAgeMs / (180 / speed));
  const warpRemain = reducedMotion ? 0 : 1 - easeOutCubic(snapT);

  const globalWordIdx = center * 7 + activeWordIdx;
  const shotMode = singleLine ? 1 : globalWordIdx % 5;

  // Swiss bold tight grotesk
  const swissStyle: React.CSSProperties = {
    fontFamily: '"Inter", "Plus Jakarta Sans", system-ui, sans-serif',
    fontWeight: 800,
    letterSpacing: "-0.045em",
    lineHeight: 0.96,
  };

  // Dynamic viewport-filling hero sizing (auto-fits longer words cleanly)
  const len = Math.max(2, currentWord.text.length);
  const fit = Math.min(1.65, Math.max(0.72, 8.6 / Math.sqrt(len * 4.5)));
  const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.96 : 1.72) * fit);

  // Shot 0 stutter-echo: briefly repeats first letter (e.g. WWWWhere -> WWhere -> Where)
  const stutterWord = (() => {
    if (reducedMotion || shotMode !== 0 || currentWord.text.length < 2) return currentWord.text;
    const firstChar = currentWord.text[0];
    if (wordAgeMs < 95 / speed) return `${firstChar}${firstChar}${firstChar}${currentWord.text}`;
    if (wordAgeMs < 180 / speed) return `${firstChar}${currentWord.text}`;
    return currentWord.text;
  })();

  return (
    <div
      className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden px-6"
      style={{ ...swissStyle, perspective: "640px" }}
    >
      {/* Signature grainy jade-emerald & dusty-mauve corner vignette aura */}
      {!singleLine && (
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background: `radial-gradient(circle at 10% 85%, ${jadeGlow}, transparent 52%), radial-gradient(circle at 90% 15%, ${mauveGlow}, transparent 52%), radial-gradient(circle at 92% 85%, ${jadeGlow}, transparent 48%), radial-gradient(circle at 12% 14%, rgba(183,221,208,0.28), transparent 46%)`,
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeLine.id}-wj-${activeWordIdx}`}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0.2,
                  scaleX: 1 + 0.35 * distortion,
                  scaleY: 0.82,
                  filter: `blur(${Math.round(4 * intensity)}px)`,
                }
          }
          animate={{ opacity: 1, scaleX: 1, scaleY: 1, filter: "blur(0px)" }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  scaleX: 0.78,
                  scaleY: 1.24,
                  filter: `blur(${Math.round(4 * intensity)}px)`,
                }
          }
          transition={{ duration: Math.max(0.09, 0.16 / speed), ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex items-center justify-center text-center max-w-full will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* SHOT 0: Stutter-Echo Lead in Electric Jade */}
          {shotMode === 0 && (
            <div
              className="whitespace-nowrap"
              style={{
                fontSize: `${Math.round(heroPx * 0.86)}px`,
                color: jadeGreen,
                transform: `scaleX(${(1 + warpRemain * 0.22 * distortion).toFixed(3)})`,
                textShadow: `0 8px 28px rgba(0,0,0,0.75), 0 0 ${Math.round(14 * intensity)}px ${jadeGreen}44`,
              }}
            >
              {stutterWord}
            </div>
          )}

          {/* SHOT 1: Giant Single-Word Jade Punch */}
          {shotMode === 1 && (
            <div
              style={{
                fontSize: `${Math.round(heroPx * 1.18)}px`,
                color: jadeGreen,
                transform: `scale(${(1 + warpRemain * 0.16 * intensity).toFixed(3)})`,
                textShadow: `0 10px 30px rgba(0,0,0,0.78), 0 0 ${Math.round(16 * intensity)}px ${jadeGreen}44`,
              }}
            >
              {currentWord.text}
            </div>
          )}

          {/* SHOT 2: Perspective Pinch / Warp-Tilted Pair (mint prev + jade current) */}
          {shotMode === 2 && (
            <div
              className="flex items-baseline justify-center gap-2.5 flex-wrap"
              style={{
                transform: reducedMotion
                  ? "none"
                  : `rotateY(${(22 * distortion).toFixed(1)}deg) rotateZ(${(-4 * distortion).toFixed(1)}deg) skewX(${(-6 * distortion).toFixed(1)}deg)`,
              }}
            >
              {prevWordText && (
                <span
                  style={{
                    fontSize: `${Math.round(heroPx * 0.68)}px`,
                    color: mintIce,
                    transform: "rotate(-5deg)",
                    textShadow: "0 8px 20px rgba(0,0,0,0.75)",
                  }}
                >
                  {prevWordText}
                </span>
              )}
              <span
                style={{
                  fontSize: `${Math.round(heroPx * 0.78)}px`,
                  color: jadeGreen,
                  transform: "rotate(4deg) translateY(4px)",
                  textShadow: `0 8px 24px rgba(0,0,0,0.8), 0 0 ${Math.round(12 * intensity)}px ${jadeGreen}44`,
                }}
              >
                {currentWord.text}
              </span>
            </div>
          )}

          {/* SHOT 3: Oversized Pale-Mint Full-Bleed Hero */}
          {shotMode === 3 && (
            <div
              style={{
                fontSize: `${Math.round(heroPx * 1.14)}px`,
                color: mintIce,
                letterSpacing: "-0.05em",
                textShadow: "0 12px 32px rgba(0,0,0,0.82)",
              }}
            >
              {currentWord.text}
            </div>
          )}

          {/* SHOT 4: Inverted Warped Jade Card with Crisp Black Lettering */}
          {shotMode === 4 && (
            <div
              className="px-10 py-6 rounded-[4px] shadow-2xl flex items-center justify-center"
              style={{
                backgroundColor: jadeGreen,
                minWidth: "min(76vw, 420px)",
                transform: reducedMotion
                  ? "none"
                  : `perspective(520px) rotateX(${(4 * distortion).toFixed(1)}deg) scale(${(1 - warpRemain * 0.08).toFixed(3)})`,
                boxShadow: `0 18px 46px rgba(0,0,0,0.65), 0 0 ${Math.round(28 * intensity)}px ${jadeGreen}44`,
              }}
            >
              <span
                style={{
                  fontSize: `${Math.round(heroPx * 0.72)}px`,
                  color: "#0b110f",
                  letterSpacing: "-0.04em",
                }}
              >
                {currentWord.text}
              </span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
