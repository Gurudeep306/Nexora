/* Chapter 10, hash indexes: fixed buckets with overflow blocks, extendible and linear hashing. Worked out by ../rules/hash.ts. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Block, type BlocksPanel, type Tone } from '../picture.ts'
import { bits, chain, extendible, extInsert, fixed, linAddress, linear, linInsert, type Extendible, type Linear } from '../rules/hash.ts'
import { build, range, search } from '../rules/btree.ts'
import { more } from '../storage/say.ts'
import { numbers, treePanel } from './trees.ts'

const MOST = 14
interface Bucketed { id: string; name: string; keys: number[]; tone?: Tone; note?: string }
/** Buckets one below the other, their overflow blocks to the right. */
function buckets(list: Bucketed[], size: number, lit: number[] = [], title = 'Buckets', far = 1): Pick<BlocksPanel, 'cols' | 'arrows'> {
  const row = (k: number) => ({ id: `${k}`, cells: [k], tone: lit.includes(k) ? 'now' as const : undefined })
  const parts = list.map((b) => ({ b, blocks: chain(b.keys, size) }))
  const deep = Math.max(1 + far, ...parts.map((p) => p.blocks.length))
  const cols = Array.from({ length: deep }, (_, c) => ({
    id: c ? `o${c}` : 'b', name: c ? (c === 1 ? 'Overflow' : ' ') : title,
    blocks: parts.flatMap(({ b, blocks }): Block[] => (blocks[c] ? [{ id: b.id, name: c ? undefined : b.name, note: c ? undefined : b.note, size, tone: b.tone, rows: blocks[c].map(row) }] : [])),
  }))
  return { cols: far || deep > 1 ? cols : cols.slice(0, 1), arrows: parts.flatMap(({ b, blocks }) => blocks.slice(1).map((_, i) => ({ from: `${i ? `o${i}` : 'b'}.${b.id}`, to: `o${i + 1}.${b.id}`, tone: b.tone === 'bad' ? undefined : b.tone }))) }
}

interface Said { title: string; why: string; panels: AnyPanel[]; result?: string; /** The keys that just found room. */ plain?: number[] }
/** Neighbouring steps on which a key only finds room become one step, until the figure is short enough. */
function shorten(said: Said[]) {
  while (said.length > MOST - 1) {
    const i = said.findIndex((s, j) => s.plain && said[j + 1]?.plain)
    if (i < 0) {
      said.shift()
      continue
    }
    const keys = [...said[i].plain!, ...said[i + 1].plain!]
    said.splice(i, 2, { ...said[i + 1], plain: keys, title: `Insert ${keys.slice(0, -1).join(', ')} and ${keys.at(-1)}`, why: 'Each of them finds room in its bucket.' })
  }
}

export const views: Views = {
  /** A fixed number of buckets: keys fall in, and overflow blocks grow behind a full bucket. */
  fixed: view<{ buckets: number; size: number; tries: string[]; find: number }>({
    controls: (d) => [{ kind: 'text', key: 'keys', label: 'Keys', tries: d.tries, max: 60 }],
    make: (d, input) => {
      const keys = numbers(input.keys ?? d.tries[0], 14)
      const n = db(`${d.buckets} buckets`)
      const at = (k: number[], now?: number, lit: number[] = now === undefined ? [] : [now]): AnyPanel[] => [{ id: 'h', kind: 'blocks', ...buckets(fixed(k, d.buckets).map((b, i) => ({ id: `${i}`, name: `rest ${i}`, keys: b, tone: now !== undefined && now % d.buckets === i ? 'now' : undefined })), d.size, lit) }]
      n.step('Empty buckets', `The hash function is key mod ${d.buckets}. Its value is the number of the bucket. A block holds ${d.size} entries.`, at([]))
      const cut = Math.max(0, keys.length - (MOST - 3))
      keys.forEach((v, i) => {
        if (i < cut) return
        const before = keys.slice(0, i).filter((x) => x % d.buckets === v % d.buckets).length
        const over = before >= d.size && before % d.size === 0
        n.step(`${v} mod ${d.buckets} = ${v % d.buckets}`, over ? `Bucket ${v % d.buckets} is full. A new block is hung behind it: an overflow block.` : before >= d.size ? 'It goes to the overflow block.' : `It goes to bucket ${v % d.buckets}.`, at(keys.slice(0, i + 1), v), over ? { result: 'overflow' } : {})
      })
      const all = fixed(keys, d.buckets).map((b) => chain(b, d.size).length)
      const worst = all.indexOf(Math.max(...all))
      n.step(`Look for a key in bucket ${worst}`, all[worst] > 1 ? `The first block may not have it, so its overflow blocks are read as well: up to ${all[worst]} accesses in place of 1.` : 'One block, one access. This is as good as it gets.', at(keys, worst, fixed(keys, d.buckets)[worst]), { result: `up to ${more(all[worst], 'access', 'accesses')}` })
      return n.done()
    },
  }),
  /** The same question to a hash index and to a B+ tree. */
  which: view<{ keys: number[]; buckets: number; size: number; order: number; leaf: number; find: number; range: [number, number]; start?: string }>({
    controls: (d) => [
      { kind: 'choice', key: 'ask', label: 'Question', options: [['eq', `key = ${d.find}`], ['range', `${d.range[0]} ≤ key ≤ ${d.range[1]}`]], value: d.start ?? 'eq' },
    ],
    make: (d, input) => {
      const eq = (input.ask ?? d.start ?? 'eq') === 'eq'
      const [lo, hi] = eq ? [d.find, d.find] : d.range
      const k = { type: 'b+' as const, order: d.order, leaf: d.leaf }
      const { tree } = build(d.keys, k)
      const bs = fixed(d.keys, d.buckets)
      const hit = d.keys.filter((v) => v >= lo && v <= hi)
      const n = db(eq ? `key = ${lo}` : `${lo} ≤ key ≤ ${hi}`)
      const hash = (stage: number): AnyPanel => ({ id: 'h', kind: 'pages', title: 'Hash index', size: d.size, places: [{ id: 'p', name: 'Buckets', pages: bs.map((b, i) => ({ id: `b${i}`, name: `rest ${i}`, tone: stage && (!eq || i === lo % d.buckets) ? 'now' as const : undefined, cells: b.map((v) => ({ id: `${v}`, v, tone: stage && hit.includes(v) ? 'now' as const : undefined })) })) }] })
      const way = eq ? { path: search(tree, k, lo).path, leaves: [] as string[] } : range(tree, k, lo, hi)
      const nodes = [...new Set([...way.path, ...way.leaves])]
      const plus = (stage: number): AnyPanel => treePanel(tree, k, stage ? { nodes: Object.fromEntries(nodes.map((x) => [x, 'now' as const])), keys: Object.fromEntries(hit.map((v) => [`${v}`, 'now' as const])), path: [...way.path.slice(1).map((x, i) => `${way.path[i]}>${x}`), ...way.leaves.slice(1).map((x, i) => `${way.leaves[i]}>${x}`)] } : {}, 't', 'B+ tree')
      n.step('Two indexes on the same keys', `The hash index puts a key where key mod ${d.buckets} says. The B+ tree keeps the keys in order.`, [hash(0), plus(0)])
      n.step('Ask the hash index', eq ? `${lo} mod ${d.buckets} = ${lo % d.buckets}. One bucket is read, however many keys there are.` : 'Keys that follow each other fall into different buckets. The hash function gives no hint, so every bucket is read.', [hash(1), plus(0)], { result: eq ? '1 bucket' : `all ${d.buckets} buckets` })
      n.step('Ask the B+ tree', eq ? 'One node on each level. That is a little more than the hash index needs.' : 'Down to the first key, then along the leaves. Only the leaves with hits are read, and one node on each level above.', [hash(1), plus(1)], { result: `${more(nodes.length, 'node')}` })
      return n.done()
    },
  }),
  /** Extendible hashing: only the full bucket splits; the directory doubles when that bucket already uses all its bits. */
  extendible: view<{ depth: number; size: number; tries: string[]; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'text', key: 'keys', label: 'Keys', tries: d.tries, max: 48 }]),
    make: (d, input) => {
      const keys = numbers(input.keys ?? d.tries[0], 12)
      const n = db('Extendible hashing')
      const at = (t: Extendible, o: { now?: string; bad?: string; key?: number; entry?: number } = {}): AnyPanel[] => {
        const order = [...new Set(t.dir)]
        return [{
          id: 'h', kind: 'blocks',
          cols: [
            { id: 'd', name: `Directory, ${more(t.depth, 'bit')}`, blocks: [{ id: 'd', rows: t.dir.map((_, i) => ({ id: `e${i}`, cells: [bits(i, t.depth) || '·'], tone: i === o.entry ? 'now' as const : undefined })) }] },
            { id: 'b', name: 'Buckets', blocks: order.map((id): Block => ({ id, size: t.size, note: `${more(t.buckets[id].depth, 'bit')} used`, tone: id === o.bad ? 'bad' : id === o.now ? 'now' : undefined, rows: t.buckets[id].keys.map((v) => ({ id: `${v}`, cells: [v, bits(v, Math.max(t.depth, 3))], tone: v === o.key ? 'now' as const : undefined })) })) },
          ],
          arrows: t.dir.map((id, i) => ({ from: `d.d.e${i}`, to: `b.${id}`, tone: i === o.entry ? 'now' as const : undefined })),
        }]
      }
      let t = extendible(d.depth, d.size)
      const said: Said[] = []
      for (const v of keys) {
        for (const e of extInsert(t, v)) {
          const x = e.table
          const entry = v % 2 ** x.depth
          const tail = bits(v, x.depth)
          if (e.what === 'put') said.push({ title: `Insert ${v}: …${tail || 'no bit'}`, why: x.depth ? `${x.depth === 1 ? `The last bit of ${v} names` : `The last ${x.depth} bits of ${v} name`} the directory entry. Its bucket has room.` : 'There is one bucket, and it has room.', panels: at(x, { now: e.at, key: v, entry }), plain: [v] })
          if (e.what === 'full') said.push({ title: `${v} ends in ${tail}: full`, why: `This bucket uses ${more(x.buckets[e.at].depth, 'bit')}, the directory ${x.depth}. ${x.buckets[e.at].depth === x.depth ? 'They are equal, so there is no spare entry for a second bucket: the directory must double first.' : 'The directory knows more bits, so several entries point here. The bucket can split alone.'}`, panels: at(x, { bad: e.at, entry }) })
          if (e.what === 'double') said.push({ title: `The directory doubles: ${2 ** x.depth} entries`, why: 'Every entry is written twice, and both copies point at the same bucket. No bucket is touched, and no key moves.', panels: at(x, { bad: e.at }), result: `${x.depth} bits` })
          if (e.what === 'split') said.push({ title: 'Only this bucket splits', why: `Its keys are shared by one bit more, bit ${x.buckets[e.at].depth} from the right. Half of its entries now point at the new bucket.`, panels: at(x, { now: e.other }), result: more(Object.keys(x.buckets).length, 'bucket') })
          t = x
        }
      }
      shorten(said)
      n.step('The start', `The directory uses ${more(d.depth, 'bit')} of the key, read from the right. A bucket holds ${more(d.size, 'key')}.`, at(extendible(d.depth, d.size)))
      for (const s of said) n.step(s.title, s.why, s.panels, { result: s.result })
      return n.done()
    },
  }),
  /** Linear hashing: a pointer walks round, and the bucket under it splits, whoever overflowed. */
  linear: view<{ first: number; size: number; tries: string[]; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'text', key: 'keys', label: 'Keys', tries: d.tries, max: 48 }]),
    make: (d, input) => {
      const keys = numbers(input.keys ?? d.tries[0], 12)
      const n = db('Linear hashing')
      const at = (t: Linear, lit: number[] = [], tones: Record<number, Tone> = {}): AnyPanel[] => {
        const N = t.first * 2 ** t.level
        return [
          { id: 'h', kind: 'blocks', ...buckets(t.buckets.map((b, i) => ({ id: `${i}`, name: `${i === t.next ? '▸ ' : ''}Bucket ${i}`, keys: b, tone: tones[i] })), t.size, lit) },
          { id: 'c', kind: 'table', beside: true, cols: ['', 'Value'], rows: [{ id: 'a', cells: ['next to split', `${t.next}`], tone: tones[t.next - 1] ? 'now' : undefined }, { id: 'b', cells: ['rule', `key mod ${N}`] }, { id: 'c', cells: ['if the rest is below next', `key mod ${2 * N}`] }] },
        ]
      }
      let t = linear(d.first, d.size)
      const said: Said[] = []
      for (const v of keys) {
        for (const e of linInsert(t, v)) {
          const N = t.first * 2 ** t.level
          const x = e.table
          if (e.what === 'put' || e.what === 'over') said.push({ title: `Insert ${v}: bucket ${e.at}`, why: `${v} mod ${N} = ${v % N}${v % N < t.next ? `. This bucket has been split already, so take ${v} mod ${2 * N} = ${linAddress(t, v)}` : ''}. ${e.what === 'over' ? 'The bucket is full: an overflow block is hung behind it, and this calls for a split.' : 'There is room.'}`, panels: at(x, [v], { [e.at]: e.what === 'over' ? 'bad' : 'now' }), result: e.what === 'over' ? 'overflow' : undefined, plain: e.what === 'put' ? [v] : undefined })
          if (e.what === 'split') said.push({ title: `Bucket ${e.at} splits, whoever overflowed`, why: `The pointer stood at bucket ${e.at}. Its keys are shared between ${e.at} and ${e.other} by key mod ${2 * N}. Then the pointer moves on.`, panels: at(x, [], { [e.at]: 'now', [e.other!]: 'now' }), result: more(x.buckets.length, 'bucket') })
          if (e.what === 'round') said.push({ title: 'A round is over', why: `All ${N} old buckets have been split. The pointer goes back to 0, and the rule is now key mod ${2 * N} for everybody.`, panels: at(x), result: `mod ${2 * N}` })
        }
        t = linInsert(t, v).at(-1)!.table
      }
      shorten(said)
      n.step('The start', `${d.first} buckets, ${more(d.size, 'key')} in a block. There is no directory, only a pointer to the bucket that splits next.`, at(linear(d.first, d.size)))
      for (const s of said) n.step(s.title, s.why, s.panels, { result: s.result })
      return n.done()
    },
  }),
}
