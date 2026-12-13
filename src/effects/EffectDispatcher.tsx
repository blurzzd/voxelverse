import React from "react";
import { AdvancedEffects } from "./AdvancedEffects";
import { CinematicEffects } from "./CinematicEffects";
import { ExpressiveEffects } from "./ExpressiveEffects";
import { GeometricEffects } from "./GeometricEffects";
import { SignatureEffects } from "./SignatureEffects";
import { UltraEffects } from "./UltraEffects";
import { getEffectMeta } from "./registry";
import type { EffectRenderProps } from "./types";

const SIGNATURE_IDS = new Set([
  "hologram",
  "liquid-chrome",
  "neon-pulse",
  "matrix-rain",
  "aurora-wave",
]);

const ULTRA_IDS = new Set([
  "cyber-glitch",
  "black-hole",
  "laser-beam",
  "fire-ember",
  "water-ripple",
  "vinyl-spin",
  "origami-flip",
  "pixel-arcade",
  "kaleidoscope",
  "spotlight-stage",
]);

export const EffectDispatcher: React.FC<EffectRenderProps> = (props) => {
  if (SIGNATURE_IDS.has(props.style)) {
    return <SignatureEffects {...props} />;
  }
  if (ULTRA_IDS.has(props.style)) {
    return <UltraEffects {...props} />;
  }
  const meta = getEffectMeta(props.style);
  switch (meta.category) {
    case "cinematic":
      return <CinematicEffects {...props} />;
    case "expressive":
      return <ExpressiveEffects {...props} />;
    case "geometric":
      return <GeometricEffects {...props} />;
    case "advanced":
      return <AdvancedEffects {...props} />;
    default:
      return null;
  }
};
