import type { LyricLine, LyricWord, ParsedLyrics } from "../types";

/**
 * Estimates syllable weight for a word to distribute line timing naturally
 * when true word-level timestamps are unavailable.
 */
export function estimateWordWeight(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, "");
  if (!cleaned) return 0.6;

  // CJK characters are roughly 1 syllable each
  const cjkMatches = cleaned.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g);
  if (cjkMatches && cjkMatches.length > 0) {
    return Math.max(1, cjkMatches.length * 1.15);
  }

  // English / Latin heuristic syllable counter
  let w = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  w = w.replace(/^y/, "");
  const vowelGroups = w.match(/[aeiouy]{1,2}/g);
  const syllables = Math.max(1, vowelGroups ? vowelGroups.length : 1);

  // Add subtle pause weight for trailing punctuation
  const punctuationBonus = /[,.!?;:—–-]$/.test(word) ? 0.55 : 0;
  // Blend syllable count with character length for natural singing cadence
  return syllables * 0.72 + Math.min(cleaned.length, 12) * 0.14 + punctuationBonus;
}

/**
 * Distributes word start/end timestamps across a line's time window using
 * syllable-weighted cadence so karaoke fill & typewriter reveal feel organic.
 */
export function estimateWordTimings(text: string, startMs: number, endMs: number): LyricWord[] {
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  const totalWindow = Math.max(350, endMs - startMs);
  // Leave a small natural breath tail (8% up to 240ms) at the end of longer lines
  const breathTail = Math.min(240, totalWindow * 0.08);
  const activeWindow = Math.max(250, totalWindow - breathTail);

  const weights = rawWords.map(estimateWordWeight);
  const totalWeight = weights.reduce((acc, v) => acc + v, 0) || rawWords.length;

  let cursor = startMs;
  return rawWords.map((word, idx) => {
    const share = (weights[idx] / totalWeight) * activeWindow;
    const wStart = Math.round(cursor);
    const wEnd =
      idx === rawWords.length - 1
        ? Math.round(startMs + activeWindow)
        : Math.round(cursor + share);
    cursor += share;
    return {
      text: word,
      startMs: wStart,
      endMs: Math.max(wStart + 60, wEnd),
      estimated: true,
    };
  });
}

function parseTimestampToMs(raw: string): number | null {
  // Supports hh:mm:ss.xxx, hh:mm:ss,xxx, mm:ss.xx, mm:ss.xxx
  const normalized = raw.trim().replace(",", ".");
  const parts = normalized.split(":");
  if (parts.length === 2) {
    const mins = parseInt(parts[0], 10);
    const secs = parseFloat(parts[1]);
    if (Number.isNaN(mins) || Number.isNaN(secs)) return null;
    return Math.round((mins * 60 + secs) * 1000);
  }
  if (parts.length === 3) {
    const hrs = parseInt(parts[0], 10);
    const mins = parseInt(parts[1], 10);
    const secs = parseFloat(parts[2]);
    if (Number.isNaN(hrs) || Number.isNaN(mins) || Number.isNaN(secs)) return null;
    return Math.round((hrs * 3600 + mins * 60 + secs) * 1000);
  }
  return null;
}

/**
 * Parses standard LRC ([mm:ss.xx] text) and Enhanced LRC ([mm:ss.xx] <mm:ss.xx> word)
 */
export function parseLrc(content: string, trackDurationMs = 0): ParsedLyrics {
  const rawLines = content.split(/\r?\n/);
  const lineTagRegex = /\[(\d{1,2}:\d{2}(?:[.:]\d{1,3})?)\]/g;
  const wordTagRegex = /<(\d{1,2}:\d{2}(?:[.:]\d{1,3})?)>([^<]*)/g;

  interface TempLine {
    startMs: number;
    rawBody: string;
  }

  const tempLines: TempLine[] = [];
  let globalOffsetMs = 0;

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    // Check [offset:+/-ms] metadata tag
    const offsetMatch = trimmed.match(/^\[offset:\s*([+-]?\d+)\s*\]$/i);
    if (offsetMatch) {
      globalOffsetMs = parseInt(offsetMatch[1], 10) || 0;
      continue;
    }

    const timestamps: number[] = [];
    let match: RegExpExecArray | null;
    lineTagRegex.lastIndex = 0;
    while ((match = lineTagRegex.exec(trimmed)) !== null) {
      const ms = parseTimestampToMs(match[1]);
      if (ms !== null) timestamps.push(Math.max(0, ms + globalOffsetMs));
    }

    if (timestamps.length === 0) continue;

    const body = trimmed.replace(lineTagRegex, "").trim();
    for (const ts of timestamps) {
      tempLines.push({ startMs: ts, rawBody: body });
    }
  }

  tempLines.sort((a, b) => a.startMs - b.startMs);

  let hasNativeWordLevel = false;
  const parsedLines: LyricLine[] = [];

  for (let i = 0; i < tempLines.length; i++) {
    const curr = tempLines[i];
    const next = tempLines[i + 1];
    const defaultEnd =
      next !== undefined
        ? Math.max(curr.startMs + 350, next.startMs)
        : trackDurationMs > curr.startMs + 500
          ? Math.min(trackDurationMs, curr.startMs + 6000)
          : curr.startMs + 4500;

    // Skip empty instrumental break markers if no text
    const strippedBody = curr.rawBody.replace(/<\d{1,2}:\d{2}(?:[.:]\d{1,3})?>/g, "").trim();
    if (!strippedBody) continue;

    // Check for Enhanced LRC word tags: <mm:ss.xx> word
    const nativeWords: LyricWord[] = [];
    let wm: RegExpExecArray | null;
    wordTagRegex.lastIndex = 0;
    const rawWordTokens: { startMs: number; text: string }[] = [];
    while ((wm = wordTagRegex.exec(curr.rawBody)) !== null) {
      const wStart = parseTimestampToMs(wm[1]);
      const wText = wm[2].trim();
      if (wStart !== null && wText.length > 0) {
        rawWordTokens.push({ startMs: Math.max(0, wStart + globalOffsetMs), text: wText });
      }
    }

    if (rawWordTokens.length > 0) {
      hasNativeWordLevel = true;
      for (let w = 0; w < rawWordTokens.length; w++) {
        const tok = rawWordTokens[w];
        const nextTok = rawWordTokens[w + 1];
        const wEnd = nextTok ? Math.max(tok.startMs + 80, nextTok.startMs) : defaultEnd;
        // If a single tag contains multiple words, sub-estimate them across that tag's window
        const parts = tok.text.split(/\s+/).filter(Boolean);
        if (parts.length === 1) {
          nativeWords.push({
            text: parts[0],
            startMs: tok.startMs,
            endMs: wEnd,
            estimated: false,
          });
        } else {
          const subWords = estimateWordTimings(tok.text, tok.startMs, wEnd);
          nativeWords.push(...subWords.map((sw) => ({ ...sw, estimated: false })));
        }
      }

      parsedLines.push({
        id: `lrc-${i}-${curr.startMs}`,
        startMs: curr.startMs,
        endMs: defaultEnd,
        text: strippedBody,
        words: nativeWords,
        hasNativeWordTiming: true,
      });
    } else {
      parsedLines.push({
        id: `lrc-${i}-${curr.startMs}`,
        startMs: curr.startMs,
        endMs: defaultEnd,
        text: strippedBody,
        words: estimateWordTimings(strippedBody, curr.startMs, defaultEnd),
        hasNativeWordTiming: false,
      });
    }
  }

  return {
    lines: parsedLines,
    isSynced: parsedLines.length > 0,
    hasWordLevelTiming: hasNativeWordLevel,
    format: hasNativeWordLevel ? "enhanced-lrc" : "lrc",
  };
}

/**
 * Parses SubRip (.srt) and WebVTT (.vtt) timed subtitle files
 */
export function parseSrtOrVtt(content: string, formatHint: "srt" | "vtt"): ParsedLyrics {
  const cleaned = content.replace(/^\uFEFF/, "").replace(/^WEBVTT[^\n]*\n?/i, "");
  const blocks = cleaned.split(/\r?\n\r?\n+/);
  const lines: LyricLine[] = [];
  let hasWordLevel = false;

  const arrowRegex =
    /(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3})/;

  blocks.forEach((block, idx) => {
    const blockLines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (blockLines.length === 0) return;

    const timeLineIdx = blockLines.findIndex((l) => arrowRegex.test(l));
    if (timeLineIdx === -1) return;

    const match = blockLines[timeLineIdx].match(arrowRegex);
    if (!match) return;

    const startMs = parseTimestampToMs(match[1]);
    const endMs = parseTimestampToMs(match[2]);
    if (startMs === null || endMs === null) return;

    const rawText = blockLines
      .slice(timeLineIdx + 1)
      .join(" ")
      .replace(/<\/?(?:i|b|u|c(?:\.[^>]+)?|font[^>]*)>/gi, "")
      .trim();

    if (!rawText) return;

    // Support WebVTT inline cue timestamps (<00:01:23.450> word)
    const inlineCueRegex = /<(\d{1,2}:\d{2}(?::\d{2})?\.\d{1,3})>/;
    if (formatHint === "vtt" && inlineCueRegex.test(rawText)) {
      hasWordLevel = true;
      const syntheticLrc = `[00:00.00] <${match[1].replace(",", ".")}> ${rawText}`;
      const sub = parseLrc(syntheticLrc, endMs);
      if (sub.lines[0]) {
        lines.push({
          ...sub.lines[0],
          id: `${formatHint}-${idx}-${startMs}`,
          startMs,
          endMs: Math.max(startMs + 300, endMs),
        });
        return;
      }
    }

    const plainText = rawText.replace(/<[^>]+>/g, "").trim();
    if (!plainText) return;

    const safeEnd = Math.max(startMs + 300, endMs);
    lines.push({
      id: `${formatHint}-${idx}-${startMs}`,
      startMs,
      endMs: safeEnd,
      text: plainText,
      words: estimateWordTimings(plainText, startMs, safeEnd),
      hasNativeWordTiming: false,
    });
  });

  lines.sort((a, b) => a.startMs - b.startMs);

  return {
    lines,
    isSynced: lines.length > 0,
    hasWordLevelTiming: hasWordLevel,
    format: formatHint,
  };
}

/**
 * Fallback parser for plain unsynced lyrics — distributes evenly across duration
 */
export function parsePlainLyrics(content: string, trackDurationMs = 180_000): ParsedLyrics {
  const rawLines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (rawLines.length === 0) {
    return { lines: [], isSynced: false, hasWordLevelTiming: false, format: "plain" };
  }

  const totalDur = trackDurationMs > 10_000 ? trackDurationMs : rawLines.length * 3500;
  const step = totalDur / rawLines.length;

  const lines: LyricLine[] = rawLines.map((text, idx) => {
    const startMs = Math.round(idx * step);
    const endMs = Math.round((idx + 1) * step);
    return {
      id: `plain-${idx}`,
      startMs,
      endMs,
      text,
      words: estimateWordTimings(text, startMs, endMs),
      hasNativeWordTiming: false,
    };
  });

  return {
    lines,
    isSynced: false,
    hasWordLevelTiming: false,
    format: "plain",
  };
}

export function detectSubtitleFormat(fileName: string, content: string): "lrc" | "srt" | "vtt" | "plain" {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".vtt") || /^\s*WEBVTT/i.test(content)) return "vtt";
  if (lower.endsWith(".srt") || /\d{2}:\d{2}:\d{2},\d{3}\s*-->/.test(content)) return "srt";
  if (lower.endsWith(".lrc") || /\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/.test(content)) return "lrc";
  return "plain";
}

export function parseLyricsAuto(
  content: string,
  formatHint?: string,
  trackDurationMs = 0
): ParsedLyrics {
  const fmt =
    formatHint === "lrc" || formatHint === "srt" || formatHint === "vtt" || formatHint === "plain"
      ? formatHint
      : detectSubtitleFormat("", content);

  if (fmt === "srt") return parseSrtOrVtt(content, "srt");
  if (fmt === "vtt") return parseSrtOrVtt(content, "vtt");
  if (fmt === "lrc") {
    const parsed = parseLrc(content, trackDurationMs);
    if (parsed.lines.length > 0) return parsed;
  }
  return parsePlainLyrics(content, trackDurationMs);
}

/**
 * Finds the currently active lyric line index for a given playback timestamp (ms).
 * Returns -1 if before the first lyric line.
 */
export function findActiveLineIndex(lines: LyricLine[], currentTimeMs: number): number {
  if (lines.length === 0) return -1;
  if (currentTimeMs < lines[0].startMs) return -1;

  let lo = 0;
  let hi = lines.length - 1;
  let result = 0;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].startMs <= currentTimeMs) {
      result = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return result;
}
