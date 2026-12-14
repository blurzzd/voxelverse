import React from "react";
import { AdvancedEffects } from "./AdvancedEffects";
import { CinematicEffects } from "./CinematicEffects";
import { ExpressiveEffects } from "./ExpressiveEffects";
import { GeometricEffects } from "./GeometricEffects";
import { HypeCutEffect } from "./HypeCutEffect";
import { SignatureEffects } from "./SignatureEffects";
import { StudioPackA } from "./StudioPackA";
import { StudioPackB } from "./StudioPackB";
import { TunnelEchoEffect } from "./TunnelEchoEffect";
import { UltraEffects } from "./UltraEffects";
import { WarpJadeEffect } from "./WarpJadeEffect";
import { WhipFocusEffect } from "./WhipFocusEffect";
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

const STUDIO_PACK_A_IDS = new Set([
  "ship-violet",
  "reel-magenta",
  "fisheye-gold",
  "rush-cyan",
  "torque-lime",
  "flex-blue",
]);

const STUDIO_PACK_B_IDS = new Set([
  "recoil-red",
  "stomp-orange",
  "iris-yellow",
  "clippings-orchid",
  "typeset-green",
]);

export const EffectDispatcher: React.FC<EffectRenderProps> = (props) => {
  if (props.style === "hype-cut") {
    return <HypeCutEffect {...props} />;
  }
  if (props.style === "tunnel-echo") {
    return <TunnelEchoEffect {...props} />;
  }
  if (props.style === "whip-focus") {
    return <WhipFocusEffect {...props} />;
  }
  if (props.style === "warp-jade") {
    return <WarpJadeEffect {...props} />;
  }
  if (STUDIO_PACK_A_IDS.has(props.style)) {
    return <StudioPackA {...props} />;
  }
  if (STUDIO_PACK_B_IDS.has(props.style)) {
    return <StudioPackB {...props} />;
  }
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
