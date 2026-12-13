import React, { useCallback, useEffect, useState } from "react";
import { FullscreenMode } from "./components/FullscreenMode";
import { OverlayMode } from "./components/OverlayMode";
import { PillMode } from "./components/PillMode";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { useMediaEngine } from "./hooks/useMediaEngine";
import {
  applyWindowForDisplayMode,
  loadSettings,
  minimizeToTray,
  persistSettings,
  setClickThrough,
  setWindowLayer,
} from "./lib/tauriBridge";
import {
  DEFAULT_EFFECT_PARAMS,
  DEFAULT_SETTINGS,
  type AnimationStyle,
  type DisplayMode,
  type VisualSettings,
  type WindowLayerMode,
} from "./types";

export const App: React.FC = () => {
  const [settings, setSettings] = useState<VisualSettings>(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [compareStyle, setCompareStyle] = useState<AnimationStyle | null>(null);

  const updateSettings = useCallback((patch: Partial<VisualSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      persistSettings(next);
      return next;
    });
  }, []);

  const handleSwitchMode = useCallback(
    (mode: DisplayMode) => {
      updateSettings({ displayMode: mode });
      applyWindowForDisplayMode(mode);
    },
    [updateSettings]
  );

  const handleTrayLayerMode = useCallback(
    (layer: WindowLayerMode) => {
      updateSettings({ windowLayer: layer });
    },
    [updateSettings]
  );

  const handleTrayOpenSettings = useCallback(() => {
    setDrawerOpen(true);
  }, []);

  const engine = useMediaEngine({
    onTrayDisplayMode: handleSwitchMode,
    onTrayLayerMode: handleTrayLayerMode,
    onTrayOpenSettings: handleTrayOpenSettings,
  });

  // Load persisted visual settings on mount (preserving all existing user settings)
  useEffect(() => {
    loadSettings().then((saved) => {
      if (saved) {
        const merged: VisualSettings = {
          ...DEFAULT_SETTINGS,
          ...saved,
          effectParams: {
            ...DEFAULT_EFFECT_PARAMS,
            ...(saved.effectParams ?? {}),
          },
          favoriteEffects: saved.favoriteEffects ?? [],
        };
        setSettings(merged);
        setWindowLayer(merged.windowLayer);
      }
      setSettingsLoaded(true);
    });
  }, []);

  // Sync window z-order whenever windowLayer changes
  useEffect(() => {
    if (!settingsLoaded) return;
    setWindowLayer(settings.windowLayer);
  }, [settings.windowLayer, settingsLoaded]);

  // Sync window geometry whenever displayMode changes from Settings Drawer
  const prevModeRef = React.useRef<DisplayMode>(settings.displayMode);
  useEffect(() => {
    if (!settingsLoaded) return;
    if (prevModeRef.current !== settings.displayMode) {
      prevModeRef.current = settings.displayMode;
      applyWindowForDisplayMode(settings.displayMode);
    }
  }, [settings.displayMode, settingsLoaded]);

  const handleToggleLock = useCallback(async () => {
    const next = !engine.clickThroughLocked;
    if (next) setDrawerOpen(false);
    await setClickThrough(next);
    engine.setClickThroughLocked(next);
  }, [engine]);

  // Keyboard shortcuts when window is focused (Esc closes drawer / exits fullscreen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (drawerOpen) {
          setDrawerOpen(false);
        } else if (settings.displayMode === "fullscreen") {
          handleSwitchMode("overlay");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, settings.displayMode, handleSwitchMode]);

  // When comparing an effect in Effects Library, preview it live without overwriting saved settings
  const renderedSettings: VisualSettings = compareStyle
    ? { ...settings, animationStyle: compareStyle }
    : settings;

  return (
    <div className="relative w-full h-full bg-transparent overflow-hidden">
      {settings.displayMode === "overlay" && (
        <OverlayMode
          media={engine.media}
          parsedLyrics={engine.parsedLyrics}
          lyricResult={engine.lyricResult}
          isLoadingLyrics={engine.isLoadingLyrics}
          activeLineIndex={engine.activeLineIndex}
          effectiveTimeMs={engine.effectiveTimeMs}
          settings={renderedSettings}
          clickThroughLocked={engine.clickThroughLocked}
          demoMode={engine.demoMode}
          onToggleDemo={() => engine.setDemoMode((d) => !d)}
          onSwitchMode={handleSwitchMode}
          onToggleLock={handleToggleLock}
          onOpenSettings={() => setDrawerOpen(true)}
          onMinimizeToTray={minimizeToTray}
          onMediaAction={engine.handleMediaAction}
        />
      )}

      {settings.displayMode === "pill" && (
        <PillMode
          media={engine.media}
          parsedLyrics={engine.parsedLyrics}
          activeLineIndex={engine.activeLineIndex}
          effectiveTimeMs={engine.effectiveTimeMs}
          settings={renderedSettings}
          clickThroughLocked={engine.clickThroughLocked}
          onSwitchMode={handleSwitchMode}
          onToggleLock={handleToggleLock}
          onOpenSettings={() => setDrawerOpen(true)}
          onMediaAction={engine.handleMediaAction}
        />
      )}

      {settings.displayMode === "fullscreen" && (
        <FullscreenMode
          media={engine.media}
          parsedLyrics={engine.parsedLyrics}
          activeLineIndex={engine.activeLineIndex}
          effectiveTimeMs={engine.effectiveTimeMs}
          smoothPositionMs={engine.smoothPositionMs}
          settings={renderedSettings}
          onSwitchMode={handleSwitchMode}
          onOpenSettings={() => setDrawerOpen(true)}
          onMediaAction={engine.handleMediaAction}
        />
      )}

      <SettingsDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setCompareStyle(null);
        }}
        settings={settings}
        onUpdateSettings={updateSettings}
        onResetSettings={() => {
          setCompareStyle(null);
          setSettings(DEFAULT_SETTINGS);
          persistSettings(DEFAULT_SETTINGS);
        }}
        compareStyle={compareStyle}
        onCompareStyle={setCompareStyle}
        media={engine.media}
        lyricResult={engine.lyricResult}
        syncOffsetMs={engine.syncOffsetMs}
        onOffsetChange={engine.handleOffsetChange}
        onSelectSource={engine.handleSelectSource}
        onRefreshSessions={() => engine.handleMediaAction("refresh")}
        onImportSubtitle={engine.handleImportCustomSubtitle}
        onClearCustomSubtitle={engine.handleClearCustomSubtitle}
        clickThroughLocked={engine.clickThroughLocked}
        onToggleLock={handleToggleLock}
        demoMode={engine.demoMode}
        onToggleDemo={() => engine.setDemoMode((d) => !d)}
      />
    </div>
  );
};

export default App;
