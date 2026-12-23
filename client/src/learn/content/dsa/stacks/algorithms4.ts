import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Stacks — animations, part 4: histograms, water, and stacks that remember more. */

const ints = (x: unknown, name: string, lo: number, hi: number, maxLen = 12) => {
  const a = (Array.isArray(x) ? x : String(x).split(/[\s,]+/).filter(Boolean)).map(Number)
  if (a.length === 0) throw new Error(`${name} must not be empty.`)
  if (a.length > maxLen) throw new Error(`${name}: at most ${maxLen} values.`)
  for (const v of a) if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name}: every value must be a whole number in [${lo}, ${hi}].`)
  return a
}

/* ───────────────────────── Largest rectangle in a histogram ───────────────────────── */

export const stkHistogram: Algorithm = {
  id: 'stk-histogram',
  title: 'Largest rectangle in a histogram: measure each bar when it is popped',
  blurb: 'Bars on the stack rise upward. The bar that pops one is its right wall; the bar under it is its left wall.',
  legend: { active: 'new bar (right wall)', removed: 'popped: measured now', window: 'its rectangle', best: 'largest so far' },
  inputs: [{ name: 'arr', label: 'Heights', type: 'array', default: '2 1 5 6 2 3', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 8)) }),
  code: {
    pseudo: `
for i ← 0 to n                                   // h[n] = 0 flushes the stack
  while stack not empty and h[top] ≥ h[i]
    height ← h[pop]
    width ← i − top − 1, or i if empty           // between the two lower walls
    best ← max(best, height · width)             // @measure
  push i                                         // @push
return best                                      // @done`,
    cpp: `
long long largest(const vector<int>& h) {
    int n = h.size(); vector<int> st; long long best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = i == n ? 0 : h[i];
        while (!st.empty() && h[st.back()] >= cur) {
            long long height = h[st.back()]; st.pop_back();
            long long width = st.empty() ? i : i - st.back() - 1;
            best = max(best, height * width);           // @measure
        }
        st.push_back(i);                                // @push
    }
    return best;                                        // @done
}`,
    java: `
long largest(int[] h) {
    int n = h.length; Deque<Integer> st = new ArrayDeque<>(); long best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = i == n ? 0 : h[i];
        while (!st.isEmpty() && h[st.peek()] >= cur) {
            long height = h[st.pop()];
            long width = st.isEmpty() ? i : i - st.peek() - 1;
            best = Math.max(best, height * width);      // @measure
        }
        st.push(i);                                     // @push
    }
    return best;                                        // @done
}`,
    python: `
def largest(h):
    st, best, n = [], 0, len(h)
    for i in range(n + 1):
        cur = h[i] if i < n else 0
        while st and h[st[-1]] >= cur:
            height = h[st.pop()]
            width = i - st[-1] - 1 if st else i
            best = max(best, height * width)            # @measure
        st.append(i)                                    # @push
    return best                                         # @done`,
    js: `
function largest(h) {
  const st = []; let best = 0; const n = h.length;
  for (let i = 0; i <= n; i++) {
    const cur = i === n ? 0 : h[i];
    while (st.length && h[st[st.length - 1]] >= cur) {
      const height = h[st.pop()];
      const width = st.length ? i - st[st.length - 1] - 1 : i;
      best = Math.max(best, height * width);            // @measure
    }
    st.push(i);                                         // @push
  }
  return best;                                          // @done
}`,
    c: `
long long largest(const int *h, int n, int *st) {
    int top = 0; long long best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = i == n ? 0 : h[i];
        while (top > 0 && h[st[top - 1]] >= cur) {
            long long height = h[st[--top]];
            long long width = top == 0 ? i : i - st[top - 1] - 1;
            if (height * width > best) best = height * width;   // @measure
        }
        st[top++] = i;                                  // @push
    }
    return best;                                        // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const h = ints(arr, 'Heights', 0, 20)
      const n = h.length
      const A = t.array('h', h, { label: 'heights', bars: true })
      const S = t.stack('st', 'bars waiting (heights rise upward)')
      const st: number[] = []
      let best = 0
      let bestR: [number, number] | null = null
      const paint = (i: number | null) => {
        A.clear().ptr('i', i != null && i < n ? i : null).range(bestR ? [{ from: bestR[0], to: bestR[1], role: 'best', label: `best ${best}` }] : [])
        S.clear()
      }
      for (let i = 0; i <= n; i++) {
        const cur = i === n ? 0 : h[i]
        while (st.length && h[st[st.length - 1]] >= cur) {
          const j = st.pop()!
          const width = st.length ? i - st[st.length - 1] - 1 : i
          const from = st.length ? st[st.length - 1] + 1 : 0
          const area = h[j] * width
          paint(i)
          A.role(j, 'removed')
          if (i < n) A.role(i, 'active')
          S.role(S.length - 1, 'compare')
          A.range([{ from, to: i - 1, role: 'window', label: `${h[j]} × ${width} = ${area}` }])
          t.step('measure', `${i < n ? `Bar ${i} (${cur}) is not taller than bar ${j} (${h[j]})` : 'The end: a height-0 bar flushes the stack'}, so bar ${j}’s rectangle must stop here. Its left wall is ${st.length ? `bar ${st[st.length - 1]}` : 'the start'}: width ${width}, area ${area}.`, { i, best })
          S.pop()
          if (area > best) {
            best = area
            bestR = [from, i - 1]
          }
        }
        if (i < n) {
          st.push(i)
          paint(i)
          S.push(`${i}: ${h[i]}`)
          S.role(S.length - 1, 'new')
          t.step('push', `Push bar ${i}. It is the tallest on the stack, so it is still growing to the right.`, { i, best })
        }
      }
      paint(null)
      t.step('done', `Largest rectangle: ${best}. Each bar was pushed once and measured once when popped: O(n).`, { best })
    }),
}

/* ───────────────────────── Largest block of ones ───────────────────────── */

export const stkMaximalRect: Algorithm = {
  id: 'stk-maximal-rect',
  title: 'Largest block of ones: one histogram per row',
  blurb: 'Above each cell, count the ones standing in a row. Each row turns the grid into a histogram; solve that.',
  legend: { active: 'row being added', window: 'best rectangle with this bottom row', best: 'largest so far' },
  inputs: [{ name: 'rows', label: 'Rows of 0 and 1', type: 'string', default: '10100, 10111, 11111, 10010' }],
  random: () => ({ rows: Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => (Math.random() < 0.65 ? '1' : '0')).join('')).join(', ') }),
  code: {
    pseudo: `
h ← all 0
for each row r
  for each column j
    h[j] ← h[j] + 1 if grid[r][j] = 1, else 0    // ones standing above   @heights
  best ← max(best, largestRectangle(h))          // @row
return best                                      // @done`,
    cpp: `
int maximal(const vector<string>& g) {
    int c = g[0].size(); vector<int> h(c, 0); long long best = 0;
    for (auto& row : g) {
        for (int j = 0; j < c; j++) h[j] = row[j] == '1' ? h[j] + 1 : 0;   // @heights
        best = max(best, largest(h));                                      // @row
    }
    return best;                                                           // @done
}`,
    java: `
long maximal(String[] g) {
    int c = g[0].length(); int[] h = new int[c]; long best = 0;
    for (String row : g) {
        for (int j = 0; j < c; j++) h[j] = row.charAt(j) == '1' ? h[j] + 1 : 0;   // @heights
        best = Math.max(best, largest(h));                                   // @row
    }
    return best;                                                             // @done
}`,
    python: `
def maximal(g):
    h, best = [0] * len(g[0]), 0
    for row in g:
        h = [h[j] + 1 if row[j] == '1' else 0 for j in range(len(row))]   # @heights
        best = max(best, largest(h))                                       # @row
    return best                                                            # @done`,
    js: `
function maximal(g) {
  const h = new Array(g[0].length).fill(0); let best = 0;
  for (const row of g) {
    for (let j = 0; j < h.length; j++) h[j] = row[j] === '1' ? h[j] + 1 : 0;   // @heights
    best = Math.max(best, largest(h));                                      // @row
  }
  return best;                                                              // @done
}`,
    c: `
long long maximal(char g[][MAXC], int r, int c, int *h, int *st) {
    long long best = 0;
    for (int j = 0; j < c; j++) h[j] = 0;
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) h[j] = g[i][j] == '1' ? h[j] + 1 : 0;   // @heights
        long long v = largest(h, c, st);
        if (v > best) best = v;                                            // @row
    }
    return best;                                                           // @done
}`,
  },
  run: ({ rows }) =>
    trace((t) => {
      const g = String(rows)
        .split(/[,;\s]+/)
        .filter(Boolean)
      if (!g.length || g.length > 6) throw new Error('Give 1 to 6 rows.')
      const c = g[0].length
      if (c < 1 || c > 8) throw new Error('Rows must have 1 to 8 cells.')
      for (const r of g) if (r.length !== c || !/^[01]+$/.test(r)) throw new Error('Every row must be the same length and use only 0 and 1.')
      const G = t.grid('g', g.map((r) => r.split('').map(Number)), { label: 'grid' })
      const H = t.array('h', Array(c).fill(0), { label: 'ones standing above this row', bars: true })
      const h = Array(c).fill(0)
      let best = 0
      const largest = (arr: number[]) => {
        const st: number[] = []
        let b = 0
        let span: [number, number, number] = [0, -1, 0]
        for (let i = 0; i <= arr.length; i++) {
          const cur = i === arr.length ? 0 : arr[i]
          while (st.length && arr[st[st.length - 1]] >= cur) {
            const ht = arr[st.pop()!]
            const from = st.length ? st[st.length - 1] + 1 : 0
            if (ht * (i - from) > b) {
              b = ht * (i - from)
              span = [from, i - 1, ht]
            }
          }
          st.push(i)
        }
        return { b, span }
      }
      for (let r = 0; r < g.length; r++) {
        for (let j = 0; j < c; j++) h[j] = g[r][j] === '1' ? h[j] + 1 : 0
        G.clear()
        for (let j = 0; j < c; j++) H.set(j, h[j])
        H.clear().range([])
        G.role(r, 0, 'active')
        t.step('heights', `Row ${r} is the bottom now. A 1 adds to the column’s count; a 0 cuts it back to 0.`, { row: r, best })
        const { b, span } = largest(h)
        if (b > best) best = b
        G.clear()
        for (let rr = r - span[2] + 1; rr <= r && b > 0; rr++) for (let j = span[0]; j <= span[1]; j++) G.role(rr, j, 'found')
        H.range(b > 0 ? [{ from: span[0], to: span[1], role: 'window', label: `${b}` }] : [])
        t.step('row', b > 0 ? `The largest rectangle in this histogram: ${span[2]} × ${span[1] - span[0] + 1} = ${b}. Best so far: ${best}.` : 'This row is all 0s: nothing ends here.', { row: r, best })
      }
      G.clear()
      H.clear().range([])
      t.step('done', `Largest block of ones: ${best}. Every rectangle has a bottom row, and we tried each one: O(rows × columns).`, { best })
    }),
}

/* ───────────────────────── Trapping rain water by layers ───────────────────────── */

export const stkRain: Algorithm = {
  id: 'stk-rain',
  title: 'Trapping rain water with a stack: fill one layer per pop',
  blurb: 'A taller bar pops the floor of a dip. The bar under the floor is the left wall; fill up to the lower wall.',
  legend: { active: 'right wall', removed: 'floor', pivot: 'left wall', window: 'water added' },
  inputs: [{ name: 'arr', label: 'Heights', type: 'array', default: '4 2 0 3 2 5', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(7, 10), 0, 5)) }),
  code: {
    pseudo: `
for i ← 0 to n − 1
  while stack not empty and h[top] < h[i]
    floor ← pop
    if stack empty: stop                         // no left wall   @spill
    left ← top
    water += (min(h[left], h[i]) − h[floor]) · (i − left − 1)   // @fill
  push i                                         // @push
return water                                     // @done`,
    cpp: `
long long trap(const vector<int>& h) {
    vector<int> st; long long water = 0;
    for (int i = 0; i < (int)h.size(); i++) {
        while (!st.empty() && h[st.back()] < h[i]) {
            int floor = st.back(); st.pop_back();
            if (st.empty()) break;                                  // @spill
            int left = st.back();
            water += (long long)(min(h[left], h[i]) - h[floor]) * (i - left - 1);   // @fill
        }
        st.push_back(i);                                            // @push
    }
    return water;                                                   // @done
}`,
    java: `
long trap(int[] h) {
    Deque<Integer> st = new ArrayDeque<>(); long water = 0;
    for (int i = 0; i < h.length; i++) {
        while (!st.isEmpty() && h[st.peek()] < h[i]) {
            int floor = st.pop();
            if (st.isEmpty()) break;                                // @spill
            int left = st.peek();
            water += (long) (Math.min(h[left], h[i]) - h[floor]) * (i - left - 1);   // @fill
        }
        st.push(i);                                                 // @push
    }
    return water;                                                   // @done
}`,
    python: `
def trap(h):
    st, water = [], 0
    for i, x in enumerate(h):
        while st and h[st[-1]] < x:
            floor = st.pop()
            if not st: break                                        # @spill
            left = st[-1]
            water += (min(h[left], x) - h[floor]) * (i - left - 1)  # @fill
        st.append(i)                                                # @push
    return water                                                    # @done`,
    js: `
function trap(h) {
  const st = []; let water = 0;
  for (let i = 0; i < h.length; i++) {
    while (st.length && h[st[st.length - 1]] < h[i]) {
      const floor = st.pop();
      if (!st.length) break;                                        // @spill
      const left = st[st.length - 1];
      water += (Math.min(h[left], h[i]) - h[floor]) * (i - left - 1);   // @fill
    }
    st.push(i);                                                     // @push
  }
  return water;                                                     // @done
}`,
    c: `
long long trap(const int *h, int n, int *st) {
    int top = 0; long long water = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && h[st[top - 1]] < h[i]) {
            int floor = st[--top];
            if (top == 0) break;                                    // @spill
            int left = st[top - 1];
            int wall = h[left] < h[i] ? h[left] : h[i];
            water += (long long)(wall - h[floor]) * (i - left - 1);  // @fill
        }
        st[top++] = i;                                              // @push
    }
    return water;                                                   // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const h = ints(arr, 'Heights', 0, 12)
      const n = h.length
      const A = t.array('h', h, { label: 'heights', bars: true })
      const S = t.stack('st', 'bars (heights fall upward)')
      const st: number[] = []
      let water = 0
      const paint = (i: number | null) => {
        A.clear().ptr('i', i).range([])
        S.clear()
      }
      for (let i = 0; i < n; i++) {
        while (st.length && h[st[st.length - 1]] < h[i]) {
          const floor = st.pop()!
          S.pop()
          if (!st.length) {
            paint(i)
            A.role(i, 'active').role(floor, 'removed')
            t.step('spill', `Bar ${i} (${h[i]}) is taller than bar ${floor}, but nothing stands to the left of ${floor}: water would run off. Nothing to fill.`, { i, water })
            break
          }
          const left = st[st.length - 1]
          const wall = Math.min(h[left], h[i])
          const width = i - left - 1
          const add = (wall - h[floor]) * width
          water += add
          paint(i)
          A.role(i, 'active').role(left, 'pivot')
          A.range(add > 0 ? [{ from: left + 1, to: i - 1, role: 'window', label: `+${width}×${wall - h[floor]}` }] : [])
          t.step('fill', `Floor ${floor} (height ${h[floor]}) between walls ${left} (${h[left]}) and ${i} (${h[i]}): fill up to ${wall}, ${width} wide: +${add}.`, { i, water })
        }
        st.push(i)
        paint(i)
        S.push(`${i}: ${h[i]}`)
        S.role(S.length - 1, 'new')
        t.step('push', `Push bar ${i}. It waits for a taller bar on its right.`, { i, water })
      }
      paint(null)
      t.step('done', `Water trapped: ${water}. Counted layer by layer, each unit once.`, { water })
    }),
}

/* ───────────────────────── Min stack ───────────────────────── */

export const stkMinStack: Algorithm = {
  id: 'stk-min-stack',
  title: 'Min stack: every cell remembers the minimum below it',
  blurb: 'Store (value, minimum so far) in each cell. Popping restores the old minimum for free.',
  legend: { new: 'just pushed', removed: 'popped', found: 'current minimum' },
  inputs: [{ name: 'ops', label: 'Operations (push x, pop, min)', type: 'string', default: 'push 5, push 3, push 7, push 3, min, pop, min, pop, min, pop, min' }],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < 10; i++) {
      const r = Math.random()
      if (size === 0 || r < 0.5) {
        ops.push(`push ${rint(1, 20)}`)
        size++
      } else if (r < 0.75) {
        ops.push('pop')
        size--
      } else ops.push('min')
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
push(x): m ← min(x, top.min) or x if empty; push (x, m)    // @push
pop():   pop the top pair                                  // @pop
min():   return top.min                                    // @min`,
    cpp: `
vector<pair<int,int>> st;                                  // (value, min so far)
void push(int x) { st.push_back({x, st.empty() ? x : min(x, st.back().second)}); }   // @push
void pop() { st.pop_back(); }                              // @pop
int getMin() { return st.back().second; }                  // @min`,
    java: `
Deque<int[]> st = new ArrayDeque<>();                      // {value, min so far}
void push(int x) { st.push(new int[]{x, st.isEmpty() ? x : Math.min(x, st.peek()[1])}); }   // @push
void pop() { st.pop(); }                                   // @pop
int getMin() { return st.peek()[1]; }                      // @min`,
    python: `
st = []                                                    # (value, min so far)
def push(x): st.append((x, min(x, st[-1][1]) if st else x))   # @push
def pop(): st.pop()                                        # @pop
def get_min(): return st[-1][1]                            # @min`,
    js: `
const st = [];                                             // [value, min so far]
const push = (x) => st.push([x, st.length ? Math.min(x, st[st.length - 1][1]) : x]);   // @push
const pop = () => st.pop();                                // @pop
const getMin = () => st[st.length - 1][1];                 // @min`,
    c: `
int val[MAXN], mn[MAXN], size = 0;
void push(int x) { val[size] = x; mn[size] = size && mn[size - 1] < x ? mn[size - 1] : x; size++; }   // @push
void pop(void) { size--; }                                 // @pop
int get_min(void) { return mn[size - 1]; }                 // @min`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const parts = String(ops)
        .split(/[,;\n]+/)
        .map((p) => p.trim())
        .filter(Boolean)
      if (!parts.length) throw new Error('Give some operations, like: push 5, push 3, min, pop.')
      if (parts.length > 14) throw new Error('At most 14 operations.')
      const S = t.stack('st', 'cells: value | min so far')
      const st: [number, number][] = []
      for (const p of parts) {
        S.clear()
        const m = /^push\s+(-?\d+)$/i.exec(p)
        if (m) {
          const x = Number(m[1])
          if (Math.abs(x) > 999) throw new Error('Keep values between −999 and 999.')
          const mn = st.length ? Math.min(x, st[st.length - 1][1]) : x
          st.push([x, mn])
          S.push(`${x} | ${mn}`)
          S.role(S.length - 1, 'new')
          t.step('push', st.length > 1 ? `push ${x}: the minimum below is ${st[st.length - 2][1]}, so this cell stores min(${x}, ${st[st.length - 2][1]}) = ${mn}.` : `push ${x}: alone, it is its own minimum.`, { min: mn })
        } else if (/^pop$/i.test(p)) {
          if (!st.length) {
            t.step('pop', 'pop on an empty stack: nothing to remove.', {})
            continue
          }
          S.role(S.length - 1, 'removed')
          t.step('pop', `pop removes ${st[st.length - 1][0]}. The cell below still knows its own minimum, so nothing has to be recomputed.`, {})
          st.pop()
          S.pop()
        } else if (/^min$/i.test(p)) {
          if (!st.length) {
            t.step('min', 'min on an empty stack: there is no minimum.', {})
            continue
          }
          S.role(S.length - 1, 'found')
          t.step('min', `min reads the top cell: ${st[st.length - 1][1]}. O(1), no searching.`, { min: st[st.length - 1][1] })
        } else throw new Error(`"${p}" is not an operation. Use push x, pop or min.`)
      }
      S.clear()
      t.step('min', 'Done. Every operation was O(1).', {})
    }),
}

/* ───────────────────────── Frequency stack ───────────────────────── */

export const stkFreqStack: Algorithm = {
  id: 'stk-freq-stack',
  title: 'Most frequent first: one stack per frequency level',
  blurb: 'A value pushed for the k-th time goes on the level-k stack. Pop takes the top of the highest level.',
  legend: { new: 'just pushed', removed: 'popped' },
  inputs: [{ name: 'ops', label: 'Operations (push x, pop)', type: 'string', default: 'push 5, push 7, push 5, push 7, push 4, push 5, pop, pop, pop, pop' }],
  random: () => {
    const ops: string[] = []
    for (let i = 0; i < 7; i++) ops.push(`push ${rint(1, 4)}`)
    for (let i = 0; i < 4; i++) ops.push('pop')
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
push(x): f ← ++freq[x]; push x on group[f]; maxf ← max(maxf, f)   // @push
pop():   x ← pop group[maxf]; freq[x] ← freq[x] − 1               // @pop
         if group[maxf] is empty: maxf ← maxf − 1                 // @drop`,
    cpp: `
unordered_map<int,int> freq; vector<vector<int>> group(1); int maxf = 0;
void push(int x) {
    int f = ++freq[x];
    if (f == (int)group.size()) group.push_back({});
    group[f].push_back(x); maxf = max(maxf, f);            // @push
}
int pop() {
    int x = group[maxf].back(); group[maxf].pop_back(); freq[x]--;   // @pop
    if (group[maxf].empty()) maxf--;                       // @drop
    return x;
}`,
    java: `
Map<Integer,Integer> freq = new HashMap<>(); List<Deque<Integer>> group = new ArrayList<>(); int maxf = 0;
void push(int x) {
    int f = freq.merge(x, 1, Integer::sum);
    while (group.size() <= f) group.add(new ArrayDeque<>());
    group.get(f).push(x); maxf = Math.max(maxf, f);        // @push
}
int pop() {
    int x = group.get(maxf).pop(); freq.merge(x, -1, Integer::sum);   // @pop
    if (group.get(maxf).isEmpty()) maxf--;                 // @drop
    return x;
}`,
    python: `
freq, group, maxf = {}, [[]], 0
def push(x):
    global maxf
    f = freq[x] = freq.get(x, 0) + 1
    if f == len(group): group.append([])
    group[f].append(x); maxf = max(maxf, f)                # @push
def pop():
    global maxf
    x = group[maxf].pop(); freq[x] -= 1                    # @pop
    if not group[maxf]: maxf -= 1                          # @drop
    return x`,
    js: `
const freq = new Map(), group = [[]]; let maxf = 0;
function push(x) {
  const f = (freq.get(x) || 0) + 1; freq.set(x, f);
  if (f === group.length) group.push([]);
  group[f].push(x); maxf = Math.max(maxf, f);              // @push
}
function pop() {
  const x = group[maxf].pop(); freq.set(x, freq.get(x) - 1);   // @pop
  if (!group[maxf].length) maxf--;                         // @drop
  return x;
}`,
    c: `
/* values already compressed to ids 0..m-1; group[f] is a linked stack of records */
void push(int id) {
    int f = ++freq[id];
    rec_id[recs] = id; nxt[recs] = gtop[f]; gtop[f] = recs++;
    if (f > maxf) maxf = f;                                // @push
}
int pop(void) {
    int r = gtop[maxf]; gtop[maxf] = nxt[r]; freq[rec_id[r]]--;   // @pop
    if (gtop[maxf] == -1) maxf--;                          // @drop
    return rec_id[r];
}`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const parts = String(ops)
        .split(/[,;\n]+/)
        .map((p) => p.trim())
        .filter(Boolean)
      if (!parts.length) throw new Error('Give some operations, like: push 5, push 7, push 5, pop.')
      if (parts.length > 14) throw new Error('At most 14 operations.')
      const freq = new Map<number, number>()
      const levels: ReturnType<typeof t.stack>[] = []
      const group: number[][] = [[]]
      const F = t.map('freq', { label: 'freq' })
      let maxf = 0
      const clear = () => {
        for (const L of levels) L.clear()
      }
      for (const p of parts) {
        clear()
        const m = /^push\s+(-?\d+)$/i.exec(p)
        if (m) {
          const x = Number(m[1])
          if (Math.abs(x) > 99) throw new Error('Keep values between −99 and 99.')
          const f = (freq.get(x) ?? 0) + 1
          freq.set(x, f)
          F.set(x, f)
          if (f === group.length) group.push([])
          if (f > levels.length) levels.push(t.stack(`lvl${f}`, `level ${f}`))
          group[f].push(x)
          levels[f - 1].push(x)
          levels[f - 1].role(levels[f - 1].length - 1, 'new')
          maxf = Math.max(maxf, f)
          t.step('push', f > 1 ? `push ${x}: its ${f}${f === 2 ? 'nd' : f === 3 ? 'rd' : 'th'} copy goes on level ${f}. The copies on lower levels stay.` : `push ${x}: first copy, level 1.`, { maxf })
        } else if (/^pop$/i.test(p)) {
          if (maxf === 0) {
            t.step('pop', 'pop on an empty stack: nothing to remove.', { maxf })
            continue
          }
          const L = levels[maxf - 1]
          const x = group[maxf][group[maxf].length - 1]
          L.role(L.length - 1, 'removed')
          t.step('pop', `The highest level is ${maxf}. Its top, ${x}, is the most frequent value, and the most recent among ties. Pop it.`, { maxf })
          group[maxf].pop()
          L.pop()
          freq.set(x, freq.get(x)! - 1)
          if (freq.get(x)) F.set(x, freq.get(x)!)
          else F.delete(x)
          clear()
          if (!group[maxf].length) {
            maxf--
            t.step('drop', `Level ${maxf + 1} is empty now, so the highest level drops to ${maxf}.`, { maxf })
          } else t.step('pop', `${x} now has ${freq.get(x)} cop${freq.get(x) === 1 ? 'y' : 'ies'}, still sitting on the lower levels.`, { maxf })
        } else throw new Error(`"${p}" is not an operation. Use push x or pop.`)
      }
      clear()
      t.step('pop', 'Done. Every operation was O(1).', { maxf })
    }),
}

export const algorithms4: Algorithm[] = [stkHistogram, stkMaximalRect, stkRain, stkMinStack, stkFreqStack]
