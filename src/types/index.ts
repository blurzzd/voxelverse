export interface ColorPalette {
  primary: string;
  secondary: string;
  glow: string;
  accentRgb: [number, number, number];
}

export interface MediaSessionInfo {
  id: string;
  displayName: string;
  isPlaying: boolean;
  title: string;
  artist: string;
}

export interface MediaStatePayload {
  hasSession: boolean;
  sourceId: string;
  sourceName: string;
  selectedSourceId: string | null;
  sessions: MediaSessionInfo[];
  title: string;
  artist: string;
  album: string;
  isPlaying: boolean;
  playbackStatus: string;
  playbackRate: number;
  positionMs: number;
  durationMs: number;
  albumArtDataUrl: string | null;
  palette: ColorPalette;
  trackSignature: string;
}

export interface MediaPositionPayload {
  positionMs: number;
  durationMs: number;
  isPlaying: boolean;
  playbackRate: number;
}

export interface LyricFetchResult {
  source: "custom" | "lrclib" | "lrclib-search" | "none" | "demo";
  format: "lrc" | "srt" | "vtt" | "plain";
  syncedLyrics: string | null;
  plainLyrics: string | null;
  instrumental: boolean;
  trackSignature: string;
  fileName?: string | null;
}

export interface LyricWord {
  text: string;
  startMs: number;
  endMs: number;
  estimated: boolean;
}

export interface LyricLine {
  id: string;
  startMs: number;
  endMs: number;
  text: string;
  words: LyricWord[];
  hasNativeWordTiming: boolean;
}

export interface ParsedLyrics {
  lines: LyricLine[];
  isSynced: boolean;
  hasWordLevelTiming: boolean;
  format: "lrc" | "enhanced-lrc" | "srt" | "vtt" | "plain";
}

export type DisplayMode = "overlay" | "pill" | "fullscreen";

export type ClassicAnimationStyle = "karaoke" | "kinetic" | "typewriter" | "highway";

export type AdvancedAnimationStyle =
  // Group 1: Cinematic & Spatial (8)
  | "ship"
  | "mosaic"
  | "warp"
  | "fisheye-visual"
  | "constellation"
  | "torque"
  | "clippings"
  | "storyboard"
  // Group 2: Expressive & Motion (8)
  | "visual"
  | "slant"
  | "recoil"
  | "glide"
  | "echo"
  | "rush"
  | "silver-type"
  | "script"
  // Group 3: Creative & Geometric (8)
  | "scatter"
  | "elastic"
  | "flex"
  | "iris"
  | "prism"
  | "broadside"
  | "highlighter"
  | "cutscene"
  // Group 4: Advanced Presentation (7)
  | "reel"
  | "stomp"
  | "fisheye"
  | "follow-focus"
  | "hinge"
  | "typeset"
  | "portal"
  // Signature Showstopper Effects (5)
  | "hologram"
  | "liquid-chrome"
  | "neon-pulse"
  | "matrix-rain"
  | "aurora-wave"
  // Ultra Showstopper Effects (10)
  | "cyber-glitch"
  | "black-hole"
  | "laser-beam"
  | "fire-ember"
  | "water-ripple"
  | "vinyl-spin"
  | "origami-flip"
  | "pixel-arcade"
  | "kaleidoscope"
  | "spotlight-stage"
  | "hype-cut"
  | "tunnel-echo"
  | "whip-focus"
  | "warp-jade"
  | "ship-violet"
  | "reel-magenta"
  | "fisheye-gold"
  | "rush-cyan"
  | "torque-lime"
  | "flex-blue"
  | "recoil-red"
  | "stomp-orange"
  | "iris-yellow"
  | "clippings-orchid"
  | "typeset-green";

export type AnimationStyle = ClassicAnimationStyle | AdvancedAnimationStyle;

export type EffectCategory = "classic" | "cinematic" | "expressive" | "geometric" | "advanced";

export type EffectDirection = "up" | "down" | "left" | "right";
export type ScriptFontChoice = "Caveat" | "Dancing Script" | "Pacifico";
export type HighlightMarkerStyle = "marker" | "underline" | "pill";

export interface EffectParams {
  speed: number; // 0.4 - 2.0
  intensity: number; // 0 - 100
  blurAmount: number; // 0 - 100
  distortion: number; // 0 - 100
  echoCount: number; // 2 - 6
  angle: number; // -30 - 30 deg
  scatterDistance: number; // 20 - 160 px
  apertureSize: number; // 40 - 130 %
  particleCount: number; // 6 - 28
  direction: EffectDirection;
  scriptFont: ScriptFontChoice;
  highlightStyle: HighlightMarkerStyle;
}

export const DEFAULT_EFFECT_PARAMS: EffectParams = {
  speed: 1.0,
  intensity: 68,
  blurAmount: 55,
  distortion: 62,
  echoCount: 4,
  angle: -14,
  scatterDistance: 78,
  apertureSize: 96,
  particleCount: 16,
  direction: "up",
  scriptFont: "Caveat",
  highlightStyle: "marker",
};

export type BackgroundStyle = "transparent" | "glass" | "dark-pill";
export type WindowLayerMode = "topmost" | "normal" | "desktop";
export type TextAlignment = "left" | "center" | "right";

export interface VisualSettings {
  displayMode: DisplayMode;
  animationStyle: AnimationStyle;
  backgroundStyle: BackgroundStyle;
  windowLayer: WindowLayerMode;
  fontFamily: string;
  fontWeight: number;
  fontSize: number;
  letterSpacing: number;
  textAlign: TextAlignment;
  textColor: string;
  highlightColor: string;
  matchAlbumArtColor: boolean;
  glowIntensity: number; // 0 - 100
  contextLines: number; // 1 - 4 lines above/below
  showAlbumArtInOverlay: boolean;
  showTranslationOrMeta: boolean;
  effectParams: EffectParams;
  favoriteEffects: AnimationStyle[];
}

export const DEFAULT_SETTINGS: VisualSettings = {
  displayMode: "overlay",
  animationStyle: "karaoke",
  backgroundStyle: "transparent",
  windowLayer: "topmost",
  fontFamily: "Plus Jakarta Sans",
  fontWeight: 800,
  fontSize: 38,
  letterSpacing: -0.02,
  textAlign: "center",
  textColor: "#f8fafc",
  highlightColor: "#38bdf8",
  matchAlbumArtColor: true,
  glowIntensity: 68,
  contextLines: 2,
  showAlbumArtInOverlay: true,
  showTranslationOrMeta: true,
  effectParams: DEFAULT_EFFECT_PARAMS,
  favoriteEffects: [],
};

export const FONT_OPTIONS = [
  { label: "Plus Jakarta Sans", value: "Plus Jakarta Sans" },
  { label: "Outfit", value: "Outfit" },
  { label: "Space Grotesk", value: "Space Grotesk" },
  { label: "Syne (Display)", value: "Syne" },
  { label: "Bebas Neue (Poster)", value: "Bebas Neue" },
  { label: "Inter", value: "Inter" },
  { label: "Playfair Display", value: "Playfair Display" },
  { label: "Caveat (Script)", value: "Caveat" },
  { label: "Dancing Script", value: "Dancing Script" },
  { label: "JetBrains Mono", value: "JetBrains Mono" },
];
