/*
  Examples to copy: one short figure for each panel of this course (docs/ui/database-figures.md).
  /viz-lab?machine=dbms/db-00-example plays them as a scene.
*/
import { view, type Views } from '../../compiler/view.ts'
import { table } from '../college.ts'
import { rail } from '../railway.ts'
import { db, type AnyPanel, type ErPanel, type FdsPanel, type KeysPanel, type LatticePanel, type Op, type PagesPanel, type PlanPanel, type Relation } from '../picture.ts'
import { closure, fds, show } from '../rules/fd.ts'

export const views: Views = {
  /** Panel `relations` with the train bookings: who sits in train 29101 on 15 January? */
  bookings: view({
    make: () => {
      const d = db('Who is on train 29101?')
      const today = (r: Record<string, unknown>) => r.train_no === 29101 && r.day === '15 Jan'
      const all = rail('booking', { cols: ['pnr', 'pid', 'train_no', 'day', 'status'], rows: (r) => Number(r.pnr) < 4106 })
      const kept = rail('booking', { cols: ['pnr', 'pid', 'train_no', 'day', 'status'], rows: (r) => Number(r.pnr) < 4106 && today(r) })
      const who = rail('passenger', { cols: ['pid', 'name', 'city'], rows: ['1', '2', '3'] })
      const tones = Object.fromEntries(all.rows.map((r) => [r.id, kept.rows.some((k) => k.id === r.id) ? ('now' as const) : undefined]))
      d.step('Two tables', 'A booking knows its passenger only by number.', [{ id: 'x', kind: 'relations', tables: [all, who] }])
      d.step('Keep the train and the day', 'Two bookings pass both tests.', [{ id: 'x', kind: 'relations', tables: [{ ...all, rows: all.rows.map((r) => ({ ...r, tone: tones[r.id] })) }, who] }])
      d.step('Follow the number', 'Each booking finds the one row with its pid.', [{ id: 'x', kind: 'relations', tables: [kept, who], arrows: kept.rows.map((r) => ({ id: r.id, from: `booking.${r.id}.pid`, to: `passenger.${r.cells[1]}`, tone: 'now' as const })) }])
      return d.done()
    },
  }),
  /** Panel `relations`: a row meets its partner, and the pair becomes a new row. */
  join: view({
    make: () => {
      const d = db('A join, row by row')
      const rows = ['1', '3', '4']
      const dept = { 1: 'CS', 3: 'EE', 4: 'ME' } as Record<string, string>
      const S = (now?: string) => table('student', { cols: ['roll', 'name', 'dept_id'], rows, tones: now ? { [now]: 'now' } : {} })
      const D = (now?: string) => table('department', { cols: ['dept_id', 'building'], tones: now ? { [now]: 'now' } : {} })
      const names = Object.fromEntries(S().rows.map((r) => [r.id, r.cells]))
      const homes = Object.fromEntries(D().rows.map((r) => [r.id, r.cells]))
      const R = (n: number): Relation => ({
        id: 'result', name: 'student ⋈ department', cols: ['roll', 'name', 'dept_id', 'building'],
        rows: rows.slice(0, n).map((r, i) => ({ id: r, cells: [...names[r], homes[dept[r]][1]], from: i === n - 1 ? [`student.${r}`, `department.${dept[r]}`] : undefined, tone: i === n - 1 ? 'now' : undefined })),
      })
      const show_ = (n: number, now?: string): AnyPanel[] => [{ id: 'rel', kind: 'relations', tables: [S(now), D(now && dept[now]), R(n)], arrows: now ? [{ id: 'match', from: `student.${now}.dept_id`, to: `department.${dept[now]}`, tone: 'now' }] : [] }]
      d.step('Two tables', 'A student row knows only the code of the department. The building stands in the other table.', show_(0))
      rows.forEach((r, i) => d.step(`${names[r][1]} finds ${dept[r]}`, 'The two rows agree in dept_id, so they are written side by side as one row. The shared column is written once.', show_(i + 1, r), { result: `${i + 1} ${i ? 'rows' : 'row'}` }))
      return d.done()
    },
  }),
  /** Panel `er`: a diagram that grows, with every kind of symbol. */
  er: view({
    make: () => {
      const d = db('An ER diagram grows')
      const all: ErPanel['nodes'] = [
        { id: 'student', part: 'entity', name: 'Student', at: [0, 1], small: [0.5, 1] },
        { id: 'roll', part: 'key', name: 'roll', at: [-0.5, 0], small: [0, 0], from: 'student' },
        { id: 'phone', part: 'multi', name: 'phone', at: [0.5, 0], small: [1, 0], from: 'student' },
        { id: 'age', part: 'derived', name: 'age', at: [0, 2], small: [1.4, 1], from: 'student' },
        { id: 'takes', part: 'rel', name: 'takes', at: [1.5, 1], small: [0.5, 2], from: 'student' },
        { id: 'course', part: 'entity', name: 'Course', at: [3, 1], small: [0.5, 3], from: 'takes' },
        { id: 'has', part: 'idrel', name: 'has', at: [3, 2], small: [0.5, 4], from: 'course' },
        { id: 'section', part: 'weak', name: 'Section', at: [3, 3], small: [0.5, 5], from: 'course' },
        { id: 'no', part: 'partial', name: 'number', at: [1.6, 3], small: [0.5, 6], from: 'section' },
      ]
      const links: ErPanel['links'] = [
        { a: 'student', b: 'roll' }, { a: 'student', b: 'phone' }, { a: 'student', b: 'age' },
        { a: 'student', b: 'takes', label: 'M' }, { a: 'course', b: 'takes', label: 'N' },
        { a: 'course', b: 'has', label: '1' }, { a: 'section', b: 'has', label: 'N', total: true }, { a: 'section', b: 'no' },
      ]
      const at = (n: number): AnyPanel[] => {
        const nodes = all.slice(0, n)
        const has = new Set(nodes.map((x) => x.id))
        return [{ id: 'er', kind: 'er', nodes: nodes.map((x, i) => ({ ...x, tone: i === n - 1 ? 'now' : undefined })), links: links.filter((l) => has.has(l.a) && has.has(l.b)) }]
      }
      d.step('An entity', 'A rectangle is a kind of thing that the database stores.', at(1))
      d.step('Its attributes', 'Ovals say what is known about it: a key, one with several values, one that is worked out.', at(4))
      d.step('A relationship', 'A diamond joins two entities. M and N say how many of each side may meet.', at(6))
      d.step('A weak entity', 'A section is only known through its course, so its lines are double and its number is only part of a key.', at(9))
      return d.done()
    },
  }),
  /** Panel `er`: one rule drawn with arrows, with crow's feet, and a frame that makes one thing of a relationship. */
  notations: view({
    make: () => {
      const d = db('One rule, two ways to draw it')
      const [teacher, works, dept]: ErPanel['nodes'] = [
        { id: 'teacher', part: 'entity', name: 'Teacher', at: [0, 0] }, { id: 'works', part: 'rel', name: 'works in', at: [1.5, 0] }, { id: 'dept', part: 'entity', name: 'Department', at: [3, 0] },
      ]
      const at = (nodes: ErPanel['nodes'], links: ErPanel['links'], frames?: ErPanel['frames']): AnyPanel[] => [{ id: 'er', kind: 'er', frames, links, nodes }]
      const chen: ErPanel['links'] = [{ a: 'teacher', b: 'works' }, { a: 'dept', b: 'works', arrow: true }]
      d.step('An arrow means one', 'The arrow points at the side of which there is at most one.', at([teacher, works, dept], chen))
      d.step('Crow’s feet say min and max', 'The mark next to the box is the largest number, the inner one the smallest.', at([teacher, dept], [{ a: 'teacher', b: 'dept', feet: ['0..N', '1..1'] }]))
      d.step('A frame makes one thing', 'What is inside the frame can take part in a relationship as a whole.', at([teacher, works, dept], chen, [{ id: 'f', name: 'one thing', nodes: ['teacher', 'works', 'dept'], tone: 'now' }]))
      return d.done()
    },
  }),
  /** Panel `keys`: a leaf splits, and a copy of a key goes up. */
  split: view({
    make: () => {
      const d = db('A leaf splits')
      const at = (nodes: KeysPanel['nodes'], root: string, path?: string[]): AnyPanel[] => [{ id: 'tree', kind: 'keys', slots: 3, root, nodes, path }]
      const k = (...v: number[]) => v.map((x) => ({ v: x }))
      const up = { id: 'up17', v: 17 }
      d.step('Insert 24', 'The root sends 24 to the right: it is not smaller than 17.', at([{ id: 'r', keys: [up], children: ['a', 'b'], tone: 'now' }, { id: 'a', keys: k(5, 11), next: 'b' }, { id: 'b', keys: k(17, 20, 29) }], 'r', ['r>b']))
      d.step('The leaf is too full', 'Three keys fit in a node, and now there are four.', at([{ id: 'r', keys: [up], children: ['a', 'b'] }, { id: 'a', keys: k(5, 11), next: 'b' }, { id: 'b', keys: [{ v: 17 }, { v: 20 }, { v: 24, tone: 'now' }, { v: 29 }], tone: 'bad', note: 'too full' }], 'r'))
      d.step('It splits in the middle', 'Half of the keys move to a new leaf. The first key of the new leaf is copied up as the signpost.', at([{ id: 'r', keys: [up, { id: 'up24', v: 24, tone: 'now', from: '24' }], children: ['a', 'b', 'c'] }, { id: 'a', keys: k(5, 11), next: 'b' }, { id: 'b', keys: k(17, 20), next: 'c' }, { id: 'c', keys: k(24, 29) }], 'r', ['r>c']))
      return d.done()
    },
  }),
  /** Panel `plan`: a selection moves down an operator tree. */
  push: view({
    make: () => {
      const d = db('Select early')
      const at = (nodes: PlanPanel['nodes'], root: string): AnyPanel[] => [{ id: 'plan', kind: 'plan', root, nodes }]
      d.step('As it was written', 'Join first, then throw most rows away: 12 rows are built, 3 are kept.', at([
        { id: 'pi', label: 'π title', note: '3 rows', children: ['sigma'] }, { id: 'sigma', label: 'σ roll = 1', note: '3 rows', children: ['join'], tone: 'now' }, { id: 'join', label: '⋈ course_id', note: '12 rows', children: ['e', 'c'] }, { id: 'e', label: 'enrolled' }, { id: 'c', label: 'course' },
      ], 'pi'))
      d.step('The selection moves down', 'It reads only roll, which stands in enrolled. So it may go first, and the join meets 3 rows in place of 12.', at([
        { id: 'pi', label: 'π title', note: '3 rows', children: ['join'] }, { id: 'join', label: '⋈ course_id', note: '3 rows', children: ['sigma', 'c'] }, { id: 'sigma', label: 'σ roll = 1', note: '3 rows', children: ['e'], tone: 'now' }, { id: 'e', label: 'enrolled' }, { id: 'c', label: 'course' },
      ], 'pi'))
      return d.done()
    },
  }),
  /** Panels `schedule` and `graph`: conflicts draw a precedence graph. */
  conflict: view({
    make: () => {
      const d = db('Conflicts draw a graph')
      const ops: Op[] = [{ id: 'r1', t: 'T1', text: 'R(X)' }, { id: 'w2', t: 'T2', text: 'W(X)' }, { id: 'r2', t: 'T2', text: 'R(Y)' }, { id: 'w1', t: 'T1', text: 'W(Y)' }]
      const at = (n: number): AnyPanel[] => {
        const all = [{ a: 'r1', b: 'w2', edge: { a: 'T1', b: 'T2', label: 'X' } }, { a: 'r2', b: 'w1', edge: { a: 'T2', b: 'T1', label: 'Y' } }].slice(0, n)
        const now = all.at(-1)
        const tone = n === 2 ? 'bad' as const : 'now' as const
        return [
          { id: 's', kind: 'schedule', ts: [{ id: 'T1' }, { id: 'T2' }], ops: ops.map((o) => ({ ...o, tone: o.id === now?.a || o.id === now?.b ? 'now' : undefined })), arrows: all.map(({ a, b }) => ({ a, b, tone: a === now?.a ? 'now' as const : undefined })) },
          { id: 'g', kind: 'net', beside: true, title: 'Who must come first', nodes: [{ id: 'T1' }, { id: 'T2' }], edges: all.map((c) => ({ ...c.edge, tone: n === 2 || c === now ? tone : undefined })) },
        ]
      }
      d.step('Two transactions', 'Time runs down. Both touch X and Y, and one of them writes.', at(0))
      d.step('First conflict: X', 'T1 read X before T2 wrote it, so T1 must come before T2.', at(1))
      d.step('Second conflict: Y', 'Here T2 comes first. Each must come before the other: a circle, so no order of the two gives the same result.', at(2), { result: 'not conflict serializable' })
      return d.done()
    },
  }),
  /** Panel `lattice`: mixes of two programs as ways through a grid. */
  lattice: view({
    make: () => {
      const d = db('Ways through a grid')
      const g = (o: Partial<LatticePanel>): AnyPanel[] => [{ id: 'g', kind: 'lattice', across: ['r1(X)', 'w1(X)'], down: ['r2(X)', 'w2(X)'], ...o }]
      d.step('One mix is one way', 'Across for a step of T1, down for a step of T2.', g({ path: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]] }))
      d.step('Walls and counts', 'A marked field is a pair of steps that conflict. A corner carries the number of ways that lead there.', g({ walls: [{ i: 0, j: 1 }, { i: 1, j: 0 }, { i: 1, j: 1 }], corners: [[0, 1], [1, 0], [1, 1]].map(([i, j]) => ({ i, j, text: i && j ? '2' : '1', tone: i && j ? 'now' as const : undefined })) }))
      return d.done()
    },
  }),
  /** Panel `pages`: a block is read into the buffer, changed there, and written back. */
  buffer: view({
    make: () => {
      const d = db('Through the buffer')
      const cells = (at: number, tone?: 'now') => [1, 2, 3].map((i) => ({ id: `c${i}`, v: at * 3 + i, tone: i === 2 ? tone : undefined }))
      const disk = [0, 1, 2, 3].map((b) => ({ id: `b${b}`, name: `Block ${b}`, cells: cells(b) }))
      const at = (frames: PagesPanel['places'][number]['pages'], lit?: number): AnyPanel[] => [{ id: 'p', kind: 'pages', size: 3, places: [{ id: 'mem', name: 'Buffer in memory', frames: 2, pages: frames }, { id: 'disk', name: 'Disk', pages: disk.map((b, i) => ({ ...b, tone: i === lit ? 'now' : undefined })) }] }]
      d.step('Record 8 is wanted', 'It stands in block 2 on the disk. Work happens only in memory, and memory is empty.', at([], 2))
      d.step('The whole block is copied', 'A disk hands out blocks, never single records. Its neighbours 7 and 9 come along.', at([{ id: 'f0', name: 'Block 2', cells: cells(2, 'now'), tone: 'now', from: 'disk.b2' }], 2), { result: '1 block read' })
      d.step('Record 9 costs nothing', 'It is already here. This is why neighbours that are used together should be stored together.', at([{ id: 'f0', name: 'Block 2', cells: cells(2).map((c) => ({ ...c, tone: c.v === 9 ? 'now' as const : undefined })), tone: 'seen' }]), { result: 'still 1 block read' })
      return d.done()
    },
  }),
  /** Panel `hardware`: the arm moves, then the platter turns the sector under it. */
  hardware: view({
    make: () => {
      const d = db('One block of a disk')
      const at = (head: number, away: number, tone?: 'now'): AnyPanel[] => [{ id: 'disk', kind: 'hardware', of: 'disk', head, away, marks: [{ id: 's', track: 3, sector: true, tone }] }]
      d.step('The arm is elsewhere', 'The head stands over one track, the wanted block lies on another.', at(0, 250))
      d.step('The arm moves', 'It swings to the right track: the seek.', at(3, 150))
      d.step('The platter turns', 'The head waits until the block comes round.', at(3, 0, 'now'), { result: 'the block can be read' })
      return d.done()
    },
  }),
  /** Panel `blocks`: an entry of an index points at a block of the file. */
  blocks: view({
    make: () => {
      const d = db('A signpost for each block')
      const row = (id: number, tone?: 'now' | 'seen') => ({ id: `r${id}`, cells: [id, `S${id}`], tone })
      const file = (lit?: number) => [0, 1].map((b) => ({ id: `b${b}`, name: `Block ${b}`, rows: [1, 2].map((i) => row(b * 2 + i, b === lit ? (i === 1 ? 'now' : 'seen') : undefined)) }))
      const at = (n: number, lit?: number): AnyPanel[] => [{
        id: 'x', kind: 'blockset',
        cols: [
          { id: 'index', name: 'Index', blocks: [{ id: 'i', size: 2, rows: [1, 3].slice(0, n).map((k, i) => ({ id: `k${k}`, cells: [k], tone: i === lit ? 'now' as const : undefined, from: `file.b${i}.r${k}` })) }] },
          { id: 'file', name: 'File', blocks: file(lit) },
        ],
        arrows: [1, 3].slice(0, n).map((k, i) => ({ from: `index.i.k${k}`, to: `file.b${i}`, tone: i === lit ? 'now' as const : undefined })),
      }]
      d.step('Two blocks of a file', 'Two records fit in a block. The index is still empty.', at(0))
      d.step('One entry for each block', 'The first key of a block is copied out, with a pointer to the block.', at(2))
      d.step('Look for 3', 'The entry 3 points straight at block 1.', at(2, 1), { result: 'one block of the file read' })
      return d.done()
    },
  }),
  /** Panel `fds`: the closure of a set grows. */
  closure: view({
    make: () => {
      const d = db('A set grows')
      const all = ['A', 'B', 'C', 'D', 'E']
      const rules = fds('A -> B; B -> C; CD -> E')
      const at = (set: string[], fired: number, gives: string[]): AnyPanel[] => {
        const p: FdsPanel = { id: 'f', kind: 'fds', attrs: all.map((a) => ({ id: a, tone: gives.includes(a) ? 'now' : set.includes(a) ? 'done' : undefined })), fds: rules.map((f, i) => ({ id: `f${i}`, ...f, tone: i === fired ? 'now' : undefined })) }
        return [p]
      }
      d.step('Start with A', 'Every attribute gives itself.', at(['A'], -1, []))
      for (const m of closure(['A'], rules).moves) d.step(`${show(rules[m.fd].left)} is inside, so ${show(m.gives)} comes in`, 'The whole left side of the arrow is in the set, so its right side joins.', at(m.set, m.fd, m.gives), { result: `{${m.set.join(', ')}}` })
      return d.done()
    },
  }),
  /** Panel `grid`: a field of all pairs, and the part that a condition paints. */
  field: view({
    make: () => {
      const d = db('A field of pairs')
      const at = (areas: { id: string; c: [number, number]; r: [number, number]; tone: 'now' | 'seen' }[]): AnyPanel[] => [{ id: 'g', kind: 'grid', cols: { name: 'A', n: 5 }, rows: { name: 'B', n: 4 }, areas }]
      d.step('All pairs', 'Each cell is one value of A with one value of B.', at([]))
      d.step('A condition on A', 'Two of five columns pass, whatever B is.', at([{ id: 'a', c: [3, 5], r: [0, 4], tone: 'now' }]), { result: '2/5' })
      return d.done()
    },
  }),
  /** Panel `ring`: a key belongs to the next machine clockwise. */
  ring: view({
    make: () => {
      const d = db('A ring of machines')
      const at = (tone?: 'now'): AnyPanel[] => [{ id: 'r', kind: 'ring', max: 100, machines: [{ id: 'a', name: 'M1', at: 10, tone }, { id: 'b', name: 'M2', at: 60 }], keys: [{ id: 'k', name: 'k', at: 85, tone: 'now' }], arcs: tone && [{ id: 'k', from: 85, to: 10, tone }] }]
      d.step('A key has a place', 'Its place is worked out from the key itself.', at())
      d.step('Walk clockwise', 'The first machine on the way keeps the key.', at('now'), { result: 'M1' })
      return d.done()
    },
  }),
  /** Panel `cube`: a cube of numbers, and one slab drawn out of it. */
  cube: view({
    make: () => {
      const d = db('A cube of numbers')
      const cells = [[3, 1], [2, 4]]
      const at = (out: boolean): AnyPanel[] => [{ id: 'c', kind: 'cube', cols: { name: 'month', values: ['Jan', 'Feb'] }, rows: { name: 'book', values: ['A', 'B'] }, slabs: [{ id: 'p', name: 'Pune', cells, out, tone: out ? 'now' : undefined }, { id: 'd', name: 'Delhi', cells }] }]
      d.step('Three dimensions', 'Months across, books down, and one slab for each city.', at(false))
      d.step('One slab', 'The city is fixed, so a table is left.', at(true))
      return d.done()
    },
  }),
}
