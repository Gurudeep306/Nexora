import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Stacks — animations, part 3: monotonic stacks and their variants. */

const ints = (x: unknown, name: string, lo: number, hi: number, maxLen = 12) => {
  const a = (Array.isArray(x) ? x : String(x).split(/[\s,]+/).filter(Boolean)).map(Number)
  if (a.length === 0) throw new Error(`${name} must not be empty.`)
  if (a.length > maxLen) throw new Error(`${name}: at most ${maxLen} values.`)
  for (const v of a) if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name}: every value must be a whole number in [${lo}, ${hi}].`)
  return a
}

/* ───────────────────────── Next greater element ───────────────────────── */

export const stkNge: Algorithm = {
  id: 'stk-nge',
  title: 'Next greater element: a stack of indices still waiting',
  blurb: 'Waiting values decrease from bottom to top. A new value answers every smaller one on top, then waits itself.',
  legend: { active: 'new value', compare: 'waiting top it beats', found: 'answered', dim: 'not reached' },
  inputs: [{ name: 'arr', label: 'Array', type: 'array', default: '4 5 2 25 7 3 8', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 20)) }),
  code: {
    pseudo: `
res ← all −1; stack ← empty                      // indices still waiting
for i ← 0 to n − 1
  while stack not empty and a[top] < a[i]
    res[top] ← a[i]; pop                         // a[i] answers the top   @answer
  push i                                         // @push
return res                                       // left on the stack: no greater   @done`,
    cpp: `
vector<int> nextGreater(const vector<int>& a) {
    int n = a.size(); vector<int> res(n, -1), st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] < a[i]) {
            res[st.back()] = a[i]; st.pop_back();     // @answer
        }
        st.push_back(i);                              // @push
    }
    return res;                                       // @done
}`,
    java: `
int[] nextGreater(int[] a) {
    int n = a.length; int[] res = new int[n]; Arrays.fill(res, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && a[st.peek()] < a[i])
            res[st.pop()] = a[i];                     // @answer
        st.push(i);                                   // @push
    }
    return res;                                       // @done
}`,
    python: `
def next_greater(a):
    res, st = [-1] * len(a), []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x                         # @answer
        st.append(i)                                  # @push
    return res                                        # @done`,
    js: `
function nextGreater(a) {
  const res = new Array(a.length).fill(-1), st = [];
  for (let i = 0; i < a.length; i++) {
    while (st.length && a[st[st.length - 1]] < a[i])
      res[st.pop()] = a[i];                           // @answer
    st.push(i);                                       // @push
  }
  return res;                                         // @done
}`,
    c: `
void next_greater(const int *a, int n, int *res, int *st) {
    int top = 0;
    for (int i = 0; i < n; i++) res[i] = -1;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] < a[i])
            res[st[--top]] = a[i];                    // @answer
        st[top++] = i;                                // @push
    }
}                                                     // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Array', -99, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const R = t.array('res', Array(n).fill(null), { label: 'next greater' })
      const S = t.stack('st', 'waiting indices (values fall upward)')
      const st: number[] = []
      const res = Array(n).fill(-1)
      const paint = (i: number | null) => {
        A.clear().ptr('i', i)
        if (i != null) for (let k = i + 1; k < n; k++) A.role(k, 'dim')
        R.clear()
        S.clear()
      }
      for (let i = 0; i < n; i++) {
        while (st.length && a[st[st.length - 1]] < a[i]) {
          const j = st[st.length - 1]
          paint(i)
          A.role(i, 'active').role(j, 'compare')
          S.role(S.length - 1, 'compare')
          t.step('answer', `${a[i]} > ${a[j]}: the value at index ${j} has waited for exactly this. Its next greater is ${a[i]}.`, { i, j })
          st.pop()
          S.pop()
          res[j] = a[i]
          R.set(j, a[i])
          paint(i)
          R.role(j, 'found')
          A.role(i, 'active')
          t.step('answer', `Pop index ${j}: answered. Everything between ${j} and ${i} was smaller than ${a[j]}, so ${a[i]} really is the first greater one.`, { i, j })
        }
        st.push(i)
        paint(i)
        S.push(`${i}: ${a[i]}`)
        S.role(S.length - 1, 'new')
        t.step('push', st.length > 1 ? `${a[i]} is not bigger than the top, so it waits too. The stack still falls from bottom to top.` : `Push index ${i} (${a[i]}): it waits for something bigger.`, { i })
      }
      paint(null)
      for (const j of st) {
        R.set(j, -1)
        R.role(j, 'dim')
      }
      t.step('done', `The ${st.length} value${st.length === 1 ? '' : 's'} still waiting never met anything bigger: −1. Each index was pushed once and popped at most once, so this is O(n).`, {})
    }),
}

/* ───────────────────────── Previous smaller element ───────────────────────── */

export const stkPrevSmaller: Algorithm = {
  id: 'stk-prev-smaller',
  title: 'Previous smaller element: throw away what the new value hides',
  blurb: 'A value at least as big as the new one can never be anyone’s answer again. Pop it; the top is then the answer.',
  legend: { active: 'new value', removed: 'hidden forever', found: 'answer', dim: 'not reached' },
  inputs: [{ name: 'arr', label: 'Array', type: 'array', default: '4 10 5 8 20 15 3 12', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 20)) }),
  code: {
    pseudo: `
for each x, left to right
  while stack not empty and top ≥ x: pop         // hidden behind x   @pop
  answer ← top, or −1 if empty                   // @answer
  push x                                         // @push`,
    cpp: `
vector<int> prevSmaller(const vector<int>& a) {
    vector<int> res, st;
    for (int x : a) {
        while (!st.empty() && st.back() >= x) st.pop_back();   // @pop
        res.push_back(st.empty() ? -1 : st.back());            // @answer
        st.push_back(x);                                       // @push
    }
    return res;
}`,
    java: `
int[] prevSmaller(int[] a) {
    int[] res = new int[a.length]; Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < a.length; i++) {
        while (!st.isEmpty() && st.peek() >= a[i]) st.pop();   // @pop
        res[i] = st.isEmpty() ? -1 : st.peek();                // @answer
        st.push(a[i]);                                         // @push
    }
    return res;
}`,
    python: `
def prev_smaller(a):
    res, st = [], []
    for x in a:
        while st and st[-1] >= x: st.pop()                     # @pop
        res.append(st[-1] if st else -1)                       # @answer
        st.append(x)                                           # @push
    return res`,
    js: `
function prevSmaller(a) {
  const res = [], st = [];
  for (const x of a) {
    while (st.length && st[st.length - 1] >= x) st.pop();      // @pop
    res.push(st.length ? st[st.length - 1] : -1);              // @answer
    st.push(x);                                                // @push
  }
  return res;
}`,
    c: `
void prev_smaller(const int *a, int n, int *res, int *st) {
    int top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && st[top - 1] >= a[i]) top--;          // @pop
        res[i] = top == 0 ? -1 : st[top - 1];                  // @answer
        st[top++] = a[i];                                      // @push
    }
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Array', -99, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const R = t.array('res', Array(n).fill(null), { label: 'previous smaller' })
      const S = t.stack('st', 'candidates (values rise upward)')
      const st: number[] = []
      const paint = (i: number) => {
        A.clear().ptr('i', i)
        for (let k = i + 1; k < n; k++) A.role(k, 'dim')
        R.clear()
        S.clear()
      }
      for (let i = 0; i < n; i++) {
        while (st.length && st[st.length - 1] >= a[i]) {
          paint(i)
          A.role(i, 'active')
          S.role(S.length - 1, 'removed')
          t.step('pop', `${st[st.length - 1]} ≥ ${a[i]}: from now on ${a[i]} is nearer and no bigger, so ${st[st.length - 1]} can never be an answer again. Pop.`, { i })
          st.pop()
          S.pop()
        }
        const ans = st.length ? st[st.length - 1] : -1
        R.set(i, ans)
        paint(i)
        A.role(i, 'active')
        R.role(i, 'found')
        if (st.length) S.role(S.length - 1, 'compare')
        t.step('answer', st.length ? `The top, ${ans}, is smaller than ${a[i]}: it is the nearest smaller value on the left.` : `The stack is empty: nothing to the left is smaller than ${a[i]}. Answer −1.`, { i, answer: ans })
        st.push(a[i])
        paint(i)
        S.push(a[i])
        S.role(S.length - 1, 'new')
        t.step('push', `Push ${a[i]}: it may be the answer for values further right.`, { i })
      }
      A.clear().ptr('i', null)
      R.clear()
      S.clear()
      t.step('push', 'Done in one pass: every value was pushed once and popped at most once.', {})
    }),
}

/* ───────────────────────── How many can you see? ───────────────────────── */

export const stkVisible: Algorithm = {
  id: 'stk-visible',
  title: 'How many people can each person see? Walk from the right',
  blurb: 'Everyone shorter on top of the stack is visible and then hidden for good. The first taller person is visible too, and blocks the rest.',
  legend: { active: 'looking', removed: 'seen, then hidden for good', compare: 'first taller: seen, blocks the rest', found: 'count' },
  inputs: [{ name: 'arr', label: 'Heights (distinct)', type: 'array', default: '10 6 8 5 11 9', maxLen: 10 }],
  random: () => ({ arr: list([...Array(20).keys()].map((x) => x + 1).sort(() => Math.random() - 0.5).slice(0, rint(5, 8))) }),
  code: {
    pseudo: `
for i ← n − 1 down to 0
  cnt ← 0
  while stack not empty and top < a[i]
    pop; cnt ← cnt + 1                           // seen, and hidden from now on   @pop
  if stack not empty: cnt ← cnt + 1              // the first taller one   @taller
  res[i] ← cnt; push a[i]                        // @push`,
    cpp: `
vector<int> canSee(const vector<int>& a) {
    int n = a.size(); vector<int> res(n), st;
    for (int i = n - 1; i >= 0; i--) {
        int cnt = 0;
        while (!st.empty() && st.back() < a[i]) { st.pop_back(); cnt++; }   // @pop
        if (!st.empty()) cnt++;                                            // @taller
        res[i] = cnt; st.push_back(a[i]);                                  // @push
    }
    return res;
}`,
    java: `
int[] canSee(int[] a) {
    int n = a.length; int[] res = new int[n]; Deque<Integer> st = new ArrayDeque<>();
    for (int i = n - 1; i >= 0; i--) {
        int cnt = 0;
        while (!st.isEmpty() && st.peek() < a[i]) { st.pop(); cnt++; }      // @pop
        if (!st.isEmpty()) cnt++;                                          // @taller
        res[i] = cnt; st.push(a[i]);                                       // @push
    }
    return res;
}`,
    python: `
def can_see(a):
    n = len(a); res, st = [0] * n, []
    for i in range(n - 1, -1, -1):
        cnt = 0
        while st and st[-1] < a[i]:
            st.pop(); cnt += 1                                             # @pop
        if st: cnt += 1                                                    # @taller
        res[i] = cnt; st.append(a[i])                                      # @push
    return res`,
    js: `
function canSee(a) {
  const n = a.length, res = new Array(n), st = [];
  for (let i = n - 1; i >= 0; i--) {
    let cnt = 0;
    while (st.length && st[st.length - 1] < a[i]) { st.pop(); cnt++; }     // @pop
    if (st.length) cnt++;                                                  // @taller
    res[i] = cnt; st.push(a[i]);                                           // @push
  }
  return res;
}`,
    c: `
void can_see(const int *a, int n, int *res, int *st) {
    int top = 0;
    for (int i = n - 1; i >= 0; i--) {
        int cnt = 0;
        while (top > 0 && st[top - 1] < a[i]) { top--; cnt++; }            // @pop
        if (top > 0) cnt++;                                                // @taller
        res[i] = cnt; st[top++] = a[i];                                    // @push
    }
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Heights', 1, 99, 10)
      if (new Set(a).size !== a.length) throw new Error('Heights must be distinct.')
      const n = a.length
      const A = t.array('a', a, { label: 'heights (everyone looks right)', bars: true })
      const R = t.array('res', Array(n).fill(null), { label: 'can see' })
      const S = t.stack('st', 'people still visible from the left')
      const st: number[] = []
      const paint = (i: number) => {
        A.clear().ptr('i', i)
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        R.clear()
        S.clear()
      }
      for (let i = n - 1; i >= 0; i--) {
        let cnt = 0
        while (st.length && st[st.length - 1] < a[i]) {
          paint(i)
          A.role(i, 'active')
          S.role(S.length - 1, 'removed')
          cnt++
          t.step('pop', `${a[i]} sees ${st[st.length - 1]} (shorter, nothing taller in between). After that, ${a[i]} stands in front of it, so nobody further left can see it. Pop.`, { i, cnt })
          st.pop()
          S.pop()
        }
        if (st.length) {
          cnt++
          paint(i)
          A.role(i, 'active')
          S.role(S.length - 1, 'compare')
          t.step('taller', `${st[st.length - 1]} is taller than ${a[i]}: seen, and it blocks everyone behind it.`, { i, cnt })
        }
        st.push(a[i])
        R.set(i, cnt)
        paint(i)
        R.role(i, 'found')
        S.push(a[i])
        S.role(S.length - 1, 'new')
        t.step('push', `Person ${i} (height ${a[i]}) sees ${cnt}. Push them: they may be seen from the left.`, { i, cnt })
      }
      A.clear().ptr('i', null)
      R.clear()
      S.clear()
      t.step('push', 'Done: one pass from the right, O(n).', {})
    }),
}

/* ───────────────────────── Stock span ───────────────────────── */

export const stkSpan: Algorithm = {
  id: 'stk-span',
  title: 'Stock span: how far back does today’s price reach?',
  blurb: 'Pop every earlier day that was not higher. The day left on top is the wall; the span is the distance to it.',
  legend: { active: 'today', removed: 'covered by today', compare: 'previous higher day', window: 'span' },
  inputs: [{ name: 'arr', label: 'Prices', type: 'array', default: '100 80 60 70 60 75 85', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 10, 99)) }),
  code: {
    pseudo: `
for i ← 0 to n − 1
  while stack not empty and a[top] ≤ a[i]: pop   // @pop
  span[i] ← i − top, or i + 1 if empty           // @span
  push i                                         // @push`,
    cpp: `
vector<int> spans(const vector<int>& a) {
    vector<int> res, st;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!st.empty() && a[st.back()] <= a[i]) st.pop_back();   // @pop
        res.push_back(st.empty() ? i + 1 : i - st.back());           // @span
        st.push_back(i);                                             // @push
    }
    return res;
}`,
    java: `
int[] spans(int[] a) {
    int[] res = new int[a.length]; Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < a.length; i++) {
        while (!st.isEmpty() && a[st.peek()] <= a[i]) st.pop();      // @pop
        res[i] = st.isEmpty() ? i + 1 : i - st.peek();               // @span
        st.push(i);                                                  // @push
    }
    return res;
}`,
    python: `
def spans(a):
    res, st = [], []
    for i, x in enumerate(a):
        while st and a[st[-1]] <= x: st.pop()                        # @pop
        res.append(i - st[-1] if st else i + 1)                      # @span
        st.append(i)                                                 # @push
    return res`,
    js: `
function spans(a) {
  const res = [], st = [];
  for (let i = 0; i < a.length; i++) {
    while (st.length && a[st[st.length - 1]] <= a[i]) st.pop();      // @pop
    res.push(st.length ? i - st[st.length - 1] : i + 1);             // @span
    st.push(i);                                                      // @push
  }
  return res;
}`,
    c: `
void spans(const int *a, int n, int *res, int *st) {
    int top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] <= a[i]) top--;             // @pop
        res[i] = top == 0 ? i + 1 : i - st[top - 1];                 // @span
        st[top++] = i;                                               // @push
    }
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Prices', 1, 999)
      const n = a.length
      const A = t.array('a', a, { label: 'price', bars: true })
      const R = t.array('span', Array(n).fill(null), { label: 'span' })
      const S = t.stack('st', 'days with falling prices')
      const st: number[] = []
      const paint = (i: number) => {
        A.clear().ptr('i', i).range([])
        for (let k = i + 1; k < n; k++) A.role(k, 'dim')
        R.clear()
        S.clear()
      }
      for (let i = 0; i < n; i++) {
        while (st.length && a[st[st.length - 1]] <= a[i]) {
          const j = st[st.length - 1]
          paint(i)
          A.role(i, 'active')
          S.role(S.length - 1, 'removed')
          t.step('pop', `Day ${j} (${a[j]}) is not higher than today (${a[i]}): today’s span covers it, and later days will see today first. Pop.`, { i })
          st.pop()
          S.pop()
        }
        const span = st.length ? i - st[st.length - 1] : i + 1
        R.set(i, span)
        paint(i)
        A.role(i, 'active').range([{ from: i - span + 1, to: i, role: 'window', label: `${span}` }])
        if (st.length) A.role(st[st.length - 1], 'compare')
        R.role(i, 'found')
        t.step('span', st.length ? `Day ${st[st.length - 1]} (${a[st[st.length - 1]]}) is higher, so the span stops there: ${i} − ${st[st.length - 1]} = ${span}.` : `Nothing earlier is higher: the span is every day so far, ${span}.`, { i, span })
        st.push(i)
        paint(i)
        S.push(`day ${i}: ${a[i]}`)
        S.role(S.length - 1, 'new')
        t.step('push', `Push day ${i}.`, { i })
      }
      A.clear().ptr('i', null).range([])
      R.clear()
      S.clear()
      t.step('push', 'Done: O(n), because every day is popped at most once.', {})
    }),
}

/* ───────────────────────── Sum of subarray minimums ───────────────────────── */

export const stkSumMin: Algorithm = {
  id: 'stk-sum-min',
  title: 'Sum of subarray minimums: count where each value is the minimum',
  blurb: 'a[i] is the minimum of every subarray that starts after its previous smaller value and ends before its next smaller-or-equal one: left × right subarrays.',
  legend: { active: 'a[i]', window: 'where a[i] is the minimum', pivot: 'boundaries', found: 'done' },
  inputs: [{ name: 'arr', label: 'Array', type: 'array', default: '3 1 2 4', maxLen: 10 }],
  random: () => ({ arr: list(rarr(rint(4, 7), 1, 9)) }),
  code: {
    pseudo: `
left[i]  ← i − (index of previous strictly smaller, or −1)   // one stack pass   @bounds
right[i] ← (index of next smaller-or-equal, or n) − i        // another pass
total ← Σ a[i] · left[i] · right[i]                          // @add
return total                                                 // @done`,
    cpp: `
long long sumMins(const vector<long long>& a) {
    int n = a.size(); vector<long long> L(n), R(n); vector<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] >= a[i]) st.pop_back();
        L[i] = i - (st.empty() ? -1 : st.back()); st.push_back(i);   // @bounds
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && a[st.back()] > a[i]) st.pop_back();
        R[i] = (st.empty() ? n : st.back()) - i; st.push_back(i);
    }
    long long total = 0;
    for (int i = 0; i < n; i++) total += a[i] * L[i] * R[i];        // @add
    return total;                                                   // @done
}`,
    java: `
long sumMins(long[] a) {
    int n = a.length; long[] L = new long[n], R = new long[n]; Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && a[st.peek()] >= a[i]) st.pop();
        L[i] = i - (st.isEmpty() ? -1 : st.peek()); st.push(i);     // @bounds
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {
        while (!st.isEmpty() && a[st.peek()] > a[i]) st.pop();
        R[i] = (st.isEmpty() ? n : st.peek()) - i; st.push(i);
    }
    long total = 0;
    for (int i = 0; i < n; i++) total += a[i] * L[i] * R[i];        // @add
    return total;                                                   // @done
}`,
    python: `
def sum_mins(a):
    n = len(a); L, R, st = [0] * n, [0] * n, []
    for i in range(n):
        while st and a[st[-1]] >= a[i]: st.pop()
        L[i] = i - (st[-1] if st else -1); st.append(i)              # @bounds
    st = []
    for i in range(n - 1, -1, -1):
        while st and a[st[-1]] > a[i]: st.pop()
        R[i] = (st[-1] if st else n) - i; st.append(i)
    total = sum(a[i] * L[i] * R[i] for i in range(n))                # @add
    return total                                                     # @done`,
    js: `
function sumMins(a) {
  const n = a.length, L = [], R = []; let st = [];
  for (let i = 0; i < n; i++) {
    while (st.length && a[st[st.length - 1]] >= a[i]) st.pop();
    L[i] = i - (st.length ? st[st.length - 1] : -1); st.push(i);     // @bounds
  }
  st = [];
  for (let i = n - 1; i >= 0; i--) {
    while (st.length && a[st[st.length - 1]] > a[i]) st.pop();
    R[i] = (st.length ? st[st.length - 1] : n) - i; st.push(i);
  }
  let total = 0;
  for (let i = 0; i < n; i++) total += a[i] * L[i] * R[i];          // @add
  return total;                                                     // @done
}`,
    c: `
long long sum_mins(const long long *a, int n, long long *L, long long *R, int *st) {
    int top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] >= a[i]) top--;
        L[i] = i - (top == 0 ? -1 : st[top - 1]); st[top++] = i;     // @bounds
    }
    top = 0;
    for (int i = n - 1; i >= 0; i--) {
        while (top > 0 && a[st[top - 1]] > a[i]) top--;
        R[i] = (top == 0 ? n : st[top - 1]) - i; st[top++] = i;
    }
    long long total = 0;
    for (int i = 0; i < n; i++) total += a[i] * L[i] * R[i];        // @add
    return total;                                                   // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Array', 1, 99, 10)
      const n = a.length
      const L: number[] = []
      const R: number[] = []
      let st: number[] = []
      for (let i = 0; i < n; i++) {
        while (st.length && a[st[st.length - 1]] >= a[i]) st.pop()
        L[i] = i - (st.length ? st[st.length - 1] : -1)
        st.push(i)
      }
      st = []
      for (let i = n - 1; i >= 0; i--) {
        while (st.length && a[st[st.length - 1]] > a[i]) st.pop()
        R[i] = (st.length ? st[st.length - 1] : n) - i
        st.push(i)
      }
      const A = t.array('a', a, { label: 'a' })
      const LA = t.array('left', Array(n).fill(null), { label: 'left (choices of start)' })
      const RA = t.array('right', Array(n).fill(null), { label: 'right (choices of end)' })
      let total = 0
      for (let i = 0; i < n; i++) {
        A.clear().ptr('i', i).range([{ from: i - L[i] + 1, to: i + R[i] - 1, role: 'window', label: `min = ${a[i]}` }])
        A.role(i, 'active')
        if (i - L[i] >= 0) A.role(i - L[i], 'pivot')
        LA.clear().set(i, L[i])
        RA.clear().set(i, R[i])
        t.step('bounds', `${a[i]} stays the minimum from index ${i - L[i] + 1} to ${i + R[i] - 1}. A subarray needs a start among ${L[i]} choices and an end among ${R[i]}.`, { i, left: L[i], right: R[i], total })
        total += a[i] * L[i] * R[i]
        A.clear().ptr('i', i).range([])
        for (let k = 0; k <= i; k++) A.role(k, 'found')
        t.step('add', `${a[i]} is the minimum of ${L[i]} × ${R[i]} = ${L[i] * R[i]} subarrays: add ${a[i]} × ${L[i] * R[i]} = ${a[i] * L[i] * R[i]}.`, { i, left: L[i], right: R[i], total })
      }
      A.clear().ptr('i', null)
      t.step('done', `Total: ${total}. Ties are split (strict on the left, not strict on the right), so every subarray is counted exactly once.`, { total })
    }),
}

/* ───────────────────────── Car fleets ───────────────────────── */

export const stkFleet: Algorithm = {
  id: 'stk-fleet',
  title: 'Car fleets: from the front, a slower car starts a new fleet',
  blurb: 'Sort by position, nearest the target first. A car needing more time than the fleet ahead can never catch it.',
  legend: { active: 'this car', compare: 'fleet ahead', new: 'new fleet', dim: 'joined a fleet' },
  inputs: [
    { name: 'target', label: 'Target', type: 'number', default: '12', min: 2, max: 100 },
    { name: 'pos', label: 'Positions', type: 'array', default: '10 8 0 5 3', maxLen: 8 },
    { name: 'speed', label: 'Speeds', type: 'array', default: '2 4 1 1 3', maxLen: 8 },
  ],
  random: () => {
    const n = rint(4, 6)
    const pos = [...Array(20).keys()].sort(() => Math.random() - 0.5).slice(0, n)
    return { target: '20', pos: list(pos), speed: list(rarr(n, 1, 5)) }
  },
  code: {
    pseudo: `
sort cars by position, nearest the target first
for each car
  time ← (target − pos) / speed                  // @time
  if stack empty or time > top: push time        // a new, slower fleet   @new
  else: it catches the fleet ahead               // @join
return stack size                                // @done`,
    cpp: `
int fleets(int target, vector<pair<int,int>> cars) {     // (pos, speed)
    sort(cars.rbegin(), cars.rend());
    vector<double> st;
    for (auto [p, s] : cars) {
        double time = double(target - p) / s;              // @time
        if (st.empty() || time > st.back()) st.push_back(time);   // @new
        // otherwise it joins the fleet ahead              // @join
    }
    return st.size();                                      // @done
}`,
    java: `
int fleets(int target, int[][] cars) {
    Arrays.sort(cars, (x, y) -> y[0] - x[0]);
    Deque<Double> st = new ArrayDeque<>();
    for (int[] c : cars) {
        double time = (double) (target - c[0]) / c[1];     // @time
        if (st.isEmpty() || time > st.peek()) st.push(time);   // @new
        // otherwise it joins the fleet ahead              // @join
    }
    return st.size();                                      // @done
}`,
    python: `
def fleets(target, cars):
    st = []
    for p, s in sorted(cars, reverse=True):
        time = (target - p) / s                            # @time
        if not st or time > st[-1]: st.append(time)        # @new
        # otherwise it joins the fleet ahead               # @join
    return len(st)                                         # @done`,
    js: `
function fleets(target, cars) {
  cars.sort((x, y) => y[0] - x[0]);
  const st = [];
  for (const [p, s] of cars) {
    const time = (target - p) / s;                         // @time
    if (!st.length || time > st[st.length - 1]) st.push(time);   // @new
    // otherwise it joins the fleet ahead                  // @join
  }
  return st.length;                                        // @done
}`,
    c: `
int fleets(int target, Car *cars, int n, double *st) {
    qsort(cars, n, sizeof(Car), nearest_first);
    int top = 0;
    for (int i = 0; i < n; i++) {
        double time = (double)(target - cars[i].p) / cars[i].s;   // @time
        if (top == 0 || time > st[top - 1]) st[top++] = time;     // @new
        // otherwise it joins the fleet ahead                     // @join
    }
    return top;                                                   // @done
}`,
  },
  run: ({ target, pos, speed }) =>
    trace((t) => {
      const T = Number(target)
      const p = ints(pos, 'Positions', 0, 99, 8)
      const s = ints(speed, 'Speeds', 1, 20, 8)
      if (p.length !== s.length) throw new Error('Give one speed per car.')
      if (new Set(p).size !== p.length) throw new Error('Positions must be distinct.')
      if (p.some((x) => x >= T)) throw new Error('Every car must start before the target.')
      const cars = p.map((x, i) => ({ p: x, s: s[i] })).sort((a, b) => b.p - a.p)
      const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(2))
      const times = cars.map((c) => (T - c.p) / c.s)
      const A = t.array('cars', cars.map((c) => `${c.p}@${c.s}`), { label: 'cars as position@speed, nearest the target first' })
      const TA = t.array('time', Array(cars.length).fill(null), { label: 'time alone' })
      const S = t.stack('st', 'fleet arrival times')
      const st: number[] = []
      const paint = (i: number | null) => {
        A.clear().ptr('i', i)
        TA.clear()
        S.clear()
      }
      for (let i = 0; i < cars.length; i++) {
        TA.set(i, fmt(times[i]))
        paint(i)
        A.role(i, 'active')
        if (st.length) S.role(S.length - 1, 'compare')
        t.step('time', `Car at ${cars[i].p} with speed ${cars[i].s} needs (${T} − ${cars[i].p}) / ${cars[i].s} = ${fmt(times[i])} alone.${st.length ? ` The fleet ahead arrives at ${fmt(st[st.length - 1])}.` : ''}`, { i })
        if (!st.length || times[i] > st[st.length - 1]) {
          st.push(times[i])
          paint(i)
          S.push(fmt(times[i]))
          S.role(S.length - 1, 'new')
          t.step('new', st.length > 1 ? `${fmt(times[i])} > ${fmt(st[st.length - 2])}: it is slower and can never catch the fleet ahead. A new fleet.` : 'The first car always leads a fleet.', { i, fleets: st.length })
        } else {
          paint(i)
          A.role(i, 'dim')
          S.role(S.length - 1, 'compare')
          t.step('join', `${fmt(times[i])} ≤ ${fmt(st[st.length - 1])}: alone it would arrive first, but it cannot pass, so it catches the fleet and slows down.`, { i, fleets: st.length })
        }
      }
      paint(null)
      t.step('done', `${st.length} fleet${st.length === 1 ? '' : 's'} arrive.`, { fleets: st.length })
    }),
}

export const algorithms3: Algorithm[] = [stkNge, stkPrevSmaller, stkVisible, stkSpan, stkSumMin, stkFleet]
