import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutCubic,
  type EffectRenderProps,
} from "./types";

export const StudioPackB: React.FC<EffectRenderProps> = ({
  style,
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
  if (!activeLine || activeLine.words.length === 0) return null;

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
  const currentWord = words[activeWordIdx] ?? words[0];

  const getRelWord = (offset: number): string => {
    const idx = activeWordIdx + offset;
    if (idx >= 0 && idx < words.length) return words[idx].text;
    if (idx < 0 && prevLine) {
      const pIdx = prevLine.words.length + idx;
      return pIdx >= 0 && pIdx < prevLine.words.length ? prevLine.words[pIdx].text : "";
    }
    if (idx >= words.length && nextLine) {
      const nIdx = idx - words.length;
      return nIdx >= 0 && nIdx < nextLine.words.length ? nextLine.words[nIdx].text : "";
    }
    return "";
  };

  const intensity = params.intensity / 100;
  const speed = Math.max(0.4, params.speed);
  const wordAgeMs = Math.max(0, effectiveTimeMs - currentWord.startMs);
  const snapT = clamp01(wordAgeMs / (170 / speed));
  const snapRemain = reducedMotion ? 0 : 1 - easeOutCubic(snapT);
  const globalWordIdx = center * 7 + activeWordIdx;

  const grotesk: React.CSSProperties = {
    fontFamily: '"Inter", "Plus Jakarta Sans", system-ui, sans-serif',
    letterSpacing: "-0.04em",
  };

  // 7. RECOIL RED (07-recoil-red.mp4)
  // Dusty crimson-rose aura, alternating massive coral-red full-width punch & crisp white spring-bounce words
  if (style === "recoil-red") {
    const coralRed = settings.matchAlbumArtColor ? activeColor : "#ff636b";
    const isCoralGiant = globalWordIdx % 3 === 0;
    const isTwoRowStack = !singleLine && globalWordIdx % 3 === 1;
    const prevWord = getRelWord(-1);
    const len = Math.max(2, currentWord.text.length);
    const fit = Math.min(1.55, Math.max(0.76, 8.4 / Math.sqrt(len * 4.6)));
    const heroPx = Math.round(
      effectiveFontSize * (singleLine ? 0.94 : isCoralGiant ? 1.72 : 1.32) * fit
    );

    return (
      <div
        className="relative w-full h-full min-h-[215px] flex items-center justify-center overflow-hidden px-6"
        style={grotesk}
      >
        {!singleLine && (
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 36%, rgba(196, 74, 92, 0.5) 86%, rgba(168, 56, 74, 0.44) 100%)",
            }}
          />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-rr-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.2, scale: 0.72, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.15, y: -14 }}
            transition={{
              type: "spring",
              stiffness: 420 * speed,
              damping: Math.max(12, 22 - intensity * 8),
              mass: 0.65,
            }}
            className="relative z-10 flex flex-col items-center justify-center text-center leading-[0.94]"
          >
            {isTwoRowStack && prevWord && (
              <div
                className="font-bold text-white/90"
                style={{ fontSize: `${Math.round(heroPx * 0.78)}px` }}
              >
                {prevWord}
              </div>
            )}
            <div
              className="font-extrabold"
              style={{
                fontSize: `${heroPx}px`,
                color: isCoralGiant ? coralRed : "#ffffff",
                textShadow: isCoralGiant
                  ? `0 10px 30px rgba(0,0,0,0.8), 0 0 ${Math.round(16 * intensity)}px ${coralRed}55`
                  : "0 8px 26px rgba(0,0,0,0.82)",
              }}
            >
              {currentWord.text}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 8. STOMP ORANGE (09-stomp-orange.mp4)
  // Terracotta-copper aura, oversized kinetic tilted staggered orange & cream collage slams with echo trails
  if (style === "stomp-orange") {
    const burntOrange = settings.matchAlbumArtColor ? activeColor : "#f25d29";
    const warmCream = "#e2d4b8";
    const prevWord = getRelWord(-1);
    const nextWord = getRelWord(1);
    const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.96 : 1.56));
    const tiltA = globalWordIdx % 2 === 0 ? -9 : 11;
    const tiltB = -tiltA * 0.85;
    const shakeX = !reducedMotion && snapRemain > 0.15 ? Math.sin(wordAgeMs * 0.5) * 6 * snapRemain * intensity : 0;

    return (
      <div
        className="relative w-full h-full min-h-[225px] flex items-center justify-center overflow-hidden px-6"
        style={{ ...grotesk, transform: `translate3d(${shakeX.toFixed(1)}px, 0, 0)` }}
      >
        {!singleLine && (
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 36%, rgba(196, 98, 52, 0.52) 86%, rgba(168, 76, 36, 0.46) 100%)",
            }}
          />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-so-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.25, scale: 1.42 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.82 }}
            transition={{ duration: Math.max(0.08, 0.14 / speed), ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center justify-center gap-1 leading-[0.88]"
          >
            {/* Top staggered pair: cream prev + giant tilted burnt-orange hero */}
            <div className="flex items-baseline justify-center gap-2.5">
              {!singleLine && prevWord && (
                <span
                  className="font-extrabold"
                  style={{
                    fontSize: `${Math.round(heroPx * 0.48)}px`,
                    color: warmCream,
                    opacity: 0.78,
                    transform: reducedMotion ? "none" : `rotate(${(tiltB * 0.5).toFixed(1)}deg)`,
                    textShadow: "0 6px 18px rgba(0,0,0,0.8)",
                  }}
                >
                  {prevWord}
                </span>
              )}
              <span
                className="relative inline-block font-black"
                style={{
                  fontSize: `${heroPx}px`,
                  color: burntOrange,
                  transform: reducedMotion ? "none" : `rotate(${tiltA}deg)`,
                  textShadow: "0 10px 26px rgba(0,0,0,0.85)",
                }}
              >
                {/* Double-echo impact ghost */}
                {snapRemain > 0.08 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-35"
                    style={{
                      transform: `translate3d(${(snapRemain * 14).toFixed(1)}px, ${(snapRemain * 6).toFixed(1)}px, 0)`,
                      color: burntOrange,
                    }}
                  >
                    {currentWord.text}
                  </span>
                )}
                <span className="relative">{currentWord.text}</span>
              </span>
            </div>

            {/* Bottom counter-tilted cream word */}
            {!singleLine && nextWord && (
              <div
                className="font-extrabold mt-1"
                style={{
                  fontSize: `${Math.round(heroPx * 0.72)}px`,
                  color: warmCream,
                  transform: reducedMotion ? "none" : `rotate(${tiltB.toFixed(1)}deg) translateX(-18px)`,
                  textShadow: "0 8px 22px rgba(0,0,0,0.82)",
                }}
              >
                {nextWord}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 9. IRIS YELLOW (10-iris-yellow.mp4)
  // Olive-charcoal & acid-yellow aura; alternates tilted glowing circular iris ring with curved rim words
  // and sharp neon-yellow uppercase hero under small white context words
  if (style === "iris-yellow") {
    const acidYellow = settings.matchAlbumArtColor ? activeColor : "#d8e62e";
    const isRingShot = !singleLine && globalWordIdx % 2 === 1;
    const prev2 = getRelWord(-2);
    const prev1 = getRelWord(-1);
    const next1 = getRelWord(1);
    const ringSize = Math.round(effectiveFontSize * 4.2 * (params.apertureSize / 100));
    const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.92 : 1.18));

    return (
      <div
        className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden px-6"
        style={grotesk}
      >
        {!singleLine && (
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(circle at 12% 88%, rgba(206, 212, 42, 0.45), transparent 52%), radial-gradient(circle at 88% 12%, rgba(206, 212, 42, 0.42), transparent 50%), radial-gradient(circle at 86% 86%, rgba(186, 194, 40, 0.36), transparent 50%)",
            }}
          />
        )}

        {isRingShot && (
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border-[5px] opacity-35"
            style={{
              width: `${ringSize}px`,
              height: `${Math.round(ringSize * 1.12)}px`,
              borderColor: "#d6d9c8",
              transform: "translate(-50%, -50%) rotate(16deg)",
              filter: "blur(2.5px)",
            }}
          />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-iy-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.2, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.12 }}
            transition={{ duration: Math.max(0.09, 0.16 / speed), ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center justify-center text-center leading-none"
          >
            {isRingShot ? (
              <>
                <div className="flex items-end justify-center gap-3 mb-2">
                  {prev2 && (
                    <span
                      className="font-bold text-white/85"
                      style={{ fontSize: `${Math.round(heroPx * 0.46)}px`, transform: "rotate(-26deg) translateY(6px)" }}
                    >
                      {prev2}
                    </span>
                  )}
                  {prev1 && (
                    <span
                      className="font-bold text-white"
                      style={{ fontSize: `${Math.round(heroPx * 0.56)}px`, transform: "rotate(0deg)" }}
                    >
                      {prev1}
                    </span>
                  )}
                  {next1 && (
                    <span
                      className="font-bold text-white/85"
                      style={{ fontSize: `${Math.round(heroPx * 0.46)}px`, transform: "rotate(26deg) translateY(6px)" }}
                    >
                      {next1}
                    </span>
                  )}
                </div>
                <div
                  className="font-black text-[#f5f4e6]"
                  style={{
                    fontSize: `${Math.round(heroPx * 1.12)}px`,
                    textShadow: "0 6px 20px rgba(0,0,0,0.8)",
                  }}
                >
                  {currentWord.text}
                </div>
              </>
            ) : (
              <>
                {!singleLine && (prev2 || prev1) && (
                  <div
                    className="flex items-center gap-3 font-bold text-white/90 mb-1"
                    style={{ fontSize: `${Math.round(heroPx * 0.46)}px` }}
                  >
                    {prev2 && <span>{prev2}</span>}
                    {prev1 && <span>{prev1}</span>}
                  </div>
                )}
                <div
                  className="font-black uppercase tracking-tight"
                  style={{
                    fontSize: `${heroPx}px`,
                    color: acidYellow,
                    textShadow: `0 0 ${Math.round(14 * intensity)}px ${acidYellow}66, 0 6px 22px rgba(0,0,0,0.85)`,
                  }}
                >
                  {currentWord.text}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 10. CLIPPINGS ORCHID (11-clippings-orchid.mp4)
  // Light-mode frosted editorial newspaper sheet with blurred surrounding lyric lines
  // and the active word stamped in bold black ink inside a neon magenta-orchid highlight block
  if (style === "clippings-orchid") {
    const orchidNeon = settings.matchAlbumArtColor ? activeColor : "#e838d8";
    const basePx = Math.round(effectiveFontSize * (singleLine ? 0.62 : 0.66));

    return (
      <div
        className="relative w-full h-full min-h-[215px] flex flex-col items-center justify-center overflow-hidden px-6 py-4 rounded-2xl"
        style={{
          ...grotesk,
          background:
            "radial-gradient(ellipse at center, rgba(242, 238, 245, 0.94) 0%, rgba(214, 206, 220, 0.92) 72%, rgba(168, 158, 176, 0.9) 100%)",
        }}
      >
        {/* Blurred surrounding previous lyric paragraph line */}
        {!singleLine && prevLine && (
          <div
            className="text-center font-semibold text-neutral-800/55 mb-3 truncate max-w-full select-none"
            style={{ fontSize: `${Math.round(basePx * 0.85)}px`, filter: "blur(1.4px)" }}
          >
            {prevLine.text}
          </div>
        )}

        {/* Active newspaper line with neon orchid highlight stamp on the current word */}
        <div
          className="relative z-10 flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-1 max-w-3xl text-center leading-snug"
          style={{ fontSize: `${basePx}px` }}
        >
          {words.map((w, wi) => {
            const isCurrent = wi === activeWordIdx;
            return (
              <span
                key={`${activeLine.id}-co-${wi}`}
                className={`inline-block transition-all duration-100 ${
                  isCurrent ? "px-2 py-0.5 font-extrabold rounded-[2px] shadow-md" : "font-semibold"
                }`}
                style={
                  isCurrent
                    ? {
                        backgroundColor: orchidNeon,
                        color: "#09090b",
                        transform: reducedMotion ? "none" : "scale(1.06)",
                      }
                    : {
                        color: "#18181b",
                        opacity: Math.abs(wi - activeWordIdx) <= 2 ? 0.9 : 0.55,
                      }
                }
              >
                {w.text}
              </span>
            );
          })}
        </div>

        {/* Blurred upcoming newspaper line below */}
        {!singleLine && nextLine && (
          <div
            className="text-center font-semibold text-neutral-800/50 mt-3 truncate max-w-full select-none"
            style={{ fontSize: `${Math.round(basePx * 0.85)}px`, filter: "blur(1.4px)" }}
          >
            {nextLine.text}
          </div>
        )}
      </div>
    );
  }

  // 11. TYPESET GREEN (12-typeset-green.mp4)
  // Muted sage-forest grainy aura; alternates full muted lyric paragraph with razor-sharp white active word,
  // tiny minimalist focal white word, and partial sage-green highlight block behind active hero word
  const sageBlock = settings.matchAlbumArtColor ? activeColor : "#8db887";
  const shotMode = singleLine ? 2 : globalWordIdx % 3;
  const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.9 : 1.15));

  return (
    <div
      className="relative w-full h-full min-h-[215px] flex items-center justify-center overflow-hidden px-6"
      style={grotesk}
    >
      {!singleLine && (
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 34%, rgba(102, 134, 102, 0.52) 86%, rgba(82, 112, 82, 0.46) 100%)",
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeLine.id}-tg-${shotMode === 0 ? "para" : activeWordIdx}`}
          initial={{ opacity: 0.35 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.2 }}
          transition={{ duration: Math.max(0.08, 0.14 / speed) }}
          className="relative z-10 max-w-3xl w-full flex flex-col items-center justify-center text-center"
        >
          {/* SHOT 0: Dense muted sage paragraph with single crisp white active word */}
          {shotMode === 0 && (
            <div className="space-y-1.5 leading-snug" style={{ fontSize: `${Math.round(effectiveFontSize * 0.62)}px` }}>
              {prevLine && (
                <div className="text-[#a8b8a6]/45 font-medium truncate">{prevLine.text}</div>
              )}
              <div className="flex flex-wrap justify-center gap-x-[0.26em] font-semibold">
                {words.map((w, wi) => {
                  const isCurrent = wi === activeWordIdx;
                  return (
                    <span
                      key={`${activeLine.id}-tgp-${wi}`}
                      style={{
                        color: isCurrent ? "#ffffff" : "rgba(182, 198, 178, 0.46)",
                        fontWeight: isCurrent ? 800 : 500,
                        textShadow: isCurrent ? "0 2px 14px rgba(0,0,0,0.85)" : "none",
                      }}
                    >
                      {w.text}
                    </span>
                  );
                })}
              </div>
              {nextLine && (
                <div className="text-[#a8b8a6]/40 font-medium truncate">{nextLine.text}</div>
              )}
            </div>
          )}

          {/* SHOT 1: Minimalist tiny crisp white focal word */}
          {shotMode === 1 && (
            <div
              className="font-bold text-white"
              style={{
                fontSize: `${Math.round(effectiveFontSize * 0.68)}px`,
                textShadow: "0 0 24px rgba(0,0,0,0.95)",
              }}
            >
              {currentWord.text}
            </div>
          )}

          {/* SHOT 2: Partial sage-green highlight block behind left portion of hero word */}
          {shotMode === 2 && (
            <div className="relative inline-block font-extrabold leading-none" style={{ fontSize: `${heroPx}px` }}>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 inset-y-0 rounded-[2px]"
                style={{
                  width: "68%",
                  backgroundColor: sageBlock,
                }}
              />
              <span className="relative z-10 px-2">
                {Array.from(currentWord.text).map((ch, ci, arr) => {
                  const inBlock = ci < Math.ceil(arr.length * 0.66);
                  return (
                    <span
                      key={ci}
                      style={{
                        color: inBlock ? "#0a0f0a" : "#ffffff",
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
