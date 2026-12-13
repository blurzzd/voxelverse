import { describe, expect, it } from "vitest";
import {
  detectSubtitleFormat,
  estimateWordTimings,
  findActiveLineIndex,
  parseLrc,
  parseSrtOrVtt,
} from "./lyricParser";

describe("VoxelVerse Lyric Parser & Word Timing Estimator", () => {
  it("parses standard LRC and estimates syllable-weighted word timings", () => {
    const lrc = `
[00:10.00] Neon lights across the midnight sky
[00:14.50] Floating through the quiet city glow
`;
    const parsed = parseLrc(lrc, 30000);
    expect(parsed.isSynced).toBe(true);
    expect(parsed.format).toBe("lrc");
    expect(parsed.lines).toHaveLength(2);
    expect(parsed.lines[0].startMs).toBe(10000);
    expect(parsed.lines[0].endMs).toBe(14500);
    expect(parsed.lines[0].words.length).toBe(6);
    expect(parsed.lines[0].words[0].startMs).toBe(10000);
    expect(parsed.lines[0].words[5].endMs).toBeLessThanOrEqual(14500);
    expect(parsed.lines[0].words[0].estimated).toBe(true);
  });

  it("parses Enhanced LRC with native word-by-word timestamps", () => {
    const enhanced = `[00:05.00] <00:05.00> Starlight <00:05.80> drifts <00:06.40> away`;
    const parsed = parseLrc(enhanced, 15000);
    expect(parsed.format).toBe("enhanced-lrc");
    expect(parsed.hasWordLevelTiming).toBe(true);
    expect(parsed.lines[0].hasNativeWordTiming).toBe(true);
    expect(parsed.lines[0].words.map((w) => w.text)).toEqual(["Starlight", "drifts", "away"]);
    expect(parsed.lines[0].words[0].startMs).toBe(5000);
    expect(parsed.lines[0].words[1].startMs).toBe(5800);
    expect(parsed.lines[0].words[2].startMs).toBe(6400);
  });

  it("parses SRT and WebVTT subtitle files accurately", () => {
    const srt = `1
00:00:02,500 --> 00:00:05,200
First subtitle line

2
00:00:06,000 --> 00:00:09,500
Second subtitle line`;

    expect(detectSubtitleFormat("song.srt", srt)).toBe("srt");
    const parsedSrt = parseSrtOrVtt(srt, "srt");
    expect(parsedSrt.lines).toHaveLength(2);
    expect(parsedSrt.lines[0].startMs).toBe(2500);
    expect(parsedSrt.lines[0].endMs).toBe(5200);
    expect(parsedSrt.lines[1].text).toBe("Second subtitle line");

    const vtt = `WEBVTT

00:00:01.000 --> 00:00:04.000
Hello from WebVTT`;
    expect(detectSubtitleFormat("track.vtt", vtt)).toBe("vtt");
    const parsedVtt = parseSrtOrVtt(vtt, "vtt");
    expect(parsedVtt.lines).toHaveLength(1);
    expect(parsedVtt.lines[0].startMs).toBe(1000);
  });

  it("finds active line index via binary search", () => {
    const lrc = `
[00:05.00] Line one
[00:10.00] Line two
[00:15.00] Line three
`;
    const parsed = parseLrc(lrc, 25000);
    expect(findActiveLineIndex(parsed.lines, 2000)).toBe(-1);
    expect(findActiveLineIndex(parsed.lines, 5000)).toBe(0);
    expect(findActiveLineIndex(parsed.lines, 12500)).toBe(1);
    expect(findActiveLineIndex(parsed.lines, 19000)).toBe(2);
  });

  it("gives longer multi-syllable words proportionally more duration than short words", () => {
    const words = estimateWordTimings("I extraordinarily shine", 0, 4000);
    const durI = words[0].endMs - words[0].startMs;
    const durExtra = words[1].endMs - words[1].startMs;
    expect(durExtra).toBeGreaterThan(durI * 2);
  });
});
