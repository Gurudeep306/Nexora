/* Chapter 7, functional dependencies: closures that grow, keys, covers. Every step is worked out by ../rules/fd.ts. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type FdsPanel } from '../picture.ts'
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
const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0])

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
      const is = (set: string[]) => ({ result: `${show(x)}⁺ = ${show(all.filter((a) => set.includes(a)))}` })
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
  /** The reader's own table: any dependencies, any start. */
  lab: view<{ tries: { name: string; schema: string; fds: string; from: string }[] }>({
    controls: (d) => [
      { kind: 'lines', key: 'fds', label: 'Dependencies', tries: d.tries.map((t) => ({ name: t.name, lines: t.fds.split(';').map((s) => s.trim()) })), max: 6 },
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
