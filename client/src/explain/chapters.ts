/*
  Chapter rules for video explanations, the client's copy of the server's
  `checkChapters` (src/routes/explain.js): the same rules and the same words,
  so the timeline can say what is wrong before saving. tests/explain-chapters.test.js
  runs both on one table of cases.
    - the first chapter starts where the kept part starts ("0:00"),
    - each chapter lasts at least 10 seconds (the last one too),
    - every chapter is inside the kept part.
  The player shows chapter segments on its bar only with 3 or more.
*/
import type { Chapter } from './api'

export const CHAPTER_MIN_MS = 10_000
export const CHAPTER_START_SLACK_MS = 1000
export const CHAPTER_SEGMENTS_MIN = 3
export const MAX_CHAPTERS = 30

export interface KeptPart {
  durationMs: number
  trimStartMs?: number
  trimEndMs?: number | null
}

export type ChapterCheck = { ok: true; chapters: Chapter[] } | { ok: false; index: number; error: string }

/** Drops untitled chapters, rounds and clamps times, sorts by time (as the server does). */
export function cleanChapters(list: readonly Chapter[], durationMs: number): Chapter[] {
  return list
    .slice(0, MAX_CHAPTERS)
    .map((c) => ({ at: Math.max(0, Math.min(durationMs, Math.round(Number(c?.at) || 0))), title: String(c?.title || '').replace(/\s+/g, ' ').trim().slice(0, 80) }))
    .filter((c) => c.title)
    .sort((a, b) => a.at - b.at)
}

/** Checks chapters against the kept part; the first one is snapped to its start. */
export function checkChapters(list: readonly Chapter[], { durationMs, trimStartMs = 0, trimEndMs = null }: KeptPart): ChapterCheck {
  if (list.length > MAX_CHAPTERS) return { ok: false, index: MAX_CHAPTERS, error: `A video can have up to ${MAX_CHAPTERS} chapters.` }
  const chapters = cleanChapters(list, durationMs)
  if (!chapters.length) return { ok: true, chapters }
  const start = trimStartMs || 0
  const end = trimEndMs == null ? durationMs : trimEndMs
  if (Math.abs(chapters[0].at - start) > CHAPTER_START_SLACK_MS) return { ok: false, index: 0, error: 'The first chapter must start at 0:00.' }
  chapters[0] = { ...chapters[0], at: start }
  for (let i = 0; i < chapters.length; i++) {
    const at = chapters[i].at
    if (at < start || at >= end) return { ok: false, index: i, error: `Chapter ${i + 1} is outside the part you kept.` }
    const next = i + 1 < chapters.length ? chapters[i + 1].at : end
    if (next - at < CHAPTER_MIN_MS) return { ok: false, index: i, error: `Chapter ${i + 1} is shorter than 10 seconds.` }
  }
  return { ok: true, chapters }
}

/** Does the player draw chapter segments on its bar? (3 or more inside the kept part.) */
export function showsSegments(chapters: readonly Chapter[], { durationMs, trimStartMs = 0, trimEndMs = null }: KeptPart): boolean {
  const end = trimEndMs == null ? durationMs : trimEndMs
  return chapters.filter((c) => c.at >= trimStartMs && c.at < end).length >= CHAPTER_SEGMENTS_MIN
}

/**
 * The bar's segments, each as a share of the kept part (0…1), in order, for
 * a bar drawn with gaps between them. Empty when the bar shows no segments.
 */
export function chapterSegments(chapters: readonly Chapter[], part: KeptPart): { title: string; from: number; to: number }[] {
  if (!showsSegments(chapters, part)) return []
  const start = part.trimStartMs || 0
  const end = part.trimEndMs == null ? part.durationMs : part.trimEndMs
  const span = Math.max(1, end - start)
  const kept = chapters.filter((c) => c.at >= start && c.at < end)
  return kept.map((c, i) => ({ title: c.title, from: (c.at - start) / span, to: ((i + 1 < kept.length ? kept[i + 1].at : end) - start) / span }))
}
