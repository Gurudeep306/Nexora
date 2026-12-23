import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { badOp, intOf, ints, num, opsOf, pick, wordOf } from './common'

/* Design problems — animations, part 4: feeds, lazy heaps, top k and search suggestions. */

/* ───────────────────────── News feed: a k-way merge ───────────────────────── */

export const desTwitter: Algorithm = {
  id: 'des-twitter',
  title: 'A news feed: merge sorted lists, newest first',
  blurb: 'Each user’s posts are already in time order. Keep one candidate per list, the newest not yet taken; the feed takes the newest candidate, and that list offers its next one.',
  legend: { best: 'newest candidate: taken next', new: 'that list’s next candidate', found: 'just added to the feed', done: 'in the feed' },
  inputs: [
    { name: 'posts', label: 'Who posted, in time order (post i is the i-th)', type: 'array', default: '1 2 1 3 2 1 3 2', maxLen: 10 },
    { name: 'follows', label: 'User 1 follows', type: 'array', default: '2 3', maxLen: 3 },
    { name: 'k', label: 'Feed size', type: 'number', default: '5' },
  ],
  random: () => ({ posts: rarr(rint(6, 9), 1, 3).join(' '), follows: pick(['2', '3', '2 3']), k: '5' }),
  code: {
    pseudo: `
feed(u): heap ← the newest post of u and of each user u follows   // @start
  repeat up to 10 times while heap is not empty:
    take the newest post p from the heap; add it to the feed      // @pick
    if p's author has an older post: push it into the heap        // @pick`,
    cpp: `
vector<long long> feed(int u) {
    priority_queue<tuple<int,int,int>> heap;     // (time, user, index)
    for (int v : users(u)) if (!posts[v].empty()) heap.push({posts[v].back().first, v, (int)posts[v].size() - 1});   // @start
    vector<long long> out;
    while (!heap.empty() && out.size() < 10) {
        auto [tm, v, j] = heap.top(); heap.pop(); out.push_back(posts[v][j].second);   // @pick
        if (j > 0) heap.push({posts[v][j - 1].first, v, j - 1});                         // @pick
    }
    return out;
}`,
    java: `
List<Long> feed(int u) {
    PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(b[0], a[0]));   // {time, user, index}
    for (int v : users(u)) { List<long[]> p = posts.get(v); if (!p.isEmpty()) heap.add(new long[]{p.get(p.size() - 1)[0], v, p.size() - 1}); }   // @start
    List<Long> out = new ArrayList<>();
    while (!heap.isEmpty() && out.size() < 10) {
        long[] top = heap.poll(); int v = (int) top[1], j = (int) top[2]; out.add(posts.get(v).get(j)[1]);   // @pick
        if (j > 0) heap.add(new long[]{posts.get(v).get(j - 1)[0], v, j - 1});                              // @pick
    }
    return out;
}`,
    python: `
def feed(u):
    heap = [(-posts[v][-1][0], v, len(posts[v]) - 1) for v in follows[u] | {u} if posts[v]]   # @start
    heapq.heapify(heap); out = []
    while heap and len(out) < 10:
        _, v, j = heapq.heappop(heap); out.append(posts[v][j][1])     # @pick
        if j: heapq.heappush(heap, (-posts[v][j - 1][0], v, j - 1))   # @pick
    return out`,
    js: `
function feed(u) {
  const heap = new MaxHeap();                    // [time, user, index]
  for (const v of [u, ...follows[u]]) if (posts[v].length) heap.push([posts[v].at(-1)[0], v, posts[v].length - 1]);   // @start
  const out = [];
  while (heap.size && out.length < 10) {
    const [, v, j] = heap.pop(); out.push(posts[v][j][1]);              // @pick
    if (j > 0) heap.push([posts[v][j - 1][0], v, j - 1]);               // @pick
  }
  return out;
}`,
    c: `
void feed(int u) {
    hn = 0; add_user(u);
    for (int v = 1; v < U; v++) if (follows[u][v]) add_user(v);         // @start
    for (int got = 0; hn && got < 10; got++) {
        Item x = hpop(); printf("%lld ", posts[x.user].id[x.idx]);       // @pick
        if (x.idx > 0) { Item y = { posts[x.user].time[x.idx - 1], x.user, x.idx - 1 }; hpush(y); }   // @pick
    }
}`,
  },
  run: ({ posts, follows, k }) =>
    trace((t) => {
      const by = ints(posts, 'Posts', 1, 4, 10)
      const fol = [...new Set(ints(follows, 'Follows', 2, 4, 3).filter((v) => v !== 1))]
      const K = num(k, 'Feed size', 1, 10)
      const users = [1, ...fol]
      const lists = users.map((u) => by.map((w, i) => (w === u ? i + 1 : 0)).filter(Boolean))
      const w = Math.max(1, ...lists.map((l) => l.length))
      const G = t.grid(
        'g',
        lists.map((l) => [...l, ...Array(w - l.length).fill(null)]),
        { label: 'each user’s posts by time (post number = time), oldest at the left', rowLabels: users.map((u) => `user ${u}`) },
      )
      const C = t.array('cand', lists.map((l) => (l.length ? l[l.length - 1] : '—')), { label: 'the heap: one candidate per user' })
      const pos = lists.map((l) => l.length - 1)
      const taken: [number, number][] = []
      const paint = () => {
        G.clear()
        C.clear()
        for (const [r, c] of taken) G.role(r, c, 'done')
      }
      const best = () => {
        let b = -1
        pos.forEach((j, r) => {
          if (j >= 0 && (b < 0 || lists[r][j] > lists[b][pos[b]])) b = r
        })
        return b
      }
      paint()
      const b0 = best()
      if (b0 >= 0) C.role(b0, 'best')
      t.step('start', `User 1’s feed: their own posts and those of user${fol.length === 1 ? '' : 's'} ${fol.join(' and ') || '(nobody)'}. Each list is sorted already; start with each user’s newest post.`, { feed: 0 })
      let got = 0
      while (got < K) {
        const r = best()
        if (r < 0) break
        const j = pos[r]
        const p = lists[r][j]
        pos[r]--
        C.set(r, pos[r] >= 0 ? lists[r][pos[r]] : '—')
        got++
        paint()
        G.role(r, j, 'found')
        if (pos[r] >= 0) C.role(r, 'new')
        t.print(`post ${p}`)
        t.step('pick', `Post ${p}, by user ${users[r]}, is the newest candidate: it goes into the feed. ${pos[r] >= 0 ? `User ${users[r]} offers their next older post, ${lists[r][pos[r]]}.` : `User ${users[r]} has no older posts.`}`, { feed: got })
        taken.push([r, j])
      }
      paint()
      t.step('pick', `The feed has ${got} post${got === 1 ? '' : 's'}. Each step was one heap pop and at most one push: O(k log f) for f lists, however many old posts there are.`, { feed: got })
    }),
}

/* ───────────────────────── Stock prices: lazy deletion ───────────────────────── */

export const desStock: Algorithm = {
  id: 'des-stock',
  title: 'Prices with corrections: a heap with lazy deletion',
  blurb: 'A correction leaves the old heap entry where it is. When a stale entry reaches the top, it is noticed (its price no longer matches) and thrown away.',
  legend: { new: 'entry pushed', write: 'price recorded', removed: 'stale: thrown away', found: 'the answer' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'update 1 10, update 2 5, update 3 8, max, update 1 3, max, update 3 2, max, current' }],
  random: () => {
    const ops = ['update 1 10', 'update 2 5']
    for (let i = 0; i < 5; i++) ops.push(Math.random() < 0.55 ? `update ${rint(1, 3)} ${rint(1, 12)}` : pick(['max', 'max', 'current']))
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
update(t, x): price[t] ← x; latest ← max(latest, t); push (x, t)   // @update
current(): return price[latest]                                     // @current
max(): while price[top.t] ≠ top.x: pop                              // @stale
       return top.x                                                 // @max`,
    cpp: `
void update(int t, int x) { price[t] = x; latest = max(latest, t); hi.push({x, t}); }   // @update
int current() { return price[latest]; }                                              // @current
int maximum() {
    while (price[hi.top().second] != hi.top().first) hi.pop();                         // @stale
    return hi.top().first;                                                             // @max
}`,
    java: `
void update(int t, int x) { price.put(t, x); latest = Math.max(latest, t); hi.add(new int[]{x, t}); }   // @update
int current() { return price.get(latest); }                                                          // @current
int maximum() {
    while (price.get(hi.peek()[1]) != hi.peek()[0]) hi.poll();                                         // @stale
    return hi.peek()[0];                                                                               // @max
}`,
    python: `
def update(t, x):
    global latest
    price[t] = x; latest = max(latest, t); heapq.heappush(hi, (-x, t))   # @update
def current(): return price[latest]                                    # @current
def maximum():
    while price[hi[0][1]] != -hi[0][0]: heapq.heappop(hi)              # @stale
    return -hi[0][0]                                                   # @max`,
    js: `
function update(t, x) { price.set(t, x); latest = Math.max(latest, t); hi.push([x, t]); }   // @update
const current = () => price.get(latest);                                                 // @current
function maximum() {
  while (price.get(hi.top()[1]) !== hi.top()[0]) hi.pop();                                // @stale
  return hi.top()[0];                                                                     // @max
}`,
    c: `
void update(long long t, long long x) { int id = id_of(t, 1); price[id] = x; E e = { x, id }; push(hi, &nhi, e, 1); }   // @update
long long current(void) { return price[latest]; }                                                                      // @current
long long maximum(void) {
    while (price[hi[0].id] != hi[0].x) pop(hi, &nhi, 1);                                                                // @stale
    return hi[0].x;                                                                                                     // @max
}`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const L = opsOf(ops, 12, 'update 1 10, max')
      const P = t.map('price', { label: 'price: time → current price' })
      const A = t.array('hi', [], { label: 'max-heap entries price@time, drawn biggest first (stale ones too)' })
      const heap: [number, number][] = []
      let latest = 0
      const paint = () => {
        P.clear()
        A.clear()
      }
      paint()
      t.step('update', 'No prices yet. Records can arrive out of order, and a later record for the same time corrects the earlier one.', {})
      for (const p of L) {
        paint()
        if (p[0] === 'update' && p.length === 3) {
          const tm = intOf(p[1], 'update time', 1, 9)
          const x = intOf(p[2], 'update price', 1, 99)
          if (heap.length >= 7) throw new Error('At most 7 updates in this animation.')
          const fix = P.has(tm)
          P.set(tm, x)
          latest = Math.max(latest, tm)
          let at = 0
          while (at < heap.length && (heap[at][0] > x || (heap[at][0] === x && heap[at][1] > tm))) at++
          heap.splice(at, 0, [x, tm])
          A.insert(at, `${x}@${tm}`)
          A.role(at, 'new')
          t.step('update', `update ${tm} ${x}: record the price and push (${x}, ${tm}).${fix ? ` This corrects time ${tm}; its old entry stays in the heap, now stale. Finding it to delete it would cost O(n).` : ''}`, { latest })
        } else if (p[0] === 'max' && p.length === 1) {
          if (!heap.length) throw new Error('max needs at least one update first.')
          while (P.get(heap[0][1]) !== heap[0][0]) {
            A.clear().role(0, 'removed')
            t.step('stale', `The top is ${heap[0][0]}@${heap[0][1]}, but price[${heap[0][1]}] is now ${P.get(heap[0][1])}: stale. Pop it and look again.`, { latest })
            heap.shift()
            A.remove(0)
            paint()
          }
          A.role(0, 'found')
          t.print(String(heap[0][0]))
          t.step('max', `The top, ${heap[0][0]}@${heap[0][1]}, matches price[${heap[0][1]}]: the maximum is ${heap[0][0]}.`, { latest })
        } else if (p[0] === 'current' && p.length === 1) {
          if (!latest) throw new Error('current needs at least one update first.')
          P.mark(latest, 'found')
          t.print(String(P.get(latest)))
          t.step('current', `current: the price at the latest time, ${latest}, is ${P.get(latest)}. Not the last record received.`, { latest })
        } else throw badOp(p, 'update t x, max or current')
      }
      paint()
      t.step('max', 'Each entry is pushed once and popped at most once, so the stale work is paid for in advance: O(log n) per operation on average.', { latest })
    }),
}

/* ───────────────────────── Top k with a small heap ───────────────────────── */

export const desTopK: Algorithm = {
  id: 'des-top-k',
  title: 'The k best: keep a min-heap of size k',
  blurb: 'Walk the scores once. Keep the best k seen so far, with the weakest of them on top so it can be thrown out the moment a better score comes.',
  legend: { compare: 'score being considered', new: 'entered the best k', removed: 'pushed out', found: 'the best k' },
  inputs: [
    { name: 'arr', label: 'Scores', type: 'array', default: '73 56 39 51 4 88 60', maxLen: 9 },
    { name: 'k', label: 'k', type: 'number', default: '3' },
  ],
  random: () => ({ arr: rarr(rint(6, 8), 1, 99).join(' '), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
heap ← empty min-heap
for each score s:
  push s                                         // @push
  if size > k: pop the smallest                  // @drop
answer: the heap holds the k largest; add them   // @sum`,
    cpp: `
priority_queue<long long, vector<long long>, greater<long long>> heap;   // smallest on top
for (long long s : scores) {
    heap.push(s);                                // @push
    if ((int)heap.size() > k) heap.pop();        // @drop
}
long long sum = 0; while (!heap.empty()) { sum += heap.top(); heap.pop(); }   // @sum`,
    java: `
PriorityQueue<Long> heap = new PriorityQueue<>();   // smallest on top
for (long s : scores) {
    heap.add(s);                                 // @push
    if (heap.size() > k) heap.poll();            // @drop
}
long sum = 0; for (long s : heap) sum += s;      // @sum`,
    python: `
heap = []                                        # smallest on top
for s in scores:
    heapq.heappush(heap, s)                      # @push
    if len(heap) > k: heapq.heappop(heap)        # @drop
total = sum(heap)                                # @sum`,
    js: `
const heap = new MinHeap();                      // smallest on top
for (const s of scores) {
  heap.push(s);                                  // @push
  if (heap.size > k) heap.pop();                 // @drop
}
const sum = heap.items().reduce((a, b) => a + b, 0);   // @sum`,
    c: `
hn = 0;                                          /* min-heap: smallest on top */
for (int i = 0; i < n; i++) {
    hpush(score[i]);                             // @push
    if (hn > k) hpop();                          // @drop
}
long long sum = 0; for (int i = 0; i < hn; i++) sum += heap[i];   // @sum`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = ints(arr, 'Scores', 0, 999, 9)
      const K = num(k, 'k', 1, 5)
      const S = t.array('s', a, { label: 'the scores, walked once' })
      const H = t.array('heap', [], { label: `the best ${K} so far, smallest (the top of the min-heap) at the left` })
      const best: number[] = []
      const paint = (i: number | null) => {
        S.clear().ptr('i', i)
        H.clear()
        if (i !== null) for (let j = 0; j < i; j++) S.role(j, 'dim')
      }
      a.forEach((s, i) => {
        let at = 0
        while (at < best.length && best[at] <= s) at++
        best.splice(at, 0, s)
        H.insert(at, s)
        paint(i)
        S.role(i, 'compare')
        H.role(at, 'new')
        t.step('push', `Score ${s}: push it into the heap.${best.length <= K ? ` The heap holds ${best.length} of ${K}.` : ''}`, { k: K, size: best.length })
        if (best.length > K) {
          paint(i)
          H.role(0, 'removed')
          t.step('drop', `Now ${K + 1} scores: pop the smallest, ${best[0]}. ${best[0] === s ? `${s} was too weak to stay.` : `${K} scores beat it, so it can never be in the answer.`}`, { k: K, size: best.length })
          best.shift()
          H.remove(0)
        }
      })
      paint(null)
      for (let j = 0; j < best.length; j++) H.role(j, 'found')
      const sum = best.reduce((x, y) => x + y, 0)
      t.print(String(sum))
      t.step('sum', `The heap holds the ${best.length} largest: ${best.join(', ')}, sum ${sum}. O(n log k) time and O(k) memory, never sorting all n.`, { k: K, size: best.length })
    }),
}

/* ───────────────────────── Search suggestions ───────────────────────── */

export const desAutocomplete: Algorithm = {
  id: 'des-autocomplete',
  title: 'Search suggestions: sort once, binary search each prefix',
  blurb: 'In sorted order, all words with a prefix sit together, starting where the prefix itself would be inserted. Find that spot, then read three words.',
  legend: { compare: 'mid', window: 'still possible', found: 'suggested' },
  inputs: [
    { name: 'words', label: 'Products', type: 'string', default: 'mobile mouse moneypot monitor mousepad' },
    { name: 'typed', label: 'Typed word', type: 'string', default: 'mouse' },
  ],
  random: () => pick([
    { words: 'mobile mouse moneypot monitor mousepad', typed: 'mou' },
    { words: 'bag baggage banner box cloths', typed: 'bags' },
    { words: 'havana tatiana', typed: 'tat' },
  ]),
  code: {
    pseudo: `
sort(products)                                   // @sort
for each prefix of the typed word:
  lo ← first index with products[lo] ≥ prefix    // @mid
  suggest products[lo], [lo+1], [lo+2] while they start with prefix   // @match`,
    cpp: `
sort(p.begin(), p.end());                        // @sort
for (int i = 1; i <= (int)w.size(); i++) {
    string pre = w.substr(0, i);
    int lo = lower_bound(p.begin(), p.end(), pre) - p.begin();   // @mid
    for (int k = lo; k < min((int)p.size(), lo + 3) && p[k].compare(0, i, pre) == 0; k++) out.push_back(p[k]);   // @match
}`,
    java: `
Arrays.sort(p);                                  // @sort
for (int i = 1; i <= w.length(); i++) {
    String pre = w.substring(0, i);
    int lo = 0, hi = p.length;
    while (lo < hi) { int mid = (lo + hi) >>> 1; if (p[mid].compareTo(pre) < 0) lo = mid + 1; else hi = mid; }   // @mid
    for (int k = lo; k < Math.min(p.length, lo + 3) && p[k].startsWith(pre); k++) out.add(p[k]);   // @match
}`,
    python: `
p.sort()                                         # @sort
for i in range(1, len(w) + 1):
    pre = w[:i]
    lo = bisect_left(p, pre)                     # @mid
    out.append([s for s in p[lo:lo + 3] if s.startswith(pre)])   # @match`,
    js: `
p.sort();                                        // @sort
for (let i = 1; i <= w.length; i++) {
  const pre = w.slice(0, i);
  let lo = 0, hi = p.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (p[mid] < pre) lo = mid + 1; else hi = mid; }   // @mid
  out.push(p.slice(lo, lo + 3).filter((s) => s.startsWith(pre)));   // @match
}`,
    c: `
qsort(p, n, sizeof(char *), cmp);                // @sort
for (int i = 1; i <= L; i++) {
    memcpy(pre, w, i); pre[i] = 0;
    int lo = 0, hi = n;
    while (lo < hi) { int mid = (lo + hi) / 2; if (strcmp(p[mid], pre) < 0) lo = mid + 1; else hi = mid; }   // @mid
    for (int k = lo; k < n && k < lo + 3 && strncmp(p[k], pre, i) == 0; k++) puts(p[k]);   // @match
}`,
  },
  run: ({ words, typed }) =>
    trace((t) => {
      const ws = String(words).trim().split(/\s+/).filter(Boolean)
      if (ws.length < 1 || ws.length > 7) throw new Error('Give 1 to 7 product names.')
      ws.forEach((w) => wordOf(w, 'Product', 8))
      const w = wordOf(String(typed).trim(), 'Typed word', 6)
      const p = [...ws].sort()
      const A = t.array('p', p, { label: 'the products, sorted once' })
      A.clear()
      t.step('sort', `Sort once: ${p.join(', ')}. Every prefix will be answered from this order.`, {})
      for (let i = 1; i <= w.length; i++) {
        const pre = w.slice(0, i)
        let lo = 0
        let hi = p.length
        while (lo < hi) {
          const mid = (lo + hi) >> 1
          A.clear().ptr('lo', lo).ptr('hi', hi < p.length ? hi : null).ptr('mid', mid).range([{ from: lo, to: hi - 1, role: 'window' }]).role(mid, 'compare')
          const go = p[mid] < pre
          t.step('mid', `"${pre}": ${p[mid]} ${go ? `< "${pre}", so the first match is to the right` : `≥ "${pre}", so the first match is here or to the left`}.`, { prefix: pre, lo: go ? mid + 1 : lo, hi: go ? hi : mid })
          if (go) lo = mid + 1
          else hi = mid
        }
        const res: number[] = []
        for (let k = lo; k < Math.min(p.length, lo + 3) && p[k].startsWith(pre); k++) res.push(k)
        A.clear().ptr('lo', lo < p.length ? lo : null).ptr('hi', null).ptr('mid', null).range([])
        for (const k of res) A.role(k, 'found')
        t.print(res.length ? res.map((k) => p[k]).join(' ') : '-')
        t.step('match', res.length ? `"${pre}": start at index ${lo} and read up to three words that begin with it: ${res.map((k) => p[k]).join(', ')}.` : `"${pre}": the word at index ${lo} does not start with it, so nothing does. Longer prefixes will find nothing either.`, { prefix: pre, lo, hi: lo })
      }
      A.clear().ptr('lo', null)
      t.step('match', 'Sorting cost O(n log n) once; each letter then costs a binary search. A trie that stores three suggestions per node answers each letter in O(1).', {})
    }),
}

export const algorithms4 = [desTwitter, desStock, desTopK, desAutocomplete]
