import type { Page } from '../../../types'

/* Dynamic programming I, lessons 1–4: recursion to DP, states and transitions, memo or table, 1D DP. */

export const recursionToDp: Page = {
  id: 'recursion-to-dp',
  title: 'From recursion to DP',
  summary: 'Plain recursion repeats the same work exponentially often. Remember each answer once and it becomes linear.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'fib(n) = fib(n − 1) + fib(n − 2) is two lines of code. Computing fib(40) with it makes over 300 million calls. Why so many, when there are only 41 different answers?',
    },
    {
      t: 'viz',
      algo: 'dp1-fib-tree',
      caption: 'Faded calls redo work that some earlier call already finished.',
      ask: [{ at: 'add', nth: 1, q: 'dp1-q-fib-calls' }],
    },
    {
      t: 'md',
      md: 'The same **subproblem** (fib(2), fib(1), …) is solved again in every branch that needs it. The tree roughly doubles with each level, so the calls grow like 1.6ⁿ. Yet the answer of fib(k) never changes. Work it out once, write it down, and look it up every later time.',
    },
    {
      t: 'viz',
      algo: 'dp1-fib-memo',
      caption: 'Before working, look in the memo. After working, write the answer there.',
      ask: [{ at: 'hit', nth: 1, q: 'dp1-q-memo-calls' }],
    },
    {
      t: 'idea',
      md: '**Dynamic programming = recursion + remembering.** It applies when a problem splits into smaller problems that **overlap** (the same ones come back) and whose best answers build the best answer (**optimal substructure**).',
      points: ['Overlapping subproblems: the same call repeats', 'Optimal substructure: answers combine', 'Each distinct subproblem is solved once'],
    },
    {
      t: 'code',
      title: 'Fibonacci with a memo',
      code: {
        cpp: `vector<long long> memo(n + 1, -1);
long long fib(int k) {
    if (memo[k] != -1) return memo[k];   // asked before: look it up
    if (k < 2) return memo[k] = k;
    return memo[k] = fib(k - 1) + fib(k - 2);
}`,
        java: `long[] memo; // filled with -1
long fib(int k) {
    if (memo[k] != -1) return memo[k];   // asked before: look it up
    if (k < 2) return memo[k] = k;
    return memo[k] = fib(k - 1) + fib(k - 2);
}`,
        python: `from functools import lru_cache

@lru_cache(maxsize=None)                 # the memo, built in
def fib(k):
    if k < 2:
        return k
    return fib(k - 1) + fib(k - 2)`,
        js: `const memo = new Map();
function fib(k) {
  if (memo.has(k)) return memo.get(k);   // asked before: look it up
  const v = k < 2 ? k : fib(k - 1) + fib(k - 2);
  memo.set(k, v);
  return v;
}`,
        c: `long long memo[100];   /* every slot -1 at first */
long long fib(int k) {
    if (memo[k] != -1) return memo[k];   /* asked before: look it up */
    if (k < 2) return memo[k] = k;
    return memo[k] = fib(k - 1) + fib(k - 2);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Memoisation only helps when calls **repeat**. Merge sort also recurses, but its halves never overlap, so a memo would store answers that are never asked for again. That is divide and conquer, not DP.',
    },
    { t: 'check', ids: ['dp1-q-overlap', 'dp1-q-fib-growth', 'dp1-q-memo-cost', 'dp1-q-not-dp', 'dp1-q-memo-fill'] },
    {
      t: 'deeper',
      title: 'Why the plain recursion is exponential',
      blocks: [
        {
          t: 'md',
          md: 'Let C(n) be the calls made by fib(n). Then C(n) = 1 + C(n − 1) + C(n − 2), so C(n) grows at least as fast as fib(n) itself, which is about φⁿ / √5 with φ ≈ 1.618. fib(40) ≈ 10⁸, so over 10⁸ calls.\n\nWith a memo, each k from 0 to n is **computed** once and **looked up** at most once more (by fib(k + 2)). So there are at most 2n + 1 calls: O(n) time and O(n) memory.',
        },
        {
          t: 'md',
          md: '**DP in one sentence.** Define what a subproblem means, write how its answer comes from smaller ones, and make sure each one is solved once. The rest of this chapter is practice in finding that definition.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'fib(n), plain recursion', time: 'O(φⁿ) ≈ O(1.618ⁿ)', space: 'O(n) stack', note: 'same calls again and again' },
            { op: 'fib(n), with a memo', time: 'O(n)', space: 'O(n)', note: 'n + 1 values, each once' },
          ],
        },
      ],
    },
  ],
}

export const statesTransitions: Page = {
  id: 'states-transitions',
  title: 'States and transitions',
  summary: 'Name what one cell means, say how it comes from earlier cells, then fill them in order.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: 'You climb a staircase of n steps, 1 or 2 steps at a time. In how many different ways can you reach the top? Try n = 4 by hand before you scroll.',
    },
    {
      t: 'viz',
      algo: 'dp1-stairs',
      caption: 'Each cell adds the two cells before it: the last move was 1 step or 2 steps.',
      ask: [{ at: 'fill', nth: 3, q: 'dp1-q-stairs-next' }],
    },
    {
      t: 'md',
      md: 'Every DP solution answers four questions. **State**: what does one cell mean? Here ways[i] = ways to stand on step i. **Transition**: how does it come from smaller states? Look at the **last move**. **Base**: which cells are known? ways[0] = ways[1] = 1. **Answer**: which cell is asked for? ways[n].',
    },
    {
      t: 'idea',
      md: '**Think about the last move.** Split all ways to reach a state by their final step. Each group is a smaller state you already know.',
      points: ['State: what one cell means', 'Transition: built from the last move', 'Base cases, then the order to fill'],
    },
    {
      t: 'md',
      md: 'When cells hold **costs**, the transition takes a **minimum** instead of a sum. Each step now has a price, paid when you leave it. The cheapest way onto step i came from step i − 1 or from step i − 2, whichever is cheaper.',
    },
    {
      t: 'viz',
      algo: 'dp1-min-cost',
      caption: 'Two ways in, keep the cheaper. At the end, walk back along the cheaper choices.',
      ask: [{ at: 'pick', nth: 2, q: 'dp1-q-mincost-next' }],
    },
    {
      t: 'code',
      title: 'Count and minimise',
      code: {
        cpp: `ways[0] = ways[1] = 1;
for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (int i = 2; i <= n; i++)
    best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);`,
        java: `ways[0] = ways[1] = 1;
for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (int i = 2; i <= n; i++)
    best[i] = Math.min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);`,
        python: `ways[0] = ways[1] = 1
for i in range(2, n + 1):
    ways[i] = ways[i - 1] + ways[i - 2]

best[0] = best[1] = 0
for i in range(2, n + 1):
    best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2])`,
        js: `ways[0] = ways[1] = 1;
for (let i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (let i = 2; i <= n; i++)
  best[i] = Math.min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);`,
        c: `ways[0] = ways[1] = 1;
for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];

best[0] = best[1] = 0;
for (int i = 2; i <= n; i++) {
    int a = best[i - 1] + cost[i - 1], b = best[i - 2] + cost[i - 2];
    best[i] = a < b ? a : b;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Write the meaning of the state in one sentence before coding. Most wrong DPs come from a state that means two things, like "cost to reach i" in one line and "cost including step i" in another.',
    },
    { t: 'check', ids: ['dp1-q-state-def', 'dp1-q-stairs3', 'dp1-q-sum-or-min', 'dp1-q-dp-parts', 'dp1-q-mincost-route'] },
    {
      t: 'deeper',
      title: 'Turning a story into a recurrence',
      blocks: [
        {
          t: 'md',
          md: 'A recurrence is a promise: "if every smaller state is right, this one is right too". For counting, the groups split by the last move must be **disjoint** (no way is counted twice) and **complete** (every way is in some group). Paths ending with a 1-step and paths ending with a 2-step are clearly disjoint, so their counts add.\n\nFor minimum cost, every way in is tried, so the minimum over them is the true minimum, as long as each smaller state is itself optimal: that is optimal substructure.',
        },
        {
          t: 'md',
          md: '**Variants.** With steps of size 1, 2 or 3, add three cells. With a set S of allowed steps, ways[i] = Σ ways[i − s] for s in S. With broken steps, force those cells to 0. All are the same idea: name the state, split by the last move.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Climbing stairs', time: 'O(n)', space: 'O(n), or O(1) with two variables', note: 'ways grow like Fibonacci' },
            { op: 'Steps from a set S', time: 'O(n · |S|)', space: 'O(n)', note: 'one term per allowed step' },
          ],
        },
      ],
    },
  ],
}

export const memoVsTable: Page = {
  id: 'memo-vs-table',
  title: 'Memo or table',
  summary: 'Top-down recursion with a memo and a bottom-up loop compute the same cells; choose by order, stack depth and memory.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: 'There are two ways to fill a DP. Start at the question and recurse, remembering answers (**top-down**). Or start at the base cases and loop upward (**bottom-up**). Here are both on one problem: climb n steps taking 1, 2 or 3 at a time.',
    },
    {
      t: 'viz',
      algo: 'dp1-topdown',
      caption: 'The stack grows down to the base case; the memo fills on the way back.',
      ask: [{ at: 'hit', nth: 1, q: 'dp1-q-topdown-next' }],
    },
    {
      t: 'viz',
      algo: 'dp1-bottomup',
      caption: 'The same cells, filled left to right by a loop. No calls, no stack.',
      ask: [{ at: 'add', nth: 6, q: 'dp1-q-bottomup-next' }],
    },
    {
      t: 'md',
      md: '**Top-down** is easy to write from the recurrence and only visits states it needs, but deep recursion can overflow the stack. **Bottom-up** needs a fill order where inputs come first, but it is fast and lets you **drop old rows**. Stairs only reads the last few cells, so a few variables replace the whole table.',
    },
    {
      t: 'viz',
      algo: 'dp1-rolling',
      caption: 'Only two values are kept. Everything older is never read again.',
      ask: [{ at: 'slide', nth: 2, q: 'dp1-q-rolling-next' }],
    },
    {
      t: 'idea',
      md: '**Same states, two orders.** Top-down asks, bottom-up builds. Bottom-up can keep only the cells the next step still reads.',
      points: ['Top-down: recursion + memo, lazy', 'Bottom-up: loop in dependency order', 'Rolling: keep only what is still needed'],
    },
    {
      t: 'code',
      title: 'Bottom-up with three variables',
      code: {
        cpp: `long long a = 0, b = 0, c = 1;            // ways[k-3], ways[k-2], ways[k-1] for k = 1
for (int k = 1; k <= n; k++) {
    long long next = a + b + c;
    a = b; b = c; c = next;
}
return c;                                   // ways[n]`,
        java: `long a = 0, b = 0, c = 1;                 // ways[k-3], ways[k-2], ways[k-1] for k = 1
for (int k = 1; k <= n; k++) {
    long next = a + b + c;
    a = b; b = c; c = next;
}
return c;                                   // ways[n]`,
        python: `a, b, c = 0, 0, 1                          # ways[k-3], ways[k-2], ways[k-1] for k = 1
for _ in range(n):
    a, b, c = b, c, a + b + c
return c                                    # ways[n]`,
        js: `let a = 0, b = 0, c = 1;                   // ways[k-3], ways[k-2], ways[k-1] for k = 1
for (let k = 1; k <= n; k++) [a, b, c] = [b, c, a + b + c];
return c;                                   // ways[n]`,
        c: `long long a = 0, b = 0, c = 1;            /* ways[k-3], ways[k-2], ways[k-1] for k = 1 */
for (int k = 1; k <= n; k++) {
    long long next = a + b + c;
    a = b; b = c; c = next;
}
return c;                                   /* ways[n] */`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'In Python, recursion stops near depth 1000. For n = 10⁵ use bottom-up, or raise the limit and run in a thread with a bigger stack. In C++ and Java, deep recursion can also crash: prefer loops for long chains.',
    },
    { t: 'check', ids: ['dp1-q-order-rule', 'dp1-q-topdown-lazy', 'dp1-q-rolling-when', 'dp1-q-memo-vs-table-match', 'dp1-q-stack-depth'] },
    {
      t: 'deeper',
      title: 'The dependency graph',
      blocks: [
        {
          t: 'md',
          md: 'Draw one node per state and an arrow from each state to the states it reads. A DP works only if this graph has **no cycle**: then some order puts every state after its inputs (a topological order). Top-down finds that order automatically through recursion; bottom-up writes it as loops.\n\nIf the graph has a cycle (state A needs B and B needs A), plain DP fails: you need shortest paths or another idea.',
        },
        {
          t: 'md',
          md: '**When top-down wins.** If only a few states are reachable from the question (sparse), top-down skips the rest. Example: f(n) = f(n / 2) + f(n / 3) for n up to 10¹⁸ touches only a few thousand states, and a table of size n is impossible. Use a hash map as the memo.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Top-down (memo)', time: 'O(states × work per state)', space: 'memo + recursion depth', note: 'only reachable states' },
            { op: 'Bottom-up (table)', time: 'O(states × work per state)', space: 'table, often reducible', note: 'needs a fill order' },
          ],
        },
      ],
    },
  ],
}

export const oneDDp: Page = {
  id: 'one-d-dp',
  title: '1D DP',
  summary: 'House robber, decode ways and frog jumps: one index, a few earlier states, one line of recurrence.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: 'A row of houses holds money. You may rob any houses, but never two next to each other. Which houses give the most? Taking the richest houses greedily fails: try 2 7 9 3 1.',
    },
    {
      t: 'viz',
      algo: 'dp1-robber',
      caption: 'House i is skipped (keep the best so far) or taken (add it to the best from two back).',
      ask: [{ at: 'pick', nth: 2, q: 'dp1-q-robber-next' }],
    },
    {
      t: 'md',
      md: 'The decision about house i only depends on the best answers for the first i − 1 and i − 2 houses. That is a **1D DP**: one index, a choice at each position, and a few earlier cells. The same shape counts the ways to read a digit string as letters (A = 1 … Z = 26): the last piece is one digit or two.',
    },
    {
      t: 'viz',
      algo: 'dp1-decode',
      caption: 'Each state adds the state one back (one-digit letter) and two back (two-digit letter).',
      ask: [{ at: 'two', nth: 1, q: 'dp1-q-decode-next' }],
    },
    {
      t: 'md',
      md: 'Sometimes a state looks further back. A frog may jump up to k stones ahead, paying the height difference. The cheapest way onto stone j is the best of the last k stones plus the jump.',
    },
    {
      t: 'viz',
      algo: 'dp1-frog',
      caption: 'The shaded window is every stone that can jump here.',
      ask: [{ at: 'keep', nth: 3, q: 'dp1-q-frog-final' }],
    },
    {
      t: 'idea',
      md: '**One index, one choice.** dp[i] summarises the first i elements. The choice at i (take or skip, one digit or two, which jump) picks which earlier cells to combine.',
      points: ['Take/skip: max(dp[i − 1], dp[i − 2] + a[i])', 'Count pieces: dp[i − 1] + dp[i − 2] when valid', 'Look back k: O(n · k)'],
    },
    {
      t: 'code',
      title: 'House robber in O(1) memory',
      code: {
        cpp: `long long skip2 = 0, prev = 0;               // best for i - 2 and i - 1 houses
for (int x : money) {
    long long cur = max(prev, skip2 + x);
    skip2 = prev; prev = cur;
}
return prev;`,
        java: `long skip2 = 0, prev = 0;                    // best for i - 2 and i - 1 houses
for (int x : money) {
    long cur = Math.max(prev, skip2 + x);
    skip2 = prev; prev = cur;
}
return prev;`,
        python: `skip2 = prev = 0                             # best for i - 2 and i - 1 houses
for x in money:
    skip2, prev = prev, max(prev, skip2 + x)
return prev`,
        js: `let skip2 = 0, prev = 0;                     // best for i - 2 and i - 1 houses
for (const x of money) [skip2, prev] = [prev, Math.max(prev, skip2 + x)];
return prev;`,
        c: `long long skip2 = 0, prev = 0;               /* best for i - 2 and i - 1 houses */
for (int i = 0; i < n; i++) {
    long long cur = prev > skip2 + money[i] ? prev : skip2 + money[i];
    skip2 = prev; prev = cur;
}
return prev;`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'In decode ways, "0" alone is not a letter and "06" is not 6. Check that a one-digit piece is not 0 and a two-digit piece is from 10 to 26.',
    },
    { t: 'check', ids: ['dp1-q-robber-greedy', 'dp1-q-robber-circle', 'dp1-q-decode-zero', 'dp1-q-frog-cost', 'dp1-q-1d-match'] },
    {
      t: 'deeper',
      title: 'Variations interviewers ask',
      blocks: [
        {
          t: 'md',
          md: '**Houses in a circle.** The first and last are neighbours. Solve the line twice: once without the last house, once without the first, and take the better.\n\n**Maximum subarray as DP.** best[i] = largest sum of a subarray ending at i = a[i] + max(0, best[i − 1]). That is Kadane\'s algorithm.\n\n**Delete and earn.** Picking value v removes all v − 1 and v + 1. Group equal values into totals by value; then it is house robber over the values.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'House robber', time: 'O(n)', space: 'O(1)', note: 'two variables' },
            { op: 'Decode ways', time: 'O(n)', space: 'O(1)', note: 'two variables' },
            { op: 'Frog with k jumps', time: 'O(n · k)', space: 'O(n)', note: 'a monotone deque makes min-windows O(n)' },
          ],
        },
      ],
    },
  ],
}
