/*
  ⌘K ranking (docs/redesign/02-shell.md §6). Pure and tested
  (tests/palette-rank.test.js).

  score = text match × source weight + frecency
    text match: exact 6 · prefix 3 · word start 2 · inside a word 1.2 ·
                letters in order (fuzzy, names only) 0.6 · no match 0
    matched against the label, its keywords and an action's spoken phrases
    (English and Hinglish), so "chalao" finds Run and "theme" finds Light.
    source weights: this page's actions 1.3 · places 1.2 · recent 1.15 ·
                    lessons 1.0 · problems 0.95 · GATE 0.95 · people 0.9 ·
                    other actions 0.9
  Typing a place's "g" key ("g r") puts that place first.
  At most 8 rows show; a group with more ends in a "More in … (n)" row.
*/

export type Source = 'page-action' | 'place' | 'recent' | 'lesson' | 'problem' | 'gate' | 'person' | 'action' | 'job'

export const WEIGHT: Record<Source, number> = {
  'page-action': 1.3,
  place: 1.2,
  recent: 1.15,
  lesson: 1.0,
  problem: 0.95,
  gate: 0.95,
  person: 0.9,
  job: 0.92,
  action: 0.9,
}

export interface Candidate {
  id: string
  source: Source
  label: string
  /** Extra words that find it: aliases, spoken phrases, tags. */
  keywords?: string[]
  /** The place's "g" key, so "g r" finds it. */
  go?: string
  /** Visits in the last 30 days, already decayed (0 when unknown). */
  frecency?: number
  /** Only listed when typed (rare or dangerous: Sign out, Clear recents). */
  typedOnly?: boolean
}

export interface Ranked<T extends Candidate = Candidate> {
  item: T
  score: number
  /** The keyword that matched, when it was not the label ("theme"). */
  alias?: string
}

export const ROW_CAP = 8
export const GROUP_CAP = 5

export function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** How well one text matches the query, 0 when it does not. Fuzzy (letters in order) only for names. */
export function textScore(text: string, query: string, fuzzy = true): number {
  const t = norm(text)
  const q = norm(query)
  if (!q || !t) return 0
  if (t === q) return 6
  if (t.startsWith(q)) return 3
  if (t.split(' ').some((w) => w.startsWith(q)) || t.includes(` ${q}`)) return 2
  if (t.includes(q)) return 1.2
  // Every word of the query starts a word of the text, in any order ("search lower" → "Lower bound search").
  const words = q.split(' ')
  if (words.length > 1 && words.every((w) => t.split(' ').some((tw) => tw.startsWith(w)))) return 1.8
  // Letters in order (fuzzy), only for short queries over short labels.
  if (fuzzy && q.length >= 2 && q.length <= 12 && t.length <= 40) {
    let i = 0
    for (const ch of t.replace(/ /g, '')) if (ch === q.replace(/ /g, '')[i]) i++
    if (i === q.replace(/ /g, '').length) return 0.6
  }
  return 0
}

export function scoreCandidate<T extends Candidate>(c: T, query: string): Ranked<T> | null {
  const q = query.trim()
  if (!q) return c.typedOnly ? null : { item: c, score: WEIGHT[c.source] + (c.frecency ?? 0) }
  if (c.go && norm(q) === `g ${c.go}`) return { item: c, score: 100 }
  let best = textScore(c.label, q)
  let alias: string | undefined
  for (const k of c.keywords ?? []) {
    const s = textScore(k, q, false) * 0.9
    if (s > best) {
      best = s
      alias = k
    }
  }
  if (best === 0) return null
  return { item: c, score: best * WEIGHT[c.source] + (c.frecency ?? 0), alias }
}

/** Every candidate that matches, best first (stable for equal scores). */
export function rank<T extends Candidate>(items: T[], query: string): Ranked<T>[] {
  return items
    .map((c, i) => ({ r: scoreCandidate(c, query), i }))
    .filter((x): x is { r: Ranked<T>; i: number } => !!x.r)
    .sort((a, b) => b.r.score - a.r.score || a.i - b.i)
    .map((x) => x.r)
}

export interface GroupOut<T extends Candidate = Candidate> {
  title: string
  rows: Ranked<T>[]
  /** How many more matched than are shown (a "More in …" row). */
  more: number
}

/**
 * Pick at most `cap` rows across groups by score, at most GROUP_CAP per group;
 * a group that had more gets a "More" count. Groups are ordered by their best row.
 */
export function capRows<T extends Candidate>(groups: { title: string; rows: Ranked<T>[] }[], cap = ROW_CAP): GroupOut<T>[] {
  const pool = groups.flatMap((g, gi) => g.rows.slice(0, GROUP_CAP).map((r, ri) => ({ gi, ri, r })))
  pool.sort((a, b) => b.r.score - a.r.score || a.gi - b.gi || a.ri - b.ri)
  const keep = new Set(pool.slice(0, cap).map((x) => `${x.gi}:${x.ri}`))
  return groups
    .map((g, gi) => {
      const rows = g.rows.slice(0, GROUP_CAP).filter((_, ri) => keep.has(`${gi}:${ri}`))
      return { title: g.title, rows, more: g.rows.length - rows.length, best: rows[0]?.score ?? 0, gi }
    })
    .filter((g) => g.rows.length > 0)
    // The group holding the best row comes first, so Enter on the first row runs the best match.
    .sort((a, b) => b.best - a.best || a.gi - b.gi)
    .map(({ title, rows, more }) => ({ title, rows, more }))
}

/** Decayed visit count for frecency: each visit is worth less as it ages (half-life 7 days), capped. */
export function frecency(visits: number[], now = Date.now()): number {
  const day = 86_400_000
  let s = 0
  for (const t of visits) {
    const age = (now - t) / day
    if (age <= 30) s += Math.pow(0.5, age / 7)
  }
  return Math.min(0.5, s * 0.05)
}

/**
 * A typed sentence the voice matcher understands ("dark mode on karo") runs that
 * command: its row goes first. Only safe or reversible actions are promoted;
 * an irreversible one (Sign out) never jumps to the top.
 */
export function promote<T extends Candidate>(ranked: Ranked<T>[], items: T[], id: string | null | undefined): Ranked<T>[] {
  if (!id) return ranked
  const item = items.find((i) => i.id === id)
  if (!item) return ranked
  return [{ item, score: 100 }, ...ranked.filter((r) => r.item.id !== id)]
}
