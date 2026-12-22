/*
  Nexora Motion, matching: from the rules to the steps a student watches. One
  function per figure; each step has a title that names the move and a text
  that gives the reason.
*/
import type { Arc, Card, Cell, MatchFrame, Part, Picture, Tone } from './picture.ts'
import {
  balanced, blocksOf, brokenStep, classes, combine, condition, cut, ending, firstDifference, inSet, isContextFree, killer, pumped, relHas, relText,
  shapeOf, total, verdictOf, CURVE, leavesAfter, looseHas, renamedRegular, type Balance, type LengthSet, type Pair, type PrefixLanguage, type PumpLanguage, type Rel, type SetOp, type Split, type CurveSet, type Image,
} from './rules.ts'

const cellsOf = (word: string, tone: (i: number) => Cell['tone'] = () => undefined): Cell[] => [...word].map((ch, i) => ({ id: `s${i}`, ch, tone: tone(i) }))
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')
const many = (n: number, c: string) => `${n} ${c}${n === 1 ? '' : '’s'}`
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

/* ── One balance ────────────────────────────────────────────────────────── */

const jobText = (c: string, w: number) => (w === 0 ? `${c} changes nothing` : `each ${c} ${w > 0 ? 'adds' : 'takes away'} ${Math.abs(w)}`)

export function countFrames(b: Balance, word: string): MatchFrame[] {
  const jobs = b.syms.map((c, i) => jobText(c, b.weights[i])).join(', ')
  const out: MatchFrame[] = [{ title: 'The counter starts at 0', text: `The rule: ${jobs}. At the end we need ${condition(b)}.`, pic: { cells: cellsOf(word), walk: { heights: [0] } } }]
  const read = blocksOf(b.syms, word)
  if ('badAt' in read) {
    const i = read.badAt
    out.push({
      title: `${word[i]} comes after ${word[i - 1]}`,
      text: 'The blocks are out of order. The states alone notice this, before any counting.',
      result: 'Rejected.',
      pic: { cells: cellsOf(word, (k) => (k === i ? 'bad' : k < i ? 'read' : undefined)), walk: { heights: [0] } },
      stamp: { ok: false, text: 'Rejected' },
    })
    return out
  }
  const heights = [0]
  read.exps.forEach((n, k) => {
    if (!n) return
    const from = heights.length - 1
    const before = heights[from]
    for (let i = 0; i < n; i++) heights.push(heights[heights.length - 1] + b.weights[k])
    const after = heights[heights.length - 1]
    const crossed = before * after < 0
    out.push({
      title: `Read ${many(n, b.syms[k])}: ${signed(before)} → ${signed(after)}`,
      text: b.weights[k] === 0 ? 'This block is not counted, so the stack is left alone.' : crossed ? 'The counter passes 0. The stack empties, then fills again with marks of the other sign.' : Math.abs(after) > Math.abs(before) ? 'Push one mark for every step away from 0.' : 'Pop one mark for every step towards 0.',
      pic: { cells: cellsOf(word, (i) => (i < from ? 'read' : i < from + n ? 'now' : undefined)), walk: { heights: [...heights], from, tone: 'now' } },
    })
  })
  const end = total(b.weights, read.exps)
  const ok = balanced(b, read.exps)
  out.push({
    title: `The counter ends at ${signed(end)}`,
    text: `We need ${condition(b)}. ${b.op === '=' ? 'That means exactly 0.' : b.op === '≠' ? 'That means anything but 0.' : `That means ${b.op === '>' ? 'above' : 'below'} 0.`}`,
    result: `${ok ? 'Accepted' : 'Rejected'}. One counter was enough, so the language is context-free.`,
    pic: { cells: cellsOf(word, () => 'read'), walk: { heights, tone: ok ? 'ok' : 'bad' } },
    stamp: { ok, text: ok ? 'Accepted' : 'Rejected' },
  })
  return out
}

/* ── Which blocks are equal ─────────────────────────────────────────────── */

/** A string that shows the classes: each equal class gets its own size. */
export function sampleExps(n: number, pairs: Pair[]): number[] {
  const exps = Array.from({ length: n }, () => 1)
  let size = 3
  for (const g of classes(n, pairs)) if (g.length > 1) {
    for (const i of g) exps[i] = size
    size--
  }
  return exps
}

export function pairFrames(syms: string[], pairs: Pair[]): MatchFrame[] {
  const exps = sampleExps(syms.length, pairs)
  const word = syms.map((c, i) => c.repeat(exps[i])).join('')
  const start = exps.map((_, i) => exps.slice(0, i).reduce((s, x) => s + x, 0))
  const parts: Part[] = syms.map((_, i) => ({ from: start[i], to: start[i] + exps[i] - 1, text: String(exps[i]) }))
  const links = classes(syms.length, pairs).flatMap((g) => g.slice(1).map((b, i): Pair => [g[i], b]))
  const arcs = ([a, b]: Pair, tone: Tone): Arc[] => Array.from({ length: exps[a] }, (_, k) => ({ from: start[a] + exps[a] - 1 - k, to: start[b] + k, tone }))
  const pic = (done: Pair[], tone: Tone = 'ink', now?: Pair): Picture => ({ cells: cellsOf(word), parts, over: [...done.flatMap((p) => arcs(p, tone)), ...(now ? arcs(now, 'now') : [])] })

  const out: MatchFrame[] = [{ title: `Take the string ${word}`, text: links.length ? 'Blocks that must be equal get the same length. Now join every symbol to its partner.' : 'No block has to equal another one. Choose a condition above.', pic: pic([]) }]
  links.forEach((p, k) =>
    out.push({ title: `Join the ${syms[p[0]]}’s to the ${syms[p[1]]}’s`, text: `Push while reading the ${syms[p[0]]}’s, pop while reading the ${syms[p[1]]}’s. The last ${syms[p[0]]} meets the first ${syms[p[1]]}.`, pic: pic(links.slice(0, k), 'quiet', p) }),
  )
  const s = shapeOf(syms.length, pairs)
  const say: { title: string; text: string } =
    s.kind === 'three'
      ? { title: `${list(s.blocks.map((i) => `${syms[i]}’s`))} hang together`, text: `Popping for the ${syms[s.blocks[1]]}’s uses up the marks. Nothing is left on the stack to check the ${syms[s.blocks[2]]}’s.` }
      : s.kind === 'cross'
        ? { title: 'The arcs cross', text: `When the ${syms[s.pairs[0][1]]}’s arrive, the marks for the ${syms[s.pairs[1][0]]}’s lie on top. The marks we need are buried under them.` }
        : s.kind === 'nested'
          ? { title: 'The arcs are nested', text: 'The inner pair is pushed last and popped first. That is exactly how a stack works.' }
          : s.kind === 'side'
            ? { title: 'The arcs are side by side', text: 'The first pair has emptied the stack before the second pair starts.' }
            : s.kind === 'one'
              ? { title: 'One pair only', text: 'One stack checks one pair. The other blocks may have any length.' }
              : { title: 'Nothing to match', text: 'Only the order of the blocks matters, and a finite automaton checks that.' }
  const ok = isContextFree(s)
  const verdict = s.kind === 'free' ? 'Regular, so also context-free' : ok ? 'Context-free' : 'Not context-free'
  out.push({ ...say, result: `${verdict}.`, pic: pic(links, ok ? 'ink' : 'bad'), stamp: { ok, text: verdict } })
  return out
}

/* ── Three counts, one stack ────────────────────────────────────────────── */

export type Check = 'ab' | 'bc' | 'ac'
export const CHECK_JOBS: Record<Check, number[]> = { ab: [1, -1, 0], bc: [0, 1, -1], ac: [1, 0, -1] }

/** A PDA that checks one pair of aⁿbⁿcⁿ, run on a string, and what the language says. */
export function threeFrames(check: Check, word: string): MatchFrame[] {
  const syms = ['a', 'b', 'c']
  const jobs = CHECK_JOBS[check]
  const free = syms[jobs.indexOf(0)]
  const read = blocksOf(syms, word)
  const out: MatchFrame[] = [{ title: 'The stack is empty', text: `This PDA uses its stack to compare the ${check[0]}’s with the ${check[1]}’s.`, pic: { cells: cellsOf(word), stack: { items: [] } } }]
  if ('badAt' in read) {
    const i = read.badAt
    out.push({ title: `${word[i]} comes after ${word[i - 1]}`, text: 'The blocks are out of order. The states notice this without the stack.', result: 'Rejected, and rightly.', pic: { cells: cellsOf(word, (k) => (k === i ? 'bad' : k < i ? 'read' : undefined)), stack: { items: [] } }, stamp: { ok: false, text: 'Rejected' } })
    return out
  }
  const items: string[] = []
  let at = 0
  for (let k = 0; k < 3; k++) {
    const n = read.exps[k]
    const c = syms[k]
    const cells = cellsOf(word, (i) => (i < at ? 'read' : i < at + n ? 'now' : undefined))
    at += n
    if (jobs[k] > 0) {
      for (let i = 0; i < n; i++) items.push(c)
      out.push({ title: n ? `Push ${many(n, c)}` : `There are no ${c}’s`, text: `The stack now holds the number of ${c}’s.`, pic: { cells, stack: { items: [...items], tone: 'now' } } })
    } else if (jobs[k] < 0) {
      const short = n > items.length
      const pops = Math.min(n, items.length)
      items.length -= pops
      const left = items.length
      out.push({
        title: n ? `Pop one for each ${c}` : `There are no ${c}’s`,
        text: short ? `The stack is empty before the ${c}’s are over. There are too many ${c}’s.` : left ? `${many(left, check[0])} still on the stack: too few ${c}’s.` : `The stack is empty, so the two counts are equal. The number itself is gone.`,
        pic: { cells, stack: { items: [...items], tone: 'now' } },
      })
      if (short || left) {
        out.push({ title: 'The pair does not match', text: 'This string is not in the language, and the PDA sees it.', result: 'Rejected, and rightly.', pic: { cells: cellsOf(word, () => 'read'), stack: { items: [...items] } }, stamp: { ok: false, text: 'Rejected' } })
        return out
      }
    } else {
      out.push({ title: n ? `Read ${many(n, c)}: no check is possible` : `There are no ${c}’s`, text: k === 2 ? `The stack is empty. It cannot say how many ${c}’s should come.` : k === 0 ? `The stack is kept for the ${check[0]}’s and the ${check[1]}’s. So the ${c}’s go past unchecked.` : `Popping here would destroy the count that the ${check[1]}’s need. So the ${c}’s go past unchecked.`, pic: { cells, stack: { items: [...items] } } })
    }
  }
  const right = read.exps[0] === read.exps[1] && read.exps[1] === read.exps[2]
  out.push({
    title: 'This PDA accepts',
    text: right ? `The string is in the language. Change the number of ${free}’s and run it again.` : `But the string is not in the language: it has ${list(syms.map((c, i) => many(read.exps[i], c)))}.`,
    result: right ? 'Right this time, by luck.' : `Wrong: the ${free}’s were never checked.`,
    pic: { cells: cellsOf(word, () => 'read'), stack: { items: [] } },
    stamp: { ok: right, text: right ? 'Accepted' : 'Accepted by mistake' },
  })
  return out
}

/* ── Copy, reverse, not a copy ──────────────────────────────────────────── */

export type Mirror = 'reverse' | 'copy' | 'differ'

export function mirrorFrames(mode: Mirror, word: string): MatchFrame[] {
  const n = word.length
  const h = n / 2
  const cells = (tone?: (i: number) => Cell['tone']) => cellsOf(word, tone)
  const halves: Part[] = n && n % 2 === 0 ? [{ from: 0, to: h - 1, text: mode === 'reverse' ? 'w' : '1st' }, { from: h, to: n - 1, text: mode === 'reverse' ? 'wᴿ' : '2nd' }] : []
  if (n % 2 || !n) {
    const inIt = mode === 'differ' ? n % 2 === 1 : n === 0
    return [
      { title: n ? 'Count the symbols' : 'The string is empty', text: n ? `${n} is odd, so the string cannot be cut into two equal halves.` : 'Both halves are empty, so they match.', pic: { cells: cells(), stack: { items: [] } } },
      { title: inIt ? 'In the language' : 'Not in the language', text: n ? 'The states can notice an odd length. No stack is needed.' : 'There is nothing to compare.', result: inIt ? 'Accepted.' : 'Rejected.', pic: { cells: cells(() => 'read'), stack: { items: [] } }, stamp: { ok: inIt, text: inIt ? 'Accepted' : 'Rejected' } },
    ]
  }
  const stack = [...word.slice(0, h)]
  if (mode === 'reverse') {
    const out: MatchFrame[] = [
      { title: 'Two halves', text: 'The second half must be the first half read backwards.', pic: { cells: cells(), parts: halves, stack: { items: [] } } },
      { title: 'Push the first half', text: 'The PDA guesses where the middle is. The last symbol pushed is on top.', pic: { cells: cells((i) => (i < h ? 'now' : undefined)), parts: halves, stack: { items: [...stack], tone: 'now' } } },
    ]
    const arcs: Arc[] = []
    for (let k = 0; k < h; k++) {
      const top = stack[stack.length - 1]
      const i = h + k
      const ok = top === word[i]
      const pic = (items: string[], tone: Tone): Picture => ({ cells: cells((j) => (j === i ? (ok ? 'now' : 'bad') : j < i ? 'read' : undefined)), over: [...arcs, { from: h - 1 - k, to: i, tone }], parts: halves, stack: { items } })
      if (!ok) {
        out.push({ title: `Read ${word[i]}, but the top is ${top}`, text: 'These two are partners and they differ. No other middle is possible.', result: 'Rejected.', pic: pic([...stack], 'bad'), stamp: { ok: false, text: 'Rejected' } })
        return out
      }
      stack.pop()
      out.push({ title: `Read ${word[i]}, pop ${top}`, text: k ? 'The next partner is on top again.' : 'The last symbol of w is the first one we need. It is on top.', pic: pic([...stack], 'now') })
      arcs.push({ from: h - 1 - k, to: i, tone: 'quiet' })
    }
    out.push({ title: 'The stack is empty', text: 'Every arc closes inside the one before it. The order of the stack is the order we need.', result: 'Accepted. Reverse is context-free.', pic: { cells: cells(() => 'read'), over: arcs.map((a) => ({ ...a, tone: 'ink' as const })), parts: halves, stack: { items: [] } }, stamp: { ok: true, text: 'Accepted' } })
    return out
  }
  const d = firstDifference(word)
  if (mode === 'copy') {
    const arcs = (tone: Tone): Arc[] => Array.from({ length: h }, (_, i) => ({ from: i, to: h + i, tone }))
    return [
      { title: 'Two halves', text: 'The second half must repeat the first half, in the same order.', pic: { cells: cells(), parts: halves, stack: { items: [] } } },
      { title: 'Push the first half', text: `The first symbol, ${word[0]}, is now at the bottom.`, pic: { cells: cells((i) => (i < h ? 'now' : undefined)), parts: halves, stack: { items: [...stack], tone: 'now' } } },
      { title: 'The partner we need is at the bottom', text: h > 1 ? `The first symbol of the second half must be compared with symbol 1. The stack offers symbol ${h}. To reach symbol 1 we must throw the rest away.` : 'With one symbol, top and bottom are the same. Try a longer string.', pic: { cells: cells((i) => (i < h ? 'read' : i === h ? 'now' : undefined)), over: [{ from: 0, to: h, tone: 'now' }], parts: halves, stack: { items: [...stack], hot: 0 } } },
      { title: h > 1 ? 'Every arc crosses every other arc' : 'One arc has nothing to cross', text: 'The first one in is needed first. A stack gives the last one in first.', result: `Not context-free. ${d < 0 ? 'This string is a copy' : 'This string is not a copy'}, but no PDA can check that for every string.`, pic: { cells: cells(), over: arcs('bad'), parts: halves, stack: { items: [...stack] } }, stamp: { ok: false, text: 'Not context-free' } },
    ]
  }
  if (d < 0) {
    return [
      { title: 'Look for one difference', text: 'Compare each symbol with the same place in the other half.', pic: { cells: cells(), parts: halves, stack: { items: [] } } },
      { title: 'There is none', text: 'Every guess of the PDA fails, so the string is a copy.', result: 'Rejected.', pic: { cells: cells(() => 'read'), over: Array.from({ length: h }, (_, i) => ({ from: i, to: h + i, tone: 'quiet' as const })), parts: halves, stack: { items: [] } }, stamp: { ok: false, text: 'Rejected' } },
    ]
  }
  const mid = 2 * d + 1
  const hot = (i: number) => (i === d || i === h + d ? 'ink' : undefined)
  const pieces: Part[] = [{ from: 0, to: mid - 1, text: 'P' }, { from: mid, to: n - 1, text: 'Q' }]
  const arms: Arc[] = [...Array.from({ length: d }, (_, k) => ({ from: d - 1 - k, to: d + 1 + k, tone: 'now' as const })), ...Array.from({ length: h - 1 - d }, (_, k) => ({ from: h + d - 1 - k, to: h + d + 1 + k, tone: 'now' as const }))]
  return [
    { title: 'Look for one difference', text: 'To be “not a copy”, the halves need to differ in only one place.', pic: { cells: cells(), parts: halves, stack: { items: [] } } },
    { title: `Place ${d + 1} differs: ${word[d]} and ${word[h + d]}`, text: 'A PDA may guess this place. It does not have to compare the rest.', pic: { cells: cells(hot), over: [{ from: d, to: h + d, tone: 'now' }], parts: halves, stack: { items: [] } } },
    { title: 'Now cut the string somewhere else', text: `Cut after ${mid} symbol${mid === 1 ? '' : 's'}. The two marked symbols are now the exact centres of two odd pieces, P and Q.`, pic: { cells: cells(hot), parts: pieces, stack: { items: [] } } },
    { title: 'Each piece needs only equal arms', text: 'Push for every symbol before the centre, pop for every symbol after it. These arcs never cross.', result: 'Accepted. “Not a copy” is context-free, although “copy” is not.', pic: { cells: cells(hot), over: arms.map((a) => ({ ...a, tone: 'ink' as const })), parts: pieces, stack: { items: [] } }, stamp: { ok: true, text: 'Accepted' } },
  ]
}

/* ── Lengths ────────────────────────────────────────────────────────────── */

const SET_NAME: Record<LengthSet, string> = { primes: 'primes', squares: 'squares', powers: 'powers of 2', steps: 'numbers 2, 5, 8, …' }
export const LINE_MAX = 32

export function lengthFrames(set: LengthSet, step: number): MatchFrame[] {
  const dots = Array.from({ length: LINE_MAX + 1 }, (_, n) => n).filter((n) => inSet(set, n))
  const gaps = (tone: Tone): Arc[] => dots.slice(1).map((n, i) => ({ from: dots[i], to: n, tone, label: String(n - dots[i]) }))
  const bad = brokenStep(set, step)
  const line = { max: LINE_MAX, dots }
  const out: MatchFrame[] = [
    { title: 'Mark the accepted lengths', text: `The string aⁿ is in the language when n is one of the ${SET_NAME[set]}. With one letter, only the length matters.`, pic: { line } },
    { title: 'Measure the gaps', text: set === 'steps' ? 'Every gap is 3. The pattern repeats for ever.' : set === 'primes' ? 'The gaps jump up and down, and some later gaps are as large as you like.' : 'The gaps keep growing.', pic: { line: { ...line, over: gaps('now') } } },
  ]
  if (bad === null) out.push({ title: `Try a step of ${step}`, text: `From every accepted length, adding ${step} lands on an accepted length.`, pic: { line: { ...line, over: gaps('quiet'), under: dots.filter((n) => n + step <= LINE_MAX).slice(0, 4).map((n) => ({ from: n, to: n + step, tone: 'now' as const })) } } })
  else out.push({ title: `Try a step of ${step}`, text: `${bad} is accepted, but ${bad} + ${step} = ${bad + step} is not. So the pattern does not repeat every ${step}.`, pic: { line: { ...line, over: gaps('quiet'), under: [{ from: bad, to: bad + step, tone: 'bad', label: `+${step}` }], hot: [bad + step] } } })
  if (set === 'steps') out.push({ title: 'The lengths settle into a loop', text: bad === null ? 'A DFA with a loop of 3 accepts them.' : 'A step of 3 works from every accepted length. A DFA with a loop of 3 accepts them.', result: 'Regular, so also context-free.', pic: { line: { ...line, over: gaps('ink') } }, stamp: { ok: true, text: 'Regular' } })
  else out.push({ title: 'No step ever works', text: 'A regular set over one letter must repeat with some fixed step from some point on. Over one letter, context-free means regular.', result: 'Not regular, so not context-free.', pic: { line: { ...line, over: gaps('bad') } }, stamp: { ok: false, text: 'Not context-free' } })
  return out
}

/* ── The pumping game ───────────────────────────────────────────────────── */

const NAMES = ['u', 'v', 'x', 'y', 'z']
function splitParts(word: string, s: Split, i = 1, tone?: Tone): Part[] {
  const w = cut(word, s)
  let at = 0
  return w.flatMap((part, k) => {
    const times = k === 1 || k === 3 ? i : 1
    const n = part.length * times
    if (!n) return []
    const p: Part = { from: at, to: at + n - 1, text: k % 2 && i !== 1 ? `${NAMES[k]}${i === 2 ? '²' : i === 3 ? '³' : '⁴'}` : NAMES[k], tone: k % 2 ? (tone ?? 'now') : 'quiet' }
    at += n
    return [p]
  })
}
/** The cells of u vⁱ x yⁱ z; the copies added by pumping get ids of their own, so they slide in. */
function pumpCells(word: string, s: Split, i: number): Cell[] {
  const w = cut(word, s)
  let base = 0
  return w.flatMap((part, k) => {
    const from = base
    base += part.length
    const times = k === 1 || k === 3 ? i : 1
    return Array.from({ length: times }, (_, t) => [...part].map((ch, j): Cell => ({ id: t ? `x${k}-${t}-${j}` : `s${from + j}`, ch, tone: k % 2 ? 'now' : undefined }))).flat()
  })
}
const tally = (w: string) => {
  const out: [string, number][] = []
  for (const c of w) if (out.length && out[out.length - 1][0] === c) out[out.length - 1][1]++
  else out.push([c, 1])
  return out.map(([c, n]) => many(n, c)).join(', ') || 'nothing'
}
const where = (word: string, s: Split) => {
  const letters = [...new Set(word.slice(s.at, s.at + s.v + s.x + s.y))]
  return letters.length === 1 ? `only ${letters[0]}’s` : `${list(letters)}`
}

/** Splits worth watching: the window at each block and each border. */
export function tour(l: PumpLanguage): Split[] {
  if (l.id === 'ab') return [{ at: 0, v: 1, x: 1, y: 1 }, { at: 5, v: 1, x: 1, y: 1 }, { at: 3, v: 1, x: 0, y: 1 }]
  const size = l.p
  const runs = [...l.word.matchAll(/(.)\1*/g)].map((m) => ({ at: m.index, n: m[0].length }))
  const window = (at: number): Split => ({ at, v: 1, x: size - 2, y: 1 })
  const out = runs.flatMap((r, b) => [...(runs.length < 4 ? [window(r.at + Math.floor((r.n - size) / 2))] : []), ...(runs[b + 1] ? [window(runs[b + 1].at - Math.ceil(size / 2))] : [])])
  return out
}

export function tourFrames(l: PumpLanguage): MatchFrame[] {
  const out: MatchFrame[] = [{ title: `You choose the string, for p = ${l.p}`, text: `The opponent marks a window of at most ${l.p} symbols and names its pieces v, x and y. You then choose how often v and y repeat.`, pic: { cells: cellsOf(l.word) } }]
  const halves = l.id === 'copy'
  for (const s of tour(l)) {
    const i = killer(l, s)
    // Twice shows the growth best; another number only where twice is not enough.
    const times = l.has(pumped(l.word, s, 2)) ? (i ?? 2) : 2
    const w = pumped(l.word, s, times)
    out.push({
      title: `Window on ${where(l.word, s)}`,
      text: i === null ? `Twice gives ${tally(w)}: still equal. Zero times and three times stay equal too.` : `${times ? `Repeat v and y ${times === 2 ? 'twice' : 'three times'}` : 'Remove v and y'}: ${tally(w)}. ${halves ? 'The two halves are no longer equal.' : l.id === 'square' ? 'The b’s are no longer the square of the a’s.' : 'A block outside the window did not change with it.'}`,
      pic: { cells: pumpCells(l.word, s, times), parts: splitParts(l.word, s, times) },
    })
  }
  out.push(
    l.contextFree
      ? { title: 'The opponent has a good split', text: 'v sits in one block and y in its partner, so both grow together. You cannot win.', result: 'No contradiction. The language is context-free.', pic: { cells: cellsOf(l.word), parts: splitParts(l.word, tour(l)[2]) }, stamp: { ok: true, text: 'Context-free' } }
      : { title: 'Every window fails', text: l.id === 'square' ? 'One more a would need many more b’s than a window can add.' : `A window of ${l.p} symbols reaches at most two neighbouring blocks. A block that must fit them is always left behind.`, result: 'You win for every split: not context-free.', pic: { cells: cellsOf(l.word) }, stamp: { ok: false, text: 'Not context-free' } },
  )
  return out
}

export function splitFrames(l: PumpLanguage, s: Split): MatchFrame[] {
  const bad = killer(l, s)
  const show = bad ?? 2
  const w = pumped(l.word, s, show)
  const [, v, , y] = cut(l.word, s)
  return [
    { title: `v = ${v || 'ε'} and y = ${y || 'ε'}`, text: `The window has ${s.v + s.x + s.y} of the ${l.p} symbols allowed.`, pic: { cells: pumpCells(l.word, s, 1), parts: splitParts(l.word, s) } },
    {
      title: show === 0 ? 'Remove v and y' : `Write v and y ${show === 2 ? 'twice' : show === 3 ? 'three times' : 'four times'}`,
      text: `The new string is ${w || 'ε'}, with ${tally(w)}.`,
      result: bad === null ? `Still in ${l.name}, and so is every other repeat. This split survives.` : `Not in ${l.name}. This split fails.`,
      pic: { cells: pumpCells(l.word, s, show), parts: splitParts(l.word, s, show) },
      stamp: { ok: bad === null, text: bad === null ? 'Survives' : 'Fails' },
    },
  ]
}

/* ── Why the lemma holds ────────────────────────────────────────────────── */

/** The letters of S → pRq and R → aRb | c, in the order p, a, c, b, q. */
export const TREE_LETTERS = 'pacbq'

export function treeFrames(i: number, letters = TREE_LETTERS): MatchFrame[] {
  const [p, a, c, b, q] = letters
  const yieldOf = (k: number) => [p, ...Array(k).fill(a), c, ...Array(k).fill(b), q] as string[]
  const once = yieldOf(1)
  const parts = (k: number): Part[] => {
    const w = [1, k, 1, k, 1]
    let at = 0
    return w.flatMap((n, j) => {
      if (!n) return []
      const part: Part = { from: at, to: at + n - 1, text: j % 2 && k > 1 ? `${NAMES[j]}${['', '', '²', '³', '⁴'][k]}` : NAMES[j], tone: j % 2 ? 'now' : 'quiet' }
      at += n
      return [part]
    })
  }
  const word = yieldOf(i).join('')
  return [
    { title: `A parse tree of ${letters}`, text: `The rules are S → ${p}R${q} and R → ${a}R${b} | ${c}. A long string needs a tall tree.`, pic: { tree: { yield: once, depth: 2 } } },
    { title: 'A tall tree repeats a variable', text: 'A path longer than the number of variables must use one of them twice. Here it is R.', pic: { tree: { yield: once, depth: 2, tone: 'path' } } },
    { title: 'The two R’s cut the string', text: 'Inside the lower R is x. Between the two R’s are v and y. Outside the upper R are u and z.', pic: { tree: { yield: once, depth: 2, tone: 'cut' }, parts: parts(1) } },
    {
      title: i === 0 ? 'Put the lower R in place of the upper one' : i === 1 ? 'One copy: the tree we started with' : `Paste the upper R into the lower one, ${i - 1 === 1 ? 'once' : i - 1 === 2 ? 'twice' : 'three times'}`,
      text: i === 0 ? 'v and y disappear together.' : 'An R may stand wherever an R stood, so the tree is still a legal tree. v and y always come in pairs.',
      result: `${word} is in the language, and so is every u vⁱ x yⁱ z.`,
      pic: { tree: { yield: yieldOf(i), depth: i + 1, tone: 'cut', fresh: Math.max(0, i - 1) }, parts: parts(i) },
    },
  ]
}

/* ── Closure ────────────────────────────────────────────────────────────── */

export type Closure = 'union' | 'concat' | 'star' | 'meet' | 'complement'

export function closureFrames(op: Closure): MatchFrame[] {
  const one: Card = { id: 'g1', title: 'L₁ = aⁿbⁿ', lines: ['S₁ → aS₁b | ε'], row: 1 }
  const two: Card = { id: 'g2', title: 'L₂ = bⁿcⁿ', lines: ['S₂ → bS₂c | ε'], row: 1 }
  if (op === 'meet') {
    const word = 'aabbcc'
    const cells = (tone?: Cell['tone']) => cellsOf(word, () => tone)
    const first: Arc[] = [{ from: 1, to: 2 }, { from: 0, to: 3 }]
    const second: Arc[] = [{ from: 3, to: 4 }, { from: 2, to: 5 }]
    const say = (a: Arc[], tone: Tone) => a.map((x) => ({ ...x, tone }))
    return [
      { title: 'Two context-free languages', text: 'L₁ asks for as many a’s as b’s. L₂ asks for as many b’s as c’s. Take a string that is in both.', pic: { cells: cells() } },
      { title: 'L₁ needs the stack', text: 'Push the a’s, pop them with the b’s. The arcs above the string are this stack.', pic: { cells: cells(), over: say(first, 'now') } },
      { title: 'L₂ needs the stack at the same time', text: 'The b’s must also be pushed, for the c’s. The arcs below are a second stack.', pic: { cells: cells(), over: say(first, 'quiet'), under: say(second, 'now') } },
      { title: 'A PDA has only one stack', text: 'On every b it would have to pop and push for two different counts. Together the conditions give aⁿbⁿcⁿ.', result: 'Not closed under intersection.', pic: { cells: cells(), over: say(first, 'bad'), under: say(second, 'bad') }, stamp: { ok: false, text: 'Not closed' } },
    ]
  }
  if (op === 'complement') {
    const a: Card = { id: 'a', title: 'context-free', lines: ['L₁', 'L₂'], row: 2 }
    const b: Card = { id: 'b', title: 'complement each', lines: ['L₁ᶜ', 'L₂ᶜ'], row: 1, uses: ['a'] }
    const c: Card = { id: 'c', title: 'union, then complement', lines: ['(L₁ᶜ ∪ L₂ᶜ)ᶜ = L₁ ∩ L₂'], row: 0, uses: ['b'] }
    return [
      { title: 'Suppose complement were safe', text: 'Start with any two context-free languages and see where that leads.', pic: { cards: [a] } },
      { title: 'Complement both', text: 'By our assumption, both complements are context-free.', pic: { cards: [a, { ...b, tone: 'now' }] } },
      { title: 'Unite them and complement again', text: 'Union is safe. By De Morgan, the result is the intersection of L₁ and L₂.', pic: { cards: [a, b, { ...c, tone: 'now' }] } },
      { title: 'But intersection is not safe', text: 'So the assumption was wrong.', result: 'Not closed under complement.', pic: { cards: [a, b, { ...c, tone: 'bad' }] }, stamp: { ok: false, text: 'Not closed' } },
    ]
  }
  const rule = { union: 'S → S₁ | S₂', concat: 'S → S₁S₂', star: 'S → S₁S | ε' }[op]
  const base = op === 'star' ? [one] : [one, two]
  const top: Card = { id: 's', title: { union: 'L₁ ∪ L₂', concat: 'L₁ · L₂', star: 'L₁*' }[op], lines: [rule], row: 0, uses: base.map((g) => g.id) }
  const sample = { union: 'aabb', concat: 'aabbbc', star: 'abaabb' }[op]
  const parts: Part[] = { union: [{ from: 0, to: 3, text: 'from S₁' }], concat: [{ from: 0, to: 3, text: 'from S₁' }, { from: 4, to: 5, text: 'from S₂' }], star: [{ from: 0, to: 1, text: 'from S₁' }, { from: 2, to: 5, text: 'from S₁' }] }[op]
  const arcs: Arc[] = { union: [[1, 2], [0, 3]], concat: [[1, 2], [0, 3], [4, 5]], star: [[0, 1], [3, 4], [2, 5]] }[op].map(([from, to]) => ({ from, to, tone: 'ink' as const }))
  return [
    { title: op === 'star' ? 'Start with one grammar' : 'Start with two grammars', text: op === 'star' ? 'Keep its rules as they are.' : 'Give them different variable names, so their rules cannot mix.', pic: { cards: base } },
    { title: `Add one rule: ${rule}`, text: { union: 'S chooses which grammar to use.', concat: 'S writes a string of L₁, then a string of L₂.', star: 'S writes a string of L₁ and starts again, or stops.' }[op], pic: { cards: [...base, { ...top, tone: 'now' }] } },
    { title: `Derive ${sample}`, text: { union: 'S chose S₁ here. A string of L₂ comes out the same way through S₂.', concat: 'The stack is empty after the first part, so the second part is free to use it.', star: 'Each part empties the stack before the next one starts.' }[op], result: `Closed under ${{ union: 'union', concat: 'concatenation', star: 'star' }[op]}.`, pic: { cards: [...base, top], cells: cellsOf(sample), over: arcs, parts }, stamp: { ok: true, text: 'Closed' } },
  ]
}

/* ── A PDA and a DFA in step ────────────────────────────────────────────── */

/** L is aⁿbⁿ; R is "an even number of a's". Each step also says which state the DFA is in. */
export function stepFrames(op: '∩' | '−', word: string): (MatchFrame & { state: 'even' | 'odd'; sym?: string; read: number })[] {
  const items: string[] = []
  let state: 'even' | 'odd' = 'even'
  let dead = ''
  const out: ReturnType<typeof stepFrames> = [{ title: 'Both machines start', text: 'The PDA has an empty stack. The DFA is in “even”.', pic: { stack: { items: [] } }, state, read: 0 }]
  for (let i = 0; i < word.length; i++) {
    const c = word[i]
    let pda: string
    if (c === 'a') {
      state = state === 'even' ? 'odd' : 'even'
      if (i && word[i - 1] === 'b') dead = 'an a came after a b'
      else items.push('a')
      pda = dead ? 'The PDA is stuck: an a came after a b.' : 'The PDA pushes.'
    } else if (items.length) {
      items.pop()
      pda = 'The PDA pops.'
    } else {
      dead = 'there is no a left for this b'
      pda = 'The PDA is stuck: there is no a left for this b.'
    }
    out.push({ title: `Both read ${c}`, text: `${pda} ${c === 'a' ? `The DFA moves to “${state}”.` : `The DFA stays in “${state}”.`}`, pic: { stack: { items: [...items], tone: 'now' } }, state, sym: c, read: i + 1 })
    if (dead) break
  }
  const inL = !dead && !items.length
  const inR = state === 'even'
  const ok = inL && (op === '∩' ? inR : !inR)
  out.push({
    title: dead || !inL ? 'The PDA says no' : `The PDA says yes, the DFA says ${inR ? 'yes' : 'no'}`,
    text: `${dead ? `The PDA got stuck: ${dead}.` : inL ? 'The stack is empty.' : 'The stack is not empty.'} ${op === '∩' ? 'For L ∩ R both must say yes.' : 'For L − R the PDA must say yes and the DFA no.'}`,
    result: `${ok ? 'Accepted' : 'Rejected'}. One stack and one more state were enough.`,
    pic: { stack: { items: [...items] } },
    state,
    read: out[out.length - 1].read,
    stamp: { ok, text: ok ? 'Accepted' : 'Rejected' },
  })
  return out
}

/* ── Two conditions overlap ─────────────────────────────────────────────── */

export const GRID = 7

export function overlapFrames(l: Rel, r: Rel, op: SetOp): MatchFrame[] {
  const A = (i: number, j: number) => relHas(l, i, j)
  const B = (i: number, j: number) => relHas(r, i, j)
  const R = (i: number, j: number) => combine(op, A(i, j), B(i, j))
  const v = verdictOf(R)
  const first: string[] = []
  for (let n = 0; n <= 12 && first.length < 4; n++) for (let i = n; i >= 0 && first.length < 4; i--) if (R(i, n - i)) first.push('a'.repeat(i) + 'b'.repeat(n - i) || 'ε')
  const what = { '∩': 'in both', '∪': 'in at least one', '−': 'in the first but not the second' }[op]
  const words = { empty: 'Empty, so regular', finite: 'Finite, so regular', regular: 'Regular', cfl: 'Context-free, not regular' }[v.kind]
  return [
    { title: `L₁: ${relText(l)}`, text: 'One square is one string aⁱbʲ. Its column is i and its row is j. The filled squares are in L₁.', pic: { grid: { size: GRID, at: (i, j) => (A(i, j) ? 'one' : 'none') } } },
    { title: `L₂: ${relText(r)}`, text: 'The outlined squares are in L₂.', pic: { grid: { size: GRID, at: (i, j) => (A(i, j) ? (B(i, j) ? 'both' : 'one') : B(i, j) ? 'two' : 'none') } } },
    {
      title: `L₁ ${op} L₂: keep what is ${what}`,
      text: v.kind === 'empty' ? 'No square is left.' : v.kind === 'finite' ? `Only ${list(v.words.slice(0, 4).map((w) => w || 'ε'))} ${v.words.length > 1 ? 'are' : 'is'} left.` : `The shortest strings are ${list(first)}. ${v.kind === 'cfl' ? 'i and j still depend on each other without end, so a stack is needed.' : 'No unbounded comparison of i and j is left.'}`,
      result: `${words}.`,
      pic: { grid: { size: GRID, at: (i, j) => (R(i, j) ? 'result' : A(i, j) || B(i, j) ? 'gone' : 'none') } },
      stamp: { ok: true, text: words },
    },
  ]
}

/* ── Straight or curved ─────────────────────────────────────────────────── */

export const CURVE_GRID = 10

const jump = ([di, dj]: [number, number]) => list([...(di ? [many(di, 'a')] : []), ...(dj ? [many(dj, 'b')] : [])])

export function curveFrames(set: CurveSet, step: [number, number]): MatchFrame[] {
  const { name, has, first, works } = CURVE[set]
  const out = leavesAfter(set, step)
  const spot = (t: number) => `${first[0] + t * step[0]}, ${first[1] + t * step[1]}`
  const grid = (hops: number): Picture => {
    const hopped = new Set(Array.from({ length: hops + 1 }, (_, t) => spot(t)))
    return { grid: { size: CURVE_GRID, at: (i, j) => (hops >= 0 && hopped.has(`${i}, ${j}`) ? (has(i, j) ? 'hop' : 'miss') : has(i, j) ? 'result' : 'none') } }
  }
  const frames: MatchFrame[] = [{ title: `All strings aⁱbʲ with ${name}`, text: 'One square is one string. Its column is i and its row is j. The filled squares are in the language.', pic: grid(-1) }]
  const last = out ?? 3
  for (let t = 1; t <= last; t++) {
    const gone = t === out
    frames.push({ title: `Add ${jump(step)}: now (${spot(t)})`, text: gone ? 'This pair is not in the language.' : 'Still in the language. Pumping adds the same piece again.', pic: grid(t) })
  }
  if (works)
    frames.push(
      out === null
        ? { title: 'This jump stays inside for ever', text: 'The set is built from equal steps, so one stack can follow it.', result: 'Context-free.', pic: grid(last), stamp: { ok: true, text: 'Context-free' } }
        : { title: 'This jump leaves the set', text: `But another one stays inside: add ${jump(works)}. The opponent would choose that one.`, result: 'Context-free. One jump that works is enough.', pic: grid(last), stamp: { ok: true, text: 'Context-free' } },
    )
  else frames.push({ title: 'No jump stays on a curve', text: 'Equal jumps run along a straight line. A line meets this curve in at most two squares, so every jump leaves it.', result: 'Not context-free.', pic: grid(last), stamp: { ok: false, text: 'Not context-free' } })
  return frames
}

/* ── What the pumping lemma cannot see ──────────────────────────────────── */

export function looseFrames(word: string): MatchFrame[] {
  if (!word || !looseHas(word))
    return [
      { title: word ? `You choose ${word}` : 'You choose the empty string', text: 'The string must be in L and at least p symbols long.', pic: { cells: cellsOf(word) } },
      { title: 'This string is not allowed', text: word ? 'It is not in L. After an a, the blocks of b, c and d must be equal.' : 'It is too short for any p.', result: 'Choose another one.', pic: { cells: cellsOf(word) }, stamp: { ok: false, text: 'Not a legal choice' } },
    ]
  const v = word[0]
  const s: Split = { at: 0, v: 1, x: 0, y: 0 }
  const a = v === 'a'
  return [
    { title: `You choose ${word}`, text: 'It is in L. Now the opponent cuts it.', pic: { cells: cellsOf(word) } },
    { title: `The opponent takes v = ${v}, and y is empty`, text: a ? 'The rest, with its equal blocks, is not touched.' : 'There is no a, so the other blocks may have any length.', pic: { cells: pumpCells(word, s, 1), parts: splitParts(word, s) } },
    { title: 'Write v twice', text: a ? `One more a. b, c and d are still equal, so ${pumped(word, s, 2)} is in L.` : `One more ${v}. Without an a, no block has to equal another.`, pic: { cells: pumpCells(word, s, 2), parts: splitParts(word, s, 2) } },
    { title: 'Remove v', text: a ? 'One a fewer. If none is left, any lengths are allowed.' : `One ${v} fewer. Still no condition to break.`, pic: { cells: pumpCells(word, s, 0), parts: splitParts(word, s, 0) } },
    { title: 'You never win this game', text: 'The same cut works for every string of L. So L passes the lemma, and the lemma says nothing about it.', pic: { cells: cellsOf(word) } },
    { title: 'A filter finds the truth', text: 'Keep only the strings with exactly one a: L ∩ ab*c*d* is abⁿcⁿdⁿ. That is three counts for one stack.', result: 'L is not context-free, although it passes the lemma.', pic: { cells: cellsOf('abbccdd', (i) => (i ? 'ink' : undefined)), over: [[2, 3], [1, 4]].map(([from, to]) => ({ from, to, tone: 'bad' as const })), under: [[4, 5], [3, 6]].map(([from, to]) => ({ from, to, tone: 'bad' as const })) }, stamp: { ok: false, text: 'Not context-free' } },
  ]
}

/* ── Deterministic languages ────────────────────────────────────────────── */

export type Deterministic = 'swap' | 'guess' | 'union' | 'reverse'

export function deterministicFrames(op: Deterministic): MatchFrame[] {
  if (op === 'swap') {
    const walk = (w: string) => [...w].reduce((h, c) => [...h, h[h.length - 1] + (c === 'a' ? 1 : -1)], [0])
    const pic = (w: string, tone: Tone): Picture => ({ cells: cellsOf(w), walk: { heights: walk(w), tone } })
    return [
      { title: 'No guessing: one run for each string', text: 'A deterministic PDA for aⁿbⁿ reads aabb. The counter ends at 0, so it says yes.', pic: pic('aabb', 'ok'), stamp: { ok: true, text: 'Yes' } },
      { title: 'On aab it says no', text: 'The counter ends at +1. This is its only run.', pic: pic('aab', 'bad'), stamp: { ok: false, text: 'No' } },
      { title: 'Swap yes and no', text: 'The same run on aab now says yes, and aabb gets no. That is exactly the complement.', result: 'DCFLs are closed under complement.', pic: pic('aab', 'ok'), stamp: { ok: true, text: 'Closed under complement' } },
    ]
  }
  if (op === 'guess') {
    const word: Card = { id: 'w', title: 'the string', lines: ['abbcc'], row: 1 }
    const one: Card = { id: 'one', title: 'guess: a = b?', lines: ['no'], row: 0, uses: ['w'] }
    const two: Card = { id: 'two', title: 'guess: b = c?', lines: ['yes'], row: 0, uses: ['w'] }
    return [
      { title: 'A PDA with guesses has many runs', text: 'This one accepts aⁱbʲcᵏ with i = j or j = k, by guessing which pair to check. abbcc is accepted: one guess says yes.', pic: { cards: [word, one, { ...two, tone: 'ok' }] } },
      { title: 'After the swap abbcc is still accepted', text: 'Now the other guess says yes. But no string is in a language and in its complement.', result: 'The swap needs a machine without guesses.', pic: { cards: [word, { ...one, lines: ['yes'], tone: 'bad' }, { ...two, lines: ['no'] }] }, stamp: { ok: false, text: 'Only for deterministic machines' } },
    ]
  }
  if (op === 'union') {
    const a: Card = { id: 'a', title: 'two DCFLs on aⁱbʲcᵏ', lines: ['i ≠ j', 'j ≠ k'], row: 2 }
    const b: Card = { id: 'b', title: 'their union', lines: ['i ≠ j or j ≠ k'], row: 1, uses: ['a'] }
    const c: Card = { id: 'c', title: 'complement, blocks in order', lines: ['i = j = k'], row: 0, uses: ['b'] }
    return [
      { title: 'Two deterministic languages', text: 'Each one compares a single pair of blocks. No guess is needed.', pic: { cards: [a] } },
      { title: 'Suppose their union were deterministic', text: 'It is context-free: guess the pair that differs. But can it be done without a guess?', pic: { cards: [a, { ...b, tone: 'now' }] } },
      { title: 'Then its complement would be too', text: 'Complement is safe for DCFLs, and so is the filter a*b*c*. What is left is aⁿbⁿcⁿ.', pic: { cards: [a, b, { ...c, tone: 'now' }] } },
      { title: 'aⁿbⁿcⁿ is not even context-free', text: 'So the union is not deterministic.', result: 'DCFLs are not closed under union.', pic: { cards: [a, b, { ...c, tone: 'bad' }] }, stamp: { ok: false, text: 'Not closed' } },
    ]
  }
  const nested = (n: number, from: number): Arc[] => Array.from({ length: n }, (_, k) => ({ from: from + n - 1 - k, to: from + n + k, tone: 'ink' as const }))
  const twice: Arc[] = [{ from: 2, to: 3 }, { from: 2, to: 4 }, { from: 1, to: 5 }, { from: 1, to: 6 }].map((a) => ({ ...a, tone: 'ink' as const }))
  const mark = (w: string, at: number) => cellsOf(w, (i) => (i === at ? 'now' : undefined))
  return [
    { title: 'The mark comes first: 1', text: '1 means “as many b’s as a’s”. The PDA reads the mark and knows its job: pop one a for each b.', pic: { cells: mark('1aabb', 0), over: nested(2, 1) } },
    { title: 'The mark comes first: 2', text: '2 means “twice as many b’s”. Again it knows the job before it starts.', pic: { cells: mark('2aabbbb', 0), over: twice } },
    { title: 'Reverse the string', text: 'Now the b’s come first and the mark comes last.', pic: { cells: mark('bbbbaa2', 6) } },
    { title: 'After the b’s the job is still unknown', text: 'Should an a pop one b, or two? The mark would tell, but it has not been read.', pic: { cells: cellsOf('bbbbaa2', (i) => (i < 4 ? 'read' : i === 6 ? 'extra' : 'now')), parts: [{ from: 0, to: 3, text: 'pushed' }, { from: 4, to: 5, text: 'pop 1 or 2?' , tone: 'now' }] } },
    { title: 'A guess solves it, but a DCFL has none', text: 'With a guess the reversed language is still context-free.', result: 'DCFLs are not closed under reversal.', pic: { cells: cellsOf('bbbbaa2') }, stamp: { ok: false, text: 'Not closed' } },
  ]
}

/* ── Renaming ───────────────────────────────────────────────────────────── */

export function renameFrames(x: Image, y: Image): MatchFrame[] {
  const show = (w: string) => w || 'ε'
  const rule = (p: string, q: string) => [`S → ${p}S${q}`, 'S → ε']
  const before: Card = { id: 'g', title: 'L = aⁿbⁿ', lines: rule('a', 'b'), row: 0 }
  const after: Card = { id: 'h', title: 'h(L)', lines: rule(x, y), row: 0 }
  const word = x + x + y + y
  const parts: Part[] = [...(x ? [{ from: 0, to: 2 * x.length - 1, text: 'from aa' }] : []), ...(y ? [{ from: 2 * x.length, to: word.length - 1, text: 'from bb' }] : [])]
  const pow = (w: string) => (w.length > 1 ? `(${w})ⁿ` : w ? `${w}ⁿ` : '')
  const regular = renamedRegular(x, y)
  const name = !x && !y ? '{ε}' : `${pow(x)}${pow(y)}`
  return [
    { title: 'Start with a grammar for L', text: 'It writes one a and one b together.', pic: { cards: [before] } },
    { title: `Write ${show(x)} for every a and ${show(y)} for every b`, text: 'Change the letters inside the rules. The variables stay, so the result is a grammar again.', pic: { cards: [before, { ...after, tone: 'now' }] } },
    {
      title: `aabb becomes ${show(word)}`,
      text: `h(L) is ${name}. ${!regular ? 'The two sides still have to match.' : !x && !y ? 'Every letter is erased.' : !x || !y ? 'One side is erased, so nothing is left to compare.' : 'Both sides use the same word, so only an even number of copies is asked for.'}`,
      result: regular ? 'Context-free, and even regular.' : 'Context-free.',
      pic: { cards: [before, after], cells: cellsOf(word), parts },
      stamp: { ok: true, text: regular ? 'Regular' : 'Context-free' },
    },
  ]
}

/* ── Prefixes ───────────────────────────────────────────────────────────── */

/** Prefixes of w c wᴿ: the marker decides how much of the ending is still open. */
function markerFrames(u: string): MatchFrame[] {
  const v = ending('marker', u)
  const at = u.indexOf('c')
  const pairs = (full: string, upto: number): Arc[] => {
    const c = full.indexOf('c')
    return c < 0 ? [] : Array.from({ length: Math.max(0, upto - c - 1) }, (_, k) => ({ from: c - 1 - k, to: c + 1 + k, tone: 'ink' as const })).filter((a) => a.from >= 0)
  }
  const good = at < 0 ? u.length : [...u.slice(at + 1)].findIndex((ch, k) => ch !== u[at - 1 - k])
  const wrongAt = at >= 0 && good >= 0 ? at + 1 + good : -1
  const out: MatchFrame[] = [
    { title: u ? `Take u = ${u}` : 'Take the empty string', text: 'Is u the start of some string w c wᴿ?', pic: { cells: cellsOf(u) } },
    at < 0
      ? { title: 'There is no c yet', text: 'So u is a part of w, and the rest is still ours to choose.', pic: { cells: cellsOf(u, () => 'now') } }
      : { title: 'The c has been read', text: v === null ? 'Now every symbol must mirror one before the c. Here one does not.' : 'Now every symbol must mirror one before the c. So far all of them do.', pic: { cells: cellsOf(u, (i) => (i === wrongAt ? 'bad' : i === at ? 'now' : 'read')), over: pairs(u, wrongAt < 0 ? u.length : wrongAt) } },
  ]
  if (v === null) return [...out, { title: 'No ending helps', text: 'What stands after the c cannot be changed any more.', result: 'Not in init(L).', pic: { cells: cellsOf(u, (i) => (i === wrongAt ? 'bad' : 'read')), over: pairs(u, wrongAt) }, stamp: { ok: false, text: 'Not a prefix' } }]
  const full = u + v
  return [...out, { title: v ? `Add ${v}` : 'Add nothing', text: `${full} is w c wᴿ with w = ${full.slice(0, full.indexOf('c')) || 'ε'}.`, result: at < 0 ? 'u is in init(L), like every string without a c.' : 'u is in init(L).', pic: { cells: [...cellsOf(u), ...[...v].map((ch, i): Cell => ({ id: `v${i}`, ch, tone: 'extra' }))], over: pairs(full, full.length) }, stamp: { ok: true, text: 'A prefix' } }]
}

export function prefixFrames(lang: PrefixLanguage, u: string): MatchFrame[] {
  if (lang === 'marker') return markerFrames(u)
  const heights = [0]
  for (const c of u) heights.push(heights[heights.length - 1] + (c === 'a' ? 1 : -1))
  const d = heights[u.length]
  const v = ending(lang, u)
  const full = u + (v ?? '')
  const goal = lang === 'equal' ? 'equally many a’s and b’s' : 'aⁿbⁿ'
  const out: MatchFrame[] = [
    { title: u ? `Take u = ${u}` : 'Take the empty string', text: `Is u the start of some string with ${goal}? a adds 1 to the counter, b takes 1 away.`.replace('with aⁿbⁿ', 'of the form aⁿbⁿ'), pic: { cells: cellsOf(u), walk: { heights: [0] } } },
    { title: `After u the counter is ${signed(d)}`, text: v === null ? (/ba/.test(u) ? 'An a comes after a b. Nothing written later can repair that order.' : 'There are more b’s than a’s, and no a may follow a b.') : d ? `So ${many(Math.abs(d), d > 0 ? 'b' : 'a')} ${Math.abs(d) === 1 ? 'is' : 'are'} missing.` : u ? 'It is balanced already.' : 'Any string of the language starts with it.', pic: { cells: cellsOf(u, () => 'now'), walk: { heights, from: 0, tone: 'now' } } },
  ]
  if (v === null) out.push({ title: 'No ending helps', text: `u is not the start of any string aⁿbⁿ.`, result: 'Not in init(L).', pic: { cells: cellsOf(u, () => 'read'), walk: { heights, tone: 'bad' } }, stamp: { ok: false, text: 'Not a prefix' } })
  else {
    const more = [...heights]
    for (const c of v) more.push(more[more.length - 1] + (c === 'a' ? 1 : -1))
    out.push({
      title: v ? `Add ${v}` : 'Add nothing',
      text: `${full} has ${many(full.length / 2, 'a')} and ${many(full.length / 2, 'b')}, so it is in L.`,
      result: lang === 'equal' ? 'u is in init(L). This works for every u, so init(L) is every string.' : 'u is in init(L).',
      pic: { cells: [...cellsOf(u), ...[...v].map((ch, i): Cell => ({ id: `v${i}`, ch, tone: 'extra' }))], walk: { heights: more, from: u.length, tone: 'ok' }, parts: v ? [...(u ? [{ from: 0, to: u.length - 1, text: 'u' }] : []), { from: u.length, to: full.length - 1, text: 'v' }] : [] },
      stamp: { ok: true, text: 'A prefix' },
    })
  }
  return out
}

/* ── One rule used again and again ──────────────────────────────────────── */

/** S → vSy | x, with the rule S → vSy used `times` times. */
export function growFrames(v: string, y: string, x: string, times: number): MatchFrame[] {
  const row = (k: number, mid: string, tone: Cell['tone'], fresh = false): Cell[] => [
    ...Array.from({ length: k }, (_, t) => [...v].map((ch, j): Cell => ({ id: `v${t}-${j}`, ch, tone: fresh && t === k - 1 ? 'now' : undefined }))).flat(),
    ...[...mid].map((ch, j): Cell => ({ id: `m${j}`, ch, tone })),
    ...Array.from({ length: k }, (_, t) => [...y].map((ch, j): Cell => ({ id: `y${k - 1 - t}-${j}`, ch, tone: fresh && t === 0 ? 'now' : undefined }))).flat(),
  ]
  const word = v.repeat(times) + x + y.repeat(times)
  const [a, b] = [v.length * times, y.length * times]
  const sup = ['⁰', '', '²', '³', '⁴'][times]
  const parts: Part[] = [...(a ? [{ from: 0, to: a - 1, text: `v${sup}`, tone: 'now' as const }] : []), { from: a, to: a + x.length - 1, text: 'x' }, ...(b ? [{ from: a + x.length, to: a + x.length + b - 1, text: `y${sup}`, tone: 'now' as const }] : [])]
  return [
    { title: 'Start with S', text: `The rules are S → ${v}S${y} and S → ${x}.`, pic: { cells: row(0, 'S', 'ink') } },
    ...Array.from({ length: times }, (_, k): MatchFrame => ({ title: `Use S → ${v}S${y}`, text: `${v ? `One more ${v} on the left` : 'Nothing on the left'}, ${y ? `one more ${y} on the right` : 'nothing on the right'}. S is still there.`, pic: { cells: row(k + 1, 'S', 'ink', true) } })),
    { title: `End with S → ${x}`, text: `v = ${v || 'ε'} and y = ${y || 'ε'}. The string is ${word}.`, result: 'Every number of copies gives a string of the language.', pic: { cells: row(times, x, undefined), parts } },
  ]
}

/* ── Sift: which strings pass a regular filter ──────────────────────────── */

export function siftFrames(from: string, words: string[], filter: string, left: string): MatchFrame[] {
  const passes = new RegExp(`^(?:${filter})$`)
  const cards = (tone: (w: string) => Tone | undefined, lines: (w: string) => string): Card[] => words.map((w, i) => ({ id: `w${i}`, lines: [w || 'ε', lines(w)], row: Math.floor(i / 3), tone: tone(w) }))
  const kept = words.filter((w) => passes.test(w))
  return [
    { title: `Some strings of ${from}`, text: 'They belong to the language in this form, before any filter.', pic: { cards: cards(() => undefined, () => ' ') } },
    { title: `Filter with ${filter}`, text: `Keep a string only when it also fits ${filter}. A DFA can check that.`, pic: { cards: cards((w) => (passes.test(w) ? 'now' : undefined), (w) => (passes.test(w) ? 'stays' : 'out')) } },
    { title: `Left: ${left}`, text: `Here ${list(kept.map((w) => w || 'ε'))}.`, result: 'If this is not context-free, the language before the filter was not either.', pic: { cards: cards((w) => (passes.test(w) ? 'ok' : undefined), (w) => (passes.test(w) ? 'stays' : 'out')) }, stamp: { ok: true, text: left } },
  ]
}

/* ── Quotient: cut an ending off ────────────────────────────────────────── */

/** aⁿbⁿ with endings of `least` or more b's cut off. */
export function cutFrames(n: number, least: 0 | 1): MatchFrame[] {
  const word = 'a'.repeat(n) + 'b'.repeat(n)
  const left = (k: number) => word.slice(0, word.length - k) || 'ε'
  const cuts = Array.from({ length: n + 1 - least }, (_, i) => i + least)
  return [
    { title: `Take ${word} from L`, text: `Cut off any ending that is in R = ${least ? 'bb*' : 'b*'}. What stays in front is in L / R.`, pic: { cells: cellsOf(word) } },
    ...cuts.map((k): MatchFrame => ({
      title: k ? `Cut ${many(k, 'b')}: ${left(k)} is left` : `Cut nothing: ${left(0)} is left`,
      text: k ? `The ending ${'b'.repeat(k)} is in R.` : 'The empty ending is in b*, so the whole string stays.',
      pic: { cells: cellsOf(word, (i) => (i >= word.length - k ? 'extra' : undefined)), parts: [{ from: 0, to: word.length - k - 1, text: 'in L / R', tone: 'now' }, ...(k ? [{ from: word.length - k, to: word.length - 1, text: 'cut' }] : [])] },
    })),
    { title: least ? 'Always fewer b’s than a’s' : 'At most as many b’s as a’s', text: `From this string: ${list(cuts.map(left))}. Every n gives such a list.`, result: `L / R is all aⁿbᵏ with k ${least ? '<' : '≤'} n: context-free.`, pic: { cells: cellsOf(word) }, stamp: { ok: true, text: least ? 'k < n' : 'k ≤ n' } },
  ]
}

/* ── Program the stack (build it yourself) ──────────────────────────────── */

/** The student's own stack program on one string: a job per block, no pop from an empty stack, empty at the end. */
export function jobFrames(syms: string[], jobs: number[], exps: number[]): MatchFrame[] {
  const word = syms.map((c, i) => c.repeat(exps[i])).join('')
  const heights = [0]
  const out: MatchFrame[] = [{ title: 'Your stack is empty', text: 'The line shows how many marks are on it.', pic: { cells: cellsOf(word), walk: { heights: [0] } } }]
  for (let k = 0; k < syms.length; k++) {
    if (!exps[k]) continue
    const from = heights.length - 1
    let stuck = false
    for (let i = 0; i < exps[k] && !stuck; i++) {
      const next = heights[heights.length - 1] + jobs[k]
      if (next < 0) stuck = true
      else heights.push(next)
    }
    const cells = cellsOf(word, (i) => (i < from ? 'read' : i < from + exps[k] ? (stuck ? 'bad' : 'now') : undefined))
    if (stuck) {
      out.push({ title: `Read ${many(exps[k], syms[k])}: the stack runs out`, text: 'A pop meets an empty stack.', result: 'Your PDA rejects.', pic: { cells, walk: { heights: [...heights], from, tone: 'bad' } }, stamp: { ok: false, text: 'Rejected' } })
      return out
    }
    out.push({ title: `Read ${many(exps[k], syms[k])}: ${jobs[k] ? (jobs[k] > 0 ? 'push' : 'pop') : 'ignore'}`, text: `${heights[heights.length - 1]} on the stack.`, pic: { cells, walk: { heights: [...heights], from, tone: 'now' } } })
  }
  const ok = heights[heights.length - 1] === 0
  out.push({ title: ok ? 'The stack is empty' : 'Something is left on the stack', result: ok ? 'Your PDA accepts.' : 'Your PDA rejects.', pic: { cells: cellsOf(word, () => 'read'), walk: { heights, tone: ok ? 'ok' : 'bad' } }, stamp: { ok, text: ok ? 'Accepted' : 'Rejected' } })
  return out
}
