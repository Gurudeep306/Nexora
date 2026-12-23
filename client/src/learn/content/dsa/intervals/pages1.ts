import type { Page } from '../../../types'

/* Intervals, lessons 1–3: merging, inserting and intersecting, and the greedy choices that sort by end. */

export const merging: Page = {
  id: 'merging',
  title: 'Sort by start, then merge',
  summary: 'Overlapping intervals only ever overlap their neighbours once the list is sorted by start. One pass then merges them all.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A calendar shows busy times 1–3, 2–6, 8–10 and 9–12. When are you really busy? Merge what overlaps: **1–6 and 8–12**. Interviews ask this in many costumes, and one idea solves them all.`,
    },
    {
      t: 'md',
      md: `An interval [s, e] covers every point from s to e. Two intervals [a, b] and [c, d] **overlap** when each starts before the other ends: **a ≤ d and c ≤ b**. In this lesson both ends count, so [1, 3] and [3, 5] touch and merge into [1, 5].`,
    },
    {
      t: 'viz',
      algo: 'iv-merge',
      caption: 'After sorting, an interval can only overlap the block just before it. Pause and predict where the block ends.',
      ask: [{ at: 'extend', nth: 2, q: 'iv-q-merge-end' }],
    },
    {
      t: 'idea',
      md: '**Sort by start.** Keep one growing block. If the next start is ≤ the block\'s end, stretch the end to the larger of the two ends; otherwise close the block and start a new one.',
      points: ['Sorting: O(n log n); the walk: O(n)', 'Take max of the ends: [1, 10] swallows [2, 3]', 'Merged blocks come out sorted and apart'],
    },
    {
      t: 'code',
      title: 'Merge intervals',
      code: {
        cpp: `vector<array<int,2>> merge(vector<array<int,2>> v) {
    sort(v.begin(), v.end());                 // by start, then end
    vector<array<int,2>> out;
    for (auto& iv : v) {
        if (!out.empty() && iv[0] <= out.back()[1])
            out.back()[1] = max(out.back()[1], iv[1]);
        else
            out.push_back(iv);
    }
    return out;
}`,
        java: `static List<int[]> merge(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[0], y[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] iv : v) {
        if (!out.isEmpty() && iv[0] <= out.get(out.size() - 1)[1]) {
            int[] last = out.get(out.size() - 1);
            last[1] = Math.max(last[1], iv[1]);
        } else {
            out.add(new int[]{iv[0], iv[1]});
        }
    }
    return out;
}`,
        python: `def merge(v):
    v.sort()
    out = []
    for s, e in v:
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out`,
        js: `function merge(v) {
  v.sort((x, y) => x[0] - y[0]);
  const out = [];
  for (const [s, e] of v) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}`,
        c: `int by_start(const void *p, const void *q) {
    const int *x = p, *y = q;
    return (x[0] > y[0]) - (x[0] < y[0]);
}
/* v has n rows of {start, end}; out gets the merged rows; returns how many */
int merge(int (*v)[2], int n, int (*out)[2]) {
    qsort(v, n, sizeof v[0], by_start);
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (k > 0 && v[i][0] <= out[k - 1][1]) {
            if (v[i][1] > out[k - 1][1]) out[k - 1][1] = v[i][1];
        } else {
            out[k][0] = v[i][0]; out[k][1] = v[i][1]; k++;
        }
    }
    return k;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Taking the new end instead of the larger end',
      md: 'Writing **block.end = e** breaks on [1, 10], [2, 3]: the block would shrink to [1, 3]. Always take **max(block.end, e)**.',
    },
    {
      t: 'md',
      md: `Sorting also answers **"is any interval inside another?"** Sort by start, and on equal starts put the **longer one first**. Then an interval is covered exactly when its end is at most the farthest end seen so far.`,
    },
    {
      t: 'viz',
      algo: 'iv-covered',
      caption: 'The farthest end so far decides everything. Pause and predict whether the next interval is covered.',
      ask: [{ at: 'keep', nth: 2, q: 'iv-q-covered-next' }],
    },
    {
      t: 'deeper',
      title: 'Why sorting is enough',
      blocks: [
        {
          t: 'md',
          md: `Suppose intervals X and Z overlap and Y sits between them in start order. Then Y starts no later than Z, and Z starts no later than X ends. So Y also starts before X ends: Y overlaps X too. Overlaps never skip over an interval, so comparing each one with the current block is enough.`,
        },
      ],
    },
    { t: 'check', ids: ['iv-q-overlap-rule', 'iv-q-merge-result', 'iv-q-merge-count', 'iv-q-merge-max', 'iv-q-touch', 'iv-q-merge-fill', 'iv-q-covered-count'] },
  ],
}

export const insert: Page = {
  id: 'insert',
  title: 'Insert, remove and intersect',
  summary: 'When a list is already sorted and has no overlaps, one pass with pointers inserts a new interval, cuts one out, or finds the common time of two lists. No sorting needed.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Your calendar is already clean: sorted, no overlaps. A new meeting arrives. Sorting again would cost O(n log n), but the list is in order already, so a **single pass** can place it.`,
    },
    {
      t: 'md',
      md: `Walk the list in three parts. Intervals that **end before** the new one starts stay as they are. Intervals that **overlap** it get swallowed: the new interval stretches to cover them. The rest come after, unchanged.`,
    },
    {
      t: 'viz',
      algo: 'iv-insert',
      caption: 'Three loops, one pass. Pause and predict the new interval after the next swallow.',
      ask: [{ at: 'absorb', nth: 2, q: 'iv-q-insert-end' }],
    },
    {
      t: 'code',
      title: 'Insert into a sorted, clean list',
      code: {
        cpp: `vector<array<int,2>> insert(const vector<array<int,2>>& v, int s, int e) {
    vector<array<int,2>> out;
    size_t i = 0;
    while (i < v.size() && v[i][1] < s) out.push_back(v[i++]);
    while (i < v.size() && v[i][0] <= e) {
        s = min(s, v[i][0]); e = max(e, v[i][1]); i++;
    }
    out.push_back({s, e});
    while (i < v.size()) out.push_back(v[i++]);
    return out;
}`,
        java: `static List<int[]> insert(int[][] v, int s, int e) {
    List<int[]> out = new ArrayList<>();
    int i = 0;
    while (i < v.length && v[i][1] < s) out.add(v[i++]);
    while (i < v.length && v[i][0] <= e) {
        s = Math.min(s, v[i][0]); e = Math.max(e, v[i][1]); i++;
    }
    out.add(new int[]{s, e});
    while (i < v.length) out.add(v[i++]);
    return out;
}`,
        python: `def insert(v, s, e):
    out, i = [], 0
    while i < len(v) and v[i][1] < s:
        out.append(v[i]); i += 1
    while i < len(v) and v[i][0] <= e:
        s, e = min(s, v[i][0]), max(e, v[i][1]); i += 1
    out.append([s, e])
    return out + v[i:]`,
        js: `function insert(v, s, e) {
  const out = [];
  let i = 0;
  while (i < v.length && v[i][1] < s) out.push(v[i++]);
  while (i < v.length && v[i][0] <= e) {
    s = Math.min(s, v[i][0]); e = Math.max(e, v[i][1]); i++;
  }
  out.push([s, e]);
  while (i < v.length) out.push(v[i++]);
  return out;
}`,
        c: `int insert(int (*v)[2], int n, int s, int e, int (*out)[2]) {
    int i = 0, k = 0;
    while (i < n && v[i][1] < s) { out[k][0] = v[i][0]; out[k][1] = v[i][1]; k++; i++; }
    while (i < n && v[i][0] <= e) {
        if (v[i][0] < s) s = v[i][0];
        if (v[i][1] > e) e = v[i][1];
        i++;
    }
    out[k][0] = s; out[k][1] = e; k++;
    while (i < n) { out[k][0] = v[i][0]; out[k][1] = v[i][1]; k++; i++; }
    return k;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Removing a range works the same way',
      md: 'To cut [a, b] out of a clean list, walk once. An interval that misses [a, b] stays. One that overlaps leaves at most two pieces: the part before a and the part after b.',
    },
    {
      t: 'md',
      md: `Two people send their free times, each list sorted and clean. When can they meet? Look at the **front** of both lists. Their common time is **[max of the starts, min of the ends]** if that is not empty. Then drop the interval that **ends first**: nothing later can meet it.`,
    },
    {
      t: 'viz',
      algo: 'iv-intersect',
      caption: 'Two pointers, like merging two sorted lists. Pause and predict which list moves on.',
      ask: [{ at: 'common', nth: 3, q: 'iv-q-intersect-move' }],
    },
    {
      t: 'idea',
      md: 'On a sorted, clean list, think **two pointers**, not sorting. The overlap of [a, b] and [c, d] is **[max(a, c), min(b, d)]**, and it is empty when max(a, c) > min(b, d).',
      points: ['Insert: O(n), one pass', 'Intersect two lists: O(m + n)', 'Move the pointer whose interval ends first'],
    },
    { t: 'check', ids: ['iv-q-insert-result', 'iv-q-insert-before', 'iv-q-remove', 'iv-q-intersect-formula', 'iv-q-intersect-result', 'iv-q-insert-fill', 'iv-q-intersect-why'] },
  ],
}

export const greedy: Page = {
  id: 'greedy',
  title: 'Keep the most, hit them all',
  summary: 'Two classic greedy problems, both solved by sorting by end: keep the most non-overlapping intervals, and find the fewest points that touch every interval.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `One hall, many talk requests. Which talks should you accept to hold the **most** talks? Picking the shortest talk fails, and so does picking the earliest start. The rule that always works: pick the talk that **ends first**.`,
    },
    {
      t: 'md',
      md: `From here on, meetings are **half-open**: [s, e) includes s but not e. A talk ending at 10 and one starting at 10 do not clash. Each cell on the timeline is one slot, so [3, 5) fills cells 3 and 4.`,
    },
    {
      t: 'viz',
      algo: 'iv-erase',
      caption: 'Sorted by end, each kept talk leaves the most room for the rest. Pause and predict the next talk kept.',
      ask: [{ at: 'keep', nth: 2, q: 'iv-q-erase-next' }],
    },
    {
      t: 'idea',
      md: '**Sort by end.** Keep a talk when it starts at or after the end of the last kept one. The number dropped is the fewest you must remove so that nothing overlaps.',
      points: ['Earliest end leaves the most room', 'Remove count = n − kept', 'O(n log n) for the sort'],
    },
    {
      t: 'code',
      title: 'Most non-overlapping meetings',
      code: {
        cpp: `int maxKept(vector<array<int,2>> v) {          // half-open [s, e)
    sort(v.begin(), v.end(), [](auto& x, auto& y) { return x[1] < y[1]; });
    int kept = 0;
    long long last = LLONG_MIN;
    for (auto& [s, e] : v)
        if (s >= last) { kept++; last = e; }
    return kept;
}`,
        java: `static int maxKept(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[1], y[1]));
    int kept = 0;
    long last = Long.MIN_VALUE;
    for (int[] m : v)
        if (m[0] >= last) { kept++; last = m[1]; }
    return kept;
}`,
        python: `def max_kept(v):
    v.sort(key=lambda m: m[1])
    kept, last = 0, float('-inf')
    for s, e in v:
        if s >= last:
            kept += 1
            last = e
    return kept`,
        js: `function maxKept(v) {
  v.sort((x, y) => x[1] - y[1]);
  let kept = 0, last = -Infinity;
  for (const [s, e] of v) if (s >= last) { kept++; last = e; }
  return kept;
}`,
        c: `int by_end(const void *p, const void *q) {
    const int *x = p, *y = q;
    return (x[1] > y[1]) - (x[1] < y[1]);
}
int max_kept(int (*v)[2], int n) {
    qsort(v, n, sizeof v[0], by_end);
    int kept = 0;
    long long last = LLONG_MIN;
    for (int i = 0; i < n; i++)
        if (v[i][0] >= last) { kept++; last = v[i][1]; }
    return kept;
}`,
      },
    },
    {
      t: 'derive',
      title: 'Why the earliest end is safe',
      lines: [
        { tex: '\\text{let } g \\text{ end first; take any best answer } O', why: 'compare the greedy pick with a best plan' },
        { tex: 'f = \\text{the talk in } O \\text{ that ends first},\\ \\ e_g \\le e_f', why: 'g ends no later than any talk' },
        { tex: 'O\' = O - \\{f\\} + \\{g\\}', why: 'swap f for g' },
        { tex: '\\text{every other talk in } O \\text{ starts} \\ge e_f \\ge e_g', why: 'so O′ still has no clash' },
      ],
      result: '|O\'| = |O|: some best answer starts with g, and the same argument repeats on the rest.',
    },
    {
      t: 'md',
      md: `A twin problem: balloons span [s, e] on a line (both ends count), and an arrow at x pops every balloon with s ≤ x ≤ e. Fewest arrows? Sort by end and shoot at the **end of the first balloon** not popped yet.`,
    },
    {
      t: 'viz',
      algo: 'iv-arrows',
      caption: 'Each point sits as far right as it can while still hitting its interval. Pause and predict the next point.',
      ask: [{ at: 'shoot', nth: 2, q: 'iv-q-arrows-next' }],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Same sort, different question',
      md: '"Fewest intervals to remove", "most meetings in one room", "fewest arrows" and "most non-overlapping pairs" are all this lesson. Check whether touching counts as a clash, and use ≥ or > to match.',
    },
    { t: 'check', ids: ['iv-q-greedy-rule', 'iv-q-greedy-short', 'iv-q-erase-count', 'iv-q-arrows-count', 'iv-q-half-open', 'iv-q-greedy-fill', 'iv-q-arrows-touch'] },
  ],
}
