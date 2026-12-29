/* Chapter 10, how much fits in a node, and how far a tree of such nodes reaches. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { bounds, btreeOrder, drawn, innerOrder, leafOrder, type Drawn, type Kind, type Sizes } from '../rules/btree.ts'
import { more, num } from '../storage/say.ts'
import { treePanel } from './trees.ts'

const T = String.raw
export type Form = 'inner' | 'leaf' | 'b'

/** What stands in a node, piece by piece: the name, its bytes, and the group (one pointer, one pair) it belongs to. */
function pieces(form: Form, s: Sizes, groups: number): { id: string; name: string; tag: string; size: number; group: number }[] {
  const ptr = (i: number) => ({ id: `p${i}`, name: 'pointer', tag: 'P', size: s.ptr, group: i })
  const key = (i: number) => ({ id: `k${i}`, name: 'key', tag: 'K', size: s.key, group: i })
  const rec = (i: number) => ({ id: `r${i}`, name: 'record', tag: 'R', size: s.rec, group: i })
  const out = form === 'leaf' ? [{ ...ptr(0), id: 'next', name: 'next', tag: 'N' }] : [ptr(0)]
  for (let i = 1; i <= groups; i++) out.push(...(form === 'inner' ? [key(i), ptr(i)] : form === 'leaf' ? [key(i), rec(i)] : [key(i), rec(i), ptr(i)]))
  return out
}
const up = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')
const orderOf = (form: Form, s: Sizes) => ({ inner: innerOrder, leaf: leafOrder, b: btreeOrder })[form](s)

/** Nodes on each level, the leaves first. */
export function packed(records: number, leaf: number, fan: number, half = false): number[] {
  const cut = half ? Math.floor : Math.ceil
  const out = [Math.max(1, cut(records / leaf))]
  while (out[out.length - 1] > 1) out.push(Math.max(1, cut(out[out.length - 1] / fan)))
  return out
}

export const views: Views = {
  /** A node is filled until the next key does not fit: an inner node, a leaf, a B-tree node. */
  node: view<Sizes & { form: Form; pick?: boolean; fixed?: boolean }>({
    controls: (d) => [
      ...(d.pick ? [{ kind: 'choice' as const, key: 'form', label: 'Node', options: [['inner', 'inner node of a B+ tree'], ['leaf', 'leaf of a B+ tree'], ['b', 'B-tree node']] as [string, string][], value: d.form }] : []),
      ...(d.fixed ? [] : [{ kind: 'number' as const, key: 'key', label: 'Key, bytes', min: 2, max: Math.max(20, d.key), value: d.key }]),
    ],
    make: (d, input) => {
      const form = (input.form ?? d.form) as Form
      const s: Sizes = { ...d, key: Number(input.key ?? d.key) }
      const p = orderOf(form, s)
      const groups = form === 'leaf' ? p : p - 1
      if (groups < 1) throw new Error('Not one key fits. Take a smaller key.')
      const one = { inner: s.key + s.ptr, leaf: s.key + s.rec, b: s.key + s.rec + s.ptr }[form]
      const n = db({ inner: 'An inner node is filled', leaf: 'A leaf is filled', b: 'A B-tree node is filled' }[form])
      // More than ten groups would be a comb: the picture is cut after the first ones.
      const small = groups <= 10
      const span = small ? s.block : Math.min(s.block, s.ptr + one * 8)
      const at = (g: number, end?: 'left' | 'over', tex: [string, string][] = []): AnyPanel[] => {
        let pos = 0
        const bars = pieces(form, s, small ? g : Math.min(g, 7)).map((x) => ({ id: x.id, from: pos, to: (pos += x.size), label: x.name, tag: x.size / span > 0.055 ? x.tag : '', tone: (x.group === g && !end ? 'now' : x.tag === 'K' ? 'done' : 'seen') as Tone }))
        const rest = small ? s.block - pos : span - pos
        const tail = !small && g >= 7 ? [{ id: 'more', from: pos, to: span, label: 'and so on', tag: '…', tone: 'gone' as const }] : end && rest > 0 ? [{ id: 'left', from: pos, to: s.block, label: `${rest} B left`, tag: rest / span > 0.12 ? `${rest}` : '', tone: end === 'over' ? 'bad' as const : 'gone' as const }] : []
        return [
          { id: 'l', kind: 'line', max: span, rows: [{ id: 'n', name: '', bars: [...bars, ...tail] }], ticks: [{ at: 0, label: '0' }, ...(small ? [{ at: s.block, label: `${s.block} B` }] : [])] },
          ...(tex.length ? [{ id: 'f', kind: 'formula' as const, lines: tex.map(([id, t]) => ({ id, tex: t })) }] : []),
        ]
      }
      const size: [string, string] = ['s', { inner: T`p\,P + (p-1)\,K \le B`, leaf: T`n\,(K+R) + P \le B`, b: T`p\,P + (p-1)(K+R) \le B` }[form]]
      n.step(form === 'leaf' ? 'First the link' : 'First a pointer', form === 'leaf' ? `One pointer of ${s.ptr} bytes leads to the next leaf. Each leaf has it once.` : `A node has one more pointer than keys. Begin with the extra one: ${s.ptr} bytes.`, at(0), { result: `${s.ptr} of ${num(s.block)} B` })
      n.step({ inner: 'A key and a pointer', leaf: 'A key and its record pointer', b: 'A key, its record pointer, a child' }[form], { inner: `Each key brings one pointer: ${s.key} + ${s.ptr} = ${one} bytes.`, leaf: `Each pair takes ${s.key} + ${s.rec} = ${one} bytes. There are no child pointers in a leaf.`, b: `In a B-tree each key stands with its record pointer: ${s.key} + ${s.rec} + ${s.ptr} = ${one} bytes.` }[form], at(1), { result: `${s.ptr + one} of ${num(s.block)} B` })
      const used = s.ptr + groups * one
      n.step(`And so on: ${groups} times`, `${s.ptr} + ${groups} · ${one} = ${num(used)} bytes. ${s.block > used ? `${s.block - used} bytes are left, too few for one more.` : 'Nothing is left over.'}`, at(groups, 'left', [size]), { result: `${num(used)} of ${num(s.block)} B` })
      n.step(form === 'leaf' ? `${p} pairs` : `Order ${p}`, form === 'leaf' ? 'The answer is the number of pairs. Round down: a part of a pair is worth nothing.' : `${groups} keys and ${p} pointers. The order counts the pointers. Round down.`, at(groups, 'left', [size, ['p', { inner: T`p = \lfloor \tfrac{B+K}{K+P} \rfloor = \lfloor \tfrac{${s.block + s.key}}{${one}} \rfloor = \now{${p}}`, leaf: T`n = \lfloor \tfrac{B-P}{K+R} \rfloor = \lfloor \tfrac{${s.block - s.ptr}}{${one}} \rfloor = \now{${p}}`, b: T`p = \lfloor \tfrac{B+K+R}{K+R+P} \rfloor = \lfloor \tfrac{${s.block + s.key + s.rec}}{${one}} \rfloor = \now{${p}}` }[form]]]), { result: form === 'leaf' ? `${p} pairs` : `order ${p}, ${groups} keys` })
      return n.done()
    },
  }),
  /** The thinnest and the fattest tree of the same height, level by level. */
  bounds: view<{ order: number; high: number; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'order', label: 'Order', min: 3, max: 200, value: d.order }, { kind: 'number', key: 'high', label: 'Levels', min: 2, max: 5, value: d.high }]),
    make: (d, input) => {
      const [order, high] = [Number(input.order ?? d.order), Number(input.high ?? d.high)]
      const rows = bounds(order, high)
      const least = Math.ceil(order / 2)
      const n = db(`Order ${order}, ${high} levels`)
      const draw = (fat: boolean): AnyPanel[] => {
        if (order > 4 || high > 2 + (fat && order > 3 ? 0 : 1)) return []
        let next = 0
        const go = (level: number): Drawn => {
          const kids = fat ? order : level === 1 ? 2 : least
          const out: Drawn[] = []
          const keys: number[] = []
          for (let i = 0; i < kids; i++) {
            if (level < high) out.push(go(level + 1))
            if (i < kids - 1) keys.push(++next)
          }
          return [keys, ...out]
        }
        const k: Kind = { type: 'b', order }
        return [treePanel(drawn(go(1), k), k)]
      }
      const at = (k: number, fat: boolean): AnyPanel[] => [
        ...draw(fat),
...(['thin', 'fat'] as const).map((x): AnyPanel => ({
          id: x, kind: 'table', title: x === 'thin' ? 'The thinnest tree' : 'The fattest tree', beside: x === 'fat', cols: ['Level', 'Nodes', 'Keys'],
          rows: [...rows.slice(0, k).map((r, i) => ({ id: `l${i}`, cells: [`${r.level}`, num(r[x]), num(r[`${x}Keys`])], tone: i === k - 1 ? 'now' as const : undefined })), ...(k > high ? [{ id: 'sum', cells: ['all', num(sum(x)), num(sum(`${x}Keys`))], tone: 'now' as const }] : [])],
        })),
      ]
      const sum = (key: 'thin' | 'thinKeys' | 'fat' | 'fatKeys') => rows.reduce((a, r) => a + r[key], 0)
      rows.forEach((r, i) => n.step(i ? `Level ${r.level}` : 'The root', i === 0 ? `At least 1 key and 2 children. At most ${order - 1} keys and ${order} children.` : `${i === 1 ? `Fewest: 2 nodes, because the root may have only 2 children.` : `Fewest: ${least} children for each node above.`} Each node has at least ${more(least - 1, 'key')}. Most: ${order} children for each node above, with ${order - 1} keys each.`, at(i + 1, false), { result: `${num(r.thinKeys)} to ${num(r.fatKeys)} keys` }))
      n.step('Add the levels', `The thinnest tree has 2 · ${least}${up(high - 1)} − 1 keys, the fattest ${order}${up(high)} − 1.`, at(high + 1, true), { result: `${num(sum('thinKeys'))} to ${num(sum('fatKeys'))} keys` })
      return n.done()
    },
  }),
  /** The fan-out multiplies level by level until all records are reached. */
  grow: view<{ records: number; leaf: number; fan: number; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'records', label: 'Keys', min: 1000, max: 100000000, step: 1000, value: d.records }]),
    make: (d, input) => {
      const records = Number(input.records ?? d.records)
      const n = db(`Levels for ${num(records)} keys`)
      const rows: string[][] = []
      let reach = 0
      const at = (tex: string): AnyPanel[] => [
        { id: 't', kind: 'table', cols: ['Levels', 'Leaves', 'Keys reached'], rows: rows.map((cells, i) => ({ id: `l${i}`, cells, tone: i === rows.length - 1 ? (reach >= records ? 'done' as const : 'now' as const) : undefined })) },
        { id: 'f', kind: 'formula', lines: [{ id: 'r', tex }] },
      ]
      for (let h = 1; reach < records; h++) {
        const leaves = d.fan ** (h - 1)
        reach = leaves * d.leaf
        rows.push([`${h}`, num(leaves), num(reach)])
        n.step(h === 1 ? 'One leaf is the whole tree' : `${h} levels`, `${h === 1 ? `It holds ${d.leaf} keys.` : `Each node above the leaves points at ${d.fan} nodes, so there are ${d.fan} times as many leaves as before.`} ${reach >= records ? 'That is enough.' : 'Not enough yet.'}`, at(h === 1 ? T`${d.leaf}` : T`${d.fan}${h > 2 ? `^{${h - 1}}` : ''} \cdot ${d.leaf} = \now{${num(reach).replaceAll(',', '{,}')}}`), { result: reach >= records ? `${h} levels` : `${num(reach)} keys` })
      }
      n.step('The price of one search', `${more(rows.length, 'node')}, one on each level. One more access for the record itself. The root often stays in memory, and that saves one.`, at(T`${rows.length} + 1 = \now{${rows.length + 1}}\ \text{accesses with the record}`), { result: more(rows.length, 'level') })
      return n.done()
    },
  }),
  /** The other way round: keys are packed into leaves, leaves under nodes, until one node is left. Full nodes round up, half full nodes round down. */
  pack: view<{ records: number; leaf: number; fan: number; how?: 'full' | 'half'; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [
      { kind: 'number', key: 'records', label: 'Keys', min: 1000, max: 100000000, step: 1000, value: d.records },
      { kind: 'choice', key: 'how', label: 'Nodes', options: [['full', 'as full as possible'], ['half', 'as empty as allowed']], value: d.how ?? 'full' },
    ]),
    make: (d, input) => {
      const records = Number(input.records ?? d.records)
      const half = (input.how ?? d.how ?? 'full') === 'half'
      const [q, p] = half ? [Math.ceil(d.leaf / 2), Math.ceil(d.fan / 2)] : [d.leaf, d.fan]
      const n = db(`Pack ${num(records)} keys`)
      const levels = packed(records, q, p, half)
      const at = (upTo: number, tex: string): AnyPanel[] => [
        // The root is on top, as in the drawing of a tree. Rows that are not known yet keep their place.
        { id: 't', kind: 'table', cols: ['Level', half ? 'Fewest below a node' : 'Most below a node', 'Nodes'], rows: levels.map((c, i) => ({ id: `l${i}`, cells: [i === levels.length - 1 ? 'root' : i === 0 ? 'leaves' : `level ${levels.length - i}`, i > upTo ? '' : i === levels.length - 1 && half ? 'free' : `${i ? p : q}`, i > upTo ? '' : num(c)], tone: i === upTo ? 'now' as const : undefined })).reverse() },
        { id: 'f', kind: 'formula', lines: [{ id: 'r', tex }] },
      ]
      const big = (x: number) => num(x).replaceAll(',', '{,}')
      const [l, r] = half ? ['\\lfloor', '\\rfloor'] : ['\\lceil', '\\rceil']
      levels.forEach((c, i) => {
        const below = i ? levels[i - 1] : records
        const per = i ? p : q
        const free = i > 0 && i === levels.length - 1 && half && below < 2 * per
        const why = free ? `${num(below)} nodes are too few for two parents with ${per} children each. The root may have fewer children, so it takes them all.` : half ? `Each ${i ? 'node takes only' : 'leaf holds only'} ${per}. Round down: a smaller group is not allowed, so the rest joins the others.` : `Each ${i ? 'node takes' : 'leaf holds'} up to ${per}. Round up: the rest needs a node too.`
        n.step(i === 0 ? 'Keys into leaves' : c === 1 ? 'One node is left: the root' : i > 1 ? 'Nodes under nodes' : 'Leaves under nodes', why, at(i, free ? T`${big(below)} \to \now{1}` : T`\left${l} \tfrac{${big(below)}}{${per}} \right${r} = \now{${big(c)}}`), { result: more(c, i ? 'node' : 'leaf', i ? 'nodes' : 'leaves') })
      })
      n.step(`${more(levels.length, 'level')}`, `A search reads one node on each level. With the block of the record that is ${levels.length} + 1 = ${levels.length + 1}.`, at(levels.length - 1, T`${levels.length} + 1 = \now{${levels.length + 1}}\ \text{blocks for one record}`), { result: more(levels.length, 'level') })
      return n.done()
    },
  }),
}
