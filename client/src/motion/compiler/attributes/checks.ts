/*
  Nexora Motion, compiler, chapter 7: what the grammar accepts and the symbol
  table refuses, line by line; and rules the reader chooses, tested on inputs.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import type { Task } from '../view.ts'
import { parse, readScheme, show, walk } from './scheme.ts'
import { runLesson } from './walks.ts'

/* --------------------------------------------- a program against the names */

type Kind = { type: string; takes?: string[] }
export interface Line {
  text: string
  /** '' when the line is fine; the mistake otherwise. */
  bad: string
  why: string
  adds?: [name: string, kind: Kind]
}
const TYPES = ['int', 'bool']

/** Each line of a small program: its form is checked first (it throws), then its names and types. */
export function checkProgram(src: string[]): Line[] {
  const lines = src.map((l) => l.trim()).filter(Boolean)
  if (!lines.length) throw new Error('Write at least one line.')
  if (lines.length > 8) throw new Error('Use at most 8 lines.')
  const table = new Map<string, Kind>()
  return lines.map((text): Line => {
    const form = (): never => {
      throw new Error(`The grammar already refuses “${text}”. Use lines like int a, a = b + 1, bool b, int f(int), f(a).`)
    }
    const toks = text.replace(/;$/, '').match(/\d+|\w+|==|\S/g) ?? []
    let i = 0
    let [bad, why] = ['', '']
    const fail = (b: string, w: string) => {
      if (!bad) [bad, why] = [b, w]
    }
    const eat = (t: string) => (toks[i] === t ? i++ : form())
    const name = () => (/^[a-z]\w*$/i.test(toks[i] ?? '') && ![...TYPES, 'true', 'false'].includes(toks[i]) ? toks[i++] : form())
    const atom = (): string => {
      const t = toks[i]
      if (t === undefined) return form()
      if (/^\d+$/.test(t)) return i++, 'int'
      if (t === 'true' || t === 'false') return i++, 'bool'
      if (t === '!') {
        i++
        const x = atom()
        if (x === 'int') fail('type error', '! needs a bool, and this is an int.')
        return 'bool'
      }
      if (t === '(') {
        i++
        const x = sum()
        eat(')')
        return x
      }
      const n = name()
      const k = table.get(n)
      if (toks[i] === '(') {
        i++
        const given: string[] = []
        while (toks[i] !== ')') {
          if (given.length) eat(',')
          given.push(sum())
        }
        eat(')')
        if (!k) return fail('not declared', `${n} is not in the table.`), '?'
        if (!k.takes) return fail('not a function', `The table says ${n} is a plain ${k.type}.`), '?'
        if (k.takes.length !== given.length) fail('wrong number of arguments', `${n} takes ${k.takes.length}, and the call gives ${given.length}. The grammar cannot count them against each other.`)
        else if (given.some((g, j) => g !== '?' && g !== k.takes![j])) fail('type error', `An argument of ${n} has the wrong type.`)
        return k.type
      }
      if (!k) return fail('not declared', `${n} is not in the table. The grammar sees only “a name” here.`), '?'
      return k.type
    }
    const sum = (): string => {
      let x = atom()
      while (toks[i] === '+' || toks[i] === '==') {
        const op = toks[i++]
        const y = atom()
        if (op === '+') {
          if (x === 'bool' || y === 'bool') fail('type error', '+ needs two ints, and one side is a bool.')
          x = 'int'
        } else {
          if (x !== y && x !== '?' && y !== '?') fail('type error', '== needs the same type on both sides.')
          x = 'bool'
        }
      }
      return x
    }
    if (TYPES.includes(toks[0] ?? '')) {
      const type = toks[i++]
      const n = name()
      let takes: string[] | undefined
      if (toks[i] === '(') {
        i++
        takes = []
        while (toks[i] !== ')') {
          if (takes.length) eat(',')
          takes.push(TYPES.includes(toks[i] ?? '') ? toks[i++] : form())
        }
        eat(')')
      }
      if (i < toks.length) form()
      if (table.has(n)) return { text, bad: 'declared twice', why: `${n} is already in the table of this block.` }
      const kind = { type, takes }
      table.set(n, kind)
      return { text, bad: '', why: `${n} enters the table.`, adds: [n, kind] }
    }
    if (toks[1] === '=') {
      const n = name()
      eat('=')
      const k = table.get(n)
      if (!k) fail('not declared', `${n} is not in the table. The grammar sees only “a name” here.`)
      const x = sum()
      if (i < toks.length) form()
      if (k && x !== '?' && k.type !== x) fail('type error', `${n} is ${k.type} in the table, but the other side is ${x}.`)
      return { text, bad, why: bad ? why : `Every name is in the table, and both sides are ${k!.type}.` }
    }
    sum()
    if (i < toks.length) form()
    return { text, bad, why: bad ? why : 'Every name is in the table and every type fits.' }
  })
}

const kindText = (k: Kind) => (k.takes ? `${k.type} (${k.takes.join(', ')})` : k.type)
export function programLesson(src: string[]): Lesson {
  const lines = checkProgram(src)
  const m = motion({ id: 'names', eyebrow: 'Semantic checks', title: 'Grammar first, then the symbol table', code: { lang: 'Program', lines: lines.map((l) => l.text) } })
  const table = m.table('names', ['Name', 'Type'], [], { title: 'Symbol table' })
  table.s.textMode = 'wrap'
  table.s.wrapMax = 90
  const says = m.scope('says', { grammar: '?', names: '?' }, { title: 'Verdicts' })
  m.step('Two judges', 'The grammar checks the form of each line. The symbol table checks what the names mean.')
  says.settle()
  says.set('grammar', 'fine')
  m.step('The grammar', 'Every line has a legal form, so the parser is satisfied. It sees “name = name + number”, never which name.')
  let wrong = 0
  lines.forEach((l, i) => {
    says.settle()
    m.calm(false)
    if (l.adds) table.mark(table.add([l.adds[0], kindText(l.adds[1])]), 'current')
    if (l.bad) {
      wrong++
      says.set('names', 'error')
      m.mark(says.id('names'), 'error')
    }
    m.step(l.bad ? `${l.text}: ${l.bad}`.slice(0, 60) : l.text.slice(0, 60), l.why, { line: i + 1 })
  })
  says.settle()
  m.calm(false)
  if (!wrong) says.set('names', 'fine')
  m.mark(says.id('names'), wrong ? 'error' : 'done')
  m.step('Verdict', wrong ? `The form is right and ${wrong} line${wrong > 1 ? 's are' : ' is'} still wrong. Only the semantic check can see it.` : 'The form is right and the names are right: the program passes both checks.', { result: wrong ? `${wrong} semantic error${wrong > 1 ? 's' : ''}` : 'accepted' })
  return m.done()
}

/* ------------------------------------------------- the reader's own rules */

export interface ChooseData {
  ask: string
  clue?: string
  /** Each rule: its production, the choices for its action, the right one first. */
  rules: { of: string; choices: string[] }[]
  /** The attribute asked for, at the root. */
  attr: string
  /** What it should count, in words: "reductions". */
  counts: string
  tests: string[]
}
/** The choices in an order that does not give the answer away: by their text. */
const shuffled = (xs: string[]) => [...xs].sort((a, b) => a.length - b.length || (a < b ? -1 : 1))
export function chooseTask(d: ChooseData): Task {
  const schemeOf = (given: Record<string, string>) => d.rules.map((r, i) => `${r.of} { ${given[`r${i}`]} }`)
  const root = (lines: string[], w: string) => {
    const t = parse(readScheme(lines), w)
    walk(t)
    return t.at[d.attr]
  }
  const answer = Object.fromEntries(d.rules.map((r, i) => [`r${i}`, r.choices[0]]))
  const right = d.tests.map((w) => root(schemeOf(answer), w))
  return {
    ask: d.ask,
    clue: d.clue,
    gaps: d.rules.map((r, i) => ({ key: `r${i}`, label: r.of, options: shuffled(r.choices) })),
    answer,
    check: (given) => {
      const lines = schemeOf(given)
      const at = d.tests.findIndex((w, i) => root(lines, w) !== right[i])
      if (at < 0) return { ok: true, say: `Right. Tested on ${d.tests.length} inputs, the root always holds the number of ${d.counts}.` }
      const got = root(lines, d.tests[at])
      return { ok: false, say: `On ${d.tests[at]} your rules give ${show(got)}, but the number of ${d.counts} is ${show(right[at])}. Watch where it goes wrong.`, show: runLesson({ scheme: lines, show: [d.attr] }, d.tests[at]) }
    },
  }
}
