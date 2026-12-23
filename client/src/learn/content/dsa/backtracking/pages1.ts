import type { Page } from '../../../types'

/* Backtracking, lessons 1–4: the template, subsets, permutations, combinations. */

export const chooseExplore: Page = {
  id: 'choose-explore-unchoose',
  title: 'Choose, explore, un-choose',
  summary: 'The one template behind every backtracking search, and the tree it walks.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'A lock has 3 switches, each up or down. You want to list every setting. How do you make sure you list each one exactly once, and never miss one?',
    },
    {
      t: 'viz',
      algo: 'bk-binary',
      caption: 'Each node is a call. Going down makes a choice; coming back up undoes it.',
      ask: [{ at: 'leaf', nth: 1, q: 'bk-q-binary-next' }],
    },
    {
      t: 'md',
      md: 'That is **backtracking**: build an answer one choice at a time. After each choice, go deeper. When you come back, **undo** the choice and try the next one. The calls form a tree, the **search tree**: one level per decision, one leaf per complete answer.',
    },
    {
      t: 'idea',
      md: '**Choose, explore, un-choose.** Make a choice, recurse, then undo it so the next choice starts from the same state.',
      points: ['One shared path, changed and restored', 'Depth = number of decisions', 'Leaves = candidate answers'],
    },
    {
      t: 'code',
      title: 'The template',
      code: {
        cpp: `void backtrack(State& s) {
    if (isComplete(s)) { record(s); return; }
    for (auto choice : choicesFor(s)) {
        if (!allowed(s, choice)) continue;   // a rule says no
        apply(s, choice);                    // choose
        backtrack(s);                        // explore
        undo(s, choice);                     // un-choose
    }
}`,
        java: `void backtrack(State s) {
    if (isComplete(s)) { record(s); return; }
    for (Choice c : choicesFor(s)) {
        if (!allowed(s, c)) continue;        // a rule says no
        apply(s, c);                         // choose
        backtrack(s);                        // explore
        undo(s, c);                          // un-choose
    }
}`,
        python: `def backtrack(s):
    if is_complete(s):
        record(s); return
    for c in choices_for(s):
        if not allowed(s, c):
            continue                         # a rule says no
        apply(s, c)                          # choose
        backtrack(s)                         # explore
        undo(s, c)                           # un-choose`,
        js: `function backtrack(s) {
  if (isComplete(s)) { record(s); return; }
  for (const c of choicesFor(s)) {
    if (!allowed(s, c)) continue;            // a rule says no
    apply(s, c);                             // choose
    backtrack(s);                            // explore
    undo(s, c);                              // un-choose
  }
}`,
        c: `void backtrack(State *s) {
    if (is_complete(s)) { record(s); return; }
    for (int c = 0; c < num_choices(s); c++) {
        if (!allowed(s, c)) continue;        /* a rule says no */
        apply(s, c);                         /* choose */
        backtrack(s);                        /* explore */
        undo(s, c);                          /* un-choose */
    }
}`,
      },
    },
    {
      t: 'md',
      md: 'Rules make it powerful. Here no two 1s may touch. The search simply never tries a 1 after a 1, so every string below that point is never built.',
    },
    {
      t: 'viz',
      algo: 'bk-no-adjacent',
      caption: 'Faded nodes are choices refused by the rule. Their whole subtree is skipped.',
      ask: [{ at: 'skip', nth: 1, q: 'bk-q-noadj-count' }],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Forgetting the **un-choose** step is the classic bug: the path keeps old choices and later answers come out wrong. If you record an answer, record a **copy**, because the path keeps changing.',
    },
    { t: 'check', ids: ['bk-q-template-order', 'bk-q-tree-size', 'bk-q-copy-bug', 'bk-q-backtrack-vs-brute'] },
    {
      t: 'deeper',
      title: 'Counting the work in a search tree',
      blocks: [
        {
          t: 'md',
          md: 'The running time is (number of nodes) × (work per node). With b choices per level and depth d, the full tree has 1 + b + b² + … + b^d nodes, which is under 2·b^d when b ≥ 2. So all binary strings of length n cost O(2ⁿ · n) if each leaf is printed in O(n).\n\nRules shrink the tree. With no two 1s together, a string of length n ends in 0 (any valid string of length n − 1 before it) or in 01 (any valid string of length n − 2). So the count is F(n) = F(n − 1) + F(n − 2), the Fibonacci numbers, about 1.618ⁿ instead of 2ⁿ. The search visits only valid prefixes, so its cost follows the smaller count.',
        },
        {
          t: 'md',
          md: '**Backtracking vs brute force.** Brute force builds every complete candidate and then tests it. Backtracking tests **partial** candidates: as soon as a prefix breaks a rule, the whole subtree under it is dropped. Both are exhaustive; backtracking is never slower and often exponentially faster.\n\n**Recursion depth.** The call stack holds one frame per level, so depth d costs O(d) extra memory, plus the path itself.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All binary strings of length n', time: 'O(2ⁿ · n)', space: 'O(n)', note: 'n to print each leaf' },
            { op: 'No two adjacent 1s', time: 'O(F(n + 2) · n)', space: 'O(n)', note: 'F = Fibonacci, about 1.618ⁿ' },
          ],
        },
      ],
    },
  ],
}

export const subsets: Page = {
  id: 'subsets',
  title: 'Subsets',
  summary: 'Two ways to list all 2ⁿ subsets, and how to skip repeats when values repeat.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'A pizza shop has 3 toppings. A customer may pick any set of them, even none. How many different pizzas are there, and how would a program list them all?',
    },
    {
      t: 'viz',
      algo: 'bk-subsets',
      caption: 'One level per topping. Left: leave it out. Right: put it in. Each leaf is one subset.',
      ask: [{ at: 'leaf', nth: 2, q: 'bk-q-subsets-next' }],
    },
    {
      t: 'md',
      md: 'Each element is either in or out: 2 choices, n times, so **2ⁿ subsets**. The same list comes from a second shape: each call records its subset, then tries every **later** element as the next one to add. Every node is an answer, and "later only" means each subset is built in one order.',
    },
    {
      t: 'viz',
      algo: 'bk-subsets-loop',
      caption: 'Every node is recorded. The next element always comes after the last one added.',
      ask: [{ at: 'record', nth: 3, q: 'bk-q-subsets-loop' }],
    },
    {
      t: 'idea',
      md: 'A subset is a yes/no decision per element. Either branch twice per element, or loop over the next element to add from a **start** index.',
      points: ['2ⁿ subsets, O(n) to copy each', 'start index stops reordered repeats', 'Every node is an answer in the loop form'],
    },
    {
      t: 'code',
      title: 'All subsets (loop form)',
      code: {
        cpp: `void go(const vector<int>& a, int start, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);                     // every node is a subset
    for (int i = start; i < (int)a.size(); i++) {
        cur.push_back(a[i]);
        go(a, i + 1, cur, out);
        cur.pop_back();
    }
}`,
        java: `static void go(int[] a, int start, List<Integer> cur, List<List<Integer>> out) {
    out.add(new ArrayList<>(cur));          // every node is a subset
    for (int i = start; i < a.length; i++) {
        cur.add(a[i]);
        go(a, i + 1, cur, out);
        cur.remove(cur.size() - 1);
    }
}`,
        python: `def go(a, start, cur, out):
    out.append(cur[:])                      # every node is a subset
    for i in range(start, len(a)):
        cur.append(a[i])
        go(a, i + 1, cur, out)
        cur.pop()`,
        js: `function go(a, start, cur, out) {
  out.push([...cur]);                       // every node is a subset
  for (let i = start; i < a.length; i++) {
    cur.push(a[i]);
    go(a, i + 1, cur, out);
    cur.pop();
  }
}`,
        c: `void go(const int *a, int n, int start, int *cur, int len) {
    print_list(cur, len);                   /* every node is a subset */
    for (int i = start; i < n; i++) {
        cur[len] = a[i];
        go(a, n, i + 1, cur, len + 1);
    }
}`,
      },
    },
    {
      t: 'md',
      md: 'With repeated values, say 1 2 2, both 2s would give {1, 2}. **Sort first**, then in one loop skip a value equal to the one just tried at that level.',
    },
    {
      t: 'viz',
      algo: 'bk-subsets-dup',
      caption: 'A faded node is the second 2 tried at the same level: it would repeat a whole subtree.',
      ask: [{ at: 'record', nth: 2, q: 'bk-q-subsets-dup' }],
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'The skip rule is `i > start and a[i] == a[i − 1]`. It is `i > start`, not `i > 0`: deeper calls may still take the second 2 **after** the first, which is how {2, 2} is made.',
    },
    { t: 'check', ids: ['bk-q-subsets-count', 'bk-q-subsets-dup-rule', 'bk-q-bitmask', 'bk-q-subsets-fill', 'bk-q-subsets-size'] },
    {
      t: 'deeper',
      title: 'Bitmasks, and why the skip rule is exactly right',
      blocks: [
        {
          t: 'md',
          md: '**Bitmasks.** For n ≤ 20 or so, subsets are the numbers 0 … 2ⁿ − 1: bit i says whether element i is in. A loop `for mask in 0 … 2ⁿ − 1` lists them without recursion, and `mask & (1 << i)` tests membership. Backtracking wins once rules can cut subtrees early, which a plain mask loop cannot do.',
        },
        {
          t: 'md',
          md: '**Why the duplicate rule works.** Group equal values into runs. A subset is decided by **how many** copies of each value it takes. With the rule, a run of value v is only ever entered at its first copy, then (one level deeper) its second, and so on: the copies taken are always a prefix of the run. So each count 0, 1, …, r gives exactly one branch, and every distinct subset is built exactly once. The number of distinct subsets is the product of (rᵢ + 1) over the runs.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All subsets', time: 'O(2ⁿ · n)', space: 'O(n) besides the output' },
            { op: 'Distinct subsets (sorted, skip rule)', time: 'O(n log n + answers · n)', space: 'O(n)' },
          ],
        },
      ],
    },
  ],
}

export const permutations: Page = {
  id: 'permutations',
  title: 'Permutations',
  summary: 'Every order of n items: with a used[] array, by swapping in place, and without repeats.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'Three friends line up for a photo. Who stands first, second, third? Every different order is a different photo. How many photos, and how do we list them all?',
    },
    {
      t: 'viz',
      algo: 'bk-perm',
      caption: 'Each level fills one position with an element not used yet.',
      ask: [{ at: 'leaf', nth: 1, q: 'bk-q-perm-next' }],
    },
    {
      t: 'md',
      md: 'n choices for the first place, n − 1 for the next, and so on: **n! orders**. A `used[]` flag per element says what is still free. A second way needs no flags: position k swaps in each element from k onwards, recurses, then **swaps back**.',
    },
    {
      t: 'viz',
      algo: 'bk-perm-swap',
      caption: 'Cells before k are fixed. Every swap is undone on the way back.',
      ask: [{ at: 'leaf', nth: 2, q: 'bk-q-perm-swap' }],
    },
    {
      t: 'idea',
      md: 'Fill positions one at a time with any element still free, then free it again on the way back.',
      points: ['n! leaves, n levels', 'used[] or in-place swaps', 'Swap back exactly what you swapped'],
    },
    {
      t: 'code',
      title: 'All permutations (used[] form)',
      code: {
        cpp: `void go(const vector<int>& a, vector<bool>& used, vector<int>& path, vector<vector<int>>& out) {
    if (path.size() == a.size()) { out.push_back(path); return; }
    for (int i = 0; i < (int)a.size(); i++) {
        if (used[i]) continue;
        used[i] = true; path.push_back(a[i]);
        go(a, used, path, out);
        path.pop_back(); used[i] = false;
    }
}`,
        java: `static void go(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> out) {
    if (path.size() == a.length) { out.add(new ArrayList<>(path)); return; }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        used[i] = true; path.add(a[i]);
        go(a, used, path, out);
        path.remove(path.size() - 1); used[i] = false;
    }
}`,
        python: `def go(a, used, path, out):
    if len(path) == len(a):
        out.append(path[:]); return
    for i in range(len(a)):
        if used[i]:
            continue
        used[i] = True; path.append(a[i])
        go(a, used, path, out)
        path.pop(); used[i] = False`,
        js: `function go(a, used, path, out) {
  if (path.length === a.length) { out.push([...path]); return; }
  for (let i = 0; i < a.length; i++) {
    if (used[i]) continue;
    used[i] = true; path.push(a[i]);
    go(a, used, path, out);
    path.pop(); used[i] = false;
  }
}`,
        c: `void go(const int *a, int n, int *used, int *path, int len) {
    if (len == n) { print_list(path, n); return; }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = 1; path[len] = a[i];
        go(a, n, used, path, len + 1);
        used[i] = 0;
    }
}`,
      },
    },
    {
      t: 'md',
      md: 'With 1 1 2, swapping the two 1s gives the same order twice. Sort, then place a copy only if the copy before it is **already used**: copies always go down in their original order.',
    },
    {
      t: 'viz',
      algo: 'bk-perm-dup',
      caption: 'A faded node is a copy placed before its twin: it would repeat orders already made.',
      ask: [{ at: 'skip', nth: 1, q: 'bk-q-perm-dup' }],
    },
    { t: 'check', ids: ['bk-q-perm-count', 'bk-q-perm-dup-rule', 'bk-q-perm-swap-back', 'bk-q-perm-multiset'] },
    {
      t: 'deeper',
      title: 'Counting orders with repeats, and the next permutation',
      blocks: [
        {
          t: 'md',
          md: '**With repeats.** If value vᵢ appears rᵢ times, the number of distinct orders is n! / (r₁! · r₂! · …). Each distinct order corresponds to r₁! · r₂! · … orders of labelled copies, and the rule "copies in their original order" keeps exactly one of them.\n\n**Lexicographic order.** The used[] form on a sorted array produces permutations in dictionary order. The swap form does not (after 2 3 1 it gives 3 2 1, then 3 1 2).',
        },
        {
          t: 'md',
          md: '**Next permutation without recursion.** From the right, find the first i with a[i] < a[i + 1]. If none, this is the last order. Otherwise swap a[i] with the rightmost element bigger than it, then reverse a[i + 1 …]. This takes O(n) and also handles repeats. C++ has it as `std::next_permutation`.\n\n**Cost.** n! leaves, each copied in O(n): O(n · n!) time. n = 10 gives 3.6 million orders, fine; n = 13 gives 6 billion, not.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All permutations', time: 'O(n · n!)', space: 'O(n) besides the output' },
            { op: 'Distinct permutations', time: 'O(n · answers) after sorting', space: 'O(n)' },
            { op: 'Next permutation (one step)', time: 'O(n)', space: 'O(1)' },
          ],
        },
      ],
    },
  ],
}

export const combinations: Page = {
  id: 'combinations',
  title: 'Combinations and target sums',
  summary: 'Choose k of n, and pick numbers that add up to a target, with or without reuse.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'A team of 3 must be picked from 5 players. The order does not matter: Asha, Ravi, Meena is the same team as Meena, Asha, Ravi. How do we list each team exactly once?',
    },
    {
      t: 'viz',
      algo: 'bk-comb',
      caption: 'Numbers are picked in increasing order. The loop stops once too few numbers remain.',
      ask: [{ at: 'cut', nth: 1, q: 'bk-q-comb-count' }],
    },
    {
      t: 'md',
      md: 'Picking in **increasing order** builds each set once. A **bound** cuts dead branches: with `need` places left, the next pick can be at most `n − need + 1`, or the numbers run out. A target sum works the same way. Sorted candidates let the loop **break** as soon as one is too big.',
    },
    {
      t: 'viz',
      algo: 'bk-comb-sum',
      caption: 'Each node shows what is left to make. A faded node was too big, so the loop stopped there.',
      ask: [{ at: 'leaf', nth: 1, q: 'bk-q-comb-sum-other' }],
    },
    {
      t: 'idea',
      md: 'Combinations are subsets of a fixed size. Pass a **start** index so picks go in one order, and stop each loop as soon as nothing later can work.',
      points: ['Reuse allowed: recurse with i', 'Each once: recurse with i + 1', 'Sorted input lets you break, not just skip'],
    },
    {
      t: 'code',
      title: 'Combination sum (reuse allowed)',
      code: {
        cpp: `void go(const vector<int>& c, int start, int left, vector<int>& cur, vector<vector<int>>& out) {
    if (left == 0) { out.push_back(cur); return; }
    for (int i = start; i < (int)c.size() && c[i] <= left; i++) {   // c is sorted
        cur.push_back(c[i]);
        go(c, i, left - c[i], cur, out);    // i: may use c[i] again
        cur.pop_back();
    }
}`,
        java: `static void go(int[] c, int start, int left, List<Integer> cur, List<List<Integer>> out) {
    if (left == 0) { out.add(new ArrayList<>(cur)); return; }
    for (int i = start; i < c.length && c[i] <= left; i++) {   // c is sorted
        cur.add(c[i]);
        go(c, i, left - c[i], cur, out);    // i: may use c[i] again
        cur.remove(cur.size() - 1);
    }
}`,
        python: `def go(c, start, left, cur, out):      # c is sorted
    if left == 0:
        out.append(cur[:]); return
    for i in range(start, len(c)):
        if c[i] > left:
            break
        cur.append(c[i])
        go(c, i, left - c[i], cur, out)     # i: may use c[i] again
        cur.pop()`,
        js: `function go(c, start, left, cur, out) {   // c is sorted
  if (left === 0) { out.push([...cur]); return; }
  for (let i = start; i < c.length && c[i] <= left; i++) {
    cur.push(c[i]);
    go(c, i, left - c[i], cur, out);        // i: may use c[i] again
    cur.pop();
  }
}`,
        c: `void go(const int *c, int n, int start, int left, int *cur, int len) {   /* c is sorted */
    if (left == 0) { print_list(cur, len); return; }
    for (int i = start; i < n && c[i] <= left; i++) {
        cur[len] = c[i];
        go(c, n, i, left - c[i], cur, len + 1);   /* i: may use c[i] again */
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Looping from 0 instead of `start` lists 2 + 2 + 3 and 3 + 2 + 2 as different answers. The start index is what turns orders into sets.',
    },
    { t: 'check', ids: ['bk-q-comb-bound', 'bk-q-reuse-index', 'bk-q-comb-sum-count', 'bk-q-break-vs-continue'] },
    {
      t: 'deeper',
      title: 'How big are these trees?',
      blocks: [
        {
          t: 'md',
          md: '**Combinations.** There are C(n, k) = n! / (k! (n − k)!) leaves. With the bound, every node lies on a path to some leaf, so the tree has at most k · C(n, k) + 1 nodes and the whole search is O(k · C(n, k)). Without the bound, a node can start a branch that has too few numbers left, and many such dead branches appear when k is close to n.\n\n**Target sums.** With reuse, a sum of T made from candidates at least m deep goes at most T / m levels down. The number of answers can still grow exponentially in T, so these problems keep T small (LeetCode keeps it at most 40 or 500).',
        },
        {
          t: 'md',
          md: '**Counting instead of listing.** If only the **number** of combinations is asked, do not backtrack: the count of ways to make each total fills a table in O(n · T). That is the coin-change DP of the next chapter. Backtracking is for when every answer must be written out.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'C(n, k) combinations with the bound', time: 'O(k · C(n, k))', space: 'O(k)' },
            { op: 'Combination sum (listing)', time: 'exponential in T / min', space: 'O(T / min) depth' },
            { op: 'Only the count of ways', time: 'O(n · T) with DP', space: 'O(T)' },
          ],
        },
      ],
    },
  ],
}
