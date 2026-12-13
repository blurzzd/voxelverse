import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMO_DURATION_MS, DEMO_ENHANCED_LRC, DEMO_MEDIA_STATE } from "../lib/demoData";
import { findActiveLineIndex, parseLyricsAuto } from "../lib/lyricParser";
import {
  clearCustomLyrics,
  fetchLyrics,
  getClickThrough,
  getMediaState,
  getTrackOffset,
  isTauri,
  saveCustomLyrics,
  selectMediaSource,
  sendMediaControl,
  setTrackOffset,
  subscribeMediaEvents,
} from "../lib/tauriBridge";
import type {
  DisplayMode,
  LyricFetchResult,
  MediaStatePayload,
  ParsedLyrics,
  WindowLayerMode,
} from "../types";

const EMPTY_MEDIA: MediaStatePayload = {
  hasSession: false,
  sourceId: "",
  sourceName: "",
  selectedSourceId: null,
  sessions: [],
  title: "",
  artist: "",
  album: "",
  isPlaying: false,
  playbackStatus: "Closed",
  playbackRate: 1.0,
  positionMs: 0,
  durationMs: 0,
  albumArtDataUrl: null,
  palette: {
    primary: "#818cf8",
    secondary: "#22d3ee",
    glow: "rgba(129, 140, 248, 0.72)",
    accentRgb: [129, 140, 248],
  },
  trackSignature: "",
};

interface UseMediaEngineOptions {
  onTrayDisplayMode: (mode: DisplayMode) => void;
  onTrayLayerMode: (mode: WindowLayerMode) => void;
  onTrayOpenSettings: () => void;
}

export function useMediaEngine({
  onTrayDisplayMode,
  onTrayLayerMode,
  onTrayOpenSettings,
}: UseMediaEngineOptions) {
  const [liveMedia, setLiveMedia] = useState<MediaStatePayload>(EMPTY_MEDIA);
  const [demoMode, setDemoMode] = useState<boolean>(() => !isTauri());
  const [demoPlaying, setDemoPlaying] = useState<boolean>(true);
  const [clickThroughLocked, setClickThroughLocked] = useState<boolean>(false);

  const [lyricResult, setLyricResult] = useState<LyricFetchResult | null>(null);
  const [isLoadingLyrics, setIsLoadingLyrics] = useState<boolean>(false);
  const [syncOffsetMs, setSyncOffsetMs] = useState<number>(0);

  // High-frequency 60fps interpolated playback clock
  const [smoothPositionMs, setSmoothPositionMs] = useState<number>(0);
  const clockRef = useRef({
    anchorPosMs: 0,
    anchorPerfMs: performance.now(),
    isPlaying: false,
    playbackRate: 1.0,
    durationMs: 0,
  });

  const media = demoMode ? { ...DEMO_MEDIA_STATE, isPlaying: demoPlaying } : liveMedia;

  // Keep rAF clock synced with demo mode toggle
  useEffect(() => {
    if (demoMode) {
      clockRef.current = {
        anchorPosMs: 0,
        anchorPerfMs: performance.now(),
        isPlaying: demoPlaying,
        playbackRate: 1.0,
        durationMs: DEMO_DURATION_MS,
      };
      setSmoothPositionMs(0);
    }
  }, [demoMode]);

  useEffect(() => {
    if (demoMode) {
      clockRef.current.anchorPosMs = smoothPositionMs;
      clockRef.current.anchorPerfMs = performance.now();
      clockRef.current.isPlaying = demoPlaying;
    }
  }, [demoPlaying, demoMode]);

  // Subscribe to Rust GSMTC events
  useEffect(() => {
    let active = true;
    let unlisteners: (() => void)[] = [];

    const init = async () => {
      const [initialMedia, initialLock] = await Promise.all([
        getMediaState(),
        getClickThrough(),
      ]);
      if (!active) return;
      setClickThroughLocked(initialLock);
      if (initialMedia) {
        setLiveMedia(initialMedia);
        clockRef.current = {
          anchorPosMs: initialMedia.positionMs,
          anchorPerfMs: performance.now(),
          isPlaying: initialMedia.isPlaying,
          playbackRate: initialMedia.playbackRate || 1.0,
          durationMs: initialMedia.durationMs,
        };
        setSmoothPositionMs(initialMedia.positionMs);
      }

      unlisteners = await subscribeMediaEvents({
        onMediaState: (payload) => {
          setLiveMedia((prev) => {
            if (!demoMode) {
              const now = performance.now();
              const c = clockRef.current;
              const trackChanged = prev.trackSignature !== payload.trackSignature;
              const predictedMs = c.isPlaying
                ? c.anchorPosMs + (now - c.anchorPerfMs) * c.playbackRate
                : c.anchorPosMs;
              const driftMs = Math.abs(payload.positionMs - predictedMs);

              if (
                trackChanged ||
                c.isPlaying !== payload.isPlaying ||
                Math.abs(c.playbackRate - (payload.playbackRate || 1.0)) > 0.01 ||
                driftMs > 80
              ) {
                clockRef.current = {
                  anchorPosMs: payload.positionMs,
                  anchorPerfMs: now,
                  isPlaying: payload.isPlaying,
                  playbackRate: payload.playbackRate || 1.0,
                  durationMs: payload.durationMs,
                };
                setSmoothPositionMs(payload.positionMs);
              } else {
                c.durationMs = payload.durationMs;
              }
            }
            return payload;
          });
        },
        onMediaPosition: (pos) => {
          if (!demoMode) {
            const now = performance.now();
            const c = clockRef.current;
            const predictedMs = c.isPlaying
              ? c.anchorPosMs + (now - c.anchorPerfMs) * c.playbackRate
              : c.anchorPosMs;
            const driftMs = Math.abs(pos.positionMs - predictedMs);

            // Only re-anchor if playback state/rate changed or drift exceeds 60ms (e.g. seek)
            if (
              c.isPlaying !== pos.isPlaying ||
              Math.abs(c.playbackRate - (pos.playbackRate || 1.0)) > 0.01 ||
              driftMs > 60
            ) {
              clockRef.current = {
                anchorPosMs: pos.positionMs,
                anchorPerfMs: now,
                isPlaying: pos.isPlaying,
                playbackRate: pos.playbackRate || 1.0,
                durationMs: pos.durationMs,
              };
            } else {
              c.durationMs = pos.durationMs;
            }
          }
        },
        onClickThroughChanged: (locked) => setClickThroughLocked(locked),
        onTrayDisplayMode,
        onTrayLayerMode,
        onTrayOpenSettings,
      });
    };

    init();
    return () => {
      active = false;
      unlisteners.forEach((u) => u());
    };
  }, [demoMode, onTrayDisplayMode, onTrayLayerMode, onTrayOpenSettings]);

  // 60fps+ requestAnimationFrame interpolation loop
  useEffect(() => {
    let rafId = 0;
    const tick = (now: number) => {
      const c = clockRef.current;
      if (c.isPlaying) {
        const elapsed = (now - c.anchorPerfMs) * c.playbackRate;
        let nextPos = c.anchorPosMs + elapsed;
        if (demoMode && c.durationMs > 0 && nextPos >= c.durationMs) {
          c.anchorPosMs = 0;
          c.anchorPerfMs = now;
          nextPos = 0;
        } else if (c.durationMs > 0) {
          nextPos = Math.min(c.durationMs, nextPos);
        }
        setSmoothPositionMs(Math.max(0, Math.round(nextPos)));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [demoMode]);

  // Fetch lyrics + per-track sync offset whenever track signature changes
  const lastFetchedSig = useRef<string>("");
  const reloadLyrics = useCallback(async () => {
    if (demoMode) {
      setLyricResult({
        source: "demo",
        format: "lrc",
        syncedLyrics: DEMO_ENHANCED_LRC,
        plainLyrics: null,
        instrumental: false,
        trackSignature: DEMO_MEDIA_STATE.trackSignature,
      });
      setSyncOffsetMs(0);
      setIsLoadingLyrics(false);
      return;
    }

    if (!media.hasSession || !media.title.trim()) {
      setLyricResult(null);
      setSyncOffsetMs(0);
      setIsLoadingLyrics(false);
      return;
    }

    setIsLoadingLyrics(true);
    try {
      const [res, savedOffset] = await Promise.all([
        fetchLyrics(media.title, media.artist, media.album, media.durationMs),
        getTrackOffset(media.trackSignature),
      ]);
      setLyricResult(res);
      setSyncOffsetMs(savedOffset);
    } catch {
      setLyricResult(null);
    } finally {
      setIsLoadingLyrics(false);
    }
  }, [demoMode, media.hasSession, media.title, media.artist, media.album, media.durationMs, media.trackSignature]);

  useEffect(() => {
    const sig = demoMode ? "DEMO_MODE" : media.trackSignature;
    if (sig !== lastFetchedSig.current) {
      lastFetchedSig.current = sig;
      reloadLyrics();
    }
  }, [demoMode, media.trackSignature, reloadLyrics]);

  const parsedLyrics: ParsedLyrics | null = useMemo(() => {
    if (!lyricResult) return null;
    if (lyricResult.syncedLyrics) {
      return parseLyricsAuto(lyricResult.syncedLyrics, lyricResult.format, media.durationMs);
    }
    if (lyricResult.plainLyrics) {
      return parseLyricsAuto(lyricResult.plainLyrics, "plain", media.durationMs);
    }
    return null;
  }, [lyricResult, media.durationMs]);

  const effectiveTimeMs = Math.max(0, smoothPositionMs + syncOffsetMs);

  const activeLineIndex = useMemo(() => {
    if (!parsedLyrics) return -1;
    return findActiveLineIndex(parsedLyrics.lines, effectiveTimeMs);
  }, [parsedLyrics, effectiveTimeMs]);

  const handleOffsetChange = useCallback(
    async (nextOffsetMs: number) => {
      const clamped = Math.max(-5000, Math.min(5000, nextOffsetMs));
      setSyncOffsetMs(clamped);
      if (!demoMode && media.trackSignature) {
        await setTrackOffset(media.trackSignature, clamped);
      }
    },
    [demoMode, media.trackSignature]
  );

  const handleImportCustomSubtitle = useCallback(
    async (content: string, format: "lrc" | "srt" | "vtt" | "plain", fileName: string) => {
      const sig = media.trackSignature || "manual-import";
      if (!demoMode && media.trackSignature) {
        await saveCustomLyrics(sig, content, format, fileName);
      }
      setLyricResult({
        source: "custom",
        format,
        syncedLyrics: content,
        plainLyrics: null,
        instrumental: false,
        trackSignature: sig,
        fileName,
      });
    },
    [demoMode, media.trackSignature]
  );

  const handleClearCustomSubtitle = useCallback(async () => {
    if (!demoMode && media.trackSignature) {
      await clearCustomLyrics(media.trackSignature);
    }
    lastFetchedSig.current = "";
    await reloadLyrics();
  }, [demoMode, media.trackSignature, reloadLyrics]);

  const handleMediaAction = useCallback(
    async (action: "play_pause" | "next" | "previous" | "refresh") => {
      if (demoMode) {
        if (action === "play_pause") setDemoPlaying((p) => !p);
        if (action === "previous" || action === "next") {
          clockRef.current.anchorPosMs = 0;
          clockRef.current.anchorPerfMs = performance.now();
          setSmoothPositionMs(0);
        }
        return;
      }
      await sendMediaControl(action);
    },
    [demoMode]
  );

  const handleSelectSource = useCallback(async (sourceId: string | null) => {
    setDemoMode(false);
    await selectMediaSource(sourceId);
  }, []);

  return {
    media,
    demoMode,
    setDemoMode,
    clickThroughLocked,
    setClickThroughLocked,
    lyricResult,
    parsedLyrics,
    isLoadingLyrics,
    syncOffsetMs,
    smoothPositionMs,
    effectiveTimeMs,
    activeLineIndex,
    handleOffsetChange,
    handleImportCustomSubtitle,
    handleClearCustomSubtitle,
    handleMediaAction,
    handleSelectSource,
    reloadLyrics,
  };
}
