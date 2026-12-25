/**
 * The text budget of the DSA lesson format 2 (docs/dsa/LESSON-FORMAT.md §3).
 * Pure functions, so the server tests can check them without Vite.
 *
 *   lessonProblems(page, { last, cheatsheet }) → string[]  (empty: the lesson keeps the budget)
 */

export const LIMITS = { block: 90, page: 420, hook: 50, checks: 3 }
/** A chapter that follows the teaching flow (docs/teaching/FLOW.md, meta.flow) has room for its opening. */
export const FLOW = { page: 1200, hook: 60, opening: 340, beat: 45, terms: [2, 6], world: [2, 4], steps: 3 }
export const LANGS = ['cpp', 'java', 'python', 'js', 'c']

/** Words in Markdown: a KaTeX formula counts as one word, code spans as one, markup is ignored. */
export function words(md = '') {
  const s = String(md)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' F ')
    .replace(/\$[^$\n]+\$/g, ' F ')
    .replace(/`[^`\n]*`/g, ' C ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[|*_#>[\]()-]+/g, ' ')
  return s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

/** Every block of a lesson, with whether it sits inside a "Go deeper" fold. */
export function* walk(blocks, deep = false) {
  for (const b of blocks) {
    yield { b, deep }
    if (b.t === 'deeper') yield* walk(b.blocks, true)
    if (b.t === 'only') yield* walk(b.blocks, deep)
  }
}

const whyBeats = (b) => [['problem', b.problem], ['first', b.first], ['hurts', b.hurts], ['idea', b.idea]]

/** What a lesson lacks of the teaching flow: why, words and steps before the first code, and the real world (docs/teaching/FLOW.md §3). */
export function flowProblems(page) {
  const out = []
  const shown = page.blocks
  const at = (t) => shown.findIndex((b) => b.t === t)
  const code = at('code') < 0 ? shown.length : at('code')
  const idea = at('idea') < 0 ? shown.length : at('idea')
  const opening = shown.filter((b) => ['why', 'terms', 'world'].includes(b.t)).reduce((n, b) => n + proseWords(b), 0)
  if (opening > FLOW.opening) out.push(`the opening blocks have ${opening} words (at most ${FLOW.opening})`)
  const why = shown[at('why')]
  if (!why) out.push('no why block: the real problem, the obvious way, where it hurts, the idea')
  else {
    if (at('why') > Math.min(code, idea)) out.push('the why block must come before the key idea and the first code')
    for (const [k, md] of whyBeats(why)) {
      if (!md?.trim()) out.push(`the why block has no "${k}"`)
      else if (words(md) > FLOW.beat) out.push(`the "${k}" beat of the why block has ${words(md)} words (at most ${FLOW.beat})`)
    }
  }
  for (const [t, name] of [['terms', 'words a beginner needs'], ['world', 'places in the real world']]) {
    const b = shown[at(t)]
    const [lo, hi] = FLOW[t]
    if (!b) out.push(`no ${t} block: the ${name}`)
    else if (b.items.length < lo || b.items.length > hi) out.push(`the ${t} block has ${b.items.length} rows (${lo} to ${hi})`)
  }
  if (at('terms') > code) out.push('the terms block must come before the first code')
  const steps = shown[at('steps')]
  if (code < shown.length && (!steps || at('steps') > code)) out.push('no steps block before the first code: work a real example by hand first')
  else if (steps && steps.items.length < FLOW.steps) out.push(`the steps block has ${steps.items.length} steps (at least ${FLOW.steps})`)
  return out
}

/** Visible prose words of one block (0 for code, figures and tables of numbers). */
export function proseWords(b) {
  switch (b.t) {
    case 'md':
    case 'callout':
      return words(b.md) + words(b.title)
    case 'idea':
      return words(b.md) + (b.points ?? []).reduce((n, p) => n + words(p), 0)
    case 'why':
      return whyBeats(b).reduce((n, [, md]) => n + words(md), 0)
    case 'terms':
      return b.items.reduce((n, it) => n + words(it.term) + words(it.md), 0)
    case 'world':
      return b.items.reduce((n, it) => n + words(it.place) + words(it.md), 0)
    case 'think':
      return b.items.reduce((n, it) => n + words(it.ask) + words(it.md), 0)
    case 'steps':
      return b.items.reduce((n, it) => n + words(it.title) + words(it.md), 0)
    default:
      return 0
  }
}

/**
 * What breaks the format in one lesson. `kind` is 'lesson' (default),
 * 'cheatsheet' or 'test' (the last two need no animation, idea or pause).
 */
export function lessonProblems(page, kind = 'lesson', flow = false) {
  const out = []
  const all = [...walk(page.blocks)]
  const shown = all.filter((x) => !x.deep)
  let total = 0
  for (const { b } of shown) {
    const w = proseWords(b)
    total += w
    if (b.t === 'md' && w > LIMITS.block) out.push(`a text block has ${w} words (at most ${LIMITS.block}; fold the rest under "Go deeper")`)
  }
  const most = flow && kind === 'lesson' ? FLOW.page : LIMITS.page
  if (total > most) out.push(`${total} words of visible text (at most ${most})`)
  for (const { b } of all) {
    if (b.t === 'code') {
      const miss = LANGS.filter((l) => !b.code?.[l])
      if (miss.length) out.push(`code block${b.title ? ` "${b.title}"` : ''} lacks ${miss.join(', ')}`)
    }
  }
  if (kind !== 'lesson') return out
  const first = page.blocks[0]
  if (!first || first.t !== 'md') out.push('the lesson must open with a short hook (an md block)')
  else if (words(first.md) > (flow ? FLOW.hook : LIMITS.hook)) out.push(`the hook has ${words(first.md)} words (at most ${flow ? FLOW.hook : LIMITS.hook})`)
  if (!shown.some(({ b }) => b.t === 'viz' || b.t === 'stage')) out.push('no animation (viz or stage) outside "Go deeper"')
  if (!shown.some(({ b }) => b.t === 'idea')) out.push('no key idea card')
  const checks = shown.reduce((n, { b }) => n + (b.t === 'check' ? b.ids.length : 0), 0)
  if (checks < LIMITS.checks) out.push(`${checks} check questions (at least ${LIMITS.checks})`)
  if (!all.some(({ b }) => b.t === 'viz' && b.ask?.length)) out.push('no animation pauses to ask (viz ask)')
  if (flow) out.push(...flowProblems(page))
  return out
}

/** How a page of a format-2 topic is judged: the last page is the chapter test, the one before it the cheatsheet. */
export function pageKind(page, index, count) {
  if (page.id === 'cheatsheet' || /cheatsheet/.test(page.id)) return 'cheatsheet'
  if (page.id === 'chapter-test' || (index === count - 1 && /test/.test(page.id))) return 'test'
  return 'lesson'
}
