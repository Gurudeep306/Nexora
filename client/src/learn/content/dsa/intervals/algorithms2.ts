import { trace } from '../../../engine/tracer'
import type { Tracer, TGrid } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { LETTERS, flat, pairs, paintRow, randomIvs, show, type Iv } from './algorithms1'

/*
 * Intervals, part 2: meetings and the sweep line. Meetings are half-open,
 * [s, e): one that ends at 10 and one that starts at 10 do not clash. On the
 * timeline each cell is one slot, [c, c + 1), so a meeting covers cells s to
 * e − 1.
 */

export function meetings(v: unknown, lo = 1, hi = 8): Iv[] {
  const out = pairs(v, lo, hi)
  for (const [s, e] of out) if (s === e) throw new Error(`A meeting needs start < end (got ${s} ${e}).`)
  return out
}

export function randomMeetings(n: number, max = 15, maxLen = 5): Iv[] {
  return Array.from({ length: n }, () => {
    const s = rint(0, max - 2)
    return [s, Math.min(max, s + rint(1, maxLen))] as Iv
  })
}

/** A slot timeline: a row per meeting, cells s..e−1 hold its value. */
export function slots(t: Tracer, id: string, rows: { name: string; iv: Iv | null; v?: Scalar }[], T: number, label: string): TGrid {
  const cells: Scalar[][] = rows.map(({ name, iv, v }) => Array.from({ length: T }, (_, c) => (iv && c >= iv[0] && c < iv[1] ? (v ?? name) : null)))
  return t.grid(id, cells, {
    label,
    rowLabels: rows.map(({ name, iv }) => (iv ? `${name} ${show(iv)}` : name)),
    colLabels: Array.from({ length: T }, (_, c) => String(c)),
  })
}

/** Paint the cells of a half-open interval. */
export function paintSlots(G: TGrid, r: number, iv: Iv, role: 'done' | 'found' | 'dim' | null) {
  for (let c = iv[0]; c < iv[1]; c++) G.role(r, c, role)
}

const endOf = (v: Iv[]) => Math.max(...v.map((x) => x[1]))

/* ───────────────────────── Meeting rooms with a heap ───────────────────────── */

export const ivRooms: Algorithm = {
  id: 'iv-rooms',
  title: 'Minimum meeting rooms',
  blurb: 'Sort meetings by start. Keep, for every room, the time it becomes free. A new meeting takes the room that frees earliest if that room is already free; otherwise it needs a new room. A min-heap gives the earliest free time in O(log n).',
  legend: { active: 'the meeting being placed', compare: 'the room that frees earliest', found: 'room just opened' },
  inputs: [{ name: 'ivs', label: 'Meetings as start end pairs (end not included)', type: 'array', default: '0 5 1 3 2 7 3 6 6 9 7 10 9 12', maxLen: 16 }],
  random: () => ({ ivs: flat(randomMeetings(rint(5, 7))) }),
  code: {
    pseudo: `
sort meetings by start                                 // @sort
heap ← empty                // end times of rooms in use
for each meeting [s, e]
  if heap not empty and heap.min ≤ s:
    pop heap                // that room is free again // @reuse
  else: rooms in use grows  // open a new room         // @open
  push e
return size of heap                                    // @done`,
    cpp: `
int minRooms(vector<array<int,2>> v) {
    sort(v.begin(), v.end());                          // @sort
    priority_queue<int, vector<int>, greater<int>> heap;
    for (auto& [s, e] : v) {
        if (!heap.empty() && heap.top() <= s)
            heap.pop();                                // @reuse
        else ;                                         // @open
        heap.push(e);
    }
    return heap.size();                                // @done
}`,
    java: `
static int minRooms(int[][] v) {
    Arrays.sort(v, (x, y) -> x[0] - y[0]);             // @sort
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int[] m : v) {
        if (!heap.isEmpty() && heap.peek() <= m[0])
            heap.poll();                               // @reuse
        else { }                                       // @open
        heap.add(m[1]);
    }
    return heap.size();                                // @done
}`,
    python: `
import heapq
def min_rooms(v):
    v.sort()                                          # @sort
    heap = []
    for s, e in v:
        if heap and heap[0] <= s:
            heapq.heappop(heap)                       # @reuse
        else: pass                                    # @open
        heapq.heappush(heap, e)
    return len(heap)                                  # @done`,
    js: `
// MinHeap: any binary heap with push, pop, peek and size
function minRooms(v) {
  v.sort((x, y) => x[0] - y[0]);                       // @sort
  const heap = new MinHeap();
  for (const [s, e] of v) {
    if (heap.size && heap.peek() <= s)
      heap.pop();                                      // @reuse
    else { }                                           // @open
    heap.push(e);
  }
  return heap.size;                                    // @done
}`,
    c: `
/* heap_push / heap_pop: a binary min-heap of ints in h[0..*sz) */
int min_rooms(int (*v)[2], int n, int *h) {
    qsort(v, n, sizeof v[0], by_start);                // @sort
    int sz = 0;
    for (int i = 0; i < n; i++) {
        if (sz > 0 && h[0] <= v[i][0])
            heap_pop(h, &sz);                          // @reuse
        else ;                                         // @open
        heap_push(h, &sz, v[i][1]);
    }
    return sz;                                         // @done
}`,
  },
  run: ({ ivs }) =>
    trace((t) => {
      const v = meetings(ivs).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const T = endOf(v)
      const G = slots(t, 'tl', v.map((iv, i) => ({ name: LETTERS[i], iv, v: '·' })), T, 'meetings; a cell is one slot, and its number is the room')
      const R = t.array('rooms', [], { label: 'room i is free from time …' })
      const roomOf: number[] = []
      t.step('sort', `Sorted by start: ${v.map((iv, i) => `${LETTERS[i]} ${show(iv)}`).join(', ')}. No rooms yet.`, { rooms: 0 })
      const free: number[] = []
      for (let i = 0; i < v.length; i++) {
        const [s, e] = v[i]
        let k = -1
        for (let r = 0; r < free.length; r++) if (k < 0 || free[r] < free[k]) k = r
        G.clear()
        roomOf.forEach((_, j) => paintSlots(G, j, v[j], 'dim'))
        G.role(i, s, 'active')
        R.clear()
        if (k >= 0) R.role(k, 'compare')
        if (k >= 0 && free[k] <= s) {
          free[k] = e
          roomOf[i] = k
          for (let c = s; c < e; c++) G.set(i, c, `R${k + 1}`)
          R.set(k, e)
          t.step('reuse', `${LETTERS[i]} starts at ${s}. Room ${k + 1} frees earliest, at ${v[roomOf.findLastIndex((rm, j) => rm === k && j < i)][1]} ≤ ${s}, so ${LETTERS[i]} takes room ${k + 1}; it is now busy until ${e}.`, { rooms: free.length, earliest: free[k] })
        } else {
          free.push(e)
          roomOf[i] = free.length - 1
          for (let c = s; c < e; c++) G.set(i, c, `R${free.length}`)
          R.push(e)
          R.clear()
          if (k >= 0) R.role(k, 'compare')
          R.role(free.length - 1, 'found')
          t.step('open', k < 0 ? `${LETTERS[i]} is the first meeting: open room 1, busy until ${e}.` : `${LETTERS[i]} starts at ${s}, but even the earliest room frees only at ${free[k]} > ${s}. Every room is busy: open room ${free.length}, busy until ${e}.`, { rooms: free.length })
        }
      }
      G.clear()
      roomOf.forEach((_, j) => paintSlots(G, j, v[j], 'done'))
      R.clear()
      t.step('done', `${free.length} rooms are enough, and fewer cannot work: at some moment ${free.length} meetings run at once. O(n log n).`, { rooms: free.length })
    }),
}

/* ───────────────────────── Sweep line over events ───────────────────────── */

export const ivSweep: Algorithm = {
  id: 'iv-sweep',
  title: 'Sweep line: maximum overlap',
  blurb: 'Turn each meeting into two events: +1 at its start and −1 at its end. Sort the events by time, with ends before starts at the same time. Walk them, keeping a running count; its largest value is the maximum overlap.',
  legend: { active: 'the event being read', found: 'meetings running now', best: 'when the maximum was reached' },
  inputs: [{ name: 'ivs', label: 'Meetings as start end pairs (end not included)', type: 'array', default: '0 5 1 3 2 7 3 6 6 9 7 10', maxLen: 12 }],
  random: () => ({ ivs: flat(randomMeetings(rint(4, 6))) }),
  code: {
    pseudo: `
events ← (s, +1) and (e, −1) for every meeting
sort events by time, −1 before +1 on ties              // @sort
count ← 0; best ← 0
for each (time, d) in events
  count ← count + d                                    // @event
  best ← max(best, count)
return best                                            // @done`,
    cpp: `
int maxOverlap(const vector<array<int,2>>& v) {
    vector<pair<int,int>> ev;
    for (auto& [s, e] : v) { ev.push_back({s, +1}); ev.push_back({e, -1}); }
    sort(ev.begin(), ev.end());   // (t, -1) sorts before (t, +1)  // @sort
    int count = 0, best = 0;
    for (auto& [t, d] : ev) {
        count += d;                                    // @event
        best = max(best, count);
    }
    return best;                                       // @done
}`,
    java: `
static int maxOverlap(int[][] v) {
    int[][] ev = new int[2 * v.length][];
    for (int i = 0; i < v.length; i++) {
        ev[2 * i] = new int[]{v[i][0], +1};
        ev[2 * i + 1] = new int[]{v[i][1], -1};
    }
    Arrays.sort(ev, (x, y) -> x[0] != y[0] ? x[0] - y[0] : x[1] - y[1]);  // @sort
    int count = 0, best = 0;
    for (int[] e : ev) {
        count += e[1];                                 // @event
        best = Math.max(best, count);
    }
    return best;                                       // @done
}`,
    python: `
def max_overlap(v):
    ev = [(s, 1) for s, e in v] + [(e, -1) for s, e in v]
    ev.sort()                     # (t, -1) sorts before (t, 1)  # @sort
    count = best = 0
    for t, d in ev:
        count += d                                    # @event
        best = max(best, count)
    return best                                       # @done`,
    js: `
function maxOverlap(v) {
  const ev = [];
  for (const [s, e] of v) ev.push([s, 1], [e, -1]);
  ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]);       // @sort
  let count = 0, best = 0;
  for (const [t, d] of ev) {
    count += d;                                        // @event
    best = Math.max(best, count);
  }
  return best;                                         // @done
}`,
    c: `
/* ev[i] = {time, d}; by_time_then_d sorts -1 before +1 on ties */
int max_overlap(int (*v)[2], int n, int (*ev)[2]) {
    for (int i = 0; i < n; i++) {
        ev[2*i][0] = v[i][0]; ev[2*i][1] = 1;
        ev[2*i+1][0] = v[i][1]; ev[2*i+1][1] = -1;
    }
    qsort(ev, 2 * n, sizeof ev[0], by_time_then_d);     // @sort
    int count = 0, best = 0;
    for (int i = 0; i < 2 * n; i++) {
        count += ev[i][1];                             // @event
        if (count > best) best = count;
    }
    return best;                                       // @done
}`,
  },
  run: ({ ivs }) =>
    trace((t) => {
      const v = meetings(ivs, 1, 6).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const T = endOf(v)
      const ev: { at: number; d: number; who: number }[] = []
      v.forEach(([s, e], i) => ev.push({ at: s, d: 1, who: i }, { at: e, d: -1, who: i }))
      ev.sort((a, b) => a.at - b.at || a.d - b.d || a.who - b.who)
      const G = slots(t, 'tl', v.map((iv, i) => ({ name: LETTERS[i], iv })), T, 'meetings on the timeline')
      const E = t.array('ev', ev.map((x) => `${x.at}${x.d > 0 ? '+' : '−'}${LETTERS[x.who]}`), { label: 'events: time, start (+) or end (−), meeting' })
      t.step('sort', `${ev.length} events, sorted by time; at the same time an end (−) comes first, so a meeting that ends at ${ev.find((x) => x.d < 0)?.at ?? 0} frees its seat before one that starts then.`, { count: 0, best: 0 })
      let count = 0
      let best = 0
      let bestAt = -1
      const live = new Set<number>()
      for (let k = 0; k < ev.length; k++) {
        const { at, d, who } = ev[k]
        count += d
        if (d > 0) live.add(who)
        else live.delete(who)
        const was = best
        if (count > best) {
          best = count
          bestAt = k
        }
        G.clear()
        for (const r of live) paintSlots(G, r, v[r], 'found')
        E.clear()
        if (bestAt >= 0 && bestAt !== k) E.role(bestAt, 'best')
        E.role(k, 'active')
        E.ptr('now', k)
        const tail = count > was ? ` That is a new maximum: ${best}.` : ''
        t.step('event', d > 0 ? `Time ${at}: ${LETTERS[who]} starts, count ${count - 1} → ${count}.${tail}` : `Time ${at}: ${LETTERS[who]} ends, count ${count + 1} → ${count}.`, { time: at, count, best })
      }
      G.clear()
      E.clear()
      E.ptr('now', null)
      if (bestAt >= 0) E.role(bestAt, 'best')
      t.step('done', `The count never went above ${best}, so at most ${best} meetings overlap; that is also the number of rooms needed. Sorting is O(n log n), the sweep O(n).`, { best })
    }),
}

/* ───────────────────────── Difference array: capacity ───────────────────────── */

export const ivDiff: Algorithm = {
  id: 'iv-diff',
  title: 'Difference array: does the bus ever overflow?',
  blurb: 'Each booking puts p people on the bus from stop s and takes them off at stop e. Add p at s and subtract p at e in a difference array; its running sum is the load at every stop. Compare each load with the capacity.',
  legend: { write: 'cell being changed', active: 'stop being summed', removed: 'over capacity' },
  inputs: [
    { name: 'trips', label: 'Bookings as people from to', type: 'array', default: '2 1 5 3 3 7 1 4 8 2 6 9', maxLen: 18 },
    { name: 'cap', label: 'Capacity', type: 'number', default: '5', min: 1, max: 50 },
  ],
  random: () => {
    const n = rint(3, 5)
    const a: number[] = []
    for (let i = 0; i < n; i++) {
      const s = rint(0, 8)
      a.push(rint(1, 4), s, Math.min(10, s + rint(1, 4)))
    }
    return { trips: a.join(' '), cap: String(rint(4, 7)) }
  },
  code: {
    pseudo: `
diff ← zeros
for each booking (p, s, e)
  diff[s] += p                                         // @add
  diff[e] −= p                                         // @sub
load ← 0
for stop x from 0 upwards
  load ← load + diff[x]                                // @sum
  if load > capacity: return false                     // @over
return true                                            // @done`,
    cpp: `
bool fits(const vector<array<int,3>>& trips, int cap, int stops) {
    vector<long long> diff(stops + 1, 0);
    for (auto& [p, s, e] : trips) {
        diff[s] += p;                                  // @add
        diff[e] -= p;                                  // @sub
    }
    long long load = 0;
    for (int x = 0; x <= stops; x++) {
        load += diff[x];                               // @sum
        if (load > cap) return false;                  // @over
    }
    return true;                                       // @done
}`,
    java: `
static boolean fits(int[][] trips, int cap, int stops) {
    long[] diff = new long[stops + 1];
    for (int[] t : trips) {
        diff[t[1]] += t[0];                            // @add
        diff[t[2]] -= t[0];                            // @sub
    }
    long load = 0;
    for (int x = 0; x <= stops; x++) {
        load += diff[x];                               // @sum
        if (load > cap) return false;                  // @over
    }
    return true;                                       // @done
}`,
    python: `
def fits(trips, cap, stops):
    diff = [0] * (stops + 1)
    for p, s, e in trips:
        diff[s] += p                                  # @add
        diff[e] -= p                                  # @sub
    load = 0
    for x in range(stops + 1):
        load += diff[x]                               # @sum
        if load > cap: return False                   # @over
    return True                                       # @done`,
    js: `
function fits(trips, cap, stops) {
  const diff = new Array(stops + 1).fill(0);
  for (const [p, s, e] of trips) {
    diff[s] += p;                                      // @add
    diff[e] -= p;                                      // @sub
  }
  let load = 0;
  for (let x = 0; x <= stops; x++) {
    load += diff[x];                                   // @sum
    if (load > cap) return false;                      // @over
  }
  return true;                                         // @done
}`,
    c: `
int fits(int (*trips)[3], int n, int cap, int stops, long long *diff) {
    for (int x = 0; x <= stops; x++) diff[x] = 0;
    for (int i = 0; i < n; i++) {
        diff[trips[i][1]] += trips[i][0];              // @add
        diff[trips[i][2]] -= trips[i][0];              // @sub
    }
    long long load = 0;
    for (int x = 0; x <= stops; x++) {
        load += diff[x];                               // @sum
        if (load > cap) return 0;                      // @over
    }
    return 1;                                          // @done
}`,
  },
  run: ({ trips, cap }) =>
    trace((t) => {
      const a = trips as number[]
      const C = Number(cap)
      if (!Array.isArray(a) || a.length % 3 !== 0 || a.length < 3 || a.length > 18) throw new Error('Give 1 to 6 bookings as: people from to.')
      if (!Number.isInteger(C) || C < 1 || C > 50) throw new Error('Capacity must be 1 to 50.')
      const tr: [number, number, number][] = []
      for (let i = 0; i < a.length; i += 3) {
        const [p, s, e] = [a[i], a[i + 1], a[i + 2]]
        if (![p, s, e].every(Number.isInteger) || p < 1 || p > 20 || s < 0 || e > 10 || s >= e) throw new Error('Each booking: 1–20 people, stops 0 to 10, from < to.')
        tr.push([p, s, e])
      }
      const S = Math.max(...tr.map((x) => x[2]))
      const D = t.array('diff', Array.from({ length: S + 1 }, () => 0), { label: 'diff (index = stop)' })
      const L = t.array('load', Array.from({ length: S + 1 }, () => null as Scalar), { label: 'load = running sum of diff' })
      const diff = Array.from({ length: S + 1 }, () => 0)
      tr.forEach(([p, s, e], i) => {
        diff[s] += p
        D.clear()
        D.set(s, diff[s])
        D.role(s, 'write')
        D.range([{ from: s, to: e - 1, role: 'window', label: `booking ${i + 1}` }])
        t.step('add', `Booking ${i + 1}: ${p} ${p === 1 ? 'person boards' : 'people board'} at stop ${s}. diff[${s}] += ${p}.`, { booking: i + 1 })
        diff[e] -= p
        D.clear()
        D.set(e, diff[e])
        D.role(e, 'write')
        D.range([{ from: s, to: e - 1, role: 'window', label: `booking ${i + 1}` }])
        t.step('sub', `…and get off at stop ${e}, so they are not on board from ${e} on. diff[${e}] −= ${p}. Two cells changed, however long the trip.`, { booking: i + 1 })
      })
      D.clear()
      D.range([])
      let load = 0
      for (let x = 0; x <= S; x++) {
        load += diff[x]
        L.set(x, load)
        L.clear()
        for (let y = 0; y < x; y++) L.role(y, 'done')
        D.clear()
        D.ptr('x', x)
        if (load > C) {
          L.role(x, 'removed')
          t.step('over', `Stop ${x}: load = ${load - diff[x]} + (${diff[x]}) = ${load} > capacity ${C}. The bus overflows here: answer false.`, { stop: x, load, cap: C })
          return
        }
        L.role(x, 'active')
        t.step('sum', `Stop ${x}: load = ${load - diff[x]} + (${diff[x]}) = ${load} ≤ ${C}.`, { stop: x, load, cap: C })
      }
      L.clear()
      for (let y = 0; y <= S; y++) L.role(y, 'done')
      D.ptr('x', null)
      t.step('done', `The load never passes ${C}: every booking fits. O(n + stops) instead of O(n × trip length).`, { cap: C })
    }),
}

/* ───────────────────────── Erase overlaps: keep the most ───────────────────────── */

export const ivErase: Algorithm = {
  id: 'iv-erase',
  title: 'Keep the most meetings (sort by end)',
  blurb: 'To keep as many non-overlapping meetings as possible, sort by end time and greedily keep every meeting that starts after the last kept one ends. The one that ends first leaves the most room for the rest.',
  legend: { active: 'the meeting being read', done: 'kept', dim: 'dropped' },
  inputs: [{ name: 'ivs', label: 'Meetings as start end pairs (end not included)', type: 'array', default: '1 4 3 5 0 6 5 7 3 9 5 9 6 10 8 11 8 12 2 13 12 14', maxLen: 22 }],
  random: () => ({ ivs: flat(randomMeetings(rint(5, 8), 15, 6)) }),
  code: {
    pseudo: `
sort meetings by end                                   // @sort
last ← −∞; kept ← 0
for each [s, e]
  if s ≥ last: keep it; last ← e; kept++               // @keep
  else: drop it (it overlaps the last kept one)        // @drop
return kept      // n − kept meetings had to go        // @done`,
    cpp: `
int maxKept(vector<array<int,2>> v) {
    sort(v.begin(), v.end(), [](auto& x, auto& y) { return x[1] < y[1]; });  // @sort
    int last = INT_MIN, kept = 0;
    for (auto& [s, e] : v) {
        if (s >= last) { last = e; kept++; }           // @keep
        else ;                                         // @drop
    }
    return kept;                                       // @done
}`,
    java: `
static int maxKept(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[1], y[1]));  // @sort
    int last = Integer.MIN_VALUE, kept = 0;
    for (int[] m : v) {
        if (m[0] >= last) { last = m[1]; kept++; }     // @keep
        else { }                                       // @drop
    }
    return kept;                                       // @done
}`,
    python: `
def max_kept(v):
    v.sort(key=lambda m: m[1])                        # @sort
    last, kept = float('-inf'), 0
    for s, e in v:
        if s >= last: last = e; kept += 1             # @keep
        else: pass                                    # @drop
    return kept                                       # @done`,
    js: `
function maxKept(v) {
  v.sort((x, y) => x[1] - y[1]);                       // @sort
  let last = -Infinity, kept = 0;
  for (const [s, e] of v) {
    if (s >= last) { last = e; kept++; }               // @keep
    else { }                                           // @drop
  }
  return kept;                                         // @done
}`,
    c: `
int max_kept(int (*v)[2], int n) {
    qsort(v, n, sizeof v[0], by_end);                  // @sort
    int last = INT_MIN, kept = 0;
    for (int i = 0; i < n; i++) {
        if (v[i][0] >= last) { last = v[i][1]; kept++; }  // @keep
        else ;                                         // @drop
    }
    return kept;                                       // @done
}`,
  },
  run: ({ ivs }) =>
    trace((t) => {
      const v = meetings(ivs, 1, 11).sort((a, b) => a[1] - b[1] || a[0] - b[0])
      const T = endOf(v)
      const G = slots(t, 'tl', v.map((iv, i) => ({ name: LETTERS[i], iv })), T, 'meetings, sorted by end')
      t.step('sort', `Sorted by end: ${v.map(show).join(', ')}.`, { kept: 0 })
      let last = -1
      const st: ('done' | 'dim')[] = []
      for (let i = 0; i < v.length; i++) {
        const [s, e] = v[i]
        G.clear()
        st.forEach((x, r) => paintSlots(G, r, v[r], x))
        G.role(i, s, 'active')
        if (s >= last) {
          const was = last
          st.push('done')
          last = e
          t.step('keep', was < 0 ? `${LETTERS[i]} ${show(v[i])} ends first of all: keep it. The next kept meeting must start at ${e} or later.` : `${LETTERS[i]} starts at ${s} ≥ ${was}, when the last kept meeting ends: keep it. Now nothing may start before ${e}.`, { last, kept: st.filter((x) => x === 'done').length })
        } else {
          st.push('dim')
          t.step('drop', `${LETTERS[i]} starts at ${s} < ${last}: it overlaps the last kept meeting. Drop it.`, { last, kept: st.filter((x) => x === 'done').length })
        }
      }
      G.clear()
      st.forEach((x, r) => paintSlots(G, r, v[r], x))
      const kept = st.filter((x) => x === 'done').length
      t.step('done', `${kept} meetings kept; the fewest to remove is ${v.length - kept}. O(n log n).`, { kept, removed: v.length - kept })
    }),
}

/* ───────────────────────── Fewest arrows (stabbing points) ───────────────────────── */

export const ivArrows: Algorithm = {
  id: 'iv-arrows',
  title: 'Fewest points that hit every interval',
  blurb: 'Sort by end. Put a point at the end of the first interval: it hits everything that starts at or before it. Skip those, and put the next point at the end of the first interval it missed.',
  legend: { active: 'the interval being read', found: 'hit by the newest point', done: 'hit earlier' },
  inputs: [{ name: 'ivs', label: 'Intervals (closed: both ends included)', type: 'array', default: '10 15 2 8 1 6 7 12 13 14 3 4', maxLen: 16 }],
  random: () => ({ ivs: flat(randomIvs(rint(4, 7), 15, 5)) }),
  code: {
    pseudo: `
sort intervals by end                                  // @sort
point ← −∞; points ← 0
for each [s, e]
  if s ≤ point: already hit                            // @hit
  else: point ← e; points++                            // @shoot
return points                                          // @done`,
    cpp: `
int minPoints(vector<array<int,2>> v) {
    sort(v.begin(), v.end(), [](auto& x, auto& y) { return x[1] < y[1]; });  // @sort
    long long point = LLONG_MIN; int points = 0;
    for (auto& [s, e] : v) {
        if (s <= point) continue;                      // @hit
        point = e; points++;                           // @shoot
    }
    return points;                                     // @done
}`,
    java: `
static int minPoints(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[1], y[1]));  // @sort
    long point = Long.MIN_VALUE; int points = 0;
    for (int[] iv : v) {
        if (iv[0] <= point) continue;                  // @hit
        point = iv[1]; points++;                       // @shoot
    }
    return points;                                     // @done
}`,
    python: `
def min_points(v):
    v.sort(key=lambda x: x[1])                        # @sort
    point, points = float('-inf'), 0
    for s, e in v:
        if s <= point: continue                       # @hit
        point = e; points += 1                        # @shoot
    return points                                     # @done`,
    js: `
function minPoints(v) {
  v.sort((x, y) => x[1] - y[1]);                       // @sort
  let point = -Infinity, points = 0;
  for (const [s, e] of v) {
    if (s <= point) continue;                          // @hit
    point = e; points++;                               // @shoot
  }
  return points;                                       // @done
}`,
    c: `
int min_points(int (*v)[2], int n) {
    qsort(v, n, sizeof v[0], by_end);                  // @sort
    long long point = LLONG_MIN; int points = 0;
    for (int i = 0; i < n; i++) {
        if (v[i][0] <= point) continue;                // @hit
        point = v[i][1]; points++;                     // @shoot
    }
    return points;                                     // @done
}`,
  },
  run: ({ ivs }) =>
    trace((t) => {
      const v = pairs(ivs).sort((a, b) => a[1] - b[1] || a[0] - b[0])
      const T = endOf(v)
      const rows = v.map((iv, i) => ({ name: LETTERS[i], iv: iv as Iv | null })).concat([{ name: 'points', iv: null }])
      const cells: Scalar[][] = rows.map(({ name, iv }) => Array.from({ length: T + 1 }, (_, c) => (iv && c >= iv[0] && c <= iv[1] ? name : null)))
      const G = t.grid('tl', cells, {
        label: 'intervals, sorted by end (both ends included)',
        rowLabels: rows.map(({ name, iv }) => (iv ? `${name} ${show(iv)}` : name)),
        colLabels: Array.from({ length: T + 1 }, (_, c) => String(c)),
      })
      const P = v.length
      t.step('sort', `Sorted by end: ${v.map(show).join(', ')}. The interval that ends first must be hit somewhere; its end is the best place, since it reaches the most others.`, { points: 0 })
      let point = -1
      let group = -1
      const owner: number[] = []
      for (let i = 0; i < v.length; i++) {
        const [s, e] = v[i]
        const shot = s > point
        const prev = point
        if (shot) {
          point = e
          group++
          G.set(P, e, '↑')
        }
        owner.push(group)
        G.clear()
        owner.forEach((g, r) => paintRow(G, r, v[r], g === group ? 'found' : 'done'))
        G.role(i, s, 'active')
        if (shot) t.step('shoot', prev < 0 ? `${LETTERS[i]} ${show(v[i])} ends first. Put point 1 at its end, ${e}.` : `${LETTERS[i]} ${show(v[i])} starts at ${s} > ${prev}, the last point: not hit yet. Put point ${group + 1} at its end, ${e}.`, { point, points: group + 1 })
        else t.step('hit', `${LETTERS[i]} ${show(v[i])} starts at ${s} ≤ ${point}, and it ends at ${e} ≥ ${point}: the point at ${point} already hits it.`, { point, points: group + 1 })
      }
      G.clear()
      owner.forEach((_, r) => paintRow(G, r, v[r], 'done'))
      t.step('done', `${group + 1} points hit all ${v.length} intervals: ${G.rows[P].map((x, c) => (x ? c : null)).filter((x) => x !== null).join(', ')}. O(n log n).`, { points: group + 1 })
    }),
}
