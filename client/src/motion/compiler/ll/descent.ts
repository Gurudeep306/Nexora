/*
  Chapter 4, lesson 4: a grammar as functions that call each other, and one
  string parsed from the root and from the leaves.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { automaton, cut, isA, llRun, lrRun, readGrammar, ruleText, starts, type Grammar } from '../grammar.ts'
import { parseTree } from '../draw.ts'
import { view, type Views } from '../view.ts'
import { END, EPS, leftRecursion, rhsText, short } from './parts.ts'

const nameOf = (v: string) => v.replace(/['′]/g, '1')
const quote = (t: string) => (/^\w+$/.test(t) ? t : `'${t}'`)

/** One function per variable, as a student writes it. `line[n]` is where rule n is (from 1), `head[v]` where v's function begins. */
export function functionsOf(g: Grammar) {
  const lines: string[] = []
  const line: number[] = []
  const head: Record<string, number> = {}
  const miss: Record<string, number> = {}
  for (const v of g.vars) {
    const mine = g.rules.flatMap((r, n) => (r.lhs === v ? [n] : []))
    const body = (n: number) => g.rules[n].rhs.map((s) => (g.vars.includes(s) ? `${nameOf(s)}();` : `match(${quote(s)});`)).join(' ')
    head[v] = lines.length + 1
    if (mine.length === 1) {
      line[mine[0]] = lines.length + 1
      miss[v] = lines.length + 1
      lines.push(`void ${nameOf(v)}() { ${body(mine[0]) || '/* ε */'} }`)
      continue
    }
    lines.push(`void ${nameOf(v)}() {`)
    let word = 'if'
    for (const n of mine.filter((k) => g.rules[k].rhs.length)) {
      line[n] = lines.length + 1
      lines.push(`  ${word} (${[...starts(g, g.rules[n].rhs)].map((t) => `next == ${quote(t)}`).join(' || ')}) { ${body(n)} }`)
      word = 'else if'
    }
    const none = mine.find((k) => !g.rules[k].rhs.length)
    if (none !== undefined) line[none] = lines.length + 1
    miss[v] = lines.length + 1
    lines.push(none !== undefined ? '  else return; /* ε */' : '  else error();', '}')
  }
  return { lines, line, head, miss }
}

export interface Event {
  kind: 'call' | 'match' | 'error' | 'end' | 'loop'
  /** The calls that are open, the oldest first. */
  open: string[]
  v?: string
  rule?: number
  read: number
  /** How many calls finished just before this. */
  back: number
}
/** What the functions do on one input, call by call: exactly the printed code. */
export function descend(g: Grammar, word: string[], most = 60): Event[] {
  const out: Event[] = []
  const rest = [...word, END]
  let read = 0
  let back = 0
  const open: string[] = []
  const since: number[] = []
  const say = (e: Omit<Event, 'open' | 'read' | 'back'>) => {
    out.push({ ...e, open: [...open], read, back })
    back = 0
  }
  const call = (v: string): boolean => {
    open.push(v)
    since.push(read)
    const t = rest[read]
    const mine = g.rules.flatMap((r, n) => (r.lhs === v ? [n] : []))
    // One rule: the function does not look at the next token at all.
    const rule = mine.length === 1 ? mine[0] : (mine.find((n) => g.rules[n].rhs.length && starts(g, g.rules[n].rhs).has(t)) ?? mine.find((n) => !g.rules[n].rhs.length))
    say({ kind: 'call', v, rule })
    if (rule === undefined) {
      say({ kind: 'error', v })
      return false
    }
    if (open.filter((x, i) => x === v && since[i] === read).length > 3 || out.length > most) {
      say({ kind: 'loop', v })
      return false
    }
    for (const s of g.rules[rule].rhs) {
      if (g.vars.includes(s)) {
        if (!call(s)) return false
      } else {
        if (rest[read] !== s) {
          say({ kind: 'error', v: s })
          return false
        }
        read++
        say({ kind: 'match', v: s })
      }
    }
    open.pop()
    since.pop()
    back++
    return true
  }
  if (call(g.start)) say(rest[read] === END ? { kind: 'end' } : { kind: 'error', v: END })
  return out
}

/** The code, the calls that are open, the input and the tree of calls. */
function descentRun(g: Grammar, word: string[], tree: boolean): Lesson {
  const f = functionsOf(g)
  const m = motion({ id: 'll-descent', eyebrow: 'Recursive descent', title: 'One function per variable', code: { lang: 'C', lines: f.lines } })
  const input = m.array('input', [...word, END], { title: 'Input', index: false })
  const calls = m.stack('calls', [], { title: 'Open calls' })
  const T = tree ? parseTree(m, 'tree', 'The calls as a tree') : null
  m.point('next', input.at(0))
  const nodes: string[] = []
  const count: number[] = []
  const hang = (label: string) => {
    if (!T) return ''
    const id = T.node(label)
    if (!nodes.length) T.setRoot(id)
    else T.attach(nodes[nodes.length - 1], id, count[count.length - 1]++)
    return id
  }
  for (const e of descend(g, word)) {
    m.calm()
    for (let i = 0; i < e.back; i++) {
      calls.pop()
      nodes.pop()
      count.pop()
    }
    const done = e.back ? `${e.back > 1 ? `${e.back} calls are` : 'One call is'} finished and ${e.back > 1 ? 'leave' : 'leaves'} the stack. ` : ''
    const t = [...word, END][e.read]
    if (e.kind === 'call') {
      m.mark(calls.push(`${nameOf(e.v!)}()`), 'active')
      const node = hang(e.v!)
      if (node) {
        m.mark(node, 'active')
        nodes.push(node)
        count.push(0)
      }
      const r = e.rule === undefined ? null : g.rules[e.rule]
      if (r && !r.rhs.length) hang(EPS)
      const only = g.rules.filter((x) => x.lhs === e.v).length === 1
      m.step(`Call ${nameOf(e.v!)}()`, short([`${done}${!r ? `No line of ${nameOf(e.v!)} accepts ${t}.` : only ? `It has one rule, ${ruleText(r)}, so it does not even look at the next token.` : r.rhs.length ? `The next token is ${t}, so it follows ${ruleText(r)}.` : `The next token ${t} starts no other rule, so it returns at once: ${ruleText(r)}.`}`]), { line: e.rule === undefined ? f.miss[e.v!] : f.line[e.rule] })
      continue
    }
    if (e.kind === 'match') {
      m.mark(input.at(e.read - 1), 'done')
      m.point('next', input.at(e.read))
      const leaf = hang(e.v!)
      if (leaf) m.mark(leaf, 'done')
      m.step(`match ${e.v}`, `${done}${nameOf(e.open.at(-1)!)}() needs ${e.v}, and it is there.${e.read === 1 ? ' Move to the next token; the parser never goes back.' : ''}`)
      continue
    }
    if (e.kind === 'loop') {
      m.mark(calls.top!, 'error')
      m.step('It never stops', `${nameOf(e.v!)}() keeps coming back while the next token is still ${t}. Nothing is read, so nothing can change, and the stack grows until memory ends.`, { result: 'stack overflow' })
      break
    }
    if (e.kind === 'error') {
      m.mark(input.at(e.read), 'error')
      m.step('Error', e.v === END ? `${g.start}() is finished, but ${t} is still there.` : `${done}${g.vars.includes(e.v!) ? `No rule of ${e.v} can start with ${t}.` : `${e.v} is needed here, but the next token is ${t}.`}`, { result: 'rejected' })
      break
    }
    m.mark(input.at(e.read), 'done')
    m.step('Accepted', 'The first call has returned and the next token is $. Every call was one inner node of the parse tree.', { result: 'accepted' })
  }
  return m.done()
}

/** One tree, made in two orders: from the root down, or from the leaves up. */
export function orderRun(g: Grammar, word: string[], way: string): Lesson {
  if (!isA(g, 'll1')) throw new Error('This figure needs an LL(1) grammar.')
  const run = llRun(g, word)
  if (run[run.length - 1].action !== 'accept') throw new Error(`${word.join(' ') || EPS} cannot be made with these rules.`)
  const m = motion({ id: 'll-order', eyebrow: 'Two families', title: way === 'down' ? 'From the root' : 'From the leaves' })
  const T = parseTree(m, 'tree', way === 'down' ? 'Top-down' : 'Bottom-up')
  // The finished tree first, then the inner nodes in the order this parser finds them.
  const uses = run.flatMap((r) => (typeof r.action === 'number' ? [r.action - 1] : []))
  const inner: { id: string; rule: number; kids: string[] }[] = []
  const build = (): string => {
    const rule = uses[inner.length]
    const me = { id: T.node(g.rules[rule].lhs), rule, kids: [] as string[] }
    inner.push(me)
    const rhs = g.rules[rule].rhs
    ;(rhs.length ? rhs : [EPS]).forEach((s, i) => {
      const kid = g.vars.includes(s) ? build() : T.node(s)
      T.attach(me.id, kid, i)
      me.kids.push(kid)
    })
    return me.id
  }
  T.setRoot(build())
  for (const id of Object.keys(m.blocks)) m.mark(id, 'muted')
  const post: typeof inner = []
  const walk = (id: string) => {
    const n = inner.find((x) => x.id === id)
    if (!n) return
    n.kids.forEach(walk)
    post.push(n)
  }
  walk(inner[0].id)
  const order = way === 'down' ? inner : post
  let form = way === 'down' ? [g.start] : [...word]
  if (way === 'down') m.mark(inner[0].id, 'done')
  else for (const id of Object.keys(m.blocks)) if (!inner.some((n) => n.id === id)) m.mark(id, 'done')
  m.step(way === 'down' ? `Start with ${g.start}` : 'Start with the tokens', way === 'down' ? 'Only the root is known. The parser must choose which rule to use, and the next token is its only help.' : 'Only the leaves are known. The parser looks for a right side that is already complete.')
  for (const [k, n] of order.entries()) {
    const r = g.rules[n.rule]
    for (const x of Object.values(m.blocks)) if (x.tone !== 'muted') x.tone = 'done'
    if (way === 'down') {
      n.kids.forEach((id) => m.mark(id, 'done'))
      const i = form.findIndex((s) => g.vars.includes(s))
      form = [...form.slice(0, i), ...r.rhs, ...form.slice(i + 1)]
    } else {
      const row = lrForms(g, word)[k]
      form = row
    }
    m.mark(n.id, 'active')
    m.block(n.id).fields[0].value = `${r.lhs}${[...String(k + 1)].map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join('')}`
    m.step(`${k + 1}. ${way === 'down' ? ruleText(r) : `${rhsText(r)} becomes ${r.lhs}`}`.slice(0, 60), way === 'down' ? `Replace the first variable. The form is now ${form.join(' ') || EPS}.` : `The right side is complete, so put ${r.lhs} above it. The form is now ${form.join(' ')}.`)
  }
  for (const x of Object.values(m.blocks)) x.tone = 'done'
  m.step(way === 'down' ? 'A leftmost derivation' : 'A rightmost derivation, backwards', way === 'down' ? 'The first variable was replaced each time, so the numbers follow the tree from the root.' : 'Read the forms from the last to the first: each time the last variable is replaced. The root comes at the very end.', { result: way === 'down' ? 'leftmost' : 'rightmost, in reverse' })
  return m.done()
}
/** The forms after each reduction of the bottom-up run. */
function lrForms(g: Grammar, word: string[]): string[][] {
  const how = (['slr', 'lalr', 'lr1'] as const).find((x) => isA(g, x))
  if (!how) throw new Error('This grammar has no LR(1) parser.')
  const rows = lrRun(g, automaton(g, how), word)
  return rows.flatMap((r, i) => (typeof r.action === 'number' ? [[...rows[i + 1].symbols, ...rows[i + 1].rest.slice(0, -1)]] : []))
}

interface Run {
  rules: string[]
  tries: string[]
  /** Leave the tree out: for a grammar whose calls never stop. */
  tree?: false
}
const read = (g: Grammar, text: string, most = 7) => {
  const word = cut(text, g.vars)
  const odd = word.find((t) => !g.terminals.includes(t))
  if (odd) throw new Error(`${odd} is not a token here. Use ${g.terminals.join(' ')}.`)
  if (word.length > most) throw new Error(`Use at most ${most} tokens.`)
  return word
}
interface Depth {
  rules: string[]
  word: string
}
export const deepest = (g: Grammar, word: string[]) => Math.max(...descend(g, word).map((e) => e.open.length))
export const callsIn = (g: Grammar, word: string[]) => descend(g, word).filter((e) => e.kind === 'call').length

export const descentViews: Views = {
  functions: view<Run>({
    controls: (d) => [{ kind: 'text', key: 'word', label: 'Your own tokens', tries: d.tries, max: 14 }],
    make: (d, i) => {
      const g = readGrammar(d.rules)
      return descentRun(g, read(g, i.word), d.tree !== false && !leftRecursion(g))
    },
  }),
  order: view<Run>({
    controls: (d) => [
      { kind: 'text', key: 'word', label: 'Your own tokens', tries: d.tries, max: 14 },
      { kind: 'choice', key: 'way', label: 'Which parser', options: [['down', 'Top-down'], ['up', 'Bottom-up']] },
    ],
    make: (d, i) => {
      const g = readGrammar(d.rules)
      return orderRun(g, read(g, i.word), i.way)
    },
  }),
  depth: view<Depth>({
    task: (d) => {
      const g = readGrammar(d.rules)
      const word = cut(d.word, g.vars)
      const want = { calls: String(callsIn(g, word)), deep: String(deepest(g, word)) }
      return {
        ask: `${d.rules.join(', ')}. The input is ${word.join(' ')}. How many function calls are made, and how many are open at the deepest moment? Do not count match().`,
        clue: 'Draw the parse tree. Each inner node is one call, and the longest way from the root to an inner node is the depth.',
        gaps: [
          { key: 'calls', label: 'Calls made', max: 3 },
          { key: 'deep', label: 'Open at once', max: 3 },
        ],
        answer: want,
        check: (given) => {
          const [a, b] = [Number(given.calls) === Number(want.calls), Number(given.deep) === Number(want.deep)]
          if (a && b) return { ok: true, say: 'Right. The tree gives both numbers without any running.' }
          return { ok: false, say: `${a ? 'The calls are right, the depth is not.' : b ? 'The depth is right, the calls are not.' : 'Neither is right.'} Count while it runs.`, show: descentRun(g, word, true) }
        },
      }
    },
  }),
}
