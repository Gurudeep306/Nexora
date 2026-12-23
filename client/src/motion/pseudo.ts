/*
  Nexora Motion: the pseudo-language (docs/engineering/VISUALS.md §6.1).

  Translated labels run longer than English ones. To prove a view never cuts
  or crowds a label, tests redraw every animation in a made-up language whose
  labels are 40% longer: each letter becomes an accented look-alike (so
  untranslated text stands out) and extra short words pad it, so wrapping has
  real word breaks to use. Numbers, symbols and ids stay as they are: only
  text with letters is a label a translator would change.
*/
import type { Frame } from './model.ts'

const LOOK: Record<string, string> = {
  a: 'å', b: 'ƀ', c: 'ç', d: 'đ', e: 'é', f: 'ƒ', g: 'ĝ', h: 'ĥ', i: 'î', j: 'ĵ', k: 'ķ', l: 'ļ', m: 'ɱ',
  n: 'ñ', o: 'ö', p: 'þ', q: 'ǫ', r: 'ŕ', s: 'š', t: 'ţ', u: 'û', v: 'ṽ', w: 'ŵ', x: 'ẋ', y: 'ý', z: 'ž',
  A: 'Å', B: 'Ɓ', C: 'Ç', D: 'Đ', E: 'É', F: 'Ƒ', G: 'Ĝ', H: 'Ĥ', I: 'Î', J: 'Ĵ', K: 'Ķ', L: 'Ļ', M: 'Ṁ',
  N: 'Ñ', O: 'Ö', P: 'Þ', Q: 'Ǫ', R: 'Ŕ', S: 'Š', T: 'Ţ', U: 'Û', V: 'Ṽ', W: 'Ŵ', X: 'Ẋ', Y: 'Ý', Z: 'Ž',
}
const PAD = ['ļö', 'ŕéɱ', 'îþšûɱ', 'đöļ', 'šîţ', 'åɱéţ']

/** Every Latin letter replaced by its accented look-alike; nothing added. */
export function accent(text: string): string {
  return [...text].map((ch) => LOOK[ch] ?? ch).join('')
}

/** Short pseudo-words to append so text of `length` characters grows to at least 40% longer. */
export function padding(length: number, have = length): string {
  const want = Math.ceil(length * 1.4)
  let out = ''
  for (let i = 0; have + out.length < want; i++) out += ' ' + PAD[i % PAD.length]
  return out
}

/** A label in the pseudo-language: accented, and at least 40% longer (in characters). */
export function pseudo(text: string): string {
  if (!/[A-Za-z]/.test(text)) return text
  return accent(text) + padding(text.length)
}

const tr = (v: string | undefined) => (v === undefined ? v : pseudo(v))
const trs = (v: string[] | undefined) => v?.map(pseudo)

/**
 * Every frame redrawn in the pseudo-language. Only words a translator would
 * change are rewritten: values in fields, titles, captions, labels, notes,
 * lane names and grid headings. Ids, numbers and table row and column names
 * (block ids are made from them) stay as they are.
 */
export function pseudoFrames(frames: Frame[]): Frame[] {
  return frames.map((f) => {
    const g = structuredClone(f) as Frame
    for (const b of Object.values(g.blocks)) {
      for (const x of b.fields) if (typeof x.value === 'string' && !x.ref) x.value = pseudo(x.value)
      b.caption = tr(b.caption)
      b.under = tr(b.under)
    }
    for (const s of g.structures) {
      s.title = tr(s.title)
      s.lanes = trs(s.lanes)
      s.colHeads = trs(s.colHeads)
      if (s.kind === 'grid') s.rows = trs(s.rows)
      for (const g2 of s.ranges ?? []) g2.label = tr(g2.label)
      for (const g2 of s.regions ?? []) g2.label = tr(g2.label)
      for (const x of [...(s.space?.signals ?? []), ...(s.space?.spans ?? []), ...(s.space?.moments ?? []), ...(s.ring?.arcs ?? [])]) x.label = tr(x.label)
      for (const x of s.space?.states ?? []) x.text = pseudo(x.text)
      if (s.ring?.centre) s.ring.centre = s.ring.centre.map(pseudo)
      for (const e of Object.values(s.edgeStyle ?? {})) e.label = tr(e.label)
    }
    for (const p of g.pointers) p.label = tr(p.label)
    for (const l of Object.values(g.links)) l.label = tr(l.label)
    if (g.note) {
      g.note.title = pseudo(g.note.title)
      g.note.text = tr(g.note.text)
      g.note.result = tr(g.note.result)
    }
    return g
  })
}
