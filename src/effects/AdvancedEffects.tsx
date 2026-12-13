import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  getAlignClasses,
  getLineProgress,
  getWordProgress,
  type EffectRenderProps,
} from "./types";

export const AdvancedEffects: React.FC<EffectRenderProps> = ({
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
  const speedDur = Math.max(0.16, 0.52 / Math.max(0.4, params.speed));
  const intensity = params.intensity / 100;
  const glowPx = Math.round((settings.glowIntensity / 100) * 20);
  const baseFontStyle: React.CSSProperties = {
    fontFamily: `"${settings.fontFamily}", "Plus Jakarta Sans", system-ui, sans-serif`,
    fontWeight: settings.fontWeight,
    letterSpacing: `${settings.letterSpacing}em`,
  };

  // 25. REEL — Vintage 35mm Cinema Film Frame & Subtle Grain
  if (style === "reel") {
    // Subtle 24fps film gate micro-jitter
    const frameIdx = Math.floor(effectiveTimeMs / 42);
    const jitterY = reducedMotion ? 0 : ((frameIdx * 7) % 3 - 1) * 0.8 * intensity;
    const flicker = reducedMotion ? 1 : 0.94 + ((frameIdx * 13) % 7) * 0.01;
    const frameNo = String(center + 1).padStart(3, "0");

    return (
      <div className="w-full flex items-center justify-center px-4" style={baseFontStyle}>
        <div
          className="relative w-full max-w-3xl rounded-xl border border-amber-200/25 bg-stone-950/70 backdrop-blur-md px-8 py-5 overflow-hidden shadow-2xl"
          style={{ opacity: flicker }}
        >
          {/* Top & bottom 35mm film sprocket strips */}
          <div className="pointer-events-none absolute inset-x-0 top-1.5 flex justify-between px-4 opacity-30">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={`st-${i}`} className="w-3 h-1.5 rounded-[2px] bg-amber-100/70" />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex justify-between px-4 opacity-30">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={`sb-${i}`} className="w-3 h-1.5 rounded-[2px] bg-amber-100/70" />
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-amber-200/55 mb-2 pt-1">
            <span>KODAK 35MM · REEL A</span>
            <span>FRM {frameNo}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLine.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: jitterY }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -26 }}
              transition={{ duration: speedDur * 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="text-center leading-[1.24] break-words pb-1"
              style={{
                fontSize: `${Math.round(effectiveFontSize * 0.9)}px`,
                filter: `sepia(${(0.22 * intensity).toFixed(2)})`,
              }}
            >
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                const past = effectiveTimeMs > w.endMs;
                return (
                  <span
                    key={`${activeLine.id}-rl-${wi}`}
                    className="inline-block mr-[0.28em]"
                    style={{
                      color: active || past ? "#fde68a" : "#f5f5f4",
                      textShadow: active
                        ? "0 0 14px rgba(251,191,36,0.65), 0 2px 10px rgba(0,0,0,0.9)"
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
      </div>
    );
  }

  // 26. STOMP — Heavy Impact Kinetic Typography with Damped Shake
  if (style === "stomp") {
    const activeWord =
      activeLine.words.find((w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs) ??
      activeLine.words[0];
    const wElapsed = activeWord ? Math.max(0, effectiveTimeMs - activeWord.startMs) : 999;
    // Controlled damped impact micro-shake for the first 170ms of each word
    const shakeDecay = !reducedMotion && wElapsed < 170 ? Math.exp(-wElapsed / 55) * intensity : 0;
    const shakeX = Math.sin(wElapsed * 0.45) * 6 * shakeDecay;
    const shakeY = Math.cos(wElapsed * 0.55) * 4 * shakeDecay;

    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-4`}
        style={{
          fontFamily: `"Bebas Neue", "${settings.fontFamily}", sans-serif`,
          fontWeight: 900,
          transform: `translate3d(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px, 0)`,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.55 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.78 }}
            transition={{ duration: Math.max(0.12, speedDur * 0.42), ease: [0.18, 0.9, 0.2, 1] }}
            className="max-w-full leading-[1.06] uppercase tracking-wide break-words"
            style={{ fontSize: `${Math.round(effectiveFontSize * 1.18)}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const slamScale = !reducedMotion && active ? 1 + Math.exp(-p * 6) * 0.24 * intensity : 1;

              return (
                <span
                  key={`${activeLine.id}-st-${wi}`}
                  className="inline-block mr-[0.24em] will-change-transform"
                  style={{
                    transform: `scale(${slamScale.toFixed(3)})`,
                    color: active ? activeColor : past ? settings.textColor : "rgba(255,255,255,0.42)",
                    textShadow: active
                      ? `0 0 ${Math.max(14, glowPx)}px ${glowColor}, 0 6px 0 rgba(0,0,0,0.85)`
                      : "0 4px 0 rgba(0,0,0,0.75)",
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

  // 27. FISHEYE — Full Exaggerated Spherical Lens Distortion
  if (style === "fisheye") {
    const strength = (params.distortion / 100) * 1.15;
    const radiusScale = Math.max(0.55, params.apertureSize / 100);
    const pulse = reducedMotion ? 1 : 1 + Math.sin(effectiveTimeMs / (680 / params.speed)) * 0.045;

    // Flatten words while preserving word boundaries & timing so spaces never collapse
    const wordEntries = activeLine.words.map((w) => ({
      word: w,
      chars: Array.from(w.text),
      active: effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs,
      past: effectiveTimeMs > w.endMs,
    }));
    const totalChars = Math.max(
      1,
      wordEntries.reduce((sum, entry) => sum + entry.chars.length + 1, -1)
    );
    const mid = (totalChars - 1) / 2;

    let charCursor = 0;

    return (
      <div
        className="relative w-full h-full min-h-[200px] flex items-center justify-center px-6 overflow-hidden"
        style={{ ...baseFontStyle, perspective: "680px" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.12 }}
            transition={{ duration: speedDur * 0.65 }}
            className="flex flex-wrap items-center justify-center gap-y-2 max-w-full leading-[1.2]"
            style={{
              fontSize: `${Math.round(effectiveFontSize * 0.9)}px`,
              transformStyle: "preserve-3d",
            }}
          >
            {wordEntries.map((entry, wi) => {
              const wordStartIdx = charCursor;
              charCursor += entry.chars.length + 1; // +1 for the word space

              return (
                <span
                  key={`${activeLine.id}-few-${wi}`}
                  className="inline-flex items-baseline whitespace-nowrap mr-[0.42em]"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {entry.chars.map((ch, ci) => {
                    const globalIdx = wordStartIdx + ci;
                    const norm = totalChars > 1 ? (globalIdx - mid) / Math.max(1, mid) : 0; // -1..1
                    const r = Math.abs(norm) / radiusScale;
                    const radialFalloff = Math.max(0, 1 - r * r * 0.72);

                    // Smooth spherical magnification near lens center, tapering toward edges
                    const sphericalScale =
                      Math.max(0.72, 0.82 + radialFalloff * 0.42 * strength) * pulse;
                    const domeZ = radialFalloff * 52 * strength;
                    const curveY = Math.min(44, r * r * 26 * strength);
                    const rotY = norm * -34 * strength;
                    const rotZ = norm * 11 * strength;
                    // Extra breathing room proportional to magnification so letters never collide
                    const extraTrackEm = Math.max(0, (sphericalScale - 0.95) * 0.14);

                    return (
                      <span
                        key={`${activeLine.id}-fe-${wi}-${ci}`}
                        className="inline-block will-change-transform"
                        style={{
                          marginInline: `${extraTrackEm.toFixed(3)}em`,
                          transform: reducedMotion
                            ? "none"
                            : `translate3d(0, ${curveY.toFixed(1)}px, ${domeZ.toFixed(1)}px) scale(${sphericalScale.toFixed(3)}) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`,
                          color: entry.active || entry.past ? activeColor : settings.textColor,
                          textShadow: entry.active
                            ? `0 0 ${Math.max(12, glowPx)}px ${glowColor}, 0 4px 14px rgba(0,0,0,0.85)`
                            : "0 3px 10px rgba(0,0,0,0.8)",
                        }}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 28. FOLLOW FOCUS — Cinema Camera Rack-Focus Depth of Field
  if (style === "follow-focus") {
    const maxBlur = 2 + (params.blurAmount / 100) * 8;
    const focusDurMs = Math.round(280 / Math.max(0.4, params.speed));
    const activeWordIdx = Math.max(
      0,
      activeLine.words.findIndex((w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs)
    );

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: `blur(${maxBlur}px)` }}
            transition={{ duration: speedDur }}
            className="max-w-full leading-[1.24] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const dist = Math.abs(wi - activeWordIdx);
              const isFocused = dist === 0;
              const blur = isFocused ? 0 : Math.min(maxBlur, dist * (maxBlur * 0.45));
              const opacity = isFocused ? 1 : Math.max(0.24, 0.72 - dist * 0.18);

              return (
                <span
                  key={`${activeLine.id}-ff-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    filter: `blur(${blur.toFixed(2)}px)`,
                    opacity,
                    transform: isFocused && !reducedMotion ? `scale(${(1 + 0.06 * intensity).toFixed(3)})` : "scale(0.97)",
                    transition: `filter ${focusDurMs}ms ease-out, opacity ${focusDurMs}ms ease-out, transform ${focusDurMs}ms ease-out, color 160ms ease`,
                    color: isFocused ? activeColor : settings.textColor,
                    textShadow: isFocused
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 3px 14px rgba(0,0,0,0.85)`
                      : "0 2px 10px rgba(0,0,0,0.7)",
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

  // 29. HINGE — Dimensional 3D Folding Paper-Hinge Typography
  if (style === "hinge") {
    const foldDeg = Math.min(72, Math.max(36, Math.abs(params.angle) * 3.5));
    const isTop = params.direction === "up" || params.direction === "left";

    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-4 overflow-hidden`}
        style={{ ...baseFontStyle, perspective: "900px" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: speedDur * 0.6 }}
            className="max-w-full leading-[1.24] break-words"
            style={{ fontSize: `${effectiveFontSize}px`, transformStyle: "preserve-3d" }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <motion.span
                  key={`${activeLine.id}-hg-${wi}`}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotateX: isTop ? -foldDeg : foldDeg }
                  }
                  animate={{ opacity: 1, rotateX: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotateX: isTop ? foldDeg : -foldDeg }
                  }
                  transition={{
                    duration: speedDur * 0.9,
                    delay: Math.min(0.24, wi * 0.04),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transformOrigin: isTop ? "50% 0%" : "50% 100%",
                    color: active || past ? activeColor : settings.textColor,
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 4px 12px rgba(0,0,0,0.85)`
                      : "0 3px 10px rgba(0,0,0,0.8)",
                  }}
                >
                  {w.text}
                </motion.span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 30. TYPESET — Refined Editorial Magazine Typography
  if (style === "typeset") {
    const nextLine = center < lines.length - 1 ? lines[center + 1] : null;
    const lineNum = String(center + 1).padStart(2, "0");

    return (
      <div className="w-full max-w-3xl mx-auto flex flex-col items-start text-left px-6 gap-2.5">
        <div className="flex items-center gap-3 w-full text-[10px] font-mono uppercase tracking-[0.26em] text-white/50">
          <span>NO. {lineNum}</span>
          <span className="flex-1 h-[1px] bg-white/15" />
          <span style={{ color: activeColor }}>EDITORIAL</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: speedDur * 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="w-full leading-[1.24] break-words"
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontWeight: 700,
              fontSize: `${Math.round(effectiveFontSize * 0.96)}px`,
            }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-ts-${wi}`}
                  className="inline-block mr-[0.26em] transition-colors duration-200"
                  style={{
                    fontStyle: wi === 0 ? "italic" : "normal",
                    color: active ? activeColor : past ? settings.textColor : "rgba(248,250,252,0.72)",
                    textShadow: "0 2px 12px rgba(0,0,0,0.75)",
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {nextLine && (
          <div
            className="text-sm font-sans tracking-wide text-white/45 truncate max-w-full"
            style={{ fontFamily: '"Inter", sans-serif' }}
          >
            {nextLine.text}
          </div>
        )}
      </div>
    );
  }

  // 31. PORTAL — Dimensional Glowing Vortex Emergence
  const portalSize = Math.round(effectiveFontSize * 4.4 * (params.apertureSize / 100));
  const lineProg = getLineProgress(activeLine, effectiveTimeMs);
  const ringRot = reducedMotion ? 0 : (effectiveTimeMs * 0.04 * params.speed) % 360;
  const maxBlur = (params.blurAmount / 100) * 6;

  return (
    <div
      className={`relative w-full h-full min-h-[200px] flex items-center justify-center px-6 overflow-hidden`}
      style={{ ...baseFontStyle, perspective: "820px" }}
    >
      {/* Dimensional glowing portal rings */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 rounded-full opacity-55"
        style={{
          width: `${portalSize}px`,
          height: `${portalSize}px`,
          transform: `translate(-50%, -50%) rotate(${ringRot.toFixed(1)}deg)`,
          background: `conic-gradient(from 0deg, ${activeColor}, ${palette.secondary}, transparent 65%, ${activeColor})`,
          maskImage: "radial-gradient(circle, transparent 58%, black 66%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(circle, transparent 58%, black 66%, transparent 72%)",
          filter: `drop-shadow(0 0 ${Math.round(14 + 14 * intensity)}px ${glowColor})`,
        }}
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl opacity-30"
        style={{
          width: `${Math.round(portalSize * 0.72)}px`,
          height: `${Math.round(portalSize * 0.72)}px`,
          background: `radial-gradient(circle, ${activeColor}, ${palette.secondary} 55%, transparent 75%)`,
        }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeLine.id}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.45, z: -320, filter: `blur(${maxBlur}px)` }
          }
          animate={{ opacity: 1, scale: 1 + lineProg * 0.04, z: 0, filter: "blur(0px)" }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.35, z: 220, filter: `blur(${maxBlur}px)` }
          }
          transition={{ duration: speedDur * 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-full leading-[1.22] break-words text-center"
          style={{ fontSize: `${effectiveFontSize}px`, transformStyle: "preserve-3d" }}
        >
          {activeLine.words.map((w, wi) => {
            const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
            const past = effectiveTimeMs > w.endMs;
            return (
              <span
                key={`${activeLine.id}-pt-${wi}`}
                className="inline-block mr-[0.28em]"
                style={{
                  color: active || past ? activeColor : settings.textColor,
                  textShadow: active
                    ? `0 0 ${Math.max(14, glowPx)}px ${glowColor}, 0 0 28px ${palette.secondary}88, 0 3px 12px rgba(0,0,0,0.85)`
                    : "0 2px 10px rgba(0,0,0,0.85)",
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
