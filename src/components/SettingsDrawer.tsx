import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Clock,
  FileUp,
  Layers,
  Lock,
  Palette,
  Radio,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  Wand2,
  X,
} from "lucide-react";
import { detectSubtitleFormat, parseLyricsAuto } from "../lib/lyricParser";
import {
  DEFAULT_EFFECT_PARAMS,
  DEFAULT_SETTINGS,
  FONT_OPTIONS,
  type AnimationStyle,
  type BackgroundStyle,
  type DisplayMode,
  type EffectParams,
  type LyricFetchResult,
  type MediaStatePayload,
  type VisualSettings,
  type WindowLayerMode,
} from "../types";
import { EffectsLibrary } from "./EffectsLibrary";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: VisualSettings;
  onUpdateSettings: (patch: Partial<VisualSettings>) => void;
  onResetSettings: () => void;
  compareStyle: AnimationStyle | null;
  onCompareStyle: (style: AnimationStyle | null) => void;
  media: MediaStatePayload;
  lyricResult: LyricFetchResult | null;
  syncOffsetMs: number;
  onOffsetChange: (offsetMs: number) => void;
  onSelectSource: (sourceId: string | null) => void;
  onRefreshSessions: () => void;
  onImportSubtitle: (content: string, format: "lrc" | "srt" | "vtt" | "plain", fileName: string) => void;
  onClearCustomSubtitle: () => void;
  clickThroughLocked: boolean;
  onToggleLock: () => void;
  demoMode: boolean;
  onToggleDemo: () => void;
}

type StudioTab = "display" | "effects" | "typography" | "sync";

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  compareStyle,
  onCompareStyle,
  media,
  lyricResult,
  syncOffsetMs,
  onOffsetChange,
  onSelectSource,
  onRefreshSessions,
  onImportSubtitle,
  onClearCustomSubtitle,
  clickThroughLocked,
  onToggleLock,
  demoMode,
  onToggleDemo,
}) => {
  const [tab, setTab] = useState<StudioTab>("effects");
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [pendingImport, setPendingImport] = useState<{
    fileName: string;
    content: string;
    format: "lrc" | "srt" | "vtt" | "plain";
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewParsed = useMemo(() => {
    if (!pendingImport) return null;
    return parseLyricsAuto(pendingImport.content, pendingImport.format, media.durationMs);
  }, [pendingImport, media.durationMs]);

  const loadFile = async (file: File) => {
    const content = await file.text();
    const format = detectSubtitleFormat(file.name, content);
    setPendingImport({ fileName: file.name, content, format });
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await loadFile(file);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[4px]"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="w-full max-w-[400px] h-full bg-slate-950/92 border-l border-white/12 text-white flex flex-col shadow-2xl backdrop-blur-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-bold tracking-tight">VoxelVerse Studio</h2>
                  <p className="text-[11px] text-white/50">Kinetic Lyrics & Desktop Engine</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-4 gap-1 p-1.5 mx-4 mt-3 rounded-xl bg-white/5 border border-white/8">
              {[
                { id: "effects" as const, label: "Effects", icon: Wand2 },
                { id: "display" as const, label: "Display", icon: Layers },
                { id: "typography" as const, label: "Type", icon: Type },
                { id: "sync" as const, label: "Sync", icon: Radio },
              ].map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                      active
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-white/65 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {tab === "effects" && (
                <EffectsLibrary
                  activeStyle={settings.animationStyle}
                  compareStyle={compareStyle}
                  favorites={settings.favoriteEffects ?? []}
                  effectParams={settings.effectParams ?? DEFAULT_EFFECT_PARAMS}
                  onSelectStyle={(style) => onUpdateSettings({ animationStyle: style })}
                  onCompareStyle={onCompareStyle}
                  onToggleFavorite={(style) => {
                    const current = settings.favoriteEffects ?? [];
                    const next = current.includes(style)
                      ? current.filter((s) => s !== style)
                      : [...current, style];
                    onUpdateSettings({ favoriteEffects: next });
                  }}
                  onUpdateEffectParams={(patch: Partial<EffectParams>) =>
                    onUpdateSettings({
                      effectParams: {
                        ...(settings.effectParams ?? DEFAULT_EFFECT_PARAMS),
                        ...patch,
                      },
                    })
                  }
                  onResetToDefault={() => {
                    onCompareStyle(null);
                    onUpdateSettings({
                      animationStyle: "karaoke",
                      effectParams: DEFAULT_EFFECT_PARAMS,
                    });
                  }}
                />
              )}

              {tab === "display" && (
                <>
                  {/* Display Modes */}
                  <section className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Display Mode
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "overlay", label: "Overlay", desc: "Transparent" },
                          { id: "pill", label: "Compact Pill", desc: "Minimal bar" },
                          { id: "fullscreen", label: "Full-Screen", desc: "Immersive" },
                        ] as { id: DisplayMode; label: string; desc: string }[]
                      ).map((m) => (
                        <button
                          key={m.id}
                          onClick={() => onUpdateSettings({ displayMode: m.id })}
                          className={`p-2.5 rounded-xl border text-left transition ${
                            settings.displayMode === m.id
                              ? "border-cyan-400 bg-cyan-400/15 text-white"
                              : "border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
                          }`}
                        >
                          <div className="text-xs font-semibold">{m.label}</div>
                          <div className="text-[10px] text-white/50 mt-0.5">{m.desc}</div>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Animation Styles */}
                  <section className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Kinetic Animation Style
                    </label>
                    <div className="space-y-1.5">
                      {(
                        [
                          {
                            id: "karaoke",
                            label: "Word-by-Word Karaoke Fill",
                            desc: "Smooth horizontal gradient sweep & scale pop per word",
                          },
                          {
                            id: "kinetic",
                            label: "Kinetic Line Drift",
                            desc: "Active line sharpens & glows while context lines softly blur",
                          },
                          {
                            id: "typewriter",
                            label: "Typewriter / Fade Reveal",
                            desc: "Staggered upward word reveal with smooth easing",
                          },
                          {
                            id: "highway",
                            label: "3D Highway Depth",
                            desc: "Words rush toward you one-by-one from the horizon in 3D space",
                          },
                        ] as { id: AnimationStyle; label: string; desc: string }[]
                      ).map((a) => (
                        <button
                          key={a.id}
                          onClick={() => onUpdateSettings({ animationStyle: a.id })}
                          className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between ${
                            settings.animationStyle === a.id
                              ? "border-indigo-400 bg-indigo-500/15"
                              : "border-white/10 bg-white/5 hover:bg-white/10"
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold text-white">{a.label}</div>
                            <div className="text-[10px] text-white/55 mt-0.5">{a.desc}</div>
                          </div>
                          {settings.animationStyle === a.id && (
                            <Check className="w-4 h-4 text-indigo-300 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Background Surface */}
                  <section className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Background Surface
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "transparent", label: "Transparent" },
                          { id: "glass", label: "Frosted Glass" },
                          { id: "dark-pill", label: "Dark Pill" },
                        ] as { id: BackgroundStyle; label: string }[]
                      ).map((b) => (
                        <button
                          key={b.id}
                          onClick={() => onUpdateSettings({ backgroundStyle: b.id })}
                          className={`py-2 px-2 rounded-xl border text-xs font-medium transition ${
                            settings.backgroundStyle === b.id
                              ? "border-cyan-400 bg-cyan-400/15 text-white"
                              : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Windows Desktop Layering */}
                  <section className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Windows Desktop Layering (Z-Order)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "topmost", label: "Always on Top" },
                          { id: "normal", label: "Normal" },
                          { id: "desktop", label: "Pin to Desktop" },
                        ] as { id: WindowLayerMode; label: string }[]
                      ).map((l) => (
                        <button
                          key={l.id}
                          onClick={() => onUpdateSettings({ windowLayer: l.id })}
                          className={`py-2 px-2 rounded-xl border text-xs font-medium transition ${
                            settings.windowLayer === l.id
                              ? "border-indigo-400 bg-indigo-500/20 text-white"
                              : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-white/45">
                      “Pin to Desktop” places VoxelVerse directly over your wallpaper behind open apps.
                    </p>
                  </section>

                  {/* Click-through Lock */}
                  <section className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        {clickThroughLocked ? (
                          <Lock className="w-3.5 h-3.5 text-cyan-300" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5 text-white/60" />
                        )}
                        Click-Through Lock
                      </div>
                      <p className="text-[10px] text-white/50 mt-0.5">
                        Toggle anytime globally with <kbd className="px-1 py-0.5 rounded bg-white/10 font-mono">Ctrl+Shift+L</kbd>
                      </p>
                    </div>
                    <button
                      onClick={onToggleLock}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        clickThroughLocked
                          ? "bg-cyan-400 text-slate-950"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {clickThroughLocked ? "Locked" : "Lock"}
                    </button>
                  </section>
                </>
              )}

              {tab === "typography" && (
                <>
                  {/* Font Family */}
                  <section className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Font Family
                    </label>
                    <select
                      value={settings.fontFamily}
                      onChange={(e) => onUpdateSettings({ fontFamily: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white outline-none focus:border-cyan-400"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </section>

                  {/* Size, Weight, Letter Spacing */}
                  <section className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/70">Font Size</span>
                        <span className="font-mono text-white/90">{settings.fontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={68}
                        value={settings.fontSize}
                        onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
                        className="w-full vv-slider"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/70">Font Weight</span>
                        <span className="font-mono text-white/90">{settings.fontWeight}</span>
                      </div>
                      <input
                        type="range"
                        min={400}
                        max={900}
                        step={100}
                        value={settings.fontWeight}
                        onChange={(e) => onUpdateSettings({ fontWeight: Number(e.target.value) })}
                        className="w-full vv-slider"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/70">Letter Spacing</span>
                        <span className="font-mono text-white/90">
                          {settings.letterSpacing.toFixed(2)}em
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-0.05}
                        max={0.14}
                        step={0.01}
                        value={settings.letterSpacing}
                        onChange={(e) => onUpdateSettings({ letterSpacing: Number(e.target.value) })}
                        className="w-full vv-slider"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/70">Glow & Shadow Intensity</span>
                        <span className="font-mono text-white/90">{settings.glowIntensity}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={settings.glowIntensity}
                        onChange={(e) => onUpdateSettings({ glowIntensity: Number(e.target.value) })}
                        className="w-full vv-slider"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/70">Context Lines (Above / Below)</span>
                        <span className="font-mono text-white/90">{settings.contextLines}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={4}
                        step={1}
                        value={settings.contextLines}
                        onChange={(e) => onUpdateSettings({ contextLines: Number(e.target.value) })}
                        className="w-full vv-slider"
                      />
                    </div>
                  </section>

                  {/* Alignment */}
                  <section className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Alignment
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "left", icon: AlignLeft, label: "Left" },
                          { id: "center", icon: AlignCenter, label: "Center" },
                          { id: "right", icon: AlignRight, label: "Right" },
                        ] as const
                      ).map((al) => {
                        const Icon = al.icon;
                        return (
                          <button
                            key={al.id}
                            onClick={() => onUpdateSettings({ textAlign: al.id })}
                            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-medium transition ${
                              settings.textAlign === al.id
                                ? "border-cyan-400 bg-cyan-400/15 text-white"
                                : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {al.label}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Colors & Dynamic Album Art Matching */}
                  <section className="space-y-3 p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Palette className="w-4 h-4 text-cyan-300" />
                        <div>
                          <div className="text-xs font-semibold">Match Album Art Palette</div>
                          <div className="text-[10px] text-white/50">Auto-tint active word & glow</div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          onUpdateSettings({ matchAlbumArtColor: !settings.matchAlbumArtColor })
                        }
                        className={`w-10 h-5 rounded-full transition relative ${
                          settings.matchAlbumArtColor ? "bg-cyan-400" : "bg-white/20"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                            settings.matchAlbumArtColor ? "left-5" : "left-0.5"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <label className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-white/10 text-xs">
                        <span className="text-white/70">Base Text</span>
                        <input
                          type="color"
                          value={settings.textColor}
                          onChange={(e) => onUpdateSettings({ textColor: e.target.value })}
                          className="w-6 h-6 rounded bg-transparent cursor-pointer border-0"
                        />
                      </label>
                      <label className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-white/10 text-xs">
                        <span className="text-white/70">Highlight</span>
                        <input
                          type="color"
                          value={settings.highlightColor}
                          disabled={settings.matchAlbumArtColor}
                          onChange={(e) => onUpdateSettings({ highlightColor: e.target.value })}
                          className="w-6 h-6 rounded bg-transparent cursor-pointer border-0 disabled:opacity-40"
                        />
                      </label>
                    </div>
                  </section>

                  <button
                    onClick={onResetSettings}
                    className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white/70 hover:text-white flex items-center justify-center gap-1.5 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Typography & Visuals
                  </button>
                </>
              )}

              {tab === "sync" && (
                <>
                  {/* Multi-Source Windows Media Selector */}
                  <section className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                        Windows Media Source
                      </label>
                      <button
                        onClick={onRefreshSessions}
                        className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Refresh
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <button
                        onClick={() => onSelectSource(null)}
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between transition ${
                          !demoMode && media.selectedSourceId === null
                            ? "border-cyan-400 bg-cyan-400/15 text-white"
                            : "border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
                        }`}
                      >
                        <div>
                          <div className="font-semibold">Auto-Follow Active Player</div>
                          <div className="text-[10px] text-white/50">
                            Follows whichever app is playing audio
                          </div>
                        </div>
                        {!demoMode && media.selectedSourceId === null && (
                          <Check className="w-4 h-4 text-cyan-300" />
                        )}
                      </button>

                      {media.sessions
                        .filter((s) => s.id !== "voxelverse.demo")
                        .map((session) => {
                          const selected = !demoMode && media.selectedSourceId === session.id;
                          return (
                            <button
                              key={session.id}
                              onClick={() => onSelectSource(session.id)}
                              className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between transition ${
                                selected
                                  ? "border-indigo-400 bg-indigo-500/20 text-white"
                                  : "border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
                              }`}
                            >
                              <div className="min-w-0 pr-2">
                                <div className="font-semibold flex items-center gap-1.5">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      session.isPlaying ? "bg-emerald-400" : "bg-white/30"
                                    }`}
                                  />
                                  {session.displayName}
                                </div>
                                {session.title && (
                                  <div className="text-[10px] text-white/50 truncate">
                                    {session.title} {session.artist ? `— ${session.artist}` : ""}
                                  </div>
                                )}
                              </div>
                              {selected && <Check className="w-4 h-4 text-indigo-300 shrink-0" />}
                            </button>
                          );
                        })}

                      <button
                        onClick={onToggleDemo}
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between transition ${
                          demoMode
                            ? "border-amber-400 bg-amber-500/15 text-amber-100"
                            : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        <div>
                          <div className="font-semibold">Interactive Demo Track</div>
                          <div className="text-[10px] text-white/50">
                            Preview word-by-word Enhanced LRC animations anytime
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/10">
                          {demoMode ? "ON" : "OFF"}
                        </span>
                      </button>
                    </div>
                  </section>

                  {/* Real-Time Sync Calibration */}
                  <section className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5 text-cyan-300" />
                        Sync Offset (Per Track)
                      </div>
                      <span className="font-mono text-xs text-cyan-300 font-semibold">
                        {syncOffsetMs > 0 ? `+${syncOffsetMs}` : syncOffsetMs} ms
                      </span>
                    </div>

                    <input
                      type="range"
                      min={-5000}
                      max={5000}
                      step={50}
                      value={syncOffsetMs}
                      onChange={(e) => onOffsetChange(Number(e.target.value))}
                      className="w-full vv-slider"
                    />

                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => onOffsetChange(syncOffsetMs - 50)}
                        className="flex-1 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-mono"
                      >
                        -50ms
                      </button>
                      <button
                        onClick={() => onOffsetChange(0)}
                        className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px]"
                      >
                        Reset
                      </button>
                      <button
                        onClick={() => onOffsetChange(syncOffsetMs + 50)}
                        className="flex-1 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-mono"
                      >
                        +50ms
                      </button>
                    </div>
                  </section>

                  {/* Custom Subtitle Importer (.lrc / .srt / .vtt) */}
                  <section className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                        Custom Subtitle Import (.lrc / .srt / .vtt)
                      </label>
                      {lyricResult?.source === "custom" && (
                        <button
                          onClick={onClearCustomSubtitle}
                          className="inline-flex items-center gap-1 text-[11px] text-rose-300 hover:text-rose-200"
                        >
                          <Trash2 className="w-3 h-3" />
                          Clear
                        </button>
                      )}
                    </div>

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingFile(true);
                      }}
                      onDragLeave={() => setIsDraggingFile(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`p-4 rounded-xl border border-dashed text-center cursor-pointer transition ${
                        isDraggingFile
                          ? "border-cyan-400 bg-cyan-400/15"
                          : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
                      }`}
                    >
                      <FileUp className="w-5 h-5 mx-auto text-cyan-300 mb-1.5" />
                      <p className="text-xs font-medium text-white/90">
                        Drop .lrc, .srt, or .vtt file here
                      </p>
                      <p className="text-[10px] text-white/50 mt-0.5">
                        or click to browse · cached to current track signature
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".lrc,.srt,.vtt,.txt"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) loadFile(file);
                          e.target.value = "";
                        }}
                      />
                    </div>

                    {pendingImport && previewParsed && (
                      <div className="p-3 rounded-xl bg-slate-900 border border-cyan-400/30 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white truncate">
                            {pendingImport.fileName}
                          </span>
                          <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-cyan-400/20 text-cyan-200 font-mono">
                            {previewParsed.format} · {previewParsed.lines.length} lines
                          </span>
                        </div>
                        <div className="max-h-24 overflow-y-auto space-y-1 text-[11px] text-white/70 font-mono bg-black/30 p-2 rounded-lg">
                          {previewParsed.lines.slice(0, 5).map((l) => (
                            <div key={l.id} className="truncate">
                              [{(l.startMs / 1000).toFixed(2)}s] {l.text}
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              onImportSubtitle(
                                pendingImport.content,
                                pendingImport.format,
                                pendingImport.fileName
                              );
                              setPendingImport(null);
                            }}
                            className="flex-1 py-1.5 rounded-lg bg-cyan-400 text-slate-950 text-xs font-bold hover:bg-cyan-300 transition"
                          >
                            Apply to Current Track
                          </button>
                          <button
                            onClick={() => setPendingImport(null)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white/75 hover:bg-white/20"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export { DEFAULT_SETTINGS };
