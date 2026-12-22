import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphNode } from '../../../engine/types'
import type { PlLang } from '../langs'

/*
 * Your first program: its five pictures, one per page. Languages run
 * programs differently, so the steps themselves follow the reader's language
 * (`lang`), not only the code beside them. The code is in in/<language>.ts.
 */

const COMPILED: PlLang[] = ['c', 'cpp', 'java', 'go', 'rust']
const row = (nodes: [string, string][]): GraphNode[] => nodes.map(([id, label], i) => ({ id, label, x: 8 + (84 * i) / (nodes.length - 1), y: 50 }))

/* ── Page 1: your text travels to the CPU ── */

const TOOL: Partial<Record<PlLang, { file: string; tool: string; made: string; vm?: string }>> = {
  c: { file: 'main.c', tool: 'gcc', made: 'hello' },
  cpp: { file: 'main.cpp', tool: 'g++', made: 'hello' },
  go: { file: 'main.go', tool: 'go build', made: 'hello' },
  rust: { file: 'main.rs', tool: 'rustc', made: 'hello' },
  java: { file: 'Main.java', tool: 'javac', made: 'Main.class', vm: 'JVM' },
  python: { file: 'main.py', tool: 'translator', made: 'bytecode', vm: 'Python' },
  js: { file: 'main.js', tool: 'translator', made: 'bytecode', vm: 'Node' },
}

export const pipeline: Algorithm = {
  id: 'pl-run-pipeline',
  title: 'From your text to the CPU',
  legend: { active: 'working now', done: 'already done', found: 'result' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') => {
    const { file, tool, made, vm } = TOOL[lang] ?? TOOL.python!
    const checksNames = COMPILED.includes(lang)
    const nodes: [string, string][] = [['src', file], ['tool', tool], ['made', made], ...(vm ? [['vm', vm] as [string, string]] : []), ['cpu', 'CPU']]
    return trace((t) => {
      const g = t.graph('path', row(nodes), nodes.slice(1).map((n, i) => ({ from: nodes[i][0], to: n[0] })), { label: 'The route', directed: true })
      let last = 'src'
      const go = (to: string, step: string, note: string) => {
        g.clear()
        for (const [id] of nodes.slice(0, nodes.findIndex((n) => n[0] === to))) g.role(id, 'done')
        g.role(to, 'active')
        if (to !== last) g.edgeRole(last, to, 'active')
        last = to
        t.step(step, note)
      }
      go('src', 'write', `${file} is plain text. The CPU cannot read it.`)
      go('tool', 'compile', checksNames ? `${tool} checks every line first. One mistake and nothing runs.` : `The whole file is translated first. Only its grammar is checked.`)
      go('made', 'emit', vm ? `The result is bytecode: simple steps for a pretend computer.` : `The result is machine code, saved as ${made}. This is done once.`)
      if (vm) go('vm', 'load', `${vm} is that pretend computer. It carries out the steps one by one.`)
      go('cpu', 'run', vm ? `The CPU does the real work, through ${vm}.` : `The CPU runs ${made} directly. No translator is needed now.`)
      g.clear()
      for (const [id] of nodes) g.role(id, 'done')
      g.role('cpu', 'found')
      t.print('Hello, world!')
      t.step('output', 'Your text appears on the screen.')
    })
  },
}

/* ── Page 2: one line at a time, top to bottom ── */

const TICKET = ['NexoraGuru Express', 'From: Pune', 'To: Mumbai']

export const lineByLine: Algorithm = {
  id: 'pl-line-by-line',
  title: 'One line at a time',
  legend: { active: 'running now', done: 'finished' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const main = COMPILED.includes(lang)
      const a = t.array('lines', ['print 1', 'print 2', 'print 3'], { label: 'Statements, in order' })
      t.step('start', main ? 'The computer looks for main and starts there.' : 'There is no main: the computer starts at the first line.')
      TICKET.forEach((text, i) => {
        a.clear()
        for (let k = 0; k < i; k++) a.role(k, 'done')
        a.role(i, 'active').ptr('now', i)
        t.print(text)
        t.step(`s${i + 1}`, i === 0 ? 'The first statement prints its line.' : i === 1 ? 'Only when that is finished does the next one run.' : 'The last statement prints the last line.')
      })
      a.clear().ptr('now', null)
      for (let k = 0; k < 3; k++) a.role(k, 'done')
      t.step('end', main ? 'main ends, so the program ends.' : 'No lines are left, so the program ends.')
    }),
}

/* ── Page 3: the cursor ── */

export const cursor: Algorithm = {
  id: 'pl-print-cursor',
  title: 'Where the next character lands',
  legend: { new: 'just printed', window: 'the cursor', done: 'printed' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const g = t.grid('screen', [0, 1, 2].map(() => Array(5).fill('')), { label: 'The screen' })
      let r = 0
      let c = 0
      const mark = (now?: [number, number]) => {
        g.clear()
        for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) if (g.rows[y][x] !== '') g.role(y, x, 'done')
        if (now) g.role(now[0], now[1], 'new')
        g.role(r, c, 'window')
      }
      const put = (s: string, step: string, note: (ch: string, first: boolean) => string) =>
        [...s].forEach((ch, i) => {
          g.set(r, c, ch)
          const at: [number, number] = [r, c]
          c++
          mark(at)
          t.step(step, note(ch, i === 0))
        })
      const newline = (step: string, note: string) => {
        r++
        c = 0
        mark()
        t.step(step, note)
      }
      mark()
      t.step('start', 'The cursor waits at the top left.')
      put('Go', 'a', (ch, first) => (first ? `${ch} lands at the cursor, and the cursor moves right.` : `${ch} lands next to it.`))
      put('al', 'b', (ch, first) => (first ? 'No new line was asked for, so this print carries on here.' : `${ch} lands next to it.`))
      newline('nl', 'A newline moves the cursor down to the start of the next line.')
      put('2-1', 'c', (ch, first) => (first ? 'The next print starts on the new line.' : `${ch} lands next to it.`))
      newline('end', 'Another newline: anything printed later starts below.')
    }),
}

/* ── Page 4: what the computer skips ── */

export const skipping: Algorithm = {
  id: 'pl-skip-comments',
  title: 'What the computer skips',
  legend: { active: 'running now', done: 'finished', dim: 'skipped' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const g = t.grid('src', [['print Pune', ''], ['', 'print Lonavala'], ['print Mumbai', 'last stop']], { label: 'Your file', colLabels: ['statement', 'comment'] })
      t.step('start', 'Three lines. A comment mark hides everything after it on its line.')
      g.role(0, 0, 'active')
      t.print('Pune')
      t.step('s1', 'A statement: it runs.')
      g.role(0, 0, 'done').role(1, 1, 'dim')
      t.step('s2', 'This whole line is behind a comment mark. Nothing happens.')
      g.role(2, 0, 'active')
      t.print('Mumbai')
      t.step('s3', 'The statement in front of the mark runs.')
      g.role(2, 0, 'done').role(2, 1, 'dim')
      t.step('note', 'The note after it is only for people.')
    }),
}

/* ── Page 5: three mistakes, caught at three moments ── */

export const gates: Algorithm = {
  id: 'pl-three-gates',
  title: 'Three mistakes, three moments',
  legend: { active: 'here now', done: 'passed', removed: 'stopped here', found: 'you must notice' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const nodes: [string, string][] = [['src', 'your file'], ['check', 'check'], ['run', 'run'], ['out', 'answer']]
      const g = t.graph('gates', row(nodes), [{ from: 'src', to: 'check' }, { from: 'check', to: 'run' }, { from: 'run', to: 'out' }], { label: 'Every program passes these', directed: true })
      const at = (id: string, role: 'active' | 'removed' | 'found', step: string, note: string) => {
        g.clear()
        const i = nodes.findIndex((n) => n[0] === id)
        for (const [d] of nodes.slice(0, i)) g.role(d, 'done')
        if (i > 0) g.edgeRole(nodes[i - 1][0], id, role === 'active' ? 'active' : role)
        g.role(id, role)
        t.step(step, note)
      }
      at('src', 'active', 'quote', 'Program 1 has a missing quote.')
      at('check', 'removed', 'quote', 'The check finds it. Nothing runs at all.')
      at('src', 'active', 'crash', lang === 'js' ? 'Program 2 asks for the length of nothing.' : 'Program 2 divides by zero.')
      at('check', 'active', 'crash', 'Its grammar is fine, so the check lets it through.')
      at('run', 'removed', 'crash', 'It stops while running, on that line.')
      at('src', 'active', 'sum', 'Program 3 adds where it should multiply.')
      at('check', 'active', 'sum', 'The check has no complaint.')
      at('run', 'active', 'sum', 'It runs to the end.')
      at('out', 'found', 'sum', 'The answer is wrong, and nobody says so. Only you can notice.')
    }),
}

export const algorithms: Algorithm[] = [pipeline, lineByLine, cursor, skipping, gates]
