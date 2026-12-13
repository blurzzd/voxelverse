import type { MediaStatePayload } from "../types";

export const DEMO_ENHANCED_LRC = `[00:00.80] <00:00.80> Neon <00:01.35> glass <00:01.90> across <00:02.45> the <00:02.80> midnight <00:03.60> skyline
[00:04.60] <00:04.60> Every <00:05.15> echo <00:05.75> turns <00:06.25> to <00:06.60> liquid <00:07.30> starlight
[00:08.40] <00:08.40> Drift <00:09.00> along <00:09.60> the <00:10.00> frequency <00:10.95> of <00:11.35> twilight
[00:12.20] <00:12.20> Words <00:12.80> awake <00:13.45> in <00:13.85> kinetic <00:14.70> motion
[00:15.80] <00:15.80> Hold <00:16.40> the <00:16.80> rhythm <00:17.50> as <00:17.95> the <00:18.35> colors <00:19.10> breathe
[00:20.00] <00:20.00> Floating <00:20.75> weightless <00:21.55> over <00:22.15> quiet <00:22.85> horizons
[00:24.00] <00:24.00> Every <00:24.65> syllable <00:25.55> illuminates <00:26.60> the <00:27.00> dark
[00:28.00] <00:28.00> Welcome <00:28.75> home <00:29.35> inside <00:30.00> the <00:30.40> VoxelVerse
`;

export const DEMO_DURATION_MS = 32_500;

export const DEMO_MEDIA_STATE: MediaStatePayload = {
  hasSession: true,
  sourceId: "voxelverse.demo",
  sourceName: "VoxelVerse Demo",
  selectedSourceId: null,
  sessions: [
    {
      id: "voxelverse.demo",
      displayName: "VoxelVerse Demo",
      isPlaying: true,
      title: "Midnight Telemetry",
      artist: "Aether & The Voxels",
    },
  ],
  title: "Midnight Telemetry",
  artist: "Aether & The Voxels",
  album: "Kinetic Horizons",
  isPlaying: true,
  playbackStatus: "Playing",
  playbackRate: 1.0,
  positionMs: 0,
  durationMs: DEMO_DURATION_MS,
  albumArtDataUrl:
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="48%" stop-color="#4f46e5"/>
            <stop offset="100%" stop-color="#06b6d4"/>
          </linearGradient>
          <radialGradient id="orb" cx="65%" cy="32%" r="55%">
            <stop offset="0%" stop-color="#f472b6" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#4f46e5" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="512" height="512" fill="url(#bg)"/>
        <rect width="512" height="512" fill="url(#orb)"/>
        <circle cx="256" cy="256" r="142" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <circle cx="256" cy="256" r="96" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="3"/>
        <path d="M176 196 L256 326 L336 196" fill="none" stroke="#ffffff" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="256" cy="176" r="14" fill="#38bdf8"/>
      </svg>`
    ),
  palette: {
    primary: "#6366f1",
    secondary: "#22d3ee",
    glow: "rgba(99, 102, 241, 0.8)",
    accentRgb: [99, 102, 241],
  },
  trackSignature: "midnight telemetry|aether and the voxels|32",
};
