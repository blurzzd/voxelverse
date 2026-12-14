import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutCubic,
  type EffectRenderProps,
} from "./types";

/**
 * WHIP FOCUS — 1:1 Editorial Sage/Lilac & Olive-Badge Whip-Blur Effect
 * Replicates the reference video's signature aesthetic:
 *  - Clean neo-grotesk 3-tier asymmetric stack (small sage prev → bold hero → italic sage next)
 *  - Alternates between clean pastel-lilac hero words and warm olive-ochre rounded badge cards
 *    with crisp white lettering
 *  - Snappy vertical/zoom whip motion-blur smear on every word transition that snaps into
 *    razor-sharp editorial stillness
 *  - Soft diffused olive-gold & lavender ambient edge aura
 */
export const WhipFocusEffect: React.FC<EffectRenderProps> = ({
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
  const blurScale = params.blurAmount / 100;
  const speed = Math.max(0.4, params.speed);

  // Iconic pastel lilac + muted sage-mint + olive-ochre badge palette
  const lilacHero = settings.matchAlbumArtColor ? activeColor : "#d8c2f0";
  const sageMuted = "#a8bfb0";
  const oliveBadge = "#9e8d4b";

  const prevLine = center > 0 ? lines[center - 1] : null;
  const nextLine = center < lines.length - 1 ? lines[center + 1] : null;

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
  const nextWordText =
    activeWordIdx < words.length - 1
      ? words[activeWordIdx + 1].text
      : nextLine?.words[0]?.text ?? "";

  const wordAgeMs = Math.max(0, effectiveTimeMs - currentWord.startMs);
  const whipDurMs = 190 / speed;
  const whipT = clamp01(wordAgeMs / whipDurMs);
  const whipRemain = reducedMotion ? 0 : 1 - easeOutCubic(whipT);

  // Snappy directional whip blur + subtle vertical stretch that resolves into razor-sharp stillness
  const motionBlurPx = whipRemain * (4 + blurScale * 7) * intensity;
  const stretchY = 1 + whipRemain * 0.26 * intensity;
  const squashX = 1 - whipRemain * 0.08 * intensity;

  // Alternate cleanly between clean lilac hero (2 beats) and olive-ochre badge card (2 beats)
  const globalWordIdx = center * 7 + activeWordIdx;
  const isBadgeShot = Math.floor(globalWordIdx / 2) % 2 === 1;
  const badgeTilt = isBadgeShot ? (globalWordIdx % 2 === 0 ? -1.4 : 1.2) : 0;

  // Subtle editorial asymmetric offsets for top & bottom context words
  const topOffsetX = globalWordIdx % 2 === 0 ? -24 : 16;
  const botOffsetX = globalWordIdx % 2 === 0 ? 18 : -16;

  // Auto-fit hero font size cleanly
  const len = Math.max(2, currentWord.text.length);
  const fit = Math.min(1.38, Math.max(0.76, 8.2 / Math.sqrt(len * 4.8)));
  const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.92 : 1.38) * fit);
  const subPx = Math.round(heroPx * 0.36);

  return (
    <div
      className="relative w-full h-full min-h-[215px] flex items-center justify-center overflow-hidden px-6"
      style={{
        fontFamily: '"Inter", "Plus Jakarta Sans", system-ui, sans-serif',
        letterSpacing: "-0.03em",
      }}
    >
      {/* Soft diffused sage-olive & lavender ambient corner aura */}
      {!singleLine && (
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(circle at 12% 18%, rgba(168,191,176,0.4), transparent 45%), radial-gradient(circle at 88% 82%, rgba(158,141,75,0.42), transparent 48%), radial-gradient(circle at 15% 88%, rgba(216,194,240,0.35), transparent 45%)",
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeLine.id}-wf-${activeWordIdx}`}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0.25, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -18, scale: 1.06 }}
          transition={{ duration: Math.max(0.09, 0.16 / speed), ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-col items-center justify-center text-center max-w-full will-change-transform"
          style={{
            transform: `scale(${squashX.toFixed(3)}, ${stretchY.toFixed(3)})`,
            filter: motionBlurPx > 0.15 ? `blur(${motionBlurPx.toFixed(1)}px)` : "none",
          }}
        >
          {/* Top previous word (muted sage, asymmetric offset) */}
          {!singleLine && prevWordText && (
            <div
              className="font-semibold mb-2 select-none"
              style={{
                fontSize: `${subPx}px`,
                color: sageMuted,
                opacity: 0.84,
                transform: `translate3d(${topOffsetX}px, 0, 0)`,
                textShadow: "0 3px 10px rgba(0,0,0,0.65)",
              }}
            >
              {prevWordText}
            </div>
          )}

          {/* Center Hero Word — either clean pastel lilac or warm olive-ochre badge card */}
          <div className="relative flex items-center justify-center">
            {/* Brief vertical whip smear ghost during first ~160ms */}
            {whipRemain > 0.12 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center select-none font-extrabold"
                style={{
                  fontSize: `${heroPx}px`,
                  color: isBadgeShot ? oliveBadge : lilacHero,
                  opacity: whipRemain * 0.42,
                  transform: `translate3d(0, ${(-whipRemain * 16).toFixed(1)}px, 0) scaleY(${(1 + whipRemain * 0.45).toFixed(2)})`,
                  filter: `blur(${(whipRemain * 5).toFixed(1)}px)`,
                }}
              >
                {currentWord.text}
              </div>
            )}

            {isBadgeShot ? (
              <div
                className="relative z-10 px-5 py-1.5 rounded-[7px] font-extrabold leading-[1.05] shadow-2xl"
                style={{
                  fontSize: `${Math.round(heroPx * 0.92)}px`,
                  backgroundColor: oliveBadge,
                  color: "#ffffff",
                  transform: reducedMotion ? "none" : `rotate(${badgeTilt}deg)`,
                  boxShadow: "0 14px 34px rgba(0,0,0,0.58)",
                }}
              >
                {currentWord.text}
              </div>
            ) : (
              <div
                className="relative z-10 font-extrabold leading-[1.02]"
                style={{
                  fontSize: `${heroPx}px`,
                  color: lilacHero,
                  textShadow: "0 8px 26px rgba(0,0,0,0.72)",
                }}
              >
                {currentWord.text}
              </div>
            )}
          </div>

          {/* Bottom next word (italic sage-mint, subtle opposite offset) */}
          {!singleLine && nextWordText && (
            <div
              className="font-semibold italic mt-2.5 select-none"
              style={{
                fontSize: `${subPx}px`,
                color: sageMuted,
                opacity: 0.9,
                transform: `translate3d(${botOffsetX}px, 0, 0)`,
                textShadow: "0 3px 10px rgba(0,0,0,0.65)",
              }}
            >
              {nextWordText}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
