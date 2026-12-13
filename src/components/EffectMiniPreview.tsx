import React from "react";
import type { AnimationStyle } from "../types";

interface EffectMiniPreviewProps {
  styleId: AnimationStyle;
  accent: string;
}

/**
 * Lightweight, GPU-only live animated miniature preview for each of the 35 presets
 * (4 Classic + 31 New). Uses pure CSS animations so 35 cards stay silky smooth.
 */
export const EffectMiniPreview: React.FC<EffectMiniPreviewProps> = React.memo(
  ({ styleId, accent }) => {
    const commonWrap =
      "relative w-full h-14 rounded-lg overflow-hidden bg-slate-950/90 border border-white/10 flex items-center justify-center select-none";

    switch (styleId) {
      case "karaoke":
        return (
          <div className={commonWrap}>
            <span
              className="text-sm font-extrabold tracking-tight vv-prev-karaoke"
              style={{ ["--vv-accent" as string]: accent }}
            >
              VOXEL VERSE
            </span>
          </div>
        );
      case "kinetic":
        return (
          <div className={`${commonWrap} flex-col gap-0.5`}>
            <span className="text-[9px] text-white/30 blur-[1px]">previous line</span>
            <span className="text-xs font-extrabold vv-prev-float" style={{ color: accent }}>
              ACTIVE DRIFT
            </span>
          </div>
        );
      case "typewriter":
        return (
          <div className={commonWrap}>
            <span className="text-xs font-bold tracking-wide text-white vv-prev-type">
              FADE REVEAL
            </span>
          </div>
        );
      case "highway":
        return (
          <div className={`${commonWrap} flex-col gap-0`} style={{ perspective: "120px" }}>
            <span className="text-[8px] text-white/35 leading-none">HORIZON</span>
            <span className="text-[10px] text-white/65 leading-none">COMING</span>
            <span className="text-xs font-black leading-none vv-prev-pulse" style={{ color: accent }}>
              3D ROAD
            </span>
          </div>
        );

      // GROUP 1: CINEMATIC
      case "ship":
        return (
          <div className={commonWrap} style={{ perspective: "140px" }}>
            <span className="text-xs font-extrabold tracking-wider vv-prev-ship" style={{ color: accent }}>
              DEEP SPACE
            </span>
          </div>
        );
      case "mosaic":
        return (
          <div className={`${commonWrap} gap-1`}>
            {["MO", "SA", "IC"].map((t, i) => (
              <span
                key={t}
                className="px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold border border-white/20 bg-white/10 vv-prev-mosaic"
                style={{ animationDelay: `${i * 180}ms`, color: i === 1 ? accent : "#fff" }}
              >
                {t}
              </span>
            ))}
          </div>
        );
      case "warp":
        return (
          <div className={commonWrap}>
            <span className="text-xs font-black tracking-widest vv-prev-warp" style={{ color: accent }}>
              WARP SPEED
            </span>
          </div>
        );
      case "fisheye-visual":
        return (
          <div className={`${commonWrap} gap-0.5`}>
            <span className="text-[9px] text-white/55 -rotate-6 translate-y-0.5">OPT</span>
            <span className="text-sm font-black vv-prev-pulse" style={{ color: accent }}>
              LENS
            </span>
            <span className="text-[9px] text-white/55 rotate-6 translate-y-0.5">ARC</span>
          </div>
        );
      case "constellation":
        return (
          <div className={commonWrap}>
            <svg className="absolute inset-0 w-full h-full opacity-55" viewBox="0 0 100 40">
              <line x1="15" y1="30" x2="45" y2="12" stroke={accent} strokeWidth="0.7" />
              <line x1="45" y1="12" x2="82" y2="26" stroke={accent} strokeWidth="0.7" />
              <circle cx="15" cy="30" r="1.8" fill="#fff" />
              <circle cx="45" cy="12" r="2.2" fill={accent} />
              <circle cx="82" cy="26" r="1.8" fill="#fff" />
            </svg>
            <span className="relative text-xs font-semibold tracking-widest text-white">STARS</span>
          </div>
        );
      case "torque":
        return (
          <div className={commonWrap} style={{ perspective: "160px" }}>
            <span className="text-xs font-extrabold tracking-wide vv-prev-torque" style={{ color: accent }}>
              TORQUE 3D
            </span>
          </div>
        );
      case "clippings":
        return (
          <div className={`${commonWrap} gap-1`}>
            <span className="px-1.5 py-0.5 text-[10px] font-black bg-amber-100 text-slate-950 -rotate-3 rounded-[2px]">
              CUT
            </span>
            <span
              className="px-1.5 py-0.5 text-[10px] font-bold rotate-2 rounded-[2px] text-slate-950"
              style={{ backgroundColor: accent }}
            >
              OUT
            </span>
          </div>
        );
      case "storyboard":
        return (
          <div className={`${commonWrap} gap-1 px-2`}>
            <div className="flex-1 h-9 rounded border border-white/15 bg-white/5 flex items-center justify-center text-[8px] text-white/40">
              01
            </div>
            <div
              className="flex-[1.8] h-10 rounded border flex items-center justify-center text-[10px] font-bold"
              style={{ borderColor: accent, color: accent, background: "rgba(255,255,255,0.06)" }}
            >
              SCENE 02
            </div>
            <div className="flex-1 h-9 rounded border border-white/15 bg-white/5 flex items-center justify-center text-[8px] text-white/40">
              03
            </div>
          </div>
        );

      // GROUP 2: EXPRESSIVE
      case "visual":
        return (
          <div className={`${commonWrap} flex-col gap-0.5`}>
            <div className="w-10 h-[2px] rounded-full" style={{ backgroundColor: accent }} />
            <span className="text-xs font-black italic tracking-tight text-white">
              ART <span style={{ color: accent }}>POSTER</span>
            </span>
          </div>
        );
      case "slant":
        return (
          <div className={commonWrap}>
            <span
              className="text-xs font-extrabold italic -skew-x-12 -rotate-3 vv-prev-slant"
              style={{ color: accent }}
            >
              DIAGONAL
            </span>
          </div>
        );
      case "recoil":
        return (
          <div className={commonWrap}>
            <span className="text-xs font-extrabold vv-prev-recoil" style={{ color: accent }}>
              RECOIL
            </span>
          </div>
        );
      case "glide":
        return (
          <div className={commonWrap}>
            <span className="text-xs font-medium tracking-wide text-white/90 vv-prev-float">
              weightless glide
            </span>
          </div>
        );
      case "echo":
        return (
          <div className={commonWrap}>
            <span className="absolute text-xs font-extrabold translate-y-2 opacity-20 blur-[1px]" style={{ color: accent }}>
              ECHO TRAIL
            </span>
            <span className="absolute text-xs font-extrabold translate-y-1 opacity-45" style={{ color: accent }}>
              ECHO TRAIL
            </span>
            <span className="relative text-xs font-extrabold text-white">ECHO TRAIL</span>
          </div>
        );
      case "rush":
        return (
          <div className={commonWrap}>
            <span
              className="text-xs font-black italic vv-prev-rush"
              style={{ color: accent, textShadow: `-8px 0 8px ${accent}88` }}
            >
              RUSH &gt;&gt;
            </span>
          </div>
        );
      case "silver-type":
        return (
          <div className={commonWrap}>
            <span
              className="text-sm font-black tracking-wide vv-prev-silver"
              style={{
                backgroundImage:
                  "linear-gradient(110deg, #94a3b8 15%, #ffffff 48%, #64748b 62%, #e2e8f0 90%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              SILVER
            </span>
          </div>
        );
      case "script":
        return (
          <div className={commonWrap}>
            <span
              className="text-lg vv-prev-type"
              style={{ fontFamily: '"Caveat", cursive', color: accent }}
            >
              Handwritten
            </span>
          </div>
        );

      // GROUP 3: GEOMETRIC
      case "scatter":
        return (
          <div className={`${commonWrap} gap-1`}>
            {["S", "C", "A", "T", "T", "E", "R"].map((c, i) => (
              <span
                key={i}
                className="text-xs font-bold vv-prev-scatter"
                style={{
                  color: i % 2 === 0 ? accent : "#fff",
                  animationDelay: `${i * 90}ms`,
                }}
              >
                {c}
              </span>
            ))}
          </div>
        );
      case "elastic":
        return (
          <div className={commonWrap}>
            <span className="text-xs font-black vv-prev-elastic" style={{ color: accent }}>
              ELASTIC
            </span>
          </div>
        );
      case "flex":
        return (
          <div className={commonWrap}>
            <span className="text-xs font-extrabold vv-prev-flex" style={{ color: accent }}>
              FLEX MORPH
            </span>
          </div>
        );
      case "iris":
        return (
          <div className={commonWrap}>
            <div
              className="w-10 h-10 rounded-full border border-dashed flex items-center justify-center vv-prev-pulse"
              style={{ borderColor: accent }}
            >
              <span className="text-[10px] font-bold text-white">IRIS</span>
            </div>
          </div>
        );
      case "prism":
        return (
          <div className={commonWrap}>
            <span className="absolute text-xs font-black -translate-x-[2px] text-cyan-400 opacity-70">
              PRISM
            </span>
            <span className="absolute text-xs font-black translate-x-[2px] text-rose-500 opacity-70">
              PRISM
            </span>
            <span className="relative text-xs font-black text-white">PRISM</span>
          </div>
        );
      case "broadside":
        return (
          <div className={commonWrap}>
            <span
              className="text-2xl font-black tracking-wider leading-none"
              style={{ fontFamily: '"Bebas Neue", sans-serif', color: accent }}
            >
              BROADSIDE
            </span>
          </div>
        );
      case "highlighter":
        return (
          <div className={commonWrap}>
            <span
              className="px-2 py-0.5 rounded-[3px] -skew-x-6 text-xs font-extrabold text-slate-950"
              style={{ backgroundColor: accent }}
            >
              HIGHLIGHT
            </span>
          </div>
        );
      case "cutscene":
        return (
          <div className={`${commonWrap} flex-col gap-1`}>
            <span className="w-14 h-[1px] bg-white/30" />
            <span
              className="text-[10px] tracking-[0.26em] uppercase text-white/90"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              CUTSCENE
            </span>
            <span className="w-14 h-[1px] bg-white/30" />
          </div>
        );

      // GROUP 4: ADVANCED
      case "reel":
        return (
          <div className={`${commonWrap} flex-col border-amber-200/30`}>
            <div className="absolute inset-x-1 top-1 flex justify-between opacity-35">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="w-2 h-1 bg-amber-200 rounded-[1px]" />
              ))}
            </div>
            <span className="text-[10px] font-mono font-bold text-amber-200">35MM REEL</span>
            <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-35">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="w-2 h-1 bg-amber-200 rounded-[1px]" />
              ))}
            </div>
          </div>
        );
      case "stomp":
        return (
          <div className={commonWrap}>
            <span
              className="text-lg font-black tracking-wider vv-prev-stomp"
              style={{ fontFamily: '"Bebas Neue", sans-serif', color: accent }}
            >
              STOMP!
            </span>
          </div>
        );
      case "fisheye":
        return (
          <div className={commonWrap}>
            <span
              className="text-sm font-black tracking-tight vv-prev-pulse"
              style={{ color: accent, transform: "scale(1.22, 0.9)" }}
            >
              FISHEYE
            </span>
          </div>
        );
      case "follow-focus":
        return (
          <div className={`${commonWrap} gap-1.5`}>
            <span className="text-[10px] text-white/45 blur-[1.6px]">soft</span>
            <span className="text-xs font-extrabold" style={{ color: accent }}>
              SHARP
            </span>
            <span className="text-[10px] text-white/45 blur-[1.6px]">blur</span>
          </div>
        );
      case "hinge":
        return (
          <div className={commonWrap} style={{ perspective: "150px" }}>
            <span className="text-xs font-extrabold vv-prev-hinge" style={{ color: accent }}>
              HINGE 3D
            </span>
          </div>
        );
      case "typeset":
        return (
          <div className={`${commonWrap} flex-col items-start px-3 gap-0.5`}>
            <span className="text-[7px] font-mono tracking-widest text-white/40">NO. 01</span>
            <span
              className="text-xs font-bold italic text-white"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Editorial
            </span>
          </div>
        );
      case "portal":
        return (
          <div className={commonWrap}>
            <div
              className="w-11 h-11 rounded-full border-2 flex items-center justify-center vv-prev-portal"
              style={{ borderColor: accent, boxShadow: `0 0 12px ${accent}88` }}
            >
              <span className="text-[9px] font-black text-white">PORTAL</span>
            </div>
          </div>
        );

      // SIGNATURE SHOWSTOPPER EFFECTS
      case "hologram":
        return (
          <div className={`${commonWrap} flex-col`}>
            <span
              className="text-xs font-extrabold tracking-widest vv-prev-float"
              style={{
                color: "#67e8f9",
                textShadow: "0 0 10px rgba(34,211,238,0.9)",
              }}
            >
              HOLOGRAM
            </span>
            <span className="w-14 h-[2px] rounded-full bg-cyan-400/70 shadow-[0_0_8px_#22d3ee] mt-1" />
          </div>
        );
      case "liquid-chrome":
        return (
          <div className={commonWrap}>
            <span
              className="text-xs font-black tracking-wide vv-prev-flex"
              style={{
                backgroundImage: "linear-gradient(90deg, #38bdf8, #ffffff, #c084fc, #f472b6, #fde68a)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              LIQUID
            </span>
          </div>
        );
      case "neon-pulse":
        return (
          <div className={commonWrap}>
            <span
              className="text-xs font-black tracking-widest vv-prev-pulse"
              style={{
                color: "#ffffff",
                WebkitTextStroke: `0.6px ${accent}`,
                textShadow: `0 0 6px #fff, 0 0 14px ${accent}`,
              }}
            >
              NEON
            </span>
          </div>
        );
      case "matrix-rain":
        return (
          <div className={commonWrap}>
            <span
              className="text-xs font-mono font-bold tracking-wider text-emerald-400"
              style={{ textShadow: "0 0 10px rgba(74,222,128,0.85)" }}
            >
              01 ア MATRIX
            </span>
          </div>
        );
      case "aurora-wave":
        return (
          <div className={commonWrap}>
            <div className="absolute inset-x-3 h-5 rounded-full blur-md opacity-45 bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-500" />
            <span className="relative text-xs font-extrabold tracking-wide text-teal-200 vv-prev-float">
              AURORA
            </span>
          </div>
        );

      // ULTRA SHOWSTOPPER EFFECTS
      case "cyber-glitch":
        return (
          <div className={commonWrap}>
            <span className="absolute text-xs font-black -translate-x-0.5 text-cyan-400 opacity-80">
              GLITCH
            </span>
            <span className="absolute text-xs font-black translate-x-0.5 text-rose-500 opacity-80">
              GLITCH
            </span>
            <span className="relative text-xs font-black text-white">GLITCH</span>
          </div>
        );
      case "black-hole":
        return (
          <div className={commonWrap}>
            <div className="w-10 h-10 rounded-full border border-amber-400/70 bg-black flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.65)]">
              <span className="text-[8px] font-black text-amber-200">VOID</span>
            </div>
          </div>
        );
      case "laser-beam":
        return (
          <div className={commonWrap}>
            <span className="absolute -top-2 left-1/3 w-[2px] h-20 rotate-12 bg-cyan-400/70 shadow-[0_0_8px_#22d3ee]" />
            <span className="absolute -top-2 right-1/3 w-[2px] h-20 -rotate-12 bg-indigo-400/70 shadow-[0_0_8px_#818cf8]" />
            <span className="relative text-xs font-black text-white">LASER</span>
          </div>
        );
      case "fire-ember":
        return (
          <div className={commonWrap}>
            <span
              className="text-xs font-black tracking-wide"
              style={{
                backgroundImage: "linear-gradient(180deg, #fef08a, #f97316, #dc2626)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "drop-shadow(0 0 8px rgba(249,115,22,0.85))",
              }}
            >
              EMBER
            </span>
          </div>
        );
      case "water-ripple":
        return (
          <div className={`${commonWrap} flex-col`}>
            <span className="text-xs font-bold leading-none" style={{ color: accent }}>
              RIPPLE
            </span>
            <span className="text-[10px] font-bold leading-none opacity-25 -scale-y-75 blur-[0.6px]" style={{ color: accent }}>
              RIPPLE
            </span>
          </div>
        );
      case "vinyl-spin":
        return (
          <div className={commonWrap}>
            <div className="w-10 h-10 rounded-full border border-white/25 bg-slate-900 flex items-center justify-center vv-prev-portal">
              <span className="w-3 h-3 rounded-full bg-amber-400" />
            </div>
            <span className="absolute text-[9px] font-black text-white">VINYL</span>
          </div>
        );
      case "origami-flip":
        return (
          <div className={`${commonWrap} gap-1`}>
            {["FL", "IP"].map((t) => (
              <span
                key={t}
                className="relative px-1.5 py-0.5 rounded bg-slate-900 border border-white/20 text-[10px] font-bold text-indigo-300"
              >
                <span className="absolute inset-x-0 top-1/2 h-[1px] bg-black/70" />
                {t}
              </span>
            ))}
          </div>
        );
      case "pixel-arcade":
        return (
          <div className={commonWrap}>
            <span
              className="text-xs font-mono font-black text-pink-400"
              style={{ textShadow: "2px 2px 0 #312e81" }}
            >
              8-BIT
            </span>
          </div>
        );
      case "kaleidoscope":
        return (
          <div className={commonWrap}>
            <span className="absolute text-xs font-bold rotate-12 opacity-30 text-fuchsia-400">
              PRISM
            </span>
            <span className="absolute text-xs font-bold -rotate-12 opacity-30 text-cyan-400">
              PRISM
            </span>
            <span className="relative text-xs font-black text-white">CRYSTAL</span>
          </div>
        );
      case "spotlight-stage":
        return (
          <div className={`${commonWrap} gap-1.5`}>
            <span className="text-[10px] text-white/25">dim</span>
            <span className="text-xs font-black text-amber-100 drop-shadow-[0_0_8px_rgba(254,240,138,0.9)]">
              SPOT
            </span>
            <span className="text-[10px] text-white/25">dim</span>
          </div>
        );
      default:
        return (
          <div className={commonWrap}>
            <span className="text-xs font-bold text-white">{styleId}</span>
          </div>
        );
    }
  }
);

EffectMiniPreview.displayName = "EffectMiniPreview";
