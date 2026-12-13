import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  getAlignClasses,
  getWordProgress,
  seededUnit,
  type EffectRenderProps,
} from "./types";

const CYBER_GLYPHS = "アイウエオカキクケコサシスセソタチツテト0123456789ABCDEF#$%*";

export const SignatureEffects: React.FC<EffectRenderProps> = ({
  style,
  lines,
  activeIndex,
  effectiveTimeMs,
  settings,
  palette,
  params,
  activeColor,
  glowColor,
  effectiveFontSize,
  reducedMotion,
}) => {
  const center = activeIndex < 0 ? 0 : activeIndex;
  const activeLine = lines[center];
  if (!activeLine) return null;

  const alignCls = getAlignClasses(settings.textAlign);
  const speedDur = Math.max(0.16, 0.5 / Math.max(0.4, params.speed));
  const intensity = params.intensity / 100;
  const glowPx = Math.round((settings.glowIntensity / 100) * 22);
  const baseFontStyle: React.CSSProperties = {
    fontFamily: `"${settings.fontFamily}", "Plus Jakarta Sans", system-ui, sans-serif`,
    fontWeight: settings.fontWeight,
    letterSpacing: `${settings.letterSpacing}em`,
  };

  // 32. HOLOGRAM — Volumetric Cybernetic Projection with Scanlines & Emitter Base
  if (style === "hologram") {
    const hoverY = reducedMotion ? 0 : Math.sin(effectiveTimeMs / (720 / params.speed)) * 5 * intensity;
    const scanOffset = reducedMotion ? 0 : (effectiveTimeMs * 0.06 * params.speed) % 8;
    const glitchTick = Math.floor(effectiveTimeMs / 130);
    const isGlitchFrame = !reducedMotion && (glitchTick * 17) % 19 === 0;
    const glitchX = isGlitchFrame ? ((glitchTick % 2 === 0 ? 1 : -1) * 5 * (params.distortion / 100)) : 0;

    return (
      <div
        className={`relative w-full h-full min-h-[200px] flex flex-col items-center justify-center px-6 overflow-hidden`}
        style={{ ...baseFontStyle, perspective: "760px" }}
      >
        {/* Holographic upward emitter glow cone */}
        <div
          className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-64 h-10 rounded-full blur-xl opacity-45"
          style={{
            background: `radial-gradient(ellipse at center, #22d3ee, ${activeColor}66 55%, transparent 78%)`,
          }}
        />
        <div
          className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-44 h-[2px] rounded-full opacity-70"
          style={{
            background: `linear-gradient(90deg, transparent, #22d3ee, ${activeColor}, transparent)`,
            boxShadow: `0 0 14px #22d3ee`,
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.25, y: 20 }}
            animate={{ opacity: 0.96, scaleY: 1, y: hoverY }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.15, y: -16 }}
            transition={{ duration: speedDur * 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-w-full leading-[1.24] break-words text-center will-change-transform"
            style={{
              fontSize: `${effectiveFontSize}px`,
              transform: `translate3d(${glitchX.toFixed(1)}px, 0, 0) rotateX(6deg)`,
            }}
          >
            {/* Cyan/violet chromatic holo ghost */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none opacity-35"
                style={{
                  transform: `translate3d(${(2.5 + glitchX * 0.6).toFixed(1)}px, -1.5px, -12px)`,
                  color: "#22d3ee",
                  filter: "blur(1.2px)",
                }}
              >
                {activeLine.text}
              </div>
            )}

            {/* Main volumetric scanline-masked words */}
            <div className="relative z-10">
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                const past = effectiveTimeMs > w.endMs;
                return (
                  <span
                    key={`${activeLine.id}-holo-${wi}`}
                    className="inline-block mr-[0.28em]"
                    style={{
                      backgroundImage: `repeating-linear-gradient(0deg, ${
                        active || past ? "#67e8f9" : "#e0f2fe"
                      } 0px, ${active || past ? "#67e8f9" : "#e0f2fe"} 2.5px, rgba(34,211,238,0.38) 2.5px, rgba(34,211,238,0.38) 4px)`,
                      backgroundPosition: `0 ${scanOffset.toFixed(1)}px`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      filter: active
                        ? `drop-shadow(0 0 ${Math.max(10, glowPx)}px rgba(34,211,238,0.95)) drop-shadow(0 0 22px ${glowColor})`
                        : "drop-shadow(0 0 8px rgba(34,211,238,0.55))",
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 33. LIQUID CHROME — Iridescent Molten Mercury Wave Flow
  if (style === "liquid-chrome") {
    const flowShift = reducedMotion ? 0 : (effectiveTimeMs * 0.055 * params.speed) % 200;
    const wavePhase = (effectiveTimeMs / (340 / params.speed));
    const waveAmp = (params.distortion / 100) * 8 * intensity;

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: "blur(5px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.06, filter: "blur(5px)" }}
            transition={{ duration: speedDur * 0.9 }}
            className="max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${Math.round(effectiveFontSize * 1.04)}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const yWave = reducedMotion ? 0 : Math.sin(wavePhase + wi * 0.85) * waveAmp;
              const skew = reducedMotion ? 0 : Math.cos(wavePhase + wi * 0.85) * 6 * intensity;

              return (
                <span
                  key={`${activeLine.id}-lc-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transform: `translate3d(0, ${yWave.toFixed(1)}px, 0) skewX(${skew.toFixed(1)}deg) scale(${active ? 1.06 : 1})`,
                    transition: "transform 90ms linear",
                    backgroundImage: `linear-gradient(115deg, #e2e8f0 0%, #38bdf8 18%, #ffffff 32%, #c084fc 48%, #f472b6 64%, #fde68a 78%, #22d3ee 92%, #f8fafc 100%)`,
                    backgroundSize: "240% 240%",
                    backgroundPosition: `${(flowShift + wi * 16) % 200}% 50%`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    filter: active
                      ? `drop-shadow(0 0 ${Math.max(12, glowPx)}px ${glowColor}) drop-shadow(0 6px 14px rgba(0,0,0,0.88))`
                      : "drop-shadow(0 4px 10px rgba(0,0,0,0.82))",
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 34. NEON PULSE — Electric Glass-Tube Ignition & Authentic Flicker
  if (style === "neon-pulse") {
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-5`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: speedDur * 0.65 }}
            className="max-w-full leading-[1.24] break-words"
            style={{ fontSize: `${Math.round(effectiveFontSize * 1.04)}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const elapsed = effectiveTimeMs - w.startMs;
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const lit = active || past;

              // Authentic 160ms neon-tube ignition flicker right when a word turns on
              const flickerDim =
                !reducedMotion && active && elapsed >= 0 && elapsed < 160
                  ? (Math.floor(elapsed / 28) % 2 === 0 ? 1 : 0.32)
                  : 1;

              const neonCore = active ? "#ffffff" : activeColor;
              const halo1 = Math.round(8 + 10 * intensity);
              const halo2 = Math.round(20 + 22 * intensity);

              return (
                <span
                  key={`${activeLine.id}-np-${wi}`}
                  className="inline-block mr-[0.3em] transition-opacity duration-75"
                  style={{
                    opacity: lit ? flickerDim : 0.42,
                    color: lit ? neonCore : "transparent",
                    WebkitTextStroke: lit
                      ? `1px ${activeColor}`
                      : `1.5px rgba(255,255,255,0.34)`,
                    textShadow: lit
                      ? `0 0 6px #ffffff, 0 0 ${halo1}px ${activeColor}, 0 0 ${halo2}px ${glowColor}, 0 0 ${halo2 * 1.5}px ${activeColor}88`
                      : "0 2px 8px rgba(0,0,0,0.85)",
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 35. MATRIX CASCADE — Cybernetic Glyph Decode & Falling Rain Columns
  if (style === "matrix-rain") {
    const colCount = Math.max(6, Math.min(24, params.particleCount));
    const decodeTick = Math.floor(effectiveTimeMs / (48 / Math.max(0.4, params.speed)));

    return (
      <div
        className={`relative w-full h-full min-h-[190px] flex flex-col justify-center ${alignCls} px-5 overflow-hidden`}
        style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 700 }}
      >
        {/* Subtle vertical cyber-rain background columns */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
            {Array.from({ length: colCount }, (_, i) => {
              const leftPct = (i / colCount) * 100 + 2;
              const colSpeed = 1 + Math.abs(seededUnit(`mc-${i}`)) * 1.4;
              const yPct = ((effectiveTimeMs * 0.025 * colSpeed * params.speed + i * 37) % 130) - 25;
              const glyph = CYBER_GLYPHS[(decodeTick + i * 7) % CYBER_GLYPHS.length];
              return (
                <span
                  key={`rain-${i}`}
                  className="absolute text-[11px] leading-none"
                  style={{
                    left: `${leftPct.toFixed(1)}%`,
                    top: `${yPct.toFixed(1)}%`,
                    color: "#4ade80",
                    textShadow: "0 0 8px rgba(74,222,128,0.8)",
                  }}
                >
                  {glyph}
                </span>
              );
            })}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(3px)" }}
            transition={{ duration: speedDur * 0.6 }}
            className="relative z-10 max-w-full leading-[1.28] break-words"
            style={{ fontSize: `${Math.round(effectiveFontSize * 0.88)}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const chars = Array.from(w.text);

              // Decode letter-by-letter over the first 45% of each word's duration
              const lockedChars =
                reducedMotion || past
                  ? chars.length
                  : active
                    ? Math.floor(clamp01(p / 0.45) * chars.length)
                    : 0;

              const display = chars
                .map((ch, ci) => {
                  if (ci < lockedChars || !active) return ch;
                  return CYBER_GLYPHS[(decodeTick + wi * 13 + ci * 5) % CYBER_GLYPHS.length];
                })
                .join("");

              return (
                <span
                  key={`${activeLine.id}-mx-${wi}`}
                  className="inline-block mr-[0.34em]"
                  style={{
                    color: active ? "#86efac" : past ? "#4ade80" : "rgba(134, 239, 172, 0.36)",
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px rgba(74, 222, 128, 0.9), 0 2px 10px rgba(0,0,0,0.9)`
                      : "0 2px 8px rgba(0,0,0,0.85)",
                  }}
                >
                  {display}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 36. AURORA WAVE — Northern-Lights Ribbon Backdrop & Harmonic Word Flow
  const waveTime = (effectiveTimeMs / (520 / params.speed));
  const blurBg = Math.round(28 + (params.blurAmount / 100) * 32);
  const ribbonShift = reducedMotion ? 0 : Math.sin(waveTime * 0.35) * 18;

  return (
    <div
      className={`relative w-full h-full min-h-[200px] flex flex-col justify-center ${alignCls} px-6 overflow-hidden`}
      style={baseFontStyle}
    >
      {/* Drifting northern-lights aurora ribbon */}
      <div
        className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 h-24 rounded-full opacity-45"
        style={{
          transform: `translate3d(${ribbonShift.toFixed(1)}px, -50%, 0) skewY(-4deg)`,
          background: `linear-gradient(90deg, transparent, #2dd4bf, ${activeColor}, ${palette.secondary}, #a855f7, transparent)`,
          filter: `blur(${blurBg}px)`,
        }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeLine.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: speedDur * 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-full leading-[1.28] break-words"
          style={{ fontSize: `${effectiveFontSize}px` }}
        >
          {activeLine.words.map((w, wi) => {
            const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
            const past = effectiveTimeMs > w.endMs;
            const waveY = reducedMotion ? 0 : Math.sin(waveTime + wi * 0.72) * (7 * intensity);
            const waveRot = reducedMotion ? 0 : Math.cos(waveTime + wi * 0.72) * (2.5 * intensity);

            return (
              <span
                key={`${activeLine.id}-au-${wi}`}
                className="inline-block mr-[0.3em] will-change-transform"
                style={{
                  transform: `translate3d(0, ${waveY.toFixed(1)}px, 0) rotate(${waveRot.toFixed(1)}deg) scale(${active ? 1.07 : 1})`,
                  transition: "transform 100ms linear, color 220ms ease",
                  backgroundImage:
                    active || past
                      ? `linear-gradient(90deg, #5eead4, ${activeColor}, #c084fc)`
                      : "none",
                  WebkitBackgroundClip: active || past ? "text" : "border-box",
                  backgroundClip: active || past ? "text" : "border-box",
                  WebkitTextFillColor: active || past ? "transparent" : settings.textColor,
                  color: settings.textColor,
                  filter: active
                    ? `drop-shadow(0 0 ${Math.max(12, glowPx)}px rgba(45, 212, 191, 0.85)) drop-shadow(0 3px 12px rgba(0,0,0,0.8))`
                    : "drop-shadow(0 2px 10px rgba(0,0,0,0.75))",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
