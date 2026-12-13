import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  getAlignClasses,
  getLineProgress,
  getWordProgress,
  seededUnit,
  type EffectRenderProps,
} from "./types";

export const UltraEffects: React.FC<EffectRenderProps> = ({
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
  const speedDur = Math.max(0.15, 0.5 / Math.max(0.4, params.speed));
  const intensity = params.intensity / 100;
  const glowPx = Math.round((settings.glowIntensity / 100) * 22);
  const baseFontStyle: React.CSSProperties = {
    fontFamily: `"${settings.fontFamily}", "Plus Jakarta Sans", system-ui, sans-serif`,
    fontWeight: settings.fontWeight,
    letterSpacing: `${settings.letterSpacing}em`,
  };

  // 37. CYBER GLITCH — VHS Slice-Tear & Chromatic Digital Glitch
  if (style === "cyber-glitch") {
    const activeWord =
      activeLine.words.find((w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs) ??
      activeLine.words[0];
    const wordAge = activeWord ? Math.max(0, effectiveTimeMs - activeWord.startMs) : 999;
    const tick = Math.floor(effectiveTimeMs / (65 / Math.max(0.4, params.speed)));
    const burst = !reducedMotion && (wordAge < 150 || (tick * 13) % 17 === 0);
    const tearPx = burst ? (6 + (params.distortion / 100) * 14) * intensity : 1.5 * intensity;
    const sliceTop = ((tick * 29) % 55) + 8;
    const sliceBottom = Math.max(10, 88 - sliceTop - 22);

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-5 overflow-hidden`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, x: reducedMotion ? 0 : -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reducedMotion ? 0 : 18 }}
            transition={{ duration: speedDur * 0.45 }}
            className="relative max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {/* Upper cyan glitch tear slice */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none"
                style={{
                  color: "#22d3ee",
                  clipPath: `inset(${sliceTop}% 0 ${sliceBottom}% 0)`,
                  transform: `translate3d(${tearPx.toFixed(1)}px, 0, 0)`,
                  opacity: burst ? 0.9 : 0.35,
                }}
              >
                {activeLine.text}
              </div>
            )}
            {/* Lower magenta glitch tear slice */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none"
                style={{
                  color: "#f43f5e",
                  clipPath: `inset(${Math.min(72, sliceTop + 26)}% 0 6% 0)`,
                  transform: `translate3d(${(-tearPx * 0.9).toFixed(1)}px, 0, 0)`,
                  opacity: burst ? 0.85 : 0.3,
                }}
              >
                {activeLine.text}
              </div>
            )}

            <div className="relative z-10">
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                const past = effectiveTimeMs > w.endMs;
                return (
                  <span
                    key={`${activeLine.id}-cg-${wi}`}
                    className="inline-block mr-[0.28em]"
                    style={{
                      color: active ? "#ffffff" : past ? activeColor : settings.textColor,
                      textShadow: active
                        ? `-2px 0 #22d3ee, 2px 0 #f43f5e, 0 0 ${Math.max(10, glowPx)}px ${glowColor}`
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

  // 38. SINGULARITY (black-hole) — Gravitational Accretion Disk & Orbit Pull
  if (style === "black-hole") {
    const diskSize = Math.round(effectiveFontSize * 4.2 * (params.apertureSize / 100));
    const spin = reducedMotion ? 0 : (effectiveTimeMs * 0.05 * params.speed) % 360;

    return (
      <div
        className="relative w-full h-full min-h-[210px] flex items-center justify-center px-6 overflow-hidden"
        style={{ ...baseFontStyle, perspective: "760px" }}
      >
        {/* Relativistic accretion disk */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 rounded-full opacity-65"
          style={{
            width: `${diskSize}px`,
            height: `${Math.round(diskSize * 0.44)}px`,
            transform: `translate(-50%, -50%) rotate(-10deg)`,
            background: `radial-gradient(ellipse at center, #020617 34%, ${activeColor}cc 52%, #f59e0b88 64%, transparent 78%)`,
            filter: `blur(${Math.round(6 + 8 * intensity)}px)`,
          }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border opacity-55"
          style={{
            width: `${Math.round(diskSize * 0.56)}px`,
            height: `${Math.round(diskSize * 0.56)}px`,
            transform: `translate(-50%, -50%) rotate(${spin.toFixed(1)}deg)`,
            borderColor: "transparent",
            borderTopColor: "#fde68a",
            borderRightColor: activeColor,
            boxShadow: `inset 0 0 28px #000000, 0 0 26px ${glowColor}`,
            background: "radial-gradient(circle, rgba(2,6,23,0.92) 56%, transparent 72%)",
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.45, rotate: 8, filter: "blur(5px)" }}
            animate={{ opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.22, rotate: -14, filter: "blur(6px)" }}
            transition={{ duration: speedDur * 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-full leading-[1.22] break-words text-center"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-bh-${wi}`}
                  className="inline-block mr-[0.28em]"
                  style={{
                    color: active ? "#fef3c7" : past ? activeColor : settings.textColor,
                    textShadow: active
                      ? `0 0 16px #f59e0b, 0 0 ${Math.max(14, glowPx)}px ${glowColor}, 0 4px 14px rgba(0,0,0,0.95)`
                      : "0 3px 12px rgba(0,0,0,0.9)",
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

  // 39. LASER SHOW — Sweeping Concert Laser Beams & Volumetric Bloom
  if (style === "laser-beam") {
    const sweep1 = reducedMotion ? -18 : Math.sin(effectiveTimeMs / (700 / params.speed)) * 28 + params.angle;
    const sweep2 = reducedMotion ? 18 : Math.cos(effectiveTimeMs / (620 / params.speed)) * 28 - params.angle;

    return (
      <div
        className={`relative w-full h-full min-h-[200px] flex flex-col justify-center ${alignCls} px-6 overflow-hidden`}
        style={baseFontStyle}
      >
        {/* Concert laser beams */}
        <div
          className="pointer-events-none absolute -top-12 left-1/4 w-[3px] h-[160%] origin-top opacity-65"
          style={{
            transform: `rotate(${sweep1.toFixed(1)}deg)`,
            background: `linear-gradient(180deg, #ffffff, ${activeColor}, transparent)`,
            boxShadow: `0 0 16px 3px ${activeColor}`,
          }}
        />
        <div
          className="pointer-events-none absolute -top-12 right-1/4 w-[3px] h-[160%] origin-top opacity-60"
          style={{
            transform: `rotate(${sweep2.toFixed(1)}deg)`,
            background: `linear-gradient(180deg, #ffffff, ${palette.secondary}, transparent)`,
            boxShadow: `0 0 16px 3px ${palette.secondary}`,
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: speedDur * 0.65 }}
            className="relative z-10 max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const flash = active ? 1 + (1 - p) * 0.1 * intensity : 1;
              return (
                <span
                  key={`${activeLine.id}-ls-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transform: `scale(${flash.toFixed(3)})`,
                    color: active ? "#ffffff" : past ? activeColor : settings.textColor,
                    textShadow: active
                      ? `0 0 8px #ffffff, 0 0 ${Math.max(14, glowPx)}px ${activeColor}, 0 0 32px ${palette.secondary}`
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
  }

  // 40. EMBER BLAZE (fire-ember) — Molten Fire Gradient & Rising Sparks
  if (style === "fire-ember") {
    const sparkCount = Math.max(6, Math.min(26, params.particleCount));
    const flicker = reducedMotion ? 1 : 0.96 + Math.sin(effectiveTimeMs / 95) * 0.04;

    return (
      <div
        className={`relative w-full h-full min-h-[200px] flex flex-col justify-center ${alignCls} px-5 overflow-hidden`}
        style={baseFontStyle}
      >
        {/* Rising glowing ember sparks */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: sparkCount }, (_, i) => {
              const xPct = 10 + ((seededUnit(`em-x-${i}`) + 1) * 40);
              const spd = 0.7 + Math.abs(seededUnit(`em-s-${i}`)) * 1.1;
              const life = ((effectiveTimeMs * 0.00045 * spd * params.speed + i * 0.17) % 1);
              const yPct = 90 - life * 85;
              const sway = Math.sin(life * Math.PI * 3 + i) * 14;
              const size = 2.5 + Math.abs(seededUnit(`em-r-${i}`)) * 3;
              const op = Math.sin(life * Math.PI) * (0.45 + intensity * 0.55);

              return (
                <span
                  key={`spark-${i}`}
                  className="absolute rounded-full"
                  style={{
                    left: `${xPct.toFixed(1)}%`,
                    top: `${yPct.toFixed(1)}%`,
                    width: `${size.toFixed(1)}px`,
                    height: `${size.toFixed(1)}px`,
                    transform: `translate3d(${sway.toFixed(1)}px, 0, 0)`,
                    opacity: op,
                    background: i % 2 === 0 ? "#fde047" : "#fb923c",
                    boxShadow: "0 0 8px #f97316, 0 0 14px #ef4444",
                  }}
                />
              );
            })}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: flicker, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: speedDur * 0.75 }}
            className="relative z-10 max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-fe-${wi}`}
                  className="inline-block mr-[0.28em]"
                  style={{
                    backgroundImage:
                      active || past
                        ? "linear-gradient(180deg, #fffbeb 0%, #fde047 32%, #f97316 68%, #dc2626 100%)"
                        : "none",
                    WebkitBackgroundClip: active || past ? "text" : "border-box",
                    backgroundClip: active || past ? "text" : "border-box",
                    WebkitTextFillColor: active || past ? "transparent" : settings.textColor,
                    color: settings.textColor,
                    filter: active
                      ? `drop-shadow(0 0 ${Math.round(10 + 14 * intensity)}px rgba(249,115,22,0.9)) drop-shadow(0 -4px 12px rgba(239,68,68,0.6))`
                      : "drop-shadow(0 3px 10px rgba(0,0,0,0.85))",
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

  // 41. LIQUID RIPPLE (water-ripple) — Expanding Water Rings & Mirror Reflection
  if (style === "water-ripple") {
    const activeWord =
      activeLine.words.find((w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs) ??
      activeLine.words[0];
    const wp = activeWord ? getWordProgress(activeWord, effectiveTimeMs) : 0;
    const ring1Scale = reducedMotion ? 1 : 0.4 + wp * 1.65;
    const ring1Op = reducedMotion ? 0.2 : Math.max(0, (1 - wp) * 0.65 * intensity);
    const blurRef = Math.round(1 + (params.blurAmount / 100) * 3);

    return (
      <div
        className={`relative w-full h-full min-h-[200px] flex flex-col justify-center ${alignCls} px-5 overflow-hidden`}
        style={baseFontStyle}
      >
        {/* Expanding concentric ripple ring */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border-2"
          style={{
            width: `${Math.round(effectiveFontSize * 3.8)}px`,
            height: `${Math.round(effectiveFontSize * 1.4)}px`,
            transform: `translate(-50%, -35%) scale(${ring1Scale.toFixed(3)})`,
            opacity: ring1Op,
            borderColor: activeColor,
            boxShadow: `0 0 18px ${glowColor}`,
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: speedDur }}
            className="relative z-10 max-w-full leading-[1.2] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            <div>
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                const past = effectiveTimeMs > w.endMs;
                return (
                  <span
                    key={`${activeLine.id}-wr-${wi}`}
                    className="inline-block mr-[0.28em]"
                    style={{
                      color: active || past ? activeColor : settings.textColor,
                      textShadow: active
                        ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 2px 10px rgba(0,0,0,0.8)`
                        : "0 2px 10px rgba(0,0,0,0.75)",
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </div>
            {/* Glossy mirrored water reflection beneath */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none opacity-25 mt-1"
              style={{
                transform: "scaleY(-0.65)",
                filter: `blur(${blurRef}px)`,
                maskImage: "linear-gradient(180deg, rgba(0,0,0,0.75), transparent 85%)",
                WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.75), transparent 85%)",
                color: activeColor,
              }}
            >
              {activeLine.text}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 42. VINYL GROOVE (vinyl-spin) — Spinning Analog Record & Warm Pulse
  if (style === "vinyl-spin") {
    const discSize = Math.round(effectiveFontSize * 4.5 * (params.apertureSize / 100));
    const angle = reducedMotion ? 0 : (effectiveTimeMs * 0.045 * params.speed) % 360;

    return (
      <div
        className={`relative w-full h-full min-h-[200px] flex items-center justify-center px-6 overflow-hidden`}
        style={baseFontStyle}
      >
        {/* Spinning vinyl disc silhouette */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 rounded-full opacity-40 border border-white/15"
          style={{
            width: `${discSize}px`,
            height: `${discSize}px`,
            transform: `translate(-50%, -50%) rotate(${angle.toFixed(1)}deg)`,
            background: `repeating-radial-gradient(circle, rgba(15,23,42,0.85) 0px, rgba(15,23,42,0.85) 5px, rgba(255,255,255,0.08) 6px, rgba(15,23,42,0.85) 7px)`,
            boxShadow: `0 0 40px rgba(0,0,0,0.65), inset 0 0 24px ${activeColor}44`,
          }}
        >
          <div
            className="absolute inset-0 m-auto rounded-full opacity-80"
            style={{
              width: "26%",
              height: "26%",
              background: `linear-gradient(135deg, ${activeColor}, ${palette.secondary})`,
            }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotate: -4, scale: 0.94 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotate: 4, scale: 0.94 }}
            transition={{ duration: speedDur * 0.85 }}
            className="relative z-10 max-w-full leading-[1.24] break-words text-center"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-vn-${wi}`}
                  className="inline-block mr-[0.28em]"
                  style={{
                    color: active ? "#fef08a" : past ? activeColor : settings.textColor,
                    textShadow: active
                      ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 3px 12px rgba(0,0,0,0.9)`
                      : "0 3px 10px rgba(0,0,0,0.85)",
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

  // 43. ORIGAMI FLIP — 3D Split-Flap Departure Board Flip
  if (style === "origami-flip") {
    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-4`}
        style={{ ...baseFontStyle, perspective: "880px" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: speedDur * 0.5 }}
            className="flex flex-wrap items-center justify-center gap-2 max-w-full"
            style={{ fontSize: `${Math.round(effectiveFontSize * 0.88)}px`, transformStyle: "preserve-3d" }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <motion.span
                  key={`${activeLine.id}-of-${wi}`}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateX: -90 }}
                  animate={{ opacity: 1, rotateX: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateX: 90 }}
                  transition={{
                    duration: speedDur * 0.72,
                    delay: Math.min(0.26, wi * 0.045),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative inline-block px-3 py-1 rounded-md border bg-slate-950/85 shadow-xl will-change-transform"
                  style={{
                    borderColor: active ? `${activeColor}aa` : "rgba(255,255,255,0.16)",
                    color: active ? activeColor : past ? "#ffffff" : "rgba(255,255,255,0.75)",
                    boxShadow: active
                      ? `0 8px 22px rgba(0,0,0,0.6), 0 0 ${Math.round(glowPx * 0.8)}px ${glowColor}55`
                      : "0 6px 16px rgba(0,0,0,0.5)",
                  }}
                >
                  {/* Split-flap mechanical horizontal seam */}
                  <span className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] bg-black/65" />
                  <span className="relative">{w.text}</span>
                </motion.span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 44. ARCADE 8-BIT (pixel-arcade) — Retro Synthwave CRT & Hard Pixel Block Shadows
  if (style === "pixel-arcade") {
    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-5`}
        style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 800 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: speedDur * 0.45 }}
            className="max-w-full leading-[1.3] uppercase tracking-wider break-words"
            style={{ fontSize: `${Math.round(effectiveFontSize * 0.86)}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              const stepY = !reducedMotion && active ? -5 * intensity : 0;
              return (
                <span
                  key={`${activeLine.id}-px-${wi}`}
                  className="inline-block mr-[0.38em]"
                  style={{
                    transform: `translate3d(0, ${Math.round(stepY)}px, 0)`,
                    color: active ? "#f472b6" : past ? "#38bdf8" : "#f8fafc",
                    textShadow: active
                      ? `4px 4px 0 #312e81, 0 0 ${Math.max(10, glowPx)}px #ec4899`
                      : "3px 3px 0 #0f172a",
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

  // 45. KALEIDOSCOPE — Mirrored Crystal Facets & Symmetric Echoes
  if (style === "kaleidoscope") {
    const lineProg = getLineProgress(activeLine, effectiveTimeMs);
    const fanDeg = Math.max(4, Math.abs(params.angle) * 0.55) * (0.85 + Math.sin(lineProg * Math.PI) * 0.35);

    return (
      <div
        className={`relative w-full h-full min-h-[200px] flex items-center justify-center px-6 overflow-hidden`}
        style={baseFontStyle}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: speedDur * 0.8 }}
            className="relative max-w-full leading-[1.22] break-words text-center"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {!reducedMotion && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 select-none opacity-25"
                  style={{
                    transform: `rotate(${fanDeg.toFixed(1)}deg) scale(1.04)`,
                    color: activeColor,
                    filter: "blur(1.2px)",
                  }}
                >
                  {activeLine.text}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 select-none opacity-25"
                  style={{
                    transform: `rotate(${(-fanDeg).toFixed(1)}deg) scale(1.04)`,
                    color: palette.secondary,
                    filter: "blur(1.2px)",
                  }}
                >
                  {activeLine.text}
                </div>
              </>
            )}

            <div className="relative z-10">
              {activeLine.words.map((w, wi) => {
                const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                const past = effectiveTimeMs > w.endMs;
                return (
                  <span
                    key={`${activeLine.id}-kl-${wi}`}
                    className="inline-block mr-[0.28em]"
                    style={{
                      color: active ? "#ffffff" : past ? activeColor : settings.textColor,
                      textShadow: active
                        ? `0 0 ${Math.max(12, glowPx)}px ${glowColor}, 0 0 24px ${palette.secondary}88`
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

  // 46. STAGE SPOTLIGHT (spotlight-stage) — Tracking Volumetric Concert Spotlight
  const wordCount = Math.max(1, activeLine.words.length);
  const activeWordIdx = Math.max(
    0,
    activeLine.words.findIndex((w) => effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs)
  );
  const spotX = wordCount > 1 ? 15 + (activeWordIdx / (wordCount - 1)) * 70 : 50;
  const beamW = Math.round(110 * (params.apertureSize / 100));

  return (
    <div
      className={`relative w-full h-full min-h-[200px] flex flex-col justify-center ${alignCls} px-6 overflow-hidden`}
      style={baseFontStyle}
    >
      {/* Volumetric overhead tracking spotlight cone */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 transition-[left] duration-200 ease-out"
        style={{
          left: `${spotX.toFixed(1)}%`,
          width: `${beamW}px`,
          background: `radial-gradient(ellipse at 50% 50%, rgba(254, 249, 195, ${(0.28 * intensity).toFixed(2)}), ${activeColor}22 50%, transparent 75%)`,
          filter: "blur(12px)",
        }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeLine.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: speedDur * 0.8 }}
          className="relative z-10 max-w-full leading-[1.24] break-words"
          style={{ fontSize: `${effectiveFontSize}px` }}
        >
          {activeLine.words.map((w, wi) => {
            const dist = Math.abs(wi - activeWordIdx);
            const lit = dist === 0;
            const near = dist === 1;
            return (
              <span
                key={`${activeLine.id}-sp-${wi}`}
                className="inline-block mr-[0.28em] transition-all duration-200"
                style={{
                  opacity: lit ? 1 : near ? 0.52 : 0.24,
                  color: lit ? "#fefce8" : settings.textColor,
                  transform: lit && !reducedMotion ? "scale(1.06)" : "scale(1)",
                  textShadow: lit
                    ? `0 0 ${Math.max(14, glowPx)}px rgba(254,240,138,0.9), 0 0 28px ${glowColor}, 0 4px 16px rgba(0,0,0,0.9)`
                    : "0 2px 8px rgba(0,0,0,0.9)",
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
