/*
  Nexora Motion, decide: from a rule to the steps a student watches, one story
  per kind of undecidability question. Every step says what happens and why.
  Places are worked out from the width; nothing is placed by hand in a lesson.
*/
import { Pen, type BoardFrame, type Item, type Tone } from './board.ts'
import {
  agrees, BLANK, clash, conclude, decodeWord, diagonal, exponents, lasts, pairNumber, PRIMES, rowsOf, runTM, shortlex,
  type Fact, type Tile, type TuringMachine,
} from './rules.ts'

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const SUB = '₀₁₂₃₄₅₆₇₈₉'
export const sup = (n: number) => [...String(n)].map((d) => SUP[+d]).join('')
export const sub = (n: number) => [...String(n)].map((d) => SUB[+d]).join('')
export const show = (w: string) => w || 'ε'
export const board = (w: number, f: (p: Pen) => void): Item[] => {
  const p = new Pen(w)
  f(p)
  return p.items
}
/** `n` columns of at most `max` px in `room`, with a gap; centred from x0. */
export function columns(x0: number, room: number, n: number, max: number, gap: number) {
  const w = Math.min(max, (room - gap * (n - 1)) / n)
  const all = w * n + gap * (n - 1)
  return { w, x: (i: number) => x0 + (room - all) / 2 + i * (w + gap) }
}

/* ------------------------------------------ 1. the list and the diagonal */

export interface ListedLanguage {
  name: string
  has: (w: string) => boolean
}
/** The five languages of the picture. Any five would do. */
export const LISTED: ListedLanguage[] = [
  { name: 'every string', has: () => true },
  { name: 'even length', has: (w) => w.length % 2 === 0 },
  { name: 'ends with b', has: (w) => w.endsWith('b') },
  { name: 'only a’s', has: (w) => !w.includes('b') },
  { name: 'starts with a', has: (w) => w.startsWith('a') },
]

export function diagonalFrames(): BoardFrame[] {
  const n = LISTED.length
  const words = shortlex(['a', 'b'], n)
  const rows = LISTED.map((l) => words.map(l.has))
  const d = diagonal(rows)
  const draw = (stage: number) => (w: number) =>
    board(w, (p) => {
      const lab = p.slim ? 36 : 150
      const c = columns(lab, w - lab, n, 72, 6)
      if (!p.slim) p.text('no', 0, 10, 'Number')
      words.forEach((s, i) => {
        p.text(`n${i}`, c.x(i) + c.w / 2, 10, String(i), { anchor: 'middle', mono: true, size: 12 })
        p.text(`s${i}`, c.x(i) + c.w / 2, 32, show(s), { anchor: 'middle', mono: true, size: 15, bold: true, tone: 'strong' })
      })
      if (!p.slim) p.text('st', 0, 32, 'String')
      if (stage < 1) return
      const at = stage - 2
      rows.forEach((r, i) => {
        const y = 52 + i * 40
        p.text(`l${i}`, 0, y + 17, `L${sub(i)}`, { mono: true, bold: true, tone: 'strong', size: 14 })
        if (!p.slim) p.text(`m${i}`, 30, y + 17, LISTED[i].name)
        r.forEach((v, j) => p.box(`c${i}-${j}`, c.x(j), y, c.w, 34, v ? '✓' : '·', i === j && i === at ? 'now' : i === j && i < at ? 'strong' : v ? 'rest' : 'quiet', { size: 15 }))
      })
      if (stage < 2) return
      const y = 52 + n * 40 + 16
      p.text('ld', 0, y + 17, 'D', { mono: true, bold: true, tone: 'hot', size: 14 })
      if (!p.slim) p.text('md', 30, y + 17, 'the opposite')
      d.forEach((v, j) => p.box(`d${j}`, c.x(j), y, c.w, 34, j <= at ? (v ? '✓' : '·') : '', j === at ? 'hot' : j < at ? 'rest' : 'ghost', { size: 15 }))
    })
  return [
    { title: 'List every string', text: 'Shorter strings first, then alphabetical order. Every string gets a number, so the set of all strings is countable.', draw: draw(0) },
    { title: 'Suppose languages could be listed too', text: 'One row for each language. A tick means that the string is in it.', draw: draw(1) },
    ...rows.map((r, i): BoardFrame => ({
      title: `Look at L${sub(i)} and string ${i}`,
      text: `L${sub(i)} ${r[i] ? 'has' : 'does not have'} ${show(words[i])}, so D ${d[i] ? 'takes it' : 'leaves it out'}. Now D and L${sub(i)} are different languages.`,
      draw: draw(i + 2),
    })),
    { title: 'D is not in the list', text: 'D differs from every row at one place. A longer list changes nothing: the diagonal goes through every row.', result: 'The set of all languages is uncountable.', draw: draw(n + 2) },
  ]
}

/* --------------------------------------------------- 2. prime-power codes */

/** Our own code: not the one in the past question. */
export const CODE: Record<string, number> = { x: 2, y: 3, z: 4 }

const factored = (n: number) => {
  const e = exponents(n)
  if (n === 1) return '1'
  return e ? e.map((k, i) => (k ? `${PRIMES[i]}${k > 1 ? sup(k) : ''}` : '')).filter(Boolean).join('·') : 'big prime'
}

export function codeFrames(exps: number[]): BoardFrame[] {
  const last = exps.reduce((m, e, i) => (e ? i : m), -1)
  const used = exps.slice(0, last + 1)
  const gap = used.indexOf(0)
  const parts = used.map((e) => (e ? decodeWord(e, CODE) : null))
  /** done: how many columns are decoded. */
  const draw = (done: number, verdict?: 'ok' | 'bad') => (w: number) =>
    board(w, (p) => {
      const lab = p.slim ? 0 : 132
      const c = columns(lab, w - lab, 3, 140, 10)
      if (!p.slim) ['Prime and power', 'Power, split', 'String'].forEach((t, r) => p.text(`t${r}`, 0, 20 + r * 60, t))
      exps.forEach((e, i) => {
        const d = parts[i]
        const missing = i === gap && done >= 0
        const now = i === done - 1
        p.box(`p${i}`, c.x(i), 0, c.w, 40, e ? `${PRIMES[i]}${sup(e)}` : missing ? `no ${PRIMES[i]}` : '', missing ? 'bad' : !e ? 'ghost' : now ? 'now' : 'rest', { mono: true, size: 17 })
        const open = !!d && i < done
        p.box(`e${i}`, c.x(i), 60, c.w, 40, open ? `${e} = ${factored(e)}` : '', open ? 'rest' : 'ghost', { mono: true, size: c.w < 100 ? 12 : 14 })
        p.box(`w${i}`, c.x(i), 120, c.w, 40, open ? (d.ok ? d.word : '✗') : '', !open ? 'ghost' : d.ok ? (verdict === 'ok' ? 'ok' : now ? 'hot' : 'rest') : 'bad', { mono: true, size: 17 })
      })
    })
  const out: BoardFrame[] = [
    { title: used.length ? `Read the powers ${used.join(', ')}` : 'Read the number 1', text: 'The power on the first prime is the code of the first string, the power on the second prime is the code of the second string, and so on.', draw: draw(-1) },
    { title: 'What a code must look like', text: 'The primes are used in order with no gap, and each power is itself the code of a string. Inside a string the power is a letter: 2 is x, 3 is y, 4 is z.', draw: draw(-1) },
  ]
  if (!used.length) return [...out, { title: 'The number is 1', text: 'No prime is used, so there is no first string.', result: 'Not a code of a non-empty list.', draw: draw(0) }]
  if (gap >= 0) return [...out, { title: `The prime ${PRIMES[gap]} is skipped`, text: `Primes are used in order, with no gaps. This number has no ${PRIMES[gap]}, so there is no string number ${gap + 1}.`, result: 'Not a code.', draw: draw(0, 'bad') }]
  for (let i = 0; i < used.length; i++) {
    const d = parts[i]!
    const e = used[i]
    if (d.ok) {
      const each = d.exps.map((k, j) => `${PRIMES[j]} has power ${k}, which is ${d.word[j]}`).join('; ')
      out.push({ title: `${e} = ${factored(e)} is the string ${d.word}`, text: `Read ${e} the same way: ${each}.`, draw: draw(i + 1) })
      continue
    }
    const why =
      d.why === 'one' ? 'A power of 1 has no prime inside it, so it spells no letter.'
      : d.why === 'letter' ? `In ${e} the prime ${d.prime} has power ${d.exp}. No letter has the code ${d.exp}.`
      : d.prime ? `Inside ${e} the prime ${d.prime} is skipped, so letter number ${PRIMES.indexOf(d.prime) + 1} is missing.`
      : `${e} needs a prime larger than ${PRIMES[PRIMES.length - 1]}, and it skips the smaller ones.`
    return [...out, { title: `${e} is not a string`, text: why, result: 'Not a code.', draw: draw(i + 1, 'bad') }]
  }
  const list = parts.map((d) => (d!.ok ? d!.word : '')).join(', ')
  return [...out, { title: 'Every part can be read', text: 'No prime is skipped, and every power is itself the code of a string.', result: `The list is ⟨${list}⟩.`, draw: draw(used.length + 1, 'ok') }]
}

/* ------------------------------------------- 3. the halting contradiction */

export type Answer = 'halts' | 'loops'

/** What D does with the answer of H. opposite: the proof. copy: it obeys. print: the same proof for another question. */
export type HaltMode = 'opposite' | 'copy' | 'print'
const MODES: Record<HaltMode, { asks: [string, string]; yes: string; no: string; ifYes: string; ifNo: string; third: [string, string]; did: Record<Answer, string> }> = {
  opposite: { asks: ['does M halt', 'does D halt'], yes: 'halts', no: 'loops', ifYes: 'loop for ever', ifNo: 'halt', third: ['D does the opposite of what H says', 'If H says halts, D loops for ever. If H says loops, D halts at once. This is the diagonal again.'], did: { halts: 'halts', loops: 'loops' } },
  copy: { asks: ['does M halt', 'does D halt'], yes: 'halts', no: 'loops', ifYes: 'halt', ifNo: 'loop for ever', third: ['D does what H says', 'If H says halts, D halts. If H says loops, D loops. It never disagrees.'], did: { halts: 'halts', loops: 'loops' } },
  print: { asks: ['does M print', 'does D print'], yes: 'prints', no: 'never', ifYes: 'stop, print nothing', ifNo: 'print hello', third: ['D does the opposite of what H says', 'If H says prints, D stops without printing. If H says never, D prints hello.'], did: { halts: 'prints', loops: 'never prints' } },
}

export function haltFrames(says: Answer, mode: HaltMode = 'opposite'): BoardFrame[] {
  const m = MODES[mode]
  const does: Answer = mode === 'copy' ? says : says === 'halts' ? 'loops' : 'halts'
  const right = does === says
  const answer = says === 'halts' ? m.yes : m.no
  /** 0 H alone, 1 D's wall, 2 the opposite, 3 its own code, 4 H answers, 5 the clash */
  const draw = (s: number) => (w: number) =>
    board(w, (p) => {
      const W = Math.min(w, 440)
      const x0 = (w - W) / 2
      const cx = w / 2
      const own = s >= 3
      p.box('in', cx - 45, 0, 90, 34, own ? '⟨D⟩' : '⟨M⟩', s === 3 ? 'hot' : 'rest', { mono: true, size: 15 })
      if (s >= 1) p.box('D', x0, 54, W, 208, 'D', 'rest', { look: 'frame', size: 14 })
      p.wire('w0', [[cx, 34], [cx, 88]], s === 3 ? 'hot' : 'rest')
      const hw = Math.min(236, W - 40)
      p.box('H', cx - hw / 2, 88, hw, 50, `H: ${m.asks[own ? 1 : 0]}\non its own code?`, s === 4 ? 'now' : s === 0 ? 'strong' : 'rest', { size: 13 })
      const bw = Math.min(150, (W - 48) / 2)
      const L = x0 + W / 4 + 4
      const R = x0 + (3 * W) / 4 - 4
      const lit = (a: Answer): Tone => (s >= 4 && says === a ? 'hot' : 'rest')
      const leg = (id: string, x: number, a: Answer, side: -1 | 1) => {
        p.wire(id, [[x, 138], [x, 206]], lit(a))
        p.text(`${id}t`, x + side * 10, 170, a === 'halts' ? m.yes : m.no, { bold: true, tone: lit(a) === 'hot' ? 'hot' : 'strong', anchor: side < 0 ? 'end' : 'start' })
      }
      leg('wl', L, 'halts', -1)
      leg('wr', R, 'loops', 1)
      if (s >= 2) {
        p.box('dl', L - bw / 2, 206, bw, 40, m.ifYes, s >= 4 ? (says === 'halts' ? 'now' : 'quiet') : s === 2 ? 'strong' : 'rest')
        p.box('dr', R - bw / 2, 206, bw, 40, m.ifNo, s >= 4 ? (says === 'loops' ? 'now' : 'quiet') : s === 2 ? 'strong' : 'rest')
      }
      if (s >= 5) {
        const c = columns(x0, W, 2, 210, 10)
        p.box('said', c.x(0), 280, c.w, 40, `H said: ${answer}`, right ? 'ok' : 'bad')
        p.box('did', c.x(1), 280, c.w, 40, `D: ${m.did[does]}`, right ? 'ok' : 'bad')
      }
    })
  return [
    { title: 'Suppose a perfect judge H exists', text: `H reads the code of any machine and any input. It always stops, and it always says the truth: ${m.yes} or ${m.no}.`, draw: draw(0) },
    { title: 'Build a machine D around H', text: `D reads the code of a machine M and asks H one thing: ${m.asks[0]}${mode === 'print' ? ' hello' : ''} when it is given its own code?`, draw: draw(1) },
    { title: m.third[0], text: m.third[1], draw: draw(2) },
    { title: 'Give D its own code', text: 'D is a machine like any other, so its code is a fair input. Now H must judge D.', draw: draw(3) },
    { title: `Say H answers “${answer}”`, text: `Then D takes that branch, and it ${mode === 'print' ? m.did[does] + (does === 'halts' ? ' hello' : '') : does === 'loops' ? 'loops for ever' : 'halts'}.`, draw: draw(4) },
    right
      ? { title: 'H was right', text: 'The other answer fits just as well. A machine that obeys H proves nothing about H.', result: 'No contradiction.', draw: draw(5) }
      : { title: 'H was wrong', text: `H said “${answer}”, but D ${m.did[does]}. The other answer fails in the same way, so no answer about D can be right.`, result: mode === 'print' ? 'H cannot exist: this question is undecidable too.' : 'H cannot exist: halting is undecidable.', draw: draw(5) },
  ]
}

/* ------------------------------------------------ 4. two recognisers, in turns */

export function turnFrames(truth: Answer, need: number, event?: [string, string]): BoardFrame[] {
  const [yes, no] = event ?? ['halts on w', 'loops on w']
  const max = 6
  const draw = (round: number, end = false) => (w: number) =>
    board(w, (p) => {
      const c = columns(0, w, max, 60, 6)
      const lane = (id: string, y: number, name: string, wins: boolean) => {
        p.text(`${id}n`, c.x(0), y, name, { bold: true, tone: 'strong', size: 14 })
        for (let i = 0; i < max; i++) {
          const yes = wins && i === need - 1 && round >= need
          p.box(`${id}${i}`, c.x(i), y + 16, c.w, 38, yes ? 'yes' : String(i + 1), yes ? 'ok' : i === round - 1 && !end ? 'now' : i < round ? 'rest' : 'ghost', { mono: !yes, size: 14 })
        }
      }
      lane('a', 10, `R says yes if M ${yes}`, truth === 'halts')
      lane('b', 92, `S says yes if M ${no}`, truth === 'loops')
    })
  const out: BoardFrame[] = [{ title: 'Suppose both sides had a recogniser', text: 'R is real: run M on w and wait. S is only supposed. Each may run for ever when its answer is not yes.', draw: draw(0) }]
  for (let k = 1; k <= need; k++) {
    const won = k === need
    out.push({
      title: won ? `Step ${k}: ${truth === 'halts' ? 'R' : 'S'} says yes` : `Step ${k} of each`,
      text: won ? `M really ${truth === 'halts' ? yes : no}, so its recogniser was bound to say yes at some step.` : 'One step of R, then one step of S. Taking turns means that neither can block the other.',
      draw: draw(k),
    })
  }
  out.push({ title: 'One of the two always answers', text: event ? 'There is no third case. So the pair always stops with the right answer, and the question would be decidable. It is not.' : 'M halts or it loops: there is no third case. So the pair always stops with the right answer, and halting would be decidable. It is not.', result: `S cannot exist: “M ${no}” is not RE.`, draw: draw(need, true) })
  return out
}

/* ------------------------------------------- 5. what makes halting hard */

export interface Feature {
  id: string
  name: string
  ends: boolean
  why: string
}
export const FEATURES: Feature[] = [
  { id: 'if', name: 'Assignment and if', ends: true, why: 'Each line runs at most once.' },
  { id: 'for', name: 'for, with a fixed count', ends: true, why: 'The count is fixed before the loop starts and the body cannot change it. So the loop has a last round.' },
  { id: 'fgoto', name: 'Forward goto', ends: true, why: 'It only skips lines. The program still moves towards its end.' },
  { id: 'call', name: 'Calls without recursion', ends: true, why: 'Paste each body in place of its call. What is left is a longer program with no calls.' },
  { id: 'while', name: 'while, repeat', ends: false, why: 'The test may never come true. Nobody fixed the number of rounds before the start.' },
  { id: 'bgoto', name: 'Backward goto', ends: false, why: 'It jumps to a line that already ran. That is a while loop in other words.' },
  { id: 'rec', name: 'Recursion', ends: false, why: 'A function may call itself again and again, with nothing to stop it.' },
]

export function featureFrames(on: string[]): BoardFrame[] {
  const used = FEATURES.filter((f) => on.includes(f.id))
  const draw = (k: number) => (w: number) =>
    board(w, (p) => {
      const W = Math.min(w, 480)
      const x0 = (w - W) / 2
      const vw = p.slim ? 92 : 130
      FEATURES.forEach((f, i) => {
        const at = used.indexOf(f)
        const seen = at >= 0 && at < k
        const y = i * 42
        p.box(`f${f.id}`, x0, y, W - vw - 6, 36, f.name, at < 0 ? 'ghost' : at === k - 1 ? 'strong' : seen ? 'rest' : 'quiet', { look: 'left', size: 14 })
        p.box(`v${f.id}`, x0 + W - vw, y, vw, 36, !seen ? '' : f.ends ? 'ends' : 'may not end', !seen ? 'ghost' : f.ends ? 'ok' : 'bad', { size: 13 })
      })
    })
  const bad = used.filter((f) => !f.ends)
  return [
    { title: 'Which parts does the language have?', text: 'Ask one question of each: can it make a line run without a limit?', draw: draw(0) },
    ...used.map((f, i): BoardFrame => ({ title: `${f.name}: ${f.ends ? 'always ends' : 'may never end'}`, text: f.why, draw: draw(i + 1) })),
    bad.length
      ? { title: 'This language can loop for ever', text: `The reason is ${bad.map((f) => f.name).join('; ')}. With unlimited memory it can do all that a Turing machine can, and halting is undecidable again.`, result: 'No program can test halting here.', draw: draw(used.length) }
      : { title: 'Every program of this language ends', text: 'So the halting test for it is one line: answer yes. That test is itself a program of this language.', result: 'Halting is decidable here.', draw: draw(used.length) },
  ]
}

/* ------------------------------------------------------- 6. A ≤ B */

const FACT_WHY: Record<Fact, string> = {
  'B decidable': 'To decide A: translate the question with f, then let B answer it. Both steps always stop.',
  'B RE': 'Translate with f, then run the recogniser of B. It says yes exactly when the answer for A is yes.',
  'A undecidable': 'If B were decidable, translating would decide A as well. A cannot be decided, so B cannot either.',
  'A not RE': 'If B had a recogniser, translating would give A one as well. A has none, so B has none.',
  'A decidable': 'An easy question can be put into the words of a hard one. B may be easy or hard.',
  'B undecidable': 'A may use only the easy questions of B. So A may be easy or hard.',
}
const said = (f: string) => f.replace(/^(.) not RE$/, '$1 is not RE').replace(/^(.) (decidable|undecidable|RE)$/, '$1 is $2')

export function reduceFrames(fact: Fact): BoardFrame[] {
  const { gives, way } = conclude(fact)
  const know = fact[0] as 'A' | 'B'
  const other = know === 'A' ? 'B' : 'A'
  const draw = (s: number) => (w: number) =>
    board(w, (p) => {
      const bw = Math.min(200, (w - (w < 300 ? 40 : 56)) / 2)
      const xa = (w - Math.min(w, 560)) / 2
      const xb = w - xa - bw
      const at = { A: xa, B: xb }
      p.box('A', xa, 18, bw, 56, 'Question A\nw', 'rest', { size: 14 })
      p.box('B', xb, 18, bw, 56, 'Question B\nf(w)', 'rest', { size: 14 })
      p.wire('f', [[xa + bw + 4, 46], [xb - 4, 46]], s === 0 ? 'hot' : 'rest')
      p.text('ft', (xa + bw + xb) / 2, 32, 'f', { mono: true, bold: true, size: 15, anchor: 'middle', tone: s === 0 ? 'hot' : 'strong' })
      if (s < 1) return
      const y = 106
      p.box('know', at[know], y, bw, 50, said(fact), s === 1 ? 'now' : 'strong', { size: 14 })
      p.box('get', at[other], y, bw, 50, s < 2 ? '?' : gives ? said(gives) : 'nothing follows', s < 2 ? 'ghost' : gives ? 'ok' : 'quiet', { size: 14 })
      if (s >= 2) p.wire('go', know === 'A' ? [[xa + bw + 4, y + 25], [xb - 4, y + 25]] : [[xb - 4, y + 25], [xa + bw + 4, y + 25]], gives ? 'hot' : 'rest', !gives)
    })
  return [
    { title: 'A ≤ B means: B can answer A', text: 'f turns each question w about A into a question f(w) about B with the same answer. f itself always stops.', draw: draw(0) },
    { title: `Say you know that ${said(fact)}`, text: `What does the arrow tell you about ${other}?`, draw: draw(1) },
    gives
      ? { title: `So ${said(gives)}`, text: FACT_WHY[fact], result: way === 'back' ? 'Easy comes back along the arrow.' : 'Hard goes on along the arrow.', draw: draw(2) }
      : { title: `This tells you nothing about ${other}`, text: FACT_WHY[fact], result: way === 'on' ? 'Easy does not go on along the arrow.' : 'Hard does not come back along the arrow.', draw: draw(2) },
  ]
}

/* --------------------------------------------- 7. a machine built round M, w */

/** An N that looks at x first: `first` is accepted at once, and the two languages are named. */
export interface Gate {
  first: string
  halts: string
  loops: string
  end: { text: string; result: string }
}

export function assembleFrames(m: Answer, gate?: Gate): BoardFrame[] {
  const parts = [gate ? `If x = ${gate.first}, accept` : 'Erase the input x', gate ? 'Else run M on w' : 'Write w, run M on w', 'Accept']
  const draw = (s: number) => (w: number) =>
    board(w, (p) => {
      const W = Math.min(w, 400)
      const x0 = (w - W) / 2
      const cx = w / 2
      const run = s >= 4
      p.box('x', cx - 50, 0, 100, 34, 'any x', s === 4 ? 'hot' : 'rest', { size: 14 })
      p.box('N', x0, 52, W, 192, 'N', 'rest', { look: 'frame', size: 14 })
      p.wire('w0', [[cx, 34], [cx, 78]], run ? 'hot' : 'rest')
      parts.forEach((t, i) => {
        const y = 78 + i * 54
        const shown = s >= i + 1
        const passed = run && (i < 1 || m === 'halts')
        p.box(`p${i}`, x0 + 32, y, W - 64, 38, shown ? `${i + 1}. ${t}` : `${i + 1}.`, !shown ? 'ghost' : s === i + 1 ? 'strong' : run && i === 1 && m === 'loops' ? 'bad' : passed && i === 2 ? 'ok' : run && i === 2 ? 'quiet' : 'rest', { size: 14 })
        if (i) p.wire(`w${i}`, [[cx, y - 16], [cx, y]], run && passed ? 'hot' : 'rest')
      })
      p.box('out', x0, 260, W, 40, s < 4 ? 'L(N) = ?' : s === 4 ? (m === 'halts' ? 'x is accepted' : gate ? `only ${gate.first} is accepted` : 'x is never accepted') : gate ? `L(N) = ${gate[m]}` : m === 'halts' ? 'L(N) = every string' : 'L(N) = ∅', s < 4 ? 'ghost' : s === 4 ? 'rest' : 'now', { size: 15 })
    })
  return [
    { title: 'Start from ⟨M, w⟩', text: 'Does M halt on w? Nobody can decide that. Build a new machine N so that the language of N gives the answer away.', draw: draw(0) },
    gate ? { title: `Part 1: is x the string ${gate.first}?`, text: 'This string is accepted whatever M does. So L(N) is never empty.', draw: draw(1) } : { title: 'Part 1: erase the input x', text: 'N must behave the same on every x. So the first thing it does is forget x.', draw: draw(1) },
    { title: 'Part 2: run M on w', text: 'M and w are written inside N. They do not come from the input. If M never stops here, neither does N.', draw: draw(2) },
    { title: 'Part 3: accept', text: 'N reaches this line only if M stopped on w.', draw: draw(3) },
    m === 'halts'
      ? { title: 'Say M halts on w', text: gate ? 'Part 2 ends, so part 3 accepts every other x as well.' : 'Part 2 ends, so part 3 runs, whatever x was.', draw: draw(4) }
      : { title: 'Say M loops on w', text: gate ? `Every x but ${gate.first} is stuck in part 2 for ever.` : 'N is stuck in part 2 for ever, whatever x was.', draw: draw(4) },
    gate ? { ...gate.end, title: `L(N) = ${gate[m]}`, draw: draw(5) } : {
      title: m === 'halts' ? 'N accepts every string' : 'N accepts nothing',
      text: 'M halts on w: L(N) is every string. M loops on w: L(N) is empty. A decider for “is L(N) empty?” would therefore decide halting.',
      result: 'Emptiness of L(M) is undecidable.',
      draw: draw(5),
    },
  ]
}

/* ------------------------------------------------ 8. does M enter state q? */

export type EnterCase = 'stops' | 'loops'
export const ENTER: Record<EnterCase, { machine: TuringMachine; input: string }> = {
  // Runs to the blank, steps back, and has no move from t on 1.
  stops: { input: '11', machine: { start: 's', states: ['s', 't'], delta: { 's 1': ['s', '1', 'R'], [`s ${BLANK}`]: ['t', BLANK, 'L'] } } },
  // Goes one right, one left, for ever.
  loops: { input: '11', machine: { start: 's', states: ['s', 't'], delta: { 's 1': ['t', '1', 'R'], 't 1': ['s', '1', 'L'] } } },
}

export function enterFrames(which: EnterCase): BoardFrame[] {
  const { machine, input } = ENTER[which]
  const { configs, halted } = runTM(machine, input, 5)
  const cells = 4
  const draw = (k: number, o: { q: boolean; at?: string; end?: boolean }) => (w: number) =>
    board(w, (p) => {
      const c = configs[Math.min(k, configs.length - 1)]
      const st = columns(0, w, 3, 90, 40)
      p.text('sn', st.x(0), 8, 'State')
      ;['s', 't', 'q'].forEach((q, i) => {
        if (q === 'q' && !o.q) return
        const on = (o.at ?? c.state) === q
        p.box(`q${q}`, st.x(i), 22, st.w, 42, q, on ? (q === 'q' ? 'ok' : 'now') : q === 'q' ? 'strong' : 'rest', { mono: true, size: 17 })
      })
      const last = configs[configs.length - 1].state
      if (o.q && halted && last === 't') {
        p.wire('to', [[st.x(1) + st.w + 3, 43], [st.x(2) - 3, 43]], o.at === 'q' ? 'hot' : 'rest', o.at !== 'q')
        p.text('tot', st.x(1) + st.w + 20, 78, 'no move fits', { anchor: 'middle', size: 12 })
      }
      const t = columns(0, w, cells, 56, 4)
      p.text('tn', t.x(0), 104, 'Tape')
      for (let i = 0; i < cells; i++) p.box(`t${i}`, t.x(i), 118, t.w, 40, c.tape[i] ?? BLANK, i === c.head ? 'strong' : c.tape[i] ? 'rest' : 'quiet', { mono: true, size: 17 })
      p.text('head', t.x(c.head) + t.w / 2, 172, '▲ head', { size: 12, anchor: 'middle', tone: 'hot' })
    })
  const out: BoardFrame[] = [
    { title: 'M stops when no move fits', text: 'A machine can stop at several places: every pair of state and symbol with no move is one of them.', draw: draw(0, { q: false }) },
    { title: 'Send every stop to a new state q', text: halted ? 'Give each missing move a target: q. Now “M halts” and “M enters q” are the same event.' : 'This M has a move for everything it meets, so q is added but no run on this input reaches it.', draw: draw(0, { q: true }) },
  ]
  for (let k = 1; k < configs.length; k++) {
    const [a, b] = [configs[k - 1], configs[k]]
    const sym = a.tape[a.head] ?? BLANK
    out.push({ title: `Step ${k}: in ${a.state}, read ${sym === BLANK ? 'a blank' : sym}`, text: `${b.head > a.head ? 'Move right' : 'Move left'} and go to ${b.state}. Is it q yet? No, so keep running.`, draw: draw(k, { q: true }) })
  }
  out.push(
    halted
      ? { title: 'No move fits, so M enters q', text: 'We watched it happen, so we can say yes. That makes the question RE.', result: 'Seen: the answer is yes.', draw: draw(configs.length - 1, { q: true, at: 'q' }) }
      : { title: 'Still running', text: 'Five steps without q. That is no proof that q never comes, and running longer gives no proof either.', result: '“Not yet” is never “no”: undecidable, but RE.', draw: draw(configs.length - 1, { q: true, end: true }) },
  )
  return out
}

/* ----------------------------------------------- 9. Rice: sort by language */

export interface Sorted {
  name: string
  lang: '∅' | '1*' | 'Σ*'
  states: number
}
export const MACHINES: Sorted[] = [
  { name: 'M₁', lang: '∅', states: 2 },
  { name: 'M₂', lang: '∅', states: 6 },
  { name: 'M₃', lang: '1*', states: 3 },
  { name: 'M₄', lang: '1*', states: 7 },
  { name: 'M₅', lang: 'Σ*', states: 1 },
  { name: 'M₆', lang: 'Σ*', states: 5 },
]
export interface Property {
  id: string
  label: string
  test: (m: Sorted) => boolean
  /** about the language, about every language, or about the machine */
  about: 'language' | 'everything' | 'machine'
  re?: boolean
  why: string
}
export const PROPERTIES: Property[] = [
  { id: 'length', label: 'accepts a string of length 3', test: (m) => m.lang !== '∅', about: 'language', re: true, why: 'Run M on all strings of length 3 in turns. If one is accepted we will see it, so a yes can be confirmed.' },
  { id: 'empty', label: 'L(M) is empty', test: (m) => m.lang === '∅', about: 'language', re: false, why: 'Running M can show a string that is accepted. It can never show that there is none, so a yes cannot be confirmed.' },
  { id: 'infinite', label: 'L(M) is infinite', test: (m) => m.lang !== '∅', about: 'language', re: false, why: 'However many accepted strings you have seen, they are finitely many. So a yes cannot be confirmed.' },
  { id: 're', label: 'L(M) is RE', test: () => true, about: 'everything', why: 'The language of a Turing machine is always RE. The answer is yes for every M, with no work at all.' },
  { id: 'states', label: 'M has at most 4 states', test: (m) => m.states <= 4, about: 'machine', why: 'M₁ and M₂ have the same language and different answers. So this is about the machine, and Rice says nothing. Here you just count.' },
]

export function sortFrames(id: string): BoardFrame[] {
  const prop = PROPERTIES.find((p) => p.id === id)!
  const draw = (pairs: number) => (w: number) =>
    board(w, (p) => {
      const side = columns(0, w, 2, 300, 8)
      const single = side.w < 200
      const pad = single ? 6 : 10
      const c = columns(0, side.w - 2 * pad, single ? 2 : 3, 80, 6)
      const shelf = columns(0, w, w < 440 ? 3 : 6, c.w, 6)
      const per = w < 440 ? 3 : 6
      const ch = 62
      const top = Math.ceil(6 / per) * (ch + 6) + 10
      const rows = single ? 3 : 2
      const bh = 34 + rows * (ch + 6) + 6
      p.box('yes', side.x(0), top, side.w, bh, 'Yes', 'rest', { look: 'frame', size: 14 })
      p.box('no', side.x(1), top, side.w, bh, 'No', 'rest', { look: 'frame', size: 14 })
      const cols = single ? 2 : 3
      const fill = [0, 0]
      MACHINES.forEach((m, i) => {
        const placed = Math.floor(i / 2) < pairs
        const words = `${m.name}\n${m.lang}\n${m.states}${single ? '\n' : ' '}${m.states === 1 ? 'state' : 'states'}`
        if (!placed) return p.box(`m${i}`, shelf.x(i % per), Math.floor(i / per) * (ch + 6), c.w, ch, words, 'rest', { size: 12 })
        p.box(`s${i}`, shelf.x(i % per), Math.floor(i / per) * (ch + 6), c.w, ch, '', 'ghost')
        const b = prop.test(m) ? 0 : 1
        const n = fill[b]++
        p.box(`m${i}`, side.x(b) + pad + c.x(n % cols), top + 34 + Math.floor(n / cols) * (ch + 6), c.w, ch, words, Math.floor(i / 2) === pairs - 1 ? 'strong' : 'rest', { size: 12 })
      })
    })
  const pair = (i: number): BoardFrame => {
    const [a, b] = [MACHINES[2 * i], MACHINES[2 * i + 1]]
    const [x, y] = [prop.test(a), prop.test(b)]
    return {
      title: x === y ? `${a.name} and ${b.name}: both ${x ? 'yes' : 'no'}` : `${a.name} and ${b.name} are split`,
      text: x === y ? `They are different machines with the same language, ${a.lang}, and the answer is the same.` : `Same language, ${a.lang}, but ${a.name} says ${x ? 'yes' : 'no'} and ${b.name} says ${y ? 'yes' : 'no'}.`,
      draw: draw(i + 1),
    }
  }
  const out: BoardFrame[] = [{ title: `Sort by: ${prop.label}`, text: 'Six machines, but only three languages. Machines with the same language are twins. Watch whether twins stay together.', draw: draw(0) }, pair(0), pair(1), pair(2)]
  if (prop.about === 'machine') out.push({ title: 'Twins were split', text: prop.why, result: 'Not a property of the language: Rice does not apply. Decidable.', draw: draw(3) })
  else if (prop.about === 'everything') out.push({ title: 'Nobody is in “No”', text: prop.why, result: 'The same answer for every M: decidable.', draw: draw(3) })
  else
    out.push(
      { title: 'Twins stay together, and both sides are used', text: 'So this is a property of the language, and it is not the same for all. That is all Rice’s theorem asks for.', result: 'Undecidable.', draw: draw(3) },
      { title: 'Is it at least RE?', text: prop.why, result: prop.re ? 'Undecidable, but RE.' : 'Undecidable, and not RE.', draw: draw(3) },
    )
  return out
}

/* ------------------------------------------------------- 10. a step limit */

export type LimitCase = 'one' | 'never' | 'once'
export const LIMITED: Record<LimitCase, { label: string; machine: TuringMachine }> = {
  one: { label: 'Reads only 0s', machine: { start: 's', states: ['s'], delta: { 's 0': ['s', '0', 'R'] } } },
  never: { label: 'Never stops', machine: { start: 's', states: ['s'], delta: { 's 0': ['s', '0', 'R'], 's 1': ['s', '1', 'R'], [`s ${BLANK}`]: ['s', BLANK, 'R'] } } },
  once: { label: 'Stops at once', machine: { start: 's', states: ['s'], delta: {} } },
}
export const LIMIT_MAX = 3

export function limitFrames(which: LimitCase, k: number): BoardFrame[] {
  const { machine } = LIMITED[which]
  const inputs = shortlex(['0', '1'], 2 ** (k + 1) - 1)
  const ok = inputs.map((w) => lasts(machine, w, k))
  const draw = (len: number, cards: boolean) => (w: number) =>
    board(w, (p) => {
      const n = p.slim ? 7 : 10
      const t = columns(0, w, n, 44, 4)
      p.text('tn', t.x(0), 8, 'Tape')
      for (let i = 0; i < n; i++) p.box(`t${i}`, t.x(i), 22, t.w, 38, i < k ? '?' : i === n - 1 ? '…' : '', i < k ? 'strong' : 'quiet', { mono: true, size: 15 })
      p.text('tr', t.x(0), 76, `${k === 1 ? 'The one cell' : `The ${k} cells`} that ${k} ${k === 1 ? 'step' : 'steps'} can read`, { size: 13 })
      if (!cards) return
      const per = p.slim ? 5 : 8
      const c = columns(0, w, per, 74, 6)
      inputs.forEach((s, i) => {
        const done = s.length <= len
        p.box(`i${i}`, c.x(i % per), 100 + Math.floor(i / per) * 52, c.w, 46, `${show(s)}\n${done ? (ok[i] ? 'yes' : 'no') : ' '}`, done ? (ok[i] ? 'ok' : 'bad') : 'rest', { mono: true, size: 13 })
      })
    })
  const steps = `${k} ${k === 1 ? 'step' : 'steps'}`
  const out: BoardFrame[] = [
    { title: `In ${steps} the head reads at most ${k === 1 ? 'one cell' : `${k} cells`}`, text: 'It moves one cell at a time. Two inputs that agree on these cells look the same to M for all of these steps.', draw: draw(-1, false) },
    { title: `So ${inputs.length} inputs are enough`, text: `Take every string of length 0 to ${k}. Any longer input behaves like its first ${k === 1 ? 'symbol' : `${k} symbols`}.`, draw: draw(-1, true) },
  ]
  for (let n = 0; n <= k; n++) {
    const here = inputs.map((s, i) => [s, ok[i]] as const).filter(([s]) => s.length === n)
    const yes = here.filter(([, v]) => v).length
    out.push({ title: n ? `Run the inputs of length ${n}` : 'Run the empty input', text: `Does M make at least ${steps}? Count and stop at ${k}: ${yes} of ${here.length} ${here.length === 1 ? 'does' : 'do'}. Every run ends, because we stop it.`, draw: draw(n, true) })
  }
  const some = ok.some(Boolean)
  const all = ok.every(Boolean)
  out.push({ title: 'Both questions are answered', text: `At least ${steps} on some input: ${some ? 'yes' : 'no'}. On all inputs: ${all ? 'yes' : 'no'}. The work was finite, whatever M is.`, result: 'A property of the first k steps is decidable.', draw: draw(k, true) })
  return out
}

/* --------------------------------------------------- 11. the decision table */

export interface TableRow {
  q: string
  /** One per column: true = decidable. */
  cells: boolean[]
  say: string
}

export function tableFrames(cols: string[], rows: TableRow[]): BoardFrame[] {
  const draw = (k: number) => (w: number) =>
    board(w, (p) => {
      const lab = p.slim ? 104 : 210
      const c = columns(lab, w - lab, cols.length, 140, 5)
      cols.forEach((t, j) => p.box(`h${j}`, c.x(j), 0, c.w, 48, t, 'quiet', { size: 12 }))
      rows.forEach((r, i) => {
        const y = 56 + i * 41
        const now = i === k - 1
        p.box(`r${i}`, 0, y, lab - 5, 36, r.q, now ? 'strong' : i < k ? 'rest' : 'quiet', { look: 'left', size: p.slim ? 12 : 14 })
        r.cells.forEach((v, j) => p.box(`c${i}-${j}`, c.x(j), y, c.w, 36, i < k ? (c.w < 60 ? '' : v ? '✓ ' : '✗ ') + (v ? 'yes' : 'no') : '', i < k ? (v ? 'ok' : 'bad') : 'ghost', { size: 13 }))
      })
    })
  return [
    { title: 'Can a program always answer it?', text: 'Each row is a question. Each column is what you are given: a machine or grammar of that class.', draw: draw(0) },
    ...rows.map((r, i): BoardFrame => ({ title: r.q, text: r.say, draw: draw(i + 1) })),
  ]
}

/* ---------------------------------------------------- 12. Post's dominoes */

function shelf(p: Pen, tiles: Tile[], y: number, now = -1) {
  const c = columns(0, p.w, tiles.length, 72, 10)
  tiles.forEach(([t, b], i) => {
    const tone: Tone = i === now ? 'now' : 'rest'
    p.text(`n${i}`, c.x(i) + c.w / 2, y + 9, String(i + 1), { mono: true, size: 13, anchor: 'middle', tone: i === now ? 'strong' : 'quiet' })
    p.box(`a${i}`, c.x(i), y + 20, c.w, 30, t, tone, { mono: true, size: 15 })
    p.box(`b${i}`, c.x(i), y + 52, c.w, 30, b, tone, { mono: true, size: 15 })
  })
}
/** Two rows of single letters; `cut[r]` is how many letters were there one step ago. */
function letters(p: Pen, y: number, rows: [string, string], max: number, o: { names: [string, string]; fresh?: [number, number]; bad?: number; ok?: boolean }) {
  const lab = p.slim ? 52 : 80
  const c = columns(0, p.w - lab, max, 34, 3)
  rows.forEach((r, k) => {
    const yy = y + k * 40
    p.text(`rn${k}`, 0, yy + 17, o.names[k], { size: 13 })
    ;[...r].forEach((s, i) => p.box(`r${k}-${i}`, lab + i * (c.w + 3), yy, c.w, 34, s, o.ok ? 'ok' : i === o.bad ? 'bad' : i >= (o.fresh?.[k] ?? 0) ? 'strong' : 'rest', { mono: true, size: 15 }))
  })
}

export function dominoFrames(tiles: Tile[], seq: number[], closes: boolean, stuck?: string): BoardFrame[] {
  const at = seq.map((_, i) => rowsOf(tiles, seq.slice(0, i + 1)))
  const max = Math.max(8, ...at.flat().map((r) => r.length))
  const draw = (k: number, end = false) => (w: number) =>
    board(w, (p) => {
      shelf(p, tiles, 0, end ? -1 : k > 0 ? seq[k - 1] : -1)
      const before: [string, string] = k > 1 ? at[k - 2] : ['', '']
      letters(p, 108, k ? at[k - 1] : ['', ''], max, { names: ['Top', 'Bottom'], fresh: end ? [99, 99] : [before[0].length, before[1].length], ok: end && closes })
    })
  const out: BoardFrame[] = [{ title: 'Tiles with a top and a bottom', text: 'Use each tile as often as you like. Lay them side by side so that the whole top row and the whole bottom row spell the same string.', draw: draw(0) }]
  seq.forEach((t, i) => {
    const [a, b] = at[i]
    const over = a.length > b.length ? `The top is ahead by ${a.slice(b.length)}` : b.length > a.length ? `The bottom is ahead by ${b.slice(a.length)}` : 'Both rows end together'
    out.push({ title: `Lay tile ${t + 1}`, text: a.length === b.length ? `${over}: a match.` : `${over}. The next tile must begin to repay that.`, draw: draw(i + 1) })
  })
  out.push(
    closes
      ? { title: 'The rows agree', text: 'Finding a match proves yes. So the problem is RE: try all rows of 1 tile, then of 2, then of 3.', result: `Match: ${seq.map((i) => i + 1).join(', ')}.`, draw: draw(seq.length, true) }
      : { title: 'It never closes', text: stuck ?? 'Here a reason is visible: no tile has a longer bottom, so the top never loses its lead. In general no program can find such a reason for every set.', result: 'No match exists.', draw: draw(seq.length, true) },
  )
  return out
}

/* --------------------------------------------- 13. from dominoes to grammars */

export function twinFrames(tiles: Tile[], seq: number[]): BoardFrame[] {
  const form = (side: 0 | 1, k: number, done: boolean) => {
    const used = seq.slice(0, k)
    return `${used.map((i) => tiles[i][side]).join('')}${done || !k ? '' : 'S'}${[...used].reverse().map((i) => i + 1).join('')}` || 'S'
  }
  const n = seq.length
  const full: [string, string] = [form(0, n, true), form(1, n, true)]
  const max = Math.max(10, ...full.map((x) => x.length + 1))
  const same = full[0] === full[1]
  const draw = (k: number, end = false) => (w: number) =>
    board(w, (p) => {
      shelf(p, tiles, 0, !end && k > 0 ? seq[k - 1] : -1)
      const now: [string, string] = [form(0, k, k === n), form(1, k, k === n)]
      const bad = end && !same ? clash(now) : -1
      letters(p, 108, now, max, { names: ['G₁', 'G₂'], fresh: [99, 99], ok: end && same, bad: bad < 0 ? undefined : bad })
    })
  const rule = (i: number, last: boolean) => tiles[i].map((s) => `S → ${s}${last ? '' : 'S'}${i + 1}`)
  const out: BoardFrame[] = [{ title: 'Turn each row into a grammar', text: `G₁ has the rules S → top S i and S → top i for each tile i. G₂ has the same with the bottoms. For tile 1: ${rule(0, false).join(' and ')}.`, draw: draw(0) }]
  seq.forEach((t, k) => {
    const [a, b] = rule(t, k === n - 1)
    out.push({ title: `Use tile ${t + 1} in both`, text: `${a} in G₁, and ${b} in G₂. The number at the end records which tile was used.`, draw: draw(k + 1) })
  })
  const rows = rowsOf(tiles, seq)
  out.push(
    same
      ? { title: 'One string from both grammars', text: 'The numbers are equal, so the same tiles were used. The letters are equal, so the rows match. L(G₁) ∩ L(G₂) is not empty exactly when the tiles have a match.', result: 'So “is the intersection empty?” is undecidable.', draw: draw(n, true) }
      : { title: 'The numbers agree, the letters do not', text: `The rows ${rows[0]} and ${rows[1]} differ, so this order of tiles is no match and gives no common string.`, result: agrees(rows) ? 'One row is only the beginning of the other.' : 'Try another order.', draw: draw(n, true) },
  )
  return out
}

/* ------------------------------------------------- 14. pairs in one list */

/** The largest a + b a student can ask for. */
export const PAIR_MAX = 5

export function pairFrames(a: number, b: number): BoardFrame[] {
  const n = PAIR_MAX + 1
  const goal = pairNumber(a, b)
  const last = a + b
  /** upto: every pair whose sum is at most this has its number. */
  const draw = (upto: number, o: { row?: boolean; end?: boolean } = {}) => (w: number) =>
    board(w, (p) => {
      const lab = p.slim ? 40 : 64
      const c = columns(lab, w - lab, n, 72, 5)
      p.text('b', 0, 10, 'a \\ b', { size: 13 })
      for (let j = 0; j < n; j++) p.text(`h${j}`, c.x(j) + c.w / 2, 10, String(j), { anchor: 'middle', mono: true, bold: true, tone: 'strong', size: 14 })
      for (let i = 0; i < n; i++) {
        const y = 26 + i * 41
        p.text(`v${i}`, 6, y + 18, String(i), { mono: true, bold: true, tone: 'strong', size: 14 })
        for (let j = 0; j < n; j++) {
          const k = pairNumber(i, j)
          const listed = i + j <= upto && k <= goal
          const here = i === a && j === b
          const tone: Tone = o.row ? (i === 0 ? 'strong' : here ? 'hot' : 'quiet') : listed ? (here ? 'hot' : i + j === upto && !o.end ? 'now' : 'rest') : here ? 'strong' : 'ghost'
          p.box(`c${i}-${j}`, c.x(j), y, c.w, 36, o.row ? (i === 0 ? String(j) : '') : listed ? String(k) : '', tone, { mono: true, size: 15 })
        }
      }
    })
  const pair = `(${a}, ${b})`
  const out: BoardFrame[] = [
    { title: `When does ${pair} get its number?`, text: 'Each square is a pair (a, b) of natural numbers. Rows and columns go on for ever. We want one list that reaches every square.', draw: draw(-1) },
    { title: 'Row by row fails', text: a === 0 ? 'The first row never ends. The pairs in it get numbers, but no pair of the second row ever does.' : `The first row never ends, so the list never comes to row ${a}. ${pair} would wait for ever.`, draw: draw(-1, { row: true }) },
  ]
  for (let d = 0; d <= last; d++) {
    const size = d === last ? a + 1 : d + 1
    out.push({
      title: `All pairs with a + b = ${d}`,
      text: d === last ? `${pair} is on this slanted line, in place ${a + 1}.` : `There ${size === 1 ? 'is only 1' : `are only ${size}`}. So this slanted line comes to an end, and the next one can begin.`,
      draw: draw(d),
    })
  }
  out.push({ title: `${pair} has number ${goal}`, text: 'Every pair lies on some slanted line, and each line is finite. So every pair is reached. A fraction is a pair of numbers, so the fractions can be listed too.', result: 'The set of all pairs is countable.', draw: draw(last, { end: true }) })
  return out
}

/* ------------------------------------------- 15. halting on the blank tape */

export const BLANK_WORDS = ['1', '10', '011']

export function blankFrames(word: string): BoardFrame[] {
  const n = word.length
  const parts = [...[...word].map((c) => `put\n${c}`), 'go\nback', 'run\nM']
  const cells = 5
  /** s: how many parts have run; `on` is the part that is running. */
  const draw = (s: number, o: { built?: boolean; plain?: boolean } = {}) => (w: number) =>
    board(w, (p) => {
      const W = Math.min(w, 460)
      const x0 = (w - W) / 2
      p.box('N', x0, 0, W, 92, o.plain ? 'the question we know' : 'N', 'rest', { look: 'frame', size: 14 })
      const c = columns(x0 + 8, W - 16, parts.length, 84, 8)
      parts.forEach((t, i) => {
        const now = i === s - 1
        if (o.plain && i < n + 1) return
        p.box(`p${i}`, c.x(i), 34, c.w, 46, t, o.built ? 'strong' : now ? 'now' : i < s ? 'rest' : 'quiet', { size: 13 })
        if (i && !o.plain) p.wire(`w${i}`, [[c.x(i) - 8, 57], [c.x(i), 57]], now ? 'hot' : 'rest')
      })
      const written = o.plain ? n : Math.min(s, n)
      const head = o.plain || s > n ? 0 : written
      const t = columns(0, w, cells, 56, 4)
      p.text('tn', t.x(0), 114, o.plain ? 'Tape of M at the start' : 'Tape of N')
      for (let i = 0; i < cells; i++) p.box(`t${i}`, t.x(i), 128, t.w, 40, i < written ? word[i] : BLANK, i === head ? 'strong' : i < written ? 'rest' : 'quiet', { mono: true, size: 17 })
      p.text('head', t.x(head) + t.w / 2, 182, '▲ head', { size: 12, anchor: 'middle', tone: 'hot' })
    })
  return [
    { title: `Does M halt on ${word}?`, text: 'This is the halting problem: nobody can decide it for every M and w. Now change it into a question with no input at all.', draw: draw(0, { plain: true }) },
    { title: 'Build N: write w first, then be M', text: `w is fixed, so N needs one new state for each symbol: ${n} here. The rest of N is a copy of M.`, draw: draw(0, { built: true }) },
    ...[...word].map((ch, i): BoardFrame => ({ title: `Write ${ch}`, text: i ? 'The next state writes the next symbol and moves right.' : 'N starts on a blank tape. Its first state writes the first symbol of w and moves right.', draw: draw(i + 1) })),
    { title: 'Go back to the first symbol', text: 'The tape and the head are now as M would find them on input w.', draw: draw(n + 1) },
    { title: 'Run M', text: 'From here on N does what M does on w. So N, started on the blank tape, halts exactly when M halts on w.', result: 'Halting on the blank tape is undecidable, and still RE.', draw: draw(n + 2) },
  ]
}
