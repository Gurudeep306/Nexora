/*
  The Reading view's picture (lesson 15-03): how code becomes something
  running, from jsrun's own record (knob `read`, engines/jsrun/core/read.ts).

  - Words (code.words): each line of the program as a row of its words, each
    word with what kind of word it is under it (keyword, name, number, text,
    symbol), the way the reader meets them.
  - The tree (code.tree): each top-level statement as its own small tree, as
    the parser groups the words; the words make way for it.
  - Running (code.line, var.set, call.enter, console, error): the statement
    that runs is the current item, and its parts are worked out from the
    inside out: a name shows the value it holds, an operator the value it
    gives ("+ → 42"), a call the values it is given. Values come only from
    the record (literals in the tree, variables from var.set); an operator
    is worked out only for numbers and text with + − × ÷, else it shows no
    value. The variables are the row under the stage; what the program
    printed is a table.
  - A program the reader cannot read: its words stay, the word where the
    reader stopped is an error, and a table says where and why.

  One frame per story step; labels are the program's own text, wrapped,
  never cut (views/grammar.ts).
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Frame } from '../../../motion/model.ts'
import { motion, type Motion, type TreeApi } from '../../../motion/record.ts'
import type { ReadNode, Word } from '../../engines/jsrun/core/read.ts'
import { STATES } from '../grammar.ts'
import { rangeOf, stepLines, eventLine, type StepRange } from '../run.ts'

export const READ_KINDS: ReadonlySet<string> = new Set(['code.words', 'code.tree', 'code.line', 'var.set', 'call.enter', 'console', 'error'])

type Value = number | string | boolean | null

/** A value as the program would write it: text in quotes, numbers as they are. */
export const shown = (v: Value): string => (typeof v === 'string' ? `'${v}'` : String(v))

const plain = (v: unknown): v is Value => v === null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'

/**
 * What a node gives, from the values known: a literal its own value, a name
 * its variable's, an operator its two sides combined (numbers and text, + − * / only).
 * undefined when it cannot be known from the record.
 */
export function valueOf(n: ReadNode, vars: ReadonlyMap<string, Value>): Value | undefined {
  if (n.kind === 'value') return n.value
  if (n.kind === 'name') return n.op !== undefined && vars.has(n.op) ? vars.get(n.op) : undefined
  if (n.kind !== 'operator' || n.children.length !== 2) return undefined
  const a = valueOf(n.children[0], vars)
  const b = valueOf(n.children[1], vars)
  if (a === undefined || b === undefined) return undefined
  if (n.op === '+' && (typeof a === 'string' || typeof b === 'string') && (typeof a === 'string' || typeof a === 'number') && (typeof b === 'string' || typeof b === 'number')) return `${a}${b}`
  if (typeof a !== 'number' || typeof b !== 'number') return undefined
  if (n.op === '+') return a + b
  if (n.op === '-') return a - b
  if (n.op === '*') return a * b
  if (n.op === '/') return b === 0 ? undefined : a / b
  return undefined
}

/** The shallowest node of the trees that starts on a line: the statement that line runs. */
export function statementAt(trees: readonly ReadNode[], line: number): ReadNode | null {
  let level: ReadNode[] = [...trees]
  while (level.length) {
    const hit = level.find((n) => n.line === line)
    if (hit) return hit
    level = level.flatMap((n) => n.children)
  }
  return null
}

/** The innermost-first order of a statement's parts that give a value (operators and names under it). */
function partsOf(n: ReadNode): ReadNode[] {
  return [...n.children.flatMap(partsOf), ...(n.kind === 'operator' || n.kind === 'name' ? [n] : [])]
}

const WORD_KINDS = ['keyword', 'name', 'number', 'text', 'symbol'] as const

function dropStructure(m: Motion, id: string) {
  const i = m.structures.findIndex((s) => s.id === id)
  if (i < 0) return
  m.structures.splice(i, 1)
  for (const b of Object.values(m.blocks)) if (b.of === id) m.removeBlock(b.id)
}

export function readFrames(events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): Frame[] {
  const m = motion({ id: 'eng-read', eyebrow: '', title: '' })
  const kindName = Object.fromEntries(WORD_KINDS.map((k) => [k, t(`eng.ui.read.kind.${k}`)])) as Record<Word['kind'], string>
  /** each node's block id, and each block's node */
  const ids = new Map<ReadNode, string>()
  const label = new Map<ReadNode, string>()
  let trees: ReadNode[] = []
  let words: Word[] = []
  let wordRows: { line: number; ids: string[] }[] = []
  let out: ReturnType<Motion['table']> | null = null
  let printed = 0
  const vars = new Map<string, Value>()

  const showWords = (list: Word[]) => {
    words = list
    const lines = [...new Set(list.map((w) => w.line))].sort((a, b) => a - b)
    wordRows = lines.map((line) => {
      const row = list.filter((w) => w.line === line)
      const id = `w${line}`
      const arr = m.array(id, row.map((w) => w.text), { index: row.map((w) => kindName[w.kind]) })
      m.structure(id).title = t('eng.ui.read.line', { line })
      m.structure(id).textMode = 'wrap'
      return { line, ids: row.map((_, i) => arr.at(i)) }
    })
  }

  const showTrees = (list: ReadNode[]) => {
    for (const r of wordRows) dropStructure(m, `w${r.line}`)
    wordRows = []
    trees = list
    list.forEach((root, i) => {
      const id = `s${i}`
      const tree: TreeApi = m.tree(id, { title: root.to > root.line ? t('eng.ui.read.lines', { from: root.line, to: root.to }) : t('eng.ui.read.line', { line: root.line }) })
      const shape = m.structure(id)
      shape.textMode = 'wrap'
      // A statement's tree is drawn as a tree, never as a binary search tree:
      // a part with one inside part keeps it straight under it, so the tree
      // stays narrow enough to read on a phone.
      shape.binary = false
      let k = 0
      const add = (n: ReadNode): string => {
        const bid = tree.node(n.label, `${id}n${k++}`)
        ids.set(n, bid)
        label.set(n, n.label)
        n.children.forEach((c, side) => tree.attach(bid, add(c), side))
        return bid
      }
      tree.setRoot(add(root))
    })
  }

  /** A node now shows what it gives. */
  const give = (n: ReadNode, v: Value) => {
    const id = ids.get(n)
    if (!id) return
    const text = n.kind === 'value' ? n.label : `${n.label} → ${shown(v)}`
    if (label.get(n) !== text) {
      label.set(n, text)
      m.block(id).fields[0].value = text
    }
    m.mark(id, STATES.done.tone)
  }

  const print = (text: string) => {
    if (!out) {
      out = m.table('out', [t('eng.ui.read.printed')], [], { title: t('eng.ui.read.output') })
      m.structure('out').textMode = 'wrap'
    }
    out.mark(out.add([text], undefined, `o${printed++}`), STATES.changed.tone)
  }

  /** A call node shows what it is given, once it is called: show(42). */
  const called = (st: ReadNode | null, fn: string, known: ReadonlyMap<string, Value>) => {
    const find = (n: ReadNode): ReadNode | null => (n.kind === 'call' && n.op === fn ? n : n.children.map(find).find((x) => x) ?? null)
    const call = st && find(st)
    const id = call && ids.get(call)
    if (!call || !id) return
    const args = call.children.map((c) => {
      const v = valueOf(c, known)
      return v === undefined ? (c.text ?? c.label) : shown(v)
    })
    const text = `${fn}(${args.join(', ')})`
    label.set(call, text)
    m.block(id).fields[0].value = text
    m.mark(id, STATES.done.tone)
  }
  /** the statement the last line run belongs to */
  let current: ReadNode | null = null

  let next = 0
  steps.forEach((s) => {
    m.calm(false)
    // the values known before this step: what the statement it runs reads
    const before = new Map(vars)
    for (; next < events.length && events[next].seq <= s.to; next++) {
      const e = events[next]
      const d = e.data as Record<string, unknown>
      if (e.kind === 'code.words') showWords(d.words as Word[])
      else if (e.kind === 'code.tree') showTrees(d.trees as ReadNode[])
      else if (e.kind === 'code.line' && e.at) {
        const st = statementAt(trees, e.at.line)
        current = st
        if (st) {
          for (const p of partsOf(st)) {
            const v = valueOf(p, before)
            if (v !== undefined) give(p, v)
          }
          const id = ids.get(st)
          if (id) m.mark(id, STATES.current.tone)
        }
      } else if (e.kind === 'call.enter') {
        // the function's own tree is the current item: it runs now
        called(current, String(d.fn), before)
        const fn = trees.find((r) => r.kind === 'function' && r.label.startsWith(`function ${String(d.fn)}(`))
        const id = fn && ids.get(fn)
        if (id) m.mark(id, STATES.current.tone)
      } else if (e.kind === 'var.set' && plain(d.value) && String(d.name) !== 'return') {
        vars.set(String(d.name), d.value)
        m.set({ [String(d.name)]: shown(d.value) })
      } else if (e.kind === 'console') {
        called(current, `console.${String(d.method)}`, before)
        // the statement printing stays the current item
        const id = current && ids.get(current)
        if (id) m.mark(id, STATES.current.tone)
        print(String(d.text))
      }
      else if (e.kind === 'error') {
        const line = e.at?.line ?? 1
        if (!trees.length) {
          // the reader stopped: the word it stopped at (or the last word, at the end of the file)
          const col = e.at?.col ?? 1
          const i = words.findIndex((w) => w.line === line && w.col <= col && col < w.col + w.text.length)
          const at = i >= 0 ? i : words.length - 1
          const w = words[at]
          const row = w && wordRows.find((r) => r.line === w.line)
          if (row && w) m.mark(row.ids[words.filter((x) => x.line === w.line).indexOf(w)], STATES.blocked.tone)
        } else {
          const st = statementAt(trees, line)
          // a name with no value yet is what the error is about
          for (const p of st ? partsOf(st) : []) if (p.kind === 'name' && valueOf(p, before) === undefined && !trees.some((r) => r.kind === 'function' && r.label.startsWith(`function ${p.op}(`))) m.mark(ids.get(p)!, STATES.blocked.tone)
          const id = st && ids.get(st)
          if (id) m.mark(id, STATES.blocked.tone)
        }
        const err = m.table('err', [t('eng.ui.read.where'), t('eng.ui.read.what')], [[t('eng.ui.read.line', { line }), `${String(d.name)}: ${String(d.message)}`]], { title: trees.length ? t('eng.ui.read.stopped-run') : t('eng.ui.read.stopped-read') })
        m.structure('err').textMode = 'wrap'
        void err
      }
    }
    m.step('')
  })
  if (!steps.length) m.step('')
  return m.done().frames
}

/** The step list: what each step did, as sentences. */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return stepLines(events, steps, step, t, READ_KINDS)
}

/** The step's title, in the reading's words: what a line worked out, stored, printed or broke. */
export function stepTitle(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator): string | null {
  const r = rangeOf(steps, step)
  if (!r) return null
  const here = events.slice(r.from, r.to + 1)
  const err = here.find((e) => e.kind === 'error')
  const line = here.find((e) => e.kind === 'code.line')
  if (err) {
    const d = err.data as { name: string; message: string }
    return line ? t('eng.ui.read.title.error', { line: err.at?.line ?? 1, name: d.name, message: d.message }) : t('eng.ui.read.title.unread', { line: err.at?.line ?? 1, name: d.name, message: d.message })
  }
  const enter = here.find((e) => e.kind === 'call.enter')
  if (enter) {
    const p = here.find((e) => e.kind === 'var.set' && plain(e.data.value))
    return p ? t('eng.ui.read.title.call-with', { fn: String(enter.data.fn), name: String(p.data.name), shown: shown(p.data.value as Value) }) : t('eng.ui.read.title.call', { fn: String(enter.data.fn) })
  }
  if (!line?.at) return null
  const print = here.find((e) => e.kind === 'console')
  if (print) return t('eng.ui.read.title.print', { line: line.at.line, text: String(print.data.text) })
  const set = here.find((e) => e.kind === 'var.set' && plain(e.data.value))
  if (set) return t('eng.ui.read.title.set', { line: line.at.line, name: String(set.data.name), shown: shown(set.data.value as Value) })
  // a line that only works something out before a call: the part it works out first
  const trees = (events.find((e) => e.kind === 'code.tree')?.data.trees ?? []) as ReadNode[]
  const st = statementAt(trees, line.at.line)
  const vars = new Map<string, Value>()
  for (const e of events.slice(0, r.from)) if (e.kind === 'var.set' && plain(e.data.value)) vars.set(String(e.data.name), e.data.value)
  const first = st?.children.find((c) => c.kind === 'operator' && valueOf(c, vars) !== undefined)
  if (first) return t('eng.ui.read.title.gives', { line: line.at.line, expr: first.text ?? first.label, shown: shown(valueOf(first, vars)!) })
  return eventLine(t, line)
}
