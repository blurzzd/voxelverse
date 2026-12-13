import React from "react";
import {
  Disc3,
  GripHorizontal,
  Lock,
  Maximize2,
  Minimize2,
  Music2,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Unlock,
} from "lucide-react";
import { startWindowDrag } from "../lib/tauriBridge";
import type {
  DisplayMode,
  LyricFetchResult,
  MediaStatePayload,
  ParsedLyrics,
  VisualSettings,
} from "../types";
import { LyricRenderer } from "./LyricRenderer";

interface OverlayModeProps {
  media: MediaStatePayload;
  parsedLyrics: ParsedLyrics | null;
  lyricResult: LyricFetchResult | null;
  isLoadingLyrics: boolean;
  activeLineIndex: number;
  effectiveTimeMs: number;
  settings: VisualSettings;
  clickThroughLocked: boolean;
  demoMode: boolean;
  onToggleDemo: () => void;
  onSwitchMode: (mode: DisplayMode) => void;
  onToggleLock: () => void;
  onOpenSettings: () => void;
  onMinimizeToTray: () => void;
  onMediaAction: (action: "play_pause" | "next" | "previous" | "refresh") => void;
}

export const OverlayMode: React.FC<OverlayModeProps> = ({
  media,
  parsedLyrics,
  lyricResult,
  isLoadingLyrics,
  activeLineIndex,
  effectiveTimeMs,
  settings,
  clickThroughLocked,
  demoMode,
  onToggleDemo,
  onSwitchMode,
  onToggleLock,
  onOpenSettings,
  onMinimizeToTray,
  onMediaAction,
}) => {
  const bgStyle: React.CSSProperties =
    settings.backgroundStyle === "glass"
      ? {
          background: `linear-gradient(135deg, rgba(15, 23, 42, 0.56), rgba(${media.palette.accentRgb.join(",")}, 0.22))`,
          backdropFilter: "blur(22px) saturate(160%)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.45)",
        }
      : settings.backgroundStyle === "dark-pill"
        ? {
            background: "rgba(9, 11, 18, 0.82)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 18px 48px rgba(0, 0, 0, 0.55)",
          }
        : {
            background: "transparent",
          };

  return (
    <div
      className="group relative w-full h-full flex flex-col justify-between rounded-3xl transition-all duration-300 overflow-hidden"
      style={bgStyle}
    >
      {/* Hover-only interactive top chrome — completely hidden when click-through locked */}
      {!clickThroughLocked && (
        <div
          className="z-20 flex items-center justify-between px-4 pt-3 pb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            startWindowDrag();
          }}
        >
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-950/70 border border-white/10 backdrop-blur-md cursor-grab active:cursor-grabbing">
            <GripHorizontal className="w-3.5 h-3.5 text-white/60" />
            <span className="text-[11px] font-semibold tracking-wide text-white/85">
              {media.hasSession ? media.sourceName : "VoxelVerse"}
            </span>
            {lyricResult?.source === "custom" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-medium">
                Custom
              </span>
            )}
            {parsedLyrics?.hasWordLevelTiming && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 font-medium">
                Word-Sync
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-slate-950/70 border border-white/10 backdrop-blur-md">
            <button
              onClick={() => onMediaAction("play_pause")}
              title={media.isPlaying ? "Pause" : "Play"}
              className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
            >
              {media.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => onSwitchMode("pill")}
              title="Compact Pill Mode"
              className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
            >
              <Disc3 className="w-3.5 h-3.5" />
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
              title="Customization Studio"
              className="p-1.5 rounded-full text-white/80 hover:text-indigo-300 hover:bg-white/10 transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onMinimizeToTray}
              title="Minimize to System Tray"
              className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main kinetic lyrics stage */}
      <div
        className="flex-1 flex flex-col items-center justify-center px-5 py-2 overflow-hidden"
        onMouseDown={(e) => {
          if (clickThroughLocked || (e.target as HTMLElement).closest("button")) return;
          startWindowDrag();
        }}
      >
        {!media.hasSession ? (
          <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl bg-slate-950/65 border border-white/10 backdrop-blur-xl text-center">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Music2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Waiting for Windows Media Playback</p>
              <p className="text-xs text-white/60 mt-0.5">
                Play a track in Spotify, Apple Music, Chrome, or Edge — VoxelVerse locks on automatically.
              </p>
            </div>
            {!clickThroughLocked && (
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={onToggleDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-950 hover:bg-cyan-100 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Launch Live Demo
                </button>
                <button
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/10 text-white hover:bg-white/20 transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Studio
                </button>
              </div>
            )}
          </div>
        ) : isLoadingLyrics ? (
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-950/55 border border-white/10 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-sm font-medium text-white/85">
              Syncing lyrics for {media.title}…
            </span>
          </div>
        ) : lyricResult?.instrumental ? (
          <div className="text-center">
            <p
              className="text-2xl font-bold text-white/90"
              style={{ textShadow: `0 0 18px ${media.palette.glow}, 0 2px 10px rgba(0,0,0,0.7)` }}
            >
              ♪ Instrumental ♪
            </p>
            <p className="text-xs text-white/60 mt-1">
              {media.title} — {media.artist}
            </p>
          </div>
        ) : parsedLyrics && parsedLyrics.lines.length > 0 ? (
          <LyricRenderer
            lines={parsedLyrics.lines}
            activeIndex={activeLineIndex}
            effectiveTimeMs={effectiveTimeMs}
            settings={settings}
            palette={media.palette}
          />
        ) : (
          <div className="text-center px-5 py-3 rounded-2xl bg-slate-950/55 border border-white/10 backdrop-blur-md">
            <p className="text-base font-semibold text-white">
              {media.title}
            </p>
            <p className="text-xs text-white/65 mt-0.5">
              {media.artist || media.sourceName} · No synced lyrics found on LRCLIB
            </p>
            {!clickThroughLocked && (
              <button
                onClick={onOpenSettings}
                className="mt-2.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
              >
                Import .lrc / .srt / .vtt subtitle file
              </button>
            )}
          </div>
        )}
      </div>

      {/* Subtle footer metadata strip */}
      {media.hasSession && settings.showTranslationOrMeta && (
        <div
          className={`flex items-center justify-center gap-2.5 pb-2.5 px-4 transition-opacity duration-300 ${
            clickThroughLocked ? "opacity-55" : "opacity-75 group-hover:opacity-100"
          }`}
        >
          {settings.showAlbumArtInOverlay && media.albumArtDataUrl && (
            <img
              src={media.albumArtDataUrl}
              alt={media.album || media.title}
              className="w-5 h-5 rounded-md object-cover shadow-md border border-white/15"
            />
          )}
          <span
            className="text-[11px] font-medium tracking-wide text-white/85 truncate max-w-[72%]"
            style={{ textShadow: "0 1px 6px rgba(0,0,0,0.85)" }}
          >
            {media.title}
            {media.artist ? ` · ${media.artist}` : ""}
          </span>
          {demoMode && !clickThroughLocked && (
            <button
              onClick={onToggleDemo}
              className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/30 hover:bg-amber-500/30 transition"
            >
              Demo Active · Exit
            </button>
          )}
        </div>
      )}
    </div>
  );
};
