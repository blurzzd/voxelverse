# Contributing to VoxelVerse

Thanks for your interest in contributing to **VoxelVerse**! Whether you're fixing a bug, improving Windows media compatibility, or crafting a new kinetic typography effect, this guide will help you get started.

---

## Getting Started

1. Fork the repository and clone it locally.
2. Ensure you have **Node.js 20+**, **Rust (MSVC)**, **Visual Studio C++ Build Tools**, and **WebView2 Runtime** installed (see [README.md](README.md)).
3. Install dependencies and start dev mode:
   ```powershell
   npm install
   npm run tauri dev
   ```

---

## Adding a New Lyric Animation Effect

VoxelVerse uses a modular preset registry so new effects can be added cleanly without touching unrelated code:

1. **Add the effect ID** to `AdvancedAnimationStyle` in `src/types/index.ts`.
2. **Register metadata** in `EFFECT_REGISTRY` (`src/effects/registry.ts`) with its `id`, `name`, `category` (`cinematic`, `expressive`, `geometric`, or `advanced`), `shortDesc`, `description`, `accent`, and only the `controls` from `EffectParams` that genuinely affect it.
3. **Implement the renderer** in the appropriate group module under `src/effects/` (or a new module wired into `src/effects/EffectDispatcher.tsx`):
   - Drive timing exclusively from `effectiveTimeMs`, `activeLine`, and `word.startMs` / `word.endMs`.
   - Use GPU-accelerated CSS transforms (`translate3d`, `scale`, `rotate`, `opacity`, `clip-path`).
   - Honor the `reducedMotion` prop.
   - Ensure word spaces never collapse and text remains readable across Overlay, Pill, and Fullscreen modes.
4. **Add a live miniature preview** for your effect ID in `src/components/EffectMiniPreview.tsx`.
5. **Update unit tests** in `src/effects/registry.test.ts` to cover the updated preset count.

---

## Pull Request Checklist

Before opening a PR, please verify:

- [ ] `npm run test` passes with zero failures.
- [ ] `npm run build` (`tsc && vite build`) passes with zero TypeScript errors.
- [ ] `cargo check` inside `src-tauri/` passes with zero warnings or errors (if Rust files were touched).
- [ ] No compiled binaries (`.exe`, `.msi`, `.dll`, `target/`, `dist/`) are staged or committed.
- [ ] Existing features (GSMTC tracking, LRCLIB, custom subtitle import, sync offset, all 3 display modes, and existing effects) continue working without regressions.
