/*
  Nexora Motion, decide: the scenes of the folded worked examples. They are
  more general than the ones in scenes.ts: an author gives the case (a machine,
  a row of choices, a list of rows) and the steps are worked out from it.
*/
import type { BoardFrame, Tone } from './board.ts'
import { BLANK, runTM, type Config, type TuringMachine } from './rules.ts'
import { board, columns, show } from './scenes.ts'

export interface Say {
  title: string
  text: string
  result?: string
}
const EASY = ['recursive', 'RE'] as const
const HARD = ['undecidable', 'not RE'] as const
export const CHAIN_FACTS = [...EASY, ...HARD] as const
export type ChainFact = (typeof CHAIN_FACTS)[number]

export type ExampleScene =
  /** One member of a set as a row of choices; the number of members multiplies at each one. */
  | { scene: 'choices'; places: string[]; options: number; endless: boolean; start: Say; end: Say }
  /** A real run on a tape. watch: what must have come twice by the last step. */
  | { scene: 'run'; machine: TuringMachine; input: string; from: number; cells: number; steps: number; watch: 'configuration' | 'state' | 'stop'; start: Say; end: Say }
  /** Rows that appear one at a time, each with its reason. A cell that starts with + is good, with - bad, with * the point. */
  | { scene: 'sheet'; cols: string[]; rows: { name: string; cells: string[]; title: string; text: string }[]; start: Say; end?: Say }
  /** Several arrows in a row; one known fact travels as far as it can. */
  | { scene: 'chain'; names: string[]; known: number; fact: ChainFact }
  /** A language grows while M runs; one condition is tested after each string. */
  | { scene: 'grow'; strings: string[]; test: 'exactly' | 'at most' | 'at least'; n?: number; only?: string; end: Say }
  /** The diagonal of any table. swap: ✓ and · change places. next: a number becomes one larger. */
  | { scene: 'flip'; words: string[]; rows: { name: string; cells: string[] }[]; out: string; rule: 'swap' | 'next'; start: Say; end: Say }

const superscript = (n: number) => [...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')

function choiceFrames(s: Extract<ExampleScene, { scene: 'choices' }>): BoardFrame[] {
  const n = s.places.length
  const all = s.endless ? n + 1 : n
  const draw = (k: number, end = false) => (w: number) =>
    board(w, (p) => {
      const c = columns(0, w, all, 78, 6)
      p.text('lp', c.x(0), 8, 'Place')
      s.places.forEach((t, i) => {
        p.text(`h${i}`, c.x(i) + c.w / 2, 30, show(t), { anchor: 'middle', mono: true, bold: true, size: 14, tone: 'strong' })
        p.box(`b${i}`, c.x(i), 44, c.w, 44, i < k ? (s.options === 1 ? '1 way' : `${s.options} ways`) : '?', i === k - 1 && !end ? 'now' : i < k ? 'rest' : 'ghost', { size: c.w < 44 ? 11 : 13 })
      })
      if (s.endless) {
        p.text('hz', c.x(n) + c.w / 2, 30, '…', { anchor: 'middle', bold: true, size: 14 })
        p.box('bz', c.x(n), 44, c.w, 44, '…', end ? 'hot' : 'ghost', { size: 15 })
      }
      p.box('count', c.x(0), 104, c.x(all - 1) + c.w - c.x(0), 40, k === 0 ? 'How many members?' : end && s.endless && s.options > 1 ? 'no last place' : `${s.options}${superscript(k)} = ${s.options ** k} so far`, end ? 'strong' : 'rest', { size: 14 })
    })
  return [
    { ...s.start, draw: draw(0) },
    ...s.places.map((t, i): BoardFrame => ({
      title: `Choose for ${show(t)}`,
      text: s.options === 1 ? 'Only one value is allowed, so this is no choice at all.' : `${s.options} ways here, for each of the ${s.options ** i} ${i ? 'rows' : 'row'} so far: ${s.options ** (i + 1)}.`,
      draw: draw(i + 1),
    })),
    { ...s.end, draw: draw(n, true) },
  ]
}

const key = (c: Config) => `${c.state}|${c.head}|${Object.entries(c.tape).filter(([, v]) => v !== BLANK).sort(([a], [b]) => +a - +b).join()}`
/** The step at which the last configuration (or the state in it) was seen before, or -1. */
export function seenBefore(configs: Config[], watch: 'configuration' | 'state', from = 0): number {
  const last = configs[configs.length - 1]
  return configs.slice(0, -1).findIndex((c, i) => i >= from && (watch === 'state' ? c.state === last.state : key(c) === key(last)))
}

function runFrames(s: Extract<ExampleScene, { scene: 'run' }>): BoardFrame[] {
  const { configs } = runTM(s.machine, s.input, s.steps)
  // On blanks only the state matters, once the input is behind the head.
  const from = s.watch === 'state' ? configs.findIndex((c) => !(c.head in c.tape)) : 0
  const draw = (k: number, end = false) => (w: number) =>
    board(w, (p) => {
      const c = configs[k]
      const st = columns(0, w, s.machine.states.length, 72, 8)
      p.text('sn', st.x(0), 8, 'State')
      s.machine.states.forEach((q, i) => p.box(`q${i}`, st.x(i), 20, st.w, 38, q, q === c.state ? 'now' : 'rest', { mono: true, size: st.w < 40 ? 12 : 15 }))
      const t = columns(0, w, s.cells, 52, 4)
      p.text('tn', t.x(0), 80, 'Tape')
      for (let i = 0; i < s.cells; i++) {
        const at = s.from + i
        const sym = c.tape[at] ?? BLANK
        p.box(`t${i}`, t.x(i), 92, t.w, 40, sym, at === c.head ? 'strong' : sym === BLANK ? 'quiet' : 'rest', { mono: true, size: 16 })
      }
      const head = t.x(c.head - s.from) + t.w / 2
      p.text('head', head, 146, '▲', { size: 12, anchor: 'middle', tone: 'hot' })
      if (s.watch === 'stop') return
      const h = columns(0, w, configs.length, 60, 4)
      const twin = end ? seenBefore(configs, s.watch, from) : -1
      p.text('mn', h.x(0), 170, s.watch === 'state' ? 'State after each step' : 'State and place after each step')
      configs.forEach((d, i) => {
        const hot = end && (i === twin || i === configs.length - 1)
        const tone: Tone = i > k ? 'ghost' : hot ? 'hot' : i === k ? 'now' : 'rest'
        p.box(`m${i}`, h.x(i), 182, h.w, 38, i > k ? '' : s.watch === 'state' ? d.state : `${d.state}\n${d.head - s.from + 1}`, tone, { mono: true, size: 12 })
      })
    })
  const word = (x: string) => (x === BLANK ? 'a blank' : x)
  return [
    { ...s.start, draw: draw(0) },
    ...configs.slice(1).map((c, i): BoardFrame => {
      const a = configs[i]
      const read = a.tape[a.head] ?? BLANK
      const wrote = c.tape[a.head]
      return {
        title: `Step ${i + 1}: in ${a.state}, read ${word(read)}`,
        text: `${wrote === read ? 'Change nothing' : `Write ${word(wrote)}`}, move ${c.head > a.head ? 'right' : 'left'}, ${c.state === a.state ? `stay in ${c.state}` : `go to ${c.state}`}.`,
        draw: draw(i + 1),
      }
    }),
    { ...s.end, draw: draw(configs.length - 1, true) },
  ]
}

function sheetFrames(s: Extract<ExampleScene, { scene: 'sheet' }>): BoardFrame[] {
  const tones: Record<string, Tone> = { '+': 'ok', '-': 'bad', '*': 'hot' }
  const draw = (k: number) => (w: number) =>
    board(w, (p) => {
      const lab = Math.min(200, w * (s.cols.length > 2 ? 0.27 : 0.36))
      const c = columns(lab, w - lab, s.cols.length, 170, 5)
      s.cols.forEach((t, j) => p.box(`h${j}`, c.x(j), 0, c.w, 50, t, 'quiet', { size: 12 }))
      s.rows.forEach((r, i) => {
        const y = 56 + i * 51
        p.box(`r${i}`, 0, y, lab - 5, 46, r.name, i === k - 1 ? 'strong' : i < k ? 'rest' : 'quiet', { look: 'left', size: p.slim ? 12 : 14 })
        r.cells.forEach((v, j) => {
          const tone = tones[v[0]]
          p.box(`c${i}-${j}`, c.x(j), y, c.w, 46, i < k ? (tone ? v.slice(1) : v) : '', i < k ? (tone ?? 'rest') : 'ghost', { size: p.slim ? 12 : 13 })
        })
      })
    })
  const n = s.rows.length
  return [{ ...s.start, draw: draw(0) }, ...s.rows.map((r, i): BoardFrame => ({ title: r.title, text: r.text, draw: draw(i + 1) })), ...(s.end ? [{ ...s.end, draw: draw(n) }] : [])]
}

export const isEasy = (f: ChainFact) => (EASY as readonly string[]).includes(f)
/** Every place the fact reaches: easy goes left, hard goes right. */
export const reach = (n: number, known: number, fact: ChainFact) => Array.from({ length: n }, (_, i) => (isEasy(fact) ? i <= known : i >= known))

function chainFrames(s: Extract<ExampleScene, { scene: 'chain' }>): BoardFrame[] {
  const n = s.names.length
  const has = reach(n, s.known, s.fact)
  const step = isEasy(s.fact) ? -1 : 1
  const order = Array.from({ length: n }, (_, d) => s.known + d * step).filter((i) => i >= 0 && i < n)
  const draw = (k: number, end = false) => (w: number) =>
    board(w, (p) => {
      const c = columns(0, w, n, 130, w < 300 ? 22 : 40)
      s.names.forEach((name, i) => {
        p.box(`n${i}`, c.x(i), 0, c.w, 44, name, 'rest', { size: 14 })
        if (i) p.text(`a${i}`, c.x(i) - (w < 300 ? 11 : 20), 22, '≤', { anchor: 'middle', bold: true, size: 16, tone: 'strong' })
        const at = order.indexOf(i)
        const on = at >= 0 && at < k
        p.box(`f${i}`, c.x(i), 70, c.w, 44, on ? s.fact : end ? 'not known' : '?', on ? (at === k - 1 && !end ? 'now' : 'ok') : end ? 'quiet' : 'ghost', { size: 13 })
      })
    })
  return [
    { title: 'Read each ≤ as “is no harder than”', text: 'The hardest problem stands at the right end.', draw: draw(0) },
    ...order.map((i, k): BoardFrame => ({
      title: k ? `So ${s.names[i]} is ${s.fact}` : `${s.names[i]} is ${s.fact}`,
      text: k ? (step < 0 ? 'Easy comes back along the arrow: translate the question, then use the algorithm on the right.' : 'Hard goes on along the arrow: an algorithm on the right would solve the left.') : 'This is what you are told.',
      draw: draw(k + 1),
    })),
    { title: 'The fact has gone as far as it can', text: has.every(Boolean) ? 'It reached every problem in the row.' : 'In the other direction it says nothing.', result: `${s.names.filter((_, i) => has[i]).join(', ')}: ${s.fact}.`, draw: draw(order.length, true) },
  ]
}

/** Does a language with these strings meet the condition? */
export const meets = (s: { test: string; n?: number; only?: string }, words: string[]) => (s.test === 'exactly' ? words.length === 1 && words[0] === s.only : s.test === 'at most' ? words.length <= s.n! : words.length >= s.n!)

function growFrames(s: Extract<ExampleScene, { scene: 'grow' }>): BoardFrame[] {
  const n = s.strings.length
  const what = s.test === 'exactly' ? `exactly ${s.only}` : `${s.test} ${s.n}`
  const at = Array.from({ length: n + 1 }, (_, k) => meets(s, s.strings.slice(0, k)))
  const draw = (k: number) => (w: number) =>
    board(w, (p) => {
      const c = columns(0, w, n + 1, 74, 6)
      p.text('a', c.x(0), 8, 'Accepted so far')
      p.text('b', c.x(0), 86, s.test === 'exactly' ? `Is L(M) exactly ${s.only}?` : `Has L(M) ${what} strings?`)
      at.forEach((v, i) => {
        p.box(`s${i}`, c.x(i), 20, c.w, 42, i > k ? '' : i ? s.strings[i - 1] : 'none', i === k ? 'now' : i < k ? 'rest' : 'ghost', { mono: i > 0, size: i ? 14 : 12 })
        p.box(`v${i}`, c.x(i), 98, c.w, 42, i > k ? '' : v ? 'yes' : 'no', i > k ? 'ghost' : v ? 'ok' : 'bad', { size: 13 })
      })
    })
  return [
    { title: 'M has accepted nothing yet', text: `If it stays like this, the answer is ${at[0] ? 'yes' : 'no'}. But M is still running on all strings in turns.`, draw: draw(0) },
    ...s.strings.map((x, i): BoardFrame => ({ title: `M accepts ${x}`, text: at[i + 1] === at[i] ? `The answer stays ${at[i] ? 'yes' : 'no'}.` : `The answer changes from ${at[i] ? 'yes to no' : 'no to yes'}.`, draw: draw(i + 1) })),
    { ...s.end, draw: draw(n) },
  ]
}

/** The entry of the new row at place i. */
export const flipped = (v: string, rule: 'swap' | 'next') => (rule === 'next' ? String(Number(v) + 1) : v === '✓' ? '·' : '✓')

function flipFrames(s: Extract<ExampleScene, { scene: 'flip' }>): BoardFrame[] {
  const n = s.rows.length
  const d = s.rows.map((r, i) => flipped(r.cells[i], s.rule))
  const draw = (at: number) => (w: number) =>
    board(w, (p) => {
      const lab = Math.min(170, w * 0.32)
      const c = columns(lab, w - lab, n, 72, 6)
      s.words.forEach((t, j) => p.text(`h${j}`, c.x(j) + c.w / 2, 10, show(t), { anchor: 'middle', mono: true, bold: true, size: 14, tone: 'strong' }))
      s.rows.forEach((r, i) => {
        const y = 24 + i * 40
        p.box(`l${i}`, 0, y, lab - 5, 35, r.name, i === at ? 'strong' : 'rest', { look: 'left', size: 12 })
        r.cells.forEach((v, j) => p.box(`c${i}-${j}`, c.x(j), y, c.w, 35, v, i === j && i === at ? 'now' : i === j && i < at ? 'strong' : 'rest', { mono: true, size: 15 }))
      })
      const y = 24 + n * 40 + 12
      p.box('lo', 0, y, lab - 5, 35, s.out, 'rest', { look: 'left', size: 12 })
      d.forEach((v, j) => p.box(`d${j}`, c.x(j), y, c.w, 35, j <= at ? v : '', j === at ? 'hot' : j < at ? 'rest' : 'ghost', { mono: true, size: 15 }))
    })
  return [
    { ...s.start, draw: draw(-1) },
    ...s.rows.map((r, i): BoardFrame => ({ title: `${r.name}, at ${show(s.words[i])}`, text: `It has ${r.cells[i]} there, so ${s.out} gets ${d[i]}. Now the two are different.`, draw: draw(i) })),
    { ...s.end, draw: draw(n) },
  ]
}

export const EXAMPLE_FIELDS: Record<ExampleScene['scene'], string[]> = {
  choices: ['places', 'options', 'endless', 'start', 'end'],
  run: ['machine', 'input', 'from', 'cells', 'steps', 'watch', 'start', 'end'],
  sheet: ['cols', 'rows', 'start', 'end'],
  chain: ['names', 'known', 'fact'],
  grow: ['strings', 'test', 'n', 'only', 'end'],
  flip: ['words', 'rows', 'out', 'rule', 'start', 'end'],
}
export const isExample = (s: { scene: string }): s is ExampleScene => s.scene in EXAMPLE_FIELDS

export function exampleFrames(s: ExampleScene): BoardFrame[] {
  switch (s.scene) {
    case 'choices':
      return choiceFrames(s)
    case 'run':
      return runFrames(s)
    case 'sheet':
      return sheetFrames(s)
    case 'chain':
      return chainFrames(s)
    case 'grow':
      return growFrames(s)
    case 'flip':
      return flipFrames(s)
  }
}

/** What is wrong with the case an author gives ([] when it is right). The words of the steps are checked with the steps. */
export function exampleProblems(s: ExampleScene): string[] {
  const list = (v: unknown, lo: number, hi: number): v is unknown[] => Array.isArray(v) && v.length >= lo && v.length <= hi
  const say = (v: Say | undefined, name: string) => (v && typeof v.title === 'string' && typeof v.text === 'string' ? [] : [`${name} needs a title and a text`])
  switch (s.scene) {
    case 'choices':
      return [...(list(s.places, 1, 7) && s.options >= 1 && s.options <= 9 ? [] : ['choices needs 1 to 7 places and 1 to 9 options']), ...say(s.start, 'start'), ...say(s.end, 'end')]
    case 'run': {
      if (!s.machine?.delta || !list(s.machine.states, 1, 6) || !(s.steps >= 1 && s.steps <= 7) || !(s.cells >= 1 && s.cells <= 8)) return ['run needs a machine with 1 to 6 states, 1 to 7 steps and 1 to 8 cells']
      const { configs, halted } = runTM(s.machine, s.input, s.steps)
      const out = [...say(s.start, 'start'), ...say(s.end, 'end')]
      if (configs.length !== s.steps + 1) out.push(`the machine stops after ${configs.length - 1} steps`)
      if (configs.some((c) => c.head < s.from || c.head >= s.from + s.cells)) out.push('the head leaves the cells that are shown')
      if (s.watch === 'stop' ? !halted : seenBefore(configs, s.watch, s.watch === 'state' ? configs.findIndex((c) => !(c.head in c.tape)) : 0) < 0) out.push(`after ${s.steps} steps: ${s.watch === 'stop' ? 'the machine has not stopped' : `no ${s.watch} has come twice`}`)
      return out
    }
    case 'sheet':
      return list(s.cols, 1, 4) && list(s.rows, 2, 6) && s.rows.every((r) => r.cells?.length === s.cols.length && typeof r.name === 'string') ? say(s.start, 'start') : ['a sheet has 1 to 4 columns and 2 to 6 rows, with a cell for each column']
    case 'chain':
      return list(s.names, 2, 4) && s.known in s.names && CHAIN_FACTS.includes(s.fact) ? [] : ['chain needs 2 to 4 names, which one is known, and a fact']
    case 'grow':
      return list(s.strings, 2, 5) && (s.test === 'exactly' ? typeof s.only === 'string' : ['at most', 'at least'].includes(s.test) && Number.isInteger(s.n)) ? say(s.end, 'end') : ['grow needs 2 to 5 strings and a test']
    case 'flip':
      return list(s.rows, 2, 5) && s.words?.length === s.rows.length && s.rows.every((r) => r.cells?.length === s.rows.length) && ['swap', 'next'].includes(s.rule) ? [...say(s.start, 'start'), ...say(s.end, 'end')] : ['flip needs a square table and a rule']
  }
}
