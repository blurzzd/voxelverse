import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  clamp01,
  easeOutBack,
  easeOutCubic,
  getAlignClasses,
  getLineProgress,
  getWordProgress,
  type EffectRenderProps,
} from "./types";

export const ExpressiveEffects: React.FC<EffectRenderProps> = ({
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
  singleLine = false,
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

  // 9. VISUAL — Expressive Art-Poster Typography & Reactive Shapes
  if (style === "visual") {
    const lineProg = getLineProgress(activeLine, effectiveTimeMs);
    const pulse = reducedMotion ? 1 : 1 + Math.sin(lineProg * Math.PI * 4) * 0.08 * intensity;

    return (
      <div className={`relative w-full flex flex-col justify-center ${alignCls} px-6`} style={baseFontStyle}>
        {/* Decorative reactive poster elements */}
        <div
          className="pointer-events-none absolute -z-0 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-24 rounded-full blur-2xl opacity-30"
          style={{
            background: `linear-gradient(90deg, ${activeColor}, ${palette.secondary})`,
            transform: `translate(-50%, -50%) scale(${pulse.toFixed(3)})`,
          }}
        />
        <div className="relative z-10 max-w-full flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 opacity-70">
            <span className="h-[2px] rounded-full transition-all duration-150" style={{ width: `${24 + lineProg * 36}px`, backgroundColor: activeColor }} />
            <span className="w-2 h-2 rotate-45 border" style={{ borderColor: activeColor }} />
            <span className="h-[2px] rounded-full transition-all duration-150" style={{ width: `${60 - lineProg * 36}px`, backgroundColor: palette.secondary }} />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLine.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
              transition={{ duration: speedDur }}
              className="max-w-full leading-[1.18] break-words text-center"
              style={{ fontSize: `${effectiveFontSize}px` }}
            >
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                const emphasized = wi % 3 === 1 || w.text.length >= 6;
                return (
                  <span
                    key={`${activeLine.id}-vis-${wi}`}
                    className="inline-block mr-[0.26em] transition-all duration-150"
                    style={{
                      fontWeight: emphasized ? 900 : 500,
                      fontStyle: emphasized ? "italic" : "normal",
                      letterSpacing: emphasized ? "0.02em" : `${settings.letterSpacing}em`,
                      color: active ? activeColor : settings.textColor,
                      transform: active && !reducedMotion ? "translateY(-3px) scale(1.06)" : "none",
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
      </div>
    );
  }

  // 10. SLANT — Dynamic Angled Diagonal Typography
  if (style === "slant") {
    const angle = params.angle;
    const enterX = params.direction === "left" ? 90 : -90;
    const enterY = params.direction === "down" ? -38 : 38;

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-6 overflow-hidden`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: enterX, y: enterY, skewX: angle * 1.4, rotate: angle * 0.45 }
            }
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              skewX: reducedMotion ? 0 : angle,
              rotate: reducedMotion ? 0 : angle * 0.25,
            }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -enterX * 0.9, y: -enterY, skewX: -angle * 0.9, rotate: -angle * 0.3 }
            }
            transition={{ duration: speedDur * 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-full leading-[1.2] break-words italic"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-sl-${wi}`}
                  className="inline-block mr-[0.28em] transition-transform duration-150"
                  style={{
                    color: active || past ? activeColor : settings.textColor,
                    transform: active && !reducedMotion ? `translate3d(4px, -3px, 0) scale(1.04)` : "none",
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, -4px 4px 10px rgba(0,0,0,0.8)`
                      : "-2px 3px 8px rgba(0,0,0,0.75)",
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

  // 11. RECOIL — Physical Spring-Back Typography
  if (style === "recoil") {
    const dirY = params.direction === "down" ? -42 : 42;
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: dirY, scaleY: 1.18, scaleX: 0.9 }}
            animate={{ opacity: 1, y: 0, scaleY: 1, scaleX: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -dirY * 0.7, scale: 0.9 }}
            transition={{
              type: "spring",
              stiffness: 340 * params.speed,
              damping: Math.max(11, 22 - intensity * 9),
              mass: 0.7,
            }}
            className="max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const springVal = !reducedMotion && active ? easeOutBack(p, 2.2 * intensity) : 1;
              const bounceY = !reducedMotion && active ? (1 - springVal) * 14 : 0;
              const squashX = !reducedMotion && active ? 1 + (springVal - 1) * 0.16 : 1;
              const squashY = !reducedMotion && active ? 1 - (springVal - 1) * 0.12 : 1;

              return (
                <span
                  key={`${activeLine.id}-rc-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transform: `translate3d(0, ${bounceY.toFixed(1)}px, 0) scale(${squashX.toFixed(3)}, ${squashY.toFixed(3)})`,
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

  // 12. GLIDE — Weightless Minimal Floating Typography
  if (style === "glide") {
    const floatY = reducedMotion ? 0 : Math.sin(effectiveTimeMs / (950 / params.speed)) * 6 * intensity;
    const enterOffset = params.direction === "left" ? 36 : params.direction === "right" ? -36 : 0;
    const enterY = params.direction === "down" ? -20 : params.direction === "up" ? 20 : 0;

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: enterOffset, y: enterY }}
            animate={{ opacity: 1, x: 0, y: floatY }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -enterOffset * 0.8, y: -enterY }}
            transition={{ duration: speedDur * 1.35, ease: [0.25, 0.1, 0.25, 1] }}
            className="max-w-full leading-[1.28] break-words font-medium"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const wordFloat = reducedMotion ? 0 : Math.sin(effectiveTimeMs / 750 + wi * 0.7) * 3.5 * intensity;

              return (
                <span
                  key={`${activeLine.id}-gl-${wi}`}
                  className="inline-block mr-[0.3em] will-change-transform"
                  style={{
                    transform: `translate3d(0, ${wordFloat.toFixed(1)}px, 0)`,
                    opacity: active ? 1 : past ? 0.92 : 0.45 + p * 0.3,
                    color: active || past ? activeColor : settings.textColor,
                    transition: "opacity 320ms ease, color 320ms ease",
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 4px 16px rgba(0,0,0,0.65)`
                      : "0 2px 10px rgba(0,0,0,0.65)",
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

  // 13. ECHO — Multi-Layer Translucent Ghost Trails
  if (style === "echo") {
    const count = Math.max(2, Math.min(6, params.echoCount));
    const blurMax = (params.blurAmount / 100) * 4.5;
    const dx = params.direction === "left" ? 12 : params.direction === "right" ? -12 : 0;
    const dy = params.direction === "up" ? 11 : params.direction === "down" ? -11 : 6;
    const prevLine = !singleLine && center > 0 ? lines[center - 1] : null;

    return (
      <div className={`relative w-full flex flex-col justify-center ${alignCls} px-4 py-4`} style={baseFontStyle}>
        {prevLine && (
          <div
            className="text-center opacity-20 mb-2 truncate max-w-full"
            style={{ fontSize: `${Math.round(effectiveFontSize * 0.65)}px`, filter: "blur(1.5px)", color: settings.textColor }}
          >
            {prevLine.text}
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: speedDur * 0.6 }}
            className="relative max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {/* Ghosted echo layers behind main text */}
            {!reducedMotion &&
              Array.from({ length: count }, (_, idx) => {
                const layer = idx + 1;
                const layerOpacity = Math.max(0.06, (0.34 - idx * 0.065) * (0.5 + intensity * 0.6));
                return (
                  <div
                    key={`echo-${layer}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 select-none"
                    style={{
                      transform: `translate3d(${dx * layer * intensity}px, ${dy * layer * intensity}px, 0) scale(${(1 - layer * 0.018).toFixed(3)})`,
                      opacity: layerOpacity,
                      color: layer === 1 ? activeColor : settings.textColor,
                      filter: `blur(${(layer * (blurMax / count)).toFixed(1)}px)`,
                    }}
                  >
                    {activeLine.text}
                  </div>
                );
              })}

            {/* Crisp foreground lyric */}
            <div className="relative z-10">
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                const past = effectiveTimeMs > w.endMs;
                return (
                  <span
                    key={`${activeLine.id}-ec-${wi}`}
                    className="inline-block mr-[0.28em]"
                    style={{
                      color: active || past ? activeColor : settings.textColor,
                      textShadow: active
                        ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 2px 10px rgba(0,0,0,0.85)`
                        : "0 2px 10px rgba(0,0,0,0.85)",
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

  // 14. RUSH — High-Speed Kinetic Momentum & Motion Trails
  if (style === "rush") {
    const sign = params.direction === "right" ? -1 : 1;
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4 overflow-hidden`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: sign * 190, skewX: -sign * 20, scaleX: 1.28 }
            }
            animate={{ opacity: 1, x: 0, skewX: 0, scaleX: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -sign * 220, skewX: sign * 24, scaleX: 1.32 }
            }
            transition={{ duration: Math.max(0.14, speedDur * 0.52), ease: [0.12, 0.9, 0.25, 1] }}
            className="max-w-full leading-[1.2] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const streak = !reducedMotion && active ? (1 - easeOutCubic(p)) * 18 * intensity : 0;
              return (
                <span
                  key={`${activeLine.id}-rs-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transform: `translate3d(${(sign * streak).toFixed(1)}px, 0, 0) skewX(${(-sign * streak * 0.7).toFixed(1)}deg)`,
                    color: active || effectiveTimeMs > w.endMs ? activeColor : settings.textColor,
                    textShadow: active
                      ? `${-sign * 14 * intensity}px 0 12px ${glowColor}, ${-sign * 26 * intensity}px 0 22px ${glowColor}66, 0 2px 8px rgba(0,0,0,0.8)`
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

  // 15. SILVER TYPE — Polished Metallic Chrome with Animated Light Sweep
  if (style === "silver-type") {
    const sweepPct = reducedMotion ? 50 : ((effectiveTimeMs * 0.085 * params.speed) % 160) - 30;
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: speedDur }}
            className="max-w-full leading-[1.22] break-words tracking-tight"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const localSweep = (sweepPct + wi * 11) % 140;
              const metallicGrad = active
                ? `linear-gradient(112deg, #cbd5e1 0%, #f8fafc ${Math.max(5, localSweep - 12)}%, #ffffff ${localSweep}%, ${activeColor} ${Math.min(95, localSweep + 14)}%, #94a3b8 100%)`
                : `linear-gradient(180deg, #f8fafc 0%, #cbd5e1 44%, #64748b 54%, #e2e8f0 100%)`;

              return (
                <span
                  key={`${activeLine.id}-sv-${wi}`}
                  className="inline-block mr-[0.28em]"
                  style={{
                    backgroundImage: metallicGrad,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    filter: active
                      ? `drop-shadow(0 0 ${Math.round(8 + 10 * intensity)}px rgba(226,232,240,0.65)) drop-shadow(0 4px 8px rgba(0,0,0,0.85))`
                      : "drop-shadow(0 3px 6px rgba(0,0,0,0.8))",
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

  // 16. SCRIPT — Handwritten Cursive Ink-Stroke Reveal
  const scriptFamily = `"${params.scriptFont}", "Caveat", cursive`;
  return (
    <div
      className={`w-full flex flex-col justify-center ${alignCls} px-5`}
      style={{ fontFamily: scriptFamily, fontWeight: 600 }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeLine.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: speedDur }}
          className="max-w-full leading-[1.28] break-words"
          style={{ fontSize: `${Math.round(effectiveFontSize * 1.28)}px` }}
        >
          {activeLine.words.map((w, wi) => {
            const p = getWordProgress(w, effectiveTimeMs);
            const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
            const past = effectiveTimeMs > w.endMs;
            const revealPct = reducedMotion || past ? 100 : active ? Math.round(clamp01(p * 1.05) * 100) : 0;

            return (
              <span key={`${activeLine.id}-sc-${wi}`} className="relative inline-block mr-[0.28em]">
                {/* Faint ink guide underneath */}
                <span
                  style={{
                    color: settings.textColor,
                    opacity: 0.22,
                    textShadow: "0 2px 8px rgba(0,0,0,0.6)",
                  }}
                >
                  {w.text}
                </span>
                {/* Progressive left-to-right handwritten ink sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    color: active ? activeColor : settings.textColor,
                    clipPath: `inset(0 ${100 - revealPct}% 0 0)`,
                    transition: "clip-path 60ms linear",
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 2px 10px rgba(0,0,0,0.8)`
                      : "0 2px 8px rgba(0,0,0,0.75)",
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
};
