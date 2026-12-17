/*
  Monograms for people without a photo (docs/redesign/01 §11.30, D22): one or
  two initials on one of three neutral steps chosen by a hash of the user id
  (never a hue). Plain TypeScript with no imports, so tests read it directly.
*/

const EMOJI = /\p{Extended_Pictographic}|\p{Emoji_Modifier}|[\u{1F1E6}-\u{1F1FF}]|\u{200D}|\u{FE0F}|\u{20E3}/gu

function firstGrapheme(word: string): string {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    for (const { segment } of seg.segment(word)) return segment
  }
  return Array.from(word)[0] ?? ''
}

/** "Gurudeep Singh" → "GS", "Asha" → "A", "आदित्य वर्मा" → "आव", "" → "?". Emoji are dropped. */
export function initials(name: string | null | undefined): string {
  const words = (name ?? '')
    .replace(EMOJI, ' ')
    .split(/[\s._\-@]+/u)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+/u, ''))
    .filter(Boolean)
  if (!words.length) return '?'
  const first = firstGrapheme(words[0])
  const last = words.length > 1 ? firstGrapheme(words[words.length - 1]) : ''
  return (first + last).toLocaleUpperCase()
}

/** FNV-1a: the same id always gets the same step. */
function fnv1a(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Which of the three neutral steps (--avatar-1…3) a person's monogram sits on. */
export function monogramTone(id: string | number | null | undefined): 1 | 2 | 3 {
  return ((fnv1a(String(id ?? '')) % 3) + 1) as 1 | 2 | 3
}
