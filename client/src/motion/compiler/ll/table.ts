/*
  Chapter 4, lessons 2 and 3: the LL(1) table filling, a single cell asked
  for, the alternatives laid side by side, why a grammar fails, and claims
  about whole families of grammars.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { isA, readGrammar, ruleText, starts, vanishes, type Grammar } from '../grammar.ts'
import { view, type Views } from '../view.ts'
import { END, EPS, cells, commonStart, firstClash, grammarControl, leftRecursion, list, readOwn, rhsText, rulesGrid, setText, short, tokensOf, twoTrees, type Named } from './parts.ts'

/** Each rule walks to its row and drops into its columns. */
export function tableRun(g: Grammar): Lesson {
  const m = motion({ id: 'll-table', eyebrow: 'LL(1)', title: 'The LL(1) table, rule by rule' })
  const R = rulesGrid(m, g, { numbers: true })
  const columns = [...tokensOf(g), END]
  const T = cells(m, 'table', g.vars.map(() => columns.map(() => '')), { title: 'Table M', rowHeads: g.vars, colHeads: columns })
  const clash: string[] = []
  m.step('One row per variable', 'One column per token, and one for $. A cell will hold the number of the rule to use there.')
  for (const [n, r] of g.rules.entries()) {
    m.calm(false)
    clash.forEach((id) => m.mark(id, 'error'))
    R.row(n, 'focus')
    const by = starts(g, r.rhs)
    const gone = vanishes(g, r.rhs)
    const to = new Set([...by, ...(gone ? g.follow[r.lhs] : [])])
    const twice: string[] = []
    for (const t of to) {
      const [row, col] = [g.vars.indexOf(r.lhs), columns.indexOf(t)]
      const old = T.get(row, col)
      T.set(row, col, old ? `${old},${n + 1}` : `${n + 1}`).mark(row, col, old ? 'error' : 'active')
      if (old) {
        twice.push(t)
        clash.push(T.at(row, col))
      }
    }
    const why = [by.size ? (g.vars.includes(r.rhs[0]) ? `${rhsText(r)} can start with ${list(by)}, so rule ${n + 1} goes there.` : `The first symbol is the token ${r.rhs[0]}, and rule ${n + 1} goes in its column.`) : '', gone ? `${r.rhs.length ? 'It' : 'ε'} ${r.rhs.length ? 'can vanish' : 'starts with nothing'}, so it also goes under FOLLOW(${r.lhs}) = ${setText(g.follow[r.lhs])}.`.replace('so it also goes', by.size ? 'so it also goes' : 'so it goes') : '', twice.length ? `The cell under ${list(twice)} now holds two rules.` : ''].filter(Boolean)
    m.step(`Rule ${n + 1}: ${ruleText(r)}`.slice(0, 60), short(why))
  }
  m.calm(false)
  clash.forEach((id) => m.mark(id, 'error'))
  if (clash.length) m.step('Not LL(1)', 'A cell with two rules gives the parser no way to choose. The other empty cells are errors.', { result: 'not LL(1)' })
  else m.step('LL(1)', 'No cell holds two rules, so one token always decides. An empty cell means: the input is wrong.', { result: 'LL(1)' })
  return m.done()
}

/** One cell: every alternative of the variable is asked whether it may stand there. */
export function cellRun(g: Grammar, v: string, t: string): Lesson {
  const m = motion({ id: 'll-ask', eyebrow: 'LL(1)', title: `The cell M[${v}, ${t}]` })
  const R = rulesGrid(m, g, { numbers: true })
  const C = cells(m, 'cell', [['?']], { title: 'The asked cell', rowHeads: [v], colHeads: [t] })
  const mine = g.rules.flatMap((r, n) => (r.lhs === v ? [n] : []))
  mine.forEach((n) => R.row(n, 'focus'))
  m.step(`Only the rules of ${v}`, `The row ${v} can hold only the ${mine.length} ${mine.length > 1 ? 'rules' : 'rule'} of ${v}. Ask each: can you put ${t} at the front?`)
  const got: string[] = []
  const numbers: number[] = []
  for (const n of mine) {
    const r = g.rules[n]
    m.calm()
    const by = starts(g, r.rhs)
    const gone = vanishes(g, r.rhs)
    const yes = by.has(t) || (gone && g.follow[v].has(t))
    if (yes) {
      got.push(rhsText(r))
      numbers.push(n + 1)
      R.row(n, 'done')
      C.set(0, 0, numbers.join(',')).mark(0, 0, got.length > 1 ? 'error' : 'active')
    } else R.row(n, 'muted')
    const why = by.has(t)
      ? `It can start with ${list(by)}, and ${t} is there.`
      : gone
        ? `It ${r.rhs.length ? 'can vanish' : 'takes no token'}, so ask FOLLOW(${v}) = ${setText(g.follow[v])}: ${t} is ${yes ? 'there, so this rule goes in' : 'not there'}.`
        : `It can start only with ${list(by)}, and it cannot vanish.`
    m.step(`${rhsText(r)}: ${yes ? 'yes' : 'no'}`.slice(0, 60), why)
  }
  m.calm()
  C.set(0, 0, numbers.join(',')).mark(0, 0, got.length > 1 ? 'error' : got.length ? 'done' : null)
  const text = got.length > 1 ? `Rules ${numbers.join(' and ')} want the cell: this grammar is not LL(1).` : got.length ? `Only rule ${numbers[0]} fits, so the parser uses it.` : `No rule fits: with ${v} on top and ${t} next, the input is wrong.`
  m.step(got.length > 1 ? 'Two rules in one cell' : got.length ? `M[${v}, ${t}] = ${v} → ${got[0]}`.slice(0, 60) : `M[${v}, ${t}] is empty`, text)
  return m.done()
}

/** The alternatives of each variable side by side: no column may be used twice. */
export function pairsRun(g: Grammar): Lesson {
  const m = motion({ id: 'll-pairs', eyebrow: 'LL(1)', title: 'Is this grammar LL(1)?' })
  const columns = [...tokensOf(g), END]
  const many = g.vars.filter((v) => g.rules.filter((r) => r.lhs === v).length > 1)
  const rows = g.rules.filter((r) => many.includes(r.lhs))
  if (!rows.length) {
    rulesGrid(m, g)
    m.step('Nothing to choose', 'Every variable has one rule only, so the parser never has to choose: LL(1).', { result: 'LL(1)' })
    return m.done()
  }
  const G = cells(m, 'pairs', rows.map(() => columns.map(() => '')), { title: 'What each choice can start with', rowHeads: rows.map((r) => `${r.lhs}: ${r.rhs.join('') || EPS}`) })
  const single = g.vars.filter((v) => !many.includes(v))
  m.step('Only choices matter', `${single.length ? `${list(single)} ${single.length > 1 ? 'have' : 'has'} one rule, so nothing to choose. ` : ''}Lay the choices of ${list(many)} side by side. Two rows of one variable must not share a column.`)
  const bad: string[] = []
  let first = ''
  for (const v of many) {
    m.calm(false)
    bad.forEach((id) => m.mark(id, 'error'))
    const used = new Map<string, number>()
    const shared: string[] = []
    const vanish: string[] = []
    rows.forEach((r, i) => {
      if (r.lhs !== v) return
      const by = starts(g, r.rhs)
      const gone = vanishes(g, r.rhs)
      if (gone) vanish.push(`${rhsText(r)} ${r.rhs.length ? 'can vanish' : 'takes no token'}, so FOLLOW(${v}) = ${setText(g.follow[v])} counts for it.`)
      for (const t of new Set([...by, ...(gone ? g.follow[v] : [])])) {
        const c = columns.indexOf(t)
        G.set(i, c, t).mark(i, c, by.has(t) ? 'active' : 'focus')
        if (used.has(t)) {
          if (!shared.includes(t)) shared.push(t)
          bad.push(G.at(i, c), G.at(used.get(t)!, c))
        } else used.set(t, i)
      }
    })
    bad.forEach((id) => m.mark(id, 'error'))
    if (shared.length && !first) first = `${v} on ${shared[0]}`
    m.step(shared.length ? `${v}: two choices share ${list(shared)}`.slice(0, 60) : `${v}: no column is shared`, short([...vanish, shared.length ? `With ${shared[0]} next, two rules are possible.` : 'One token always tells the choices apart.']))
  }
  m.calm(false)
  bad.forEach((id) => m.mark(id, 'error'))
  if (bad.length) m.step('Not LL(1)', `One shared column is enough: ${first}.`, { result: 'not LL(1)' })
  else m.step('LL(1)', 'No variable has two choices that share a column.', { result: 'LL(1)' })
  return m.done()
}

/* ------------------------------------------------------------- the reason */

/** The four reasons, tested in order. */
export function reasonsOf(g: Grammar) {
  const loop = leftRecursion(g)
  const twin = commonStart(g)
  const word = twoTrees(g)
  const clash = firstClash(g)
  return [
    { key: 'loop', name: 'Left recursive', yes: !!loop, why: loop ? `${loop.join(' ⇒ ')}: ${loop[0]} can start with itself before any token is read.` : 'No variable can come back to itself at the front.' },
    { key: 'start', name: 'Common start', yes: !!twin, why: twin ? `${rhsText(twin[0])} and ${rhsText(twin[1])} both begin with ${twin[0].rhs[0]}. One token cannot tell them apart.` : 'No variable has two rules that begin with the same symbol.' },
    { key: 'trees', name: 'Ambiguous', yes: !!word, why: word ? `${word.join(' ') || EPS} has two parse trees.` : 'No string of up to 9 tokens has two parse trees.' },
    { key: 'clash', name: 'Two rules in a cell', yes: !!clash, why: clash ? `M[${clash.v}, ${clash.t}] gets ${ruleText(clash.rules[0])} and ${ruleText(clash.rules[1])}.` : 'Every cell of the table holds at most one rule.' },
  ]
}
function reasonRun(g: Grammar): Lesson {
  const m = motion({ id: 'll-reason', eyebrow: 'LL(1)', title: 'Why is it not LL(1)?' })
  const R = rulesGrid(m, g)
  const all = reasonsOf(g)
  const G = cells(m, 'stamps', all.map(() => ['']), { title: 'Found?', rowHeads: all.map((r) => r.name) })
  m.step('Four checks', 'The first three can be seen without any table. The last one is the definition, and it always decides.')
  all.forEach((r, i) => {
    m.calm(false)
    all.slice(0, i).forEach((x, k) => x.yes && G.mark(k, 0, 'error'))
    G.set(i, 0, r.yes ? 'yes' : 'no').mark(i, 0, r.yes ? 'error' : 'done')
    if (r.key === 'start' && r.yes) {
      const twin = commonStart(g)!
      for (const x of twin) R.mark(g.rules.indexOf(x), 0, 'focus')
    }
    if (r.key === 'loop' && r.yes) {
      const v = leftRecursion(g)![0]
      g.rules.forEach((x, n) => x.lhs === v && g.vars.includes(x.rhs[0]) && R.mark(n, 0, 'focus'))
    }
    m.step(`${r.name}: ${r.yes ? 'yes' : 'no'}`, short([r.why]))
  })
  const found = all.filter((r) => r.yes)
  m.calm(false)
  all.forEach((x, k) => G.mark(k, 0, x.yes ? 'error' : 'done'))
  m.step(found.length ? 'Not LL(1)' : 'LL(1)', !found.length ? 'No cell holds two rules, so the grammar is LL(1).' : found.length === 1 ? 'Only the table shows it. The three quick checks are not enough to say yes.' : `Any one of these is enough to say no: ${list(found.slice(0, -1).map((r) => r.name.toLowerCase()))}.`, { result: found.length ? 'not LL(1)' : 'LL(1)' })
  return m.done()
}

/* ----------------------------------------------------- claims about families */

/** A property a claim may name, and how it is worked out. */
export const PROPERTIES: Record<string, [name: string, test: (g: Grammar) => boolean]> = {
  ll1: ['LL(1)', (g) => !firstClash(g)],
  slr: ['SLR(1)', (g) => isA(g, 'slr')],
  lalr: ['LALR(1)', (g) => isA(g, 'lalr')],
  lr1: ['LR(1)', (g) => isA(g, 'lr1')],
  one: ['one tree', (g) => !twoTrees(g)],
  regular: ['regular', (g) => g.rules.every((r) => r.rhs.every((s, i) => !g.vars.includes(s) || i === r.rhs.length - 1))],
  noloop: ['no left rec.', (g) => !leftRecursion(g)],
  both: ['both hold', (g) => !leftRecursion(g) && !commonStart(g)],
  factored: ['factored', (g) => !commonStart(g)],
}
interface Family {
  claims: { name: string; if: string[]; then: string; grammars: [name: string, rules: string[]][]; why: string }[]
}
/** "Every grammar with these properties has that one": grammars are tried until one breaks it. */
function familyRun(c: Family['claims'][number]): Lesson {
  const m = motion({ id: 'll-family', eyebrow: 'LL(1)', title: c.name })
  const props = [...c.if, c.then]
  const G = cells(m, 'try', [], { title: 'Grammars tried', rowHeads: [], colHeads: props.map((p) => PROPERTIES[p][0]) })
  let broken = ''
  for (const [k, [name, rules]] of c.grammars.entries()) {
    const g = readGrammar(rules)
    const has = props.map((p) => PROPERTIES[p][1](g))
    m.calm(false)
    G.s.rows!.push(name)
    G.s.cells![k] = has.map((h, i) => G.make(k, i, h ? 'yes' : 'no'))
    const in_ = has.slice(0, -1).every(Boolean)
    const breaks = in_ && !has.at(-1)
    has.forEach((_, i) => G.mark(k, i, breaks ? 'error' : 'done'))
    const clash = firstClash(g)
    const word = twoTrees(g)
    const say = c.then === 'll1' && breaks && clash ? `M[${clash.v}, ${clash.t}] gets both ${ruleText(clash.rules[0])} and ${ruleText(clash.rules[1])}.` : breaks && word ? `${word.join(' ') || EPS} has two parse trees.` : breaks ? `It is ${c.if.map((p) => PROPERTIES[p][0]).join(' and ')}, but not ${PROPERTIES[c.then][0]}.` : in_ ? `${props.map((p, i) => `${PROPERTIES[p][0]}: ${has[i] ? 'yes' : 'no'}`).join('. ')}. The claim holds for this one.` : 'It does not have the property the claim starts with, so it says nothing about the claim.'
    m.step(`${name}: ${breaks ? 'breaks the claim' : 'fits'}`.slice(0, 60), short([say]))
    if (breaks) {
      broken = name
      break
    }
  }
  m.step(broken ? 'False' : 'True', c.why, { result: broken ? 'false' : 'true' })
  return m.done()
}

interface Ask {
  rules: string[]
  cells: string[]
}
interface Sort {
  grammars: [name: string, rules: string[]][]
}
const KINDS = ['LL(1)', 'left recursive', 'common start', 'FIRST meets FOLLOW']
/** What a student should say first about a grammar. */
export const kindOf = (g: Grammar) => (!firstClash(g) ? KINDS[0] : leftRecursion(g) ? KINDS[1] : commonStart(g) ? KINDS[2] : KINDS[3])

export const tableViews: Views = {
  table: view<{ tries: Named[] }>({ controls: (d) => [grammarControl(d.tries)], make: (_, i) => tableRun(readOwn(i.grammar)) }),
  ask: view<Ask>({
    controls: (d) => [{ kind: 'text', key: 'cell', label: 'Your own cell, as: S a', tries: d.cells, max: 12 }],
    make: (d, i) => {
      const g = readGrammar(d.rules)
      const [v, t, more] = i.cell.trim().split(/[\s,]+/)
      if (!v || !t || more) throw new Error(`Write a variable, a space and a token, as in ${d.cells[0]}.`)
      if (!g.vars.includes(v)) throw new Error(`${v} is not a variable here. Use ${list(g.vars)}.`)
      if (t !== END && !g.terminals.includes(t)) throw new Error(`${t} is not a token here. Use ${list([...g.terminals, END])}.`)
      return cellRun(g, v, t)
    },
  }),
  pairs: view<{ tries: Named[] }>({ controls: (d) => [grammarControl(d.tries)], make: (_, i) => pairsRun(readOwn(i.grammar)) }),
  reason: view<{ tries: Named[] }>({ controls: (d) => [grammarControl(d.tries)], make: (_, i) => reasonRun(readOwn(i.grammar)) }),
  family: view<Family>({
    controls: (d) => (d.claims.length > 1 ? [{ kind: 'choice', key: 'claim', label: 'The claim', options: d.claims.map((c, i) => [String(i), c.name]) }] : []),
    make: (d, i) => familyRun(d.claims[Number(i.claim ?? 0)]),
  }),
  sort: view<Sort>({
    task: (d) => ({
      ask: 'What do you say first about each grammar?',
      clue: 'Look for a variable that starts with itself, then for two rules with the same first symbol, then at FOLLOW of what can vanish.',
      gaps: d.grammars.map(([name]) => ({ key: name, label: name, options: KINDS })),
      answer: Object.fromEntries(d.grammars.map(([name, rules]) => [name, kindOf(readGrammar(rules))])),
      check: (given) => {
        const wrong = d.grammars.find(([name, rules]) => given[name] !== kindOf(readGrammar(rules)))
        if (!wrong) return { ok: true, say: 'Right, all of them.' }
        return { ok: false, say: `Look at ${wrong[0]} again.`, show: reasonRun(readGrammar(wrong[1])) }
      },
    }),
  }),
}
