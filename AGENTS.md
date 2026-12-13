# AGENTS.md — AI Coding Agent Guide for VoxelVerse

This document describes the architecture, conventions, and verification commands for AI coding agents contributing to **VoxelVerse**.

---

## Architecture Overview

VoxelVerse is a **Tauri v2** Windows desktop application with a native **Rust** backend and a **React 19 + TypeScript + Tailwind CSS v4 + Framer Motion** frontend.

### Backend (`src-tauri/src/`)
- `lib.rs` — Tauri v2 app setup, IPC command registration, Windows System Tray menu, global `Ctrl+Shift+L` click-through lock shortcut, and WebView2 runtime auto-discovery (`ensure_webview2_runtime_path`).
- `media.rs` — Native Windows GSMTC (`windows::Media::Control`) listener running on a dedicated MTA COM thread (`COINIT_MULTITHREADED`). Subscribes to session, media property, playback info, and timeline events. Implements `TimelineClock` with `LastUpdatedTime` UTC FILETIME compensation to prevent stale-position snap-backs. Extracts album art thumbnails to base64 data URIs and computes dominant color palettes via the `image` crate.
- `lyrics.rs` — LRCLIB HTTP client (`/api/get` with `/api/search` fuzzy fallback). Checks custom imported lyrics and local cache before making network calls.
- `store.rs` — Atomic JSON persistence (`voxelverse_data.json` in `app_data_dir`) for visual settings, per-track sync offsets, custom subtitles, and cached lyrics.
- `window_layer.rs` — Win32 `SetWindowPos` z-order management (`topmost`, `normal`, `desktop` / `HWND_BOTTOM`) and click-through toggling.

### Frontend (`src/`)
- `types/index.ts` — Shared TypeScript interfaces (`VisualSettings`, `EffectParams`, `AnimationStyle`, `MediaStatePayload`, `LyricLine`, `LyricWord`).
- `hooks/useMediaEngine.ts` — Subscribes to Rust Tauri events (`media-state`, `media-position`, tray & lock events), runs a 60fps+ `requestAnimationFrame` interpolation clock with anti-jitter deadband, and manages LRCLIB fetching, custom subtitle import, and Interactive Demo mode.
- `lib/lyricParser.ts` — Parses Standard LRC, Enhanced word-level LRC, SRT, WebVTT, and plain text, plus a syllable-weighted word timing estimator (`estimateWordTimings`) and binary search (`findActiveLineIndex`).
- `components/LyricRenderer.tsx` — Core lyrics stage. Renders the 4 classic presets (`karaoke`, `kinetic`, `typewriter`, `highway`) and delegates all 46 advanced presets to `src/effects/EffectDispatcher.tsx`.
- `effects/` — Modular kinetic effect system:
  - `registry.ts` — Single source of truth for all 50 presets (metadata, categories, descriptions, and applicable parameter controls).
  - `types.ts` — Shared `EffectRenderProps`, easing/timing helpers, deterministic hash (`seededUnit`), and `usePrefersReducedMotion`.
  - `CinematicEffects.tsx`, `ExpressiveEffects.tsx`, `GeometricEffects.tsx`, `AdvancedEffects.tsx`, `SignatureEffects.tsx`, `UltraEffects.tsx` — Grouped effect implementations.
  - `EffectDispatcher.tsx` — Routes advanced `AnimationStyle` IDs to their renderer module.
- `components/OverlayMode.tsx`, `PillMode.tsx`, `FullscreenMode.tsx` — The 3 display modes.
- `components/SettingsDrawer.tsx`, `EffectsLibrary.tsx`, `EffectMiniPreview.tsx` — Customization Studio, searchable Effects Library, Compare Mode, Favorites, and live animated miniature previews.

---

## Core Engineering Rules

1. **Extend, Don't Replace:** Keep existing features, classic effects, GSMTC integration, display modes, and saved user settings backward-compatible. Always merge new `VisualSettings` / `EffectParams` fields with defaults on load.
2. **Never Create Independent Lyric Timers:** All effects must derive motion from `lines`, `activeIndex`, `effectiveTimeMs`, and `word.startMs` / `word.endMs` provided by `useMediaEngine`.
3. **GPU-Friendly & Accessible:** Prefer `transform`, `opacity`, `clip-path`, and `filter` over layout-thrashing properties. Always respect `reducedMotion` (`usePrefersReducedMotion()`).
4. **No Committed Binaries:** Never commit `.exe`, `.msi`, `.dll`, `.cab`, `src-tauri/target/`, `dist/`, or `webview2-runtime/`.
5. **Windows PowerShell Note:** On systems where PowerShell execution policy blocks `npm.ps1`, invoke `npm.cmd` / `npx.cmd`.

---

## Verification Commands

Always run these before finishing changes:

```powershell
# Frontend unit tests (lyric parser + 50-effect registry)
npm.cmd run test

# TypeScript strict check + Vite production bundle
npm.cmd run build

# Rust backend check (from src-tauri/)
cd src-tauri; cargo check
```
