/* The tree lab of chapter 10: the reader's own keys and order, inserts, deletes and searches on a B-tree or a B+ tree, with every node read and written counted. */
import { view, type Goal, type Input, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel } from '../picture.ts'
import { empty, height, insert, isLeaf, minOf, parentOf, remove, search, type Event, type Kind, type Tree } from '../rules/btree.ts'
import { more } from '../storage/say.ts'
import { list, pathOf, tellInsert, tellRemove, treePanel, type Said } from './trees.ts'

const MOST = 14
interface Op { what: 'insert' | 'delete' | 'find'; key: number }
export interface Cost { read: number; written: number }
interface Done { op: Op; before: Tree; after: Tree; events: Event[]; cost: Cost; short: string }

/** "10 20 -10 ?20": a number goes in, a minus takes it out, a question mark looks for it. */
export function parse(text: string): Op[] {
  const ops = text.replace(/([-?])\s+/g, '$1').split(/[\s,]+/).filter(Boolean).map((w): Op => {
    if (!/^[-?]?\d{1,3}$/.test(w)) throw new Error(`“${w}” is not clear. Write 30 to insert, -30 to delete, ?30 to find.`)
    return { what: w[0] === '-' ? 'delete' : w[0] === '?' ? 'find' : 'insert', key: Number(w.replace(/^[-?]/, '')) }
  })
  if (!ops.length) throw new Error('Type a few numbers, for example 10 20 30.')
  if (ops.length > 20) throw new Error('At most 20 operations, so that the tree stays readable.')
  return ops
}

/** Nodes with other keys or children than before, and new ones: each is a block that must be written. */
const changed = (a: Tree, b: Tree) => Object.values(b.nodes).filter((n) => {
  const old = a.nodes[n.id]
  return !old || old.next !== n.next || String(old.keys.map((k) => k.v)) !== String(n.keys.map((k) => k.v)) || String(old.kids) !== String(n.kids)
}).length

/** Blocks read: the way down, the way on to the key that takes a deleted one's place, and each neighbour that is asked. */
function reads(before: Tree, es: Event[], k: Kind): number {
  let n = es[0].path!.length
  for (const e of es) {
    if (e.what === 'replace') n += height(before) - es[0].path!.length
    if (e.what === 'lend') n++
    if (e.what === 'low') {
      const p = parentOf(e.tree, e.at)!
      const i = p.kids.indexOf(e.at)
      const [left, right] = [e.tree.nodes[p.kids[i - 1]], e.tree.nodes[p.kids[i + 1]]]
      const leaf = isLeaf(e.tree.nodes[e.at])
      n += left && (left.keys.length > minOf(k, leaf) || !right) ? 1 : left ? 2 : 1
    }
  }
  return n
}
function run(t: Tree, op: Op, k: Kind): Done {
  if (op.what === 'find') {
    const { path, found } = search(t, k, op.key)
    return { op, before: t, after: t, events: [], cost: { read: path.length, written: 0 }, short: found ? `${op.key} is found after ${more(path.length, 'node')}.` : `${op.key} is not there. ${more(path.length, 'node')} had to be read to know it.` }
  }
  const events = op.what === 'insert' ? insert(t, k, op.key) : remove(t, k, op.key)
  const after = events.at(-1)!.tree
  const count = (...w: Event['what'][]) => events.filter((e) => w.includes(e.what)).length
  const [splits, borrows, merges] = [count('split leaf', 'split inner', 'new root'), count('borrow'), count('merge')]
  const short = op.what === 'insert' ? (splits ? `${more(splits, 'node')} split.${count('new root') ? ' The tree has a new root.' : ''}`.replace('1 node split.', 'One node splits.') : 'There is room in its leaf.')
    : [merges && `${more(merges, 'merge')}`, borrows && 'one key borrowed'].filter(Boolean).join(', ') || 'The leaf still has enough keys.'
  return { op, before: t, after, events, cost: { read: reads(t, events, k), written: changed(t, after) }, short: /[.]$/.test(short) ? short : `${short[0].toUpperCase()}${short.slice(1)}.` }
}
/** All operations, one after the other, each with what it read and wrote. */
export function replay(ops: Op[], k: Kind): Done[] {
  const out: Done[] = []
  for (const op of ops) out.push(run(out.at(-1)?.after ?? empty(), op, k))
  return out
}
/** The small tasks of the lab, ticked when the reader's own keys reach them. A figure names the ones it wants. */
const TASKS: Record<string, { ask: string; why: string; met: (done: Done[], k: Kind) => boolean; ops: (type: Kind['type']) => string }> = {
  room: { ask: 'End with an insert that writes only one block.', why: 'The leaf had room. Most inserts are as cheap as this one.', met: (d) => d.at(-1)!.op.what === 'insert' && d.length > 3 && d.at(-1)!.cost.written === 1, ops: () => '10 20 30 40 50' },
  many: { ask: 'End with an insert that writes at least 5 blocks.', why: 'Two nodes split: two halves each, and one node above that takes the last key.', met: (d) => d.at(-1)!.op.what === 'insert' && d.at(-1)!.cost.written >= 5, ops: (t) => (t === 'b' ? '1 2 3 4 5 6 7 8 9 10 11 12 13' : '5 10 15 20 25 30 35 40 45 50') },
  borrow: { ask: 'Delete a key so that a neighbour lends one.', why: 'The neighbour had one key to spare. The key between the two is corrected, and the work ends there.', met: (d) => d.at(-1)!.op.what === 'delete' && d.at(-1)!.events.some((e) => e.what === 'borrow'), ops: (t) => (t === 'b' ? '10 20 30 40 50 60 -10 -20' : '10 20 30 40 50 -10') },
  lower: { ask: 'Make the tree one level lower.', why: 'The root lost its last key in a merge. There is no other way for a tree to get lower.', met: (d) => d.at(-1)!.op.what === 'delete' && height(d.at(-1)!.after) < height(d.at(-1)!.before), ops: (t) => (t === 'b' ? '10 20 30 40 -40 -10' : '10 20 30 40 -10') },
  ghost: { ask: 'Delete a key whose signpost stays in the tree.', why: 'The record is gone, but the signpost still leads every search the right way. So nobody pays for changing it.', met: (d, k) => k.type === 'b+' && d.at(-1)!.op.what === 'delete' && Object.values(d.at(-1)!.after.nodes).some((n) => !isLeaf(n) && n.keys.some((x) => x.v === d.at(-1)!.op.key)), ops: () => '10 20 30 40 50 -30' },
}
const NAME = { insert: 'Insert', delete: 'Delete', find: 'Find' }

export const views: Views = {
  /** One step for each operation, and the last one in every detail. */
  lab: view<{ type: Kind['type']; order: number; tries: string[]; fixed?: boolean; tasks?: string[] }>({
    goals: (d) => (d.tasks ?? []).map((id): Goal => {
      const t = TASKS[id]
      const met = (input: Input) => { const k: Kind = { type: (input.type ?? d.type) as Kind['type'], order: Number(input.order ?? d.order) }; try { return t.met(replay(parse(String(input.ops ?? d.tries[0])), k), k) } catch { return false } }
      return { ask: t.ask, why: t.why, met, solution: { ops: t.ops(d.type) } }
    }),
    controls: (d) => (d.fixed ? [] : [
      { kind: 'text', key: 'ops', label: '30, -30 or ?30', tries: d.tries, max: 80 },
      { kind: 'choice', key: 'type', label: 'Tree', options: [['b', 'B-tree'], ['b+', 'B+ tree']], value: d.type },
      { kind: 'number', key: 'order', label: 'Order', min: 3, max: 7, value: d.order },
    ]),
    make: (d, input) => {
      const k: Kind = { type: (input.type ?? d.type) as Kind['type'], order: Number(input.order ?? d.order) }
      const done = replay(parse(input.ops ?? d.tries[0]), k)
      const n = db('Tree lab')
      const sum = (to: number): Cost => done.slice(0, to).reduce((a, x) => ({ read: a.read + x.cost.read, written: a.written + x.cost.written }), { read: 0, written: 0 })
      const disk = (i: number, name: string): AnyPanel => ({ id: 'disk', kind: 'table', cols: ['Blocks', 'read', 'written'], rows: [{ id: 'one', cells: [name, `${done[i].cost.read}`, `${done[i].cost.written}`], tone: 'now' }, { id: 'all', cells: ['all so far', `${sum(i + 1).read}`, `${sum(i + 1).written}`] }] })
      const last = done.at(-1)!
      const name = (x: Done) => `${NAME[x.op.what]} ${x.op.key}`
      const { path } = last.op.what === 'find' ? search(last.after, k, last.op.key) : { path: [] as string[] }
      const found = path.length && last.after.nodes[path.at(-1)!].keys.some((x) => x.v === last.op.key)
      const detail: Said[] = last.op.what === 'insert' ? tellInsert(last.events, k, last.op.key, { n: 0 }) : last.op.what === 'delete' ? tellRemove(last.events, k, last.op.key)
        : path.map((id, i): Said => ({
          title: i ? (isLeaf(last.after.nodes[id]) ? 'A leaf' : `Level ${i + 1}`) : `Find ${last.op.key}: the root`, tree: last.after, big: true,
          why: i < path.length - 1 ? 'The keys of this node say which child comes next.' : found ? 'Here is the key, with the pointer to its record.' : 'This is the only leaf that could hold the key. It is not in the tree.',
          look: { nodes: Object.fromEntries(path.slice(0, i + 1).map((p, j) => [p, j === i ? 'now' as const : 'seen' as const])), path: pathOf(path.slice(0, i + 1)), keys: i === path.length - 1 && found ? { [String(last.op.key)]: 'now' } : undefined },
        }))
      const before = done.slice(0, -1)
      const cut = Math.max(0, before.length + detail.length - (MOST - 1))
      if (cut > 1) n.step(`The first ${cut} operations`, `${list(before.slice(0, cut).map((x) => x.op.key))}: done already. From here on, one step for each operation.`, [treePanel(before[cut - 1].after, k), disk(cut - 1, 'the last of them')])
      before.slice(cut > 1 ? cut : 0).forEach((x) => {
        const i = done.indexOf(x)
        const here = Object.values(x.after.nodes).find((q) => q.keys.some((y) => y.id === String(x.op.key)))
        n.step(name(x), x.short, [treePanel(x.after, k, { nodes: here ? { [here.id]: 'now' } : undefined, keys: { [String(x.op.key)]: 'now' } }), disk(i, 'this operation')], { result: more(height(x.after), 'level') })
      })
      detail.forEach((s) => n.step(s.title, s.why, [treePanel(s.tree, k, s.look), disk(done.length - 1, name(last))], { result: s === detail.at(-1) ? `${last.cost.read} read, ${last.cost.written} written` : s.result }))
      return n.done()
    },
  }),
}
