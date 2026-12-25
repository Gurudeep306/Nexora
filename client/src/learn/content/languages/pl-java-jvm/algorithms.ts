import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { different, words } from '../javaInput'
import { whole } from '../own'
import { stories } from './stories'

/*
 * Inside the JVM: bytecode on a stack, methods that get hot, a collector that
 * follows the arrows, and the young and the old part of the heap.
 */


/* ───────────── Bytecode ───────────── */

export const bytecode: Algorithm = {
  id: 'pl-java-jv-bytecode',
  title: 'a + b * 2, one small step at a time',
  blurb: 'javac turns your line into bytecode. The JVM works it off with a stack.',
  legend: { active: 'on top now' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '3', min: 0, max: 99 },
    { name: 'b', label: 'b', type: 'number', default: '4', min: 0, max: 99 },
  ],
  random: () => ({ a: String(rint(1, 20)), b: String(rint(2, 20)) }),
  code: {},
  run: (inp: Inputs) => {
    const a = whole(inp.a, 0, 99)
    const b = whole(inp.b, 0, 99)
    return trace((t) => {
      const S = t.array('s', ['', '', ''], { label: 'the stack, bottom to top', index: false })
      const put = (i: number, v: number) => {
        S.clear()
        for (let k = i; k < 3; k++) S.set(k, '')
        S.set(i, v)
        S.role(i, 'active')
      }
      t.step('start', 'The stack is empty. Each line of bytecode does one tiny thing.')
      put(0, a)
      t.step('a', `Put a on the stack: ${a}.`)
      put(1, b)
      t.step('b', `Put b on top: ${b}.`)
      put(2, 2)
      t.step('two', 'Put a 2 on top.')
      t.ask({ q: 'imul takes the top two. What does it put back?', answer: String(b * 2), wrong: [...new Set([String(a * b), String(a + b), String(b * 2 + 1)])].filter((x) => x !== String(b * 2)).slice(0, 2), why: `The top two are ${b} and 2.` })
      put(1, b * 2)
      t.step('mul', `Take off 2 and ${b}, put back ${b * 2}.`)
      put(0, a + b * 2)
      t.step('add', `Take off ${b * 2} and ${a}, put back ${a + b * 2}.`)
      S.clear().set(0, '')
      t.step('store', `Take it off, and keep it in r: ${a + b * 2}. The same bytecode runs on every computer.`)
    })
  },
}

/* ───────────── Getting hot ───────────── */

const HOT = 3

export const hot: Algorithm = {
  id: 'pl-java-jv-hot',
  title: 'What runs often, gets fast',
  blurb: 'The JVM counts the calls. A method that is hot gets turned into real machine code.',
  legend: { active: 'called now', found: 'machine code' },
  inputs: [{ name: 's', label: 'The calls', type: 'string', default: 'tax tax log tax tax', hint: 'two or three method names' }],
  random: () => ({ s: ['tax log tax tax tax', 'log tax log log tax log', 'tax tax tax log tax', 'sum log sum tax sum sum'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    const calls = words(inp.s, 1, 8)
    const names = [...new Set(calls)]
    if (names.length > 3) throw new Error('Type at most three different names, as often as you like.')
    const again = calls.findIndex((c, i) => calls.slice(0, i).filter((x) => x === c).length >= HOT)
    return trace((t) => {
      const G = t.grid('g', names.map(() => [0, 'read']), { rowLabels: names, colLabels: ['calls', 'how'] })
      const n = names.map(() => 0)
      t.step('start', 'At first, bytecode is read line by line. That is slow, but you can start at once.')
      calls.forEach((c, i) => {
        const r = names.indexOf(c)
        const was = n[r] >= HOT
        n[r]++
        if (i === (again < 0 ? calls.length - 1 : again))
          t.ask({ q: `${c}() is called again. How does it run?`, answer: was ? 'As machine code' : 'Line by line', wrong: [was ? 'Line by line' : 'As machine code'], why: was ? 'It was compiled after its third call, and stays so.' : `It has had fewer than ${HOT} calls so far.` })
        G.clear().set(r, 0, n[r])
        G.role(r, 0, 'active')
        if (n[r] === HOT) {
          t.step('call', `${c}() runs for the ${HOT}rd time. That is hot.`)
          G.clear().set(r, 1, 'fast')
          G.role(r, 1, 'found')
          t.step('compile', `The JIT compiler turns ${c}() into machine code for this very processor.`)
        } else t.step('call', was ? `${c}() runs as machine code: many times faster.` : `${c}(): read line by line.`)
      })
      G.clear()
      t.step('after', `Here ${HOT} calls are enough. The real JVM waits for hundreds or thousands.`)
    })
  },
}

/* ───────────── Mark and sweep ───────────── */

type Node = { id: string; label: string; x: number; y: number }
const NODES: Node[] = [
  { id: 'v', label: 'main', x: 0, y: 0 },
  { id: 'A', label: 'A', x: 24.5, y: 0 },
  { id: 'B', label: 'B', x: 49, y: 0 },
  { id: 'C', label: 'C', x: 49, y: 28 },
  { id: 'D', label: 'D', x: 24.5, y: 34 },
  { id: 'E', label: 'E', x: 0, y: 28 },
]

export const marks: Algorithm = {
  id: 'pl-java-jv-mark',
  title: 'Follow the arrows. The rest is garbage.',
  blurb: 'The collector starts at your variables. What it can’t reach, nobody can ever use again.',
  legend: { active: 'reached now', found: 'alive' },
  inputs: [{ name: 's', label: 'Arrows', type: 'string', default: 'A>B B>C D>E E>D', hint: 'main points to A. Objects: A to E' }],
  random: () => ({ s: ['A>B D>E E>D C>D', 'A>D D>E B>C C>B', 'A>B B>C C>D', 'B>A C>D D>C A>E'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    const typed = String(inp.s ?? '').trim().split(/\s+/)
    if (typed.length > 7 || !typed.every((x) => /^([A-E])>(?!\1)[A-E]$/.test(x))) throw new Error('Type 1 to 7 arrows such as A>B, each from one of A to E to another one.')
    const e = different(typed, 'Type each arrow only once.').map((x) => x.split('>'))
    const live: string[] = []
    const from: Record<string, string> = { A: 'v' }
    const todo = ['A']
    while (todo.length) {
      const x = todo.shift()!
      if (live.includes(x)) continue
      live.push(x)
      for (const [a, b] of e) if (a === x && !live.includes(b)) (from[b] ??= x), todo.push(b)
    }
    const dead = ['A', 'B', 'C', 'D', 'E'].filter((x) => !live.includes(x))
    const pointed = dead.filter((x) => e.some(([, b]) => b === x))
    return trace((t) => {
      const G = t.graph('g', NODES, [{ from: 'v', to: 'A' }, ...e.map(([a, b]) => ({ from: a, to: b }))], { directed: true })
      t.step('start', 'Five objects. A variable in main points to A.')
      live.forEach((x, i) => {
        G.clear()
        live.slice(0, i).forEach((y) => G.role(y, 'found'))
        G.role(x, 'active')
        G.edgeRole(from[x], x, 'found')
        if (i === live.length - 1) {
          const q = pointed[0] ?? dead[0]
          if (q) t.ask({ q: `What will happen to ${q}?`, answer: 'It is cleared away', wrong: ['It stays'], why: pointed.length ? 'Something points to it, but no way leads there from main.' : 'No arrow leads to it.' })
          else t.ask({ q: 'How many objects are garbage?', answer: '0', wrong: ['1', '2'], why: 'Every one was reached.' })
        }
        t.step('mark', x === 'A' ? 'Mark: A can be reached from main, so it is alive.' : `${from[x]} points to ${x}: alive, too.`)
      })
      G.clear()
      live.forEach((y) => G.role(y, 'found'))
      if (dead.length) {
        for (const x of dead) {
          for (const [a, b] of e) if (a === x || b === x) G.removeEdge(a, b)
          G.role(x, 'dim')
          G.note(x, 'free')
        }
        t.step('sweep', `Sweep: ${dead.join(' and ')} ${dead.length > 1 ? 'were' : 'was'} never reached. The memory is free again.`)
      } else t.step('sweep', 'Sweep: nothing to do. All five are alive.')
      t.step('after', pointed.length ? 'An arrow alone does not save you. There must be a way from a variable.' : 'You never free anything yourself. You just let go of it.')
    })
  },
}

/* ───────────── Young and old ───────────── */

export const ages: Algorithm = {
  id: 'pl-java-jv-ages',
  title: 'Most objects die young',
  blurb: 'So new objects get a small place of their own, which is cleared often and quickly.',
  legend: { active: 'new', found: 'moved to old' },
  inputs: [{ name: 's', label: 'New objects', type: 'string', default: 'a B c d e F g', hint: 'capitals live long, small ones die at once' }],
  random: () => ({ s: ['a b C d e f G', 'A b c d E f g h', 'a b c d e', 'a B C d e'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    const w = String(inp.s ?? '').trim().split(/\s+/)
    if (w.length > 9 || !w.every((x) => /^[A-Za-z]$/.test(x))) throw new Error('Type 1 to 9 single letters, with spaces between them.')
    // Old has three places.
    if (w.filter((x) => x !== x.toLowerCase()).length > 3) throw new Error('Type at most three capitals: old has three places here.')
    return trace((t) => {
      const G = t.grid('g', [['', '', ''], ['', '', '']], { rowLabels: ['new', 'old'] })
      let fill = 0
      let old = 0
      let asked = false
      t.step('start', 'Three places for new objects. Making one just takes the next place.')
      for (const x of w) {
        if (fill === 3) {
          const live = [0, 1, 2].map((c) => String(G.rows[0][c])).filter((v) => v !== v.toLowerCase())
                    if (!asked) t.ask({ q: `No place for ${x}. How many of the three must be moved?`, answer: String(live.length), wrong: ['0', '1', '2', '3'].filter((n) => n !== String(live.length)).slice(0, 2), why: 'Only those still in use. Capitals live on.' })
          asked = true
          G.clear()
          for (let c = 0; c < 3; c++) G.set(0, c, '')
          live.forEach((v) => {
            G.set(1, old, v)
            old++
          })
          t.step('minor', live.length ? `Full. ${live.join(' and ')} ${live.length > 1 ? 'move' : 'moves'} to old. The rest is forgotten at one stroke.` : 'Full, and nobody is in use. Start again at the first place: that costs almost nothing.')
          fill = 0
        }
        G.clear().set(0, fill, x)
        G.role(0, fill, 'active')
        fill++
        t.step('make', `new: ${x} ${x === x.toLowerCase() ? 'is used for a moment, and then never again.' : 'stays in use.'}`)
      }
      G.clear()
      t.step('after', 'Dead objects cost nothing. Only the living ones have to be moved.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, bytecode, hot, marks, ages]
