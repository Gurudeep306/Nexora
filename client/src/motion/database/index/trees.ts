/* Chapter 10, B-trees and B+ trees: search, insert, delete, ranges. Every tree is worked out by ../rules/btree.ts. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type KeysPanel, type Tone, type TreeNode } from '../picture.ts'
import { build, drawn, empty, height, innerMax, insert, isLeaf, leafMax, levels, maxOf, minOf, range, remove, search, turn, values, type Drawn, type Event, type Kind, type Tree } from '../rules/btree.ts'
import { more } from '../storage/say.ts'

const MOST = 14
export const list = (v: number[]) => (v.length > 1 ? `${v.slice(0, -1).join(', ')} and ${v.at(-1)}` : `${v[0]}`)
const ordinal = (n: number) => ['first', 'second', 'third'][n - 1] ?? `${n}th`

export interface Look { nodes?: Record<string, Tone>; keys?: Record<string, Tone>; notes?: Record<string, string>; path?: string[]; from?: Record<string, string> }
/** A tree as a panel. The same id for the same node and key, so that everything glides. */
export function treePanel(t: Tree, k: Kind, o: Look = {}, id = 't', title?: string): KeysPanel {
  const nodes = levels(t).length ? Object.values(t.nodes).map((n): TreeNode => ({
    id: n.id, children: n.kids.length ? n.kids : undefined, next: n.next, tone: o.nodes?.[n.id], note: o.notes?.[n.id],
    keys: n.keys.map((x) => ({ id: x.id, v: x.v, tone: o.keys?.[x.id], from: o.from?.[x.id] ?? (x.id[0] === 'u' ? x.id.slice(1) : undefined) })),
  })) : []
  return { id, kind: 'keys', title, root: t.root, slots: Math.max(leafMax(k), innerMax(k)), nodes }
}
export const pathOf = (ids: string[]) => ids.slice(1).map((n, i) => `${ids[i]}>${n}`)
/** The keys a reader typed, or a plain sentence why not. */
export function numbers(text: string, most: number): number[] {
  const out = text.split(/[\s,]+/).filter(Boolean).map(Number)
  if (!out.length) throw new Error('Type a few whole numbers.')
  if (out.some((v) => !Number.isInteger(v) || v < 0 || v > 999)) throw new Error('Whole numbers from 0 to 999 only.')
  if (new Set(out).size < out.length) throw new Error('Each key only once.')
  if (out.length > most) throw new Error(`At most ${most} keys, so that the tree stays readable.`)
  return out
}

interface Grow { rules: Kind; /** A tree that is there already. */ start?: Drawn; tries: string[]; /** Only the steps on which a node splits. */ brief?: boolean; compare?: { key: string; label: string; options: [string, string, Partial<Kind>][] }; fixed?: boolean }
interface Shrink { rules: Kind; start: Drawn; tries: string[]; fixed?: boolean }
interface Find { rules: Kind; start?: Drawn; keys?: number[]; find: number; tries?: number[]; types?: boolean; fixed?: boolean }

const startOf = (d: { rules: Kind; start?: Drawn; keys?: number[] }, k: Kind = d.rules) => (d.start ? drawn(d.start, k) : d.keys ? build(d.keys, k).tree : empty())

export interface Said { title: string; why: string; look: Look; tree: Tree; result?: string; /** Worth a step of its own even when room is short. */ big: boolean; keys?: number[] }
/** The steps of one insert. */
export function tellInsert(es: Event[], k: Kind, v: number, splits: { n: number }): Said[] {
  const out: Said[] = []
  const plus = k.type === 'b+'
  const path = pathOf(es[0].path ?? [])
  for (const e of es) {
    const n = e.tree.nodes[e.at]
    const leaf = isLeaf(n)
    const name = leaf ? 'leaf' : 'node'
    const now = { [String(v)]: 'now' as const }
    if (e.what === 'put') out.push({ title: `Insert ${v}`, why: `${v} belongs in this ${name}, and there is room.`, look: { nodes: { [e.at]: 'now' }, keys: now, path }, tree: e.tree, big: false, keys: [v] })
    if (e.what === 'full') out.push({ title: `Insert ${v}: the leaf is too full`, why: `${maxOf(k, true)} keys fit in a leaf. Now there are ${n.keys.length}.`, look: { nodes: { [e.at]: 'bad' }, keys: now, notes: { [e.at]: 'too full' }, path }, tree: e.tree, big: false })
    if (e.what === 'lend') out.push({ title: `${e.key} goes to the left neighbour`, why: `The leaf on the left has room, so it takes the smallest key. The signpost between the two is corrected. No split.`, look: { nodes: { [e.at]: 'seen', [e.with!]: 'now' }, keys: { [String(e.key)]: 'now' } }, tree: e.tree, big: true })
    if (e.what === 'split leaf' || e.what === 'split inner' || e.what === 'new root') {
      const fresh = e.what === 'new root'
      const low = fresh ? e.with === 'leaf' : leaf
      splits.n++
      const [a, b] = e.parts!
      const up = plus && low ? `u${e.key}` : String(plus ? `u${e.key}` : e.key)
      const parts = `${list(a)} stay${a.length > 1 ? '' : 's'}, ${list(b)} go${b.length > 1 ? '' : 'es'} to a new ${low ? 'leaf' : 'node'}.`
      const higher = plus && low ? `A copy of ${e.key} goes up as the signpost${k.post === 'last' ? ', the last key of the left leaf' : ''}.` : `${e.key} moves up and stands there alone${plus ? ': no copy stays below' : ''}.`
      const over = !fresh && e.tree.nodes[parentIn(e.tree, e.at)].keys.length > innerMax(k)
      const kids = fresh ? n.kids : [e.at, e.with!]
      out.push({
        title: fresh ? `Split, and a new root with ${e.key}` : low ? `The leaf splits, ${e.key} goes up` : `The inner node splits, ${e.key} goes up`,
        why: `${parts} ${higher}${fresh ? ' There is no parent, so it becomes a new root, and the tree is one level higher.' : over ? ' Now the parent is too full as well.' : ''}`,
        look: { nodes: { ...Object.fromEntries(kids.map((i) => [i, 'seen' as const])), ...(over ? { [parentIn(e.tree, e.at)]: 'bad' as const } : {}) }, keys: { [up]: 'now' } },
        tree: e.tree, big: true, result: more(splits.n, 'split'),
      })
    }
  }
  return out
}
const parentIn = (t: Tree, id: string) => Object.values(t.nodes).find((n) => n.kids.includes(id))!.id
/** The steps of one delete. */
export function tellRemove(es: Event[], k: Kind, v: number): Said[] {
  const plus = k.type === 'b+'
  const min = (e: Event) => minOf(k, isLeaf(e.tree.nodes[e.at]))
  return es.flatMap((e, i): Said[] => {
    const leaf = isLeaf(e.tree.nodes[e.at])
    const least = min(e)
    if (e.what === 'found leaf') return [{ title: `Delete ${v}: find it`, why: leaf ? `The search ends in this leaf.` : `${v} stands above the leaves. It holds two parts of the tree apart, so its place must not stay empty.`, look: { nodes: { [e.at]: 'now' }, keys: { [String(v)]: 'now' }, path: pathOf(e.path!) }, tree: e.tree, big: true }]
    if (e.what === 'taken') {
      const post = plus && Object.values(e.tree.nodes).some((n) => !isLeaf(n) && n.keys.some((x) => x.v === v))
      return [{ title: `${v} is taken out`, why: `${es[i + 1] ? '' : `The leaf still has enough keys. `}${post ? `The signpost ${v} above may stay: it still leads the right way.` : es[i + 1] ? 'Is the leaf still full enough?' : 'Nothing else changes.'}`, look: { nodes: { [e.at]: 'now' }, keys: post ? { [`u${v}`]: 'seen' } : undefined }, tree: e.tree, big: true }]
    }
    if (e.what === 'replace') return [{ title: `${e.key} takes its place`, why: `The ${k.heir === 'previous' ? 'next smaller' : 'next larger'} key stands in a leaf. It moves up, and now the leaf has one key less.`, look: { nodes: { [e.with!]: 'seen' }, keys: { [String(e.key)]: 'now' } }, tree: e.tree, big: true }]
    if (e.what === 'low') return [{ title: 'Too few keys', why: `${leaf ? 'A leaf' : 'A node'} needs at least ${more(least, 'key')} here. Ask a direct neighbour: can it spare one?`, look: { nodes: { [e.at]: 'bad' }, notes: { [e.at]: 'too few' } }, tree: e.tree, big: true }]
    if (e.what === 'borrow') return [{ title: plus && leaf ? `The neighbour lends ${e.key}` : `Borrow through the parent`, why: plus && leaf ? `It has more than ${least}. ${e.key} moves over, and the signpost between the two leaves is corrected.` : `The key between the two comes down, and ${e.key} goes up in its place. So the order stays right.`, look: { nodes: { [e.at]: 'now', [e.with!]: 'seen' }, keys: { [plus && !leaf ? `u${e.key}` : String(e.key)]: 'now' } }, tree: e.tree, big: true, result: 'done' }]
    if (e.what === 'merge') return [{ title: 'Nobody can lend: merge', why: `The neighbour has only ${least} itself. Both become one ${leaf ? 'leaf' : 'node'}. ${plus && leaf ? `The signpost ${e.key} between them is not needed any more.` : `The key ${e.key} between them comes down into it.`}`, look: { nodes: { [e.at]: 'now' } }, tree: e.tree, big: true }]
    if (e.what === 'shrink') return [{ title: 'The root is empty', why: 'Its last key went down. The merged node becomes the root, and the tree is one level lower.', look: { nodes: { [e.at]: 'now' } }, tree: e.tree, big: true, result: more(height(e.tree), 'level') }]
    return []
  })
}
/** Fewer steps: neighbours that only put keys into free places become one step, then "too full" steps go, then the first keys. */
function press(all: Said[], brief: boolean): Said[] {
  const join = (xs: Said[]) => xs.reduce<Said[]>((out, s) => {
    const last = out.at(-1)
    if (!s.keys || !last?.keys) return [...out, s]
    const keys = [...last.keys, ...s.keys]
    return [...out.slice(0, -1), { ...s, keys, title: `Insert ${list(keys)}`, why: 'There is room for each of them, so nothing splits.', look: { keys: Object.fromEntries(keys.map((x) => [String(x), 'now' as const])) } }]
  }, [])
  if (!brief && all.length < MOST) return all
  let out = join(all)
  while (out.length >= MOST || brief) {
    const i = out.findIndex((s) => !s.big && !s.keys)
    if (i < 0) break
    out = out.filter((_, j) => j !== i)
  }
  while (out.length >= MOST) out = [{ ...out[1], title: `The first keys: ${out[1].title}` .slice(0, 60) }, ...out.slice(2)]
  return out
}

export const views: Views = {
  /** Keys go in one after another. */
  insert: view<Grow>({
    controls: (d) => [
      ...(d.fixed ? [] : [{ kind: 'text' as const, key: 'keys', label: 'Keys', tries: d.tries, max: 60 }]),
      ...(d.compare ? [{ kind: 'choice' as const, key: d.compare.key, label: d.compare.label, options: d.compare.options.map(([v, name]) => [v, name] as [string, string]) }] : []),
    ],
    make: (d, input) => {
      const extra = d.compare?.options.find(([v]) => v === input[d.compare!.key])?.[2] ?? {}
      const k: Kind = { ...d.rules, ...extra }
      const keys = numbers(input.keys ?? d.tries[0], 14)
      let tree = startOf(d, k)
      const n = db(`Insert ${keys.length > 4 ? `${keys.length} keys` : list(keys)}`)
      const splits = { n: 0 }
      const all: Said[] = []
      for (const v of keys) {
        const es = insert(tree, k, v)
        all.push(...tellInsert(es, k, v, splits))
        tree = es.at(-1)!.tree
      }
      const most = `${k.order - 1} ${k.order === 2 ? 'key' : 'keys'} at most`
      n.step(d.start ? 'The tree before' : 'An empty tree', `${k.type === 'b+' ? `In an inner node ${most}, so ${k.order} children. In a leaf ${more(leafMax(k), 'key')} at most.` : `In each node ${most}, so ${k.order} children.`}`, [treePanel(startOf(d, k), k)])
      for (const s of press(all, !!d.brief)) n.step(s.title, s.why, [treePanel(s.tree, k, s.look)], { result: s.result })
      return n.done()
    },
  }),
  /** Keys are deleted one after another. */
  remove: view<Shrink>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'text', key: 'keys', label: 'Delete', tries: d.tries, max: 24 }]),
    make: (d, input) => {
      const k = d.rules
      const keys = numbers(input.keys ?? d.tries[0], 4)
      let tree = startOf(d)
      const n = db(`Delete ${list(keys)}`)
      const all: Said[] = []
      for (const v of keys) {
        const es = remove(tree, k, v)
        all.push(...tellRemove(es, k, v))
        tree = es.at(-1)!.tree
      }
      n.step('The tree before', k.type === 'b+' ? `Except for the root, a leaf needs ${more(minOf(k, true), 'key')} and an inner node ${more(minOf(k, false), 'key')} at least.` : `Except for the root, every node needs at least ${more(minOf(k, false), 'key')}.`, [treePanel(startOf(d), k)])
      for (const s of all.length < MOST ? all : all.filter((s) => !s.title.startsWith('Delete')).slice(-(MOST - 1))) n.step(s.title, s.why, [treePanel(s.tree, k, s.look)], { result: s.result })
      return n.done()
    },
  }),
  /** One key is looked for, node by node. With `types` the reader changes between a B-tree and a B+ tree with the same keys. */
  search: view<Find>({
    controls: (d) => (d.fixed ? [] : [
      { kind: 'number', key: 'find', label: 'Find', min: 1, max: 99, value: d.find },
      ...(d.types ? [{ kind: 'choice' as const, key: 'type', label: 'Tree', options: [['b', 'B-tree'], ['b+', 'B+ tree']] as [string, string][], value: d.rules.type }] : []),
    ]),
    make: (d, input) => {
      const find = Number(input.find ?? d.find)
      const k: Kind = { ...d.rules, type: (input.type ?? d.rules.type) as Kind['type'] }
      const t = startOf(d, k)
      const { path, found } = search(t, k, find)
      const n = db(`Find ${find}`)
      n.step(k.type === 'b' ? 'A B-tree' : 'A B+ tree', k.type === 'b' ? 'Every key stands once, on some level, and its record pointer stands beside it.' : 'All keys with their record pointers stand in the leaves. Above them are only signposts.', [treePanel(t, k)])
      path.forEach((id, i) => {
        const node = t.nodes[id]
        const last = i === path.length - 1
        const at = turn(k, node, find)
        const vs = values(node)
        const here = node.keys.find((x) => x.v === find)
        const way = at === 0 ? `${find} is smaller than ${vs[0]}` : at === vs.length ? `${find} is ${here ? 'not smaller than' : 'larger than'} ${vs.at(-1)}` : here ? `${find} is not smaller than ${vs[at - 1]}, and smaller than ${vs[at]}` : `${find} lies between ${vs[at - 1]} and ${vs[at]}`
        const why = !last ? `${way}: take the ${ordinal(at + 1)} pointer.${k.type === 'b+' && here ? ' The signpost is not the record, so go on.' : ''}` : found ? `${find} is here, with the pointer to its record.${k.type === 'b' && !isLeaf(node) ? ' The search stops early.' : ''}` : `${find} would have to stand in this leaf. So it is not in the tree.`
        n.step(i ? (isLeaf(node) ? 'A leaf' : `Level ${i + 1}`) : 'The root', why, [treePanel(t, k, { nodes: Object.fromEntries(path.slice(0, i + 1).map((p, j) => [p, j === i ? 'now' : 'seen'])), keys: here ? { [here.id]: last ? 'now' : 'seen' } : undefined, path: pathOf(path.slice(0, i + 1)) })], { result: `${more(i + 1, 'node')} read${last ? (found ? ', found' : ', not there') : ''}` })
      })
      return n.done()
    },
  }),
  /** Down once, then along the leaves. */
  range: view<Omit<Find, 'find'> & { from: number; to: number }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'from', label: 'From', min: 1, max: 60, value: d.from }, { kind: 'number', key: 'to', label: 'To', min: 1, max: 99, value: d.to }]),
    make: (d, input) => {
      const [lo, hi] = [Number(input.from ?? d.from), Number(input.to ?? d.to)].sort((a, b) => a - b)
      const k = d.rules
      const t = startOf(d)
      const { path, leaves, found } = range(t, k, lo, hi)
      const n = db(`All keys from ${lo} to ${hi}`)
      const seen = [...path.slice(0, -1)]
      n.step('The leaves are linked', 'Each leaf knows the next one. Read from left to right they are the sorted list of all keys.', [treePanel(t, k)])
      n.step(`Go down to ${lo}`, `The search for the lower end takes one node on each level.`, [treePanel(t, k, { nodes: { ...Object.fromEntries(seen.map((i) => [i, 'seen'])), [leaves[0]]: 'now' }, path: pathOf(path), keys: hits(t, [leaves[0]], lo, hi) })], { result: `${more(path.length, 'node')} read` })
      leaves.slice(1, MOST - 2).forEach((l, i) => n.step('Along the link', 'The next leaf is one step to the right. No way back to the root is needed.', [treePanel(t, k, { nodes: { ...Object.fromEntries([...seen, ...leaves.slice(0, i + 1)].map((x) => [x, 'seen'])), [l]: 'now' }, path: [...pathOf(path), ...pathOf(leaves.slice(0, i + 2))], keys: hits(t, leaves.slice(0, i + 2), lo, hi) })], { result: `${more(path.length + i + 1, 'node')} read` }))
      n.step('A larger key, or the end', `The last leaf holds a key above ${hi}, or there is no next leaf. The keys that were found are sorted already.`, [treePanel(t, k, { nodes: Object.fromEntries([...seen, ...leaves].map((x) => [x, 'seen'])), path: pathOf(leaves), keys: hits(t, leaves, lo, hi) })], { result: `${more(found.length, 'key')}, ${more(path.length + leaves.length - 1, 'node')}` })
      return n.done()
    },
  }),
  /** The same keys in a binary tree, a B-tree and a B+ tree, and the nodes that one search reads. */
  shapes: view<{ keys: number[]; order: number; leaf?: number; find: number; start?: string }>({
    controls: (d) => [{ kind: 'choice', key: 'form', label: 'Tree', options: [['bin', 'binary'], ['b', 'B-tree'], ['b+', 'B+ tree']], value: d.start ?? 'bin' }],
    make: (d, input) => {
      const form = input.form ?? d.start ?? 'bin'
      const half = (ks: number[]): Drawn => (ks.length === 1 ? [ks] : [[ks[(ks.length - 1) / 2]], half(ks.slice(0, (ks.length - 1) / 2)), half(ks.slice((ks.length + 1) / 2))])
      const k: Kind = form === 'bin' ? { type: 'b', order: 2 } : { type: form as Kind['type'], order: d.order, leaf: d.leaf }
      const t = form === 'bin' ? drawn(half(d.keys), k) : build(d.keys, k).tree
      const { path } = search(t, k, d.find)
      const n = db({ bin: 'A binary search tree', b: 'A B-tree', 'b+': 'A B+ tree' }[form]!)
      const h = height(t)
      n.step(`${d.keys.length} keys on ${more(h, 'level')}`, { bin: 'One key in a node, two children. Each level only doubles the number of nodes.', b: `Up to ${d.order - 1} keys in a node, up to ${d.order} children. The tree is wide and flat.`, 'b+': 'The same width. The keys above the leaves are copies, and the leaves are linked.' }[form]!, [treePanel(t, k)], { result: more(h, 'level') })
      n.step(`Find ${d.find}`, 'On a disk every node is a block, and every arrow that is followed is one more access.', [treePanel(t, k, { nodes: Object.fromEntries(path.map((p) => [p, 'now'])), path: pathOf(path) })], { result: more(path.length, 'access', 'accesses') })
      n.step('Now read all keys in order', { bin: 'The search goes up and down between the nodes all the time, and each node is a block with one key.', b: 'The keys stand on all levels. To read them in order, the way goes up to the parent again and again.', 'b+': 'Go to the first leaf and follow the links. The upper levels are not needed.' }[form]!, [treePanel(t, k, form === 'b+' ? { nodes: Object.fromEntries(Object.values(t.nodes).filter(isLeaf).map((x) => [x.id, 'now'])), path: Object.values(t.nodes).filter((x) => x.next).map((x) => `${x.id}>${x.next}`) } : { nodes: Object.fromEntries(Object.keys(t.nodes).map((x) => [x, 'now'])) })], { result: form === 'b+' ? 'only the leaves' : 'every node, up and down' })
      return n.done()
    },
  }),
  /** How full each node is, against the least it may hold. */
  full: view<{ rules: Kind; start: Drawn; names?: string[] }>({
    make: (d) => {
      const k = d.rules
      const t = drawn(d.start, k)
      const rows = levels(t)
      const n = db('Full enough?')
      const all = Object.values(t.nodes)
      const mark = (pick: (id: string) => boolean): Look => ({ notes: Object.fromEntries(all.filter((x) => pick(x.id)).map((x) => [x.id, `${x.keys.length} of ${maxOf(k, isLeaf(x))}`])), nodes: Object.fromEntries(all.filter((x) => pick(x.id)).map((x) => [x.id, x.id !== t.root && x.keys.length < minOf(k, isLeaf(x)) ? 'bad' as const : 'now' as const])) })
      n.step(`${rows.length} levels`, `An inner node has at most ${more(k.order, 'child', 'children')}, a leaf at most ${more(leafMax(k), 'key')}.`, [treePanel(t, k)])
      const say = (leaf: boolean) => { const bad = all.filter((x) => x.id !== t.root && isLeaf(x) === leaf && x.keys.length < minOf(k, leaf)); return bad.length ? `${more(bad.length, 'node')} below it: this is no sound tree.` : 'All of them reach it.' }
      n.step('The leaves', `At least half of the ${leafMax(k)} places, rounded up: ${minOf(k, true)}. ${say(true)}`, [treePanel(t, k, mark((i) => isLeaf(t.nodes[i])))], { result: `leaf: ${minOf(k, true)} to ${leafMax(k)} keys` })
      if (rows.length > 2) n.step('The inner nodes', `At least half of the ${k.order} children, rounded up: ${Math.ceil(k.order / 2)}. That is ${more(minOf(k, false), 'key')}. ${say(false)}`, [treePanel(t, k, mark((i) => i !== t.root && !isLeaf(t.nodes[i])))], { result: `inner: ${minOf(k, false)} to ${innerMax(k)} keys` })
      n.step('The root alone may have less', 'A new root is born from a split with one key and two children. So one key is allowed here.', [treePanel(t, k, mark((i) => i === t.root))], { result: `root: 1 to ${innerMax(k)} keys` })
      return n.done()
    },
  }),
  /** Leaves are added one by one, and the signposts above them are counted. */
  signs: view<{ rules: Kind; keys: number[] }>({
    make: (d) => {
      const n = db('One signpost for each new leaf')
      let last = 0
      d.keys.forEach((_, i) => {
        const { tree } = build(d.keys.slice(0, i + 1), d.rules)
        const all = Object.values(tree.nodes)
        const leaves = all.filter(isLeaf).length
        const above = all.filter((x) => !isLeaf(x)).reduce((a, x) => a + x.keys.length, 0)
        if (leaves === last) return
        last = leaves
        n.step(leaves === 1 ? 'One leaf' : `Leaf number ${leaves}`, leaves === 1 ? 'With one leaf there is no choice, so no signpost is needed.' : above === leaves - 1 && all.some((x) => !isLeaf(x) && x.id !== tree.root) ? 'An inner node may split too. But a key that moves up there is not copied, so the number of signposts stays the same.' : 'A split makes one leaf more and sends one key up.', [treePanel(tree, d.rules, { keys: Object.fromEntries(all.filter((x) => !isLeaf(x)).flatMap((x) => x.keys.map((q) => [q.id, 'now']))) }), { id: 'c', kind: 'table', cols: ['Leaves', 'Keys above'], rows: [{ id: 'r', cells: [`${leaves}`, `${above}`], tone: 'now' }] } as AnyPanel])
      })
      return n.done()
    },
  }),
}
const hits = (t: Tree, ls: string[], lo: number, hi: number): Record<string, Tone> => Object.fromEntries(ls.flatMap((l) => t.nodes[l].keys).filter((x) => x.v >= lo && x.v <= hi).map((x) => [x.id, 'now']))
