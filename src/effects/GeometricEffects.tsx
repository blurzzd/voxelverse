import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutCubic,
  getAlignClasses,
  getLineProgress,
  getWordProgress,
  seededUnit,
  type EffectRenderProps,
} from "./types";

export const GeometricEffects: React.FC<EffectRenderProps> = ({
  style,
  lines,
  activeIndex,
  effectiveTimeMs,
  settings,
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
  const speedDur = Math.max(0.16, 0.52 / Math.max(0.4, params.speed));
  const intensity = params.intensity / 100;
  const glowPx = Math.round((settings.glowIntensity / 100) * 20);
  const baseFontStyle: React.CSSProperties = {
    fontFamily: `"${settings.fontFamily}", "Plus Jakarta Sans", system-ui, sans-serif`,
    fontWeight: settings.fontWeight,
    letterSpacing: `${settings.letterSpacing}em`,
  };

  // 17. SCATTER — Floating Letter Particles Converging
  if (style === "scatter") {
    const dist = params.scatterDistance * (0.5 + intensity * 0.6);
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4 overflow-hidden`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: speedDur * 0.65 }}
            className="max-w-full leading-[1.24] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const chars = Array.from(w.text);
              // Cap per-character split for very long lines to stay 60fps
              const renderChars = activeLine.text.length <= 56;

              return (
                <span key={`${activeLine.id}-scw-${wi}`} className="inline-block mr-[0.28em]">
                  {renderChars ? (
                    chars.map((ch, ci) => {
                      const rx = seededUnit(`${activeLine.id}-${wi}-${ci}-x`) * dist;
                      const ry = seededUnit(`${activeLine.id}-${wi}-${ci}-y`) * (dist * 0.72);
                      const rr = seededUnit(`${activeLine.id}-${wi}-${ci}-r`) * 28;
                      return (
                        <motion.span
                          key={`${activeLine.id}-ch-${wi}-${ci}`}
                          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: rx, y: ry, rotate: rr, scale: 0.65 }}
                          animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -rx * 0.85, y: -ry * 0.85, rotate: -rr, scale: 0.7 }}
                          transition={{
                            duration: speedDur * 0.9,
                            delay: Math.min(0.28, (wi * 3 + ci) * 0.012),
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="inline-block will-change-transform"
                          style={{
                            color: active || past ? activeColor : settings.textColor,
                            textShadow: active
                              ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 2px 10px rgba(0,0,0,0.8)`
                              : "0 2px 10px rgba(0,0,0,0.75)",
                          }}
                        >
                          {ch}
                        </motion.span>
                      );
                    })
                  ) : (
                    <span style={{ color: active || past ? activeColor : settings.textColor }}>{w.text}</span>
                  )}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 18. ELASTIC — Rubber-Like Squash & Stretch Typography
  if (style === "elastic") {
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scaleX: 1.45, scaleY: 0.58 }
            }
            animate={{ opacity: 1, scaleX: 1, scaleY: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scaleX: 0.65, scaleY: 1.38 }
            }
            transition={{
              type: "spring",
              stiffness: 240 * params.speed,
              damping: Math.max(8, 17 - intensity * 7),
              mass: 0.85,
            }}
            className="max-w-full leading-[1.24] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const dampedWave = !reducedMotion && active
                ? Math.sin(p * Math.PI * 2.5) * Math.exp(-p * 3.2) * 0.34 * intensity
                : 0;
              const sx = 1 + dampedWave;
              const sy = 1 - dampedWave * 0.82;

              return (
                <span
                  key={`${activeLine.id}-el-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transform: `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
                    transformOrigin: "50% 75%",
                    color: active || effectiveTimeMs > w.endMs ? activeColor : settings.textColor,
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 3px 12px rgba(0,0,0,0.8)`
                      : "0 2px 10px rgba(0,0,0,0.75)",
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

  // 19. FLEX — Fluid Bending & Morphing Proportions
  if (style === "flex") {
    const morphAmt = (params.distortion / 100) * 0.28 * intensity;
    const phase = (effectiveTimeMs / 360) * params.speed;

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, skewY: 6 }}
            animate={{ opacity: 1, skewY: 0 }}
            exit={{ opacity: 0, skewY: -6 }}
            transition={{ duration: speedDur }}
            className="max-w-full leading-[1.24] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const wave = reducedMotion ? 0 : Math.sin(phase + wi * 0.9);
              const scaleY = 1 + wave * morphAmt * (active ? 1.5 : 0.7);
              const scaleX = 1 - wave * morphAmt * 0.55;
              const skew = wave * 11 * (params.distortion / 100);
              const lift = wave * 4 * intensity;

              return (
                <span
                  key={`${activeLine.id}-flx-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transform: `translate3d(0, ${lift.toFixed(1)}px, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) skewX(${skew.toFixed(1)}deg)`,
                    color: active || effectiveTimeMs > w.endMs ? activeColor : settings.textColor,
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 3px 12px rgba(0,0,0,0.8)`
                      : "0 2px 10px rgba(0,0,0,0.75)",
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

  // 20. IRIS — Circular Camera-Aperture Radial Reveal
  if (style === "iris") {
    const maxRadius = Math.max(40, params.apertureSize);
    const lineProg = getLineProgress(activeLine, effectiveTimeMs);
    const ringScale = reducedMotion ? 1 : 0.92 + Math.sin(lineProg * Math.PI) * 0.12 * intensity;

    return (
      <div className={`relative w-full h-full min-h-[180px] flex flex-col justify-center ${alignCls} px-6 overflow-hidden`} style={baseFontStyle}>
        {/* Delicate camera aperture ring */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed opacity-35 transition-transform duration-150"
          style={{
            width: `${Math.round(effectiveFontSize * 5.2)}px`,
            height: `${Math.round(effectiveFontSize * 5.2)}px`,
            borderColor: activeColor,
            boxShadow: `0 0 24px ${glowColor}44, inset 0 0 24px ${glowColor}22`,
            transform: `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`,
          }}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0.2, clipPath: "circle(0% at 50% 50%)", scale: 0.92 }
            }
            animate={{
              opacity: 1,
              clipPath: `circle(${maxRadius}% at 50% 50%)`,
              scale: 1,
            }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0.1, clipPath: "circle(0% at 50% 50%)", scale: 1.05 }
            }
            transition={{ duration: speedDur * 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-full leading-[1.24] break-words py-4 px-6"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-ir-${wi}`}
                  className="inline-block mr-[0.28em]"
                  style={{
                    color: active || past ? activeColor : settings.textColor,
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 2px 10px rgba(0,0,0,0.85)`
                      : "0 2px 10px rgba(0,0,0,0.8)",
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

  // 21. PRISM — Refracted RGB Chromatic Color Typography
  if (style === "prism") {
    const splitPx = reducedMotion ? 0 : 2 + (params.distortion / 100) * 7 * intensity;
    const lineProg = getLineProgress(activeLine, effectiveTimeMs);
    const dynamicSplit = splitPx * (1 + (1 - easeOutCubic(Math.min(1, lineProg * 3.5))) * 1.4);

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: speedDur * 0.7 }}
            className="relative max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {/* Cyan channel */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none mix-blend-screen"
                style={{
                  transform: `translate3d(${(-dynamicSplit).toFixed(1)}px, ${(-dynamicSplit * 0.35).toFixed(1)}px, 0)`,
                  color: "#22d3ee",
                  opacity: 0.65 * intensity,
                }}
              >
                {activeLine.text}
              </div>
            )}
            {/* Magenta channel */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none mix-blend-screen"
                style={{
                  transform: `translate3d(${dynamicSplit.toFixed(1)}px, ${(dynamicSplit * 0.35).toFixed(1)}px, 0)`,
                  color: "#f43f5e",
                  opacity: 0.65 * intensity,
                }}
              >
                {activeLine.text}
              </div>
            )}
            {/* Gold refraction accent */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none mix-blend-screen"
                style={{
                  transform: `translate3d(0px, ${(dynamicSplit * 0.55).toFixed(1)}px, 0)`,
                  color: "#facc15",
                  opacity: 0.35 * intensity,
                }}
              >
                {activeLine.text}
              </div>
            )}

            {/* Main crisp white/prismatic layer */}
            <div className="relative z-10">
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                return (
                  <span
                    key={`${activeLine.id}-pr-${wi}`}
                    className="inline-block mr-[0.28em]"
                    style={{
                      color: active ? "#ffffff" : settings.textColor,
                      textShadow: active
                        ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 2px 10px rgba(0,0,0,0.85)`
                        : "0 2px 8px rgba(0,0,0,0.8)",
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

  // 22. BROADSIDE — Oversized Auto-Fitted Bold Poster Typography
  if (style === "broadside") {
    const charCount = Math.max(6, activeLine.text.length);
    const fitFactor = Math.max(0.75, Math.min(1.85, 24 / charCount));
    const posterSize = Math.round(effectiveFontSize * fitFactor * (1 + intensity * 0.25));

    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-3 overflow-hidden`}
        style={{ fontFamily: `"Bebas Neue", "${settings.fontFamily}", sans-serif`, fontWeight: 900 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.18 }}
            transition={{ duration: speedDur * 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-full leading-[0.98] uppercase tracking-[0.03em] break-words"
            style={{ fontSize: `${Math.min(110, posterSize)}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-bs-${wi}`}
                  className="inline-block mr-[0.22em] transition-transform duration-150"
                  style={{
                    color: active || past ? activeColor : settings.textColor,
                    transform: active && !reducedMotion ? "scale(1.04)" : "scale(1)",
                    textShadow: active
                      ? `0 0 ${Math.max(12, glowPx)}px ${glowColor}, 0 6px 18px rgba(0,0,0,0.85)`
                      : "0 5px 16px rgba(0,0,0,0.85)",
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

  // 23. HIGHLIGHTER — Animated Marker-Pen Sweeps Across Sung Words
  if (style === "highlighter") {
    const markerMode = params.highlightStyle;
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: speedDur * 0.75 }}
            className="max-w-full leading-[1.34] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const fillPct = past ? 100 : active ? Math.round(clamp01(p * 1.1) * 100) : 0;

              return (
                <span
                  key={`${activeLine.id}-hl-${wi}`}
                  className="relative inline-block mr-[0.26em] px-1.5"
                >
                  {/* Animated marker background / underline / pill */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-0 transition-[width] duration-75 ${
                      markerMode === "underline"
                        ? "bottom-0.5 h-[0.18em] rounded-full"
                        : markerMode === "pill"
                          ? "inset-y-0.5 rounded-full"
                          : "inset-y-1 rounded-[4px] -skew-x-6"
                    }`}
                    style={{
                      width: `${fillPct}%`,
                      backgroundColor: activeColor,
                      opacity: active ? 0.92 : past ? 0.42 : 0,
                      boxShadow: active ? `0 0 ${Math.round(glowPx * 0.7)}px ${glowColor}` : "none",
                    }}
                  />
                  <span
                    className="relative z-10"
                    style={{
                      color:
                        markerMode !== "underline" && active
                          ? "#090d16"
                          : settings.textColor,
                      textShadow:
                        markerMode !== "underline" && active
                          ? "none"
                          : "0 2px 10px rgba(0,0,0,0.8)",
                    }}
                  >
                    {w.text}
                  </span>
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 24. CUTSCENE — Cinematic Movie-Title Reveal
  const lineProg = getLineProgress(activeLine, effectiveTimeMs);
  const trackingEm = 0.12 + (1 - easeOutCubic(Math.min(1, lineProg * 2.2))) * 0.14 * intensity;
  const slowScale = reducedMotion ? 1 : 0.97 + lineProg * 0.06;

  return (
    <div
      className={`relative w-full h-full min-h-[180px] flex flex-col justify-center ${alignCls} px-8`}
      style={{
        fontFamily: `"Playfair Display", "${settings.fontFamily}", serif`,
        fontWeight: 600,
      }}
    >
      {/* Subtle cinema letterbox hairlines */}
      <div className="pointer-events-none w-32 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent mb-4" />
      <AnimatePresence mode="wait">
        <motion.div
          key={activeLine.id}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, filter: "blur(6px)" }}
          transition={{ duration: speedDur * 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-full leading-[1.3] uppercase break-words text-center"
          style={{
            fontSize: `${Math.round(effectiveFontSize * 0.84)}px`,
            letterSpacing: `${trackingEm.toFixed(3)}em`,
            transform: `scale(${slowScale.toFixed(3)})`,
            color: settings.textColor,
            textShadow: `0 0 ${Math.max(12, glowPx)}px ${glowColor}77, 0 4px 20px rgba(0,0,0,0.9)`,
          }}
        >
          {activeLine.words.map((w, wi) => {
            const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
            const past = effectiveTimeMs > w.endMs;
            return (
              <span
                key={`${activeLine.id}-cut-${wi}`}
                className="inline-block mr-[0.34em] transition-colors duration-300"
                style={{ color: active || past ? activeColor : settings.textColor }}
              >
                {w.text}
              </span>
            );
          })}
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none w-32 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent mt-4" />
    </div>
  );
};
