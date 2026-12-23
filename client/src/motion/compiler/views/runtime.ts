/*
  Nexora Motion, compiler: the pictures of chapter 9 (Part H). The small language
  and its interpreter are in compiler/runtime/, activation records are drawn by
  compiler/records/.
*/
import { motion } from '../../record.ts'
import type { Tone } from '../../model.ts'
import { parseTree } from '../draw.ts'
import { view, type Control, type Task, type Views } from '../view.ts'
import type { Area, Arrow, Picture, Rec, RecordLesson, Row } from '../records/picture.ts'
import { readProgram } from '../runtime/lang.ts'
import { run, slotsOf, valueText, type Frame } from '../runtime/run.ts'
import { play } from '../runtime/scene.ts'
import { runView } from './scope.ts'

type Lines = { name: string; lines: string[] }
const programs = (tries: Lines[]): Control => ({ kind: 'lines', key: 'program', label: 'Your own program', tries, max: 700 })

/** Writes the steps and the pictures of a figure side by side. */
function book(id: string, title: string, lines?: string[]) {
  const m = motion({ id, eyebrow: 'Runtime', title, ...(lines ? { code: { lang: 'C', lines } } : {}) })
  const pictures: Picture[] = []
  return {
    step(t: string, text: string, picture: Picture, line?: number) {
      if (pictures.length >= 40) throw new Error('That run has too many steps to draw. Use a shorter program or smaller numbers.')
      m.step(t, text, line ? { line } : {})
      pictures.push(structuredClone(picture))
    },
    done: (): RecordLesson => ({ ...m.done(), pictures }),
  }
}

/* ── One record for each procedure, or one for each call ─────────────────── */

const FACT = ['int fact(n) {', '  if (n == 0) return 1;', '  return fact(n - 1) * n;', '}', 'void main() {', '  print(fact(N));', '}']

function oneRecord(n: number): RecordLesson {
  const b = book('runtime-one', 'One record for each procedure', FACT.map((l) => l.replace('N', String(n))))
  const pic = (rows: Row[], tone?: Rec['tone']): Picture => ({ areas: [{ id: 'static', title: 'Static memory', records: [{ id: 'main', name: 'main', rows: [] }, { id: 'fact', name: 'fact', note: 'its only record', tone, rows }] }], arrows: [] })
  const row = (id: string, name: string, value: string, tone?: Row['tone']): Row => ({ id, name, value, tone })
  b.step(`main calls fact(${n})`, 'The compiler gave fact one record, at a fixed address. It holds n and the place to go back to.', pic([row('n', 'n', String(n), 'now'), row('back', 'go back to', 'main')]), 6)
  for (let k = n - 1; k >= 0; k--) {
    const first = k === n - 1
    b.step(`fact(${k}) uses the same record`, `n was ${k + 1}, and that ${k + 1} is lost.${first ? ' The way back to main is lost too: this call has to go back to fact.' : ''}`, pic([row('n', 'n', String(k), 'now'), row('back', 'go back to', 'fact', first ? 'bad' : undefined)]), 3)
  }
  b.step('fact(0) returns 1', `The waiting call now multiplies by n. It should be 1, but n holds 0, so the product is 0.`, pic([row('n', 'n', '0', 'bad'), row('back', 'go back to', 'fact')]), 3)
  b.step('It never comes back to main', 'Every return goes back to fact. One record cannot serve two calls that are both unfinished: recursion needs a record for each call.', pic([row('n', 'n', '0'), row('back', 'go back to', 'fact', 'bad')], 'bad'), 3)
  return b.done()
}

/* ── Static, stack or heap ───────────────────────────────────────────────── */

export interface Thing {
  name: string
  /** Is the size known before the program runs? */
  size: 'known' | 'late'
  /** Can several copies be alive at once (a local of a recursive procedure)? */
  copies: 'one' | 'many'
  /** When does it die? */
  dies: 'end' | 'call' | 'free'
}
export const PLACES = ['Static', 'Stack', 'Heap'] as const
export type Place = (typeof PLACES)[number]
/** The first place that can hold it. */
export function placeOf(t: Thing): Place {
  if (t.size === 'known' && t.copies === 'one' && t.dies !== 'free') return 'Static'
  return t.dies === 'call' ? 'Stack' : 'Heap'
}
/** Why a place is refused, or why it fits. */
function verdict(t: Thing, p: Place): string {
  if (p === 'Static') {
    if (t.size === 'late') return 'No fixed place can be reserved for it: its size is not known until the program runs.'
    if (t.copies === 'many') return 'Static memory has one place for it, but several calls can be alive at once and each needs its own.'
    if (t.dies === 'free') return 'Static memory is fixed before the program runs, and this one is made while it runs.'
    return 'One copy, and a size known in advance: the compiler gives it a fixed address.'
  }
  if (p === 'Stack') return t.dies === 'call' ? 'It dies when its call ends, so it can live in the record of that call.' : 'The record goes away when the call ends, and this must stay.'
  return 'It lives until it is freed or collected. Only the heap allows any order of making and freeing.'
}

function placing(items: Thing[]): RecordLesson {
  const b = book('runtime-place', 'Static, stack or heap?')
  const at: [Thing, Place][] = []
  const pic = (now: string, tone?: Rec['tone']): Picture => ({
    areas: PLACES.map((p): Area => ({ id: p, title: p, records: at.filter(([, q]) => q === p).map(([t]) => ({ id: `i:${t.name}`, name: t.name, tone: t.name === now ? tone : undefined, rows: [] })) })),
    arrows: [],
  })
  for (const t of items) {
    const end = placeOf(t)
    at.push([t, 'Static'])
    for (const p of PLACES) {
      at[at.length - 1][1] = p
      b.step(p === end ? `${t.name}: ${p.toLowerCase()}` : `${t.name}: not ${p === 'Static' ? 'static' : 'on the stack'}`, verdict(t, p), pic(t.name, p === end ? 'now' : 'bad'))
      if (p === end) break
    }
  }
  return b.done()
}

const OWN: Control[] = [
  { kind: 'choice', key: 'size', label: 'Its size', options: [['known', 'Size known early'], ['late', 'Size known late']] },
  { kind: 'choice', key: 'copies', label: 'Copies alive at once', options: [['one', 'One copy'], ['many', 'A copy per call']] },
  { kind: 'choice', key: 'dies', label: 'When it dies', options: [['end', 'Lives to the end'], ['call', 'Dies with its call'], ['free', 'Dies when freed']] },
]

/* ── Garbage collection ──────────────────────────────────────────────────── */

/** a = new · a = b · a.next = b · a = null, one per line. */
function collect(lines: string[], how: string): RecordLesson {
  const b = book('runtime-gc', 'Garbage collection', lines)
  const vars = new Map<string, number | null>()
  const next = new Map<number, number | null>()
  let made = 0
  const text = lines.join('\n')
  for (const [, v] of text.matchAll(/^\s*([a-z])\s*=/gm)) vars.set(v, null)
  const count = (o: number) => [...vars.values(), ...next.values()].filter((x) => x === o).length
  const reached = () => {
    const out: number[] = []
    for (const s of vars.values()) for (let o = s; o !== null && !out.includes(o); o = next.get(o) ?? null) out.push(o)
    return out
  }
  const pic = (tones: Record<string, Rec['tone']> = {}, marks?: number[]): Picture => {
    const arrows: Arrow[] = []
    const link = (from: string, to: number | null) => {
      if (to !== null) arrows.push({ id: from, from, to: `o${to}`, side: 'right', tone: tones[from] === 'now' ? 'now' : undefined })
      return to === null ? '-' : `→ ${to}`
    }
    const names: Rec = { id: 'names', name: 'names', rows: [...vars].map(([v, o]) => ({ id: `v${v}`, name: v, value: link(`v${v}`, o), tone: tones[`v${v}`] })) }
    const heap = [...next].reverse().map(([o, n]): Rec => ({ id: `o${o}`, name: String(o), note: marks ? (marks.includes(o) ? 'marked' : '') : how === 'count' ? `count ${count(o)}` : '', tone: tones[`o${o}`], rows: [{ id: `n${o}`, name: 'next', value: link(`n${o}`, n), tone: tones[`n${o}`] }] }))
    return { areas: [{ id: 'names', title: 'Program', records: [names] }, { id: 'heap', title: 'Heap', records: heap }], arrows, beside: true }
  }
  lines.forEach((raw, i) => {
    const m = /^\s*([a-z])(\.next)?\s*=\s*(new|null|[a-z])(\.next)?\s*;?\s*$/.exec(raw)
    if (!m) throw new Error(`Line ${i + 1}: write a = new, a = b, a.next = b or a = null.`)
    const [, v, field, src, deep] = m
    let to: number | null = null
    if (src === 'new') {
      if (made === 4) throw new Error('Use at most 4 objects.')
      next.set((to = ++made), null)
    } else if (src !== 'null') {
      if (!vars.has(src)) throw new Error(`Line ${i + 1}: ${src} was never given an object.`)
      to = vars.get(src)!
      if (deep) {
        if (to === null) throw new Error(`Line ${i + 1}: ${src} leads to no object.`)
        to = next.get(to)!
      }
    }
    let was: number | null, key: string
    if (field) {
      const o = vars.get(v)
      if (!o) throw new Error(`Line ${i + 1}: ${v} leads to no object.`)
      was = next.get(o)!
      next.set(o, to)
      key = `n${o}`
    } else {
      was = vars.get(v)!
      vars.set(v, to)
      key = `v${v}`
    }
    const said = src === 'new' ? `Object ${to} is made on the heap, and ${v}${field ?? ''} leads to it.` : to === null ? `${v}${field ?? ''} leads nowhere now.` : `One more arrow leads to object ${to}.`
    const lost = was !== null && was !== to ? ` Object ${was} loses an arrow${how === 'count' ? `: its count is ${count(was)}` : ''}.` : ''
    b.step(raw.trim().replace(/;$/, ''), said + lost, pic({ [key]: 'now' }), i + 1)
    // Reference counting frees at once, and the freed object lets go of the next one.
    for (let o = was; how === 'count' && o !== null && next.has(o) && !count(o); ) {
      const after: number | null = next.get(o)!
      const p = pic({ [`o${o}`]: 'gone' })
      next.delete(o)
      b.step(`Object ${o} is freed`, `Its count is 0, so nothing leads to it. ${after && next.has(after) ? `Its own arrow goes too: object ${after} has count ${count(after)}.` : 'It is freed at once.'}`, p, i + 1)
      o = after
    }
  })
  const live = reached()
  const dead = [...next.keys()].filter((o) => !live.includes(o))
  const words = (xs: number[]) => (xs.length === 1 ? `object ${xs[0]}` : `objects ${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
  const all = (xs: number[], t: Rec['tone']) => Object.fromEntries(xs.map((o) => [`o${o}`, t]))
  if (how === 'count') b.step(dead.length ? 'A cycle keeps itself alive' : 'Nothing is left behind', dead.length ? `No name leads to ${words(dead)} any more, yet each count is above 0. Counting never frees a cycle.` : 'Every object that is still on the heap can be reached from a name.', pic(all(dead, 'bad')))
  else {
    b.step('Mark: start at the names', live.length ? `Follow every arrow from the names and mark what you meet: ${words(live)}.` : 'No name leads to an object, so nothing is marked.', pic(all(live, 'new'), live))
    const p = pic(all(dead, 'gone'), live)
    b.step('Sweep: free the rest', dead.length ? `${words(dead)[0].toUpperCase()}${words(dead).slice(1)} ${dead.length > 1 ? 'have' : 'has'} no mark. ${dead.some((o) => count(o)) ? 'An arrow from another dead object does not save it.' : 'Nothing leads there.'}` : 'Every object is marked, so nothing is freed.', p)
  }
  return b.done()
}

/* ── The activation tree, and the stack beside it ────────────────────────── */

interface TreeData {
  tries: Lines[]
  /** N in the program is this number, and the reader changes it. */
  n?: { label: string; min: number; max: number; value: number }
  /** Draw the stack too, and stop at every return. */
  stack?: boolean
}
function tree(d: TreeData, lines: string[]) {
  const p = readProgram(lines)
  const m = motion({ id: 'runtime-tree', eyebrow: 'Runtime', title: 'The activation tree', code: { lang: 'C', lines } })
  const T = parseTree(m, 'tree', 'Activation tree')
  const S = d.stack ? m.stack('stack', [], { title: 'Stack' }) : null
  const node = new Map<Frame, string>(), kids = new Map<Frame, number>()
  const calls: string[] = [], returns: string[] = []
  const paint = (stack: Frame[]) => {
    for (const [f, id] of node) m.mark(id, (f === stack[stack.length - 1] ? 'active' : stack.includes(f) ? 'visited' : 'base') as Tone)
    if (S) S.s.order!.forEach((id, i, all) => m.mark(id!, i === all.length - 1 ? 'active' : null))
  }
  run(p, {}, (e, stack) => {
    if (e.t !== 'call' && e.t !== 'return') return
    if (calls.length > 12) throw new Error('That tree has more than 12 calls. Use a smaller number.')
    const { frame: f } = e
    const up = f.control!
    if (e.t === 'call') {
      const id = T.node(f.label)
      node.set(f, id)
      if (up.n) {
        T.attach(node.get(up)!, id, kids.get(up) ?? 0)
        kids.set(up, (kids.get(up) ?? 0) + 1)
      } else T.setRoot(id)
      calls.push(f.label)
      S?.push(f.label)
      paint(stack)
      const nth = kids.get(up) ?? 0
      m.step(up.n ? `${up.label} calls ${f.label}` : 'main starts', up.n ? (S ? `Go down one edge, push one record. The stack is the path from main to ${f.label}: ${stack.length - 1} records.` : `A new node under its caller${nth > 1 ? `, after the ${nth - 1 === 1 ? 'earlier call' : `${nth - 1} earlier calls`}` : ''}. ${f.label} is running now.`) : 'The root of the tree is the call of main.', { line: e.line })
    } else {
      returns.push(f.label)
      if (!S) return
      const v = e.value === null ? '' : ` ${valueText(e.value)}`
      if (S.size > 1) S.pop()
      paint(up.n ? stack : [...stack, f])
      m.step(`${f.label} returns${v}`, up.n ? `Go back up one edge, pop one record. ${up.label} is running again.` : 'main is the last to return, and the stack is empty after it.', { line: e.line })
    }
  })
  for (const id of node.values()) m.mark(id, null)
  const fit = (xs: string[]) => xs.join(' ')
  const words = `Calls, each node before its children: ${fit(calls)}. Returns, each node after its children: ${fit(returns)}.`
  m.step(`${calls.length} calls, ${calls.length} nodes`, words.length <= 260 ? words : `Calls come in preorder, each node before its children. Returns come in postorder, each node after its children.`)
  return m.done()
}

/* ── One record, field by field ──────────────────────────────────────────── */

function fields(a: number, c: number): RecordLesson {
  const lines = ['int add(x, y) {', '  int sum = x + y;', '  return sum;', '}', 'void main() {', `  int r = add(${a}, ${c});`, '}']
  const b = book('runtime-record', 'One activation record', lines)
  const rows: Row[] = []
  let r = '?'
  const pic = (now: string[], tone: Row['tone'] = 'now', gone = false): Picture => ({
    areas: [{ id: 'stack', title: 'Stack', records: [{ id: 'main', name: 'main', rows: [{ id: 'r', name: 'r', value: r, tone: now.includes('r') ? tone : undefined }] }, ...(rows.length ? [{ id: 'add', name: 'add', tone: (gone ? 'gone' : undefined) as Rec['tone'], rows: rows.map((q) => ({ ...q, tone: now.includes(q.id) ? tone : gone ? ('gone' as const) : undefined })) }] : [])] }],
    arrows: rows.some((q) => q.id === 'control') ? [{ id: 'control', from: 'control', to: 'main', side: 'left', tone: now.includes('control') ? 'now' : undefined }] : [],
  })
  b.step('main is running', 'r is a local variable of main, so it lies in the record of main. It has no value yet.', pic([]), 6)
  rows.push({ id: 'x', name: 'x', value: String(a) }, { id: 'y', name: 'y', value: String(c) })
  b.step('The caller writes the arguments', 'Only main knows what it wants to pass, so main puts the values there, before the jump.', pic(['x', 'y'], 'new'), 6)
  rows.push({ id: 'ret', name: 'returned value', value: '?' })
  b.step('A place for the result', 'Both sides must know where the answer will be, so it has a fixed place next to the arguments.', pic(['ret']), 6)
  rows.push({ id: 'back', name: 'return address', value: 'line 6' }, { id: 'control', name: 'control link', value: '→ main' })
  b.step('The way back', 'The return address says which line goes on. The control link says whose record is in use again.', pic(['control']), 6)
  rows.push({ id: 'regs', name: 'saved registers', value: 'of main' })
  b.step('The registers of main are kept', 'add will use the registers for its own work, so what main had in them is saved here.', pic(['regs']), 1)
  rows.push({ id: 'sum', name: 'sum', value: '?' })
  b.step('add makes room for its locals', 'The compiler knows how many locals add has, so their places in the record are fixed.', pic(['sum']), 1)
  rows.find((q) => q.id === 'sum')!.value = String(a + c)
  b.step(`sum = ${a} + ${c}`, 'Every name is found at a fixed distance from the start of the record.', pic(['sum']), 2)
  rows.find((q) => q.id === 'ret')!.value = String(a + c)
  b.step('add leaves the result', 'The value is put where main will look for it. The registers of main are put back.', pic(['ret']), 3)
  r = String(a + c)
  b.step('main copies it and goes on', `The record of add is popped, and main stores ${a + c} in r. Only the result has outlived the call.`, pic(['r'], 'now', true), 6)
  return b.done()
}

/* ── The display ─────────────────────────────────────────────────────────── */

function display(lines: string[]): RecordLesson {
  const p = readProgram(lines)
  const b = book('runtime-display', 'The display', lines)
  const deepest = Math.max(...p.fns.map((f) => f.depth))
  if (deepest > 5) throw new Error('Nest the procedures at most 5 deep.')
  const d: (Frame | null)[] = Array(deepest + 1).fill(null)
  const saved = new Map<Frame, Frame | null>()
  const pic = (stack: Frame[], tones: Record<string, Row['tone']> = {}, leaving?: Frame): Picture => {
    const all = [...stack.filter((f) => f.n), ...(leaving ? [leaving] : [])]
    const arrows: Arrow[] = []
    const rows = d.slice(1).map((f, i): Row => {
      const id = `d${i + 1}`
      if (f && all.includes(f)) arrows.push({ id, from: id, to: `r${f.n}`, side: 'right', tone: tones[id] === 'now' ? 'now' : undefined })
      return { id, name: `d[${i + 1}]`, value: f ? '•' : '-', tone: tones[id] }
    })
    return {
      areas: [
        { id: 'display', title: 'Display', records: [{ id: 'display', name: 'level', rows }] },
        {
          id: 'stack',
          title: 'Stack',
          records: all.map((f) => ({
            id: `r${f.n}`,
            name: f.label,
            tone: f === leaving ? ('gone' as const) : tones[`r${f.n}`],
            rows: [
              ...slotsOf(f).filter((s) => !s.proc && s.cell).map((s) => ({ id: `r${f.n}.${s.name}`, name: s.name, value: valueText(s.cell!.value), tone: tones[`r${f.n}.${s.name}`] })),
              { id: `r${f.n}.old`, name: `old d[${f.depth}]`, value: saved.get(f)?.label ?? '-', tone: tones[`r${f.n}.old`] },
            ],
          })),
        },
      ],
      arrows,
      beside: true,
    }
  }
  run(p, {}, (e, stack) => {
    if (e.t === 'call') {
      const { frame: f } = e
      const old = d[f.depth]
      saved.set(f, old)
      d[f.depth] = f
      b.step(f.fn === 'main' ? 'main starts at level 1' : `${f.control!.label} calls ${f.label}`, old ? `${f.fn} is at level ${f.depth}, and d[${f.depth}] is in use for ${old.label}. The new record keeps the old value, then d[${f.depth}] leads to it.` : `${f.fn} is at level ${f.depth} of the text, so d[${f.depth}] leads to its record.`, pic(stack, { [`d${f.depth}`]: 'now', [`r${f.n}.old`]: old ? 'new' : undefined }), e.line)
    } else if (e.t === 'return') {
      const { frame: f } = e
      const before = pic(stack, { [`d${f.depth}`]: 'now' }, f)
      d[f.depth] = saved.get(f)!
      if (f.fn === 'main') return
      const p2 = pic(stack, { [`d${f.depth}`]: 'now' }, f)
      void before
      b.step(`${f.label} returns`, d[f.depth] ? `d[${f.depth}] gets its old value back, so it leads to ${d[f.depth]!.label} again.` : `d[${f.depth}] was empty before this call, and it is empty again.`, p2, e.line)
    } else if (e.t === 'read' && e.path.length > 1 && !e.slot.proc && e.frame.n) {
      const user = stack[stack.length - 1]
      b.step(`${user.fn} reads ${e.slot.name}`, `${e.slot.name} belongs to ${e.frame.fn}, at level ${e.frame.depth}. d[${e.frame.depth}] leads straight to it: one step. Access links would take ${e.path.length - 1}.`, pic(stack, { [`d${e.frame.depth}`]: 'now', [`r${e.frame.n}.${e.slot.name}`]: 'new' }), e.line)
    }
  })
  return b.done()
}

/* ── Tasks ───────────────────────────────────────────────────────────────── */

interface LinksTask {
  program: string[]
  /** The record that has just been pushed, counting main as 1. */
  at: number
}
/** Where do the links of a new record go? */
function linksTask(d: LinksTask): Task {
  const p = readProgram(d.program)
  let got: { f: Frame; stack: string[] } | null = null
  let stopped = 0
  run(p, {}, (e, stack) => {
    if (e.t === 'call' && e.frame.n === d.at) {
      got = { f: e.frame, stack: stack.filter((f) => f.n).map((f) => f.label) }
      stopped = e.line
    }
  })
  if (!got) throw new Error(`The program makes fewer than ${d.at} calls.`)
  const { f, stack } = got as { f: Frame; stack: string[] }
  void stopped
  if (new Set(stack).size < stack.length) throw new Error('Two records have the same name: give the calls different arguments.')
  const below = stack.slice(0, -1).reverse()
  return {
    ask: `The stack holds ${stack.join(', ')}, newest last. Where do the two links of ${f.label} lead?`,
    clue: `Control link: who called it? Access link: inside which procedure is the text of ${f.fn} written?`,
    gaps: [
      { key: 'control', label: 'Control link', options: below },
      { key: 'access', label: 'Access link', options: below },
    ],
    answer: { control: f.control!.label, access: f.access!.label },
    check: (g) => {
      if (g.control === f.control!.label && g.access === f.access!.label) return { ok: true, say: 'Right.' }
      const say = g.control !== f.control!.label ? `The control link goes to the caller, and ${g.control} did not make this call.` : `${f.fn} is not written directly inside ${g.access.replace(/\(.*/, '')}, or that is not the record its caller sees. Look at the text, not at the calls.`
      return { ok: false, say, show: play('runtime-links', { program: d.program, focus: 'calls', links: ['control', 'access'] }) }
    },
  }
}

interface StackTask {
  program: string[]
  /** The call that is running, counting main as 1. */
  at: number
}
/** How many records are on the stack when this call runs, and how many at most? */
function stackTask(d: StackTask): Task {
  const p = readProgram(d.program)
  let now = 0, most = 0, label = ''
  const seen: string[] = []
  run(p, {}, (e, stack) => {
    if (e.t !== 'call') return
    seen.push(e.frame.label)
    most = Math.max(most, stack.length - 1)
    if (e.frame.n === d.at) [now, label] = [stack.length - 1, e.frame.label]
  })
  if (!now) throw new Error(`The program makes fewer than ${d.at} calls.`)
  if (seen.filter((x) => x === label).length > 1) throw new Error(`${label} runs more than once: choose another call.`)
  const answer = { now: String(now), most: String(most), all: String(seen.length) }
  return {
    ask: `Draw the activation tree of the program below. Count main too.\n${d.program.join('\n')}`,
    clue: 'The stack is one path of the tree, from main down to the running call. Its largest size is the number of nodes on the longest path.',
    gaps: [
      { key: 'all', label: 'Calls in all', max: 3 },
      { key: 'now', label: `Records while ${label} runs`, max: 3 },
      { key: 'most', label: 'Records at most', max: 3 },
    ],
    answer,
    check: (g) => {
      const bad = (['all', 'now', 'most'] as const).find((k) => g[k].trim() !== answer[k])
      if (!bad) return { ok: true, say: 'Right.' }
      const say = { all: 'Count one node for every call, also when the same procedure runs again.', now: `Count the nodes on the path from main to ${label}, both ends included.`, most: 'Take the longest path from main to a leaf, not all the nodes.' }[bad]
      return { ok: false, say, show: tree({ tries: [], stack: true }, d.program) }
    },
  }
}

export const views: Views = {
  run: runView('runtime-run'),
  one: view<{ max: number; value: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'how', label: 'Records', options: [['one', 'One record for fact'], ['many', 'A record for each call']] },
      { kind: 'number', key: 'n', label: 'n', min: 1, max: d.max, value: d.value },
    ],
    make: (_, i) => (i.how === 'one' ? oneRecord(Number(i.n)) : play('runtime-many', { program: FACT.map((l) => l.replace('N', i.n)), focus: 'calls' })),
  }),
  place: view<{ items: Thing[] }>({ make: (d) => placing(d.items) }),
  own: view<{ name: string }>({ controls: () => OWN, make: (d, i) => placing([{ name: d.name, size: i.size, copies: i.copies, dies: i.dies } as Thing]) }),
  sort: view<{ items: Thing[]; ask: string }>({
    task: (d) => ({
      ask: d.ask,
      clue: 'Ask three things. Is the size known early? Can two copies be alive at once? Does it die with its call?',
      gaps: d.items.map((t) => ({ key: t.name, label: t.name, options: [...PLACES] })),
      answer: Object.fromEntries(d.items.map((t) => [t.name, placeOf(t)])),
      check: (g) => {
        const bad = d.items.find((t) => g[t.name] !== placeOf(t))
        return bad ? { ok: false, say: `Look at ${bad.name} again.`, show: placing([bad]) } : { ok: true, say: 'Right.' }
      },
    }),
  }),
  gc: view<{ tries: Lines[]; how?: string }>({
    controls: (d) => [
      { kind: 'lines', key: 'program', label: 'Your own steps', tries: d.tries, max: 200 },
      { kind: 'choice', key: 'how', label: 'How garbage is found', options: [['count', 'Count the arrows'], ['mark', 'Mark and sweep']], value: d.how ?? 'count' },
    ],
    make: (_, i) => {
      const lines = i.program.split('\n').filter((l) => l.trim())
      if (!lines.length || lines.length > 12) throw new Error('Write 1 to 12 lines.')
      return collect(lines, i.how)
    },
  }),
  tree: view<TreeData>({
    controls: (d) => [programs(d.tries), ...(d.n ? [{ kind: 'number' as const, key: 'n', ...d.n }] : [])],
    make: (d, i) => tree(d, i.program.split('\n').map((l) => l.replace(/\bN\b/g, i.n ?? 'N'))),
  }),
  record: view<{ x: number; y: number }>({
    controls: (d) => [
      { kind: 'number', key: 'x', label: 'x', min: 0, max: 9, value: d.x },
      { kind: 'number', key: 'y', label: 'y', min: 0, max: 9, value: d.y },
    ],
    make: (_, i) => fields(Number(i.x), Number(i.y)),
  }),
  display: view<{ tries: Lines[] }>({ controls: (d) => [programs(d.tries)], make: (_, i) => display(i.program.split('\n')) }),
  links: view<LinksTask>({ task: linksTask }),
  count: view<StackTask>({ task: stackTask }),
}
