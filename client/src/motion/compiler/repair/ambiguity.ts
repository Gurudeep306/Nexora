/* Chapter 3, lesson 1: two trees, the signs of ambiguity, the dangling else, and what a repair keeps. */
import { motion } from '../../record.ts'
import type { Motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { readGrammar, ruleText, type Grammar } from '../grammar.ts'
import type { Control } from '../view.ts'
import { countText, depthFor, language, parses, witness, words, type Tree } from './trees.ts'
import { signs, type Sign } from './transform.ts'
import { clip, folded, grammarLines, Growing, heightOf, Lines, list, readWord, said, split, splitText, tokenRow, whole } from './draw.ts'

export interface Named {
  name: string
  rules: string[]
}
export const grammarControl = (grammars: Named[], label = 'Your own grammar, one variable per line'): Control => ({ kind: 'lines', key: 'rules', label, tries: grammars.map((g) => ({ name: g.name, lines: g.rules })), max: 320 })
/** The grammar the reader has set, or the only one of the file. */
export function grammarOf(text: string): Grammar {
  const g = readGrammar(text.split('\n'))
  if (g.rules.length > 14) throw new Error('Use at most 14 rules.')
  return g
}

/** Draws one or two trees of a word, level by level. Returns when the last level is on the stage. */
export function growTrees(m: Motion, g: Grammar, trees: Tree[], full = false, names = ['Tree 1', 'Tree 2']) {
  const shape = full ? whole : folded
  const grow = trees.slice(0, 2).map((t, i) => new Growing(m, `t${i}`, trees.length > 1 ? names[i] : 'Its tree', shape(t)))
  const last = Math.max(...grow.map((x) => heightOf(x.root)))
  const apart = trees.length > 1 ? split(trees[0], trees[1]) : null
  let told = false
  for (let d = 0; d <= last; d++) {
    m.calm()
    const made = grow.map((x) => x.to(d))
    if (!made.flat().length) continue
    if (apart && !told) {
      const spots = grow.map((x, i) => [...x.ids].find(([n]) => n.of === apart[i])?.[1])
      if (spots.every(Boolean)) {
        told = true
        m.mark(spots as string[], 'focus')
        m.step(d ? 'Here the trees part' : 'They part at the top', clip(splitText(g, apart)))
        continue
      }
    }
    made.forEach((ids) => ids[0] && m.mark(ids[0], 'active'))
    if (d) m.step(d === last ? 'Down to the tokens' : 'One level deeper', trees.length > 1 ? 'Each tree goes on in its own way. Read across the leaves: the string is the same.' : 'Every variable on this level has only one rule that still fits the string.')
    else m.step('The top of the tree', clip(`The first rule is ${ruleText(g.rules[trees[0].rule! - 1])}.`))
  }
  m.calm()
}

export function twoTrees(g: Grammar, word: string[], full: boolean): Lesson {
  const m = motion({ id: 'two-trees', eyebrow: 'Ambiguity', title: 'Two trees for one string' })
  new Lines(m, 'g', 'Grammar').show(grammarLines(g))
  tokenRow(m, word)
  const { trees, endless } = parses(g, word)
  m.step('One string', `Start at ${g.start} and look for every way to reach ${said(word)}. Two different trees prove that the grammar is ambiguous.`)
  if (!trees.length) {
    m.step('Not in the language', `No tree has exactly the leaves ${said(word)}, so this grammar does not make the string.`, { result: 'no tree' })
    return m.done()
  }
  growTrees(m, g, trees, full)
  if (trees.length > 1) m.step('Two trees: ambiguous', endless ? 'A variable can turn back into itself here, so there is no last tree. Two are enough for the proof.' : trees.length > 2 ? `There are ${countText(g, word)} trees in all; these are two of them. Two are enough for the proof.` : 'There is no third tree. One such string is enough for the proof.', { result: `${countText(g, word)} trees` })
  else {
    const n = depthFor(g)
    const w = witness(g, n)
    m.step('Only one tree', w === null ? `The whole search ends here. Checked: every other string of up to ${n} tokens has one tree too.` : 'This string proves nothing: one string with two trees is enough, and this grammar has one. Look for it.', { result: '1 tree' })
  }
  return m.done()
}

const SAY: Record<Sign, (v: string) => string> = {
  'both ends': (v) => `This rule starts and ends with ${v}. Used twice, it can be grouped from either end.`,
  'left and right': (v) => `${v} can grow at its left end and at its right end. The order of the two is free.`,
  'turns into itself': (v) => `${v} can turn into itself and add nothing, any number of times.`,
}

function signView(g: Grammar): Lesson {
  const m = motion({ id: 'signs', eyebrow: 'Ambiguity', title: 'Spot it at sight' })
  const rows = g.rules.map((r, i): [string, string] => [String(i + 1), ruleText(r)])
  const box = new Lines(m, 'g', 'Rules').show(rows)
  m.step('Read the rules, not the strings', 'Look for a variable that comes back at both ends, in one rule or in two. That is the sign.')
  const found = signs(g)
  for (const s of found) {
    box.show(rows, s.rules.map(String), 'focus')
    m.step(clip(`${s.v}: ${s.sign}`, 60), clip(`${SAY[s.sign](s.v)}${s.useful ? '' : ` But ${s.v} never ends in a string that ${g.start} can use, so the sign proves nothing.`}`))
  }
  if (!found.length) m.step('No sign', 'No variable comes back at both ends. That is not yet a proof, so test the short strings.')
  box.show(rows)
  const n = depthFor(g, 7, 700)
  const w = witness(g, n)
  if (w === null) {
    m.step('No witness', `Every string of up to ${n} tokens has exactly one tree.${found.some((s) => s.useful) ? ' The witness must be longer.' : ''}`, { result: 'one tree each' })
    return m.done()
  }
  const word = words(w)
  tokenRow(m, word, 'Shortest witness')
  m.step('The shortest witness', `No shorter string has two trees. In the exam, writing down ${said(word)} is the whole proof.`)
  growTrees(m, g, parses(g, word).trees)
  m.step('Ambiguous', `${said(word)} has ${countText(g, word)} trees.`, { result: 'ambiguous' })
  return m.done()
}

/* ------------------------------------------------------------ dangling else */

const ANY = readGrammar(['S → if S | if S else S | x'])
const NEAREST = readGrammar(['S → M | U', 'M → if M else M | x', 'U → if S | if M else U'])
/** Which `if` each `else` joins, as token positions. */
function joins(t: Tree): [number, number][] {
  const out: [number, number][] = []
  let at = 0
  const walk = (n: Tree): void => {
    const kids = n.kids
    if (!kids.length) return void at++
    let mine = -1
    for (const k of kids) {
      if (!k.rule && k.sym === 'if') mine = at
      if (!k.rule && k.sym === 'else') out.push([at, mine])
      walk(k)
    }
  }
  walk(t)
  return out
}

function dangling(word: string[], rule: string): Lesson {
  const g = rule === 'nearest' ? NEAREST : ANY
  const m = motion({ id: 'else', eyebrow: 'Ambiguity', title: 'Whose else is it?' })
  const row = tokenRow(m, word, 'Program (conditions left out)')
  const { trees } = parses(g, word)
  if (!trees.length) throw new Error('This is not a statement. After each if comes a statement, and x is the simplest one. Try: if if x else x')
  const total = word.filter((t) => t === 'if').length
  const elses = word.flatMap((t, i) => (t === 'else' ? [i] : []))
  m.step('Each if may take one else', `${total} if and ${elses.length} else. ${rule === 'nearest' ? 'In the repaired grammar the statement between if and else must be complete.' : 'The grammar says nothing about which if an else belongs to.'}`)
  // One box per token position; only its place in the tree changes from reading to reading.
  const t = m.tree('tree', { title: 'What the program means' })
  t.s.binary = false
  const node = new Map<number, string>()
  word.forEach((w, i) => w !== 'else' && node.set(i, t.node(w === 'if' ? 'if' : 'x')))
  const place = (tree: Tree) => {
    for (const id of node.values()) t.s.children![id] = [null, null]
    t.s.edgeStyle = {}
    let at = 0
    const walk = (n: Tree): string => {
      const kids = n.kids
      if (kids.length === 1 && kids[0].rule) return walk(kids[0])
      const me = node.get(at++)!
      if (kids[0].sym !== 'if') return me
      t.attach(me, walk(kids[1]), 0)
      if (kids.length === 4) {
        at++
        const e = walk(kids[3])
        t.attach(me, e, 1)
        t.s.edgeStyle![`${me}>${e}`] = { label: 'else', tone: 'active' }
      }
      return me
    }
    t.setRoot(walk(tree))
  }
  trees.slice(0, 4).forEach((tree, k) => {
    m.calm()
    place(tree)
    const j = joins(tree)
    for (const [e, i] of j.slice(-1)) {
      m.mark(row.at(e), 'active')
      m.mark(row.at(i), 'focus')
    }
    const which = (i: number) => `if number ${word.slice(0, i + 1).filter((x) => x === 'if').length}`
    m.step(trees.length > 1 ? `Reading ${k + 1}` : 'The only reading', j.length ? clip(`${list(j.map(([e, i]) => `Else number ${elses.indexOf(e) + 1} belongs to ${which(i)}`))}.`) : 'There is no else, so nothing is open to choose.')
  })
  m.calm()
  m.step(trees.length > 1 ? `${trees.length} readings of one program` : 'One tree', trees.length > 1 ? 'The tokens never changed. Only the else moved to another if, and the program does something else.' : rule === 'nearest' && elses.length ? 'Each else has exactly one place: the nearest if that is still free. Every language with this form uses this rule.' : 'Every else has only one if that it can join.', { result: `${trees.length} ${trees.length > 1 ? 'trees' : 'tree'}` })
  return m.done()
}

/* ------------------------------------------------------------ same strings */

function same(a: Named, b: Named, rows: number): Lesson {
  const [ga, gb] = [readGrammar(a.rules), readGrammar(b.rules)]
  const m = motion({ id: 'same', eyebrow: 'Repair', title: 'The same strings, other trees' })
  new Lines(m, 'a', a.name).show(grammarLines(ga))
  new Lines(m, 'b', b.name).show(grammarLines(gb))
  const n = Math.min(depthFor(ga, 9, 500), depthFor(gb, 9, 500))
  const [la, lb] = [language(ga, n), language(gb, n)]
  const len = (w: string) => words(w).length
  const all = [...new Set([...la, ...lb])].sort((x, y) => len(x) - len(y) || (x < y ? -1 : 1))
  const bad = all.find((w) => !la.includes(w) || !lb.includes(w))
  const shown = all.slice(0, rows)
  if (bad !== undefined && !shown.includes(bad)) shown[shown.length - 1] = bad
  const G = m.grid('n', shown.map(() => [null, null]), { title: 'Parse trees', rowHeads: shown.map(said), colHeads: [a.name, 'New'] })
  m.step('List both languages', 'Shortest string first. For each one, count its parse trees in both grammars.')
  shown.forEach((w, r) => {
    m.calm()
    const [x, y] = [la, lb].map((l, i) => (l.includes(w) ? countText([ga, gb][i], words(w)) : 'none'))
    const short = (t: string) => (t === 'endlessly many' ? '∞' : t === 'none' ? '0' : t)
    G.set(r, 0, short(x)).set(r, 1, short(y))
    G.mark(r, 0, 'active').mark(r, 1, x === 'none' || y === 'none' ? 'error' : 'active')
    m.step(clip(said(w), 60), x === 'none' || y === 'none' ? `Only ${x === 'none' ? b.name : a.name} makes this string. The two languages differ, so this is not a repair.` : x === y ? `Both grammars make it, with the same number of trees: ${x}.` : `Both grammars make it. ${a.name} gives ${x} trees and ${b.name} gives ${y}.`)
  })
  m.calm()
  const one = lb.every((w) => parses(gb, words(w), 2).trees.length === 1)
  m.step(bad === undefined ? 'The language stayed' : 'The language changed', bad === undefined ? `All ${la.length} strings of up to ${n} tokens are the same. ${one ? 'Only the number of trees fell, to one for each string.' : `${b.name} still has a string with two trees.`}` : `${said(bad)} is the shortest string that only one of them makes.`, { result: bad === undefined ? (one ? 'same language, one tree' : 'same language, still ambiguous') : 'another language' })
  return m.done()
}

/* ------------------------------------------------------------------- views */

export interface TwoTrees {
  grammars: Named[]
  tries: string[]
  full?: boolean
}
export const ambiguityViews = {
  'two-trees': {
    controls: (d: TwoTrees): Control[] => [grammarControl(d.grammars), { kind: 'text', key: 'word', label: 'Your own string', tries: d.tries, max: 40 }],
    make: (d: TwoTrees, i: Record<string, string>) => {
      const g = grammarOf(i.rules)
      return twoTrees(g, readWord(g, i.word), !!d.full)
    },
  },
  signs: {
    controls: (d: { grammars: Named[] }): Control[] => [grammarControl(d.grammars)],
    make: (_: { grammars: Named[] }, i: Record<string, string>) => signView(grammarOf(i.rules)),
  },
  else: {
    controls: (d: { tries: string[]; only?: 'any' | 'nearest' }): Control[] => [
      { kind: 'text', key: 'word', label: 'if, else and x', tries: d.tries, max: 60 },
      { kind: 'choice', key: 'rule', label: 'Grammar', options: [['any', 'As written'], ['nearest', 'Repaired']], value: d.only ?? 'any' },
    ],
    make: (_: unknown, i: Record<string, string>) => {
      const w = i.word.trim().split(/\s+/).filter(Boolean)
      const odd = w.find((t) => !['if', 'else', 'x'].includes(t))
      if (odd) throw new Error(`Use only if, else and x. ${odd} is something else.`)
      if (!w.length || w.length > 10) throw new Error('Use 1 to 10 words.')
      return dangling(w, i.rule)
    },
  },
  same: {
    controls: (d: { from: Named; to: Named[]; rows?: number }): Control[] => (d.to.length > 1 ? [{ kind: 'choice', key: 'to', label: 'Compare with', options: d.to.map((x, k) => [String(k), x.name]) }] : []),
    make: (d: { from: Named; to: Named[]; rows?: number }, i: Record<string, string>) => same(d.from, d.to[Number(i.to ?? 0)], d.rows ?? 6),
  },
}
