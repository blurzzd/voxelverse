import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutCubic,
  seededUnit,
  type EffectRenderProps,
} from "./types";

function getActiveWordContext(
  lines: EffectRenderProps["lines"],
  center: number,
  effectiveTimeMs: number
) {
  const activeLine = lines[center];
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

  const prevWords = prevLine ? prevLine.words : [];
  const nextWords = nextLine ? nextLine.words : [];

  const getRelWord = (offset: number): string => {
    const idx = activeWordIdx + offset;
    if (idx >= 0 && idx < words.length) return words[idx].text;
    if (idx < 0) {
      const pIdx = prevWords.length + idx;
      return pIdx >= 0 && pIdx < prevWords.length ? prevWords[pIdx].text : "";
    }
    const nIdx = idx - words.length;
    return nIdx >= 0 && nIdx < nextWords.length ? nextWords[nIdx].text : "";
  };

  return { activeLine, words, activeWordIdx, currentWord, getRelWord };
}

export const StudioPackA: React.FC<EffectRenderProps> = ({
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

  const { words, activeWordIdx, currentWord, getRelWord } = getActiveWordContext(
    lines,
    center,
    effectiveTimeMs
  );
  const intensity = params.intensity / 100;
  const distortion = params.distortion / 100;
  const speed = Math.max(0.4, params.speed);
  const wordAgeMs = Math.max(0, effectiveTimeMs - currentWord.startMs);
  const snapT = clamp01(wordAgeMs / (180 / speed));
  const snapRemain = reducedMotion ? 0 : 1 - easeOutCubic(snapT);
  const globalWordIdx = center * 7 + activeWordIdx;

  const grotesk: React.CSSProperties = {
    fontFamily: '"Inter", "Plus Jakarta Sans", system-ui, sans-serif',
    letterSpacing: "-0.035em",
  };

  // 1. SHIP VIOLET (01-ship-violet.mp4)
  // Violet edge aura, asymmetric olive prev/italic-next, bold lilac hero, occasional violet tag pill & whip blur
  if (style === "ship-violet") {
    const heroLilac = settings.matchAlbumArtColor ? activeColor : "#c8a9f2";
    const oliveText = "#b4b27a";
    const prevWord = getRelWord(-1);
    const nextWord = getRelWord(1);
    const showPillOnNext = globalWordIdx % 3 === 1;
    const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.95 : 1.38));
    const subPx = Math.round(heroPx * 0.36);

    return (
      <div
        className="relative w-full h-full min-h-[215px] flex items-center justify-center overflow-hidden px-6"
        style={grotesk}
      >
        {!singleLine && (
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(164, 114, 214, 0.45) 88%, rgba(145, 92, 198, 0.38) 100%)",
            }}
          />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-sv-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.2, y: 18, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 1.06 }}
            transition={{ duration: Math.max(0.09, 0.16 / speed), ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center justify-center text-center"
            style={{
              filter: snapRemain > 0.12 ? `blur(${(snapRemain * 5.5 * intensity).toFixed(1)}px)` : "none",
            }}
          >
            {!singleLine && prevWord && (
              <div
                className="font-semibold mb-2.5"
                style={{
                  fontSize: `${subPx}px`,
                  color: oliveText,
                  transform: "translateX(-28px)",
                }}
              >
                {prevWord}
              </div>
            )}
            <div
              className="font-extrabold leading-none"
              style={{
                fontSize: `${heroPx}px`,
                color: heroLilac,
                textShadow: `0 8px 26px rgba(0,0,0,0.78), 0 0 ${Math.round(14 * intensity)}px ${heroLilac}44`,
              }}
            >
              {currentWord.text}
            </div>
            {!singleLine && nextWord && (
              <div
                className="mt-3 font-semibold italic"
                style={{
                  fontSize: `${subPx}px`,
                  transform: "translateX(26px)",
                  ...(showPillOnNext
                    ? {
                        backgroundColor: "#a970e8",
                        color: "#0b0714",
                        padding: "1px 7px",
                        borderRadius: "3px",
                      }
                    : { color: oliveText }),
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

  // 2. REEL MAGENTA (02-reel-magenta.mp4)
  // Hot magenta grainy vignette, crisp pure-white towering hourglass vertical reel / tight 2-word punch
  if (style === "reel-magenta") {
    const isTowerShot = !singleLine && globalWordIdx % 4 === 0;
    const stackOffsets = isTowerShot ? [-3, -2, -1, 0, 1, 2] : singleLine ? [0] : [0, 1];
    const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.95 : 1.32));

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
                "radial-gradient(ellipse at center, transparent 36%, rgba(196, 56, 138, 0.5) 86%, rgba(218, 72, 158, 0.44) 100%)",
            }}
          />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-rm-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.25, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
            transition={{ duration: Math.max(0.08, 0.15 / speed), ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center justify-center text-center"
            style={{
              transform: reducedMotion ? "none" : `rotate(${isTowerShot ? -4 : globalWordIdx % 2 === 0 ? -2 : 1.5}deg)`,
              lineHeight: 0.92,
            }}
          >
            {stackOffsets.map((off) => {
              const txt = getRelWord(off);
              if (!txt) return null;
              const dist = Math.abs(off);
              const scale = isTowerShot ? Math.max(0.36, 1.0 - dist * 0.21) : off === 0 ? 1 : 0.88;
              return (
                <div
                  key={`rm-slot-${off}`}
                  className="font-bold whitespace-nowrap"
                  style={{
                    fontSize: `${Math.round(heroPx * scale)}px`,
                    color: "#ffffff",
                    opacity: dist === 0 ? 1 : Math.max(0.5, 0.92 - dist * 0.14),
                    textShadow: "0 6px 22px rgba(0,0,0,0.75)",
                  }}
                >
                  {txt}
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 3. FISHEYE GOLD (03-fisheye-visual-gold.mp4)
  // Brushed bronze-gold vignette, stacked warm-gold prev2/prev1 above massive curved cream-gold barrel hero
  if (style === "fisheye-gold") {
    const heroCream = settings.matchAlbumArtColor ? activeColor : "#f3e4bf";
    const bronzeGold = "#c49a5a";
    const prev1 = getRelWord(-1);
    const prev2 = getRelWord(-2);
    const len = Math.max(2, currentWord.text.length);
    const fit = Math.min(1.48, Math.max(0.75, 8.2 / Math.sqrt(len * 4.6)));
    const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.92 : 1.56) * fit);
    const chars = Array.from(currentWord.text);
    const mid = (chars.length - 1) / 2;
    const amt = 0.7 + distortion * 0.7;

    return (
      <div
        className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden px-6"
        style={{ ...grotesk, fontWeight: 900, letterSpacing: "-0.045em" }}
      >
        {!singleLine && (
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 38%, rgba(186, 138, 72, 0.48) 86%, rgba(160, 114, 52, 0.42) 100%)",
            }}
          />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-fg-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.3, scale: 0.86, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.1, y: 10 }}
            transition={{ duration: Math.max(0.09, 0.17 / speed), ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center justify-center text-center leading-none"
          >
            {!singleLine && prev2 && (
              <div style={{ fontSize: `${Math.round(heroPx * 0.25)}px`, color: bronzeGold, opacity: 0.78 }}>
                {prev2}
              </div>
            )}
            {!singleLine && prev1 && (
              <div
                className="mb-1.5"
                style={{
                  fontSize: `${Math.round(heroPx * 0.48)}px`,
                  color: bronzeGold,
                  textShadow: "0 4px 16px rgba(0,0,0,0.68)",
                }}
              >
                {prev1}
              </div>
            )}

            <div className="relative flex items-center justify-center">
              {/* Subtle 3D gold echo trail during punch-in */}
              {snapRemain > 0.1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
                  style={{
                    fontSize: `${heroPx}px`,
                    color: bronzeGold,
                    opacity: snapRemain * 0.45,
                    transform: `translate3d(0, ${(-snapRemain * 14).toFixed(1)}px, 0) scale(${(1 - snapRemain * 0.1).toFixed(3)})`,
                    filter: `blur(${(snapRemain * 3).toFixed(1)}px)`,
                  }}
                >
                  {currentWord.text}
                </div>
              )}
              <span
                className="relative z-10 inline-flex items-baseline justify-center whitespace-nowrap"
                style={{
                  fontSize: `${heroPx}px`,
                  color: heroCream,
                  textShadow: "0 10px 28px rgba(0,0,0,0.78)",
                }}
              >
                {chars.map((ch, i) => {
                  const norm = chars.length > 1 ? (i - mid) / Math.max(1, mid) : 0;
                  const r = Math.abs(norm);
                  const yCurve = -(r * r * 16 * amt);
                  const scaleY = 1 + (1 - r * r) * 0.16 * amt;
                  const rotZ = norm * -7 * amt;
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
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 4. RUSH CYAN (04-rush-cyan.mp4)
  // Arctic cyan aura, outward speed-streaks, distant pink upcoming words rushing into crisp ice-white hero
  if (style === "rush-cyan") {
    const iceWhite = settings.matchAlbumArtColor ? activeColor : "#e6f5fa";
    const pinkUpcoming = "#f29ec4";
    const next1 = getRelWord(1);
    const next2 = getRelWord(2);
    const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.94 : 1.38));

    return (
      <div
        className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden px-6"
        style={{ ...grotesk, perspective: "620px" }}
      >
        {!singleLine && (
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 34%, rgba(62, 162, 186, 0.5) 86%, rgba(44, 134, 158, 0.44) 100%)",
            }}
          />
        )}
        {/* Outward warp starfield streaks */}
        {!reducedMotion && !singleLine && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45">
            {Array.from({ length: 12 }, (_, i) => {
              const ang = (i / 12) * 360;
              const phase = ((effectiveTimeMs * 0.0014 * speed + i * 0.19) % 1);
              const dist = 24 + phase * 110;
              return (
                <span
                  key={`rc-ray-${i}`}
                  className="absolute left-1/2 top-1/2 w-5 h-[1.5px] rounded-full bg-pink-200/80"
                  style={{
                    transform: `rotate(${ang}deg) translateX(${dist.toFixed(1)}px)`,
                    opacity: Math.sin(phase * Math.PI) * intensity,
                  }}
                />
              );
            })}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-rc-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.15, scale: 0.55, y: -22 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.55, y: 38, filter: "blur(7px)" }
            }
            transition={{ duration: Math.max(0.1, 0.19 / speed), ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center justify-center text-center"
          >
            {!singleLine && next2 && (
              <div
                className="font-semibold"
                style={{
                  fontSize: `${Math.round(heroPx * 0.24)}px`,
                  color: pinkUpcoming,
                  opacity: 0.55,
                  transform: `translateX(${globalWordIdx % 2 === 0 ? -16 : 16}px)`,
                }}
              >
                {next2}
              </div>
            )}
            {!singleLine && next1 && (
              <div
                className="font-bold mb-1.5"
                style={{
                  fontSize: `${Math.round(heroPx * 0.42)}px`,
                  color: pinkUpcoming,
                  opacity: 0.9,
                  transform: `translateX(${globalWordIdx % 2 === 0 ? 18 : -18}px)`,
                }}
              >
                {next1}
              </div>
            )}
            <div
              className="font-extrabold leading-none"
              style={{
                fontSize: `${heroPx}px`,
                color: iceWhite,
                textShadow: "0 10px 26px rgba(0,0,0,0.82)",
              }}
            >
              {currentWord.text}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 5. TORQUE LIME (05-torque-lime.mp4)
  // Acid-lime & steel aura, 3D rotational tumbling words with thick periwinkle-violet 3D extruded shadows + upside-down exit
  if (style === "torque-lime") {
    const acidLime = settings.matchAlbumArtColor ? activeColor : "#b8f244";
    const prevWord = getRelWord(-1);
    const nextWord = getRelWord(1);
    const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.94 : 1.38));
    const tilt = ((seededUnit(`${activeLine.id}-tl-${activeWordIdx}`) * 10) || 6);
    const violetExtrude =
      "-1px -1px 0 #8b8cf8, -2px -2px 0 #818cf8, -3px -3px 0 #7c7ef2, -4px -4px 0 #6d70e8, -5px -5px 0 #6366f1, -6px -6px 0 #5558df, -7px -7px 12px rgba(0,0,0,0.75)";

    return (
      <div
        className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden px-6"
        style={{ ...grotesk, perspective: "580px" }}
      >
        {!singleLine && (
          <div
            className="pointer-events-none absolute inset-0 opacity-42"
            style={{
              background:
                "radial-gradient(circle at 12% 85%, rgba(164, 212, 62, 0.45), transparent 52%), radial-gradient(circle at 88% 15%, rgba(132, 148, 214, 0.4), transparent 52%), radial-gradient(circle at 90% 85%, rgba(154, 206, 56, 0.42), transparent 50%)",
            }}
          />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeLine.id}-tl-${activeWordIdx}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0.2, rotateX: -52, rotateZ: tilt * 1.4, scale: 0.85 }}
            animate={{ opacity: 1, rotateX: 0, rotateZ: reducedMotion ? 0 : tilt, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateX: 62, rotateZ: -tilt }}
            transition={{ duration: Math.max(0.11, 0.2 / speed), ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center justify-center text-center leading-none"
            style={{ transformStyle: "preserve-3d" }}
          >
            {!singleLine && nextWord && (
              <div
                className="font-extrabold mb-1"
                style={{
                  fontSize: `${Math.round(heroPx * 0.56)}px`,
                  color: "#edf5d8",
                  textShadow: "0 4px 14px rgba(0,0,0,0.75)",
                }}
              >
                {nextWord}
              </div>
            )}
            <div
              className="font-black"
              style={{
                fontSize: `${heroPx}px`,
                color: acidLime,
                textShadow: violetExtrude,
              }}
            >
              {currentWord.text}
            </div>
            {!singleLine && prevWord && (
              <div
                className="font-bold mt-2 opacity-60"
                style={{
                  fontSize: `${Math.round(heroPx * 0.48)}px`,
                  color: "#d4e0be",
                  transform: "scaleY(-1) rotateX(34deg)",
                }}
              >
                {prevWord}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 6. FLEX BLUE (06-flex-blue.mp4)
  // Cobalt-steel blue aura, progressive horizontal sentence build with active word popping in electric periwinkle blue
  const electricBlue = settings.matchAlbumArtColor ? activeColor : "#7ea2ff";
  const powderIce = "#d8e6fa";
  const visibleWords = words.slice(0, activeWordIdx + 1);
  const isItalicPunch = visibleWords.length <= 2;

  return (
    <div
      className="relative w-full h-full min-h-[200px] flex items-center justify-center overflow-hidden px-6"
      style={grotesk}
    >
      {!singleLine && (
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 32%, rgba(76, 114, 186, 0.52) 86%, rgba(56, 92, 168, 0.46) 100%)",
          }}
        />
      )}
      <div
        className={`relative z-10 flex flex-wrap items-baseline justify-center gap-x-[0.26em] gap-y-1 max-w-4xl leading-[1.08] font-extrabold ${
          isItalicPunch ? "italic" : ""
        }`}
        style={{ fontSize: `${Math.round(effectiveFontSize * 1.06)}px` }}
      >
        {visibleWords.map((w, wi) => {
          const isCurrent = wi === activeWordIdx;
          return (
            <motion.span
              key={`${activeLine.id}-fb-${wi}`}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 14, scaleX: 1.18 }}
              animate={{ opacity: 1, x: 0, scaleX: 1 }}
              transition={{ duration: Math.max(0.08, 0.16 / speed), ease: [0.22, 1, 0.36, 1] }}
              className="inline-block will-change-transform"
              style={{
                color: isCurrent ? electricBlue : wi % 2 === 0 ? "#ffffff" : powderIce,
                textShadow: isCurrent
                  ? `0 0 ${Math.round(14 * intensity)}px ${electricBlue}77, 0 6px 20px rgba(0,0,0,0.78)`
                  : "0 5px 18px rgba(0,0,0,0.75)",
              }}
            >
              {w.text}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
};
