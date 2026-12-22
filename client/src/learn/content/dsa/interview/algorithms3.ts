import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { checkArray, clampInt } from './kit'

/*
 * Interview playbook, part 3: the mixed sets and the mock rounds. Each
 * animation is the algorithm of one judged problem, run on its sample.
 */

/* ───────────── The wrong pattern and the right one: subarrays summing to k ───────────── */

export const intWindowVsPrefix: Algorithm = {
  id: 'int-window-vs-prefix',
  title: 'Subarrays with sum k: why the window fails, and the fix',
  blurb: 'A sliding window assumes sums only grow. One negative value breaks that; prefix sums do not care.',
  legend: { window: 'window', active: 'new value', found: 'counted', compare: 'looked up' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '3 4 -7 3 1 3 1 -4', maxLen: 10 },
    { name: 'k', label: 'k', type: 'number', default: '7', min: -50, max: 50 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 9), -5, 6)), k: String(rint(1, 7)) }),
  code: {
    pseudo: `
// first try: a sliding window (wrong when values can be negative)
left ← 0; sum ← 0; count ← 0
for right ← 0 to n − 1
  sum ← sum + a[right]                          // @w-grow
  while sum > k and left ≤ right
    sum ← sum − a[left]; left ← left + 1        // @w-shrink
  if sum = k: count ← count + 1                 // @w-count
// the fix: prefix sums and a map of how often each prefix appeared
seen ← {0: 1}; P ← 0; count ← 0                 // @p-init
for x in a
  P ← P + x
  count ← count + seen[P − k]                   // @p-look
  seen[P] ← seen[P] + 1                         // @p-store
return count                                    // @done`,
    cpp: `
long long countSumK(const vector<long long>& a, long long k) {
    unordered_map<long long, long long> seen{{0, 1}};       // @p-init
    long long P = 0, count = 0;
    for (long long x : a) {
        P += x;
        auto it = seen.find(P - k);
        if (it != seen.end()) count += it->second;          // @p-look
        seen[P]++;                                          // @p-store
    }
    return count;                                           // @done
}
// the window that fails:
//   sum += a[right];                                        // @w-grow
//   while (sum > k && left <= right) sum -= a[left++];      // @w-shrink
//   if (sum == k) count++;                                  // @w-count`,
    java: `
static long countSumK(long[] a, long k) {
    Map<Long, Long> seen = new HashMap<>();
    seen.put(0L, 1L);                                       // @p-init
    long P = 0, count = 0;
    for (long x : a) {
        P += x;
        count += seen.getOrDefault(P - k, 0L);              // @p-look
        seen.merge(P, 1L, Long::sum);                       // @p-store
    }
    return count;                                           // @done
}
// the window that fails:
//   sum += a[right];                                        // @w-grow
//   while (sum > k && left <= right) sum -= a[left++];      // @w-shrink
//   if (sum == k) count++;                                  // @w-count`,
    python: `
def count_sum_k(a, k):
    seen, P, count = {0: 1}, 0, 0              # @p-init
    for x in a:
        P += x
        count += seen.get(P - k, 0)            # @p-look
        seen[P] = seen.get(P, 0) + 1           # @p-store
    return count                               # @done
# the window that fails:
#   total += a[right]                          # @w-grow
#   while total > k and left <= right: ...     # @w-shrink
#   if total == k: count += 1                  # @w-count`,
    js: `
function countSumK(a, k) {
  const seen = new Map([[0, 1]]);                           // @p-init
  let P = 0, count = 0;
  for (const x of a) {
    P += x;
    count += seen.get(P - k) ?? 0;                          // @p-look
    seen.set(P, (seen.get(P) ?? 0) + 1);                    // @p-store
  }
  return count;                                             // @done
}
// the window that fails:
//   sum += a[right];                                        // @w-grow
//   while (sum > k && left <= right) sum -= a[left++];      // @w-shrink
//   if (sum === k) count++;                                 // @w-count`,
    c: `
/* C has no hash map: sort the prefix sums and count equal pairs instead
   (O(n log n)); the idea, P[r] - P[l] = k, is the same */
long long count_sum_k(const long long *a, int n, long long k) {
    long long P = 0, count = 0;                             // @p-init
    long long *pre = malloc((n + 1) * sizeof *pre); pre[0] = 0;
    for (int i = 0; i < n; i++) {
        P += a[i]; pre[i + 1] = P;
        for (int l = 0; l <= i; l++) count += (pre[l] == P - k);   // @p-look
    }                                                       // @p-store
    free(pre);
    return count;                                           // @done
}
// the window that fails:
//   sum += a[right];                                        // @w-grow
//   while (sum > k && left <= right) sum -= a[left++];      // @w-shrink
//   if (sum == k) count++;                                  // @w-count`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = checkArray(arr, 'Values', 1, 10, -50, 50)
      const K = clampInt(k, -50, 50, 'k')
      let truth = 0
      for (let l = 0; l < a.length; l++) {
        let s = 0
        for (let r = l; r < a.length; r++) if ((s += a[r]) === K) truth++
      }
      const A = t.array('a', a, { label: 'a' })
      let left = 0
      let sum = 0
      let wc = 0
      for (let right = 0; right < a.length; right++) {
        sum += a[right]
        A.clear().range([{ from: left, to: right, role: 'window', label: 'window' }]).ptr('left', left).ptr('right', right).role(right, 'active')
        t.step('w-grow', `Window: add ${a[right]}, sum is ${sum}.`, { k: K, sum, windowCount: wc })
        while (sum > K && left <= right) {
          sum -= a[left]
          left++
          A.clear().range(left <= right ? [{ from: left, to: right, role: 'window', label: 'window' }] : []).ptr('left', left)
          t.step('w-shrink', `Sum is over ${K}, so drop a[${left - 1}] from the left: sum ${sum}. Gone for good, even if a negative later would have helped.`, { k: K, sum, windowCount: wc })
        }
        if (sum === K && left <= right) {
          wc++
          A.clear().range([{ from: left, to: right, role: 'found', label: 'sum k' }])
          t.step('w-count', `Window ${left} to ${right} sums to ${K}: count it.`, { k: K, sum, windowCount: wc })
        }
      }
      A.clear().range([]).ptr('left', null).ptr('right', null)
      const seen = t.map('seen', { label: 'prefix sum → times seen' })
      seen.set(0, 1)
      t.step('p-init', `The window counted ${wc}, but the true answer is ${truth}${wc === truth ? ' (lucky this time: negatives can still break it)' : ''}. Fix: a subarray l..r sums to ${K} exactly when P[r] − P[l] = ${K}. Count earlier prefixes equal to P − ${K}.`, { k: K, windowCount: wc, truth })
      let P = 0
      let count = 0
      for (let i = 0; i < a.length; i++) {
        P += a[i]
        seen.clear()
        A.clear().ptr('i', i).range([{ from: 0, to: i, role: 'window', label: `P = ${P}` }]).role(i, 'active')
        const hits = (seen.get(P - K) as number | undefined) ?? 0
        if (hits) seen.mark(P - K, 'found')
        count += hits
        t.step('p-look', `P = ${P}. Earlier prefixes equal to ${P} − ${K} = ${P - K}: ${hits}. Each one starts a subarray ending here that sums to ${K}.`, { k: K, P, count })
        seen.add(P).mark(P, 'best') // map rows stay quiet: a lit row lights key and value
        t.step('p-store', `Record prefix ${P} (seen ${seen.get(P)} time${seen.get(P) === 1 ? '' : 's'} now).`, { k: K, P, count })
      }
      seen.clear()
      A.clear().ptr('i', null).range([])
      t.step('done', `Prefix sums count ${count}, matching a brute force over all pairs (${truth}). The window can only be trusted when every value is non-negative.`, { k: K, count, truth })
    }),
}

/* ───────────── Mock problem: days until a warmer day (monotonic stack) ───────────── */

export const intMockTemps: Algorithm = {
  id: 'int-mock-temps',
  title: 'Days until a warmer day',
  blurb: 'Days wait on a stack until a warmer day arrives and answers them all at once.',
  legend: { active: 'today', compare: 'waiting day on top', found: 'answered', done: 'answer written' },
  inputs: [{ name: 'temps', label: 'Temperatures', type: 'array', default: '30 32 35 31 29 33 37 34', maxLen: 11 }],
  random: () => ({ temps: list(rarr(rint(7, 10), 20, 40)) }),
  code: {
    pseudo: `
function warmer(T)
  ans ← array of n zeros; st ← empty stack of days   // @init
  for i ← 0 to n − 1                                  // @visit
    while st not empty and T[i] > T[top(st)]
      d ← pop(st); ans[d] ← i − d                     // @pop
    push(st, i)                                       // @push
  return ans                                          // @done`,
    cpp: `
vector<int> warmer(const vector<int>& T) {
    int n = T.size();
    vector<int> ans(n, 0), st;                               // @init
    for (int i = 0; i < n; i++) {                            // @visit
        while (!st.empty() && T[i] > T[st.back()]) {
            ans[st.back()] = i - st.back(); st.pop_back();   // @pop
        }
        st.push_back(i);                                     // @push
    }
    return ans;                                              // @done
}`,
    java: `
static int[] warmer(int[] T) {
    int n = T.length;
    int[] ans = new int[n], st = new int[n]; int top = 0;   // @init
    for (int i = 0; i < n; i++) {                            // @visit
        while (top > 0 && T[i] > T[st[top - 1]]) {
            int d = st[--top]; ans[d] = i - d;               // @pop
        }
        st[top++] = i;                                       // @push
    }
    return ans;                                              // @done
}`,
    python: `
def warmer(T):
    ans, st = [0] * len(T), []                # @init
    for i, t in enumerate(T):                 # @visit
        while st and t > T[st[-1]]:
            d = st.pop(); ans[d] = i - d      # @pop
        st.append(i)                          # @push
    return ans                                # @done`,
    js: `
function warmer(T) {
  const ans = new Array(T.length).fill(0), st = [];          // @init
  for (let i = 0; i < T.length; i++) {                       // @visit
    while (st.length && T[i] > T[st[st.length - 1]]) {
      const d = st.pop(); ans[d] = i - d;                    // @pop
    }
    st.push(i);                                              // @push
  }
  return ans;                                                // @done
}`,
    c: `
void warmer(const int *T, int n, int *ans) {
    int *st = malloc(n * sizeof *st), top = 0;               // @init
    for (int i = 0; i < n; i++) ans[i] = 0;
    for (int i = 0; i < n; i++) {                            // @visit
        while (top > 0 && T[i] > T[st[top - 1]]) {
            int d = st[--top]; ans[d] = i - d;               // @pop
        }
        st[top++] = i;                                       // @push
    }
    free(st);                                                // @done
}`,
  },
  run: ({ temps }) =>
    trace((t) => {
      const T = checkArray(temps, 'Temperatures', 1, 11, -50, 60)
      const A = t.array('T', T, { label: 'temperature' })
      const ans = t.array('ans', T.map(() => 0), { label: 'days to wait' })
      const st = t.stack('st', 'waiting days (day:temp)')
      const stIdx: number[] = []
      t.step('init', 'Each day waits for its first warmer day. Days still waiting sit on a stack; their temperatures fall from bottom to top.', {})
      for (let i = 0; i < T.length; i++) {
        A.clear().ptr('i', i).role(i, 'active')
        ans.clear()
        st.clear()
        if (stIdx.length) A.role(stIdx[stIdx.length - 1], 'compare') // only the top is looked at
        t.step('visit', `Day ${i} is ${T[i]}°. ${stIdx.length ? `The top waiting day is day ${stIdx[stIdx.length - 1]} at ${T[stIdx[stIdx.length - 1]]}°.` : 'Nobody is waiting.'}`, { i })
        while (stIdx.length && T[i] > T[stIdx[stIdx.length - 1]]) {
          const d = stIdx.pop() as number
          st.pop()
          ans.set(d, i - d)
          ans.clear().role(d, 'found')
          A.role(d, 'done')
          t.step('pop', `${T[i]}° beats day ${d}'s ${T[d]}°: day ${d} waited ${i} − ${d} = ${i - d} day${i - d === 1 ? '' : 's'}. Pop it and look at the next.`, { i })
        }
        stIdx.push(i)
        st.push(`${i}:${T[i]}`)
        st.role(st.items.length - 1, 'compare')
        t.step('push', `Day ${i} now waits too. Everything below it on the stack is warmer.`, { i })
      }
      A.clear().ptr('i', null)
      ans.clear()
      for (const d of stIdx) ans.role(d, 'dim')
      t.step('done', `Days left on the stack never see a warmer day, so they keep 0. Each day is pushed once and popped at most once: O(n).`, {})
    }),
}

/* ───────────── Multi-source BFS on a grid: rotting fruit ───────────── */

const parseGrid = (s: string) => {
  const rows = String(s)
    .split('/')
    .map((r) => r.trim().split(/\s+/).filter(Boolean).map(Number))
    .filter((r) => r.length)
  if (!rows.length) throw new Error('Write rows like "2 1 1 / 1 1 0 / 0 1 1"')
  if (rows.length > 6 || rows.some((r) => r.length !== rows[0].length) || rows[0].length > 7) throw new Error('Use up to 6 equal rows of up to 7 cells')
  if (rows.flat().some((v) => v !== 0 && v !== 1 && v !== 2)) throw new Error('Cells are 0 (empty), 1 (fresh) or 2 (rotten)')
  return rows
}

export const intRottenBfs: Algorithm = {
  id: 'int-rotten-bfs',
  title: 'Rotting fruit: breadth-first search from many starts',
  blurb: 'Every rotten fruit starts in the queue at minute 0; the rot spreads one ring per minute.',
  legend: { found: 'rotten', new: 'rots this minute', active: 'spreading from', dim: 'empty' },
  inputs: [{ name: 'grid', label: 'Grid (rows split by /)', type: 'string', default: '2 1 1 0 / 1 1 0 1 / 0 1 1 1 / 1 0 1 2', hint: '0 empty · 1 fresh · 2 rotten' }],
  random: () => {
    const r = rint(3, 5)
    const c = rint(3, 6)
    const g = Array.from({ length: r }, () => Array.from({ length: c }, () => [0, 1, 1, 1][rint(0, 3)]))
    g[rint(0, r - 1)][rint(0, c - 1)] = 2
    return { grid: g.map((row) => row.join(' ')).join(' / ') }
  },
  code: {
    pseudo: `
function minutesToRot(g)
  q ← every rotten cell; fresh ← count of fresh     // @init
  minute ← 0
  while q not empty and fresh > 0
    minute ← minute + 1                              // @minute
    repeat size(q) times
      (r, c) ← pop(q)
      for each neighbour (x, y) that is fresh
        g[x][y] ← rotten; fresh ← fresh − 1; push(q, (x, y))   // @rot
  return fresh = 0 ? minute : −1                     // @done`,
    cpp: `
int minutesToRot(vector<vector<int>>& g) {
    int R = g.size(), C = g[0].size(), fresh = 0;
    queue<pair<int,int>> q;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (g[r][c] == 2) q.push({r, c});
        if (g[r][c] == 1) fresh++;
    }                                                        // @init
    int minute = 0, dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!q.empty() && fresh > 0) {
        minute++;                                            // @minute
        for (int s = q.size(); s > 0; s--) {
            auto [r, c] = q.front(); q.pop();
            for (int k = 0; k < 4; k++) {
                int x = r + dr[k], y = c + dc[k];
                if (x < 0 || y < 0 || x >= R || y >= C || g[x][y] != 1) continue;
                g[x][y] = 2; fresh--; q.push({x, y});        // @rot
            }
        }
    }
    return fresh == 0 ? minute : -1;                         // @done
}`,
    java: `
static int minutesToRot(int[][] g) {
    int R = g.length, C = g[0].length, fresh = 0;
    ArrayDeque<int[]> q = new ArrayDeque<>();
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (g[r][c] == 2) q.add(new int[]{r, c});
        if (g[r][c] == 1) fresh++;
    }                                                        // @init
    int minute = 0; int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    while (!q.isEmpty() && fresh > 0) {
        minute++;                                            // @minute
        for (int s = q.size(); s > 0; s--) {
            int[] p = q.poll();
            for (int k = 0; k < 4; k++) {
                int x = p[0] + dr[k], y = p[1] + dc[k];
                if (x < 0 || y < 0 || x >= R || y >= C || g[x][y] != 1) continue;
                g[x][y] = 2; fresh--; q.add(new int[]{x, y});   // @rot
            }
        }
    }
    return fresh == 0 ? minute : -1;                         // @done
}`,
    python: `
from collections import deque
def minutes_to_rot(g):
    R, C = len(g), len(g[0])
    q = deque((r, c) for r in range(R) for c in range(C) if g[r][c] == 2)
    fresh = sum(row.count(1) for row in g)              # @init
    minute = 0
    while q and fresh:
        minute += 1                                     # @minute
        for _ in range(len(q)):
            r, c = q.popleft()
            for x, y in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
                if 0 <= x < R and 0 <= y < C and g[x][y] == 1:
                    g[x][y] = 2; fresh -= 1; q.append((x, y))   # @rot
    return minute if fresh == 0 else -1                 # @done`,
    js: `
function minutesToRot(g) {
  const R = g.length, C = g[0].length;
  let q = [], fresh = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (g[r][c] === 2) q.push([r, c]);
    if (g[r][c] === 1) fresh++;
  }                                                          // @init
  let minute = 0;
  while (q.length && fresh > 0) {
    minute++;                                                // @minute
    const next = [];
    for (const [r, c] of q)
      for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
        if (x >= 0 && y >= 0 && x < R && y < C && g[x][y] === 1) {
          g[x][y] = 2; fresh--; next.push([x, y]);           // @rot
        }
    q = next;
  }
  return fresh === 0 ? minute : -1;                          // @done
}`,
    c: `
int minutes_to_rot(int R, int C, int g[R][C]) {
    int qr[R * C], qc[R * C], head = 0, tail = 0, fresh = 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (g[r][c] == 2) { qr[tail] = r; qc[tail++] = c; }
        if (g[r][c] == 1) fresh++;
    }                                                        // @init
    int minute = 0, dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (head < tail && fresh > 0) {
        minute++;                                            // @minute
        for (int end = tail; head < end; head++)
            for (int k = 0; k < 4; k++) {
                int x = qr[head] + dr[k], y = qc[head] + dc[k];
                if (x < 0 || y < 0 || x >= R || y >= C || g[x][y] != 1) continue;
                g[x][y] = 2; fresh--; qr[tail] = x; qc[tail++] = y;   // @rot
            }
    }
    return fresh == 0 ? minute : -1;                         // @done
}`,
  },
  run: ({ grid }) =>
    trace((t) => {
      const g = parseGrid(String(grid))
      const R = g.length
      const C = g[0].length
      const shown: Scalar[][] = g.map((row) => row.map((v) => (v === 0 ? '' : v === 1 ? 'fresh' : '0')))
      const G = t.grid('g', shown, { label: 'minute each cell rots', rowLabels: g.map((_, r) => `r${r}`), colLabels: g[0].map((_, c) => `c${c}`) })
      let q: [number, number][] = []
      let fresh = 0
      for (let r = 0; r < R; r++)
        for (let c = 0; c < C; c++) {
          if (g[r][c] === 2) {
            q.push([r, c])
            G.role(r, c, 'found')
          }
          if (g[r][c] === 1) fresh++
          if (g[r][c] === 0) G.role(r, c, 'dim')
        }
      t.step('init', `${q.length} rotten to start, ${fresh} fresh. All rotten cells go in the queue together: they spread at the same time.`, { minute: 0, fresh })
      let minute = 0
      while (q.length && fresh > 0) {
        minute++
        G.keep('found', 'dim')
        t.step('minute', `Minute ${minute}: every cell that rotted last minute spreads to its fresh neighbours.`, { minute, fresh })
        const next: [number, number][] = []
        for (const [r, c] of q)
          for (const [x, y] of [
            [r + 1, c],
            [r - 1, c],
            [r, c + 1],
            [r, c - 1],
          ])
            if (x >= 0 && y >= 0 && x < R && y < C && g[x][y] === 1) {
              g[x][y] = 2
              fresh--
              next.push([x, y])
              G.set(x, y, minute)
              G.role(r, c, 'compare').role(x, y, 'active') // one spreader, one newly rotten cell
              t.step('rot', `(${r}, ${c}) rots its neighbour (${x}, ${y}) at minute ${minute}. ${fresh} fresh left.`, { minute, fresh })
              G.role(r, c, 'found').role(x, y, 'found')
            }
        for (const [x, y] of next) G.role(x, y, 'found')
        q = next
      }
      G.keep('found', 'dim')
      t.step('done', fresh === 0 ? `Everything is rotten after ${minute} minute${minute === 1 ? '' : 's'}: that is the answer.` : `The queue is empty but ${fresh} fresh fruit can never be reached: the answer is −1.`, { minute, fresh })
    }),
}

/* ───────────── Trapping rain water: two pointers and the lower wall ───────────── */

export const intTrap: Algorithm = {
  id: 'int-trap',
  title: 'Trapping rain water with two pointers',
  blurb: 'Water above a bar is set by the lower of the tallest walls on its two sides. Move the side whose wall is lower.',
  legend: { active: 'bar being settled', best: 'tallest wall so far', write: 'water added' },
  inputs: [{ name: 'h', label: 'Heights', type: 'array', default: '0 2 0 3 1 0 1 3 2 1 2 1', maxLen: 14 }],
  random: () => ({ h: list(rarr(rint(8, 13), 0, 6)) }),
  code: {
    pseudo: `
function trap(h)
  L ← 0; R ← n − 1; lmax ← 0; rmax ← 0; water ← 0      // @init
  while L < R
    if h[L] < h[R]                                    // the left wall is the lower one
      lmax ← max(lmax, h[L]); water += lmax − h[L]; L ← L + 1     // @left
    else
      rmax ← max(rmax, h[R]); water += rmax − h[R]; R ← R − 1     // @right
  return water                                        // @done`,
    cpp: `
long long trap(const vector<int>& h) {
    int L = 0, R = (int)h.size() - 1, lmax = 0, rmax = 0;
    long long water = 0;                                         // @init
    while (L < R) {
        if (h[L] < h[R]) { lmax = max(lmax, h[L]); water += lmax - h[L]; L++; }   // @left
        else { rmax = max(rmax, h[R]); water += rmax - h[R]; R--; }              // @right
    }
    return water;                                                // @done
}`,
    java: `
static long trap(int[] h) {
    int L = 0, R = h.length - 1, lmax = 0, rmax = 0;
    long water = 0;                                              // @init
    while (L < R) {
        if (h[L] < h[R]) { lmax = Math.max(lmax, h[L]); water += lmax - h[L]; L++; }   // @left
        else { rmax = Math.max(rmax, h[R]); water += rmax - h[R]; R--; }              // @right
    }
    return water;                                                // @done
}`,
    python: `
def trap(h):
    L, R, lmax, rmax, water = 0, len(h) - 1, 0, 0, 0     # @init
    while L < R:
        if h[L] < h[R]:
            lmax = max(lmax, h[L]); water += lmax - h[L]; L += 1   # @left
        else:
            rmax = max(rmax, h[R]); water += rmax - h[R]; R -= 1   # @right
    return water                                         # @done`,
    js: `
function trap(h) {
  let L = 0, R = h.length - 1, lmax = 0, rmax = 0, water = 0;    // @init
  while (L < R) {
    if (h[L] < h[R]) { lmax = Math.max(lmax, h[L]); water += lmax - h[L]; L++; }   // @left
    else { rmax = Math.max(rmax, h[R]); water += rmax - h[R]; R--; }              // @right
  }
  return water;                                                  // @done
}`,
    c: `
long long trap(const int *h, int n) {
    int L = 0, R = n - 1, lmax = 0, rmax = 0;
    long long water = 0;                                         // @init
    while (L < R) {
        if (h[L] < h[R]) { if (h[L] > lmax) lmax = h[L]; water += lmax - h[L]; L++; }   // @left
        else { if (h[R] > rmax) rmax = h[R]; water += rmax - h[R]; R--; }              // @right
    }
    return water;                                                // @done
}`,
  },
  run: ({ h }) =>
    trace((t) => {
      const H = checkArray(h, 'Heights', 1, 14, 0, 20)
      const A = t.array('h', H, { label: 'heights', bars: true })
      const W = t.array('w', H.map(() => 0), { label: 'water above each bar' })
      let L = 0
      let R = H.length - 1
      let lmax = 0
      let rmax = 0
      let water = 0
      A.ptr('L', L).ptr('R', R)
      t.step('init', 'Two pointers at the ends. Water above a bar is (lower of the tallest walls on each side) − its height.', { lmax, rmax, water })
      while (L < R) {
        A.clear().ptr('L', L).ptr('R', R)
        W.clear()
        if (H[L] < H[R]) {
          lmax = Math.max(lmax, H[L])
          const add = lmax - H[L]
          water += add
          W.set(L, add)
          W.role(L, 'found')
          A.role(L, 'active').role(R, 'best')
          t.step('left', `h[L] = ${H[L]} < h[R] = ${H[R]}: the right side has a wall at least ${H[R]}, so the left wall decides. Water here = ${lmax} − ${H[L]} = ${add}.`, { lmax, rmax, water })
          L++
        } else {
          rmax = Math.max(rmax, H[R])
          const add = rmax - H[R]
          water += add
          W.set(R, add)
          W.role(R, 'found')
          A.role(R, 'active').role(L, 'best')
          t.step('right', `h[R] = ${H[R]} ≤ h[L] = ${H[L]}: the left side has a wall at least ${H[L]}, so the right wall decides. Water here = ${rmax} − ${H[R]} = ${add}.`, { lmax, rmax, water })
          R--
        }
      }
      A.clear().ptr('L', null).ptr('R', null)
      W.clear()
      t.step('done', `Total water: ${water}. Each bar was settled once, so O(n) time and O(1) extra space.`, { water })
    }),
}

/* ───────────── Meeting rooms: a sweep over start and end events ───────────── */

export const intRoomsSweep: Algorithm = {
  id: 'int-rooms-sweep',
  title: 'How many rooms? Sweep over the events',
  blurb: 'Split each meeting into a start (+1) and an end (−1), sort, and keep a running count.',
  legend: { active: 'event now', done: 'processed', found: 'busiest moment' },
  inputs: [{ name: 'iv', label: 'Meetings as start end pairs', type: 'array', default: '9 12 10 11 11 13 12 14 9 10', maxLen: 14 }],
  random: () => {
    const k = rint(3, 6)
    const out: number[] = []
    for (let i = 0; i < k; i++) {
      const s = rint(8, 16)
      out.push(s, s + rint(1, 3))
    }
    return { iv: list(out) }
  },
  code: {
    pseudo: `
function rooms(meetings)
  events ← for each (s, e): (s, +1) and (e, −1)
  sort events by time; at equal times, ends first     // @init
  cur ← 0; best ← 0
  for (time, d) in events
    cur ← cur + d                                     // @start,end
    best ← max(best, cur)                             // @best
  return best                                         // @done`,
    cpp: `
int rooms(const vector<pair<int,int>>& m) {
    vector<pair<int,int>> ev;
    for (auto [s, e] : m) { ev.push_back({s, +1}); ev.push_back({e, -1}); }
    sort(ev.begin(), ev.end());               // (t, -1) sorts before (t, +1)    @init
    int cur = 0, best = 0;
    for (auto [t, d] : ev) {
        cur += d;                                            // @start,end
        best = max(best, cur);                               // @best
    }
    return best;                                             // @done
}`,
    java: `
static int rooms(int[][] m) {
    int[][] ev = new int[2 * m.length][];
    for (int i = 0; i < m.length; i++) { ev[2 * i] = new int[]{m[i][0], 1}; ev[2 * i + 1] = new int[]{m[i][1], -1}; }
    Arrays.sort(ev, (x, y) -> x[0] != y[0] ? x[0] - y[0] : x[1] - y[1]);   // @init
    int cur = 0, best = 0;
    for (int[] e : ev) {
        cur += e[1];                                         // @start,end
        best = Math.max(best, cur);                          // @best
    }
    return best;                                             // @done
}`,
    python: `
def rooms(m):
    ev = sorted([(s, 1) for s, e in m] + [(e, -1) for s, e in m])   # @init
    cur = best = 0
    for t, d in ev:
        cur += d                              # @start,end
        best = max(best, cur)                 # @best
    return best                               # @done`,
    js: `
function rooms(m) {
  const ev = [];
  for (const [s, e] of m) ev.push([s, 1], [e, -1]);
  ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]);             // @init
  let cur = 0, best = 0;
  for (const [, d] of ev) {
    cur += d;                                                // @start,end
    best = Math.max(best, cur);                              // @best
  }
  return best;                                               // @done
}`,
    c: `
static int cmp(const void *a, const void *b) {
    const int *x = a, *y = b;
    return x[0] != y[0] ? x[0] - y[0] : x[1] - y[1];
}
int rooms(int (*m)[2], int k) {
    int (*ev)[2] = malloc(2 * k * sizeof *ev);
    for (int i = 0; i < k; i++) { ev[2*i][0] = m[i][0]; ev[2*i][1] = 1; ev[2*i+1][0] = m[i][1]; ev[2*i+1][1] = -1; }
    qsort(ev, 2 * k, sizeof *ev, cmp);                       // @init
    int cur = 0, best = 0;
    for (int i = 0; i < 2 * k; i++) {
        cur += ev[i][1];                                     // @start,end
        if (cur > best) best = cur;                          // @best
    }
    free(ev);
    return best;                                             // @done
}`,
  },
  run: ({ iv }) =>
    trace((t) => {
      const v = checkArray(iv, 'Meetings', 2, 14, 0, 99)
      if (v.length % 2) throw new Error('Give start and end in pairs')
      const ms: [number, number][] = []
      for (let i = 0; i < v.length; i += 2) {
        if (v[i] >= v[i + 1]) throw new Error('Each meeting must end after it starts')
        ms.push([v[i], v[i + 1]])
      }
      const ev = ms.flatMap(([s, e]) => [
        [s, 1],
        [e, -1],
      ]).sort((x, y) => x[0] - y[0] || x[1] - y[1])
      const E = t.array('ev', ev.map(([tm, d]) => `${tm}${d > 0 ? '+' : '−'}`), { label: 'events (time, + start, − end)' })
      const meter = t.meter('rooms', 'rooms in use', [{ label: 'meetings', value: ms.length }])
      meter.role = 'done' // a quiet gauge: the event row carries the step
      t.step('init', `${ms.length} meetings become ${ev.length} events, sorted by time. At the same time an end comes first: a room freed at 11 can host a meeting starting at 11.`, { cur: 0, best: 0 })
      let cur = 0
      let best = 0
      let bi = -1
      ev.forEach(([tm, d], i) => {
        cur += d
        meter.value = cur
        E.clear()
        for (let j = 0; j < i; j++) E.role(j, 'done')
        if (bi >= 0) E.role(bi, 'found')
        E.ptr('now', i).role(i, 'active')
        t.step(d > 0 ? 'start' : 'end', d > 0 ? `At ${tm} a meeting starts: ${cur} room${cur === 1 ? '' : 's'} in use.` : `At ${tm} a meeting ends: ${cur} room${cur === 1 ? '' : 's'} in use.`, { cur, best })
        if (cur > best) {
          best = cur
          bi = i
          E.role(i, 'found')
          t.step('best', `${cur} at once is the most so far: we need at least ${cur} rooms.`, { cur, best })
        }
      })
      E.clear().ptr('now', null)
      if (bi >= 0) E.role(bi, 'found')
      t.step('done', `The busiest moment needs ${best} rooms, so ${best} is the answer. Sorting costs O(n log n); the sweep is O(n).`, { best })
    }),
}

/* ───────────── Binary search on the answer: the slowest speed that still finishes ───────────── */

export const intBinaryAnswer: Algorithm = {
  id: 'int-binary-answer',
  title: 'Binary search on the answer',
  blurb: 'If speed s finishes in time, every faster speed does too. That yes/no flips once, so halve the range of speeds.',
  legend: { window: 'speeds still possible', active: 'speed tried', found: 'answer', compare: 'hours this pile takes' },
  inputs: [
    { name: 'piles', label: 'Pile sizes', type: 'array', default: '3 6 7 11', maxLen: 8 },
    { name: 'h', label: 'Hours available', type: 'number', default: '8', min: 1, max: 60 },
  ],
  random: () => {
    const p = rarr(rint(3, 6), 1, 24)
    return { piles: list(p), h: String(rint(p.length, p.length * 3)) }
  },
  code: {
    pseudo: `
function slowest(piles, h)
  lo ← 1; hi ← max(piles)                    // @init
  while lo < hi
    mid ← (lo + hi) / 2                      // @mid
    hours ← Σ ceil(p / mid)
    if hours ≤ h: hi ← mid                   // @ok
    else lo ← mid + 1                        // @no
  return lo                                  // @done`,
    cpp: `
int slowest(const vector<int>& piles, long long h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());   // @init
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;                           // @mid
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) hi = mid;                               // @ok
        else lo = mid + 1;                                      // @no
    }
    return lo;                                                  // @done
}`,
    java: `
static int slowest(int[] piles, long h) {
    int lo = 1, hi = Arrays.stream(piles).max().getAsInt();    // @init
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;                           // @mid
        long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) hi = mid;                               // @ok
        else lo = mid + 1;                                      // @no
    }
    return lo;                                                  // @done
}`,
    python: `
def slowest(piles, h):
    lo, hi = 1, max(piles)                      # @init
    while lo < hi:
        mid = (lo + hi) // 2                    # @mid
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h: hi = mid                 # @ok
        else: lo = mid + 1                      # @no
    return lo                                   # @done`,
    js: `
function slowest(piles, h) {
  let lo = 1, hi = Math.max(...piles);                         // @init
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);                     // @mid
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / mid);
    if (hours <= h) hi = mid;                                  // @ok
    else lo = mid + 1;                                         // @no
  }
  return lo;                                                   // @done
}`,
    c: `
int slowest(const int *piles, int n, long long h) {
    int lo = 1, hi = 0;
    for (int i = 0; i < n; i++) if (piles[i] > hi) hi = piles[i];   // @init
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;                           // @mid
        long long hours = 0;
        for (int i = 0; i < n; i++) hours += (piles[i] + mid - 1) / mid;
        if (hours <= h) hi = mid;                               // @ok
        else lo = mid + 1;                                      // @no
    }
    return lo;                                                  // @done
}`,
  },
  run: ({ piles, h }) =>
    trace((t) => {
      const P = checkArray(piles, 'Pile sizes', 1, 8, 1, 30)
      const H = clampInt(h, 1, 60, 'Hours')
      if (H < P.length) throw new Error(`Each pile takes at least an hour, so give at least ${P.length} hours`)
      const max = Math.max(...P)
      const S = t.array('speeds', Array.from({ length: max }, (_, i) => i + 1), { label: 'speeds to choose from', dense: true })
      t.array('piles', P, { label: 'piles' })
      const hrs = t.array('hours', P.map(() => '·'), { label: 'hours at this speed' })
      let lo = 1
      let hi = max
      S.range([{ from: lo - 1, to: hi - 1, role: 'window', label: 'possible' }])
      t.step('init', `Speed ${max} finishes every pile in an hour each, so the answer is between 1 and ${max}. If a speed works, every faster one works too.`, { lo, hi, h: H })
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2)
        let hours = 0
        P.forEach((p, i) => {
          const k = Math.ceil(p / mid)
          hours += k
          hrs.set(i, k)
        })
        S.clear().range([{ from: lo - 1, to: hi - 1, role: 'window', label: 'possible' }]).ptr('mid', mid - 1).role(mid - 1, 'active')
        hrs.clear()
        hrs.range([{ from: 0, to: P.length - 1, role: 'window', label: 'hours' }])
        t.step('mid', `Try speed ${mid}: the piles take ${P.map((p) => Math.ceil(p / mid)).join(' + ')} = ${hours} hours.`, { lo, hi, mid, hours, h: H })
        if (hours <= H) {
          hi = mid
          S.clear().range([{ from: lo - 1, to: hi - 1, role: 'window', label: 'possible' }]).ptr('mid', null)
          t.step('ok', `${hours} ≤ ${H}: speed ${mid} works. Maybe slower works too, so keep ${lo} to ${mid}.`, { lo, hi, mid, hours, h: H })
        } else {
          lo = mid + 1
          S.clear().range([{ from: lo - 1, to: hi - 1, role: 'window', label: 'possible' }]).ptr('mid', null)
          t.step('no', `${hours} > ${H}: too slow, and so is anything slower. Keep ${lo} to ${hi}.`, { lo, hi, mid, hours, h: H })
        }
      }
      S.clear().range([]).role(lo - 1, 'found').ptr('answer', lo - 1)
      hrs.clear()
      t.step('done', `The range is one speed wide: ${lo} is the slowest speed that finishes within ${H} hours. About log₂(${max}) tries instead of ${max}.`, { answer: lo })
    }),
}

export const algorithms3: Algorithm[] = [intWindowVsPrefix, intMockTemps, intRottenBfs, intTrap, intRoomsSweep, intBinaryAnswer]
