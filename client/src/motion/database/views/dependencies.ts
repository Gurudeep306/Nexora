/* Chapter 7, functional dependencies: closures that grow, keys, covers. Every step is worked out by ../rules/fd.ts. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type FdsPanel, type Value } from '../picture.ts'
import { views as anomalies } from '../design/anomalies.ts'
import { views as counting } from '../design/counting.ts'
import { views as cover } from '../design/cover.ts'
import { views as instance } from '../design/instance.ts'
import { views as allKeys } from '../design/keys.ts'
import { views as proofs } from '../design/proofs.ts'
import { list, setOf } from '../design/words.ts'
import { attrs, closure, fds, keys, show, showFd, type Fd } from '../rules/fd.ts'

interface Grow {
  /** The attributes of the table: "ABCDE", or names between commas. */
  schema: string
  /** "A -> B; BC -> D" */
  fds: string
  /** The set whose closure is taken; more than one gives the reader a choice. */
  from: string | string[]
  /** The attributes that the question is about: is each of them inside in the end? */
  want?: string
}

const tones = (all: string[], set: string[], gives: string[], want: string[]) => all.map((a) => ({ id: a, tone: gives.includes(a) ? ('now' as const) : set.includes(a) ? ('done' as const) : want.includes(a) ? ('seen' as const) : undefined }))
const rules = (fs: Fd[], used: number[], now: number): FdsPanel['fds'] => fs.map((f, i) => ({ id: `f${i}`, left: f.left, right: f.right, tone: i === now ? 'now' : used.includes(i) ? 'seen' : undefined }))
/** The words after the last move: what the closure says about the question. */
function verdict(x: string[], set: string[], all: string[], fs: Fd[], want: string[]): [string, string] {
  if (want.length) {
    const out = want.filter((a) => !set.includes(a))
    return out.length ? [`${show(x)} → ${show(want)} does not hold`, `${list(out)} never came in. Two rows may agree in ${show(x)} and still differ there.`] : [`${show(x)} → ${show(want)} holds`, `${want.length > 1 ? 'All of them are' : 'It is'} inside the closure, so the dependency follows from the list.`]
  }
  if (all.every((a) => set.includes(a))) {
    const small = keys(all, fs).some((k) => k.length === x.length && k.every((a) => x.includes(a)))
    return [`${show(x)} reaches everything`, `The closure is the whole table, so ${show(x)} is a superkey.${small ? ' Without any part of it something is missing, so it is a candidate key.' : ' A smaller part of it does the same, so it is not a candidate key.'}`]
  }
  return ['Nothing more fires', `${list(all.filter((a) => !set.includes(a)))} cannot be reached: ${show(x)} is not a superkey.`]
}

export const views: Views = {
  ...anomalies, ...counting, ...cover, ...instance, ...allKeys, ...proofs,
  /** The closure of a set, one dependency after another. */
  closure: view<Grow>({
    problems: (d) => {
      const all = attrs(d.schema)
      const bad = [...fds(d.fds).flatMap((f) => [...f.left, ...f.right]), ...[d.from].flat().flatMap(attrs), ...attrs(d.want ?? '')].filter((a) => !all.includes(a))
      return bad.length ? [`${bad.join()} not in the schema`] : []
    },
    controls: (d) => (Array.isArray(d.from) && d.from.length > 1 ? [{ kind: 'choice', key: 'from', label: 'Start with', options: d.from.map((f): [string, string] => [f, show(attrs(f))]) }] : []),
    make: (d, input) => {
      const all = attrs(d.schema)
      const fs = fds(d.fds)
      const x = attrs(input.from ?? [d.from].flat()[0])
      const want = attrs(d.want ?? '')
      const n = db(`The closure of ${show(x)}`)
      const at = (set: string[], used: number[], now: number, gives: string[]): AnyPanel[] => [{ id: 'f', kind: 'fds', attrs: tones(all, set, gives, want), fds: rules(fs, used, now) }]
      const is = (set: string[]) => ({ result: `${setOf(x)}⁺ = ${setOf(all.filter((a) => set.includes(a)))}` })
      n.step(`Start with ${show(x)}`, x.length > 1 ? 'Every attribute gives itself, so these are inside from the beginning.' : 'An attribute gives itself, so it is inside from the beginning.', at(x, [], -1, x), is(x))
      const { moves, set } = closure(x, fs)
      const used: number[] = []
      for (const m of moves) {
        const f = fs[m.fd]
        n.step(`${showFd(f)} fires`, `${list(f.left)} ${f.left.length > 1 ? `are ${f.left.length > 2 ? 'all' : 'both'} inside` : 'is inside'}, so ${list(m.gives)} ${m.gives.length > 1 ? 'come' : 'comes'} in.`, at(m.set, used, m.fd, m.gives), is(m.set))
        used.push(m.fd)
      }
      const [title, why] = verdict(x, set, all, fs, want)
      n.step(title, why, at(set, used, -1, []), is(set))
      return n.done()
    },
  }),
  /** Why the arrows may be followed: two rows that agree in X, and every column in which they are then forced to agree. */
  agree: view<{ cols: string[]; fds: string; from: string; one: Value[]; other: Value[] }>({
    problems: (d) => (d.one.length === d.cols.length && d.other.length === d.cols.length ? [] : ['each row needs a value for every column']),
    make: (d) => {
      const fs = fds(d.fds)
      const x = attrs(d.from)
      const n = db(`Two rows that agree in ${show(x)}`)
      const { moves, set } = closure(x, fs)
      const at = (have: string[], lit: string[], by: string[], last = false): AnyPanel[] => [{
        id: 'rows', kind: 'relations', tables: [{
          id: 't', cols: d.cols.map((c) => ({ name: c, tone: lit.includes(c) ? 'now' : undefined })),
          rows: [
            { id: 'one', cells: d.one, tones: d.cols.map((c) => (lit.includes(c) ? 'now' : by.includes(c) ? 'seen' : undefined)) },
            { id: 'two', cells: d.cols.map((c, i) => (have.includes(c) ? d.one[i] : last ? d.other[i] : '?')), tones: d.cols.map((c) => (lit.includes(c) ? 'now' : by.includes(c) ? 'seen' : last && !have.includes(c) ? 'bad' : undefined)) },
          ],
        }],
      }]
      n.step(`The same ${show(x)} twice`, `Take any two rows with the same ${show(x)}. About the other columns of the second row nothing is known yet.`, at(x, x, []))
      for (const m of moves) n.step(`${showFd(fs[m.fd])}`, `The rows agree in ${list(fs[m.fd].left)}. The dependency then forces the same ${list(m.gives)}.`, at(m.set, m.gives, fs[m.fd].left), { result: `agree in ${list(d.cols.filter((c) => m.set.includes(c)))}` })
      const free = d.cols.filter((c) => !set.includes(c))
      if (free.length) n.step('Here the rows may differ', `No dependency reaches ${list(free)}. This table breaks no rule, so it is allowed.`, at(set, [], [], true), { result: `${show(x)} does not give ${list(free)}` })
      return n.done()
    },
  }),
  /** Superkey? Then: is every part of it needed? */
  key: view<{ schema: string; fds: string; from: string | string[] }>({
    controls: (d) => (Array.isArray(d.from) && d.from.length > 1 ? [{ kind: 'choice', key: 'from', label: 'Test', options: d.from.map((f): [string, string] => [f, show(attrs(f))]) }] : []),
    make: (d, input) => {
      const all = attrs(d.schema)
      const fs = fds(d.fds)
      const x = attrs(input.from ?? [d.from].flat()[0])
      const n = db(`Is ${show(x)} a key?`)
      const reach = (s: string[]) => closure(s, fs)
      const at = (s: string[], out?: string): AnyPanel[] => {
        const { set, moves } = s.length ? reach(s) : { set: [], moves: [] }
        return [{
          id: 'f', kind: 'fds',
          attrs: all.map((a) => ({ id: a, tone: a === out && !set.includes(a) ? 'now' : set.includes(a) ? 'done' : 'bad' })),
          fds: fs.map((f, i) => ({ id: `f${i}`, ...f, tone: moves.some((m) => m.fd === i) ? undefined : 'gone' })),
          groups: [{ id: 'x', name: out ? `${show(s) || 'nothing'} (without ${out})` : show(s), attrs: s, tone: 'now' }],
        }]
      }
      const { set } = reach(x)
      const lost = all.filter((a) => !set.includes(a))
      if (lost.length) {
        n.step(`${show(x)} does not reach everything`, `${list(lost)} ${lost.length > 1 ? 'are' : 'is'} missing. Two rows could agree in ${show(x)} and differ there, so ${show(x)} is not even a superkey.`, at(x), { result: `${show(x)}⁺ = ${show(all.filter((a) => set.includes(a)))}` })
        return n.done()
      }
      n.step(`${show(x)} reaches everything`, `The closure is the whole table: ${show(x)} is a superkey. Is every part of it needed?`, at(x), { result: `${show(x)}⁺ = ${show(all)}` })
      const spare: string[] = []
      for (const a of x) {
        const less = x.filter((b) => b !== a)
        const got = less.length ? reach(less).set : []
        const miss = all.filter((b) => !got.includes(b))
        if (!miss.length) spare.push(a)
        n.step(miss.length ? `Without ${a}: something is lost` : `Without ${a}: still everything`, miss.length ? `${list(miss)} cannot be reached any more. ${a} is needed.` : `${show(less)} reaches the whole table alone. ${a} was not needed.`, at(less, a), { result: `${less.length ? `${show(less)}⁺` : '∅⁺'} = ${show(all.filter((b) => got.includes(b))) || '∅'}` })
      }
      n.step(spare.length ? `${show(x)} is only a superkey` : `${show(x)} is a candidate key`, spare.length ? `It carries ${list(spare)}, which a smaller set can do without. A candidate key has nothing to spare.` : 'It reaches everything, and no part can be left out.', at(x))
      return n.done()
    },
  }),
  /** The reader's own table: any dependencies, any start. */
  lab: view<{ tries: { name: string; fds: string; from: string }[] }>({
    controls: (d) => [
      { kind: 'lines', key: 'fds', label: 'Dependencies', tries: d.tries.map((t) => ({ name: t.name, lines: t.fds.split(';').map((s) => s.trim()) })), max: 160 },
      { kind: 'text', key: 'from', label: 'Start with', tries: [...new Set(d.tries.map((t) => t.from))], max: 8 },
    ],
    make: (_, input) => {
      const fs = fds(input.fds)
      const x = attrs(input.from)
      const all = [...new Set([...x, ...fs.flatMap((f) => [...f.left, ...f.right])])].sort()
      if (!x.length) throw new Error('Name at least one attribute to start with, for example AB.')
      if (fs.length > 6 || all.length > 8) throw new Error('At most 6 dependencies over 8 attributes fit here.')
      return views.closure.make!({ schema: all.join(','), fds: input.fds, from: input.from }, {})
    },
  }),
  /** A task: tap what is inside the closure. The wrong answer is shown the way. */
  inside: view<{ schema: string; fds: string; from: string; ask: string; options: string[] }>({
    task: (d) => {
      const all = attrs(d.schema)
      const right = show(all.filter((a) => closure(attrs(d.from), fds(d.fds)).set.includes(a)))
      return {
        ask: d.ask, lines: fds(d.fds).map(showFd), clue: 'Go through the list again after every new letter.',
        gaps: [{ key: 'x', label: `${show(attrs(d.from))}⁺`, options: d.options }],
        answer: { x: right },
        check: (g) => (g.x === right ? { ok: true, say: `Yes. ${show(attrs(d.from))}⁺ = ${right}.` } : { ok: false, say: 'Not yet. Follow the arrows one by one.', show: views.closure.make!({ schema: d.schema, fds: d.fds, from: d.from }, {}) }),
      }
    },
  }),
}
