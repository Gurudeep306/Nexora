/* Chapter 3, lesson 4 and the tasks: one string in two grammars, a language built rule by rule, needless brackets, and grammars the reader writes. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { readGrammar, ruleText, type Grammar } from '../grammar.ts'
import type { Control, Task } from '../view.ts'
import { growTrees, twoTrees, type Named } from './ambiguity.ts'
import { order, readTable, text, tokens, tree, type Level } from './ops.ts'
import { clip, grammarLines, Lines, readWord, said, tokenRow } from './draw.ts'
import { depthFor, difference, language, makes, parses, witness, words, type Tree } from './trees.ts'
import { leftCycle } from './transform.ts'

/* ----------------------------------------------- one string, two grammars */

interface Line {
  form: string[]
  /** The rule used to reach it (0 for the start). */
  rule: number
}
/** The leftmost derivation of a tree. */
function derivation(g: Grammar, t: Tree): Line[] {
  const out: Line[] = [{ form: [g.start], rule: 0 }]
  let open: Tree[] = [t]
  for (;;) {
    const i = open.findIndex((x) => x.rule)
    if (i < 0) return out
    const x = open[i]
    open = [...open.slice(0, i), ...x.kids, ...open.slice(i + 1)]
    out.push({ form: open.map((k) => k.sym), rule: x.rule! })
  }
}
const lead = (g: Grammar, form: string[]) => {
  const i = form.findIndex((s) => g.vars.includes(s))
  return i < 0 ? form.length : i
}
const fits = (g: Grammar, form: string[], word: string[]) => form.slice(0, lead(g, form)).every((s, i) => s === word[i])
/** The derivation that follows the string farthest before it is stuck. */
function farthest(g: Grammar, word: string[]): Line[] {
  let best: Line[] = [{ form: [g.start], rule: 0 }]
  const todo = [best]
  const seen = new Set<string>()
  for (let n = 0; todo.length && n < 4000; n++) {
    const path = todo.shift()!
    const { form } = path[path.length - 1]
    const i = lead(g, form)
    if (i > lead(g, best[best.length - 1].form)) best = path
    if (i === form.length || form.length > word.length + 3) continue
    g.rules.forEach((r, k) => {
      if (r.lhs !== form[i]) return
      const next = [...form.slice(0, i), ...r.rhs, ...form.slice(i + 1)]
      if (seen.has(next.join(' ')) || !fits(g, next, word)) return
      seen.add(next.join(' '))
      todo.push([...path, { form: next, rule: k + 1 }])
    })
  }
  return best
}

function both(a: Named, b: Named, word: string[]): Lesson {
  const g = [readGrammar(a.rules), readGrammar(b.rules)]
  const name = [a.name, b.name]
  const m = motion({ id: 'both', eyebrow: 'Which grammar?', title: 'One string, two grammars' })
  const box = g.map((x, i) => new Lines(m, `g${i}`, name[i]).show(grammarLines(x)))
  const row = tokenRow(m, word, 'To derive')
  const now = g.map((x, i) => new Lines(m, `d${i}`, name[i]).show([['d', x.start]]))
  const ok = g.map((x) => makes(x, word))
  const runs = g.map((x, i) => (ok[i] ? derivation(x, parses(x, word, 1).trees[0]) : farthest(x, word)))
  m.step('Derive it in both at once', 'Always replace the first variable, and keep only what still fits the string. Both must end exactly at the last token.')
  const most = Math.max(...runs.map((r) => r.length))
  for (let k = 1; k < most; k++) {
    m.calm(false)
    const text: string[] = []
    let fit = word.length
    runs.forEach((r, i) => {
      box[i].show(grammarLines(g[i]))
      if (k >= r.length) return
      now[i].show([['d', said(r[k].form)]])
      const rule = g[i].rules[r[k].rule - 1]
      box[i].mark(rule.lhs, i ? 'focus' : 'active')
      text.push(`${name[i]}: ${ruleText(rule)}`)
      fit = Math.min(fit, lead(g[i], r[k].form))
    })
    for (let i = 0; i < Math.min(fit, word.length); i++) m.mark(row.at(i), 'done')
    m.step(`Step ${k}`, clip(text.join(' · ')))
  }
  m.calm(false)
  runs.forEach((r, i) => {
    box[i].show(grammarLines(g[i]))
    const { form } = r[r.length - 1]
    now[i].mark('d', ok[i] ? 'done' : 'error')
    if (ok[i]) return
    const at = lead(g[i], form)
    m.step(`${name[i]} is stuck`, clip(at < word.length ? `The rest of the string is ${said(word.slice(at))}. ${form[at] ?? 'Nothing'} cannot lead there, and no other path gets farther.` : `The string has ended, but ${said(form.slice(at)) || 'the grammar'} still has to write something.`))
  })
  m.step(ok[0] && ok[1] ? 'Both make it' : ok[0] || ok[1] ? `Only ${name[ok[0] ? 0 : 1]} makes it` : 'Neither makes it', ok[0] && ok[1] ? 'One string is not a proof for all. Test the shortest string and one that must be refused as well.' : 'One string that fails is enough to rule a grammar out.', { result: `${name[0]}: ${ok[0] ? 'yes' : 'no'} · ${name[1]}: ${ok[1] ? 'yes' : 'no'}` })
  return m.done()
}

/* ------------------------------------------------- a language, rule by rule */

interface Stage {
  title: string
  why: string
  /** The lines that are new or changed; the others stay. */
  rules: string[]
}
function assemble(stages: Stage[], text: string): Lesson {
  const m = motion({ id: 'assemble', eyebrow: 'Write a grammar', title: 'Rule by rule' })
  const lines = new Map<string, string>()
  const after = stages.map((s) => {
    for (const l of s.rules) lines.set(l.split('→')[0].trim(), l)
    return [...lines.values()]
  })
  const last = readGrammar(after[after.length - 1])
  const word = readWord(last, text, 16)
  const box = new Lines(m, 'g', 'Grammar')
  const row = tokenRow(m, word, 'Test program')
  let made = false
  stages.forEach((s, k) => {
    const g = readGrammar(after[k])
    box.show(grammarLines(g), s.rules.map((l) => l.split('→')[0].trim()))
    const can = word.every((t) => g.terminals.includes(t)) && makes(g, word)
    row.s.order!.forEach((id, i) => m.mark(id!, can ? 'done' : g.terminals.includes(word[i]) ? null : 'muted'))
    m.step(clip(s.title, 60), clip(`${s.why} ${can ? (made ? 'The test program still passes.' : 'Now the test program passes.') : 'The test program does not pass yet.'}`))
    made = can
  })
  m.calm(false)
  row.s.order!.forEach((id) => m.mark(id!, null))
  box.show(grammarLines(last))
  const { trees } = parses(last, word)
  if (!trees.length) {
    m.step('Not a program of this language', `The finished grammar has no tree for ${said(word)}.`, { result: 'refused' })
    return m.done()
  }
  growTrees(m, last, trees)
  m.step(trees.length === 1 ? 'One tree' : 'More than one tree', trees.length === 1 ? 'Each node is one rule, written by its tokens. Its children are the statements and lists inside.' : 'A string with two trees: the grammar must still be repaired.', { result: trees.length === 1 ? 'accepted, one tree' : 'ambiguous' })
  return m.done()
}

/* --------------------------------------------------------- needless brackets */

function brackets(src: string, table: Level[]): Lesson {
  const toks = tokens(src, table)
  if (toks.length > 19) throw new Error('Use at most 19 operands, operators and brackets.')
  const meaning = text(tree(toks, table))
  const open: number[] = []
  const pairs: [number, number][] = []
  toks.forEach((t, i) => {
    if (t === '(') open.push(i)
    if (t === ')') pairs.push([open.pop()!, i])
  })
  if (!pairs.length) throw new Error('Write at least one pair of brackets.')
  const m = motion({ id: 'brackets', eyebrow: 'Write a grammar', title: 'Does this bracket change anything?' })
  new Lines(m, 't', 'Table, strongest first').show(table.map((l, i) => [String(i), `${l.ops.join('  ')}   from the ${l.side}`]))
  const row = m.array('line', toks, { title: 'The expression', index: false })
  row.s.fitted = true
  const ids = toks.map((_, i) => row.at(i))
  m.step('Take a pair away and look again', 'If the operators are still done in the same order, the pair was not needed.')
  let gone: number[] = []
  let needless = 0
  for (const [a, b] of pairs) {
    m.calm(false)
    const without = toks.filter((_, i) => i !== a && i !== b && !gone.includes(i))
    const now = text(tree(without, table))
    const free = now === meaning
    m.mark([ids[a], ids[b]], free ? 'warn' : 'focus')
    const inside = toks.slice(a + 1, b).filter((_, i) => !gone.includes(i + a + 1)).join(' ')
    m.step(clip(free ? `( ${inside} ) is not needed` : `( ${inside} ) is needed`, 60), clip(free ? 'Without it the table gives the same tree. A grammar with no needless brackets must refuse this pair.' : `Without it the meaning changes to ${now}.`))
    if (!free) continue
    needless++
    gone = [...gone, a, b]
    row.s.order = row.s.order!.filter((x) => x !== ids[a] && x !== ids[b])
    m.removeBlock(ids[a])
    m.removeBlock(ids[b])
  }
  m.calm(false)
  const root = tree(toks, table)
  const short = text(root, table)
  m.step(needless ? 'What is left' : 'Every pair is needed', `${order(root, table).length} operators, done in the same order as before.`, { result: short })
  return m.done()
}

/* ------------------------------------------------------------------- tasks */

interface Find {
  rules: string[]
  ask: string
  clue: string
  answer: string
}
function find(d: Find): Task {
  const g = readGrammar(d.rules)
  return {
    ask: d.ask,
    clue: d.clue,
    gaps: [{ key: 'word', label: 'String', max: 30 }],
    answer: { word: d.answer },
    check: ({ word }) => {
      try {
        const w = readWord(g, word)
        const n = parses(g, w).trees.length
        const show = twoTrees(g, w, false)
        if (!n) return { ok: false, say: `The grammar does not make ${said(w)}.`, show }
        if (n < 2) return { ok: false, say: `${said(w)} has only one tree. Watch it grow: nowhere is there a choice.`, show }
        const best = words(witness(g, w.length)!)
        return { ok: true, say: best.length < w.length ? `Right. A shorter one exists too, with ${best.length} token${best.length === 1 ? '' : 's'}.` : 'Right, and no shorter string does it.', show }
      } catch (e) {
        return { ok: false, say: (e as Error).message }
      }
    },
  }
}

interface Write {
  ask: string
  clue: string
  /** The grammar in order; a line that ends in "→ ?" is written by the reader. */
  lines: string[]
  /** The reader's lines, by variable. */
  answer: Record<string, string>
  /** The language to keep, when it is not the one of the answer. */
  same?: string[]
  also?: ('one tree' | 'not left recursive' | 'same meaning')[]
}
/** How a tree groups its string: a pair of brackets for every node with two children or more. */
const grouping = (t: Tree): string => (!t.rule ? t.sym : t.kids.length === 1 ? grouping(t.kids[0]) : `(${t.kids.map(grouping).join(' ')})`)
function write(d: Write): Task {
  const fill = (given: Record<string, string>) => d.lines.map((l) => (l.endsWith('?') ? l.replace('?', given[l.split('→')[0].trim()]) : l))
  const target = readGrammar(d.same ?? fill(d.answer))
  const gaps = d.lines.filter((l) => l.endsWith('?')).map((l) => l.split('→')[0].trim())
  return {
    ask: d.ask,
    clue: d.clue,
    gaps: gaps.map((v) => ({ key: v, label: `${v} →`, max: 60 })),
    answer: d.answer,
    check: (given) => {
      try {
        const g = readGrammar(fill(given))
        const loop = leftCycle(g)
        if (d.also?.includes('not left recursive') && loop) return { ok: false, say: `${loop[0]} can still come first in itself: ${[...loop, loop[0]].join(' → ')}.` }
        const n = Math.min(depthFor(g, 7, 900), depthFor(target, 7, 900))
        const diff = difference(target, g, n)
        if (diff) return { ok: false, say: diff.from === 'a' ? `${said(diff.word)} is missing: it belongs to the language, and yours does not make it.` : `Yours also makes ${said(diff.word)}, which does not belong to the language.`, show: twoTrees(diff.from === 'a' ? target : g, words(diff.word), false) }
        const w = d.also?.includes('one tree') ? witness(g, n) : null
        if (w !== null) return { ok: false, say: `The language is right, but ${said(w)} has two trees.`, show: twoTrees(g, words(w), false) }
        const other = d.also?.includes('same meaning') ? language(target, n).find((x) => grouping(parses(g, words(x), 1).trees[0]) !== grouping(parses(target, words(x), 1).trees[0])) : undefined
        if (other !== undefined) return { ok: false, say: `The strings are right, but ${said(other)} is grouped in another way than the question asks.`, show: twoTrees(g, words(other), false) }
        return { ok: true, say: `Right. Checked on every string of up to ${n} tokens.` }
      } catch (e) {
        return { ok: false, say: (e as Error).message }
      }
    },
  }
}

export const writeViews = {
  both: {
    controls: (d: { left: Named; right: Named; tries: string[] }): Control[] => [{ kind: 'text', key: 'word', label: 'Your own string', tries: d.tries, max: 60 }],
    make: (d: { left: Named; right: Named }, i: Record<string, string>) => both(d.left, d.right, readWord(readGrammar([...d.left.rules]), i.word, 12)),
  },
  assemble: {
    controls: (d: { stages: Stage[]; tries: string[] }): Control[] => [{ kind: 'text', key: 'word', label: 'Your own program', tries: d.tries, max: 90 }],
    make: (d: { stages: Stage[] }, i: Record<string, string>) => assemble(d.stages, i.word),
  },
  brackets: {
    controls: (d: { tables: { name: string; table: string[] }[]; tries: string[] }): Control[] => [
      { kind: 'lines', key: 'table', label: 'Your own table, strongest level first: operators, then left or right', tries: d.tables.map((t) => ({ name: t.name, lines: t.table })), max: 120 },
      { kind: 'text', key: 'line', label: 'Your own expression', tries: d.tries, max: 50 },
    ],
    make: (_: unknown, i: Record<string, string>) => brackets(i.line, readTable(i.table.split('\n'))),
  },
  find: { task: find },
  write: { task: write },
}
