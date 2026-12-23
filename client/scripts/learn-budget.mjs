/**
 * The text budget of the DSA lesson format 2 (docs/dsa/LESSON-FORMAT.md §3).
 * Pure functions, so the server tests can check them without Vite.
 *
 *   lessonProblems(page, { last, cheatsheet }) → string[]  (empty: the lesson keeps the budget)
 */

export const LIMITS = { block: 90, page: 420, hook: 50, checks: 3 }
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

/** Visible prose words of one block (0 for code, figures and tables of numbers). */
export function proseWords(b) {
  switch (b.t) {
    case 'md':
    case 'callout':
      return words(b.md) + words(b.title)
    case 'idea':
      return words(b.md) + (b.points ?? []).reduce((n, p) => n + words(p), 0)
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
export function lessonProblems(page, kind = 'lesson') {
  const out = []
  const all = [...walk(page.blocks)]
  const shown = all.filter((x) => !x.deep)
  let total = 0
  for (const { b } of shown) {
    const w = proseWords(b)
    total += w
    if (b.t === 'md' && w > LIMITS.block) out.push(`a text block has ${w} words (at most ${LIMITS.block}; fold the rest under "Go deeper")`)
  }
  if (total > LIMITS.page) out.push(`${total} words of visible text (at most ${LIMITS.page})`)
  for (const { b } of all) {
    if (b.t === 'code') {
      const miss = LANGS.filter((l) => !b.code?.[l])
      if (miss.length) out.push(`code block${b.title ? ` "${b.title}"` : ''} lacks ${miss.join(', ')}`)
    }
  }
  if (kind !== 'lesson') return out
  const first = page.blocks[0]
  if (!first || first.t !== 'md') out.push('the lesson must open with a short hook (an md block)')
  else if (words(first.md) > LIMITS.hook) out.push(`the hook has ${words(first.md)} words (at most ${LIMITS.hook})`)
  if (!shown.some(({ b }) => b.t === 'viz' || b.t === 'stage')) out.push('no animation (viz or stage) outside "Go deeper"')
  if (!shown.some(({ b }) => b.t === 'idea')) out.push('no key idea card')
  const checks = shown.reduce((n, { b }) => n + (b.t === 'check' ? b.ids.length : 0), 0)
  if (checks < LIMITS.checks) out.push(`${checks} check questions (at least ${LIMITS.checks})`)
  if (!all.some(({ b }) => b.t === 'viz' && b.ask?.length)) out.push('no animation pauses to ask (viz ask)')
  return out
}

/** How a page of a format-2 topic is judged: the last page is the chapter test, the one before it the cheatsheet. */
export function pageKind(page, index, count) {
  if (page.id === 'cheatsheet' || /cheatsheet/.test(page.id)) return 'cheatsheet'
  if (page.id === 'chapter-test' || (index === count - 1 && /test/.test(page.id))) return 'test'
  return 'lesson'
}
