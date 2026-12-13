import React from "react";
import {
  LayoutTemplate,
  Lock,
  Maximize2,
  Music2,
  Pause,
  Play,
  SlidersHorizontal,
  Unlock,
} from "lucide-react";
import { startWindowDrag } from "../lib/tauriBridge";
import type {
  DisplayMode,
  MediaStatePayload,
  ParsedLyrics,
  VisualSettings,
} from "../types";
import { LyricRenderer } from "./LyricRenderer";

interface PillModeProps {
  media: MediaStatePayload;
  parsedLyrics: ParsedLyrics | null;
  activeLineIndex: number;
  effectiveTimeMs: number;
  settings: VisualSettings;
  clickThroughLocked: boolean;
  onSwitchMode: (mode: DisplayMode) => void;
  onToggleLock: () => void;
  onOpenSettings: () => void;
  onMediaAction: (action: "play_pause" | "next" | "previous" | "refresh") => void;
}

export const PillMode: React.FC<PillModeProps> = ({
  media,
  parsedLyrics,
  activeLineIndex,
  effectiveTimeMs,
  settings,
  clickThroughLocked,
  onSwitchMode,
  onToggleLock,
  onOpenSettings,
  onMediaAction,
}) => {
  const accent = settings.matchAlbumArtColor ? media.palette.primary : settings.highlightColor;

  return (
    <div className="w-full h-full flex items-center justify-center p-2">
      <div
        className="group relative w-full h-full max-h-[78px] flex items-center gap-3.5 px-3.5 rounded-full transition-all duration-300 overflow-hidden"
        style={{
          background:
            settings.backgroundStyle === "transparent"
              ? "rgba(10, 12, 20, 0.55)"
              : settings.backgroundStyle === "glass"
                ? `linear-gradient(120deg, rgba(15, 23, 42, 0.72), rgba(${media.palette.accentRgb.join(",")}, 0.28))`
                : "rgba(8, 10, 16, 0.88)",
          backdropFilter: "blur(24px) saturate(165%)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          boxShadow: `0 12px 38px rgba(0, 0, 0, 0.52), 0 0 24px ${media.palette.glow}33`,
        }}
        onMouseDown={(e) => {
          if (clickThroughLocked || (e.target as HTMLElement).closest("button")) return;
          startWindowDrag();
        }}
      >
        {/* Mini spinning album art */}
        <div className="relative shrink-0 w-12 h-12 rounded-full overflow-hidden border border-white/20 shadow-lg">
          {media.albumArtDataUrl ? (
            <img
              src={media.albumArtDataUrl}
              alt={media.title}
              className={`w-full h-full object-cover vv-spin-vinyl ${media.isPlaying ? "" : "vv-spin-paused"}`}
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${media.palette.primary}, ${media.palette.secondary})`,
              }}
            >
              <Music2 className="w-5 h-5 text-white" />
            </div>
          )}
          <div className="absolute inset-0 m-auto w-3 h-3 rounded-full bg-slate-950/90 border border-white/25" />
        </div>

        {/* Animated single-line lyric */}
        <div className="flex-1 min-w-0 overflow-hidden">
          {parsedLyrics && parsedLyrics.lines.length > 0 ? (
            <LyricRenderer
              lines={parsedLyrics.lines}
              activeIndex={activeLineIndex}
              effectiveTimeMs={effectiveTimeMs}
              settings={{ ...settings, textAlign: "left" }}
              palette={media.palette}
              singleLine
              fontSizeScale={0.56}
            />
          ) : (
            <div className="px-2 truncate">
              <p className="text-sm font-semibold text-white truncate">
                {media.hasSession ? media.title : "VoxelVerse Pill"}
              </p>
              <p className="text-[11px] text-white/60 truncate">
                {media.hasSession ? media.artist || media.sourceName : "Waiting for playback…"}
              </p>
            </div>
          )}
        </div>

        {/* Equalizer pulse dot / hover actions */}
        {!clickThroughLocked ? (
          <div className="shrink-0 flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onMediaAction("play_pause")}
              title={media.isPlaying ? "Pause" : "Play"}
              className="p-1.5 rounded-full text-white/85 hover:text-white hover:bg-white/10 transition"
            >
              {media.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => onSwitchMode("overlay")}
              title="Floating Overlay Mode"
              className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onSwitchMode("fullscreen")}
              title="Full-Screen Visualizer"
              className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onToggleLock}
              title="Click-Through Lock (Ctrl+Shift+L)"
              className="p-1.5 rounded-full text-white/80 hover:text-cyan-300 hover:bg-white/10 transition"
            >
              {clickThroughLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onOpenSettings}
              title="Studio Settings"
              className="p-1.5 rounded-full text-white/80 hover:text-indigo-300 hover:bg-white/10 transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div
            className="shrink-0 w-2.5 h-2.5 rounded-full mr-2 animate-pulse"
            style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
          />
        )}
      </div>
    </div>
  );
};
