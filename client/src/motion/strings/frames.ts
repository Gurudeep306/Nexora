/*
  Nexora Motion, strings and languages: from a string or a language to the
  steps a reader watches. A frame says what is on the stage; StringsStage
  draws it and plays the change.
*/
import type { Lesson } from '../model.ts'
import { claim, LAWS, lawDifference, lawRows, type Law, type LawId, type LawRow, type Sets } from './laws.ts'
import { cut, growRows, GROWS, layer, orderOf, partsOf, powerRows, products, READINGS, setOf, show, showSet, type Grow, type Lengths, type Part, type Reading } from './rules.ts'

/** The longest strings listed by the language figure, and the last length on the powers line. */
export const LAYERS = 4
export const LINE = 11

export interface Chip {
  s: string
  /** The same string is already on the stage. */
  again?: boolean
}
export type Picture =
  | { kind: 'language'; rows: { words: string[]; more?: boolean }[]; reading?: Reading }
  | { kind: 'parts'; word: string; part: Part; window?: { k: number; from: number; to: number }; rows: { k: number; chips: Chip[] }[]; eps: boolean }
  | { kind: 'join'; a: string[]; b: string[]; rows: number; again: boolean[][]; result?: string[] }
  | { kind: 'dials'; i: number; j: number; show: 1 | 2 | 3 | 4 }
  | { kind: 'cut'; word: string; pieces: string[]; laid: string[]; gone?: string; stuckAt?: number; dead: number[]; verdict?: 'in' | 'out' }
  | { kind: 'powers'; rows: { k: number; on: boolean[]; fresh: boolean[] }[]; total: number; same?: [number, number] }
  | { kind: 'laws'; rows: LawRow[]; on: number; verdict?: 'equal' | 'differ'; witness?: { word: string; left: boolean } }
  | { kind: 'grow'; rows: { s: string; ok: boolean }[][]; on: number }
  | { kind: 'choose'; word: string; rows: { chips: Chip[] }[]; on: number }

export interface StringsFrame {
  title: string
  text?: string
  result?: string
  pic: Picture
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sup = (n: number) => [...String(n)].map((c) => SUP[+c]).join('')

/* ── Which strings are in the language? ── */
export function languageFrames(reading: Reading): StringsFrame[] {
  const all = Array.from({ length: LAYERS + 1 }, (_, k) => layer(k))
  const rows = (n: number) => all.slice(0, n).map((words) => ({ words }))
  const r = READINGS[reading]
  const members = all.flat().filter(r.has)
  return [
    ...all.map((words, k): StringsFrame => ({
      title: k ? `Length ${k}` : 'Length 0',
      text: k ? `Put a or b after every string of length ${k - 1}. The number doubles: 2${sup(k)} = ${words.length}.` : 'One string has no symbols at all. Its name is ε, the empty string.',
      pic: { kind: 'language', rows: rows(k + 1) },
    })),
    {
      title: 'A language picks some of them',
      text: `This one takes ${r.says}. Of these ${all.flat().length} strings it keeps ${members.length}. Longer strings follow the same rule.`,
      pic: { kind: 'language', rows: rows(all.length), reading },
    },
  ]
}

/* ── Substrings, prefixes, suffixes ── */
export function partsFrames(word: string, part: Part): StringsFrame[] {
  const n = word.length
  const [one, many] = [{ substrings: 'substring', prefixes: 'prefix', suffixes: 'suffix' }[part], part]
  const seen = new Set<string>()
  const rows: { k: number; chips: Chip[] }[] = []
  const out: StringsFrame[] = []
  let places = 0
  for (let k = 1; k <= n; k++) {
    const got = partsOf(word, part, k)
    const chips = got.map(({ s }) => {
      const again = seen.has(s)
      seen.add(s)
      return again ? { s, again } : { s }
    })
    rows.push({ k, chips })
    places += got.length
    const twice = chips.filter((c) => c.again).length
    out.push({
      title: `Length ${k}: ${part === 'substrings' ? plural(got.length, one, many) : got[0].s}`,
      text:
        part !== 'substrings'
          ? `The window must ${part === 'prefixes' ? 'start at the first' : 'end at the last'} symbol, so this length gives one ${one}.`
          : `The window starts at ${got.length === 1 ? 'one place' : `${got.length} places`}: ${n} − ${k} + 1 = ${got.length}.${twice ? ` ${twice === 1 ? 'One is' : `${twice} are`} already listed.` : ''}`,
      pic: { kind: 'parts', word, part, window: { k, from: got[0].at, to: got[got.length - 1].at }, rows: rows.map((r) => ({ ...r })), eps: false },
    })
  }
  const sum = rows.map((r) => r.chips.length)
  out.push({
    title: `Add ε: ${plural(seen.size + 1, `different ${one}`, `different ${many}`)}`,
    text:
      part === 'substrings'
        ? `${n > 1 ? `${sum.join(' + ')} = ${places}` : '1'} by place${seen.size < places ? `, but only ${seen.size} different` : ''}. Then one more for the empty string.`
        : `${plural(n, 'length')}, and the empty string: ${n} + 1 = ${n + 1}.`,
    pic: { kind: 'parts', word, part, rows, eps: true },
  })
  return out
}

/* ── Joining two languages ── */
export function joinFrames(a: string[], b: string[]): StringsFrame[] {
  const grid = products(a, b)
  const seen = new Set<string>()
  const again = grid.map((row) =>
    row.map((w) => {
      const old = seen.has(w)
      seen.add(w)
      return old
    }),
  )
  const base = { kind: 'join' as const, a, b, again }
  const out: StringsFrame[] = [
    {
      title: 'One string from each side',
      text: 'A string of the product is a string from the first set, followed by one from the second. So every row meets every column.',
      pic: { ...base, rows: 0 },
    },
  ]
  if (!a.length || !b.length) {
    out.push({
      title: 'No pair can be made',
      text: `${!a.length && !b.length ? 'Both sets are' : `The ${!a.length ? 'first' : 'second'} set is`} empty, so there is nothing to pick from it. Without both halves there is no string.`,
      result: 'The product is ∅.',
      pic: { ...base, rows: a.length, result: [] },
    })
    return out
  }
  a.forEach((x, i) => {
    const twice = again[i].filter(Boolean).length
    out.push({
      title: `The row of ${show(x)}`,
      text: `${x ? `Write ${x} in front of every string on the right.` : 'ε adds nothing, so every string on the right comes back unchanged.'}${twice ? ` ${plural(twice, 'string is', 'strings are')} here already, and a set keeps one copy.` : ''}`,
      pic: { ...base, rows: i + 1 },
    })
  })
  const result = setOf(grid.flat())
  const pairs = a.length * b.length
  out.push({
    title: `${plural(result.length, 'string')} in the product`,
    text: result.length < pairs ? `${a.length} × ${b.length} = ${pairs} pairs, but only ${result.length} different strings.` : `${a.length} × ${b.length} = ${plural(pairs, 'pair')}, all different.`,
    pic: { ...base, rows: a.length, result },
  })
  return out
}

/* ── aⁿ and bⁿ, joined ── */
export function dialsFrames(i: number, j: number): StringsFrame[] {
  const w = 'a'.repeat(i) + 'b'.repeat(j)
  return [
    { title: `First set: choose n = ${i}`, text: `That gives ${show('a'.repeat(i))} from {aⁿ}.`, pic: { kind: 'dials', i, j, show: 1 } },
    { title: `Second set: choose again, n = ${j}`, text: `That gives ${show('b'.repeat(j))} from {bⁿ}. This n belongs to the second set only. It does not know what the first one was.`, pic: { kind: 'dials', i, j, show: 2 } },
    {
      title: `Joined: ${show(w)}`,
      text: i === j ? 'The two numbers happen to be equal, so this string is on the diagonal. Turn one dial and it leaves.' : `It is in the product, but it is not of the form aⁿbⁿ. It has ${i} of a and ${j} of b.`,
      pic: { kind: 'dials', i, j, show: 3 },
    },
    { title: 'Every pair is allowed', text: 'The product fills the whole square. {aⁿbⁿ} is only the diagonal.', result: 'So the product is a*b*.', pic: { kind: 'dials', i, j, show: 4 } },
  ]
}

/* ── Is the string in L*? ── */
export function cutFrames(word: string, pieces: string[]): StringsFrame[] {
  const { ok, moves } = cut(word, pieces)
  const base = { kind: 'cut' as const, word, pieces }
  const out: StringsFrame[] = [{ title: 'Start at the left', text: `Cover the string with pieces from ${showSet(pieces)}, with no gap and no overlap.`, pic: { ...base, laid: [], dead: [] } }]
  const dead: number[] = []
  moves.forEach((m) => {
    if (m.kind === 'place') {
      const p = m.laid[m.laid.length - 1]
      const at = m.laid.join('').length - p.length
      const others = pieces.filter((x) => x !== p && word.startsWith(x, at))
      const open = others.filter((x) => !dead.includes(at + x.length))
      out.push({
        title: `Lay ${p}`,
        text: open.length ? `${open.join(' and ')} would fit here too. Remember that, in case this one fails.` : others.length ? `${others.join(' and ')} fits too, but it leads to a place that already failed.` : 'No other piece fits here, so there is no choice.',
        pic: { ...base, laid: m.laid, dead: [...dead] },
      })
    } else {
      const rest = word.slice(m.at)
      dead.push(m.at)
      const why = m.tried.length ? `The rest is ${rest}. Every piece that fits there has failed.` : `The rest is ${rest}. No piece fits there.`
      out.push({
        title: 'Stuck',
        text: m.removed ? `${why} Mark the place as dead and take ${m.removed} back.` : `${why} There is nothing left to take back.`,
        pic: { ...base, laid: m.laid, gone: m.removed ?? undefined, stuckAt: m.at, dead: [...dead] },
      })
    }
  })
  const last = moves.filter((m) => m.kind === 'place').at(-1)
  out.push(
    ok
      ? { title: 'The pieces cover it', text: `${word} = ${last!.laid.join(' · ')}.`, result: 'It is in L*.', pic: { ...base, laid: last!.laid, dead: [...dead], verdict: 'in' } }
      : { title: 'Every way of cutting fails', text: 'One good cut would be enough. Here every one ends at a dead place.', result: 'It is not in L*.', pic: { ...base, laid: [], dead: [...dead], verdict: 'out' } },
  )
  return out
}

/* ── L⁰, L¹, L², … ── */
export function describeLengths(l: Lengths): string {
  const zero = (n: number) => (n === 1 ? '0' : `0${sup(n)}`)
  const some = l.every ? [0, 1, 2].map((t) => zero(l.first + t * l.every)) : [zero(l.first)]
  return `{${[...(l.eps ? ['ε'] : []), ...some, ...(l.every ? ['…'] : [])].join(', ')}}`
}

export function powersFrames(l: Lengths): StringsFrame[] {
  const order = orderOf(l)
  const count = order === null ? 5 : order + 2
  const rows = powerRows(l, LINE, count)
  const pics = rows.map((on, k) => ({ k, on, fresh: on.map((v, n) => v && !(k > 0 && rows[k - 1][n])) }))
  const upTo = (k: number, extra: Partial<Extract<Picture, { kind: 'powers' }>> = {}): Picture => ({ kind: 'powers', rows: pics.slice(0, k + 1), total: count, ...extra })
  const lengths = (f: boolean[]) => f.flatMap((v, n) => (v ? [n] : []))
  // Sentences: a language with no longest string always shows that it goes on.
  const list = (ns: number[]) => (l.every ? `${ns.slice(0, 3).join(', ')}, …` : `${ns.join(' and ')}.`)
  const out: StringsFrame[] = rows.map((_, k) => {
    const news = lengths(pics[k].fresh)
    if (k === 0) return { title: 'L⁰ is {ε}', text: 'Join no strings at all and you have ε. This is true for every L.', pic: upTo(0) }
    if (k === 1) return { title: 'L¹ is L itself', text: `A dot at n means that 0ⁿ is in the set. Here: ${list(lengths(rows[1]))}`, pic: upTo(1) }
    if (order !== null && k === order + 1) return { title: `L${sup(k)} adds nothing`, text: `Every length was already in L${sup(order)}. From here on all powers are equal.`, result: `The powers settle at k = ${order}.`, pic: upTo(k, { same: [order, k] }) }
    return { title: `L${sup(k)}: one more piece`, text: `Add a length of L to each length of L${sup(k - 1)}.${news.length ? ` New: ${list(news)}` : ''}${l.eps ? '' : ` The shortest is now ${k * l.first}.`}`, pic: upTo(k) }
  })
  if (order === null)
    out.push({
      title: 'The powers never settle',
      text: l.eps ? `Lᵏ reaches length ${l.first === 1 ? 'k' : `${l.first}k`} and stops. The next power goes further, so two in a row are never equal.` : `The shortest string gets longer every time: ${l.first === 1 ? 'k' : `${l.first}k`} symbols in Lᵏ. Without ε nothing short survives.`,
      result: 'No k works.',
      pic: upTo(count - 1),
    })
  return out
}

/* ── Is it a law, or only sometimes true? ── */
export function lawFrames(id: LawId, sets: Sets): StringsFrame[] {
  const law: Law = LAWS[id]
  const rows = lawRows(id, sets)
  const diff = lawDifference(id, sets)
  const say = (r: LawRow) => (r.words.length ? `${r.more ? 'It never ends; the short strings are shown.' : `${plural(r.words.length, 'string')}.`}` : 'No string at all.')
  const out: StringsFrame[] = rows.map((r, i) => ({
    title: `${r.side === 'left' ? 'Left' : 'Right'} side: ${r.name}`,
    text: `${r.whole ? `This is the whole ${r.side} side.` : 'Work from the inside.'} ${say(r)}`,
    pic: { kind: 'laws', rows, on: i + 1 },
  }))
  const done = { kind: 'laws' as const, rows, on: rows.length }
  out.push(
    diff
      ? { title: 'The sides differ', text: `${show(diff.word)} is only on the ${diff.left ? 'left' : 'right'}. One such string is enough: ${claim(id)} is not a law.`, result: 'Not a law.', pic: { ...done, verdict: 'differ', witness: diff } }
      : law.why
        ? { title: 'The same strings on both sides', text: `${law.why} So it holds for every choice of sets.`, result: 'A law.', pic: { ...done, verdict: 'equal' } }
        : { title: 'Equal here, but not a law', text: 'These sets happen to agree. That proves nothing: other sets break the claim. Press “Break it”.', result: 'Not a law.', pic: { ...done, verdict: 'equal' } },
  )
  return out
}

/* ── Keep it or leave it: subsequences ── */
export function chooseFrames(word: string): StringsFrame[] {
  const seen = new Set([''])
  const rows: { chips: Chip[] }[] = [{ chips: [{ s: '' }] }]
  let all = ['']
  for (const c of word) {
    const next = all.map((w) => w + c)
    rows.push({ chips: next.map((s) => {
      const again = seen.has(s)
      seen.add(s)
      return again ? { s, again } : { s }
    }) })
    all = [...all, ...next]
  }
  const out: StringsFrame[] = rows.map((r, k) => {
    const twice = r.chips.filter((c) => c.again).length
    return k === 0
      ? { title: 'Nothing chosen yet', text: 'Before the first symbol there is one choice: ε.', pic: { kind: 'choose', word, rows, on: 0 } }
      : { title: `Symbol ${k}: leave ${word[k - 1]}, or keep it`, text: `Leave it: everything above stays. Keep it: ${word[k - 1]} goes behind each of the ${2 ** (k - 1)} above. The number doubles to ${2 ** k}.${twice ? ` ${twice === 1 ? 'One is' : `${twice} are`} already listed.` : ''}`, pic: { kind: 'choose', word, rows, on: k } }
  })
  const n = word.length
  out.push({ title: plural(seen.size, 'different subsequence'), text: seen.size === 2 ** n ? `All symbols differ, so all 2${sup(n)} = ${2 ** n} choices give different strings.` : `2${sup(n)} = ${2 ** n} choices, but a repeated symbol lets two choices write the same string.`, pic: { kind: 'choose', word, rows, on: n } })
  return out
}

/* ── Grow the good strings only ── */
export function growFrames(id: Grow): StringsFrame[] {
  const g = GROWS[id]
  const rows = growRows(id)
  const good = rows.map((r) => r.filter((w) => w.ok).length)
  const out: StringsFrame[] = rows.map((r, n) => ({
    title: n ? `Length ${n}: ${good[n]} good` : 'Length 0: only ε',
    text: n ? `Put each symbol behind the ${good[n - 1]} above.${r.length > good[n] ? ` ${r.length - good[n]} of ${r.length} ${r.length - good[n] === 1 ? 'breaks' : 'break'} the rule and never ${r.length - good[n] === 1 ? 'grows' : 'grow'} again.` : ' All are good.'}` : 'One string, and it breaks no rule.',
    pic: { kind: 'grow', rows, on: n },
  }))
  out.push({ title: `The counts: ${good.join(', ')}, …`, text: g.how, result: `${g.rule}.`, pic: { kind: 'grow', rows, on: rows.length - 1 } })
  return out
}

/** The Figure shell's side of a list of frames: the sentences, with no structures of its own to draw. */
export const asLesson = (title: string, frames: StringsFrame[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})
