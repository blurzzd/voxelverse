import React, { useMemo, useState } from "react";
import { Check, Eye, EyeOff, RotateCcw, Search, Sliders, Star } from "lucide-react";
import { EFFECT_REGISTRY, getEffectMeta, type EffectControlKey } from "../effects/registry";
import {
  DEFAULT_EFFECT_PARAMS,
  type AnimationStyle,
  type EffectCategory,
  type EffectDirection,
  type EffectParams,
  type HighlightMarkerStyle,
  type ScriptFontChoice,
} from "../types";
import { EffectMiniPreview } from "./EffectMiniPreview";

interface EffectsLibraryProps {
  activeStyle: AnimationStyle;
  compareStyle: AnimationStyle | null;
  favorites: AnimationStyle[];
  effectParams: EffectParams;
  onSelectStyle: (style: AnimationStyle) => void;
  onCompareStyle: (style: AnimationStyle | null) => void;
  onToggleFavorite: (style: AnimationStyle) => void;
  onUpdateEffectParams: (patch: Partial<EffectParams>) => void;
  onResetToDefault: () => void;
}

type FilterTab = "all" | "favorites" | EffectCategory;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: `All (${EFFECT_REGISTRY.length})` },
  { id: "favorites", label: "★ Favs" },
  { id: "classic", label: "Classic" },
  { id: "cinematic", label: "Cinematic" },
  { id: "expressive", label: "Expressive" },
  { id: "geometric", label: "Geometric" },
  { id: "advanced", label: "Advanced" },
];

export const EffectsLibrary: React.FC<EffectsLibraryProps> = ({
  activeStyle,
  compareStyle,
  favorites,
  effectParams,
  onSelectStyle,
  onCompareStyle,
  onToggleFavorite,
  onUpdateEffectParams,
  onResetToDefault,
}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FilterTab>("all");

  const inspectedStyle = compareStyle ?? activeStyle;
  const inspectedMeta = getEffectMeta(inspectedStyle);
  const favSet = useMemo(() => new Set(favorites), [favorites]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EFFECT_REGISTRY.filter((e) => {
      if (category === "favorites" && !favSet.has(e.id)) return false;
      if (category !== "all" && category !== "favorites" && e.category !== category) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.shortDesc.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    });
  }, [query, category, favSet]);

  const renderControl = (ctrl: EffectControlKey) => {
    switch (ctrl) {
      case "speed":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Animation Speed</span>
              <span className="font-mono text-white/90">{effectParams.speed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.0}
              step={0.1}
              value={effectParams.speed}
              onChange={(e) => onUpdateEffectParams({ speed: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "intensity":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Effect Intensity</span>
              <span className="font-mono text-white/90">{effectParams.intensity}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={effectParams.intensity}
              onChange={(e) => onUpdateEffectParams({ intensity: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "blurAmount":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Blur / Depth of Field</span>
              <span className="font-mono text-white/90">{effectParams.blurAmount}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={effectParams.blurAmount}
              onChange={(e) => onUpdateEffectParams({ blurAmount: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "distortion":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Distortion Strength</span>
              <span className="font-mono text-white/90">{effectParams.distortion}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={effectParams.distortion}
              onChange={(e) => onUpdateEffectParams({ distortion: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "echoCount":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Echo Layers</span>
              <span className="font-mono text-white/90">{effectParams.echoCount}</span>
            </div>
            <input
              type="range"
              min={2}
              max={6}
              step={1}
              value={effectParams.echoCount}
              onChange={(e) => onUpdateEffectParams({ echoCount: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "angle":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Angle / Tilt</span>
              <span className="font-mono text-white/90">{effectParams.angle}°</span>
            </div>
            <input
              type="range"
              min={-28}
              max={28}
              step={1}
              value={effectParams.angle}
              onChange={(e) => onUpdateEffectParams({ angle: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "scatterDistance":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Scatter Distance</span>
              <span className="font-mono text-white/90">{effectParams.scatterDistance}px</span>
            </div>
            <input
              type="range"
              min={20}
              max={160}
              step={4}
              value={effectParams.scatterDistance}
              onChange={(e) => onUpdateEffectParams({ scatterDistance: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "apertureSize":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Aperture / Radius</span>
              <span className="font-mono text-white/90">{effectParams.apertureSize}%</span>
            </div>
            <input
              type="range"
              min={45}
              max={130}
              step={5}
              value={effectParams.apertureSize}
              onChange={(e) => onUpdateEffectParams({ apertureSize: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "particleCount":
        return (
          <div key={ctrl}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-white/70">Star / Particle Count</span>
              <span className="font-mono text-white/90">{effectParams.particleCount}</span>
            </div>
            <input
              type="range"
              min={6}
              max={28}
              step={2}
              value={effectParams.particleCount}
              onChange={(e) => onUpdateEffectParams({ particleCount: Number(e.target.value) })}
              className="w-full vv-slider"
            />
          </div>
        );
      case "direction":
        return (
          <div key={ctrl}>
            <div className="text-[11px] text-white/70 mb-1">Motion Direction</div>
            <div className="grid grid-cols-4 gap-1">
              {(["up", "down", "left", "right"] as EffectDirection[]).map((dir) => (
                <button
                  key={dir}
                  onClick={() => onUpdateEffectParams({ direction: dir })}
                  className={`py-1 rounded-lg text-[10px] font-semibold uppercase border transition ${
                    effectParams.direction === dir
                      ? "border-cyan-400 bg-cyan-400/20 text-white"
                      : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>
          </div>
        );
      case "scriptFont":
        return (
          <div key={ctrl}>
            <div className="text-[11px] text-white/70 mb-1">Script Font</div>
            <div className="grid grid-cols-3 gap-1">
              {(["Caveat", "Dancing Script", "Pacifico"] as ScriptFontChoice[]).map((sf) => (
                <button
                  key={sf}
                  onClick={() => onUpdateEffectParams({ scriptFont: sf })}
                  className={`py-1 px-1.5 rounded-lg text-[10px] font-medium border truncate transition ${
                    effectParams.scriptFont === sf
                      ? "border-cyan-400 bg-cyan-400/20 text-white"
                      : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  {sf}
                </button>
              ))}
            </div>
          </div>
        );
      case "highlightStyle":
        return (
          <div key={ctrl}>
            <div className="text-[11px] text-white/70 mb-1">Highlighter Style</div>
            <div className="grid grid-cols-3 gap-1">
              {(["marker", "pill", "underline"] as HighlightMarkerStyle[]).map((hs) => (
                <button
                  key={hs}
                  onClick={() => onUpdateEffectParams({ highlightStyle: hs })}
                  className={`py-1 rounded-lg text-[10px] font-semibold capitalize border transition ${
                    effectParams.highlightStyle === hs
                      ? "border-cyan-400 bg-cyan-400/20 text-white"
                      : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  {hs}
                </button>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Compare Mode Banner */}
      {compareStyle && (
        <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-200 truncate">
              Comparing: {getEffectMeta(compareStyle).name}
            </div>
            <div className="text-[10px] text-amber-100/70 truncate">
              Saved active: {getEffectMeta(activeStyle).name}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => {
                onSelectStyle(compareStyle);
                onCompareStyle(null);
              }}
              className="px-2 py-1 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-bold hover:bg-amber-300"
            >
              Apply
            </button>
            <button
              onClick={() => onCompareStyle(null)}
              className="px-2 py-1 rounded-lg bg-white/10 text-white text-[10px] hover:bg-white/20"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Search & Return to Default */}
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${EFFECT_REGISTRY.length} lyric effects…`}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/12 text-xs text-white placeholder:text-white/40 outline-none focus:border-cyan-400"
          />
        </div>
        <button
          onClick={onResetToDefault}
          title="Return to default Karaoke Fill"
          className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/12 border border-white/12 text-[11px] text-white/75 hover:text-white flex items-center gap-1 shrink-0 transition"
        >
          <RotateCcw className="w-3 h-3" />
          Default
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1">
        {FILTER_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setCategory(t.id)}
            className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition ${
              category === t.id
                ? "bg-white text-slate-950"
                : "bg-white/5 text-white/65 hover:text-white hover:bg-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Contextual Effect-Specific Controls (only shown when applicable to selected effect) */}
      {inspectedMeta.controls.length > 0 && (
        <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300">
              <Sliders className="w-3 h-3" />
              {inspectedMeta.name} Controls
            </div>
            <button
              onClick={() => onUpdateEffectParams(DEFAULT_EFFECT_PARAMS)}
              className="text-[10px] text-white/45 hover:text-white/80"
            >
              Reset params
            </button>
          </div>
          {inspectedMeta.controls.map(renderControl)}
        </div>
      )}

      {/* Effects Grid with Live Animated Previews */}
      {filtered.length === 0 ? (
        <div className="py-8 text-center text-xs text-white/50">
          {category === "favorites"
            ? "No favorite effects yet. Click the ★ icon on any effect to bookmark it."
            : "No effects match your search."}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {filtered.map((effect) => {
            const isActive = activeStyle === effect.id;
            const isComparing = compareStyle === effect.id;
            const isFav = favSet.has(effect.id);

            return (
              <div
                key={effect.id}
                className={`group rounded-xl border p-2 flex flex-col gap-1.5 transition ${
                  isActive
                    ? "border-cyan-400 bg-cyan-400/12"
                    : isComparing
                      ? "border-amber-400 bg-amber-400/12"
                      : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07]"
                }`}
              >
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    onSelectStyle(effect.id);
                    onCompareStyle(null);
                  }}
                >
                  <EffectMiniPreview styleId={effect.id} accent={effect.accent} />
                </div>

                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-white truncate flex items-center gap-1">
                      {effect.name}
                    </div>
                    <div className="text-[9.5px] text-white/50 line-clamp-2 leading-tight mt-0.5">
                      {effect.shortDesc}
                    </div>
                  </div>
                  <button
                    onClick={() => onToggleFavorite(effect.id)}
                    title={isFav ? "Remove from Favorites" : "Mark Favorite"}
                    className={`p-1 rounded-md transition shrink-0 ${
                      isFav ? "text-amber-400" : "text-white/35 hover:text-white/80"
                    }`}
                  >
                    <Star className={`w-3 h-3 ${isFav ? "fill-amber-400" : ""}`} />
                  </button>
                </div>

                <div className="flex items-center gap-1 mt-auto pt-0.5">
                  <button
                    onClick={() => {
                      onSelectStyle(effect.id);
                      onCompareStyle(null);
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 transition ${
                      isActive
                        ? "bg-cyan-400 text-slate-950"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Check className="w-3 h-3" /> Active
                      </>
                    ) : (
                      "Activate"
                    )}
                  </button>
                  <button
                    onClick={() => onCompareStyle(isComparing ? null : effect.id)}
                    title={isComparing ? "Stop Comparing" : "Live Compare without replacing active effect"}
                    className={`p-1.5 rounded-lg border transition ${
                      isComparing
                        ? "border-amber-400 bg-amber-400/20 text-amber-200"
                        : "border-white/10 bg-white/5 text-white/60 hover:text-white hover:bg-white/15"
                    }`}
                  >
                    {isComparing ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
