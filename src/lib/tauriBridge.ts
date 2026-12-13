import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window";
import type {
  DisplayMode,
  LyricFetchResult,
  MediaPositionPayload,
  MediaStatePayload,
  VisualSettings,
  WindowLayerMode,
} from "../types";

export const isTauri = (): boolean =>
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export async function getMediaState(): Promise<MediaStatePayload | null> {
  if (!isTauri()) return null;
  return invoke<MediaStatePayload>("get_media_state");
}

export async function selectMediaSource(sourceId: string | null): Promise<void> {
  if (!isTauri()) return;
  await invoke("select_media_source", { sourceId });
}

export async function sendMediaControl(
  action: "play_pause" | "next" | "previous" | "refresh"
): Promise<void> {
  if (!isTauri()) return;
  await invoke("media_control", { action });
}

export async function fetchLyrics(
  title: string,
  artist: string,
  album: string,
  durationMs: number
): Promise<LyricFetchResult> {
  if (!isTauri()) {
    return {
      source: "none",
      format: "lrc",
      syncedLyrics: null,
      plainLyrics: null,
      instrumental: false,
      trackSignature: "",
    };
  }
  return invoke<LyricFetchResult>("fetch_lyrics", {
    title,
    artist,
    album,
    durationMs,
  });
}

export async function loadSettings(): Promise<Partial<VisualSettings> | null> {
  if (!isTauri()) {
    try {
      const raw = localStorage.getItem("voxelverse_settings");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  return invoke<Partial<VisualSettings> | null>("get_settings");
}

export async function persistSettings(settings: VisualSettings): Promise<void> {
  if (!isTauri()) {
    try {
      localStorage.setItem("voxelverse_settings", JSON.stringify(settings));
    } catch {
      // ignore
    }
    return;
  }
  await invoke("save_settings", { settings });
}

export async function getTrackOffset(signature: string): Promise<number> {
  if (!isTauri() || !signature) return 0;
  return invoke<number>("get_track_offset", { signature });
}

export async function setTrackOffset(signature: string, offsetMs: number): Promise<void> {
  if (!isTauri() || !signature) return;
  await invoke("set_track_offset", { signature, offsetMs });
}

export async function saveCustomLyrics(
  signature: string,
  content: string,
  format: string,
  fileName: string
): Promise<void> {
  if (!isTauri() || !signature) return;
  await invoke("save_custom_lyrics", { signature, content, format, fileName });
}

export async function clearCustomLyrics(signature: string): Promise<void> {
  if (!isTauri() || !signature) return;
  await invoke("clear_custom_lyrics", { signature });
}

export async function setWindowLayer(mode: WindowLayerMode): Promise<void> {
  if (!isTauri()) return;
  await invoke("set_window_layer", { mode });
}

export async function setClickThrough(locked: boolean): Promise<void> {
  if (!isTauri()) return;
  await invoke("set_click_through", { locked });
}

export async function getClickThrough(): Promise<boolean> {
  if (!isTauri()) return false;
  return invoke<boolean>("get_click_through");
}

export async function applyWindowForDisplayMode(mode: DisplayMode): Promise<void> {
  if (!isTauri()) return;
  const win = getCurrentWindow();
  if (mode === "fullscreen") {
    await win.setFullscreen(true);
  } else {
    const isFs = await win.isFullscreen();
    if (isFs) {
      await win.setFullscreen(false);
    }
    if (mode === "pill") {
      await win.setSize(new LogicalSize(720, 96));
    } else {
      await win.setSize(new LogicalSize(940, 380));
    }
  }
}

export async function startWindowDrag(): Promise<void> {
  if (!isTauri()) return;
  await getCurrentWindow().startDragging();
}

export async function minimizeToTray(): Promise<void> {
  if (!isTauri()) return;
  await getCurrentWindow().hide();
}

export async function subscribeMediaEvents(handlers: {
  onMediaState: (payload: MediaStatePayload) => void;
  onMediaPosition: (payload: MediaPositionPayload) => void;
  onClickThroughChanged: (locked: boolean) => void;
  onTrayDisplayMode: (mode: DisplayMode) => void;
  onTrayLayerMode: (mode: WindowLayerMode) => void;
  onTrayOpenSettings: () => void;
}): Promise<UnlistenFn[]> {
  if (!isTauri()) return [];
  const unlisteners = await Promise.all([
    listen<MediaStatePayload>("media-state", (e) => handlers.onMediaState(e.payload)),
    listen<MediaPositionPayload>("media-position", (e) => handlers.onMediaPosition(e.payload)),
    listen<boolean>("click-through-changed", (e) => handlers.onClickThroughChanged(e.payload)),
    listen<DisplayMode>("tray-display-mode", (e) => handlers.onTrayDisplayMode(e.payload)),
    listen<WindowLayerMode>("tray-layer-mode", (e) => handlers.onTrayLayerMode(e.payload)),
    listen<boolean>("tray-open-settings", () => handlers.onTrayOpenSettings()),
  ]);
  return unlisteners;
}
