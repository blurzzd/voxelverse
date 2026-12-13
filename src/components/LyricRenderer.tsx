import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EffectDispatcher } from "../effects/EffectDispatcher";
import { isAdvancedEffect } from "../effects/registry";
import { usePrefersReducedMotion } from "../effects/types";
import {
  DEFAULT_EFFECT_PARAMS,
  type ColorPalette,
  type LyricLine,
  type LyricWord,
  type VisualSettings,
} from "../types";

interface LyricRendererProps {
  lines: LyricLine[];
  activeIndex: number;
  effectiveTimeMs: number;
  settings: VisualSettings;
  palette: ColorPalette;
  singleLine?: boolean;
  maxContextLines?: number;
  fontSizeScale?: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

const WordToken: React.FC<{
  word: LyricWord;
  effectiveTimeMs: number;
  animationStyle: VisualSettings["animationStyle"];
  activeColor: string;
  baseColor: string;
  glowColor: string;
  glowStrength: number;
}> = React.memo(
  ({ word, effectiveTimeMs, animationStyle, activeColor, baseColor, glowColor, glowStrength }) => {
    const duration = Math.max(80, word.endMs - word.startMs);
    const progress = clamp01((effectiveTimeMs - word.startMs) / duration);
    const isActive = effectiveTimeMs >= word.startMs && effectiveTimeMs <= word.endMs;
    const isPast = effectiveTimeMs > word.endMs;

    if (animationStyle === "karaoke") {
      const pct = Math.round(progress * 1000) / 10;
      const liftY = isActive ? -2.2 * Math.sin(progress * Math.PI) : 0;
      const scale = isActive ? 1 + 0.045 * Math.sin(progress * Math.PI) : 1;
      const glowPx = Math.round((glowStrength / 100) * 18);

      return (
        <span
          className="inline-block mr-[0.28em] will-change-transform"
          style={{
            transform: `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`,
            transition: "transform 80ms linear",
            backgroundImage: `linear-gradient(90deg, ${activeColor} 0%, ${activeColor} ${pct}%, color-mix(in srgb, ${baseColor} 42%, transparent) ${Math.min(100, pct + 3)}%, color-mix(in srgb, ${baseColor} 42%, transparent) 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter:
              glowPx > 0 && (isActive || isPast)
                ? `drop-shadow(0 0 ${Math.max(4, glowPx)}px ${glowColor}) drop-shadow(0 2px 6px rgba(0,0,0,0.68))`
                : "drop-shadow(0 2px 6px rgba(0,0,0,0.65))",
          }}
        >
          {word.text}
        </span>
      );
    }

    if (animationStyle === "typewriter") {
      const revealed = isActive || isPast;
      const opacity = isPast ? 1 : isActive ? 0.25 + progress * 0.75 : 0.14;
      const yOffset = isPast ? 0 : isActive ? (1 - progress) * 8 : 10;
      const glowPx = Math.round((glowStrength / 100) * 16);

      return (
        <span
          className="inline-block mr-[0.28em] will-change-transform"
          style={{
            opacity,
            transform: `translate3d(0, ${yOffset.toFixed(2)}px, 0)`,
            transition: "opacity 120ms ease-out, transform 140ms cubic-bezier(0.22, 1, 0.36, 1)",
            color: revealed ? activeColor : baseColor,
            textShadow:
              revealed && glowPx > 0
                ? `0 0 ${glowPx}px ${glowColor}, 0 2px 10px rgba(0,0,0,0.75)`
                : "0 2px 8px rgba(0,0,0,0.65)",
          }}
        >
          {word.text}
        </span>
      );
    }

    if (animationStyle === "highway") {
      const pct = Math.round(progress * 1000) / 10;
      const glowPx = Math.round((glowStrength / 100) * 18);
      const zPop = isActive ? Math.round(18 * Math.sin(progress * Math.PI)) : 0;

      return (
        <span
          className="inline-block mr-[0.28em] will-change-transform"
          style={{
            transform: `translate3d(0, 0, ${zPop}px)`,
            transition: "transform 90ms linear",
            backgroundImage: `linear-gradient(90deg, ${activeColor} 0%, ${activeColor} ${pct}%, color-mix(in srgb, ${baseColor} 50%, transparent) ${Math.min(100, pct + 4)}%, color-mix(in srgb, ${baseColor} 50%, transparent) 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter:
              glowPx > 0 && (isActive || isPast)
                ? `drop-shadow(0 0 ${Math.max(5, glowPx)}px ${glowColor}) drop-shadow(0 4px 10px rgba(0,0,0,0.75))`
                : "drop-shadow(0 4px 8px rgba(0,0,0,0.7))",
          }}
        >
          {word.text}
        </span>
      );
    }

    // Kinetic Line Drift: subtle per-word shimmer & highlight inside the active glowing line
    const glowPx = Math.round((glowStrength / 100) * 20);
    const scale = isActive ? 1.035 : 1;
    return (
      <span
        className="inline-block mr-[0.28em] will-change-transform"
        style={{
          color: isActive || isPast ? activeColor : baseColor,
          opacity: isActive || isPast ? 1 : 0.78,
          transform: `scale(${scale})`,
          transition: "color 140ms ease, opacity 140ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
          textShadow:
            glowPx > 0
              ? `0 0 ${glowPx}px ${glowColor}, 0 2px 12px rgba(0,0,0,0.78)`
              : "0 2px 10px rgba(0,0,0,0.75)",
        }}
      >
        {word.text}
      </span>
    );
  }
);

WordToken.displayName = "WordToken";

export const LyricRenderer: React.FC<LyricRendererProps> = ({
  lines,
  activeIndex,
  effectiveTimeMs,
  settings,
  palette,
  singleLine = false,
  maxContextLines,
  fontSizeScale = 1,
}) => {
  const activeColor = settings.matchAlbumArtColor ? palette.primary : settings.highlightColor;
  const glowColor = settings.matchAlbumArtColor ? palette.glow : `${settings.highlightColor}bb`;
  const contextRadius = maxContextLines ?? settings.contextLines;
  const effectiveFontSize = Math.round(settings.fontSize * fontSizeScale);

  const alignClass =
    settings.textAlign === "left"
      ? "items-start text-left"
      : settings.textAlign === "right"
        ? "items-end text-right"
        : "items-center text-center";

  const visibleSlice = useMemo(() => {
    if (lines.length === 0) return [];
    const center = activeIndex < 0 ? 0 : activeIndex;
    if (singleLine) {
      return [{ line: lines[center], index: center, distance: 0 }];
    }
    const start = Math.max(0, center - contextRadius);
    const end = Math.min(lines.length - 1, center + contextRadius);
    const out: { line: LyricLine; index: number; distance: number }[] = [];
    for (let i = start; i <= end; i++) {
      out.push({
        line: lines[i],
        index: i,
        distance: i - center,
      });
    }
    return out;
  }, [lines, activeIndex, singleLine, contextRadius]);

  const reducedMotion = usePrefersReducedMotion();

  if (lines.length === 0) {
    return null;
  }

  // Dispatch any of the 31 modular advanced effects while preserving all 4 classic styles below
  if (isAdvancedEffect(settings.animationStyle)) {
    return (
      <EffectDispatcher
        style={settings.animationStyle}
        lines={lines}
        activeIndex={activeIndex}
        effectiveTimeMs={effectiveTimeMs}
        settings={settings}
        palette={palette}
        params={settings.effectParams ?? DEFAULT_EFFECT_PARAMS}
        activeColor={activeColor}
        glowColor={glowColor}
        effectiveFontSize={effectiveFontSize}
        singleLine={singleLine}
        reducedMotion={reducedMotion}
      />
    );
  }

  // True 3D Highway Depth Mode: individual words approach continuously from the
  // horizon with mathematically equal 3D slot spacing (zero overlap, constant fontSize).
  if (settings.animationStyle === "highway") {
    // Flatten nearby lines into an ordered word array
    const center = activeIndex < 0 ? 0 : activeIndex;
    const startLine = Math.max(0, center - 1);
    const endLine = Math.min(lines.length - 1, center + 3);

    const allWords: { key: string; word: LyricWord }[] = [];
    for (let li = startLine; li <= endLine; li++) {
      const line = lines[li];
      for (let wi = 0; wi < line.words.length; wi++) {
        allWords.push({
          key: `${line.id}-w-${wi}`,
          word: line.words[wi],
        });
      }
    }

    if (allWords.length === 0) return null;

    // Compute a smooth, continuous fractional index `cursor` for the current playback time
    // so every word marches forward at an exact, equal 3D step with zero bunching.
    let activeIdx = 0;
    let cursor = 0;

    if (effectiveTimeMs <= allWords[0].word.startMs) {
      activeIdx = 0;
      const leadSec = (allWords[0].word.startMs - effectiveTimeMs) / 1000;
      cursor = -Math.min(1.5, leadSec * 0.6);
    } else {
      let found = false;
      for (let i = 0; i < allWords.length; i++) {
        const w = allWords[i].word;
        const nextW = allWords[i + 1]?.word;
        if (effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs) {
          activeIdx = i;
          const dur = Math.max(80, w.endMs - w.startMs);
          cursor = i + clamp01((effectiveTimeMs - w.startMs) / dur);
          found = true;
          break;
        }
        if (nextW && effectiveTimeMs > w.endMs && effectiveTimeMs < nextW.startMs) {
          activeIdx = i + 1;
          const gap = Math.max(80, nextW.startMs - w.endMs);
          // Ease smoothly across pauses between words
          cursor = i + 1 - 0.15 * (1 - clamp01((effectiveTimeMs - w.endMs) / gap));
          found = true;
          break;
        }
      }
      if (!found) {
        activeIdx = allWords.length - 1;
        const last = allWords[allWords.length - 1].word;
        const pastSec = Math.max(0, (effectiveTimeMs - last.endMs) / 1000);
        cursor = allWords.length - 1 + Math.min(1.5, pastSec * 1.4);
      }
    }

    const glowPx = Math.round((settings.glowIntensity / 100) * 20);
    // Equal vertical step scaled to fontSize so words never collide regardless of font size
    const stepY = effectiveFontSize * 1.16;
    const stepZ = 165;

    // Render only a clean window of words: 1 passing word behind + up to 5 approaching words ahead
    const minSlot = -0.95;
    const maxSlot = 5.2;

    return (
      <div
        className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden"
        style={{
          perspective: "780px",
          perspectiveOrigin: "50% 62%",
          fontFamily: `"${settings.fontFamily}", "Plus Jakarta Sans", system-ui, sans-serif`,
          fontWeight: settings.fontWeight,
          letterSpacing: `${settings.letterSpacing}em`,
        }}
      >
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {allWords.map(({ key, word }, idx) => {
            const slot = idx - cursor;
            if (slot < minSlot || slot > maxSlot) return null;

            const isCurrent =
              idx === activeIdx ||
              (effectiveTimeMs >= word.startMs && effectiveTimeMs <= word.endMs);

            let y = 0;
            let z = 0;
            let rotX = 0;
            let opacity = 1;
            let blur = 0;

            if (slot >= 0) {
              // Equal, non-overlapping highway spacing receding smoothly into the horizon
              // Slight perspective curve on Y keeps visual gaps even as Z recedes
              y = -(slot * stepY * (1 - Math.min(0.28, slot * 0.045)));
              z = -(slot * stepZ);
              rotX = Math.min(24, slot * 5.2);
              opacity = Math.max(0, 1 - Math.pow(slot / maxSlot, 1.35));
              blur = slot < 0.35 ? 0 : Math.min(3.2, (slot - 0.35) * 0.65);
            } else {
              // Just-sung word glides cleanly forward & downward past the camera
              const exitT = Math.min(1, -slot / Math.abs(minSlot));
              y = exitT * (stepY * 1.15);
              z = exitT * 230;
              rotX = -exitT * 14;
              opacity = Math.max(0, 1 - exitT * 1.2);
              blur = exitT * 3.5;
            }

            if (opacity <= 0.01) return null;

            // Anchor active word slightly lower in the viewport so upcoming highway words have room above
            const baseOffsetY = Math.round(effectiveFontSize * 0.75);

            return (
              <div
                key={key}
                className="absolute whitespace-nowrap pointer-events-none will-change-transform leading-none"
                style={{
                  // Constant fontSize — 3D depth comes purely from perspective + Z translation
                  fontSize: `${effectiveFontSize}px`,
                  transform: `translate3d(0px, ${(y + baseOffsetY).toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(1)}deg)`,
                  opacity,
                  filter: blur > 0.12 ? `blur(${blur.toFixed(2)}px)` : "none",
                  color: isCurrent ? activeColor : settings.textColor,
                  textShadow: isCurrent
                    ? `0 0 ${Math.max(8, glowPx)}px ${glowColor}, 0 4px 16px rgba(0,0,0,0.85)`
                    : `0 0 ${Math.round(glowPx * 0.3)}px ${glowColor}44, 0 4px 12px rgba(0,0,0,0.82)`,
                  zIndex: Math.round(1000 + z),
                }}
              >
                {word.text}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full flex flex-col justify-center ${alignClass} gap-3 px-4`}
      style={{
        fontFamily: `"${settings.fontFamily}", "Plus Jakarta Sans", system-ui, sans-serif`,
        fontWeight: settings.fontWeight,
        letterSpacing: `${settings.letterSpacing}em`,
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {visibleSlice.map(({ line, index, distance }) => {
          const isCurrent = index === activeIndex || (activeIndex === -1 && index === 0);
          const absDist = Math.abs(distance);
          const isPastLine = distance < 0;

          const blurPx = isCurrent
            ? 0
            : settings.animationStyle === "kinetic"
              ? Math.min(4.5, absDist * 1.8)
              : Math.min(2.2, absDist * 0.9);

          const opacity = isCurrent
            ? 1
            : isPastLine
              ? Math.max(0.16, 0.42 - absDist * 0.14)
              : Math.max(0.24, 0.58 - absDist * 0.16);

          const scale = isCurrent
            ? settings.animationStyle === "kinetic"
              ? 1.04
              : 1.0
            : Math.max(0.78, 0.9 - absDist * 0.06);

          return (
            <motion.div
              key={line.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.92 }}
              animate={{
                opacity,
                y: 0,
                scale,
                filter: `blur(${blurPx}px)`,
              }}
              exit={{ opacity: 0, y: -18, scale: 0.9 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 26,
                mass: 0.75,
              }}
              className="max-w-full leading-[1.22] break-words"
              style={{
                fontSize: `${isCurrent ? effectiveFontSize : Math.round(effectiveFontSize * 0.78)}px`,
                transformOrigin:
                  settings.textAlign === "left"
                    ? "left center"
                    : settings.textAlign === "right"
                      ? "right center"
                      : "center center",
              }}
            >
              {isCurrent ? (
                <span>
                  {line.words.map((word, wIdx) => (
                    <WordToken
                      key={`${line.id}-w-${wIdx}`}
                      word={word}
                      effectiveTimeMs={effectiveTimeMs}
                      animationStyle={settings.animationStyle}
                      activeColor={activeColor}
                      baseColor={settings.textColor}
                      glowColor={glowColor}
                      glowStrength={settings.glowIntensity}
                    />
                  ))}
                </span>
              ) : (
                <span
                  style={{
                    color: settings.textColor,
                    textShadow: "0 2px 10px rgba(0,0,0,0.72)",
                  }}
                >
                  {line.text}
                </span>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
