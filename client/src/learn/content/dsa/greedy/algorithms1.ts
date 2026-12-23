import { trace, type Tracer } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Greedy, part 1: the greedy choice, exchange arguments and interval scheduling.
 */

const nums = (v: unknown) => (v as number[]).map((x) => Math.trunc(Number(x)))
const need = (ok: boolean, msg: string) => {
  if (!ok) throw new Error(msg)
}

/** A Gantt chart: one row per interval (its full name on the left), one column per time unit (just its letter in the cells). */
function gantt(t: Tracer, rows: { name: string; from: number; to: number }[], T: number, label: string) {
  const cells: Scalar[][] = rows.map((r) => Array.from({ length: T }, (_, c) => (c >= r.from && c <= r.to ? r.name.split(' ')[0] : '')))
  const g = t.grid('chart', cells, {
    label,
    rowLabels: rows.map((r) => r.name),
    colLabels: Array.from({ length: T }, (_, c) => String(c)),
  })
  const paint = (i: number, role: Parameters<typeof g.role>[2]) => {
    for (let c = rows[i].from; c <= rows[i].to; c++) g.role(i, c, role)
  }
  /** Outlines the interval's two ends: the numbers the greedy test reads (at most two compared cells). */
  const ends = (i: number) => {
    g.role(i, rows[i].from, 'compare')
    g.role(i, rows[i].to, 'compare')
  }
  return { g, paint, ends }
}

/* ───────────────────────── 1. Change with the fewest notes ───────────────────────── */

const NOTES = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1]

export const grCoins: Algorithm = {
  id: 'gr-coins',
  title: 'Change with the fewest notes',
  blurb: 'Always hand over the largest note that still fits.',
  legend: { active: 'note being tried', found: 'handed over', dim: 'too big now' },
  inputs: [{ name: 'amount', label: 'Amount (₹)', type: 'number', default: '2789', min: 1, max: 9999 }],
  random: () => ({ amount: String(rint(40, 4999)) }),
  code: {
    pseudo: `
function fewestNotes(amount)
  notes ← [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1]
  count ← 0                                      // @init
  for each note in notes
    while note ≤ amount                          // @skip
      amount ← amount − note; count ← count + 1  // @take
  return count                                   // @done`,
    cpp: `
int fewestNotes(int amount) {
    int notes[] = {2000, 500, 200, 100, 50, 20, 10, 5, 2, 1};
    int count = 0;                                   // @init
    for (int note : notes)
        while (note <= amount) {                     // @skip
            amount -= note; count++;                 // @take
        }
    return count;                                    // @done
}`,
    java: `
static int fewestNotes(int amount) {
    int[] notes = {2000, 500, 200, 100, 50, 20, 10, 5, 2, 1};
    int count = 0;                                   // @init
    for (int note : notes)
        while (note <= amount) {                     // @skip
            amount -= note; count++;                 // @take
        }
    return count;                                    // @done
}`,
    python: `
def fewest_notes(amount):
    notes = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1]
    count = 0                                  # @init
    for note in notes:
        while note <= amount:                  # @skip
            amount -= note; count += 1         # @take
    return count                               # @done`,
    js: `
function fewestNotes(amount) {
  const notes = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
  let count = 0;                                     // @init
  for (const note of notes)
    while (note <= amount) {                         // @skip
      amount -= note; count++;                       // @take
    }
  return count;                                      // @done
}`,
    c: `
int fewest_notes(int amount) {
    int notes[] = {2000, 500, 200, 100, 50, 20, 10, 5, 2, 1};
    int count = 0;                                   // @init
    for (int i = 0; i < 10; i++)
        while (notes[i] <= amount) {                 // @skip
            amount -= notes[i]; count++;             // @take
        }
    return count;                                    // @done
}`,
  },
  run: ({ amount }) =>
    trace((t) => {
      const A = Math.trunc(Number(amount))
      need(A >= 1 && A <= 9999, 'Pick an amount from 1 to 9999.')
      const arr = t.array('notes', NOTES, { label: 'notes, largest first (₹)' })
      const hand = t.array('hand', [], { label: 'handed over' })
      let left = A
      let count = 0
      t.step('init', `We owe ₹${A}. Try the notes from the largest down.`, { amount: left, count })
      for (let i = 0; i < NOTES.length && left > 0; i++) {
        const note = NOTES[i]
        while (note <= left) {
          arr.clear()
          for (let j = 0; j < i; j++) arr.role(j, 'dim')
          arr.role(i, 'found')
          left -= note
          count++
          hand.push(note)
          hand.clear().role(hand.length - 1, 'new')
          t.step('take', `₹${note} fits into ₹${left + note}, so hand it over. ₹${left} still owed.`, { amount: left, count })
        }
        if (left > 0) {
          arr.clear()
          for (let j = 0; j < i; j++) arr.role(j, 'dim')
          arr.role(i, 'active')
          hand.clear()
          t.step('skip', `₹${note} is more than the ₹${left} still owed, so move to the next smaller note.`, { amount: left, count })
        }
      }
      arr.clear()
      hand.clear()
      for (let j = 0; j < hand.length; j++) hand.role(j, 'done')
      t.step('done', `Paid in full with ${count} note${count === 1 ? '' : 's'}. For Indian notes this greedy count is always the smallest possible.`, { amount: 0, count })
    }),
}

/* ───────────────────────── 2. Cookies: smallest cookie that satisfies ───────────────────────── */

export const grCookies: Algorithm = {
  id: 'gr-cookies',
  title: 'Assign cookies: the smallest cookie that is enough',
  blurb: 'Sort both lists. Give the least greedy child the smallest cookie that satisfies them.',
  legend: { compare: 'being compared', found: 'matched', dim: 'too small, thrown away' },
  inputs: [
    { name: 'greed', label: 'Greed of each child', type: 'array', default: '5 2 8 3', maxLen: 8, min: 1, max: 20 },
    { name: 'size', label: 'Cookie sizes', type: 'array', default: '1 6 3 2 9', maxLen: 8, min: 1, max: 20 },
  ],
  random: () => ({ greed: list(rarr(rint(3, 6), 1, 10)), size: list(rarr(rint(3, 7), 1, 10)) }),
  code: {
    pseudo: `
function contentChildren(g, s)
  sort g; sort s                         // @sort
  i ← 0; j ← 0
  while i < len(g) and j < len(s)
    if s[j] ≥ g[i]                       // @cmp
      i ← i + 1                          // @match
    j ← j + 1                            // @next
  return i                               // @done`,
    cpp: `
int contentChildren(vector<int> g, vector<int> s) {
    sort(g.begin(), g.end()); sort(s.begin(), s.end());  // @sort
    size_t i = 0, j = 0;
    while (i < g.size() && j < s.size()) {
        if (s[j] >= g[i])                                // @cmp
            i++;                                         // @match
        j++;                                             // @next
    }
    return i;                                            // @done
}`,
    java: `
static int contentChildren(int[] g, int[] s) {
    Arrays.sort(g); Arrays.sort(s);                      // @sort
    int i = 0, j = 0;
    while (i < g.length && j < s.length) {
        if (s[j] >= g[i])                                // @cmp
            i++;                                         // @match
        j++;                                             // @next
    }
    return i;                                            // @done
}`,
    python: `
def content_children(g, s):
    g.sort(); s.sort()                   # @sort
    i = j = 0
    while i < len(g) and j < len(s):
        if s[j] >= g[i]:                 # @cmp
            i += 1                       # @match
        j += 1                           # @next
    return i                             # @done`,
    js: `
function contentChildren(g, s) {
  g.sort((a, b) => a - b); s.sort((a, b) => a - b);    // @sort
  let i = 0, j = 0;
  while (i < g.length && j < s.length) {
    if (s[j] >= g[i])                                  // @cmp
      i++;                                             // @match
    j++;                                               // @next
  }
  return i;                                            // @done
}`,
    c: `
int cmp(const void *a, const void *b) { return *(int *)a - *(int *)b; }
int content_children(int *g, int n, int *s, int m) {
    qsort(g, n, sizeof(int), cmp); qsort(s, m, sizeof(int), cmp);  // @sort
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (s[j] >= g[i])                                // @cmp
            i++;                                         // @match
        j++;                                             // @next
    }
    return i;                                            // @done
}`,
  },
  run: ({ greed, size }) =>
    trace((t) => {
      const g = nums(greed).sort((a, b) => a - b)
      const s = nums(size).sort((a, b) => a - b)
      need(g.length >= 1 && s.length >= 1, 'Give at least one child and one cookie.')
      need(g.length <= 8 && s.length <= 8, 'At most 8 children and 8 cookies.')
      const G = t.array('g', g, { label: 'children: greed, sorted' })
      const S = t.array('s', s, { label: 'cookies: size, sorted' })
      let i = 0
      let j = 0
      G.ptr('i', 0)
      S.ptr('j', 0)
      t.step('sort', 'Sort both lists. The least greedy child is first, the smallest cookie is first.', { i, j, happy: 0 })
      while (i < g.length && j < s.length) {
        G.role(i, 'compare')
        S.role(j, 'compare')
        t.step('cmp', `Does cookie ${s[j]} satisfy greed ${g[i]}?`, { i, j, happy: i })
        if (s[j] >= g[i]) {
          G.role(i, 'found')
          S.role(j, 'found')
          i++
          t.step('match', `Yes: ${s[j]} ≥ ${g[i - 1]}. This is the smallest cookie that works, so bigger ones stay free for greedier children.`, { i, j, happy: i })
        } else {
          S.role(j, 'dim')
          G.role(i, null)
          t.step('next', `No: ${s[j]} < ${g[i]}. Every other child is at least as greedy, so this cookie helps nobody.`, { i, j, happy: i })
        }
        j++
        G.ptr('i', i < g.length ? i : null)
        S.ptr('j', j < s.length ? j : null)
      }
      t.step('done', `${i} child${i === 1 ? ' is' : 'ren are'} happy. ${i === g.length ? 'Every child got a cookie.' : 'The cookies ran out first.'}`, { i, j, happy: i })
    }),
}

/* ───────────────────────── 3. The exchange argument, animated ───────────────────────── */

export const grExchange: Algorithm = {
  id: 'gr-exchange',
  title: 'Exchange argument: swap any long-before-short pair',
  blurb: 'Jobs run one after another; each job waits for all jobs before it. Swapping an adjacent long-then-short pair always lowers the total wait.',
  legend: { compare: 'the pair being exchanged', done: 'in final order' },
  inputs: [{ name: 'arr', label: 'Job durations (in the given order)', type: 'array', default: '6 2 8 1 4', maxLen: 7, min: 1, max: 20 }],
  random: () => ({ arr: list(rarr(rint(4, 6), 1, 12)) }),
  code: {
    pseudo: `
// total wait = sum over jobs of the time it starts
function improve(d)
  while some adjacent pair has d[k] > d[k+1]      // @find
    swap d[k], d[k+1]       // wait drops by d[k] − d[k+1]   @swap
  return d                  // sorted: shortest first      @done`,
    cpp: `
// the exchange argument as a loop: it ends in shortest-first order
long long improve(vector<long long>& d) {
    bool changed = true;
    while (changed) {
        changed = false;
        for (size_t k = 0; k + 1 < d.size(); k++)
            if (d[k] > d[k + 1]) {                       // @find
                swap(d[k], d[k + 1]); changed = true;    // @swap
            }
    }
    long long wait = 0, t = 0;
    for (long long x : d) { wait += t; t += x; }
    return wait;                                         // @done
}`,
    java: `
static long improve(long[] d) {
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int k = 0; k + 1 < d.length; k++)
            if (d[k] > d[k + 1]) {                       // @find
                long x = d[k]; d[k] = d[k + 1]; d[k + 1] = x; changed = true;  // @swap
            }
    }
    long wait = 0, t = 0;
    for (long x : d) { wait += t; t += x; }
    return wait;                                         // @done
}`,
    python: `
def improve(d):
    changed = True
    while changed:
        changed = False
        for k in range(len(d) - 1):
            if d[k] > d[k + 1]:                     # @find
                d[k], d[k + 1] = d[k + 1], d[k]     # @swap
                changed = True
    wait = t = 0
    for x in d:
        wait += t; t += x
    return wait                                    # @done`,
    js: `
function improve(d) {
  let changed = true;
  while (changed) {
    changed = false;
    for (let k = 0; k + 1 < d.length; k++)
      if (d[k] > d[k + 1]) {                             // @find
        [d[k], d[k + 1]] = [d[k + 1], d[k]]; changed = true;  // @swap
      }
  }
  let wait = 0, t = 0;
  for (const x of d) { wait += t; t += x; }
  return wait;                                           // @done
}`,
    c: `
long long improve(long long *d, int n) {
    int changed = 1;
    while (changed) {
        changed = 0;
        for (int k = 0; k + 1 < n; k++)
            if (d[k] > d[k + 1]) {                       // @find
                long long x = d[k]; d[k] = d[k + 1]; d[k + 1] = x; changed = 1;  // @swap
            }
    }
    long long wait = 0, t = 0;
    for (int k = 0; k < n; k++) { wait += t; t += d[k]; }
    return wait;                                         // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const d = nums(arr)
      need(d.length >= 2 && d.length <= 7, 'Give 2 to 7 jobs.')
      need(d.every((x) => x >= 1), 'Durations must be positive.')
      const A = t.array('d', d, { label: 'jobs in running order (duration)', bars: true })
      const wait = () => {
        let w = 0
        let s = 0
        for (const x of A.values() as number[]) {
          w += s
          s += x
        }
        return w
      }
      const start = wait()
      const m = t.meter('wait', 'total waiting time', [{ label: 'given order', value: start }])
      m.value = start
      m.role = 'done'
      t.step('find', `In this order the jobs wait ${start} time units in total. Look for a longer job right before a shorter one.`, { wait: start })
      let changed = true
      while (changed) {
        changed = false
        for (let k = 0; k + 1 < A.length; k++) {
          const a = A.get(k) as number
          const b = A.get(k + 1) as number
          if (a > b) {
            A.clear().role(k, 'compare').role(k + 1, 'compare')
            t.step('find', `${a} runs before ${b}. Swap them: ${b} starts ${a} earlier, ${a} starts ${b} later, nobody else moves.`, { wait: wait() })
            A.swap(k, k + 1)
            A.clear().role(k, 'compare').role(k + 1, 'compare')
            m.value = wait()
            t.step('swap', `The total wait drops by ${a} − ${b} = ${a - b}, to ${m.value}.`, { wait: m.value })
            changed = true
          }
        }
      }
      A.clear()
      for (let k = 0; k < A.length; k++) A.role(k, 'done')
      t.step('done', `No long-before-short pair is left, so the order is shortest first. Total wait ${m.value}, down from ${start}: no order can do better.`, { wait: m.value })
    }),
}

/* ───────────────────────── 4. Earliest deadline first ───────────────────────── */

export const grLateness: Algorithm = {
  id: 'gr-lateness',
  title: 'Earliest deadline first: the smallest maximum lateness',
  blurb: 'Run the jobs one after another, in order of deadline. Red cells run past the deadline.',
  legend: { active: 'finishes on time', removed: 'finishes late', done: 'time used' },
  inputs: [
    { name: 'dur', label: 'Durations', type: 'array', default: '3 2 1 4 3', maxLen: 6, min: 1, max: 6 },
    { name: 'due', label: 'Deadlines', type: 'array', default: '6 8 9 9 14', maxLen: 6, min: 1, max: 24 },
  ],
  random: () => {
    const n = rint(3, 5)
    return { dur: list(rarr(n, 1, 4)), due: list(rarr(n, 2, 14)) }
  },
  code: {
    pseudo: `
function maxLateness(jobs)
  sort jobs by deadline                  // @sort
  time ← 0; worst ← 0
  for each (d, due) in jobs
    time ← time + d                      // @run
    worst ← max(worst, time − due)       // @late
  return worst                           // @done`,
    cpp: `
long long maxLateness(vector<pair<long long,long long>> jobs) {  // (duration, deadline)
    sort(jobs.begin(), jobs.end(), [](auto& a, auto& b) { return a.second < b.second; });  // @sort
    long long time = 0, worst = 0;
    for (auto [d, due] : jobs) {
        time += d;                                   // @run
        worst = max(worst, time - due);              // @late
    }
    return worst;                                    // @done
}`,
    java: `
static long maxLateness(long[][] jobs) {             // {duration, deadline}
    Arrays.sort(jobs, (a, b) -> Long.compare(a[1], b[1]));  // @sort
    long time = 0, worst = 0;
    for (long[] j : jobs) {
        time += j[0];                                // @run
        worst = Math.max(worst, time - j[1]);        // @late
    }
    return worst;                                    // @done
}`,
    python: `
def max_lateness(jobs):                    # [(duration, deadline)]
    jobs.sort(key=lambda j: j[1])          # @sort
    time = worst = 0
    for d, due in jobs:
        time += d                          # @run
        worst = max(worst, time - due)     # @late
    return worst                           # @done`,
    js: `
function maxLateness(jobs) {                         // [[duration, deadline]]
  jobs.sort((a, b) => a[1] - b[1]);                  // @sort
  let time = 0, worst = 0;
  for (const [d, due] of jobs) {
    time += d;                                       // @run
    worst = Math.max(worst, time - due);             // @late
  }
  return worst;                                      // @done
}`,
    c: `
typedef struct { long long d, due; } Job;
int byDue(const void *a, const void *b) {
    long long x = ((Job *)a)->due, y = ((Job *)b)->due; return (x > y) - (x < y);
}
long long max_lateness(Job *jobs, int n) {
    qsort(jobs, n, sizeof(Job), byDue);              // @sort
    long long time = 0, worst = 0;
    for (int i = 0; i < n; i++) {
        time += jobs[i].d;                           // @run
        if (time - jobs[i].due > worst) worst = time - jobs[i].due;  // @late
    }
    return worst;                                    // @done
}`,
  },
  run: ({ dur, due }) =>
    trace((t) => {
      const d = nums(dur)
      const e = nums(due)
      need(d.length === e.length, 'Give one deadline per job.')
      need(d.length >= 1 && d.length <= 6, 'Give 1 to 6 jobs.')
      need(d.every((x) => x >= 1 && x <= 6), 'Durations go from 1 to 6.')
      const jobs = d.map((x, k) => ({ name: `J${k + 1}`, d: x, due: e[k] })).sort((a, b) => a.due - b.due)
      const T = Math.max(d.reduce((a, b) => a + b, 0), ...e.map((x) => Math.min(x, 30)))
      const rows: { name: string; from: number; to: number }[] = []
      let time = 0
      for (const j of jobs) {
        rows.push({ name: `${j.name} due ${j.due}`, from: time, to: time + j.d - 1 })
        time += j.d
      }
      const { g } = gantt(t, rows.map((r) => ({ ...r, from: 0, to: -1 })), Math.min(T, 30), 'time line (one column per time unit)')
      t.step('sort', `Sort by deadline: ${jobs.map((j) => `${j.name} (due ${j.due})`).join(', ')}.`, { time: 0, worst: 0 })
      time = 0
      let worst = 0
      jobs.forEach((j, k) => {
        for (let c = time; c < time + j.d && c < g.rows[0].length; c++) {
          g.set(k, c, j.name)
          g.role(k, c, 'done')
        }
        time += j.d
        const last = Math.min(time, g.rows[0].length) - 1
        if (last >= time - j.d) g.role(k, last, time > j.due ? 'removed' : 'active')
        t.step('run', `${j.name} runs from ${time - j.d} to ${time}.`, { time, worst })
        const late = time - j.due
        worst = Math.max(worst, late)
        t.step('late', late > 0 ? `${j.name} finishes at ${time}, ${late} after its deadline ${j.due}. Worst lateness so far: ${worst}.` : `${j.name} finishes at ${time}, on time for ${j.due}. Worst lateness so far: ${worst}.`, { time, worst })
        if (last >= time - j.d) g.role(k, last, 'done')
      })
      t.step('done', `Maximum lateness ${worst}. Any other order has an adjacent pair with deadlines out of order, and swapping it never makes things worse.`, { time, worst })
    }),
}

/* ───────────────────────── 5. Activity selection ───────────────────────── */

const LETTERS = 'ABCDEFGHIJ'

export const grActivity: Algorithm = {
  id: 'gr-activity',
  title: 'Interval scheduling: earliest finish first',
  blurb: 'Sort by finishing time. Take a meeting whenever it starts after the last one you took ends.',
  legend: { compare: 'start and end being checked', found: 'taken', dim: 'clashes, skipped' },
  inputs: [
    { name: 'start', label: 'Starts', type: 'array', default: '1 3 0 5 3 5 8 6', maxLen: 10, min: 0, max: 18 },
    { name: 'end', label: 'Ends (each after its start)', type: 'array', default: '4 5 6 7 9 9 11 10', maxLen: 10, min: 1, max: 20 },
  ],
  random: () => {
    const n = rint(5, 8)
    const s = rarr(n, 0, 12)
    return { start: list(s), end: list(s.map((x) => x + rint(1, 5))) }
  },
  code: {
    pseudo: `
function maxMeetings(iv)              // iv[k] = [start, end)
  sort iv by end                      // @sort
  count ← 0; lastEnd ← −∞
  for each [s, e] in iv
    if s ≥ lastEnd                    // @try
      count ← count + 1; lastEnd ← e  // @take
    else skip                         // @skip
  return count                        // @done`,
    cpp: `
int maxMeetings(vector<pair<int,int>> iv) {          // (start, end)
    sort(iv.begin(), iv.end(), [](auto& a, auto& b) { return a.second < b.second; });  // @sort
    int count = 0; long long lastEnd = LLONG_MIN;
    for (auto [s, e] : iv) {
        if (s >= lastEnd) {                          // @try
            count++; lastEnd = e;                    // @take
        }                                            // @skip
    }
    return count;                                    // @done
}`,
    java: `
static int maxMeetings(int[][] iv) {                 // {start, end}
    Arrays.sort(iv, (a, b) -> Integer.compare(a[1], b[1]));  // @sort
    int count = 0; long lastEnd = Long.MIN_VALUE;
    for (int[] m : iv) {
        if (m[0] >= lastEnd) {                       // @try
            count++; lastEnd = m[1];                 // @take
        }                                            // @skip
    }
    return count;                                    // @done
}`,
    python: `
def max_meetings(iv):                   # [(start, end)]
    iv.sort(key=lambda m: m[1])         # @sort
    count, last_end = 0, float('-inf')
    for s, e in iv:
        if s >= last_end:               # @try
            count += 1; last_end = e    # @take
        else: pass                      # @skip
    return count                        # @done`,
    js: `
function maxMeetings(iv) {                           // [[start, end]]
  iv.sort((a, b) => a[1] - b[1]);                    // @sort
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of iv) {
    if (s >= lastEnd) {                              // @try
      count++; lastEnd = e;                          // @take
    }                                                // @skip
  }
  return count;                                      // @done
}`,
    c: `
typedef struct { int s, e; } Iv;
int byEnd(const void *a, const void *b) { return ((Iv *)a)->e - ((Iv *)b)->e; }
int max_meetings(Iv *iv, int n) {
    qsort(iv, n, sizeof(Iv), byEnd);                 // @sort
    int count = 0; long long lastEnd = LLONG_MIN;
    for (int k = 0; k < n; k++) {
        if (iv[k].s >= lastEnd) {                    // @try
            count++; lastEnd = iv[k].e;              // @take
        }                                            // @skip
    }
    return count;                                    // @done
}`,
  },
  run: ({ start, end }) =>
    trace((t) => {
      const s = nums(start)
      const e = nums(end)
      need(s.length === e.length, 'Give one end per start.')
      need(s.length >= 1 && s.length <= 10, 'Give 1 to 10 meetings.')
      need(s.every((x, k) => x >= 0 && e[k] > x && e[k] <= 20), 'Each meeting needs 0 ≤ start < end ≤ 20.')
      const iv = s.map((x, k) => ({ name: LETTERS[k], s: x, e: e[k] })).sort((a, b) => a.e - b.e || a.s - b.s)
      const T = Math.max(...iv.map((m) => m.e))
      const { g, paint, ends } = gantt(
        t,
        iv.map((m) => ({ name: `${m.name} [${m.s},${m.e})`, from: m.s, to: m.e - 1 })),
        T,
        'meetings sorted by end; a meeting [s, e) fills columns s … e − 1',
      )
      let count = 0
      let lastEnd = -Infinity
      t.step('sort', 'Sorted by end time. The meeting that ends first leaves the most room for the rest.', { count, lastEnd: '−∞' })
      iv.forEach((m, k) => {
        g.keep('found', 'dim')
        ends(k)
        t.step('try', `${m.name} runs [${m.s}, ${m.e}). Does it start at or after ${Number.isFinite(lastEnd) ? lastEnd : '−∞'}?`, { count, lastEnd: Number.isFinite(lastEnd) ? lastEnd : '−∞' })
        if (m.s >= lastEnd) {
          count++
          lastEnd = m.e
          paint(k, 'found')
          t.step('take', `Yes. Take ${m.name}; the room is now busy until ${m.e}.`, { count, lastEnd })
        } else {
          paint(k, 'dim')
          t.step('skip', `No: ${m.name} starts at ${m.s}, before ${lastEnd}. Skip it.`, { count, lastEnd })
        }
      })
      g.keep('found', 'dim')
      t.step('done', `${count} meetings fit. At every step our last finish is no later than any other plan's, so no plan fits more.`, { count, lastEnd })
    }),
}

/* ───────────────────────── 6. Fewest arrows (stabbing points) ───────────────────────── */

export const grArrows: Algorithm = {
  id: 'gr-arrows',
  title: 'Fewest arrows: shoot at the earliest end',
  blurb: 'Every balloon is a closed range. Sort by end; when a balloon is not yet burst, shoot at its end.',
  legend: { compare: 'balloon being checked', active: 'the arrow', found: 'burst by this arrow', done: 'burst' },
  inputs: [
    { name: 'start', label: 'Starts', type: 'array', default: '1 2 7 10 3 9', maxLen: 10, min: 0, max: 18 },
    { name: 'end', label: 'Ends (≥ start)', type: 'array', default: '6 8 12 16 5 11', maxLen: 10, min: 0, max: 19 },
  ],
  random: () => {
    const n = rint(4, 8)
    const s = rarr(n, 0, 14)
    return { start: list(s), end: list(s.map((x) => x + rint(0, 5))) }
  },
  code: {
    pseudo: `
function fewestArrows(b)              // b[k] = [start, end], closed
  sort b by end                       // @sort
  arrows ← 0; x ← −∞
  for each [s, e] in b
    if s > x                          // @check
      arrows ← arrows + 1; x ← e      // @shoot
    else it is already burst          // @burst
  return arrows                       // @done`,
    cpp: `
int fewestArrows(vector<pair<long long,long long>> b) {
    sort(b.begin(), b.end(), [](auto& p, auto& q) { return p.second < q.second; });  // @sort
    int arrows = 0; long long x = LLONG_MIN;
    for (auto [s, e] : b) {
        if (s > x) {                                 // @check
            arrows++; x = e;                         // @shoot
        }                                            // @burst
    }
    return arrows;                                   // @done
}`,
    java: `
static int fewestArrows(long[][] b) {
    Arrays.sort(b, (p, q) -> Long.compare(p[1], q[1]));  // @sort
    int arrows = 0; long x = Long.MIN_VALUE;
    for (long[] p : b) {
        if (p[0] > x) {                              // @check
            arrows++; x = p[1];                      // @shoot
        }                                            // @burst
    }
    return arrows;                                   // @done
}`,
    python: `
def fewest_arrows(b):
    b.sort(key=lambda p: p[1])          # @sort
    arrows, x = 0, float('-inf')
    for s, e in b:
        if s > x:                       # @check
            arrows += 1; x = e          # @shoot
        else: pass                      # @burst
    return arrows                       # @done`,
    js: `
function fewestArrows(b) {
  b.sort((p, q) => p[1] - q[1]);                     // @sort
  let arrows = 0, x = -Infinity;
  for (const [s, e] of b) {
    if (s > x) {                                     // @check
      arrows++; x = e;                               // @shoot
    }                                                // @burst
  }
  return arrows;                                     // @done
}`,
    c: `
typedef struct { long long s, e; } Ball;
int byEnd(const void *a, const void *b) {
    long long x = ((Ball *)a)->e, y = ((Ball *)b)->e; return (x > y) - (x < y);
}
int fewest_arrows(Ball *b, int n) {
    qsort(b, n, sizeof(Ball), byEnd);                // @sort
    int arrows = 0; long long x = LLONG_MIN;
    for (int k = 0; k < n; k++) {
        if (b[k].s > x) {                            // @check
            arrows++; x = b[k].e;                    // @shoot
        }                                            // @burst
    }
    return arrows;                                   // @done
}`,
  },
  run: ({ start, end }) =>
    trace((t) => {
      const s = nums(start)
      const e = nums(end)
      need(s.length === e.length, 'Give one end per start.')
      need(s.length >= 1 && s.length <= 10, 'Give 1 to 10 balloons.')
      need(s.every((x, k) => x >= 0 && e[k] >= x && e[k] <= 19), 'Each balloon needs 0 ≤ start ≤ end ≤ 19.')
      const b = s.map((x, k) => ({ name: LETTERS[k], s: x, e: e[k] })).sort((p, q) => p.e - q.e || p.s - q.s)
      const T = Math.max(...b.map((m) => m.e)) + 1
      const { g, paint, ends } = gantt(t, b.map((m) => ({ name: `${m.name} [${m.s},${m.e}]`, from: m.s, to: m.e })), T, 'balloons sorted by end; column x is the point x')
      let arrows = 0
      let x = -Infinity
      t.step('sort', 'Sorted by end. The first balloon must be hit somewhere in its range; its end hits the most others.', { arrows, x: '−∞' })
      b.forEach((m, k) => {
        if (g.roles[`${k},${m.s}`] !== 'done') ends(k)
        t.step('check', `${m.name} spans [${m.s}, ${m.e}]. Is it already burst by the arrow at ${Number.isFinite(x) ? x : '−∞'}?`, { arrows, x: Number.isFinite(x) ? x : '−∞' })
        if (m.s > x) {
          arrows++
          x = m.e
          g.keep('done')
          b.forEach((o, j) => {
            if (j >= k && o.s <= x && x <= o.e && g.roles[`${j},${o.s}`] !== 'done') {
              paint(j, 'found')
            }
          })
          g.role(k, x, 'active')
          t.step('shoot', `No, so shoot arrow ${arrows} at x = ${x}, the end of ${m.name}. Every marked balloon contains ${x} and bursts.`, { arrows, x })
          b.forEach((_, j) => {
            if (Object.entries(g.roles).some(([key, r]) => key.startsWith(`${j},`) && (r === 'active' || r === 'found'))) paint(j, 'done')
          })
        } else {
          t.step('burst', `Yes: ${m.s} ≤ ${x} ≤ ${m.e}, so ${m.name} burst already.`, { arrows, x })
        }
      })
      t.step('done', `${arrows} arrow${arrows === 1 ? '' : 's'}. The balloons that triggered a shot do not overlap each other, so at least that many are needed.`, { arrows, x })
    }),
}

/* ───────────────────────── 7. Cover a segment with the fewest intervals ───────────────────────── */

export const grCover: Algorithm = {
  id: 'gr-cover',
  title: 'Cover [0, T] with the fewest clips',
  blurb: 'Among the clips that start where the covered part ends, take the one that reaches farthest.',
  legend: { compare: 'reaches farthest', found: 'chosen', dim: 'starts too late for now', done: 'covered' },
  inputs: [
    { name: 'start', label: 'Clip starts', type: 'array', default: '0 4 1 2 5 8 6', maxLen: 10, min: 0, max: 18 },
    { name: 'end', label: 'Clip ends', type: 'array', default: '2 7 4 6 9 10 8', maxLen: 10, min: 1, max: 20 },
    { name: 'T', label: 'Length T', type: 'number', default: '10', min: 1, max: 20 },
  ],
  random: () => {
    const n = rint(5, 8)
    const s = rarr(n, 0, 9)
    return { start: list(s), end: list(s.map((x) => x + rint(1, 5))), T: '10' }
  },
  code: {
    pseudo: `
function fewestClips(clips, T)
  sort clips by start                          // @sort
  covered ← 0; used ← 0; k ← 0
  while covered < T
    best ← covered
    while k < n and clips[k].start ≤ covered   // @scan
      best ← max(best, clips[k].end); k ← k + 1
    if best = covered: return −1               // @stuck
    covered ← best; used ← used + 1            // @take
  return used                                  // @done`,
    cpp: `
int fewestClips(vector<pair<int,int>> c, int T) {
    sort(c.begin(), c.end());                            // @sort
    int covered = 0, used = 0; size_t k = 0;
    while (covered < T) {
        int best = covered;
        while (k < c.size() && c[k].first <= covered)    // @scan
            best = max(best, c[k++].second);
        if (best == covered) return -1;                  // @stuck
        covered = best; used++;                          // @take
    }
    return used;                                         // @done
}`,
    java: `
static int fewestClips(int[][] c, int T) {
    Arrays.sort(c, (a, b) -> Integer.compare(a[0], b[0]));  // @sort
    int covered = 0, used = 0, k = 0;
    while (covered < T) {
        int best = covered;
        while (k < c.length && c[k][0] <= covered)       // @scan
            best = Math.max(best, c[k++][1]);
        if (best == covered) return -1;                  // @stuck
        covered = best; used++;                          // @take
    }
    return used;                                         // @done
}`,
    python: `
def fewest_clips(c, T):
    c.sort()                                   # @sort
    covered = used = k = 0
    while covered < T:
        best = covered
        while k < len(c) and c[k][0] <= covered:   # @scan
            best = max(best, c[k][1]); k += 1
        if best == covered: return -1          # @stuck
        covered = best; used += 1              # @take
    return used                                # @done`,
    js: `
function fewestClips(c, T) {
  c.sort((a, b) => a[0] - b[0]);                     // @sort
  let covered = 0, used = 0, k = 0;
  while (covered < T) {
    let best = covered;
    while (k < c.length && c[k][0] <= covered)       // @scan
      best = Math.max(best, c[k++][1]);
    if (best === covered) return -1;                 // @stuck
    covered = best; used++;                          // @take
  }
  return used;                                       // @done
}`,
    c: `
typedef struct { int s, e; } Clip;
int byStart(const void *a, const void *b) { return ((Clip *)a)->s - ((Clip *)b)->s; }
int fewest_clips(Clip *c, int n, int T) {
    qsort(c, n, sizeof(Clip), byStart);              // @sort
    int covered = 0, used = 0, k = 0;
    while (covered < T) {
        int best = covered;
        while (k < n && c[k].s <= covered) {         // @scan
            if (c[k].e > best) best = c[k].e; k++;
        }
        if (best == covered) return -1;              // @stuck
        covered = best; used++;                      // @take
    }
    return used;                                     // @done
}`,
  },
  run: ({ start, end, T }) =>
    trace((t) => {
      const s = nums(start)
      const e = nums(end)
      const L = Math.trunc(Number(T))
      need(s.length === e.length, 'Give one end per start.')
      need(s.length >= 1 && s.length <= 10, 'Give 1 to 10 clips.')
      need(L >= 1 && L <= 20, 'T goes from 1 to 20.')
      need(s.every((x, k) => x >= 0 && e[k] > x && e[k] <= 20), 'Each clip needs 0 ≤ start < end ≤ 20.')
      const c = s.map((x, k) => ({ name: LETTERS[k], s: x, e: e[k] })).sort((a, b) => a.s - b.s || b.e - a.e)
      const W = Math.max(L, ...c.map((m) => m.e))
      const { g, paint, ends } = gantt(t, c.map((m) => ({ name: `${m.name} [${m.s},${m.e}]`, from: m.s, to: m.e - 1 })), W, 'clips sorted by start; column x is the piece from x to x + 1')
      const line = t.array('cov', Array.from({ length: L }, () => '·'), { label: `the segment [0, ${L}]`, dense: true })
      let covered = 0
      let used = 0
      let k = 0
      t.step('sort', `Sort the clips by start. We must cover 0 to ${L}; nothing is covered yet.`, { covered, used })
      while (covered < L) {
        let best = covered
        let bestK = -1
        g.keep('found')
        while (k < c.length && c[k].s <= covered) {
          if (c[k].e > best) {
            best = c[k].e
            bestK = k
          }
          k++
        }
        if (bestK >= 0) ends(bestK)
        for (let j = k; j < c.length; j++) if (c[j].s > covered) paint(j, 'dim')
        t.step('scan', `Clips starting at or before ${covered} can extend the cover. The farthest one reaches ${best}.`, { covered, used, best })
        if (best === covered) {
          t.step('stuck', `No clip starts at or before ${covered} and goes past it, so the point ${covered} can never be crossed.`, { covered, used: -1 })
          return
        }
        g.keep('found')
        paint(bestK, 'found')
        for (let x = covered; x < Math.min(best, L); x++) {
          line.set(x, '■')
          line.role(x, 'done')
        }
        covered = best
        used++
        t.step('take', `Take ${c[bestK].name}: covered up to ${Math.min(covered, L)} with ${used} clip${used === 1 ? '' : 's'}.`, { covered, used, best })
      }
      g.keep('found')
      t.step('done', `All of [0, ${L}] is covered with ${used} clips. Reaching farthest never hurts: whatever the next clip could be, ours covers at least as much.`, { covered, used })
    }),
}

/* ───────────────────────── 8. Job sequencing with deadlines ───────────────────────── */

export const grJobSeq: Algorithm = {
  id: 'gr-job-seq',
  title: 'Job sequencing: richest job first, latest free slot',
  blurb: 'Each job takes one hour and pays only if done by its deadline. Take jobs by profit; put each in the latest free hour it can use.',
  legend: { active: 'job being placed', found: 'placed', removed: 'no free hour, dropped', compare: 'its deadline and the hour checked' },
  inputs: [
    { name: 'due', label: 'Deadlines (hours)', type: 'array', default: '2 1 2 1 3 3', maxLen: 8, min: 1, max: 6 },
    { name: 'profit', label: 'Profits', type: 'array', default: '100 19 27 25 15 40', maxLen: 8, min: 1, max: 999 },
  ],
  random: () => {
    const n = rint(4, 7)
    return { due: list(rarr(n, 1, 4)), profit: list(rarr(n, 5, 99)) }
  },
  code: {
    pseudo: `
function maxProfit(jobs)
  sort jobs by profit, largest first           // @sort
  slot[1..D] ← empty; total ← 0
  for each (due, p) in jobs
    h ← due
    while h ≥ 1 and slot[h] is taken: h ← h − 1  // @look
    if h ≥ 1: slot[h] ← job; total ← total + p   // @place
    else drop the job                            // @drop
  return total                                   // @done`,
    cpp: `
long long maxProfit(vector<pair<int,int>> jobs, int D) {     // (deadline, profit)
    sort(jobs.begin(), jobs.end(), [](auto& a, auto& b) { return a.second > b.second; });  // @sort
    vector<bool> taken(D + 1, false); long long total = 0;
    for (auto [due, p] : jobs) {
        int h = min(due, D);
        while (h >= 1 && taken[h]) h--;                      // @look
        if (h >= 1) { taken[h] = true; total += p; }         // @place
        // else: no free hour, drop the job                     @drop
    }
    return total;                                            // @done
}`,
    java: `
static long maxProfit(int[][] jobs, int D) {                 // {deadline, profit}
    Arrays.sort(jobs, (a, b) -> Integer.compare(b[1], a[1]));  // @sort
    boolean[] taken = new boolean[D + 1]; long total = 0;
    for (int[] j : jobs) {
        int h = Math.min(j[0], D);
        while (h >= 1 && taken[h]) h--;                      // @look
        if (h >= 1) { taken[h] = true; total += j[1]; }      // @place
        // else: no free hour, drop the job                     @drop
    }
    return total;                                            // @done
}`,
    python: `
def max_profit(jobs, D):                       # [(deadline, profit)]
    jobs.sort(key=lambda j: -j[1])             # @sort
    taken = [False] * (D + 1); total = 0
    for due, p in jobs:
        h = min(due, D)
        while h >= 1 and taken[h]: h -= 1      # @look
        if h >= 1: taken[h] = True; total += p # @place
        else: pass                             # @drop
    return total                               # @done`,
    js: `
function maxProfit(jobs, D) {                        // [[deadline, profit]]
  jobs.sort((a, b) => b[1] - a[1]);                  // @sort
  const taken = new Array(D + 1).fill(false); let total = 0;
  for (const [due, p] of jobs) {
    let h = Math.min(due, D);
    while (h >= 1 && taken[h]) h--;                  // @look
    if (h >= 1) { taken[h] = true; total += p; }     // @place
    // else: no free hour, drop the job                 @drop
  }
  return total;                                      // @done
}`,
    c: `
typedef struct { int due, p; } Job;
int byProfit(const void *a, const void *b) { return ((Job *)b)->p - ((Job *)a)->p; }
long long max_profit(Job *jobs, int n, int D, char *taken) {   // taken[0..D] all 0
    qsort(jobs, n, sizeof(Job), byProfit);           // @sort
    long long total = 0;
    for (int k = 0; k < n; k++) {
        int h = jobs[k].due < D ? jobs[k].due : D;
        while (h >= 1 && taken[h]) h--;              // @look
        if (h >= 1) { taken[h] = 1; total += jobs[k].p; }  // @place
        /* else: no free hour, drop the job */          // @drop
    }
    return total;                                    // @done
}`,
  },
  run: ({ due, profit }) =>
    trace((t) => {
      const d = nums(due)
      const p = nums(profit)
      need(d.length === p.length, 'Give one profit per deadline.')
      need(d.length >= 1 && d.length <= 8, 'Give 1 to 8 jobs.')
      need(d.every((x) => x >= 1 && x <= 6), 'Deadlines go from 1 to 6.')
      const jobs = d.map((x, k) => ({ name: LETTERS[k], due: x, p: p[k] })).sort((a, b) => b.p - a.p)
      const D = Math.max(...d)
      const J = t.array('jobs', jobs.map((j) => `${j.name}:${j.p}`), { label: 'jobs by profit (name:profit)' })
      const due2 = t.array('due', jobs.map((j) => j.due), { label: 'their deadlines' })
      const H = t.array('hours', Array.from({ length: D }, () => '—'), { label: `hours 1 … ${D}` })
      let total = 0
      t.step('sort', 'Sort by profit, largest first. A rich job should never lose its place to a poorer one.', { total })
      jobs.forEach((j, k) => {
        J.clear().role(k, 'active')
        due2.clear().role(k, 'compare')
        for (const key of Object.keys(H.roles)) if (H.roles[Number(key)] !== 'found') delete H.roles[Number(key)]
        let h = j.due
        while (h >= 1 && H.get(h - 1) !== '—') {
          H.role(h - 1, 'found')
          h--
        }
        if (h >= 1) H.role(h - 1, 'compare')
        t.step('look', h >= 1 ? `Job ${j.name} (due ${j.due}): the latest free hour at or before ${j.due} is hour ${h}.` : `Job ${j.name} (due ${j.due}): hours 1 … ${j.due} are all taken.`, { total })
        if (h >= 1) {
          H.set(h - 1, j.name)
          H.role(h - 1, 'found')
          total += j.p
          J.role(k, 'found')
          t.step('place', `Put ${j.name} in hour ${h}. Using the latest hour keeps earlier hours free for jobs with tighter deadlines. Total ${total}.`, { total })
        } else {
          J.role(k, 'removed')
          t.step('drop', `Drop ${j.name}: every job already placed pays at least ${j.p}.`, { total })
        }
      })
      J.clear()
      due2.clear()
      t.step('done', `Best total profit: ${total}.`, { total })
    }),
}

export const algorithms1 = [grCoins, grCookies, grExchange, grLateness, grActivity, grArrows, grCover, grJobSeq]
