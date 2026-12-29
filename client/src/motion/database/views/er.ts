/* Chapter 2, the ER model: diagrams that grow, ratios tried on real pairs, and diagrams that turn into tables. The rules are ../rules/er.ts. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { draw, slug } from '../er/draw.ts'
import { parse, write } from '../er/write.ts'
import { db, type AnyPanel, type ErLink, type ErNode, type ErPanel, type GraphPanel, type Relation, type Tone, type Value } from '../picture.ts'
import { broken, fullKey, ratioOf, rejoin, tablesOf, toTables, type End, type Fact, type Model, type Pair, type Rule, type Table } from '../rules/er.ts'

/* ------------------------------------------------------- a drawn diagram */

/** A line that waits for its step is `hidden`. */
type Line = ErLink & { hidden?: boolean }
interface Beat {
  title: string
  why: string
  result?: string
  /** Symbols that appear now; without any `add` in the run the whole diagram is there from the start. */
  add?: string[]
  /** What this step is about; what was added when left out. */
  now?: string[]
  bad?: string[]
  gone?: string[]
  /** Changes that stay: by node id, and by "a>b" for a line. */
  nodes?: Record<string, Partial<ErNode>>
  links?: Record<string, Partial<Line>>
  /** Symbols that leave the diagram, with their lines. */
  drop?: string[]
  frames?: ErPanel['frames']
  tables?: Relation[]
  /** Sentences beside the diagram, and which of them is read now. */
  read?: number
}
interface Drawn { /** Symbols with their places, or a model that is laid out by itself. */ nodes?: ErNode[]; links?: Line[]; model?: Model; lines?: string[]; steps: Beat[] }

const drawn = (d: Drawn): { nodes: ErNode[]; links: Line[] } => (d.model ? draw(d.model) : { nodes: d.nodes ?? [], links: d.links ?? [] })

/* -------------------------------------------------- tables from a model */

interface Mapped {
  model?: Model
  cases?: { name: string; model: Model; nulls?: boolean }[]
  /** Rows to show in the finished tables, by table name. */
  rows?: Record<string, Value[][]>
  nulls?: boolean
}
const relation = (t: Table, now: string[] | 'all' | undefined, rows?: Value[][]): Relation => ({
  id: t.id.replace(/[^A-Za-z0-9_]+/g, '-'), name: t.name, tone: now === 'all' ? 'now' : undefined,
  cols: t.cols.map((c) => ({ name: c.name, mark: c.key && c.ref ? 'both' : c.key ? 'key' : c.ref ? 'foreign' : undefined, tone: Array.isArray(now) && now.includes(c.name) ? 'now' : undefined })),
  rows: (rows ?? []).filter((r) => r.length === t.cols.length).map((cells, i) => ({ id: `r${i}`, cells, tones: Array.isArray(now) ? t.cols.map((c) => (now.includes(c.name) ? 'now' : undefined)) : undefined })),
})
const many = (n: number, w = 'table') => `${n} ${w}${n === 1 ? '' : 's'}`

function mapping(m: Model, o: { nulls?: boolean; rows?: Mapped['rows']; count?: boolean }) {
  const n = db('From the diagram to tables')
  const moves = toTables(m, o)
  n.step('The diagram', 'Each symbol asks one question: does it need a table, or does it fit into a table that is there already?', [draw(m)], { result: '0 tables' })
  const done: Record<string, Tone> = {}
  moves.forEach((v) => {
    const tones = { ...done, ...Object.fromEntries(v.symbols.map((s, i) => [s, i ? ('seen' as const) : ('now' as const)])) }
    n.step(v.title, v.why, [draw(m, tones), { id: 'tables', kind: 'relations', tables: v.tables.map((t) => relation(t, t.id === v.now.table ? (v.now.cols ?? 'all') : undefined, o.rows?.[t.name])) }], { result: many(v.tables.length) })
    for (const s of v.symbols) done[s] = 'gone'
  })
  if (o.count) {
    const all = moves.at(-1)!.tables
    // Why each table is there: the move that made it.
    const made = all.map((t) => { const v = moves.find((x) => x.now.table === t.id && !x.now.cols)!; return [t.name, m.rels.some((r) => r.name === v.symbols[0]) ? 'many on both sides' : v.symbols[0].includes('-') ? 'several values' : v.symbols.length > 1 ? 'a weak entity' : 'an entity'] })
    n.step(`${many(all.length)}, and why each is there`, `${all.length === 1 ? 'It cannot be fewer.' : 'Leave one out and a fact has no place.'} ${m.rels.some((r) => r.ends.some((x) => x.max === '1')) ? 'A relationship with a 1 got no table: it is a column, or it folded two tables into one.' : ''}`.trim(), [draw(m), { id: 'tables', kind: 'relations', tables: all.map((t) => relation(t, undefined)) }, { id: 'why', kind: 'table', cols: ['Table', 'It is there for'], rows: made.map((c, i) => ({ id: `w${i}`, cells: c })) }], { result: many(all.length) })
  }
  return n.done()
}

/* ------------------------------------------------- the reader's diagram */

/** What a goal asks of the reader's diagram; everything that is given must hold. */
interface Wanted { ask: string; why: string; solution: { diagram: string[]; nulls?: boolean }; tables?: number; /** These entities are still in it. */ entities?: string[]; /** This relationship is still in it. */ rel?: string; table?: { name: string; key?: string[]; cols?: string[] }; /** These are drawn: "Passenger.phone+", "weak Seat", "Passenger 1 - makes = N Booking" (from either end). */ has?: string[]; /** And these are not. */ not?: string[] }
interface Build { tries: { name: string; lines: string[] }[]; goals?: Wanted[]; /** Only the drawing, read aloud symbol by symbol; no tables. */ only?: 'diagram' }
/** Everything a diagram says, one short text for each symbol. */
function said(m: Model): string[] {
  return write(m).split('\n').flatMap((l) => {
    const e = /^(weak )?(\w+): (.*)$/.exec(l)
    if (e) return [e[2], ...(e[1] ? [`weak ${e[2]}`] : []), ...e[3].split(', ').map((a) => `${e[2]}.${a}`)]
    const [line, attrs] = l.split(': ')
    const [a, x, p, name, q, y, b] = line.split(' ')
    return [line, `${b} ${y} ${q} ${name} ${p} ${x} ${a}`, ...(attrs?.split(', ').map((t) => `${name}.${t}`) ?? [])]
  })
}
const a1 = (n: string) => (/^[AEIOU]/i.test(n) ? `an ${n}` : `a ${n}`)
/** The diagram grows, and every symbol is said as a sentence: the reader hears if it is what they meant. */
function aloud(m: Model) {
  const n = db('Your diagram, read aloud')
  const shape = draw(m)
  const on = new Set<string>()
  const show = (now: string[]): AnyPanel[] => { now.forEach((x) => on.add(x)); return [{ ...shape, nodes: shape.nodes.filter((x) => on.has(x.id)).map((x) => ({ ...x, tone: now.includes(x.id) ? 'now' as const : undefined })), links: shape.links.filter((l) => on.has(l.a) && on.has(l.b)) }] }
  const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0])
  for (const e of m.entities) {
    const owner = m.rels.find((r) => r.weak === e.name)?.ends.find((x) => x.e !== e.name)?.e
    const more = [e.attrs?.length ? `It has one ${list(e.attrs)}.` : '', e.multi?.length ? `It can have several values of ${list(e.multi)}.` : '', e.derived?.length ? `${list(e.derived)} is worked out, not stored.` : '']
    n.step(owner ? `${e.name}: weak` : e.name, [owner ? `${list(e.key)} tells the rows of one ${owner} apart, not all of them.` : `No two of them share ${list(e.key)}.`, ...more].filter(Boolean).join(' '), show([slug(e.name), ...[...e.key, ...(e.attrs ?? []), ...(e.multi ?? []), ...(e.derived ?? [])].map((x) => slug(`${e.name}-${x}`))]), { result: `key: ${[...(owner ? fullKey(m, owner) : []), ...e.key].join(', ')}` })
  }
  for (const r of m.rels) {
    const [a, b] = r.ends
    // How many partners one of `x` has: at most from the far letter, at least from the near line.
    const one = (x: End, y: End) => `One ${x.e} has ${y.max === '1' ? (x.total ? `exactly one ${y.e}` : `at most one ${y.e}`) : x.total ? `at least one ${y.e}, perhaps many` : `any number of ${y.e}, or none`}.`
    n.step(`${r.name}: ${a.max === 'N' && b.max === 'N' ? 'M' : a.max}:${b.max}`, `${one(a, b)} ${one(b, a)}${r.attrs ? ` ${list(r.attrs)} belongs to the pair.` : ''}`, show([slug(r.name), ...(r.attrs ?? []).map((x) => slug(`${r.name}-${x}`))]))
  }
  n.step('Is this what you meant?', `Compare every sentence with the real world: could there be ${a1(m.entities[0].name)} that breaks one? Then change the letter or the line.`, show([]), { result: `${m.entities.length} ${m.entities.length === 1 ? 'entity set' : 'entity sets'}, ${m.rels.length} ${m.rels.length === 1 ? 'relationship set' : 'relationship sets'}` })
  return n.done()
}
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))
function reached(g: Wanted, input: Record<string, string>): boolean {
  let m: Model
  try { m = parse(input.diagram) } catch { return false }
  const all = tablesOf(m, { nulls: input.nulls === 'yes' })
  const t = g.table && all.find((x) => x.name === g.table!.name)
  const words = g.has || g.not ? said(m) : []
  return (g.has ?? []).every((x) => words.includes(x)) && !(g.not ?? []).some((x) => words.includes(x)) && (g.tables === undefined || all.length === g.tables) && (g.entities ?? []).every((x) => m.entities.some((e) => e.name === x)) && (!g.rel || m.rels.some((r) => r.name === g.rel)) &&
    (!g.table || (!!t && (!g.table.key || same(g.table.key, t.cols.filter((c) => c.key).map((c) => c.name))) && (g.table.cols ?? []).every((x) => t.cols.some((c) => c.name === x))))
}

/* ---------------------------------------------------- lines between dots */

const RATIO: [string, string][] = [['1:1', '1 : 1'], ['1:N', '1 : N'], ['N:1', 'N : 1'], ['M:N', 'M : N']]
const ruleOf = (ratio: string, part = 'none'): Rule => ({ left: ratio[0] === '1' ? '1' : 'N', right: ratio.at(-1) === '1' ? '1' : 'N', leftTotal: part === 'left' || part === 'both', rightTotal: part === 'right' || part === 'both' })
interface Dots { left: string[]; right: string[]; /** What one of them is called. */ names: [string, string]; pairs: Pair[]; ratio: string; part?: string; ask?: 'ratio' | 'part' | 'both'; tries?: string[] }
const dots = (d: Dots, pairs: Pair[], tone: Record<string, Tone> = {}, lines: Record<number, Tone> = {}): GraphPanel => ({
  id: 'dots', kind: 'graph',
  nodes: [...d.left.map((x, i) => ({ id: `l-${x}`, name: x, at: [0, i] as [number, number], tone: tone[x] })), ...d.right.map((x, i) => ({ id: `r-${x}`, name: x, at: [2, i + Math.max(0, (d.left.length - d.right.length) / 2)] as [number, number], tone: tone[x] }))],
  edges: pairs.map((p, i) => ({ a: `l-${p[0]}`, b: `r-${p[1]}`, tone: lines[i] })),
})
function read(d: Dots, text: string): Pair[] {
  const out = text.split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.split('-').map((x) => x.trim()) as Pair)
  for (const p of out) if (p.length !== 2 || !d.left.includes(p[0]) || !d.right.includes(p[1])) throw new Error(`Write pairs like ${d.left[0]}-${d.right[0]}, with the names of the picture.`)
  if (new Set(out.map((p) => p.join())).size < out.length) throw new Error('One pair stands there twice. A relationship is a set: once is enough.')
  if (out.length > 8) throw new Error('At most 8 pairs fit here.')
  return out
}
const text = (p: Pair[]) => p.map((x) => x.join('-')).join(', ')

export const views: Views = {
  /** A diagram that is given in the file and grows step by step. */
  story: view<Drawn>({
    problems: (d) => {
      const { nodes, links } = drawn(d)
      const ids = new Set(nodes.map((n) => n.id))
      const named = d.steps.flatMap((s) => [...(s.add ?? []), ...(s.now ?? []), ...(s.bad ?? []), ...(s.gone ?? []), ...(s.drop ?? []), ...Object.keys(s.nodes ?? {})])
      const lines = new Set(links.map((l) => `${l.a}>${l.b}`))
      return [...named.filter((x) => !ids.has(x)).map((x) => `there is no symbol “${x}”`), ...d.steps.flatMap((s) => Object.keys(s.links ?? {})).filter((x) => !lines.has(x)).map((x) => `there is no line “${x}”`)]
    },
    make: (d) => {
      const n = db(d.steps[0].title)
      const shape = drawn(d)
      const grows = d.steps.some((s) => s.add)
      const here = new Set(grows ? [] : shape.nodes.map((x) => x.id))
      const nodes: Record<string, Partial<ErNode>> = {}
      const links: Record<string, Partial<Line>> = {}
      for (const s of d.steps) {
        for (const x of s.add ?? []) here.add(x)
        for (const x of s.drop ?? []) here.delete(x)
        for (const [k, v] of Object.entries(s.nodes ?? {})) nodes[k] = { ...nodes[k], ...v }
        for (const [k, v] of Object.entries(s.links ?? {})) links[k] = { ...links[k], ...v }
        const now = s.now ?? s.add ?? []
        const tone = (x: string): Tone | undefined => (s.bad?.includes(x) ? 'bad' : now.includes(x) ? 'now' : s.gone?.includes(x) ? 'gone' : undefined)
        const er: ErPanel = {
          id: 'er', kind: 'er', frames: s.frames,
          nodes: shape.nodes.filter((x) => here.has(x.id)).map((x) => ({ ...x, ...nodes[x.id], tone: tone(x.id) ?? nodes[x.id]?.tone })),
          links: shape.links.filter((l) => here.has(l.a) && here.has(l.b)).map((l) => ({ ...l, ...links[`${l.a}>${l.b}`], tone: s.links?.[`${l.a}>${l.b}`] ? 'now' as const : undefined })).filter((l) => !l.hidden),
        }
        const show: AnyPanel[] = [er]
        if (d.lines) show.unshift({ id: 'text', kind: 'table', cols: ['What you are told'], rows: d.lines.map((t, i) => ({ id: `s${i}`, cells: [t], tone: i === s.read ? 'now' : undefined })) })
        if (s.tables) show.push({ id: 'rows', kind: 'relations', tables: s.tables })
        n.step(s.title, s.why, show, { result: s.result })
      }
      return n.done()
    },
  }),

  /** A diagram turns into tables, one symbol after another, and the tables are counted. */
  tables: view<Mapped>({
    controls: (d) => (d.cases ? [{ kind: 'choice', key: 'case', label: 'Diagram', options: d.cases.map((c): [string, string] => [c.name, c.name]) }] : []),
    make: (d, input) => {
      const c = d.cases?.find((x) => x.name === input.case) ?? d.cases?.[0]
      return mapping((c?.model ?? d.model)!, { nulls: c?.nulls ?? d.nulls, rows: d.rows })
    },
  }),

  /** A diagram too big for one line, with its own places: symbol by symbol it becomes the schema of the course. Each table is a card of its columns. */
  system: view<{ model: Model; nodes: ErNode[]; links: ErLink[]; /** Symbols that are done in one step, in the order of the rules. */ together?: { symbols: string[]; title: string; why: string }[] }>({
    make: (d) => {
      const n = db('From the diagram to the schema')
      const er = (tone: Record<string, Tone>): ErPanel => ({ id: 'er', kind: 'er', nodes: d.nodes.map((x) => ({ ...x, tone: tone[x.id] })), links: d.links })
      // One place for the table that changes, so the drawing and its table stay close together.
      const card = (t: Table, now: string[] | 'all', slot = 0): Relation => ({ id: `t${slot}`, name: t.name, cols: ['column', 'role'], rows: t.cols.map((c) => ({ id: `c-${c.name}`, cells: [c.name, [c.key ? 'key' : '', c.ref ? `→ ${c.ref}` : ''].filter(Boolean).join(' ')], tone: now === 'all' || now?.includes(c.name) ? 'now' as const : undefined })) })
      const moves = toTables(d.model)
      n.step('The whole diagram', 'Boxes first, then the weak boxes, then the diamonds. For each symbol: a table, a column, or nothing?', [er({})], { result: '0 tables' })
      const done: Record<string, Tone> = {}
      const group = (x: string) => d.together?.find((g) => g.symbols.includes(x))
      for (let i = 0; i < moves.length; ) {
        const g = group(moves[i].symbols[0])
        const some = g ? moves.slice(i, i + g.symbols.length) : [moves[i]]
        const last = some.at(-1)!
        const now = new Map<string, string[] | 'all'>()
        for (const v of some) { const old = now.get(v.now.table); now.set(v.now.table, !v.now.cols || old === 'all' ? 'all' : [...(old ?? []), ...v.now.cols]) }
        const lit = Object.fromEntries(some.flatMap((v) => v.symbols.map((x, k) => [slug(x), k ? ('seen' as const) : ('now' as const)])))
        n.step(g?.title ?? last.title, g?.why ?? last.why, [er({ ...done, ...lit }), { id: 'card', kind: 'relations', tables: [...now].map(([id, cols], k) => card(last.tables.find((t) => t.id === id)!, cols, k)) }], { result: many(last.tables.length) })
        for (const x of Object.keys(lit)) done[x] = 'gone'
        i += some.length
      }
      n.step('Nothing is left to store', 'Every box is a table. No diamond got one, because each has a 1 on some side.', [er(done), { id: 'card', kind: 'relations', tables: [card(moves.at(-1)!.tables.find((t) => t.id === moves.at(-1)!.now.table)!, [])] }], { result: moves.at(-1)!.tables.map((t) => t.name).join(', ') })
      return n.done()
    },
  }),

  /** The reader writes the diagram (../er/write.ts); its tables follow, each with its reason. */
  build: view<Build>({
    controls: (d) => [
      { kind: 'lines', key: 'diagram', label: 'Your diagram: one entity or relationship in each line', tries: d.tries, max: 420 },
      ...(d.only ? [] : [{ kind: 'choice' as const, key: 'nulls', label: 'Empty cells', options: [['no', 'No empty cells to save a table'], ['yes', 'Empty cells allowed']] as [string, string][] }]),
    ],
    goals: (d) => (d.goals ?? []).map((g) => ({ ask: g.ask, why: g.why, solution: { diagram: g.solution.diagram.join('\n'), ...(d.only ? {} : { nulls: g.solution.nulls ? 'yes' : 'no' }) }, met: (input) => reached(g, input) })),
    make: (d, input) => d.only ? aloud(parse(input.diagram)) : mapping(parse(input.diagram), { nulls: input.nulls === 'yes', count: true }),
  }),

  /** Lines are drawn one after another; the ratio and the participation say which are allowed. */
  ratio: view<Dots>({
    problems: (d) => [...d.left, ...d.right].filter((x, i, a) => a.indexOf(x) !== i).map((x) => `“${x}” stands there twice`),
    controls: (d) => [
      ...(d.ask === 'part' ? [] : [{ kind: 'choice' as const, key: 'ratio', label: `${d.names[0]} : ${d.names[1]}`, options: RATIO, value: d.ratio }]),
      ...(d.ask === 'part' || d.ask === 'both' ? [{ kind: 'choice' as const, key: 'part', label: 'Must take part', options: [['none', 'Nobody'], ['left', `Every ${d.names[0]}`], ['right', `Every ${d.names[1]}`], ['both', 'Both']] as [string, string][], value: d.part ?? 'none' }] : []),
      ...(d.tries ? [{ kind: 'text' as const, key: 'pairs', label: 'Lines', tries: [text(d.pairs), ...d.tries], max: 120 }] : []),
    ],
    make: (d, input) => {
      const ratio = input.ratio ?? d.ratio
      const r = ruleOf(ratio, input.part ?? d.part)
      const pairs = input.pairs === undefined ? d.pairs : read(d, input.pairs)
      const [L, R] = d.names
      const n = db(`${L} and ${R}, ${ratio}`)
      const says = r.right === '1' ? (r.left === '1' ? `One line at most on every dot, on both sides.` : `One line at most for each ${L}. A ${R} may have many.`) : r.left === '1' ? `One line at most for each ${R}. A ${L} may have many.` : 'Any number of lines on both sides.'
      n.step(`The rule: ${ratio}`, says, [dots(d, [])])
      for (let i = 0; i < pairs.length; i++) {
        const some = pairs.slice(0, i + 1)
        const b = broken({ ...r, leftTotal: false, rightTotal: false }, d.left, d.right, some)
        const [x, y] = pairs[i]
        if (b) {
          const left = b.who === x
          n.step(`${x} to ${y} is refused`, `${b.who} has a line already. The 1 stands at the end of ${left ? R : L}: a ${left ? L : R} has at most one ${left ? R : L}.`, [dots(d, some, { [b.who]: 'bad' }, { [i]: 'bad' })], { result: `breaks ${ratio}` })
          return n.done()
        }
        if (pairs.length <= 6 || i % 2 || i === pairs.length - 1) n.step(`${x} to ${y}`, `Allowed. ${x} now has ${many(some.filter((p) => p[0] === x).length, 'line')}, ${y} has ${some.filter((p) => p[1] === y).length}.`, [dots(d, some, {}, { [i]: 'now' })])
      }
      const alone = [...(r.leftTotal ? d.left.filter((x) => !pairs.some((p) => p[0] === x)) : []), ...(r.rightTotal ? d.right.filter((y) => !pairs.some((p) => p[1] === y)) : [])]
      if (alone.length) n.step(`${alone.join(' and ')} ${alone.length > 1 ? 'have' : 'has'} no line`, 'Total participation asks for at least one line on every dot of that side. This state of the data is not allowed.', [dots(d, pairs, Object.fromEntries(alone.map((x) => [x, 'bad'])))], { result: 'breaks total participation' })
      else {
        const free = [...d.left.filter((x) => !pairs.some((p) => p[0] === x)), ...d.right.filter((y) => !pairs.some((p) => p[1] === y))]
        n.step('Nothing is broken', free.length ? `${free.join(' and ')} may stay without a line, because nothing forces ${free.length > 1 ? 'them' : 'that side'} to take part.` : 'Every line is allowed, and every dot takes part.', [dots(d, pairs, Object.fromEntries(free.map((x) => [x, 'seen'])))], { result: 'a legal state' })
      }
      return n.done()
    },
  }),

  /** The other way round: count the lines at every dot and read off the pair (min, max). */
  count: view<Dots>({
    controls: (d) => (d.tries ? [{ kind: 'text', key: 'pairs', label: 'Lines', tries: [text(d.pairs), ...d.tries], max: 120 }] : []),
    make: (d, input) => {
      const pairs = input.pairs === undefined ? d.pairs : read(d, input.pairs)
      const n = db('Count the lines')
      n.step('The lines of one day', 'How many lines does each dot have? The fewest and the most are what we look for.', [dots(d, pairs)])
      const said = ([0, 1] as const).map((side) => {
        const all = side ? d.right : d.left
        const c = all.map((x) => pairs.filter((p) => p[side] === x).length)
        const [lo, hi] = [Math.min(...c), Math.max(...c)]
        n.step(`${d.names[side]}: ${all.map((x, i) => `${x} ${c[i]}`).join(', ')}`, `The fewest is ${lo}: ${lo ? 'here every one takes part' : 'here some take no part'}. The most is ${hi}.`, [dots(d, pairs, Object.fromEntries(all.map((x, i) => [x, c[i] === hi ? 'done' : c[i] === lo ? 'seen' : undefined]).filter((e) => e[1]) as [string, Tone][]))], { result: `${d.names[side]} (${lo}, ${hi})` })
        return `${d.names[side]} (${lo}, ${hi})`
      })
      n.step(`These lines fit ${ratioOf(d.left, d.right, pairs)}`, 'It is only what this day shows. The designer decides what may ever happen, and writes that: 1 or N.', [dots(d, pairs)], { result: said.join(', ') })
      return n.done()
    },
  }),

  /** One value for each pair, stored at the wrong place and at the right one. */
  attach: view<{ sides: [string, string]; value: string; facts: [Value, Value, Value][] }>({
    controls: (d) => [{ kind: 'choice', key: 'at', label: `Store ${d.value} with`, options: [['0', d.sides[0]], ['1', d.sides[1]], ['2', 'the relationship']] }],
    make: (d, input) => {
      const at = Number(input.at ?? 0)
      const name = at === 2 ? 'the relationship' : `the ${d.sides[at]}`
      const n = db(`${d.value} on ${name}`)
      const facts = (now: number): Relation => ({ id: 'facts', name: 'What happened', cols: [...d.sides, d.value], rows: d.facts.map((f, i) => ({ id: `f${i}`, cells: [...f], tone: i === now ? 'now' : i < now ? 'seen' : undefined })) })
      const cols = at === 2 ? [...d.sides.map((s) => ({ name: s, mark: 'key' as const })), d.value] : [{ name: d.sides[at], mark: 'key' as const }, d.value]
      const store = new Map<string, { cells: Value[]; tones?: (Tone | undefined)[]; from?: string }>()
      const show = (now: number): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: [facts(now), { id: 'store', name: at === 2 ? 'the relationship' : d.sides[at], cols, rows: [...store].map(([id, r]) => ({ id, ...r })) }] }]
      n.step(`${d.value} becomes a column of ${name}`, at === 2 ? 'One row for each pair that belongs together.' : `One row for each ${d.sides[at]}, so one place for ${d.value}.`, show(-1))
      let lost = 0
      d.facts.forEach((f, i) => {
        const key = at === 2 ? `${f[0]}-${f[1]}` : String(f[at])
        const old = store.get(key)
        for (const r of store.values()) { r.tones = undefined; r.from = undefined }
        const clash = old && old.cells.at(-1) !== f[2]
        if (clash) lost += 1
        store.set(key, { cells: at === 2 ? [...f] : [f[at], f[2]], tones: clash ? [...cols.slice(1).map(() => undefined), 'bad'] : cols.map(() => 'now'), from: old ? undefined : `facts.f${i}` })
        n.step(clash ? `${f[2]} replaces ${old.cells.at(-1)}` : `${f[0]} and ${f[1]}: ${f[2]}`, clash ? `${f[at]} has a row already, and it has one place. The first value is gone, and it was still true.` : 'There is a free place for this value.', show(i), { result: lost ? `${many(lost, 'fact')} lost` : `${many(i + 1, 'fact')} kept` })
      })
      n.step(lost ? 'The wrong place' : 'Nothing is lost', lost ? `${d.value[0].toUpperCase()}${d.value.slice(1)}: not a fact about one ${d.sides[at]}. It belongs to a pair.` : at === 2 ? 'Every pair keeps its own value.' : `Here each ${d.sides[at]} has one value only, so its table is a good place too.`, show(d.facts.length), { result: lost ? `${many(lost, 'fact')} lost` : 'all facts kept' })
      return n.done()
    },
  }),

  /** Facts about three things are cut into pairs and joined again: a fact appears that nobody stated. */
  ternary: view<{ names: [string, string, string]; cases: { name: string; facts: Fact[] }[] }>({
    controls: (d) => (d.cases.length > 1 ? [{ kind: 'choice', key: 'case', label: 'Facts', options: d.cases.map((c): [string, string] => [c.name, c.name]) }] : []),
    make: (d, input) => {
      const { facts } = d.cases.find((c) => c.name === input.case) ?? d.cases[0]
      const { pairs, back, extra } = rejoin(facts)
      const [a, b, c] = d.names
      const n = db('Three at once, or in pairs')
      const all: Relation = { id: 'all', name: 'The facts', cols: [a, b, c], rows: facts.map((f, i) => ({ id: `f${i}`, cells: f })) }
      const heads = [[a, b], [b, c], [a, c]]
      const cut: Relation[] = pairs.map((p, k) => ({ id: `p${k}`, cols: heads[k], rows: p.map((x, i) => ({ id: `r${i}`, cells: x, from: `all.f${facts.findIndex((f) => heads[k].every((h, j) => f[d.names.indexOf(h)] === x[j]))}` })) }))
      const still = cut.map((t) => ({ ...t, rows: t.rows.map((r) => ({ ...r, from: undefined })) }))
      const joined = (from: boolean): Relation => ({ id: 'back', name: 'Joined again', cols: [a, b, c], rows: back.map((f, i) => ({ id: `b${i}`, cells: f, tone: extra.includes(f) ? 'bad' : undefined, from: from ? [`p0.r${pairs[0].findIndex((p) => p[0] === f[0] && p[1] === f[1])}`, `p1.r${pairs[1].findIndex((p) => p[0] === f[1] && p[1] === f[2])}`] : undefined })) })
      const show = (...tables: Relation[]): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables }]
      n.step(`${facts.length} facts, each about three things`, `One row says: this ${a}, this ${b} and this ${c} belong together.`, show(all))
      n.step('Cut into three lists of pairs', 'Each list keeps two of the three columns. Equal pairs are written once.', show(all, ...cut))
      n.step('Put together again', `A triple comes back when all three of its pairs are there.`, show(all, ...still, joined(true)), { result: `${back.length} rows` })
      n.step(extra.length ? `${extra[0].join(', ')}: nobody said that` : 'The same facts came back', extra.length ? 'Its three pairs come from three different facts. So the pairs know less than the triples, and a relationship of three is needed.' : 'These rows happen to survive. Other rows would not, so the design may not rely on it.', show(all, ...still, joined(false)), { result: extra.length ? `${many(extra.length, 'false fact')}` : 'nothing false today' })
      return n.done()
    },
  }),

  /** People fall through the triangle: four settings of two switches. */
  isa: view<{ whole: string; kinds: [string, string]; people: { name: string; in: [boolean, boolean] }[] }>({
    controls: () => [
      { kind: 'choice', key: 'over', label: 'In both kinds?', options: [['no', 'Not allowed (disjoint)'], ['yes', 'Allowed (overlapping)']] },
      { kind: 'choice', key: 'total', label: 'In no kind?', options: [['no', 'Allowed (partial)'], ['yes', 'Not allowed (total)']] },
    ],
    make: (d, input) => {
      const [over, total] = [input.over === 'yes', input.total === 'yes']
      const n = db('Who may stand where')
      const er = (now?: string): ErPanel => ({
        id: 'er', kind: 'er',
        nodes: [{ id: 'whole', part: 'entity', name: d.whole, at: [1, 0], small: [1, 0], tone: now === d.whole ? 'now' : undefined }, { id: 'isa', part: 'isa', name: 'ISA', at: [1, 1], small: [1, 1] }, ...d.kinds.map((k, i): ErNode => ({ id: `k${i}`, part: 'entity', name: k, at: [i * 2, 2], small: [i * 2, 2], tone: now === k ? 'now' : undefined }))],
        links: [{ a: 'whole', b: 'isa', total }, { a: 'k0', b: 'isa' }, { a: 'k1', b: 'isa' }],
      })
      const bad = (p: { in: [boolean, boolean] }) => (p.in[0] && p.in[1] && !over ? 'in both' : !p.in[0] && !p.in[1] && total ? 'in none' : '')
      const rows = (k: number): AnyPanel => ({ id: 'who', kind: 'table', cols: [d.whole, ...d.kinds, 'Allowed?'], rows: d.people.slice(0, k).map((p, i) => ({ id: p.name, cells: [p.name, p.in[0] ? 'yes' : '·', p.in[1] ? 'yes' : '·', bad(p) ? `no: ${bad(p)}` : 'yes'], tone: bad(p) ? 'bad' : i === k - 1 ? 'now' : undefined })) })
      n.step(`${over ? 'Overlapping' : 'Disjoint'} and ${total ? 'total' : 'partial'}`, `${over ? 'One may be of both kinds.' : 'Nobody is of both kinds.'} ${total ? 'Everybody is of at least one kind: a double line goes to the triangle.' : 'Some may be of no kind at all: a single line goes to the triangle.'}`, [er(), rows(0)])
      d.people.forEach((p, i) => n.step(`${p.name}: ${p.in[0] && p.in[1] ? 'both kinds' : p.in[0] ? d.kinds[0] : p.in[1] ? d.kinds[1] : 'no kind'}`, bad(p) ? (bad(p) === 'in both' ? 'Disjoint means at most one kind. This person needs the setting “overlapping”.' : 'Total means at least one kind. This person needs the setting “partial”.') : 'This fits the setting.', [er(p.in[0] ? d.kinds[0] : p.in[1] ? d.kinds[1] : d.whole), rows(i + 1)]))
      const no = d.people.filter(bad).length
      n.step(no ? `${many(no, 'person')} not allowed`.replace('persons', 'people') : 'Everybody is allowed', 'The two switches are separate: “in both?” is one question, “in none?” is the other.', [er(), rows(d.people.length)])
      return n.done()
    },
  }),

  /** Three ways to store a hierarchy, on the same people. */
  isaTables: view<{ whole: string; key: string; attr: string; kinds: { name: string; attr: string }[]; people: { key: Value; attr: Value; /** The own value for each kind, null when not of that kind. */ own: Value[] }[] }>({
    controls: (d) => [{ kind: 'choice', key: 'way', label: 'Tables', options: [['all', `${d.kinds.length + 1}: one for each box`], ['kinds', `${d.kinds.length}: only the kinds`], ['one', '1: everything together']] }],
    make: (d, input) => {
      const way = input.way ?? 'all'
      const n = db('A hierarchy in tables')
      const key = { name: d.key, mark: 'key' as const }
      const T = (k: number, now: number): Relation[] => {
        const some = d.people.slice(0, k)
        const tone = (i: number): Tone | undefined => (i === now ? 'now' : undefined)
        if (way === 'one') return [{ id: 'one', name: d.whole, cols: [key, d.attr, ...d.kinds.map((x) => x.attr)], rows: some.map((p, i) => ({ id: `r${i}`, cells: [p.key, p.attr, ...d.kinds.map((_, j) => p.own[j] ?? null)], tone: tone(i) })) }]
        const subs = d.kinds.map((x, j): Relation => ({ id: `k${j}`, name: x.name, cols: way === 'all' ? [key, x.attr] : [key, d.attr, x.attr], rows: some.flatMap((p, i) => (p.own[j] == null ? [] : [{ id: `r${i}`, cells: way === 'all' ? [p.key, p.own[j]!] : [p.key, p.attr, p.own[j]!], tone: tone(i) }])) }))
        return way === 'all' ? [{ id: 'whole', name: d.whole, cols: [key, d.attr], rows: some.map((p, i) => ({ id: `r${i}`, cells: [p.key, p.attr], tone: tone(i) })) }, ...subs] : subs
      }
      const show = (k: number, now = -1): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: T(k, now) }]
      n.step(way === 'all' ? 'One table for each box' : way === 'kinds' ? 'Only the kinds get tables' : 'One table for all', way === 'all' ? `What all share stands in ${d.whole}. Each kind keeps the same key and only what is its own.` : way === 'kinds' ? 'Each kind repeats the shared columns.' : 'Every column of every kind is there for everybody.', show(0))
      d.people.forEach((p, i) => {
        const of = d.kinds.filter((_, j) => p.own[j] != null).map((x) => x.name)
        n.step(`${p.attr}: ${of.length ? of.join(' and ') : `only a ${d.whole}`}`, way === 'all' ? `${of.length + 1} ${of.length ? 'rows' : 'row'}, joined by the same key.` : way === 'kinds' ? (of.length === 1 ? 'One row, in one table.' : of.length ? 'The name is now stored twice.' : 'There is no table for this person. This way needs a total specialisation.') : `One row, with ${d.kinds.filter((_, j) => p.own[j] == null).length} empty places.`, show(i + 1, i), { result: way === 'kinds' && !of.length ? 'a person is lost' : undefined })
      })
      n.step('What it costs', way === 'all' ? 'It works for all four settings. A question about one kind has to read two tables.' : way === 'kinds' ? 'Good for disjoint and total. Otherwise people are lost or written twice.' : 'No joins at all, and always 1 table. The price is NULLs, and a column that says of which kind a row is.', show(d.people.length))
      return n.done()
    },
  }),
}
