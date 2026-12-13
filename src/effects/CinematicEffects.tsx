import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  easeOutCubic,
  getAlignClasses,
  getLineProgress,
  getWordProgress,
  seededUnit,
  type EffectRenderProps,
} from "./types";

export const CinematicEffects: React.FC<EffectRenderProps> = ({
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

  const prevLine = center > 0 ? lines[center - 1] : null;
  const nextLine = center < lines.length - 1 ? lines[center + 1] : null;
  const alignCls = getAlignClasses(settings.textAlign);
  const speedDur = Math.max(0.18, 0.55 / Math.max(0.4, params.speed));
  const intensity = params.intensity / 100;
  const glowPx = Math.round((settings.glowIntensity / 100) * 20);
  const baseFontStyle: React.CSSProperties = {
    fontFamily: `"${settings.fontFamily}", "Plus Jakarta Sans", system-ui, sans-serif`,
    fontWeight: settings.fontWeight,
    letterSpacing: `${settings.letterSpacing}em`,
  };

  // 1. SHIP — Cinematic Spatial Typography (deep 3D perspective voyage)
  if (style === "ship") {
    const start = singleLine ? center : Math.max(0, center - 1);
    const end = singleLine ? center : Math.min(lines.length - 1, center + 2);
    const slice = lines.slice(start, end + 1).map((line, i) => ({
      line,
      distance: start + i - center,
    }));
    const depthStep = 140 + intensity * 140;
    const maxBlur = (params.blurAmount / 100) * 5;

    return (
      <div
        className={`relative w-full h-full min-h-[190px] flex flex-col justify-center ${alignCls} px-4 overflow-hidden`}
        style={{ ...baseFontStyle, perspective: "920px", perspectiveOrigin: "50% 48%" }}
      >
        <div
          className={`relative w-full flex flex-col ${alignCls} gap-3`}
          style={{ transformStyle: "preserve-3d" }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {slice.map(({ line, distance }) => {
              const isCurrent = distance === 0;
              const z = reducedMotion ? 0 : isCurrent ? 36 : distance > 0 ? -distance * depthStep : -depthStep * 1.15;
              const rotY = reducedMotion ? 0 : isCurrent ? 0 : distance * 6 * intensity;
              const rotX = reducedMotion ? 0 : isCurrent ? 0 : distance > 0 ? 12 * intensity : -10 * intensity;
              const blur = isCurrent ? 0 : Math.min(maxBlur, Math.abs(distance) * (maxBlur * 0.55));
              const opacity = isCurrent ? 1 : Math.max(0.18, 0.55 - Math.abs(distance) * 0.18);

              return (
                <motion.div
                  key={line.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, z: -depthStep * 2, y: 24, rotateX: 16 }}
                  animate={{ opacity, z, y: 0, rotateX: rotX, rotateY: rotY, filter: `blur(${blur.toFixed(1)}px)` }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, z: -depthStep * 1.6, y: -26, rotateX: -14 }}
                  transition={{ duration: speedDur * 1.15, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-full leading-[1.2] break-words"
                  style={{
                    fontSize: `${isCurrent ? effectiveFontSize : Math.round(effectiveFontSize * 0.8)}px`,
                    transformStyle: "preserve-3d",
                  }}
                >
                  {isCurrent ? (
                    line.words.map((w, wi) => {
                      const p = getWordProgress(w, effectiveTimeMs);
                      const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                      const past = effectiveTimeMs > w.endMs;
                      const wordZ = reducedMotion ? 0 : active ? 28 * Math.sin(p * Math.PI) : past ? 6 : -22;
                      return (
                        <span
                          key={`${line.id}-sh-${wi}`}
                          className="inline-block mr-[0.28em] will-change-transform"
                          style={{
                            transform: `translate3d(0, 0, ${wordZ.toFixed(1)}px)`,
                            transition: "transform 130ms ease-out, color 140ms ease",
                            color: active || past ? activeColor : settings.textColor,
                            opacity: active || past ? 1 : 0.65,
                            textShadow: active
                              ? `0 0 ${Math.max(10, glowPx)}px ${glowColor}, 0 12px 24px rgba(0,0,0,0.85)`
                              : "0 8px 18px rgba(0,0,0,0.75)",
                          }}
                        >
                          {w.text}
                        </span>
                      );
                    })
                  ) : (
                    <span style={{ color: settings.textColor, textShadow: "0 6px 16px rgba(0,0,0,0.75)" }}>
                      {line.text}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // 2. MOSAIC — Fragmented Geometric Tile Typography
  if (style === "mosaic") {
    const spread = (params.scatterDistance / 100) * 28 * intensity;
    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: speedDur * 0.6 }}
            className="flex flex-wrap justify-center items-center gap-2 max-w-full"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const isSung = effectiveTimeMs >= w.startMs;
              const isActive = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const sx = seededUnit(`${activeLine.id}-${wi}-x`) * spread;
              const sy = seededUnit(`${activeLine.id}-${wi}-y`) * (spread * 0.7);
              const tileRot = seededUnit(`${activeLine.id}-${wi}-r`) * 4 * intensity;
              const tileScale = 0.95 + Math.abs(seededUnit(`${activeLine.id}-${wi}-s`)) * 0.08;

              return (
                <motion.span
                  key={`${activeLine.id}-mos-${wi}`}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: sx, y: sy, rotate: tileRot * 2.5, scale: 0.78 }
                  }
                  animate={{
                    opacity: isSung ? 1 : 0.72,
                    x: isSung || reducedMotion ? 0 : sx * 0.22,
                    y: isSung || reducedMotion ? 0 : sy * 0.22,
                    rotate: isActive ? 0 : tileRot * 0.45,
                    scale: isActive ? 1.04 : tileScale,
                  }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -sx, y: -sy, scale: 0.8 }}
                  transition={{
                    duration: speedDur * 0.85,
                    delay: Math.min(0.24, wi * 0.032),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative inline-block px-2.5 py-0.5 rounded-[5px] border will-change-transform"
                  style={{
                    background: isActive
                      ? `linear-gradient(135deg, ${activeColor}33, ${palette.secondary}26)`
                      : "rgba(15, 23, 42, 0.52)",
                    borderColor: isActive ? `${activeColor}88` : "rgba(255,255,255,0.16)",
                    boxShadow: isActive
                      ? `0 0 ${Math.max(8, glowPx)}px ${glowColor}55, inset 0 1px 0 rgba(255,255,255,0.22)`
                      : "0 4px 12px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.1)",
                    color: isActive ? activeColor : settings.textColor,
                  }}
                >
                  {/* Subtle mosaic seam accent */}
                  <span
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] opacity-20"
                    style={{ background: isActive ? activeColor : "#fff" }}
                  />
                  <span className="relative" style={{ opacity: 0.82 + p * 0.18 }}>
                    {w.text}
                  </span>
                </motion.span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 3. WARP — Futuristic Speed-Stretch & Acceleration
  if (style === "warp") {
    const warpFactor = 1 + (params.distortion / 100) * 1.5;
    const isVert = params.direction === "up" || params.direction === "down";
    const dirSign = params.direction === "left" || params.direction === "up" ? 1 : -1;

    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-4 overflow-hidden`}
        style={{ ...baseFontStyle, perspective: "700px" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: isVert ? 0 : dirSign * 140,
                    y: isVert ? dirSign * 70 : 0,
                    scaleX: isVert ? 0.72 : warpFactor,
                    scaleY: isVert ? warpFactor : 0.72,
                    skewX: isVert ? 0 : -dirSign * 22 * intensity,
                    filter: `blur(${Math.round(6 * intensity)}px)`,
                  }
            }
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              scaleX: 1,
              scaleY: 1,
              skewX: 0,
              filter: "blur(0px)",
            }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: isVert ? 0 : -dirSign * 160,
                    y: isVert ? -dirSign * 70 : 0,
                    scaleX: isVert ? 0.7 : warpFactor * 1.15,
                    scaleY: isVert ? warpFactor * 1.15 : 0.7,
                    skewX: isVert ? 0 : dirSign * 24 * intensity,
                    filter: `blur(${Math.round(7 * intensity)}px)`,
                  }
            }
            transition={{ duration: speedDur * 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-full leading-[1.2] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const snapStretch = !reducedMotion && active ? 1 + (1 - easeOutCubic(p)) * 0.42 * intensity : 1;
              return (
                <span
                  key={`${activeLine.id}-wrp-${wi}`}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transform: isVert
                      ? `scaleY(${snapStretch.toFixed(3)})`
                      : `scaleX(${snapStretch.toFixed(3)}) skewX(${active ? (-10 * (1 - p) * intensity).toFixed(1) : 0}deg)`,
                    color: active || effectiveTimeMs > w.endMs ? activeColor : settings.textColor,
                    textShadow: active
                      ? `${-dirSign * 10 * intensity}px 0 14px ${glowColor}, 0 0 ${Math.max(8, glowPx)}px ${glowColor}`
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

  // 4. FISHEYE VISUAL — Optical Wide-Angle Lens Curvature
  if (style === "fisheye-visual") {
    const strength = (params.distortion / 100) * 0.95;
    const breath = reducedMotion ? 1 : 1 + Math.sin(effectiveTimeMs / (700 / params.speed)) * 0.06 * intensity;
    const words = activeLine.words;
    const mid = (words.length - 1) / 2;

    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-4 overflow-hidden`}
        style={{ ...baseFontStyle, perspective: "620px" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: speedDur * 0.7 }}
            className="flex flex-wrap items-center justify-center max-w-full leading-[1.25]"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {words.map((w, wi) => {
              const norm = words.length > 1 ? (wi - mid) / Math.max(1, mid) : 0; // -1..1
              const dist = Math.abs(norm);
              const lensScale = (1 + (1 - dist * dist) * 0.34 * strength) * breath;
              const arcY = dist * dist * 24 * strength;
              const rotY = norm * -26 * strength;
              const rotZ = norm * 7 * strength;
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;

              return (
                <span
                  key={`${activeLine.id}-fv-${wi}`}
                  className="inline-block mr-[0.3em] will-change-transform"
                  style={{
                    transform: reducedMotion
                      ? "none"
                      : `translate3d(0, ${arcY.toFixed(1)}px, ${((1 - dist) * 40 * strength).toFixed(1)}px) scale(${lensScale.toFixed(3)}) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`,
                    transition: "transform 120ms ease-out, color 140ms ease",
                    color: active || past ? activeColor : settings.textColor,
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

  // 5. CONSTELLATION — Connected Star Typography
  if (style === "constellation") {
    const starCount = Math.max(6, Math.min(28, params.particleCount));
    const lineProg = getLineProgress(activeLine, effectiveTimeMs);
    const stars = Array.from({ length: starCount }, (_, i) => {
      const x = 8 + ((seededUnit(`${activeLine.id}-sx-${i}`) + 1) * 42);
      const y = 14 + ((seededUnit(`${activeLine.id}-sy-${i}`) + 1) * 36);
      const r = 1.2 + Math.abs(seededUnit(`${activeLine.id}-sr-${i}`)) * 1.8;
      const phase = (i / starCount) * Math.PI * 2;
      const twinkle = reducedMotion ? 0.7 : 0.45 + 0.55 * Math.sin(effectiveTimeMs / 420 + phase);
      return { x, y, r, twinkle };
    });

    return (
      <div
        className={`relative w-full h-full min-h-[180px] flex flex-col justify-center ${alignCls} px-5 overflow-hidden`}
        style={baseFontStyle}
      >
        {/* Star-map SVG layer */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {stars.slice(0, -1).map((s, i) => {
            const next = stars[i + 1];
            const showEdge = i / starCount <= lineProg + 0.35;
            return (
              <line
                key={`edge-${i}`}
                x1={s.x}
                y1={s.y}
                x2={next.x}
                y2={next.y}
                stroke={activeColor}
                strokeWidth="0.22"
                strokeOpacity={showEdge ? 0.38 * intensity : 0.06}
              />
            );
          })}
          {stars.map((s, i) => (
            <circle
              key={`star-${i}`}
              cx={s.x}
              cy={s.y}
              r={s.r * 0.38}
              fill={i % 3 === 0 ? activeColor : "#ffffff"}
              opacity={s.twinkle * (0.5 + intensity * 0.5)}
            />
          ))}
        </svg>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(6px)" }}
            transition={{ duration: speedDur }}
            className="relative z-10 max-w-full leading-[1.25] break-words"
            style={{ fontSize: `${effectiveFontSize}px` }}
          >
            {activeLine.words.map((w, wi) => {
              const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const past = effectiveTimeMs > w.endMs;
              return (
                <span
                  key={`${activeLine.id}-cs-${wi}`}
                  className="relative inline-block mr-[0.3em]"
                  style={{
                    color: active || past ? activeColor : settings.textColor,
                    opacity: active ? 1 : past ? 0.85 : 0.48,
                    textShadow: active
                      ? `0 0 16px ${activeColor}, 0 0 30px ${glowColor}, 0 2px 8px rgba(0,0,0,0.9)`
                      : `0 0 6px ${glowColor}55, 0 2px 8px rgba(0,0,0,0.85)`,
                    transition: "opacity 180ms ease, color 180ms ease",
                  }}
                >
                  {active && (
                    <span
                      className="pointer-events-none absolute -top-1.5 -right-1 w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: "#ffffff",
                        boxShadow: `0 0 10px ${activeColor}, 0 0 18px ${activeColor}`,
                      }}
                    />
                  )}
                  {w.text}
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // 6. TORQUE — Mechanical 3D Rotational Typography
  if (style === "torque") {
    const baseAngle = Math.max(12, Math.abs(params.angle) * 2.2);
    return (
      <div
        className={`w-full flex flex-col justify-center ${alignCls} px-4 overflow-hidden`}
        style={{ ...baseFontStyle, perspective: "840px" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: speedDur * 0.5 }}
            className="max-w-full leading-[1.22] break-words"
            style={{ fontSize: `${effectiveFontSize}px`, transformStyle: "preserve-3d" }}
          >
            {activeLine.words.map((w, wi) => {
              const p = getWordProgress(w, effectiveTimeMs);
              const isSung = effectiveTimeMs >= w.startMs;
              const isActive = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const dir = wi % 2 === 0 ? 1 : -1;
              const rotY = reducedMotion
                ? 0
                : isActive
                  ? dir * (1 - easeOutCubic(p)) * baseAngle * 0.45
                  : isSung
                    ? 0
                    : dir * baseAngle * 0.7;
              const rotX = reducedMotion ? 0 : isSung ? 0 : -18 * intensity;

              return (
                <motion.span
                  key={`${activeLine.id}-tq-${wi}`}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: dir * baseAngle, rotateX: -24 }}
                  animate={{ opacity: isSung ? 1 : 0.58, rotateY: rotY, rotateX: rotX }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: -dir * baseAngle * 0.8 }}
                  transition={{ duration: speedDur * 0.8, delay: Math.min(0.2, wi * 0.03) }}
                  className="inline-block mr-[0.28em] will-change-transform"
                  style={{
                    transformOrigin: "50% 50% -18px",
                    color: isActive || isSung ? activeColor : settings.textColor,
                    textShadow: isActive
                      ? `0 0 ${Math.max(8, glowPx)}px ${glowColor}, 2px 3px 0 rgba(0,0,0,0.65)`
                      : "2px 3px 0 rgba(0,0,0,0.55), 0 4px 10px rgba(0,0,0,0.6)",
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

  // 7. CLIPPINGS — Editorial Magazine Paper Collage
  if (style === "clippings") {
    const tiltMax = Math.max(2, Math.abs(params.angle) * 0.32);
    const fonts = ['"Playfair Display", serif', '"Space Grotesk", sans-serif', '"Syne", sans-serif', '"JetBrains Mono", monospace'];

    return (
      <div className={`w-full flex flex-col justify-center ${alignCls} px-4`} style={baseFontStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLine.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: speedDur * 0.5 }}
            className="flex flex-wrap items-center justify-center gap-2 max-w-full"
          >
            {activeLine.words.map((w, wi) => {
              const isActive = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
              const isPast = effectiveTimeMs > w.endMs;
              const rot = seededUnit(`${activeLine.id}-cl-${wi}`) * tiltMax;
              const variant = wi % 3;
              const paperBg = isActive
                ? activeColor
                : variant === 0
                  ? "#f8f4e8"
                  : variant === 1
                    ? "#0f172a"
                    : "#1e293b";
              const paperText = isActive ? "#090d16" : variant === 0 ? "#0f172a" : "#f8fafc";
              const sizeJitter = 0.88 + (wi % 3) * 0.08;

              return (
                <motion.span
                  key={`${activeLine.id}-clip-${wi}`}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 18, rotate: rot * 2.2, scale: 0.86 }
                  }
                  animate={{
                    opacity: isActive || isPast ? 1 : 0.82,
                    y: isActive ? -3 : 0,
                    rotate: reducedMotion ? 0 : rot,
                    scale: isActive ? 1.06 : 1,
                  }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -16, rotate: rot - 6, scale: 0.9 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 290 * params.speed,
                    damping: 22,
                    delay: Math.min(0.22, wi * 0.035),
                  }}
                  className="inline-block px-2.5 py-0.5 shadow-xl will-change-transform"
                  style={{
                    fontFamily: fonts[wi % fonts.length],
                    fontSize: `${Math.round(effectiveFontSize * 0.84 * sizeJitter)}px`,
                    fontWeight: variant === 0 ? 800 : 700,
                    backgroundColor: paperBg,
                    color: paperText,
                    borderRadius: variant === 1 ? "2px" : "4px",
                    boxShadow: isActive
                      ? `0 10px 26px rgba(0,0,0,0.55), 0 0 ${Math.max(10, glowPx)}px ${glowColor}88`
                      : "0 6px 16px rgba(0,0,0,0.48)",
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

  // 8. STORYBOARD — Cinematic Multi-Panel Sequence Frames
  const panels = singleLine
    ? [{ label: `SC ${String(center + 1).padStart(2, "0")}`, line: activeLine, role: "current" as const }]
    : [
        prevLine ? { label: `SC ${String(center).padStart(2, "0")}`, line: prevLine, role: "prev" as const } : null,
        { label: `SC ${String(center + 1).padStart(2, "0")}`, line: activeLine, role: "current" as const },
        nextLine ? { label: `SC ${String(center + 2).padStart(2, "0")}`, line: nextLine, role: "next" as const } : null,
      ].filter(Boolean) as { label: string; line: typeof activeLine; role: "prev" | "current" | "next" }[];

  return (
    <div className="w-full flex items-center justify-center gap-3 px-4" style={baseFontStyle}>
      <AnimatePresence mode="popLayout" initial={false}>
        {panels.map(({ label, line, role }) => {
          const isCurrent = role === "current";
          return (
            <motion.div
              key={line.id}
              layout
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 32, scale: 0.92 }}
              animate={{
                opacity: isCurrent ? 1 : 0.42,
                x: 0,
                scale: isCurrent ? 1 : 0.86,
              }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -32, scale: 0.88 }}
              transition={{ duration: speedDur, ease: [0.22, 1, 0.36, 1] }}
              className={`relative rounded-xl border px-4 py-3 backdrop-blur-md overflow-hidden ${
                isCurrent ? "flex-[2.2] min-w-[240px]" : "hidden sm:block flex-1 min-w-[130px]"
              }`}
              style={{
                background: isCurrent ? "rgba(9, 13, 24, 0.78)" : "rgba(9, 13, 24, 0.45)",
                borderColor: isCurrent ? `${activeColor}88` : "rgba(255,255,255,0.14)",
                boxShadow: isCurrent
                  ? `0 16px 38px rgba(0,0,0,0.55), 0 0 ${Math.round(glowPx * 0.9)}px ${glowColor}44`
                  : "0 8px 20px rgba(0,0,0,0.35)",
              }}
            >
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/45 mb-1.5">
                <span>{label}</span>
                <span>{isCurrent ? "● LIVE" : role === "prev" ? "CUT" : "NEXT"}</span>
              </div>
              <div
                className="leading-[1.2] break-words"
                style={{
                  fontSize: `${Math.round(effectiveFontSize * (isCurrent ? 0.78 : 0.52))}px`,
                }}
              >
                {isCurrent ? (
                  line.words.map((w, wi) => {
                    const active = effectiveTimeMs >= w.startMs && effectiveTimeMs <= w.endMs;
                    const past = effectiveTimeMs > w.endMs;
                    return (
                      <span
                        key={`${line.id}-sb-${wi}`}
                        className="inline-block mr-[0.26em]"
                        style={{
                          color: active || past ? activeColor : settings.textColor,
                          opacity: active || past ? 1 : 0.65,
                        }}
                      >
                        {w.text}
                      </span>
                    );
                  })
                ) : (
                  <span style={{ color: settings.textColor }}>{line.text}</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
