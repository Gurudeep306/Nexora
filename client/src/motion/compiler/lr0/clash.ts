/* Nexora Motion, compiler, chapter 5: conflicts. What each item of one set wants to do, and a walk over all sets of a grammar. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { afterDot, conflicts, cut, itemText, readGrammar, ruleText, type Grammar, type Item } from '../grammar.ts'
import type { Control, Input, Task } from '../view.ts'
import { clip, fullCard, list, plural, setCard, stateGraph, stateId, states } from './kit.ts'

/* --------------------------------------------------------------- one set */

export interface OneSet {
  /** Sets as a question prints them. */
  sets: { name: string; items: string[] }[]
}
interface Seen {
  text: string
  left: string
  next?: string
  variable: boolean
}
/** Items read without their grammar: capital letters and left sides are the variables. */
export function readSet(lines: string[]): Seen[] {
  const rows = lines.map((l) => l.trim()).filter(Boolean)
  if (!rows.length || rows.length > 6) throw new Error('Write 1 to 6 items, one in each line.')
  const parts = rows.map((l) => {
    const p = l.split(/→|->/)
    if (p.length !== 2 || !p[0].trim()) throw new Error(`Write each item as S -> L . > R. This one is different: ${l}`)
    const dots = p[1].split(/•|\.|·/)
    if (dots.length !== 2) throw new Error(`Each item needs one dot. This one is different: ${l}`)
    return [p[0].trim(), dots[0], dots[1]] as const
  })
  const vars = parts.map((p) => p[0])
  return parts.map(([left, a, b]) => {
    const [x, y] = [cut(a, vars), cut(b, vars)]
    return { left, text: `${left} → ${[...x, '•', ...y].join(' ')}`, next: y[0], variable: !!y[0] && (vars.includes(y[0]) || /^[A-Z]['′]?$/.test(y[0])) }
  })
}
/** The kinds of conflict of a set, as LR(0) sees them: a finished item reduces on every token. */
export function verdict(set: Seen[]) {
  const shifts = [...new Set(set.filter((i) => i.next && !i.variable).map((i) => i.next!))]
  const done = set.filter((i) => !i.next && !/['′]$/.test(i.left))
  const accept = set.some((i) => !i.next && /['′]$/.test(i.left))
  return { shifts, done, accept, sr: !!shifts.length && !!done.length, rr: done.length + (accept ? 1 : 0) > 1 }
}
const kinds = (v: { sr: boolean; rr: boolean }) => (v.sr && v.rr ? 'shift-reduce and reduce-reduce' : v.sr ? 'shift-reduce' : v.rr ? 'reduce-reduce' : 'no conflict')

export function oneSet(items: string[]): Lesson {
  const set = readSet(items)
  const v = verdict(set)
  const m = motion({ id: 'lr0-one', eyebrow: 'LR(0)', title: 'Ask every item' })
  const c = setCard(m, 'set', 'The set')
  const keys = set.map((i) => c.row('m', i.text, false))
  // One line per token that some item reads, and one for all other tokens.
  const others = 'any other'
  const heads = [...v.shifts, others]
  const t = m.grid('acts', heads.map(() => [null, null]), { title: 'What it does on the next token', rowHeads: heads, colHeads: ['shift', 'reduce'] })
  for (const [r] of heads.entries()) for (const k of [0, 1]) t.set(r, k, '')
  m.step('Ask every item', 'Each item says what it wants to do next. Two answers in one line are a conflict.')
  let n = 0
  set.forEach((i, k) => {
    c.rest()
    m.calm()
    c.light(keys[k])
    if (i.next && !i.variable) {
      const r = heads.indexOf(i.next)
      t.set(r, 0, 'shift')
      t.mark(r, 0, 'active')
      m.step(`The dot is before ${i.next}`, `${i.next} is a token, so this item shifts, and only when ${i.next} comes next.`)
    } else if (i.next) m.step(`The dot is before ${i.next}`, `${i.next} is a variable. It never comes from the input, so this item adds a goto and no action.`)
    else if (/['′]$/.test(i.left)) m.step('The start item is finished', 'It accepts, and only when the input is over ($).')
    else {
      n++
      heads.forEach((_, r) => {
        t.set(r, 1, Array.from({ length: n }, (_, j) => `r${j + 1}`).join(' '))
        t.mark(r, 1, 'focus')
      })
      m.step('The dot is at the end', `This item reduces. LR(0) does not look at the next token, so it wants to reduce on every one of them.`)
    }
  })
  c.rest()
  m.calm(false)
  heads.forEach((_, r) => {
    if ((t.get(r, 0) ? 1 : 0) + v.done.length > 1) for (const k of [0, 1]) t.mark(r, k, 'error')
  })
  const why = v.sr && v.rr ? `On ${list(v.shifts)} the set can shift and reduce, and it holds more than one finished item.` : v.sr ? `On ${list(v.shifts)} the set can shift and reduce.` : v.rr ? v.done.length > 1 ? `It holds ${v.done.length} finished items and no token tells them apart.` : 'At the end of the input it can accept and reduce.' : v.done.length ? 'One finished item stands alone, so every token gets one answer.' : 'No item is finished, so the set only shifts.'
  m.step(kinds(v)[0].toUpperCase() + kinds(v).slice(1), why, { result: kinds(v) })
  return m.done()
}
export const setsControl = (d: OneSet): Control[] => [{ kind: 'lines', key: 'items', label: 'Your own items, one in each line', tries: d.sets.map((s) => ({ name: s.name, lines: s.items })), max: 200 }]
export const itemsOf = (i: Input) => i.items.split('\n')

/* --------------------------------------------------------------- every set */

/** What the sets of a grammar are: only shifts, one lone reduction, or two wishes at once. */
export function sortSets(g: Grammar) {
  const a = states(g)
  // S′ → S • accepts: alone it is no reduction, but beside a finished item it is a second wish.
  const done = (s: Item[]) => s.filter((i) => !afterDot(g, i) && (i.n || s.some((x) => x.n && !afterDot(g, x))))
  const shifts = (s: Item[]) => [...new Set(s.map((i) => afterDot(g, i)).filter((x): x is string => !!x && !g.vars.includes(x)))]
  const at = a.states.map((s, i) => ({ i, set: s, done: done(s), shifts: shifts(s) }))
  return { a, quiet: at.filter((x) => !x.done.length), alone: at.filter((x) => x.done.length === 1 && !x.shifts.length), bad: at.filter((x) => x.done.length > 1 || (x.done.length && x.shifts.length)) }
}
export function scan(g: Grammar): Lesson {
  const { a, quiet, alone, bad } = sortSets(g)
  const m = motion({ id: 'lr0-scan', eyebrow: 'LR(0)', title: 'Every conflict of a grammar' })
  stateGraph(m, a, 'Sets and gotos')
  const names = (xs: { i: number }[]) => list(xs.map((x) => stateId(x.i)))
  let [sr, rr] = [0, 0]
  const tally = () => m.set({ 'shift-reduce': sr, 'reduce-reduce': rr })
  tally()
  m.step(plural(a.states.length, 'set'), 'A conflict needs a finished item, with its dot at the end. So look for finished items first.')
  if (quiet.length) {
    m.mark(quiet.map((x) => stateId(x.i)), 'muted')
    m.step(`No finished item: ${quiet.length} of ${a.states.length}`, clip(`${names(quiet)} only ${quiet.length === 1 ? 'shifts or accepts' : 'shift or accept'}. Set ${quiet.length === 1 ? 'it' : 'them'} aside.`))
  }
  if (alone.length) {
    m.mark(alone.map((x) => stateId(x.i)), 'visited')
    m.step(`A finished item alone: ${alone.length}`, clip(`In ${names(alone)} the finished item has no rival, so the parser simply reduces.`))
  }
  let c: ReturnType<typeof setCard> | null = null
  let prev = ''
  for (const x of bad) {
    c?.drop()
    if (prev) m.mark(prev, 'warn')
    prev = stateId(x.i)
    m.mark(prev, 'error')
    c = fullCard(m, g, 'now', prev, x.set, (i) => !afterDot(g, i) || !g.vars.includes(afterDot(g, i)!), 'The set in hand')
    const [s, r] = [x.shifts.length > 0, x.done.length > 1]
    if (s) sr++
    if (r) rr++
    tally()
    m.step(`${prev}: ${s && r ? 'both kinds' : s ? 'shift-reduce' : 'reduce-reduce'}`, clip(`${list(x.done.map((i) => itemText(g, i)))} ${x.done.length > 1 ? 'are' : 'is'} finished${s ? `, and ${list(x.shifts)} can be shifted.` : '.'}${s ? ' LR(0) reduces on every token, so the two meet.' : ' Nothing says which one to use.'}`))
  }
  m.step(bad.length ? `${bad.length} ${bad.length === 1 ? 'set has' : 'sets have'} a conflict` : 'No conflict: the grammar is LR(0)', bad.length ? `${sr} with a shift-reduce conflict, ${rr} with a reduce-reduce conflict. The grammar is not LR(0).` : 'Every finished item stands alone in its set.', { result: bad.length ? `${sr} shift-reduce, ${rr} reduce-reduce` : 'LR(0)' })
  return m.done()
}

/* ---------------------------------------------------------------- the task */

export interface SortTask {
  rules: string[]
  /** The sets asked about, each by the symbols that lead to it. */
  at: string[]
}
export function sortTask(d: SortTask): Task {
  const g = readGrammar(d.rules)
  const a = states(g, 30)
  const at = d.at.map((p) => p.split(/\s+/).filter(Boolean).reduce((s, x) => {
    const e = a.edges.find((y) => y.from === s && y.on === x)
    if (!e) throw new Error(`no goto on ${x} in ${p}`)
    return e.to
  }, 0))
  const bad = conflicts(g, a)
  const kind = (s: number) => {
    const k = new Set(bad.filter((c) => c.state === s).map((c) => c.kind))
    return k.size === 2 ? 'both' : ([...k][0] ?? 'none')
  }
  const options = ['none', 'shift-reduce', 'reduce-reduce', 'both']
  return {
    ask: 'Which conflict does the LR(0) set have that is reached by these symbols?',
    clue: `Move the dot over the symbols, take the closure, and look for a dot at the end. The rules: ${g.rules.map(ruleText).join(', ')}.`,
    gaps: d.at.map((p, k) => ({ key: String(k), label: p, options })),
    answer: Object.fromEntries(at.map((s, k) => [String(k), kind(s)])),
    check(given) {
      const k = at.findIndex((s, i) => given[i] !== kind(s))
      if (k < 0) return { ok: true, say: 'Right in every set.' }
      const set = a.states[at[k]].filter((i) => i.n)
      return { ok: false, say: `Not yet: look at the set reached by ${d.at[k]}, item by item.`, show: oneSet(set.map((i) => itemText(g, i))) }
    },
  }
}
