import React from "react";
import {
  Disc3,
  LayoutTemplate,
  Minimize2,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from "lucide-react";
import type {
  DisplayMode,
  MediaStatePayload,
  ParsedLyrics,
  VisualSettings,
} from "../types";
import { LyricRenderer } from "./LyricRenderer";

interface FullscreenModeProps {
  media: MediaStatePayload;
  parsedLyrics: ParsedLyrics | null;
  activeLineIndex: number;
  effectiveTimeMs: number;
  smoothPositionMs: number;
  settings: VisualSettings;
  onSwitchMode: (mode: DisplayMode) => void;
  onOpenSettings: () => void;
  onMediaAction: (action: "play_pause" | "next" | "previous" | "refresh") => void;
}

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export const FullscreenMode: React.FC<FullscreenModeProps> = ({
  media,
  parsedLyrics,
  activeLineIndex,
  effectiveTimeMs,
  smoothPositionMs,
  settings,
  onSwitchMode,
  onOpenSettings,
  onMediaAction,
}) => {
  const progressPct =
    media.durationMs > 0 ? Math.min(100, (smoothPositionMs / media.durationMs) * 100) : 0;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 text-white flex flex-col">
      {/* Blurred dynamic album art background */}
      {media.albumArtDataUrl && (
        <img
          src={media.albumArtDataUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover scale-125 blur-[90px] opacity-40 pointer-events-none transition-all duration-1000"
        />
      )}

      {/* Ambient animated color orbs driven by extracted album art palette */}
      <div
        className="vv-orb-a absolute -top-24 -left-24 w-[48vw] h-[48vw] rounded-full blur-[120px] opacity-45 pointer-events-none transition-colors duration-1000"
        style={{ background: media.palette.primary }}
      />
      <div
        className="vv-orb-b absolute -bottom-24 -right-24 w-[45vw] h-[45vw] rounded-full blur-[120px] opacity-40 pointer-events-none transition-colors duration-1000"
        style={{ background: media.palette.secondary }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/35 to-slate-950/80 pointer-events-none" />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-8 pt-6">
        <div className="flex items-center gap-2.5">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: media.palette.primary,
              boxShadow: `0 0 12px ${media.palette.primary}`,
            }}
          />
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
            VoxelVerse Visualizer
          </span>
          {media.sourceName && (
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-white/75">
              {media.sourceName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSwitchMode("overlay")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md transition"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            Overlay
          </button>
          <button
            onClick={() => onSwitchMode("pill")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md transition"
          >
            <Disc3 className="w-3.5 h-3.5" />
            Pill
          </button>
          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Studio
          </button>
          <button
            onClick={() => onSwitchMode("overlay")}
            title="Exit Full-Screen"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main split aesthetic layout */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 px-10 pb-10 pt-6 items-center overflow-hidden">
        {/* Left: Album art & playback controls */}
        <div className="lg:col-span-4 flex flex-col items-center lg:items-start justify-center gap-6">
          <div
            className="relative w-56 h-56 lg:w-72 lg:h-72 rounded-3xl overflow-hidden border border-white/15 shadow-2xl transition-transform duration-700"
            style={{
              boxShadow: `0 28px 80px rgba(0,0,0,0.6), 0 0 60px ${media.palette.glow}55`,
              transform: media.isPlaying ? "scale(1)" : "scale(0.95)",
            }}
          >
            {media.albumArtDataUrl ? (
              <img
                src={media.albumArtDataUrl}
                alt={media.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${media.palette.primary}, ${media.palette.secondary})`,
                }}
              >
                <Music2 className="w-16 h-16 text-white/80" />
              </div>
            )}
          </div>

          <div className="w-full max-w-[300px] text-center lg:text-left">
            <h1 className="text-2xl font-bold tracking-tight text-white truncate">
              {media.title || "No Active Track"}
            </h1>
            <p className="text-sm text-white/65 truncate mt-1">
              {media.artist || "Play music on Windows to begin"}
            </p>
            {media.album && (
              <p className="text-xs text-white/45 truncate mt-0.5">{media.album}</p>
            )}

            {/* Progress bar */}
            <div className="mt-5">
              <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${progressPct}%`,
                    background: `linear-gradient(90deg, ${media.palette.primary}, ${media.palette.secondary})`,
                  }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-white/50 mt-1.5">
                <span>{formatTime(smoothPositionMs)}</span>
                <span>{formatTime(media.durationMs)}</span>
              </div>
            </div>

            {/* Transport controls */}
            <div className="mt-4 flex items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => onMediaAction("previous")}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                onClick={() => onMediaAction("play_pause")}
                className="p-3.5 rounded-full bg-white text-slate-950 hover:scale-105 transition shadow-lg"
              >
                {media.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>
              <button
                onClick={() => onMediaAction("next")}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Large centered kinetic scrolling lyrics */}
        <div className="lg:col-span-8 h-full flex items-center justify-center overflow-hidden">
          {parsedLyrics && parsedLyrics.lines.length > 0 ? (
            <LyricRenderer
              lines={parsedLyrics.lines}
              activeIndex={activeLineIndex}
              effectiveTimeMs={effectiveTimeMs}
              settings={settings}
              palette={media.palette}
              maxContextLines={Math.max(3, settings.contextLines)}
              fontSizeScale={1.25}
            />
          ) : (
            <div className="text-center text-white/50">
              <p className="text-xl font-semibold text-white/75">Listening for synced lyrics…</p>
              <p className="text-sm mt-1">
                Open Customization Studio to import a local .lrc, .srt, or .vtt file.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
