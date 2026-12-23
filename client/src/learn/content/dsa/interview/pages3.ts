import type { Page } from '../../../types'

/* Interview playbook, lesson 7, the cheatsheet and the chapter test. */

export const timedMocks: Page = {
  id: 'timed-mocks',
  title: 'Timed mocks',
  summary: 'A 45-minute round, minute by minute, and how to practise one here.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A coding round gives you 45 to 60 minutes for one or two problems. Practise against a clock, or the clock will surprise you on the day.`,
    },
    {
      t: 'md',
      md: `| Minutes | Do this |
|---|---|
| 0–5 | restate, ask about limits and edges |
| 5–10 | a small example, the brute force and its cost |
| 10–20 | find the improvement, agree on it |
| 20–35 | code it, talking as you go |
| 35–45 | trace an example, edge cases, complexity |`,
    },
    {
      t: 'viz',
      algo: 'int-mock-temps',
      caption: 'A worked mock problem: for each day, how many days until a warmer one? Days wait on a stack until one beats them.',
      ask: [{ at: 'pop', nth: 1, q: 'int-q-first-pop' }],
    },
    {
      t: 'idea',
      md: '**Budget the clock: a working answer at minute 35 beats a perfect one at minute 50.**',
      points: ['Agree on the approach before coding', 'If stuck for 5 minutes, say where you are', 'Keep the last 10 minutes for testing'],
    },
    {
      t: 'md',
      md: `**Running a mock here.** Pick two problems from the timed set at the end of this page, one medium and one hard. Set a 45-minute timer, close the editorial, and talk aloud as if someone were listening. Afterwards, write one line: what slowed you down? That line is what you practise next.`,
    },
    {
      t: 'code',
      title: 'Days until a warmer day (monotonic stack)',
      code: {
        cpp: `vector<int> warmer(const vector<int>& T) {
    vector<int> ans(T.size(), 0), st;            // st: days still waiting
    for (int i = 0; i < (int)T.size(); i++) {
        while (!st.empty() && T[i] > T[st.back()]) {
            ans[st.back()] = i - st.back();
            st.pop_back();
        }
        st.push_back(i);
    }
    return ans;
}`,
        java: `static int[] warmer(int[] T) {
    int[] ans = new int[T.length];
    ArrayDeque<Integer> st = new ArrayDeque<>();  // days still waiting
    for (int i = 0; i < T.length; i++) {
        while (!st.isEmpty() && T[i] > T[st.peek()]) {
            int d = st.pop();
            ans[d] = i - d;
        }
        st.push(i);
    }
    return ans;
}`,
        python: `def warmer(T):
    ans, st = [0] * len(T), []      # st: days still waiting
    for i, t in enumerate(T):
        while st and t > T[st[-1]]:
            d = st.pop()
            ans[d] = i - d
        st.append(i)
    return ans`,
        js: `function warmer(T) {
  const ans = new Array(T.length).fill(0), st = [];   // st: days still waiting
  for (let i = 0; i < T.length; i++) {
    while (st.length && T[i] > T[st[st.length - 1]]) {
      const d = st.pop();
      ans[d] = i - d;
    }
    st.push(i);
  }
  return ans;
}`,
        c: `void warmer(const int *T, int n, int *ans) {
    int *st = malloc(n * sizeof *st), top = 0;   /* days still waiting */
    for (int i = 0; i < n; i++) ans[i] = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && T[i] > T[st[top - 1]]) {
            int d = st[--top];
            ans[d] = i - d;
        }
        st[top++] = i;
    }
    free(st);
}`,
      },
    },
    { t: 'check', ids: ['int-q-time-split', 'int-q-stuck-minutes', 'int-q-mock-review', 'int-q-stack-cost'] },
    {
      t: 'deeper',
      title: 'After the mock: turning mistakes into practice',
      blocks: [
        {
          t: 'md',
          md: `**Keep an error log.** For every problem you missed or were slow on, write three things: the clue you missed, the idea that solves it, and the bug you wrote. Read the log before every mock.

**Space the review.** Redo a missed problem after 1 day, then 3 days, then a week, without looking at your old code. Retrieval spaced over days is what turns "I understood it" into "I can do it under pressure".

**Why the stack is O(n).** Every day is pushed exactly once and popped at most once, so the inner \`while\` runs at most $n$ times over the whole loop. The answer for a day is written the moment it is popped, and a day still on the stack at the end has no warmer day.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'The routine, the clue table, the constraint table and the edge-case list on one page.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `**The routine:** understand → examples → brute force → improve → code → test. Say each step out loud.

**Improve by finding the repeated question** and answering it with a structure: a map (seen before?), a running minimum, a prefix array (range sums), a heap (k-th best), a stack (nearest bigger).`,
    },
    {
      t: 'md',
      md: `| Clue | Pattern |
|---|---|
| sorted, "smallest x that works" | binary search |
| contiguous, values ≥ 0 | sliding window |
| contiguous, negatives | prefix sums + map |
| fewest steps | BFS |
| groups, connected | DFS, union-find |
| list all | backtracking |
| count or best of choices | DP |
| nearest bigger, brackets | stack |
| k best, median | heap |`,
    },
    {
      t: 'md',
      md: `| n up to | Aim for |
|---|---|
| 10 / 20 | n! / 2ⁿ |
| 500 / 5,000 | n³ / n² |
| 10⁶ | n log n |
| larger | n, log n |

**Edges to test:** empty or one element, all equal, all negative, the largest values (use 64-bit), first and last index, no answer (print −1).`,
    },
    {
      t: 'code',
      title: 'Three templates you will use most',
      code: {
        cpp: `// 1. first x in [lo, hi] with ok(x) true
while (lo < hi) { long long mid = lo + (hi - lo) / 2; if (ok(mid)) hi = mid; else lo = mid + 1; }

// 2. sliding window: longest range that stays valid
for (int r = 0, l = 0; r < n; r++) {
    add(a[r]);
    while (!valid()) remove(a[l++]);
    best = max(best, r - l + 1);
}

// 3. BFS: fewest steps from s
vector<int> dist(n, -1); queue<int> q; dist[s] = 0; q.push(s);
while (!q.empty()) { int u = q.front(); q.pop();
    for (int v : adj[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; q.push(v); } }`,
        java: `// 1. first x in [lo, hi] with ok(x) true
while (lo < hi) { long mid = lo + (hi - lo) / 2; if (ok(mid)) hi = mid; else lo = mid + 1; }

// 2. sliding window: longest range that stays valid
for (int r = 0, l = 0; r < n; r++) {
    add(a[r]);
    while (!valid()) remove(a[l++]);
    best = Math.max(best, r - l + 1);
}

// 3. BFS: fewest steps from s
int[] dist = new int[n]; Arrays.fill(dist, -1);
ArrayDeque<Integer> q = new ArrayDeque<>(); dist[s] = 0; q.add(s);
while (!q.isEmpty()) { int u = q.poll();
    for (int v : adj.get(u)) if (dist[v] < 0) { dist[v] = dist[u] + 1; q.add(v); } }`,
        python: `# 1. first x in [lo, hi] with ok(x) true
while lo < hi:
    mid = (lo + hi) // 2
    if ok(mid): hi = mid
    else: lo = mid + 1

# 2. sliding window: longest range that stays valid
l = 0
for r in range(n):
    add(a[r])
    while not valid():
        remove(a[l]); l += 1
    best = max(best, r - l + 1)

# 3. BFS: fewest steps from s
from collections import deque
dist = [-1] * n; dist[s] = 0; q = deque([s])
while q:
    u = q.popleft()
    for v in adj[u]:
        if dist[v] < 0:
            dist[v] = dist[u] + 1; q.append(v)`,
        js: `// 1. first x in [lo, hi] with ok(x) true
while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (ok(mid)) hi = mid; else lo = mid + 1; }

// 2. sliding window: longest range that stays valid
for (let r = 0, l = 0; r < n; r++) {
  add(a[r]);
  while (!valid()) remove(a[l++]);
  best = Math.max(best, r - l + 1);
}

// 3. BFS: fewest steps from s
const dist = new Array(n).fill(-1); dist[s] = 0;
let q = [s];
while (q.length) { const next = [];
  for (const u of q) for (const v of adj[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; next.push(v); }
  q = next; }`,
        c: `/* 1. first x in [lo, hi] with ok(x) true */
while (lo < hi) { long long mid = lo + (hi - lo) / 2; if (ok(mid)) hi = mid; else lo = mid + 1; }

/* 2. sliding window: longest range that stays valid */
for (int r = 0, l = 0; r < n; r++) {
    add(a[r]);
    while (!valid()) remove_item(a[l++]);
    if (r - l + 1 > best) best = r - l + 1;
}

/* 3. BFS: fewest steps from s (adjacency in arrays) */
for (int i = 0; i < n; i++) dist[i] = -1;
int head = 0, tail = 0; dist[s] = 0; q[tail++] = s;
while (head < tail) { int u = q[head++];
    for (int k = start[u]; k < start[u + 1]; k++) { int v = to[k];
        if (dist[v] < 0) { dist[v] = dist[u] + 1; q[tail++] = v; } } }`,
      },
    },
    { t: 'check', ids: ['int-q-cheat-improve', 'int-q-cheat-n'] },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Questions from the whole chapter, mixed: the routine, patterns, testing, cost and the clock.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: `Twenty questions from every lesson of this chapter, mixed. Answer without looking back; then reread the lessons behind the ones you missed.`,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'int-q-t-first-step', 'int-q-t-clue-sorted', 'int-q-t-window-neg', 'int-q-t-fewest', 'int-q-t-n-5000',
        'int-q-t-overflow-sum', 'int-q-t-edge-order', 'int-q-t-amortised', 'int-q-t-greedy-fail', 'int-q-t-heap',
        'int-q-t-stack', 'int-q-t-dp-or-bt', 'int-q-t-bsearch-fill', 'int-q-t-talk', 'int-q-t-space',
        'int-q-t-mock-order', 'int-q-t-hash-worst', 'int-q-t-trace', 'int-q-t-match-n', 'int-q-t-stress',
      ],
    },
  ],
}
