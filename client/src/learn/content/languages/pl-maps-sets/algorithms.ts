import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Maps and sets — counting words with a hash map (hash, then bucket), looking
 * a key up (hash first, then == along the bucket), and an ordered map kept as
 * a search tree so its keys come out sorted.
 */

const M = 5
const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const words = (v: unknown, d: string[], max: number, len = 6) => {
  const raw = typeof v === 'string' ? v : Array.isArray(v) ? v.join(' ') : ''
  const ws = raw.split(/[\s,]+/).map((w) => w.toLowerCase().replace(/[^a-z]/g, '').slice(0, len)).filter(Boolean).slice(0, max)
  return ws.length ? ws : d
}
const codeSum = (w: string) => [...w].reduce((s, c) => s + c.charCodeAt(0), 0)
const hashOf = (w: string) => codeSum(w) % M
const sumText = (w: string) => ([...w].length > 1 ? `${[...w].map((c) => c.charCodeAt(0)).join(' + ')} = ${codeSum(w)}` : String(codeSum(w)))
const codesAre = (w: string) => ([...w].length > 1 ? 'its letter codes add up to' : 'its letter code is')

/* ───────────── Counting with a hash map ───────────── */

export const mapCount: Algorithm = {
  id: 'pl-map-count',
  title: 'Counting words with a hash map',
  blurb: 'Each word is hashed to a number that picks its bucket. A new word is added there with count 1; a word seen before has its count raised.',
  legend: { active: 'the bucket the hash picks', new: 'a new key', write: 'a count raised' },
  inputs: [{ name: 'ws', label: 'Words (up to 8)', type: 'string', default: 'cat dog cat ant cow dog cat' }],
  random: () => ({ ws: pick(['cat dog cat ant cow dog cat', 'red blue red green blue red', 'a b a c b a d', 'tea sea tea pea sea', 'one two one three two one']) }),
  code: {
    pseudo: `
counts ← an empty map                      // @start
b ← hash(word) mod buckets                 // @hash
word in bucket b? count + 1                // @update
else add word: 1 to bucket b               // @add
every word counted                         // @done`,
    python: `
counts = {}                                # @start
for w in words:  # hash(w) picks a bucket  # @hash
    counts[w] = counts.get(w, 0) + 1       # @update,add
print(counts)                              # @done`,
    java: `
Map<String, Integer> counts = new HashMap<>();  // @start
for (String w : words)  // w.hashCode() picks a bucket  @hash
    counts.merge(w, 1, Integer::sum);           // @update,add
System.out.println(counts);                     // @done`,
    cpp: `
std::unordered_map<std::string, int> counts;  // @start
for (auto &w : words)  // std::hash picks a bucket  @hash
    counts[w]++;  // a missing key starts at 0  // @update,add
// print each word and its count              @done`,
  },
  run: (inp) => {
    const ws = words(inp.ws, ['cat', 'dog', 'cat', 'ant', 'cow', 'dog', 'cat'], 8)
    return trace((t) => {
      const H = t.hash('counts', M, { label: `counts (${M} buckets; hash = sum of the letter codes mod ${M})` })
      const count = new Map<string, number>()
      t.step('start', `An empty map with ${M} buckets. Real maps use a better hash and more buckets, but the idea is the same.`, { words: ws.length, keys: 0 })
      ws.forEach((w, k) => {
        const b = hashOf(w)
        H.clear()
        H.role(b, null, 'active')
        t.step('hash', `Word ${k + 1}, "${w}": ${codesAre(w)} ${sumText(w)}, and ${codeSum(w)} mod ${M} = ${b}. So "${w}" can only ever be in bucket ${b}.`, { word: w, hash: codeSum(w), bucket: b, keys: count.size })
        const at = H.buckets[b].findIndex((c) => String(c.v).startsWith(`${w}:`))
        const n = (count.get(w) ?? 0) + 1
        count.set(w, n)
        if (at >= 0) {
          H.set(b, at, `${w}: ${n}`)
          H.role(b, at, 'write')
          t.step('update', `"${w}" is already in bucket ${b}: raise its count to ${n}. Nothing else in the map was looked at.`, { word: w, bucket: b, count: n, keys: count.size })
        } else {
          const i = H.insert(b, `${w}: 1`)
          H.role(b, i, 'new')
          const others = H.buckets[b].length - 1
          t.step('add', `"${w}" is not in bucket ${b}${others ? ` (${others === 1 ? 'the key already there is a different word' : `the ${others} keys already there are different words`} with the same bucket: a collision)` : ''}. Add "${w}: 1" to it.`, { word: w, bucket: b, count: 1, keys: count.size })
        }
      })
      H.clear()
      const top = [...count.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]
      t.print([...count.entries()].map(([w, n]) => `${w}: ${n}`).join(', '))
      t.step('done', `${ws.length} word${ws.length === 1 ? '' : 's'}, ${count.size} different. The most common is "${top[0]}" (${top[1]}). Each word cost one hash and a look at one short bucket, so counting n words takes about n steps.`, { words: ws.length, keys: count.size })
    })
  },
}

/* ───────────── Looking a key up: hash, then == ───────────── */

export const mapGet: Algorithm = {
  id: 'pl-map-get',
  title: 'Looking up a key',
  blurb: 'To find a key, hash it to get its bucket, then compare it with == against the few keys in that bucket only.',
  legend: { active: 'the bucket the hash picks', compare: 'compared, not equal', found: 'the key found' },
  inputs: [
    { name: 'ws', label: 'Keys in the map (up to 8)', type: 'string', default: 'cat dog ant cow tea pen' },
    { name: 'q', label: 'Key to look up', type: 'string', default: 'pen' },
  ],
  random: () => pick([
    { ws: 'cat dog ant cow tea pen', q: 'pen' },
    { ws: 'cat dog ant cow tea pen', q: 'owl' },
    { ws: 'red blue green pink', q: 'green' },
    { ws: 'asha ravi meena john', q: 'john' },
  ]),
  code: {
    pseudo: `
the map holds some keys                    // @start
b ← hash(key) mod buckets                  // @hash
compare key with each key in bucket b      // @cmp
equal: found it                            // @found
end of the bucket: not in the map          // @missing`,
    python: `
ages = {...}                               # @start
# hash(key) picks the bucket               # @hash
# then == against the keys there          @cmp
print(ages.get(key))  # None if missing    # @found,missing`,
    java: `
Map<String, Integer> ages = new HashMap<>(); // @start
// key.hashCode() picks the bucket          // @hash
// then key.equals() on the keys there       @cmp
System.out.println(ages.get(key)); // null   // @found,missing`,
    js: `
const ages = new Map([...]);               // @start
// the engine hashes key to a bucket       // @hash
// then compares with the keys there        @cmp
console.log(ages.get(key)); // undefined   // @found,missing`,
  },
  run: (inp) => {
    const ws = [...new Set(words(inp.ws, ['cat', 'dog', 'ant', 'cow', 'tea', 'pen'], 8))]
    const q = words(inp.q, ['pen'], 1)[0]
    return trace((t) => {
      const H = t.hash('map', M, { label: `the map (${M} buckets; hash = sum of the letter codes mod ${M})` })
      for (const w of ws) H.insert(hashOf(w), w)
      t.step('start', `The map holds ${ws.length} keys spread over ${M} buckets. Look up "${q}".`, { keys: ws.length, key: q })
      const b = hashOf(q)
      H.role(b, null, 'active')
      t.step('hash', `hash("${q}") = ${sumText(q)}, and ${codeSum(q)} mod ${M} = ${b}. If "${q}" is in the map at all, it is in bucket ${b}: the other ${M - 1} buckets are never looked at.`, { key: q, bucket: b })
      let compares = 0
      for (let i = 0; i < H.buckets[b].length; i++) {
        const k = String(H.buckets[b][i].v)
        compares++
        if (k === q) {
          H.role(b, i, 'found')
          t.print('found')
          t.step('found', `"${k}" == "${q}": found, after ${compares} comparison${compares === 1 ? '' : 's'}. That is why a map lookup takes about the same time however many keys there are.`, { key: q, bucket: b, compares })
          return
        }
        H.role(b, i, 'compare')
        t.step('cmp', `"${k}" is in the same bucket but is not "${q}": same bucket, different key. Keep going along the bucket.`, { key: q, bucket: b, compares })
      }
      t.print('not found')
      t.step('missing', `${H.buckets[b].length ? 'No key in bucket' : 'Bucket'} ${b}${H.buckets[b].length ? ' is equal' : ' is empty'}, so "${q}" is not in the map. Python's m[key] raises KeyError (get gives None), Java gives null, JavaScript undefined, Go the zero value, Rust None, and C++'s m[key] quietly adds the key with value 0.`, { key: q, bucket: b, compares })
    })
  },
}

/* ───────────── An ordered map is a search tree ───────────── */

export const mapTree: Algorithm = {
  id: 'pl-map-tree',
  title: 'An ordered map',
  blurb: 'TreeMap, std::map and BTreeMap keep their keys in a search tree: smaller keys to the left, larger to the right. Walking it left to right gives the keys in order.',
  legend: { active: 'the path the new key takes', new: 'the new key', done: 'visited in order' },
  inputs: [{ name: 'ws', label: 'Keys, in the order they are added (up to 7)', type: 'string', default: 'meena asha ravi divya bina tara' }],
  random: () => ({ ws: pick(['meena asha ravi divya bina tara', 'mango apple pear kiwi banana', 'dog cat emu ant fox', 'm d s b f p']) }),
  code: {
    pseudo: `
start with an empty tree                   // @start
smaller: go left; larger: go right         // @walk
put the key where the path ends            // @add
read the tree left to right: sorted        // @inorder,done`,
    java: `
TreeMap<String, Integer> m = new TreeMap<>(); // @start
m.put(key, value);  // walks the tree          @walk,add
for (var e : m.entrySet())  // in key order   // @inorder
    System.out.println(e.getKey());          // @done`,
    cpp: `
std::map<std::string, int> m;              // @start
m[key] = value;  // walks the tree          // @walk,add
for (auto &[k, v] : m)  // in key order     // @inorder
    std::cout << k << "\\n";                  // @done`,
    python: `
m = {}  # a dict keeps the order added     # @start
m[key] = value                             # @walk,add
for k in sorted(m):  # sort for key order  # @inorder
    print(k)                               # @done`,
  },
  run: (inp) => {
    const ws = [...new Set(words(inp.ws, ['meena', 'asha', 'ravi', 'divya', 'bina', 'tara'], 7, 7))]
    return trace((t) => {
      const T = t.tree('m', { label: 'the keys as a search tree', binary: true })
      t.step('start', `Add ${ws.length} keys in this order: ${ws.join(', ')}. Each one finds its place by comparing, so the tree stays sorted.`, { keys: 0 })
      let size = 0
      for (const w of ws) {
        for (const id of T.nodes.keys()) T.role(id, null)
        const node = T.node(w)
        if (!T.root) {
          T.setRoot(node)
          T.role(node, 'new')
          size++
          t.step('add', `"${w}" is the first key: it becomes the root.`, { key: w, keys: size })
          continue
        }
        let cur: string = T.root
        const path: string[] = []
        for (;;) {
          const v = String(T.v(cur))
          const left = w < v
          path.push(`${left ? 'before' : 'after'} "${v}"`)
          T.role(cur, 'active')
          const next = left ? T.left(cur) : T.right(cur)
          if (!next) {
            T.setChild(cur, left ? 0 : 1, node)
            break
          }
          cur = next
        }
        T.role(node, 'new')
        size++
        t.step('walk', `"${w}" comes ${path.join(', then ')}. It goes where that path ends, as the ${String(T.v(cur)) > w ? 'left' : 'right'} child of "${String(T.v(cur))}".`, { key: w, compares: path.length, keys: size })
      }
      for (const id of T.nodes.keys()) T.role(id, null)
      const order: string[] = []
      const visit = (id: string | null) => {
        if (!id) return
        visit(T.left(id))
        order.push(String(T.v(id)))
        T.role(id, 'done')
        t.step('inorder', `Left part first, then the key, then the right part: "${String(T.v(id))}" is number ${order.length} in order.`, { key: String(T.v(id)), position: order.length })
        visit(T.right(id))
      }
      visit(T.root)
      t.print(order.join(' '))
      t.step('done', `The keys come out sorted, ${order.join(', ')}, although they were added as ${ws.join(', ')}. A hash map has no such order. Each step in the tree halves what is left (the library keeps it balanced), so adding or finding a key takes about log₂ n comparisons.`, { keys: size })
    })
  },
}

export const algorithms: Algorithm[] = [mapCount, mapGet, mapTree]
