/*
  Nexora Motion: the first lessons, written with the recorder. Each one is a
  maker, so the inputs panel can rebuild it from new values. They double as
  examples of how short a lesson is to write.
*/
import { parseNumbers, type LessonMaker } from './model.ts'
import { motion } from './record.ts'

export const listInsert: LessonMaker = {
  id: 'list-insert',
  eyebrow: 'Linked list',
  title: 'Insert without losing the chain',
  blurb: 'Link a new record in after a given one, in the only safe order.',
  inputs: [
    { key: 'list', label: 'List', kind: 'numbers', value: '12, 24, 36', hint: '2 to 6 numbers' },
    { key: 'value', label: 'New value', kind: 'number', value: '18' },
    { key: 'after', label: 'Insert after position', kind: 'number', value: '0', hint: 'Counting from 0' },
  ],
  make(i) {
    const xs = parseNumbers(i.list, { min: 2, max: 6 })
    const v = Number(i.value)
    const k = Number(i.after)
    if (!Number.isInteger(k) || k < 0 || k >= xs.length) throw new Error(`Position must be 0 to ${xs.length - 1}.`)
    if (!Number.isFinite(v)) throw new Error('New value must be a number.')
    const m = motion({
      id: 'list-insert',
      eyebrow: 'Linked list',
      title: 'Insert without losing the chain',
      legend: 'Each record holds a value and a reference to the next record. An arrow is a stored reference; NULL means no successor.',
      code: { lang: 'C', lines: ['prev = head;', 'for (i = 0; i < pos; i++)', '    prev = prev->next;', 'node = new_node(value);', 'node->next = prev->next;', 'prev->next = node;'] },
    })
    const L = m.list('L', xs, { ids: xs.map((_, j) => `n${j}`) })
    m.set({ pos: k, value: v })
    m.step('A record is more than a value', `The chain is ${xs.join(' → ')}. Each next field stores where the following record is.`)
    let prev = L.at(0)
    m.point('prev', prev, 'active').mark(prev, 'focus')
    m.step('Start at the head', 'prev starts at the first record.', { line: 1 })
    for (let j = 0; j < k; j++) {
      m.mark(prev, null)
      prev = L.next(prev)!
      m.point('prev', prev, 'active').mark(prev, 'focus')
      m.step('Walk to the predecessor', `Follow prev->next. prev is now the record holding ${L.value(prev)}.`, { line: 3 })
    }
    const node = L.create(v, 'new')
    m.point('node', node, 'active').mark(node, 'active')
    m.step('Allocate the new record', `A new record holds ${v}. Its next starts as NULL, and nothing points to it yet.`, { line: 4 })
    const after = L.next(prev)
    L.setNext(node, after)
    m.step(
      'Copy the successor first',
      after ? `node->next takes prev->next. Both records now point at ${L.value(after)}, so nothing is lost.` : 'prev->next is NULL, so node->next stays NULL.',
      { line: 5 },
    )
    L.setNext(prev, node)
    m.mark(prev, 'active')
    m.step('Then redirect the predecessor', `prev->next lets go of its old target and points at the new record.`, { line: 6 })
    m.calm().unpoint('node').unpoint('prev')
    L.tidy()
    m.step('Linked in', `The chain is ${L.ids().map((id) => L.value(id)).join(' → ')}.`, { result: 'Inserted in O(1) once prev is found' })
    m.step('Why this order', 'Had we set prev->next first, the only reference to the rest of the chain would be gone.')
    return m.done()
  },
}

export const listReverse: LessonMaker = {
  id: 'list-reverse',
  eyebrow: 'Linked list',
  title: 'Reverse a list in place',
  blurb: 'Three pointers turn every arrow round, one record at a time.',
  inputs: [{ key: 'list', label: 'List', kind: 'numbers', value: '3, 7, 1, 9', hint: '2 to 5 numbers' }],
  make(i) {
    const xs = parseNumbers(i.list, { min: 2, max: 5 })
    const m = motion({
      id: 'list-reverse',
      eyebrow: 'Linked list',
      title: 'Reverse a list in place',
      legend: 'prev is the part already reversed; cur is the record being turned round; next keeps the rest safe.',
      code: { lang: 'C', lines: ['prev = NULL; cur = head;', 'while (cur) {', '    next = cur->next;', '    cur->next = prev;', '    prev = cur; cur = next;', '}', 'head = prev;'] },
    })
    const L = m.list('L', xs, { head: false })
    const ids = L.ids()
    m.point('cur', ids[0], 'active')
    m.set({ prev: 'NULL' })
    m.step('Start', 'prev is NULL (nothing reversed yet) and cur is the first record.', { line: 1 })
    let prev: string | null = null
    let cur: string | null = ids[0]
    while (cur) {
      const next: string | null = L.next(cur)
      if (next) m.point('next', next)
      else m.unpoint('next')
      m.mark(cur, 'focus')
      m.step('Keep the rest', next ? `next remembers ${L.value(next)} before cur's arrow turns.` : 'cur is the last record; next is NULL.', { line: 3 })
      L.setNext(cur, prev)
      m.mark(cur, 'active')
      m.step('Turn the arrow', prev ? `cur->next now points back at ${L.value(prev)}.` : 'The first record becomes the tail: its next is NULL.', { line: 4 })
      m.mark(cur, 'done')
      prev = cur
      cur = next
      m.point('prev', prev, 'done')
      m.set({ prev: undefined })
      if (cur) m.point('cur', cur, 'active')
      else m.unpoint('cur')
      m.unpoint('next')
      L.setHead(prev)
      m.step('Step forward', cur ? `prev moves to ${L.value(prev)}; cur moves to ${L.value(cur)}.` : 'cur is NULL: every arrow is turned.', { line: 5 })
    }
    m.unpoint('prev').calm(false).point('head', prev)
    m.step('Done', `head = prev. The list reads ${L.ids().map((id) => L.value(id)).join(' → ')}.`, { line: 7, result: 'O(n) time, O(1) extra space' })
    return m.done()
  },
}

export const bubbleSort: LessonMaker = {
  id: 'bubble-sort',
  eyebrow: 'Sorting',
  title: 'Bubble sort',
  blurb: 'Neighbours swap until the largest value bubbles to the end.',
  inputs: [{ key: 'a', label: 'Array', kind: 'numbers', value: '5, 1, 4, 2, 8', hint: '2 to 8 numbers' }],
  make(i) {
    const xs = parseNumbers(i.a, { min: 2, max: 8 })
    const m = motion({
      id: 'bubble-sort',
      eyebrow: 'Sorting',
      title: 'Bubble sort',
      code: { lang: 'C', lines: ['for (i = 0; i < n - 1; i++)', '  for (j = 0; j < n - 1 - i; j++)', '    if (a[j] > a[j + 1])', '      swap(a[j], a[j + 1]);'] },
    })
    const A = m.array('A', xs)
    const n = xs.length
    m.step('The array', `${n} values. Each pass carries the largest unsorted value to the end.`)
    for (let p = 0; p < n - 1; p++) {
      let swapped = false
      m.set({ pass: p + 1 })
      for (let j = 0; j < n - 1 - p; j++) {
        m.point('j', A.at(j)).point('j+1', A.at(j + 1))
        A.mark([j, j + 1], 'focus')
        const big = A.num(j) > A.num(j + 1)
        m.step(`Compare ${A.get(j)} and ${A.get(j + 1)}`, big ? `${A.get(j)} > ${A.get(j + 1)}: out of order.` : `${A.get(j)} ≤ ${A.get(j + 1)}: leave them.`, { line: 3 })
        if (big) {
          A.mark([j, j + 1], 'active')
          A.swap(j, j + 1)
          swapped = true
          m.step('Swap', `They trade places.`, { line: 4 })
        }
        A.mark([j, j + 1], null)
      }
      A.mark(n - 1 - p, 'done')
      m.unpoint('j').unpoint('j+1')
      m.step(`Pass ${p + 1} done`, `${A.get(n - 1 - p)} is in its final place.`, { line: 1 })
      if (!swapped) {
        for (let k = 0; k < n - p; k++) A.mark(k, 'done')
        m.step('No swaps: sorted', 'A whole pass without a swap means everything is in order.', { result: A.values().join(', ') })
        return m.done()
      }
    }
    A.mark(0, 'done')
    m.set({ pass: undefined })
    m.step('Sorted', 'Every value is in place.', { result: A.values().join(', ') })
    return m.done()
  },
}

export const binarySearch: LessonMaker = {
  id: 'binary-search',
  eyebrow: 'Searching',
  title: 'Binary search',
  blurb: 'Halve a sorted range until the target is found or the range is empty.',
  inputs: [
    { key: 'a', label: 'Sorted array', kind: 'numbers', value: '2, 5, 8, 12, 16, 23, 38, 56', hint: 'Up to 10, in order' },
    { key: 'x', label: 'Target', kind: 'number', value: '23' },
  ],
  make(i) {
    const xs = parseNumbers(i.a, { min: 1, max: 10 })
    if (xs.some((v, k) => k && v < xs[k - 1])) throw new Error('The array must be sorted.')
    const x = Number(i.x)
    if (!Number.isFinite(x)) throw new Error('Target must be a number.')
    const m = motion({
      id: 'binary-search',
      eyebrow: 'Searching',
      title: 'Binary search',
      legend: 'Faded cells are ruled out. lo and hi bound the range still in play.',
      code: { lang: 'C', lines: ['lo = 0; hi = n - 1;', 'while (lo <= hi) {', '  mid = lo + (hi - lo) / 2;', '  if (a[mid] == x) return mid;', '  if (a[mid] < x) lo = mid + 1;', '  else hi = mid - 1;', '}', 'return -1;'] },
    })
    const A = m.array('A', xs)
    let lo = 0
    let hi = xs.length - 1
    m.set({ x, lo, hi })
    m.point('lo', A.at(lo)).point('hi', A.at(hi))
    m.step('The range is everything', `Looking for ${x}. lo and hi start at the two ends.`, { line: 1 })
    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2)
      m.set({ mid })
      m.point('mid', A.at(mid), 'active')
      A.mark(mid, 'focus')
      m.step(`Look at the middle`, `mid = ${lo} + (${hi} − ${lo}) / 2 = ${mid}, and a[${mid}] = ${A.get(mid)}.`, { line: 3 })
      if (A.num(mid) === x) {
        A.mark(mid, 'done')
        m.point('mid', A.at(mid), 'done')
        m.step('Found it', `a[${mid}] equals ${x}.`, { line: 4, result: `Found at index ${mid}` })
        return m.done()
      }
      if (A.num(mid) < x) {
        for (let k = lo; k <= mid; k++) A.mark(k, 'muted')
        lo = mid + 1
        m.set({ lo })
        m.step('Too small: drop the left half', `${A.get(mid)} < ${x}, so the target can only be to the right. lo = ${lo}.`, { line: 5 })
      } else {
        for (let k = mid; k <= hi; k++) A.mark(k, 'muted')
        hi = mid - 1
        m.set({ hi })
        m.step('Too big: drop the right half', `${A.get(mid)} > ${x}, so the target can only be to the left. hi = ${hi}.`, { line: 6 })
      }
      m.unpoint('mid').set({ mid: undefined })
      if (lo <= hi) {
        m.point('lo', A.at(lo)).point('hi', A.at(hi))
        m.step('Narrower range', `${hi - lo + 1} value${hi === lo ? '' : 's'} left in play.`, { line: 2 })
      }
    }
    m.unpoint('lo').unpoint('hi')
    m.step('Not there', `lo > hi: the range is empty, so ${x} is not in the array.`, { line: 8, result: 'Returns −1' })
    return m.done()
  },
}

export const bstInsert: LessonMaker = {
  id: 'bst-insert',
  eyebrow: 'Trees',
  title: 'Insert into a binary search tree',
  blurb: 'Go left when smaller, right when larger, and hang the new node on the empty side.',
  inputs: [
    { key: 'tree', label: 'Tree built from', kind: 'numbers', value: '50, 30, 70, 20, 40, 60, 80', hint: 'Up to 12 numbers' },
    { key: 'x', label: 'Insert', kind: 'number', value: '45' },
  ],
  make(i) {
    const xs = parseNumbers(i.tree, { min: 1, max: 12 })
    const x = Number(i.x)
    if (!Number.isFinite(x)) throw new Error('The value to insert must be a number.')
    const m = motion({
      id: 'bst-insert',
      eyebrow: 'Trees',
      title: 'Insert into a binary search tree',
      legend: 'Every node is larger than all of its left subtree and smaller than all of its right subtree.',
      code: { lang: 'C', lines: ['cur = root;', 'while (true) {', '  if (x < cur->key) {', '    if (!cur->left) { cur->left = node(x); break; }', '    cur = cur->left;', '  } else {', '    if (!cur->right) { cur->right = node(x); break; }', '    cur = cur->right; }', '}'] },
    })
    const T = m.tree('T')
    T.bst(xs)
    for (const [p, kids] of Object.entries(T.s.children!)) kids.forEach((c, k) => c && m.link(`${p}-${k}`, p, c, { directed: false }))
    m.step('The tree', `Insert ${x}. Start at the root and compare.`)
    let cur = T.root!
    m.point('cur', cur, 'active')
    for (;;) {
      m.mark(cur, 'focus')
      const side = x < T.value(cur) ? 0 : 1
      const word = side ? 'right' : 'left'
      m.step(`Compare with ${T.value(cur)}`, `${x} ${side ? '≥' : '<'} ${T.value(cur)}, so go ${word}.`, { line: side ? 6 : 3 })
      const next = T.kids(cur)[side]
      if (!next) {
        const id = T.node(x)
        T.attach(cur, id, side)
        m.link(`${cur}-${side}`, cur, id, { directed: false, tone: 'active' })
        m.mark(id, 'active')
        m.step(`Empty ${word} side: hang it here`, `${x} becomes the ${word} child of ${T.value(cur)}.`, { line: side ? 7 : 4 })
        m.calm().unpoint('cur').mark(id, 'done')
        m.links[`${cur}-${side}`].tone = 'base'
        m.step('Inserted', 'The search-tree order still holds everywhere.', { result: `Depth ${depthOf(T.s.children!, T.root!, id)}` })
        return m.done()
      }
      m.mark(cur, 'muted')
      cur = next
      m.point('cur', cur, 'active')
    }
  },
}

function depthOf(kids: Record<string, (string | null)[]>, root: string, id: string): number {
  const walk = (at: string, d: number): number => (at === id ? d : Math.max(-1, ...(kids[at] ?? []).filter(Boolean).map((c) => walk(c!, d + 1))))
  return walk(root, 0)
}

export const bfs: LessonMaker = {
  id: 'bfs',
  eyebrow: 'Graphs',
  title: 'Breadth-first search',
  blurb: 'Visit a graph ring by ring from the start, using a queue.',
  inputs: [{ key: 's', label: 'Start at', kind: 'text', value: 'A', hint: 'A to G' }],
  make(i) {
    const start = (i.s || 'A').trim().toUpperCase()
    const nodes: Record<string, [number, number]> = { A: [0, 1], B: [1, 0], C: [1, 2], D: [2, 0], E: [2, 1.4], F: [3, 1], G: [3, 2.4] }
    if (!nodes[start]) throw new Error('Start must be one of A to G.')
    const m = motion({
      id: 'bfs',
      eyebrow: 'Graphs',
      title: 'Breadth-first search',
      legend: 'Green: finished. Accent: being looked at. The number under a node is its distance from the start.',
      code: { lang: 'Python', lines: ['dist = {s: 0}; q = deque([s])', 'while q:', '    u = q.popleft()', '    for v in adj[u]:', '        if v not in dist:', '            dist[v] = dist[u] + 1', '            q.append(v)'] },
    })
    const G = m.graph('G', nodes, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'E'], ['D', 'F'], ['E', 'F'], ['E', 'G']], { title: 'Graph' })
    const Q = m.queue('Q', [], { title: 'Queue' })
    const dist: Record<string, number> = { [start]: 0 }
    G.setLabel(start, 'd = 0')
    Q.enqueue(start)
    m.mark(start, 'focus')
    m.step('Start', `${start} is at distance 0 and waits in the queue.`, { line: 1 })
    while (Q.size) {
      const u = String(Q.dequeue())
      m.mark(u, 'active').point('u', u, 'active')
      m.step(`Take ${u} from the front`, `The queue gives out nodes in the order they were found: nearest first.`, { line: 3 })
      for (const v of G.adj(u)) {
        G.markEdge(u, v, 'active')
        if (dist[v] === undefined) {
          dist[v] = dist[u] + 1
          G.setLabel(v, `d = ${dist[v]}`)
          m.mark(v, 'focus')
          Q.enqueue(v)
          m.step(`Found ${v}`, `${v} is new: distance ${dist[v]}, and it joins the back of the queue.`, { line: 7 })
          G.markEdge(u, v, 'done')
        } else {
          m.step(`${v} is known`, `${v} already has a distance (${dist[v]}); skip it.`, { line: 5 })
          G.markEdge(u, v, null)
        }
      }
      m.mark(u, 'done').unpoint('u')
      m.step(`${u} is finished`, Q.size ? `Next in the queue: ${Q.front ? m.block(Q.front).fields[0].value : ''}.` : 'The queue is empty.', { line: 2 })
    }
    m.step('Every reachable node visited', 'The green edges form the shortest-path tree from the start.', { result: Object.entries(dist).map(([k, d]) => `${k}:${d}`).join('  ') })
    return m.done()
  },
}

export const brackets: LessonMaker = {
  id: 'brackets',
  eyebrow: 'Stacks',
  title: 'Are the brackets balanced?',
  blurb: 'Push every opener; every closer must match the top of the stack.',
  inputs: [{ key: 's', label: 'Brackets', kind: 'text', value: '{[()]}()', hint: 'Up to 12 of ( ) [ ] { }' }],
  make(i) {
    const s = (i.s ?? '').replace(/\s+/g, '')
    if (!s || s.length > 12 || /[^()[\]{}]/.test(s)) throw new Error('Use 1 to 12 of ( ) [ ] { }.')
    const pair: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
    const m = motion({
      id: 'brackets',
      eyebrow: 'Stacks',
      title: 'Are the brackets balanced?',
      code: { lang: 'Python', lines: ['for c in s:', '    if c in "([{": st.append(c)', '    elif not st or st[-1] != pair[c]:', '        return False', '    else: st.pop()', 'return not st'] },
    })
    const A = m.array('s', [...s], { title: 'Input' })
    const S = m.stack('st', [], { title: 'Stack' })
    m.step('Read left to right', 'Openers wait on the stack until their closer arrives.', { line: 1 })
    for (let k = 0; k < s.length; k++) {
      const c = s[k]
      m.point('c', A.at(k), 'active')
      if (k) A.mark(k - 1, 'done')
      if (!pair[c]) {
        S.push(c)
        m.step(`Push ${c}`, `${c} opens a pair; it waits on top of the stack.`, { line: 2 })
        continue
      }
      const top = S.top
      if (!top || m.block(top).fields[0].value !== pair[c]) {
        A.mark(k, 'error')
        if (top) m.mark(top, 'error')
        m.step(`${c} has no match`, top ? `The top is ${m.block(top).fields[0].value}, which does not close with ${c}.` : 'The stack is empty: nothing to close.', { line: 4, result: 'Not balanced' })
        return m.done()
      }
      m.mark(top, 'done')
      m.step(`${c} matches ${pair[c]}`, 'The top of the stack is its partner.', { line: 3 })
      S.pop()
      m.step('Pop', 'The pair is complete.', { line: 5 })
    }
    A.mark(s.length - 1, 'done')
    m.unpoint('c')
    m.step(S.size ? 'Openers left over' : 'Balanced', S.size ? `${S.size} opener${S.size > 1 ? 's' : ''} never closed.` : 'Every opener was closed in the right order.', { line: 6, result: S.size ? 'Not balanced' : 'Balanced' })
    return m.done()
  },
}

export const hashChain: LessonMaker = {
  id: 'hash-chain',
  eyebrow: 'Hashing',
  title: 'Hash table with chaining',
  blurb: 'Each key goes to bucket key mod m; collisions share a chain.',
  inputs: [
    { key: 'keys', label: 'Keys', kind: 'numbers', value: '15, 11, 27, 8, 12, 22', hint: 'Up to 8 numbers' },
    { key: 'm', label: 'Buckets (m)', kind: 'number', value: '5', hint: '2 to 7' },
  ],
  make(i) {
    const keys = parseNumbers(i.keys, { min: 1, max: 8 })
    const mm = Number(i.m)
    if (!Number.isInteger(mm) || mm < 2 || mm > 7) throw new Error('Buckets must be 2 to 7.')
    const m = motion({
      id: 'hash-chain',
      eyebrow: 'Hashing',
      title: 'Hash table with chaining',
      legend: 'A bucket holds a reference to the first record of its chain; ∅ is an empty bucket.',
      code: { lang: 'C', lines: ['b = key % m;', 'node = new_node(key);', 'node->next = table[b];', 'table[b] = node;'] },
    })
    const H = m.hash('H', mm, { title: 'table' })
    m.step('Empty table', `${mm} buckets, all empty.`)
    for (const k of keys) {
      const b = ((k % mm) + mm) % mm
      m.mark(H.bucket(b), 'focus').set({ key: k, b: `${k} mod ${mm} = ${b}` })
      m.step(`Hash ${k}`, `${k} mod ${mm} = ${b}: it belongs in bucket ${b}.`, { line: 1 })
      const id = H.insert(k, b)
      m.mark(id, 'active')
      m.step(H.chain(b).length > 1 ? 'Collision: add to the front' : 'Store it', H.chain(b).length > 1 ? `Bucket ${b} already has a chain; the new record goes in front and points at the old first record.` : `The bucket now points at the new record.`, { line: 4 })
      m.calm()
    }
    m.set({ key: undefined, b: undefined })
    const longest = Math.max(...Array.from({ length: mm }, (_, b) => H.chain(b).length))
    m.step('All keys stored', `Load factor ${keys.length}/${mm} = ${(keys.length / mm).toFixed(2)}. Longest chain: ${longest}.`, { result: `${keys.length} keys, ${mm} buckets` })
    return m.done()
  },
}

import { SUBJECT_LESSONS } from './lessons-subjects.ts'

export const variables: LessonMaker = {
  id: 'variables',
  eyebrow: 'Variables',
  title: 'A box per name, one value at a time',
  blurb: 'Each assignment works out its right side first, then puts the value in the box.',
  inputs: [
    { key: 'a', label: 'a', kind: 'number', value: '8' },
    { key: 'b', label: 'b', kind: 'number', value: '12' },
  ],
  make(i) {
    const a = Number(i.a)
    const b = Number(i.b)
    if (!Number.isInteger(a) || !Number.isInteger(b)) throw new Error('Use whole numbers.')
    const m = motion({
      id: 'variables',
      eyebrow: 'Variables',
      title: 'A box per name, one value at a time',
      legend: 'A box holds exactly one value. Assigning again replaces it; the old value is gone (shown faintly for one step).',
      code: { lang: 'C++', lines: [`int a = ${a};`, `int b = ${b};`, 'int x = a + b;', 'x = x * 2;', 'b = x - a;'] },
    })
    const S = m.scope('main', {}, { title: 'main' })
    S.set('a', a)
    m.step('A box named a', `int a = ${a} makes a box called a and puts ${a} in it.`, { line: 1 })
    S.settle().set('b', b)
    m.step('Another box', `b holds ${b}.`, { line: 2 })
    S.settle().read('a').read('b').set('x', a + b)
    m.step('Right side first', `a + b reads both boxes: ${a} + ${b} = ${a + b}. Only then is x made.`, { line: 3 })
    S.settle().read('x').set('x', (a + b) * 2)
    m.step('x is replaced', `x * 2 uses the old x (${a + b}) and the result ${(a + b) * 2} replaces it.`, { line: 4 })
    S.settle().read('x').read('a').set('b', (a + b) * 2 - a)
    m.step('b changes, a does not', `x - a = ${(a + b) * 2} - ${a} = ${(a + b) * 2 - a}. Reading a box never changes it.`, { line: 5 })
    S.settle()
    m.step('Done', `a = ${a}, b = ${(a + b) * 2 - a}, x = ${(a + b) * 2}.`)
    return m.done()
  },
}

export const LESSONS: LessonMaker[] = [variables, listInsert, listReverse, bubbleSort, binarySearch, bstInsert, bfs, brackets, hashChain, ...SUBJECT_LESSONS]
