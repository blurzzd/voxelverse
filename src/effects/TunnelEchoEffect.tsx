import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutCubic,
  getWordProgress,
  type EffectRenderProps,
} from "./types";

/**
 * TUNNEL ECHO — 1:1 Psychedelic Lavender Serif Fisheye & 3D Echo-Tunnel Effect
 * Replicates the reference video's signature aesthetic:
 *  - Heavy retro display serif (Playfair Display 900) in lavender-violet & pale lilac
 *  - Vertical 3-word perspective stack (tiny prev2 → medium prev1 → massive curved hero)
 *  - Curved optical fisheye barrel bend on the hero word
 *  - Multi-layer (6–8) receding 3D zoom-echo tunnel trails that fan out on word transitions
 *    and collapse smoothly into sharp focus as each word settles
 */
export const TunnelEchoEffect: React.FC<EffectRenderProps> = ({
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
  const trailLayers = Math.max(4, Math.min(8, params.echoCount + 2));

  // Signature dreamy lavender-violet + pale lilac palette
  const heroLavender = settings.matchAlbumArtColor ? activeColor : "#9f82c4";
  const lilacLight = "#dfd5ec";
  const trailTint = settings.matchAlbumArtColor ? activeColor : "#b79ed8";

  // Build a rolling window across previous & current line so stacks never go empty on line start
  const prevLine = center > 0 ? lines[center - 1] : null;
  const prevWords = prevLine ? prevLine.words : [];
  const currWords = activeLine.words;

  let activeWordIdx = currWords.findIndex(
    (w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs
  );
  if (activeWordIdx === -1) {
    const nextIdx = currWords.findIndex((w) => w.startMs > effectiveTimeMs);
    activeWordIdx = nextIdx === -1 ? Math.max(0, currWords.length - 1) : Math.max(0, nextIdx - 1);
  }

  const currentWord = currWords[activeWordIdx];
  if (!currentWord) return null;

  const getWordBack = (offset: number): string => {
    const idx = activeWordIdx - offset;
    if (idx >= 0) return currWords[idx].text;
    const pIdx = prevWords.length + idx;
    return pIdx >= 0 && pIdx < prevWords.length ? prevWords[pIdx].text : "";
  };

  const prev1Text = getWordBack(1);
  const prev2Text = getWordBack(2);

  const wordProg = getWordProgress(currentWord, effectiveTimeMs);
  const wordAgeMs = Math.max(0, effectiveTimeMs - currentWord.startMs);

  // Echo-tunnel trail swells strongly on entry (first ~280ms) and pulses subtly on big beats
  const settleT = clamp01(wordAgeMs / (300 / speed));
  const echoSpread = reducedMotion
    ? 0
    : (1 - easeOutCubic(settleT)) * (1.0 + intensity * 0.65) +
      (wordProg > 0.78 ? ((wordProg - 0.78) / 0.22) * 0.55 * intensity : 0);

  // Chunky heavy retro serif matching the reference video
  const serifStyle: React.CSSProperties = {
    fontFamily: '"Playfair Display", Georgia, serif',
    fontWeight: 900,
    letterSpacing: "-0.04em",
    lineHeight: 0.92,
  };

  // Auto-fit hero font size so long words stay centered and curved without clipping
  const len = Math.max(2, currentWord.text.length);
  const fit = Math.min(1.48, Math.max(0.76, 8.2 / Math.sqrt(len * 4.8)));
  const heroPx = Math.round(effectiveFontSize * (singleLine ? 0.9 : 1.52) * fit);
  const prev1Px = Math.round(heroPx * 0.48);
  const prev2Px = Math.round(heroPx * 0.26);

  // Curved fisheye barrel text renderer (smooth downward bowl curve + gentle edge taper)
  const renderFisheyeSerif = (text: string, curveBoost = 1) => {
    const chars = Array.from(text);
    const mid = (chars.length - 1) / 2;
    const amt = (0.65 + distortion * 0.75) * curveBoost;

    return (
      <span className="inline-flex items-baseline justify-center whitespace-nowrap">
        {chars.map((ch, i) => {
          const norm = chars.length > 1 ? (i - mid) / Math.max(1, mid) : 0;
          const r = Math.abs(norm);
          const yCurve = -(r * r * 16 * amt);
          const scaleY = 1 + (1 - r * r) * 0.16 * amt;
          const rotZ = norm * -7.5 * amt;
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
      className="relative w-full h-full min-h-[225px] flex flex-col items-center justify-center overflow-hidden px-6"
      style={{ ...serifStyle, perspective: "680px" }}
    >
      {/* Smoky lavender-violet radial vignette atmosphere */}
      {!singleLine && (
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 42%, rgba(159, 130, 196, 0.34) 85%, rgba(120, 96, 152, 0.28) 100%)",
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeLine.id}-te-${activeWordIdx}`}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0.3, scale: 0.86, y: -14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.14, y: 14 }}
          transition={{ duration: Math.max(0.1, 0.19 / speed), ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center justify-center text-center max-w-full"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Top-most distant previous word (prev2) */}
          {!singleLine && prev2Text && (
            <div
              className="mb-0.5 select-none"
              style={{
                fontSize: `${prev2Px}px`,
                color: lilacLight,
                opacity: 0.72,
                textShadow: "0 4px 12px rgba(0,0,0,0.65)",
              }}
            >
              {prev2Text}
            </div>
          )}

          {/* Middle approaching previous word (prev1) with subtle receding echo */}
          {!singleLine && prev1Text && (
            <div className="relative mb-3 select-none">
              {!reducedMotion &&
                echoSpread > 0.08 &&
                Array.from({ length: Math.min(4, trailLayers) }, (_, idx) => {
                  const step = idx + 1;
                  return (
                    <div
                      key={`p1-e-${step}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      style={{
                        fontSize: `${prev1Px}px`,
                        color: lilacLight,
                        opacity: Math.max(0.05, (0.36 - idx * 0.08) * Math.min(1, echoSpread)),
                        transform: `translate3d(0, ${(-step * 6 * echoSpread).toFixed(1)}px, 0) scale(${(1 - step * 0.065 * echoSpread).toFixed(3)})`,
                        filter: `blur(${(step * 0.5).toFixed(1)}px)`,
                      }}
                    >
                      {prev1Text}
                    </div>
                  );
                })}
              <div
                className="relative z-10"
                style={{
                  fontSize: `${prev1Px}px`,
                  color: lilacLight,
                  textShadow: "0 6px 18px rgba(0,0,0,0.72)",
                }}
              >
                {renderFisheyeSerif(prev1Text, 0.55)}
              </div>
            </div>
          )}

          {/* Massive foreground hero word with 3D receding zoom-echo tunnel trails */}
          <div className="relative flex items-center justify-center">
            {!reducedMotion &&
              Array.from({ length: trailLayers }, (_, idx) => {
                const layer = idx + 1;
                const trailFactor = Math.max(0.14, echoSpread);
                const yShift = -layer * 11 * trailFactor;
                const scaleStep = Math.max(0.45, 1 - layer * 0.075 * trailFactor);
                const layerOp = Math.max(
                  0.04,
                  (0.42 - idx * 0.052) * Math.min(1, trailFactor * 1.15)
                );

                return (
                  <div
                    key={`hero-echo-${layer}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center select-none will-change-transform"
                    style={{
                      fontSize: `${heroPx}px`,
                      color: trailTint,
                      opacity: layerOp,
                      transform: `translate3d(0, ${yShift.toFixed(1)}px, ${(-layer * 18).toFixed(0)}px) scale(${scaleStep.toFixed(3)})`,
                      filter: `blur(${(layer * 0.55 * trailFactor).toFixed(1)}px)`,
                    }}
                  >
                    {renderFisheyeSerif(currentWord.text, 0.95)}
                  </div>
                );
              })}

            {/* Crisp foreground hero serif word */}
            <div
              className="relative z-10 will-change-transform"
              style={{
                fontSize: `${heroPx}px`,
                color: heroLavender,
                filter:
                  !reducedMotion && echoSpread > 0.45
                    ? `blur(${((echoSpread - 0.45) * 2.2).toFixed(1)}px)`
                    : "none",
                textShadow: `0 10px 28px rgba(0,0,0,0.78), 0 0 ${Math.round(14 * intensity)}px ${heroLavender}55`,
              }}
            >
              {renderFisheyeSerif(currentWord.text, 1)}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
