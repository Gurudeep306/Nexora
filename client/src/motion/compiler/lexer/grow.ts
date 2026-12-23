/*
  Nexora Motion, compiler, chapter 2: must the scanner look one character further? A piece can grow when some longer
  token (or a comment) starts with it. Checked by brute force in tests/compiler-scanner.test.js.
*/
import { scan, signsOf, type Language } from './scan.ts'

/** A longer token or comment that starts with this piece, or null when none does. */
export function growsTo(piece: string, lang: Language): string | null {
  if (/^[A-Za-z_]\w*$/.test(piece)) return `${piece}s`
  if (/^\d+$/.test(piece)) return `${piece}0`
  if (/^\d/.test(piece)) return `${piece}5`
  const sign = [...signsOf(lang)].reverse().find((x) => x.length > piece.length && x.startsWith(piece))
  if (sign) return sign
  if (lang === 'c' && piece === '/') return '//'
  if (lang === 'pascal' && piece === '(') return '(*'
  if (lang === 'c' && piece === '.') return '.5'
  // 'it''s' is one Pascal string: a closing quote may be the first half of a doubled one.
  if (lang === 'pascal' && piece[0] === "'") return `${piece}'s'`
  return null
}

/** Is this text exactly one token? */
export function isToken(piece: string, lang: Language): boolean {
  const { tokens, pieces, stuck } = scan(piece, lang)
  return !stuck && pieces.length === 1 && tokens.length === 1
}
