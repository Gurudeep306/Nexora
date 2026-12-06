import type { VizElement, VizSpec, VizStep } from '../schema.ts'
import { solidLesson, type Cue } from './core.ts'

export function cacheLesson() {
  const elements: VizElement[] = [
    { id: 'client', type: 'box', x: 36, y: 140, w: 188, h: 142, label: '01 · Application\nRead user:42\nWaiting for a value', narrow: { x: 66, y: 28 } },
    { id: 'cache', type: 'box', x: 286, y: 140, w: 188, h: 142, label: '02 · Cache\nEmpty\nNo cached entry', narrow: { x: 66, y: 240 } },
    { id: 'db', type: 'box', x: 536, y: 140, w: 188, h: 142, label: '03 · Database\nUser record\nDurable storage', narrow: { x: 66, y: 452 } },
    { id: 'request', type: 'arrow', from: 'client', to: 'cache', tone: 'muted' },
    { id: 'lookup', type: 'arrow', from: 'cache', to: 'db', tone: 'muted' },
    { id: 'returnDb', type: 'arrow', from: 'db', to: 'cache', hidden: true },
    { id: 'returnCache', type: 'arrow', from: 'cache', to: 'client', hidden: true },
  ]
  const steps: VizStep[] = [
    { caption: 'The application asks the cache for user:42.', patches: [{ id: 'client', set: { tone: 'accent' } }, { id: 'request', set: { tone: 'accent' } }], explain: { heading: 'Check the fast path', what: 'A lookup key travels from the application to the cache.', why: 'A cache hit avoids a database read.', key: 'The key identifies the requested record.' } },
    { caption: 'The cache misses. Read the record from the database.', patches: [{ id: 'client', set: { tone: 'ink' } }, { id: 'cache', set: { tone: 'warning', label: '02 · Cache\nCache miss\nRead from storage' } }, { id: 'request', set: { tone: 'muted' } }, { id: 'lookup', set: { tone: 'accent' } }], explain: { heading: 'A miss is not an error', what: 'The entry is absent, so the request continues to durable storage.', why: 'The cache is an optional copy, not the source of truth.', key: 'Sample flow: read-through cache.' } },
    { caption: 'The database returns the record. Store a copy in the cache.', patches: [{ id: 'lookup', set: { hidden: true } }, { id: 'returnDb', set: { hidden: false, tone: 'accent' } }, { id: 'cache', set: { tone: 'success', label: '02 · Cache\nuser:42 stored\nReady for another read' } }], explain: { heading: 'Fill before returning', what: 'The record travels back to the cache; its state changes on arrival.', why: 'A later lookup can use the cached copy.', key: 'Expiration and invalidation are omitted from this example.' } },
    { caption: 'Return the record to the application.', patches: [{ id: 'request', set: { hidden: true } }, { id: 'returnDb', set: { hidden: true } }, { id: 'returnCache', set: { hidden: false, tone: 'accent' } }, { id: 'client', set: { tone: 'success', label: '01 · Application\nUser received\nRead complete' } }, { id: 'cache', set: { tone: 'ink' } }], explain: { heading: 'Complete the read', what: 'The application receives the requested record.', why: 'The miss required storage access, but populated the cache for future reads.', key: 'One logical request, two storage layers.' } },
  ]
  steps.push(
    { caption: 'Read user:42 again. This time the entry is cached.', patches: [{ id: 'returnCache', set: { hidden: true } }, { id: 'request', set: { hidden: false, tone: 'accent' } }, { id: 'client', set: { tone: 'ink', label: '01 · Application\nRead user:42\nSecond request' } }, { id: 'cache', set: { tone: 'success', label: '02 · Cache\nCache hit\nRecord available' } }], explain: { heading: 'Try the same key again', what: 'A second lookup finds the stored copy.', why: 'No database read is needed while this cached entry remains valid.', key: 'The database stays idle during this request.' } },
    { caption: 'Return the cached record without accessing the database.', patches: [{ id: 'request', set: { hidden: true } }, { id: 'returnCache', set: { hidden: false, tone: 'accent' } }, { id: 'client', set: { tone: 'success', label: '01 · Application\nUser received\nServed from cache' } }], explain: { heading: 'Now take the fast path', what: 'The cache returns the record directly.', why: 'Caching avoids repeated storage work for this read.', key: 'One miss populated the cache; the next read was a hit.' } },
  )
  return solidLesson({ version: 1, title: 'How a cache miss becomes a hit', width: 760, height: 420, narrow: { width: 320, height: 624 }, intro: 'Follow one read through an application, cache and database.', explain: { heading: 'One request. Three participants.', what: 'The cache starts empty. Follow the request and the returning data.', key: 'Illustrative architecture, not a latency benchmark.' }, elements, steps }, [
    { kind: 'transfer', edge: 'request', token: 'user:42' }, { kind: 'transfer', edge: 'lookup', token: 'read' }, { kind: 'transfer', edge: 'returnDb', token: 'record' }, { kind: 'transfer', edge: 'returnCache', token: 'record' },
    { kind: 'transfer', edge: 'request', token: 'user:42' }, { kind: 'transfer', edge: 'returnCache', token: 'record' },
  ])
}

export function insertionLesson(values = [8, 3, 6, 2]) {
  if (values.length !== 4 || !values.every(Number.isFinite)) throw new Error('This composition requires four finite numbers.')
  const elements: VizElement[] = []
  const steps: VizStep[] = [], cues: Cue[] = []
  const position = (i: number, narrow: boolean) => (narrow ? 16 : 76) + i * (narrow ? 76 : 154)
  for (const narrow of [false, true]) values.forEach((value, i) => {
    elements.push({ id: `${narrow ? 'n' : 'w'}${i}`, type: 'box', only: narrow ? 'narrow' : 'wide', x: position(i, narrow), y: narrow ? 160 : 184, w: narrow ? 60 : 130, h: narrow ? 84 : 126, label: `${value}`, mono: true, size: narrow ? 24 : 40 })
  })
  const order = values.map((value, id) => ({ value, id }))
  const patch = (id: number, set: Record<string, unknown>) => ['w', 'n'].map(prefix => ({ id: `${prefix}${id}`, set }))
  for (let i = 1; i < order.length; i++) {
    const key = order[i]
    steps.push({ caption: `Lift ${key.value} out of the unsorted suffix.`, patches: [...patch(key.id, { tone: 'accent' }), { id: `w${key.id}`, set: { y: 30 } }, { id: `n${key.id}`, set: { y: 42 } }], explain: { heading: `Insert ${key.value}`, what: `The first ${i} ${i === 1 ? 'value is' : 'values are'} already sorted. Hold ${key.value} in a temporary slot.`, why: 'Moving the key above the row leaves a visible gap.', key: 'Invariant: the prefix is sorted.' } }); cues.push({ kind: 'reorder' })
    let j = i - 1
    while (j >= 0 && order[j].value > key.value) {
      const moved = order[j]
      steps.push({ caption: `${moved.value} > ${key.value}: shift ${moved.value} one place right.`, patches: [{ id: `w${moved.id}`, set: { x: position(j + 1, false) } }, { id: `n${moved.id}`, set: { x: position(j + 1, true) } }], explain: { heading: 'Make room without swapping', what: `${moved.value} moves into the gap. The held key stays above the row.`, why: 'Larger prefix values must come after the key.', key: 'Equal values are not shifted: this insertion sort is stable.' } }); cues.push({ kind: 'reorder' })
      order[j + 1] = moved; j--
    }
    order[j + 1] = key
    steps.push({ caption: `Move ${key.value} above position ${j + 1}.`, patches: [{ id: `w${key.id}`, set: { x: position(j + 1, false) } }, { id: `n${key.id}`, set: { x: position(j + 1, true) } }], explain: { heading: 'Align with the open slot', what: `The gap is at index ${j + 1}.`, why: 'The key moves above other values rather than passing through them.' } }); cues.push({ kind: 'reorder' })
    steps.push({ caption: `Place ${key.value}. The first ${i + 1} values are sorted.`, patches: [{ id: `w${key.id}`, set: { y: 184, tone: 'ink' } }, { id: `n${key.id}`, set: { y: 160, tone: 'ink' } }], explain: { heading: 'Restore the sorted prefix', what: `Sorted prefix: ${order.slice(0, i + 1).map(item => item.value).join(', ')}.`, key: i === order.length - 1 ? 'Complete. Insertion sort is O(n²) in the worst case.' : 'Repeat with the next unsorted value.' } }); cues.push({ kind: 'insert' })
  }
  const spec: VizSpec = { version: 1, title: 'Insertion sort, with a visible gap', width: 760, height: 380, narrow: { width: 320, height: 320 }, intro: `Sort ${values.join(', ')} by inserting each key into a sorted prefix.`, explain: { heading: 'Watch the gap, not just the numbers', what: 'Lift the key, shift larger values, align with the gap, then insert.', key: 'Values are generated from the actual insertion-sort algorithm.' }, elements, steps }
  return solidLesson(spec, cues)
}

export function treeLesson() {
  const node = (id: string, value: number, cx: number, cy: number, nx: number, ny: number, hidden = false): VizElement => ({ id, type: 'node', cx, cy, r: 35, label: `${value}`, mono: true, size: 25, hidden, narrow: { cx: nx, cy: ny, r: 26 } })
  const elements: VizElement[] = [
    node('root', 40, 380, 86, 160, 56),
    node('left', 20, 210, 240, 74, 186),
    node('right', 60, 550, 240, 246, 186),
    node('ten', 10, 110, 400, 32, 324),
    node('fifty', 50, 480, 400, 212, 324),
    node('seventy', 70, 620, 400, 286, 324),
    node('new', 30, 310, 400, 116, 324, true),
    { id: 'edgeLeft', type: 'arrow', from: 'root', to: 'left', head: 'none', tone: 'muted' },
    { id: 'edgeRight', type: 'arrow', from: 'root', to: 'right', head: 'none', tone: 'muted' },
    { id: 'edgeTen', type: 'arrow', from: 'left', to: 'ten', head: 'none', tone: 'muted' },
    { id: 'edgeFifty', type: 'arrow', from: 'right', to: 'fifty', head: 'none', tone: 'muted' },
    { id: 'edgeSeventy', type: 'arrow', from: 'right', to: 'seventy', head: 'none', tone: 'muted' },
    { id: 'edgeNew', type: 'arrow', from: 'left', to: 'new', hidden: true, head: 'none' },
    { id: 'decisionWide', type: 'text', only: 'wide', x: 380, y: 169, text: 'Insert 30', anchor: 'middle', size: 22, mono: true, weight: 'bold' },
    { id: 'decisionNarrow', type: 'text', only: 'narrow', x: 160, y: 126, text: 'Insert 30', anchor: 'middle', size: 18, mono: true, weight: 'bold' },
  ]
  const decision = (set: Record<string, unknown>, narrow: Record<string, unknown> = {}) => [{ id: 'decisionWide', set }, { id: 'decisionNarrow', set: { ...narrow, text: set.text, tone: set.tone } }]
  return solidLesson({ version: 1, title: 'Binary-search-tree insertion', width: 760, height: 468, narrow: { width: 320, height: 380 }, intro: 'Follow 30 from the root until an empty child is found.', explain: { heading: 'Follow the ordering rule', what: 'Each comparison chooses one branch. The key moves down that branch until it reaches an empty child.', why: 'The tree is ordered: left values are smaller, right values are larger.', key: 'Six existing nodes. One new leaf.' }, elements, steps: [
    { caption: 'Compare 30 with 40. Because 30 < 40, choose the left branch.', patches: [{ id: 'root', set: { tone: 'accent' } }, ...decision({ text: '30 < 40', tone: 'accent' })], explain: { heading: 'At the root: 40', what: '30 is smaller, so its place must be in the left subtree.', why: 'Moving right would violate the ordering at 40.', key: '30 < 40 → go left' } },
    { caption: 'The key 30 travels down the left branch to node 20.', patches: [{ id: 'root', set: { tone: 'ink' } }, { id: 'edgeLeft', set: { tone: 'accent' } }, { id: 'left', set: { tone: 'accent' } }, ...decision({ text: 'At node 20', tone: 'ink', size: 16 }, { x: 74, y: 278, size: 13 })], explain: { heading: 'Travel to node 20', what: 'The key follows the left edge. Other branches are not visited.', why: 'The root comparison removed the entire right subtree from consideration.', key: 'Every value here must remain below 40.' } },
    { caption: 'Compare 30 with 20. Because 30 > 20, choose its empty right child.', patches: decision({ text: '30 > 20', tone: 'accent', size: 22 }, { size: 18 }), explain: { heading: 'At node 20', what: '30 is larger, so it must go right. That child is empty.', why: 'A left placement would violate the ordering at 20.', key: '30 > 20 → insert on the right' } },
    { caption: 'Grow the right-child branch and place 30 as a new leaf.', patches: [{ id: 'left', set: { tone: 'ink' } }, { id: 'edgeNew', set: { hidden: false, tone: 'accent' } }, { id: 'new', set: { hidden: false, tone: 'success' } }, ...decision({ text: 'New right child', x: 380, y: 169, tone: 'success', size: 17 }, { x: 160, y: 126, size: 15 })], explain: { heading: 'Insert the new leaf', what: 'The key arrives at the empty right-child position. A branch and node are created there.', why: 'The new leaf satisfies both comparisons: 20 < 30 < 40.', key: 'Existing nodes do not move. The tree gains one leaf.' } },
  ] }, [{ kind: 'compare' }, { kind: 'transfer', edge: 'edgeLeft', token: '30' }, { kind: 'compare', edge: 'edgeLeft', token: '30' }, { kind: 'insert', edge: 'edgeNew', token: '30' }])
}

export const SOLID_EXAMPLES = [
  { id: 'cache', category: 'Systems', make: cacheLesson },
  { id: 'insertion', category: 'Algorithms', make: insertionLesson },
  { id: 'tree', category: 'Data structures', make: treeLesson },
]
