# VoxelVerse

A high-craft, real-time animated Windows desktop lyrics visualizer built with **Tauri v2** (Rust + React 19 + TypeScript + Tailwind CSS + Framer Motion).

VoxelVerse natively tracks Windows media playback via **Windows System Media Transport Controls (GSMTC)**—supporting Spotify, Apple Music, Chrome, Edge, VLC, and local players—fetches synced lyrics from **LRCLIB**, supports importing custom `.lrc`, `.srt`, and `.vtt` subtitles, and renders **50 kinetic typography effects** across 3 desktop display modes.

---

## Features

- **Native Windows Media Engine (Rust GSMTC):** Subscribes to `SessionsChanged`, `MediaPropertiesChanged`, `PlaybackInfoChanged`, and `TimelinePropertiesChanged` with a high-precision timeline interpolation clock (`LastUpdatedTime`-compensated) and multi-source player selector.
- **Album Art & Dynamic Color Matching:** Extracts live thumbnails from GSMTC and computes dominant color palettes to tint active words, glows, and ambient gradients.
- **Lyric Engine & Subtitle Importer:**
  - LRCLIB integration (`/api/get` + `/api/search` fallback) with local caching.
  - Standard LRC, Enhanced word-level LRC (`[mm:ss.xx] <mm:ss.xx> word`), SRT, and WebVTT parsing.
  - Syllable- and punctuation-weighted word-timing estimator when native word timestamps aren't available.
  - Per-track millisecond sync calibration (`-5000ms` to `+5000ms` in `50ms` steps).
- **50 Kinetic Typography Effects:**
  - **4 Classic:** Karaoke Fill, Kinetic Line Drift, Typewriter Reveal, 3D Highway Depth (word-by-word equal-spaced Z-depth).
  - **46 Advanced Presets** across Cinematic, Expressive, Geometric, and Advanced categories (including SHIP, MOSAIC, WARP, CONSTELLATION, TORQUE, CLIPPINGS, STORYBOARD, SLANT, RECOIL, ECHO, SILVER TYPE, SCRIPT, SCATTER, ELASTIC, IRIS, PRISM, BROADSIDE, HIGHLIGHTER, CUTSCENE, REEL, STOMP, FISHEYE, FOLLOW FOCUS, HINGE, TYPESET, PORTAL, HOLOGRAM, LIQUID CHROME, NEON PULSE, MATRIX CASCADE, AURORA WAVE, CYBER GLITCH, SINGULARITY, LASER SHOW, EMBER BLAZE, LIQUID RIPPLE, VINYL GROOVE, ORIGAMI FLIP, ARCADE 8-BIT, KALEIDOSCOPE, and STAGE SPOTLIGHT).
  - Searchable Effects Library with live animated miniature previews, Favorites, Compare Mode, contextual per-effect parameter controls, and `prefers-reduced-motion` support.
- **3 Display Modes & Windows Desktop Integration:**
  - **Floating Desktop Overlay** (borderless, transparent, draggable, resizable)
  - **Compact Dynamic Pill** (spinning mini vinyl album art + single-line lyrics)
  - **Full-Screen Aesthetic Visualizer** (blurred artwork + ambient palette orbs + transport controls)
  - **Windows Z-Order Layering:** Always on Top, Normal, or Pin to Desktop (directly over your wallpaper behind open windows).
  - **System Tray & Global Hotkey:** Toggle Click-Through Lock anytime with `Ctrl+Shift+L`.

---

## Compilation & Setup (Windows)

> **Note:** Prebuilt `.exe` binaries are intentionally not committed to this repository. Build from source using the steps below.

### Prerequisites

1. **Node.js** v20+ (`npm`)
2. **Rust** toolchain (`rustup`, `rustc`, `cargo`) with the MSVC target (`x86_64-pc-windows-msvc`)
3. **Visual Studio Build Tools** with the *Desktop development with C++* workload
4. **Microsoft Edge WebView2 Runtime** (either installed system-wide via the [Evergreen Bootstrapper](https://go.microsoft.com/fwlink/p/?LinkId=2124703), **or** extracted as a Fixed Version x64 runtime into `./webview2-runtime/` containing `msedgewebview2.exe` and `icudtl.dat` — VoxelVerse auto-detects both).

### 1. Install Frontend Dependencies

```powershell
npm install
```

*(If PowerShell script execution policy blocks `npm.ps1`, use `npm.cmd install`.)*

### 2. Run in Development Mode

```powershell
npm run tauri dev
```

This starts the Vite frontend dev server (`http://localhost:1420`) and compiles + launches the native Tauri v2 Windows desktop app with hot module reload.

### 3. Build a Production Executable / Installer

```powershell
npm run tauri build
```

Compiled artifacts will be output to `src-tauri/target/release/` and `src-tauri/target/release/bundle/`.

### 4. Run Unit Tests & Typecheck

```powershell
npm run test
npm run build
```

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines and how to add new kinetic effects. For AI coding agents, see [AGENTS.md](AGENTS.md).
