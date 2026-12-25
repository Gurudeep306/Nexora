/**
 * Finding a highlight again. A highlight is saved as its quote plus a little
 * text on each side (prefix, suffix), not as a position, so it survives small
 * edits to the lesson. These helpers work on the lesson's plain text.
 */

/** How many characters of context are kept on each side. */
export const CONTEXT = 32
/** How much of it must still match on one side for a short quote, in a strict search. */
const NEAR = 8

/**
 * The page a highlight belongs to outside the lessons. A question or a post
 * shows on several pages, so those share one; everything else is its address.
 */
export function highlightPage(pathname: string): string {
  if (/^\/gate\/(practice|review|daily|tests|pyqs)(\/|$)/.test(pathname)) return '/gate/questions'
  if (/^\/social(\/|$)/.test(pathname)) return '/social'
  return pathname.replace(/\/+$/, '') || '/'
}

/** Characters equal from the end of `a` and the end of `b`. */
function tailMatch(a: string, b: string): number {
  let n = 0
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++
  return n
}

/** Characters equal from the start of `a` and the start of `b`. */
function headMatch(a: string, b: string): number {
  let n = 0
  while (n < a.length && n < b.length && a[n] === b[n]) n++
  return n
}

/**
 * Where `quote` starts in `text`, choosing among repeats by how much of the
 * saved context matches around each one. -1 when the quote is gone. `strict`
 * is for pages whose content changes under one address (question after
 * question): a short quote must have some of its own context beside it too, or
 * a word marked in one question would light up in the next.
 */
export function locate(text: string, quote: string, prefix = '', suffix = '', strict = false): number {
  if (!quote) return -1
  let best = -1
  let bestScore = -1
  for (let at = text.indexOf(quote); at !== -1; at = text.indexOf(quote, at + 1)) {
    const before = text.slice(Math.max(0, at - prefix.length), at)
    const after = text.slice(at + quote.length, at + quote.length + suffix.length)
    const l = tailMatch(before, prefix)
    const r = headMatch(after, suffix)
    if (strict && quote.length < 40 && (prefix || suffix) && l < Math.min(NEAR, prefix.length || Infinity) && r < Math.min(NEAR, suffix.length || Infinity)) continue
    const score = l + r
    if (score > bestScore) {
      best = at
      bestScore = score
    }
  }
  return best
}

/** The quote and its context for a span [start, end) of `text`. */
export function describe(text: string, start: number, end: number): { quote: string; prefix: string; suffix: string } {
  return {
    quote: text.slice(start, end),
    prefix: text.slice(Math.max(0, start - CONTEXT), start),
    suffix: text.slice(end, end + CONTEXT),
  }
}

const WORD = /[\p{L}\p{N}]/u
/** A span widened so it never cuts a word in half. */
export function wholeWords(text: string, start: number, end: number): [number, number] {
  while (start > 0 && WORD.test(text[start - 1]) && WORD.test(text[start])) start--
  while (end > 0 && end < text.length && WORD.test(text[end]) && WORD.test(text[end - 1])) end++
  return [start, end]
}
