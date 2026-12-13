import { useEffect, useState } from "react";
import type {
  AdvancedAnimationStyle,
  ColorPalette,
  EffectParams,
  LyricLine,
  LyricWord,
  VisualSettings,
} from "../types";

export interface EffectRenderProps {
  style: AdvancedAnimationStyle;
  lines: LyricLine[];
  activeIndex: number;
  effectiveTimeMs: number;
  settings: VisualSettings;
  palette: ColorPalette;
  params: EffectParams;
  activeColor: string;
  glowColor: string;
  effectiveFontSize: number;
  singleLine?: boolean;
  reducedMotion: boolean;
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function getWordProgress(word: LyricWord, effectiveTimeMs: number): number {
  const dur = Math.max(80, word.endMs - word.startMs);
  return clamp01((effectiveTimeMs - word.startMs) / dur);
}

export function getLineProgress(line: LyricLine, effectiveTimeMs: number): number {
  const dur = Math.max(250, line.endMs - line.startMs);
  return clamp01((effectiveTimeMs - line.startMs) / dur);
}

/** Deterministic pseudo-random number in [-1, 1] from string seed */
export function seededUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 5000 - 1;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

export function getAlignClasses(align: VisualSettings["textAlign"]): string {
  if (align === "left") return "items-start text-left justify-start";
  if (align === "right") return "items-end text-right justify-end";
  return "items-center text-center justify-center";
}
