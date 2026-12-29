/* Who holds, who waits: the reader lets processes ask and end, and one of four rules answers. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type GrantsPanel, type GraphPanel, type NetLesson, type SharedPanel, type Tone } from '../picture.ts'
import { ask, circle, end, holders, reduce, start, waits, type Rule, type State, type Told as Answer } from '../rules/grants.ts'

export interface Told {
  processes: { name: string; /** The kinds it may ever ask for; for the rule "claims". */ may?: number[] }[]
  /** Set when a process is judged by its age: the first is the oldest. */
  ages?: boolean
  /** `go`: 1a = the first asks for the first kind, 1- = it ends. */
  ways: { id: string; name: string; rule: Rule; kinds: number[]; go: string }[]
}
const MOST = 14
export const controls = (d: Told): Control[] => [
  { kind: 'choice', key: 'way', label: d.ages || d.processes[0].may ? 'Rule' : 'How many of each', options: d.ways.map((w) => [w.id, w.name]) },
  { kind: 'tap', key: 'go', label: 'Who does what', options: ['', `${d.ways[0].id}:1`, `${d.ways[0].id}:1a`], value: '' },
]
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

export function grants(d: Told, input: Input): NetLesson {
  const way = d.ways.find((w) => w.id === input.way)!
  const { rule } = way
  const n = d.processes.length
  const claims = d.processes.map((p) => p.may ?? way.kinds.map((_, k) => k))
  const [of, mine] = input.go.split(':')
  const own = of === way.id && mine !== undefined
  const text = own ? mine : way.go
  const moves = [...text.matchAll(/([1-9])([a-e-])/g)].slice(0, MOST)
  const picked = own ? text.match(/(?:^|[a-e-])([1-9])$/)?.[1] : undefined
  const P = (i: number) => d.processes[i].name
  const R = (k: number) => `R${k + 1}`
  const plain = rule === 'wait'
  const show = (s: State, k: number, o: { who?: number; kind?: number; pick?: number; held?: boolean } = {}): [GrantsPanel, GraphPanel, SharedPanel] => {
    const { order, stuck } = reduce(s)
    const arrows = waits(s)
    const ring = circle(arrows)
    const onRing = (a: number, b: number) => !!ring && ring.some((p, i) => p === a && ring[(i + 1) % ring.length] === b)
    const bad = stuck.length > 0
    const until = moves.slice(0, k).map((m) => m[0]).join('')
    const go = (t: string) => ({ key: 'go', value: `${way.id}:${until}${t}` })
    const free = k < MOST
    const hot: Tone = bad ? 'bad' : 'seen'
    return [
      {
        id: 'who', kind: 'grants',
        processes: d.processes.map((p, i) => ({
          id: `p${i}`, name: p.name, sub: d.ages ? ['oldest', ...Array.from({ length: n - 2 }, () => 'younger'), 'youngest'][i] : undefined,
          tone: stuck.includes(i) ? ('bad' as const) : i === o.pick || i === o.who ? ('now' as const) : undefined,
          tap: s.want[i] === null && free ? (i === o.pick ? { label: `${p.name} ends and gives everything back`, set: go(`${i + 1}-`) } : { label: `${p.name} wants something`, set: go(String(i + 1)) }) : undefined,
        })),
        kinds: way.kinds.map((m, c) => {
          const can = o.pick !== undefined && claims[o.pick].includes(c) && (m > 1 || !s.hold[o.pick][c])
          return { id: `k${c}`, name: R(c), n: m, tone: can ? ('seen' as const) : c === o.kind ? (o.held ? ('bad' as const) : ('now' as const)) : undefined, tap: can ? { label: `${P(o.pick!)} asks for ${R(c)}`, set: go(`${o.pick! + 1}${'abcde'[c]}`) } : undefined }
        }),
        arrows: [
          ...s.hold.flatMap((h, p) => h.flatMap((m, c) => Array.from({ length: m }, () => ({ p, k: c, how: 'has' as const, tone: ring && arrows.some(([a, b]) => b === p && s.want[a] === c && onRing(a, b)) ? (bad ? ('bad' as const) : ('now' as const)) : p === o.who && c === o.kind ? ('now' as const) : undefined })))),
          ...s.want.flatMap((c, p) => (c === null ? [] : [{ p, k: c, how: 'wants' as const, tone: ring && arrows.some(([a, b]) => a === p && onRing(a, b)) ? (bad ? ('bad' as const) : ('now' as const)) : p === o.who ? ('now' as const) : undefined }])),
          ...(rule === 'claims' || d.processes[0].may ? claims.flatMap((cs, p) => cs.filter((c) => !s.hold[p][c] && s.want[p] !== c).map((c) => ({ p, k: c, how: 'may' as const }))) : []),
        ],
      },
      {
        id: 'waits', kind: 'graph', beside: true, title: 'Who waits for whom',
        nodes: d.processes.map((p, i) => ({ id: `p${i}`, name: p.name, at: spot(i, n), tone: stuck.includes(i) ? ('bad' as const) : undefined })),
        edges: arrows.map(([a, b]) => ({ id: `${a}${b}`, a: `p${a}`, b: `p${b}`, tone: onRing(a, b) ? (hot === 'bad' ? ('bad' as const) : ('now' as const)) : undefined })),
      },
      {
        id: 'sum', kind: 'shared',
        cells: [
          { id: 'ring', name: 'a circle?', v: ring ? 'yes' : 'no', tone: ring ? (bad ? 'bad' : 'now') : undefined },
          { id: 'end', name: 'can still end', v: order.length ? order.map(P).join(' ') : 'nobody', tone: bad ? undefined : 'done' },
          { id: 'stuck', name: 'stuck for ever', v: stuck.length ? stuck.map(P).join(' ') : 'nobody', tone: bad ? 'bad' : undefined, own: !bad },
        ],
      },
    ]
  }
  const say = (s: State, t: Answer): [string, string, string?] => {
    const p = P(t.who)
    const r = t.kind === undefined ? '' : R(t.kind)
    const got = t.given.length ? ` ${and(t.given.map((g) => `${P(g.who)} gets ${R(g.kind)}`))} now.` : ''
    const { stuck } = reduce(s)
    const ring = circle(waits(s))
    const round = ring ? `${[...ring, ring[0]].map(P).join(' → ')}` : ''
    if (t.what === 'ends') return [`${p} ends and gives everything back`, `It waited for nothing, so nothing could stop it.${got || ' Nobody was waiting for it.'}`]
    if (t.what === 'gets') return [`${p} asks for ${r} and gets it`, rule === 'claims' ? `${r} is free, and even if all others ask for everything they announced, all can still end.` : `One ${r} was free. The arrow leads from the piece to its owner.`]
    if (t.what === 'held back') return [`${p} asks for ${r}: free, but not yet`, `If ${p} got it and the others then asked for what they announced, nobody could be sure to end. So ${p} waits, although ${r} is there.`]
    if (t.what === 'dies') return [`${p} asks for ${r} and starts again`, `${and(holders(s, t.kind!).map(P)) || 'Another'} has it and is older. A younger one may not wait for an older one: ${p} gives everything back and keeps its age.${got}`]
    if (t.what === 'wounds') return [`${p} takes ${r} away from ${P(t.loser!)}`, `${p} is older, so it does not wait. ${P(t.loser!)} gives everything back, starts again and keeps its age.${got}`]
    const who = and(holders(s, t.kind!).map(P))
    if (stuck.length) return [`${p} asks for ${r}: now nobody can move`, `${round}: each waits for the next, and nobody gives anything back while it waits. This is a deadlock of ${and(stuck.map(P))}.`, 'Deadlock']
    const age = rule === 'wait-die' ? ` ${p} is older, and an older one may wait for a younger one.` : rule === 'wound-wait' ? ` ${p} is younger, and a younger one may wait for an older one.` : ''
    if (ring) return [`${p} asks for ${r}: a circle, but no deadlock`, `${round} is a circle. But ${P(reduce(s).order[0])} waits for nothing. When it ends, its piece opens the circle.`]
    return [`${p} asks for ${r} and waits`, `${who} ${holders(s, t.kind!).length > 1 ? 'have' : 'has'} it.${age} The dashed arrow leads from the one who wants to the thing.`]
  }
  const c = system('Who holds, who waits')
  let s = start(n, way.kinds)
  c.step(rule === 'claims' || d.processes[0].may ? 'Each has said what it may ever ask for' : 'Everything is free', rule === 'claims' || d.processes[0].may ? `The dotted lines are these announcements: ${d.processes.map((_, i) => `${P(i)} may ask for ${and(claims[i].map(R))}`).join('; ')}.` : `${n} processes and ${way.kinds.length} kinds of resources. Each socket is one piece.${d.ages ? ' T1 is the oldest.' : ''}`, show(s, 0))
  moves.forEach((m, i) => {
    const who = Number(m[1]) - 1
    const kind = m[2] === '-' ? undefined : 'abcde'.indexOf(m[2])
    if (who >= n || s.want[who] !== null || (kind !== undefined && (kind >= way.kinds.length || !claims[who].includes(kind) || s.hold[who][kind] >= way.kinds[kind]))) throw new Error('This move is not possible here.')
    const r = kind === undefined ? end(s, who, rule, claims) : ask(s, who, kind, rule, claims)
    s = r.s
    const [name, why, result] = say(s, r.told)
    c.step(name, why, show(s, i + 1, { who, kind, held: r.told.what === 'held back' }), { result: result ?? (i === moves.length - 1 && !plain ? (circle(waits(s)) ? undefined : 'No circle, no deadlock') : undefined) })
  })
  if (picked !== undefined) {
    const i = Number(picked) - 1
    if (i < n && s.want[i] === null) c.step(`${P(i)}: what does it want?`, `Tap one of the yellow boxes, and ${P(i)} asks for it. Tap ${P(i)} once more, and it ends and gives everything back.`, show(s, moves.length, { pick: i }))
  }
  const lesson = c.done()
  if (own) lesson.at = lesson.frames.length - 1
  return lesson
}
/** Processes on a triangle or a square, so that every circle can be seen. */
const spot = (i: number, n: number): [number, number] => (n === 2 ? [[0, 0], [2, 0]] : n === 3 ? [[0, 1], [1, 0], [2, 1]] : [[0, 0], [2, 0], [2, 2], [0, 2]])[i] as [number, number]
