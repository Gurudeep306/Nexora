/*
  Nexora Motion, compiler, chapter 6: ACTION and GOTO tables. One view fills a
  table state by state; the other starts from a method's table and takes away
  the reduces the next method does not allow; the third runs several tables on
  one input, move beside move.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { actionsOf, afterDot, cut, END, lrRun, ruleOf, type Method } from '../grammar.ts'
import { and, build, done, gathered, grammars, inOrder, linesOf, list, NAMES, needGrammars, rule, set, type Built, type Named } from './words.ts'
import { view } from '../view.ts'

/** What one cell shows: s4, r2, acc; two actions are written one under the other. */
function cellOf(b: Built, m: Method, state: number, t: string): string {
  const to = b.auto[m].edges.find((e) => e.from === state && e.on === t)?.to
  return (actionsOf(b.g, b.auto[m].states[state], m).get(t) ?? []).map((a) => (a === 'shift' ? `s${to}` : a === 'accept' ? 'acc' : `r${a}`)).join(' ')
}

/** The rules with their numbers, the ACTION grid and (for a table that is built) the GOTO grid. */
function frame(b: Built, m: Method, title: string, filled: boolean, withGoto: boolean) {
  const { g } = b
  const states = b.auto[m].states
  const tokens = [...g.terminals, END]
  const M = motion({ id: 'lr-table', eyebrow: NAMES[m], title })
  const rules = M.table('rules', ['No.', 'Rule'], g.rules.map((r, i) => [`r${i + 1}`, rule(g, r)]), { title: 'Rules' })
  const heads = states.map((_, i) => String(i))
  const act = M.grid('act', states.map((_, i) => tokens.map((t) => (filled ? cellOf(b, m, i, t) : ''))), { title: 'ACTION', rowHeads: heads, colHeads: tokens })
  // Two actions in one cell stand on two lines.
  act.s.textMode = 'wrap'
  act.s.wrapMax = 34
  const go = withGoto ? M.grid('goto', states.map((_, i) => g.vars.map((v) => (filled ? String(b.auto[m].edges.find((e) => e.from === i && e.on === v)?.to ?? '') : ''))), { title: 'GOTO', rowHeads: heads, colHeads: g.vars }) : null
  return { M, rules, act, go, tokens }
}

const setOf = (b: Built, m: Method, state: number, n: number) => inOrder([...actionsOf(b.g, b.auto[m].states[state], m)].filter(([, a]) => a.includes(n)).map(([t]) => t))
const finished = (b: Built, m: Method, state: number) => gathered(b.auto[m].states[state]).filter((i) => i.n && done(b.g, i))

function fill(b: Built, m: Method): Lesson {
  const { g } = b
  const { M, rules, act, go, tokens } = frame(b, m, 'Fill the table', false, true)
  const ruleIds = rules.ids()
  M.step('An empty table', `One row for each of the ${b.auto[m].states.length} states. ACTION has a column for each token and for $, GOTO one for each variable.`)
  b.auto[m].states.forEach((_, i) => {
    M.calm(false)
    const moves = b.auto[m].edges.filter((e) => e.from === i)
    const shifts = moves.filter((e) => !g.vars.includes(e.on))
    const gotos = moves.filter((e) => g.vars.includes(e.on))
    tokens.forEach((t, c) => {
      const v = cellOf(b, m, i, t)
      if (!v) return
      act.set(i, c, v)
      act.mark(i, c, v.includes(' ') ? 'error' : 'active')
    })
    for (const e of gotos) go!.set(i, g.vars.indexOf(e.on), String(e.to)).mark(i, g.vars.indexOf(e.on), 'active')
    const ends = finished(b, m, i)
    for (const e of ends) rules.mark(ruleIds[e.n - 1], 'focus')
    const say: string[] = []
    if (shifts.length) say.push(`The dot stands before ${and(shifts.map((e) => e.on))}: shift.`)
    if (gotos.length) say.push(`Before ${and(gotos.map((e) => e.on))}: a goto.`)
    if (b.auto[m].states[i].some((x) => !x.n && !afterDot(g, x))) say.push('The whole start symbol is read: accept on $.')
    for (const e of ends) {
      const { lhs } = ruleOf(g, e.n)
      say.push(m === 'lr0' ? `r${e.n} is finished: reduce on every token.` : m === 'slr' ? `r${e.n} is finished: reduce on FOLLOW(${lhs}) = ${set(g.follow[lhs])}.` : `r${e.n} is finished: reduce on its lookaheads ${set(e.looks)}.`)
    }
    const two = tokens.filter((t) => cellOf(b, m, i, t).includes(' '))
    if (two.length) say.push(`Two actions on ${and(two)}: a conflict.`)
    M.step(`State ${i}`, say.join(' '))
  })
  M.calm(false)
  markClashes(b, m, act, tokens)
  M.step(b.bad[m].length ? `Not ${NAMES[m]}` : 'The finished table', b.bad[m].length ? 'A cell with two actions stays, so the parser cannot always decide.' : 'No cell holds two actions. Every empty cell of ACTION is an error entry.')
  return M.done()
}

function markClashes(b: Built, m: Method, act: ReturnType<typeof frame>['act'], tokens: string[]) {
  b.auto[m].states.forEach((_, i) => tokens.forEach((t, c) => cellOf(b, m, i, t).includes(' ') && act.mark(i, c, 'error')))
}

/** The table of `from` loses the reduces that `to` does not allow. Both methods have the same states. */
function shrink(b: Built, from: Method, to: Method): Lesson {
  const { g } = b
  const { M, rules, act, tokens } = frame(b, from, 'Fewer reduces', true, false)
  const ruleIds = rules.ids()
  const count = (m: Method) => b.auto[m].states.reduce((n, _, i) => n + finished(b, m, i).reduce((k, e) => k + setOf(b, m, i, e.n).length, 0), 0)
  const states = b.auto[from].states
  // The states of `to` in the order of `from`: the same cores.
  const twin = states.map((s) => b.auto[to].states.findIndex((x) => same(x, s)))
  markClashes(b, from, act, tokens)
  const cells = b.bad[from].length
  M.set({ reduces: count(from) })
  M.step(`The ${NAMES[from]} table`, `${from === 'lr0' ? 'A finished rule is reduced on every token, without looking.' : 'A finished rule is reduced on every token of FOLLOW.'} ${cells ? `The marked cell${new Set(b.bad[from].map((c) => `${c.state} ${c.on}`)).size > 1 ? 's hold' : ' holds'} two actions.` : 'No cell holds two actions.'}`)
  let left = count(from)
  states.forEach((_, i) => {
    for (const e of finished(b, from, i)) {
      const had = setOf(b, from, i, e.n)
      const keep = setOf(b, to, twin[i], e.n)
      const { lhs } = ruleOf(g, e.n)
      M.calm(false)
      markClashes(b, from, act, tokens)
      rules.mark(ruleIds[e.n - 1], 'focus')
      had.forEach((t) => {
        const c = tokens.indexOf(t)
        if (keep.includes(t)) act.mark(i, c, 'active')
        else {
          const v = String(act.get(i, c) ?? '').split(' ').filter((x) => x !== `r${e.n}`)
          act.set(i, c, v.join(' ')).mark(i, c, v.length === 1 && v[0] ? 'done' : 'muted')
          left--
        }
      })
      M.set({ reduces: left })
      const why = to === 'slr' ? `FOLLOW(${lhs}) = ${set(keep)}` : `In this state only ${and(keep)} can really come after ${lhs}`
      const gone = had.filter((t) => !keep.includes(t))
      M.step(`State ${i}: r${e.n} on ${list(keep)}`, `${why}. ${gone.length ? `So r${e.n} leaves the column${gone.length > 1 ? 's' : ''} ${and(gone)}.` : 'That is every column it had, so nothing changes.'}`)
    }
  })
  M.calm(false)
  const still = b.bad[to].length > 0
  // The cells of the smaller table that still hold two actions.
  states.forEach((_, i) => tokens.forEach((t, c) => cellOf(b, to, twin[i], t).includes(' ') && act.mark(i, c, 'error')))
  M.step(still ? `Not ${NAMES[to]}` : `The ${NAMES[to]} table`, still ? 'A cell with two actions is left. Shifts and gotos never moved, so only a better lookahead could help.' : `Every cell holds at most one action. The shifts, the gotos and the number of states are those of ${NAMES[from]}.`)
  return M.done()
}
const same = (a: { n: number; dot: number }[], b: { n: number; dot: number }[]) => {
  const k = (s: { n: number; dot: number }[]) => [...new Set(s.map((i) => `${i.n}.${i.dot}`))].sort().join()
  return k(a) === k(b)
}

function race(b: Built, methods: Method[], word: string[]): Lesson {
  const { g } = b
  const runs = methods.map((m) => ({ m, rows: lrRun(g, b.auto[m], word) }))
  const M = motion({ id: 'lr-race', eyebrow: 'Same input', title: 'Two tables, one input' })
  const input = M.array('input', [...word, END], { title: 'Input', index: false })
  const most = Math.max(...runs.map((r) => r.rows.length))
  const grid = M.grid('moves', Array.from({ length: most }, () => methods.map(() => '')), { title: 'Moves', rowHeads: Array.from({ length: most }, (_, i) => String(i + 1)), colHeads: methods.map((m) => NAMES[m]) })
  // The widest entry sets the column from the first step on.
  M.step('Same start', `Every parser reads ${word.join(' ') || 'the empty input'} with its own table. sN shifts, rN reduces by rule N: ${g.rules.map((r, i) => `r${i + 1} ${rule(g, r)}`).join(', ')}.`)
  for (let k = 0; k < most; k++) {
    M.calm()
    const said: string[] = []
    const at = new Set<number>()
    runs.forEach(({ m, rows }, c) => {
      const row = rows[k]
      if (!row) return
      const read = word.length + 1 - row.rest.length
      at.add(read)
      const a = row.action
      const to = a === 'shift' ? b.auto[m].edges.find((e) => e.from === row.states[row.states.length - 1] && e.on === row.rest[0])!.to : null
      const text = a === 'shift' ? `s${to}` : a === 'accept' ? 'accept' : a === 'error' ? 'error' : `r${a}`
      grid.set(k, c, text).mark(k, c, a === 'error' ? 'error' : a === 'accept' ? 'done' : 'active')
      said.push(`${NAMES[m]} ${a === 'shift' ? `shifts ${row.rest[0]}` : a === 'accept' ? 'accepts' : a === 'error' ? `finds the error at ${row.rest[0]}` : `reduces by ${rule(g, g.rules[a - 1])}`}`)
    })
    if (at.size === 1) M.point('next', input.at([...at][0]))
    M.step(`Move ${k + 1}`, `${said.join('. ')}.`)
  }
  M.calm()
  const ends = runs.map((r) => r.rows.length)
  const bad = runs[0].rows[runs[0].rows.length - 1].action === 'error'
  const shifts = (r: (typeof runs)[number]) => r.rows.filter((x) => x.action === 'shift').length
  if (bad) M.step('No wrong token is ever shifted', `All of them stop before the same token, after ${shifts(runs[0])} shift${shifts(runs[0]) === 1 ? '' : 's'}. ${new Set(ends).size > 1 ? 'Only the number of useless reduces before the error differs.' : 'Here they need the same number of moves too.'}`, { result: 'rejected' })
  else M.step('The same moves', 'On a correct input all the tables make the same shifts and the same reduces.', { result: 'accepted' })
  return M.done()
}

interface Tables {
  grammars: Named[]
  method?: Method
  from?: Method
  to?: Method
}
const small = (b: Built) => {
  if (b.auto.lr0.states.length > 16) throw new Error(`This grammar has ${b.auto.lr0.states.length} states. Use one with at most 16, or the table gets too long.`)
  return b
}
export const table = view<Tables>({
  problems: needGrammars,
  controls: grammars,
  make: (d, i) => {
    const b = small(build(linesOf(i)))
    const m = d.method ?? 'slr'
    if (b.auto[m].states.length > 20) throw new Error(`This table has ${b.auto[m].states.length} rows. Use a smaller grammar.`)
    return fill(b, m)
  },
})
export const fewer = view<Tables>({
  problems: (d) => [...needGrammars(d), ...(d.from && d.to && d.from !== 'lr1' && d.to !== 'lr1' ? [] : ['data needs "from" and "to" with the same states: lr0, slr or lalr'])],
  controls: grammars,
  make: (d, i) => shrink(small(build(linesOf(i))), d.from!, d.to!),
})
interface Race {
  rules: string[]
  methods: Method[]
  tries: string[]
}
export const moves = view<Race>({
  problems: (d) => {
    const b = build(d.rules)
    return d.methods.filter((m) => b.bad[m].length).map((m) => `the grammar is not ${NAMES[m]}`)
  },
  controls: (d) => [{ kind: 'text', key: 'word', label: 'Your own tokens', tries: d.tries, max: 16 }],
  make: (d, i) => {
    const b = build(d.rules)
    const word = cut(i.word, b.g.vars)
    const odd = word.find((t) => !b.g.terminals.includes(t))
    if (odd) throw new Error(`${odd} is not a token here. Use ${b.g.terminals.join(' ')}.`)
    if (word.length > 6) throw new Error('Use at most 6 tokens.')
    return race(b, d.methods, word)
  },
})
