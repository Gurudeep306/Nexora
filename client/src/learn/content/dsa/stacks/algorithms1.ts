import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Stacks — animations, part 1: the stack itself and brackets. */

const ints = (x: unknown, name: string, lo: number, hi: number, maxLen = 12) => {
  const a = (Array.isArray(x) ? x : String(x).split(/[\s,]+/).filter(Boolean)).map(Number)
  if (a.length === 0) throw new Error(`${name} must not be empty.`)
  if (a.length > maxLen) throw new Error(`${name}: at most ${maxLen} values.`)
  for (const v of a) if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name}: every value must be a whole number in [${lo}, ${hi}].`)
  return a
}

/* ───────────────────────── Push, pop, top ───────────────────────── */

type Op = { kind: 'push'; x: number } | { kind: 'pop' } | { kind: 'top' }

const parseOps = (s: unknown): Op[] => {
  const parts = String(s)
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (!parts.length) throw new Error('Give some operations, like: push 4, push 9, pop, top.')
  if (parts.length > 14) throw new Error('At most 14 operations.')
  return parts.map((p) => {
    const m = /^push\s+(-?\d+)$/i.exec(p)
    if (m) {
      const x = Number(m[1])
      if (Math.abs(x) > 999) throw new Error('Keep pushed values between −999 and 999.')
      return { kind: 'push', x }
    }
    if (/^pop$/i.test(p)) return { kind: 'pop' }
    if (/^top$/i.test(p)) return { kind: 'top' }
    throw new Error(`"${p}" is not an operation. Use push x, pop or top.`)
  })
}

export const stkOps: Algorithm = {
  id: 'stk-ops',
  title: 'A stack: push, pop and top all work at one end',
  blurb: 'Last in, first out. Every operation touches only the top, so each one costs O(1).',
  legend: { new: 'just pushed', compare: 'the top, read', removed: 'popped' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'push 4, push 9, top, pop, push 7, push 2, pop, pop, pop, pop' }],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < 9; i++) {
      if (size === 0 || Math.random() < 0.5) {
        ops.push(`push ${rint(1, 30)}`)
        size++
      } else {
        ops.push(Math.random() < 0.75 ? 'pop' : 'top')
        if (ops[ops.length - 1] === 'pop') size--
      }
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
push(x):  a[size] ← x; size ← size + 1          // @push
pop():    if size = 0: report EMPTY              // @empty
          size ← size − 1; return a[size]        // @pop
top():    return a[size − 1]                     // @top`,
    cpp: `
vector<int> st;
void push(int x) { st.push_back(x); }            // @push
int pop() {
    if (st.empty()) throw "EMPTY";               // @empty
    int x = st.back(); st.pop_back(); return x;  // @pop
}
int top() { return st.back(); }                  // @top`,
    java: `
ArrayDeque<Integer> st = new ArrayDeque<>();
void push(int x) { st.push(x); }                 // @push
int pop() {
    if (st.isEmpty()) throw new RuntimeException("EMPTY");   // @empty
    return st.pop();                             // @pop
}
int top() { return st.peek(); }                  // @top`,
    python: `
st = []
def push(x): st.append(x)                        # @push
def pop():
    if not st: raise IndexError("EMPTY")         # @empty
    return st.pop()                              # @pop
def top(): return st[-1]                         # @top`,
    js: `
const st = [];
const push = (x) => st.push(x);                  // @push
const pop = () => {
  if (!st.length) throw new Error('EMPTY');      // @empty
  return st.pop();                               // @pop
};
const top = () => st[st.length - 1];             // @top`,
    c: `
int st[MAXN], size = 0;
void push(int x) { st[size++] = x; }             // @push
int pop(void) {
    if (size == 0) { puts("EMPTY"); return 0; }  // @empty
    return st[--size];                           // @pop
}
int top(void) { return st[size - 1]; }           // @top`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const list = parseOps(ops)
      const S = t.stack('st', 'stack (top at the top)')
      let size = 0
      for (const op of list) {
        S.clear()
        if (op.kind === 'push') {
          S.push(op.x)
          size++
          S.role(S.length - 1, 'new')
          t.step('push', `push ${op.x}: it goes on top. Nothing below it moves.`, { size })
        } else if (size === 0) {
          t.step('empty', `${op.kind} on an empty stack: there is nothing to ${op.kind === 'pop' ? 'remove' : 'read'}. Always check the size first.`, { size })
        } else if (op.kind === 'top') {
          S.role(S.length - 1, 'compare')
          t.step('top', `top reads ${S.peek()!.v} without removing it.`, { size, top: S.peek()!.v })
        } else {
          const v = S.peek()!.v
          S.role(S.length - 1, 'removed')
          t.step('pop', `pop removes ${v}, the value pushed most recently.`, { size, popped: v })
          S.pop()
          size--
        }
      }
      S.clear()
      t.step('pop', size ? `Done. ${size} value${size === 1 ? '' : 's'} left; the first one pushed is at the bottom.` : 'Done. The stack is empty again.', { size })
    }),
}

/* ───────────────────────── Two stacks in one array ───────────────────────── */

export const stkTwoStacks: Algorithm = {
  id: 'stk-two-stacks',
  title: 'Two stacks in one array, growing toward each other',
  blurb: 'Stack 1 grows from the left end, stack 2 from the right. The array is full only when the two tops meet.',
  legend: { new: 'just pushed', removed: 'popped', found: 'stack 1', best: 'stack 2' },
  inputs: [
    { name: 'n', label: 'Array size', type: 'number', default: '6', min: 2, max: 10 },
    { name: 'ops', label: 'Operations (push1 x, push2 x, pop1, pop2)', type: 'string', default: 'push1 5, push2 8, push2 9, push1 4, push1 7, push2 3, push1 6, pop2, pop2, push1 1' },
  ],
  random: () => {
    const ops: string[] = []
    for (let i = 0; i < 9; i++) {
      const k = rint(1, 2)
      ops.push(Math.random() < 0.7 ? `push${k} ${rint(1, 20)}` : `pop${k}`)
    }
    return { n: String(rint(4, 7)), ops: ops.join(', ') }
  },
  code: {
    pseudo: `
t1 ← −1; t2 ← n                                  // stack 1 grows right, stack 2 left
push(k, x):
  if t1 + 1 = t2: report FULL                    // @full
  if k = 1: t1 ← t1 + 1; a[t1] ← x               // @push1
  else:     t2 ← t2 − 1; a[t2] ← x               // @push2
pop(1): return a[t1], t1 ← t1 − 1                // @pop1
pop(2): return a[t2], t2 ← t2 + 1                // @pop2`,
    cpp: `
int a[N], t1 = -1, t2 = N;
bool push(int k, int x) {
    if (t1 + 1 == t2) return false;              // @full
    if (k == 1) a[++t1] = x;                     // @push1
    else a[--t2] = x;                            // @push2
    return true;
}
int pop1() { return a[t1--]; }                   // @pop1
int pop2() { return a[t2++]; }                   // @pop2`,
    java: `
int[] a = new int[N]; int t1 = -1, t2 = N;
boolean push(int k, int x) {
    if (t1 + 1 == t2) return false;              // @full
    if (k == 1) a[++t1] = x;                     // @push1
    else a[--t2] = x;                            // @push2
    return true;
}
int pop1() { return a[t1--]; }                   // @pop1
int pop2() { return a[t2++]; }                   // @pop2`,
    python: `
a, t1, t2 = [0] * N, -1, N
def push(k, x):
    global t1, t2
    if t1 + 1 == t2: return False                # @full
    if k == 1: t1 += 1; a[t1] = x                # @push1
    else: t2 -= 1; a[t2] = x                     # @push2
    return True
def pop1():
    global t1; t1 -= 1; return a[t1 + 1]         # @pop1
def pop2():
    global t2; t2 += 1; return a[t2 - 1]         # @pop2`,
    js: `
const a = new Array(N); let t1 = -1, t2 = N;
function push(k, x) {
  if (t1 + 1 === t2) return false;               // @full
  if (k === 1) a[++t1] = x;                      // @push1
  else a[--t2] = x;                              // @push2
  return true;
}
const pop1 = () => a[t1--];                      // @pop1
const pop2 = () => a[t2++];                      // @pop2`,
    c: `
int a[N], t1 = -1, t2 = N;
int push(int k, int x) {
    if (t1 + 1 == t2) return 0;                  // @full
    if (k == 1) a[++t1] = x;                     // @push1
    else a[--t2] = x;                            // @push2
    return 1;
}
int pop1(void) { return a[t1--]; }               // @pop1
int pop2(void) { return a[t2++]; }               // @pop2`,
  },
  run: ({ n, ops }) =>
    trace((t) => {
      const N = Number(n)
      if (!Number.isInteger(N) || N < 2 || N > 10) throw new Error('Array size must be 2 to 10.')
      const parts = String(ops)
        .split(/[,;\n]+/)
        .map((p) => p.trim())
        .filter(Boolean)
      if (parts.length > 14) throw new Error('At most 14 operations.')
      const A = t.array('a', Array(N).fill(null), { label: 'one array, two stacks' })
      let t1 = -1
      let t2 = N
      const paint = () => {
        A.clear()
        for (let i = 0; i <= t1; i++) A.role(i, 'found')
        for (let i = t2; i < N; i++) A.role(i, 'best')
        A.ptr('t1', t1 >= 0 ? t1 : null).ptr('t2', t2 < N ? t2 : null)
      }
      paint()
      t.step('push1', `Both stacks are empty: t1 = −1 sits before the left end, t2 = ${N} after the right end.`, { t1, t2 })
      for (const p of parts) {
        const m = /^(push|pop)\s*([12])(?:\s+(-?\d+))?$/i.exec(p)
        if (!m) throw new Error(`"${p}" is not an operation. Use push1 x, push2 x, pop1 or pop2.`)
        const k = Number(m[2])
        if (m[1].toLowerCase() === 'push') {
          if (m[3] === undefined) throw new Error(`"${p}" needs a value.`)
          const x = Number(m[3])
          if (t1 + 1 === t2) {
            paint()
            t.step('full', `push${k} ${x}: t1 + 1 = t2, so every cell is used. FULL, even though stack ${k} itself may be short.`, { t1, t2 })
            continue
          }
          if (k === 1) A.set(++t1, x)
          else A.set(--t2, x)
          paint()
          A.role(k === 1 ? t1 : t2, 'new')
          t.step(k === 1 ? 'push1' : 'push2', `push${k} ${x}: ${k === 1 ? 't1 moves right' : 't2 moves left'} and writes ${x}. ${t2 - t1 - 1} free cell${t2 - t1 - 1 === 1 ? '' : 's'} left in the middle.`, { t1, t2 })
        } else {
          const empty = k === 1 ? t1 < 0 : t2 >= N
          if (empty) {
            paint()
            t.step(k === 1 ? 'pop1' : 'pop2', `pop${k}: stack ${k} is empty.`, { t1, t2 })
            continue
          }
          const i = k === 1 ? t1 : t2
          paint()
          A.role(i, 'removed')
          t.step(k === 1 ? 'pop1' : 'pop2', `pop${k} returns ${A.get(i)}. Its cell becomes free for either stack.`, { t1, t2 })
          A.set(i, null)
          if (k === 1) t1--
          else t2++
        }
      }
      paint()
      t.step('pop2', `Done. Stack 1 holds ${t1 + 1}, stack 2 holds ${N - t2}, and no cell was ever wasted.`, { t1, t2 })
    }),
}

/* ───────────────────────── Could this pop order happen? ───────────────────────── */

export const stkValidateSeq: Algorithm = {
  id: 'stk-validate-seq',
  title: 'Could this pop order happen? Replay it on a real stack',
  blurb: 'Push in order; whenever the top is the next value that must come off, pop it at once. Each choice is forced.',
  legend: { active: 'next to push', compare: 'top vs wanted', removed: 'popped', done: 'matched' },
  inputs: [
    { name: 'pushed', label: 'Pushed in this order', type: 'array', default: '1 2 3 4 5', maxLen: 8 },
    { name: 'popped', label: 'Popped in this order', type: 'array', default: '4 5 3 2 1', maxLen: 8 },
  ],
  random: () => {
    const n = rint(4, 6)
    const p = Array.from({ length: n }, (_, i) => i + 1)
    const q = [...p].sort(() => Math.random() - 0.5)
    return { pushed: list(p), popped: list(q) }
  },
  code: {
    pseudo: `
j ← 0                                            // next value that must come off
for x in pushed
  push x                                         // @push
  while stack not empty and top = popped[j]
    pop; j ← j + 1                               // @pop
return j = n                                     // @done`,
    cpp: `
bool possible(vector<int>& pushed, vector<int>& popped) {
    vector<int> st; size_t j = 0;
    for (int x : pushed) {
        st.push_back(x);                         // @push
        while (!st.empty() && st.back() == popped[j]) {
            st.pop_back(); j++;                  // @pop
        }
    }
    return j == popped.size();                   // @done
}`,
    java: `
boolean possible(int[] pushed, int[] popped) {
    Deque<Integer> st = new ArrayDeque<>(); int j = 0;
    for (int x : pushed) {
        st.push(x);                              // @push
        while (!st.isEmpty() && st.peek() == popped[j]) {
            st.pop(); j++;                       // @pop
        }
    }
    return j == popped.length;                   // @done
}`,
    python: `
def possible(pushed, popped):
    st, j = [], 0
    for x in pushed:
        st.append(x)                             # @push
        while st and st[-1] == popped[j]:
            st.pop(); j += 1                     # @pop
    return j == len(popped)                      # @done`,
    js: `
function possible(pushed, popped) {
  const st = []; let j = 0;
  for (const x of pushed) {
    st.push(x);                                  // @push
    while (st.length && st[st.length - 1] === popped[j]) {
      st.pop(); j++;                             // @pop
    }
  }
  return j === popped.length;                    // @done
}`,
    c: `
int possible(int *pushed, int *popped, int n, int *st) {
    int top = 0, j = 0;
    for (int i = 0; i < n; i++) {
        st[top++] = pushed[i];                   // @push
        while (top > 0 && st[top - 1] == popped[j]) {
            top--; j++;                          // @pop
        }
    }
    return j == n;                               // @done
}`,
  },
  run: ({ pushed, popped }) =>
    trace((t) => {
      const p = ints(pushed, 'Pushed', -99, 99, 8)
      const q = ints(popped, 'Popped', -99, 99, 8)
      if (p.length !== q.length) throw new Error('Both orders need the same number of values.')
      if (new Set(p).size !== p.length) throw new Error('Pushed values must be distinct.')
      if ([...p].sort((a, b) => a - b).join() !== [...q].sort((a, b) => a - b).join()) throw new Error('Popped must use exactly the pushed values.')
      const P = t.array('pushed', p, { label: 'pushed' })
      const Q = t.array('popped', q, { label: 'popped' })
      const S = t.stack('st', 'stack')
      const st: number[] = []
      let j = 0
      for (let i = 0; i < p.length; i++) {
        P.clear().ptr('i', i)
        for (let k = 0; k < i; k++) P.role(k, 'dim')
        Q.clear().ptr('j', j < q.length ? j : null)
        for (let k = 0; k < j; k++) Q.role(k, 'done')
        S.clear()
        st.push(p[i])
        S.push(p[i])
        P.role(i, 'active')
        t.step('push', `Push ${p[i]}. The next value that must come off is ${q[j]}.`, { i, j })
        while (st.length && st[st.length - 1] === q[j]) {
          P.clear().ptr('i', i)
          for (let k = 0; k <= i; k++) P.role(k, 'dim')
          S.clear().role(S.length - 1, 'removed')
          Q.clear().role(j, 'compare')
          for (let k = 0; k < j; k++) Q.role(k, 'done')
          t.step('pop', `The top is ${q[j]}, exactly the value wanted next, so pop it now. Waiting would bury it.`, { i, j })
          st.pop()
          S.pop()
          j++
          Q.ptr('j', j < q.length ? j : null)
        }
      }
      P.clear().ptr('i', null)
      Q.clear()
      for (let k = 0; k < j; k++) Q.role(k, 'done')
      S.clear()
      if (j === q.length) t.step('done', 'Every value came off in the wanted order: YES, this pop order can happen.', { j })
      else {
        Q.role(j, 'removed')
        if (S.length) S.role(S.length - 1, 'compare')
        t.step('done', `Stuck: nothing is left to push, and the top is ${st[st.length - 1]}, not ${q[j]}. ${q[j]} is buried, so the answer is NO.`, { j })
      }
    }),
}

/* ───────────────────────── Balanced brackets ───────────────────────── */

const OPEN = '([{'
const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

export const stkBrackets: Algorithm = {
  id: 'stk-brackets',
  title: 'Balanced brackets: the most recent open bracket must close first',
  blurb: 'Push every opener. A closer must match the top. At the end the stack must be empty.',
  legend: { active: 'reading', compare: 'closer and the open bracket it needs', removed: 'mismatch', done: 'matched' },
  inputs: [{ name: 's', label: 'Brackets', type: 'string', default: '{[()]}([)]' }],
  random: () => {
    const pool = ['{[()]}', '([)]', '(()', '[]{}()', '{[}]', '(([]))', '())']
    return { s: pool[rint(0, pool.length - 1)] }
  },
  code: {
    pseudo: `
for c in s
  if c is an opener: push c                      // @open
  else if stack empty or top ≠ partner(c)
    return NO                                    // @mismatch
  else pop                                       // @match
return stack is empty                            // @done`,
    cpp: `
bool balanced(const string& s) {
    string st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push_back(c);   // @open
        else if (st.empty() || st.back() != partner(c))
            return false;                                       // @mismatch
        else st.pop_back();                                     // @match
    }
    return st.empty();                                          // @done
}`,
    java: `
boolean balanced(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') st.push(c);       // @open
        else if (st.isEmpty() || st.peek() != partner(c))
            return false;                                       // @mismatch
        else st.pop();                                          // @match
    }
    return st.isEmpty();                                        // @done
}`,
    python: `
def balanced(s):
    st = []
    for c in s:
        if c in '([{': st.append(c)                             # @open
        elif not st or st[-1] != PARTNER[c]:
            return False                                        # @mismatch
        else: st.pop()                                          # @match
    return not st                                               # @done`,
    js: `
function balanced(s) {
  const st = [];
  for (const c of s) {
    if ('([{'.includes(c)) st.push(c);                          // @open
    else if (!st.length || st[st.length - 1] !== PARTNER[c])
      return false;                                             // @mismatch
    else st.pop();                                              // @match
  }
  return st.length === 0;                                       // @done
}`,
    c: `
int balanced(const char *s, char *st) {
    int top = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') st[top++] = c;    // @open
        else if (top == 0 || st[top - 1] != partner(c))
            return 0;                                           // @mismatch
        else top--;                                             // @match
    }
    return top == 0;                                            // @done
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).replace(/\s+/g, '')
      if (!str.length) throw new Error('Type some brackets.')
      if (str.length > 14) throw new Error('At most 14 brackets.')
      if (!/^[()[\]{}]+$/.test(str)) throw new Error('Use only ( ) [ ] { }.')
      const A = t.array('s', str.split(''), { label: 'input' })
      const S = t.stack('st', 'open brackets (innermost on top)')
      const st: number[] = []
      const done = new Set<number>()
      const paint = (i: number | null) => {
        A.clear().ptr('i', i)
        for (const k of done) A.role(k, 'done')
        S.clear()
      }
      for (let i = 0; i < str.length; i++) {
        const c = str[i]
        if (OPEN.includes(c)) {
          paint(i)
          A.role(i, 'active')
          st.push(i)
          S.push(c)
          t.step('open', `${c} opens a group. Push it: it must close before anything opened earlier.`, { i, open: st.length })
          continue
        }
        if (!st.length || str[st[st.length - 1]] !== PAIR[c]) {
          paint(i)
          A.role(i, 'removed')
          if (st.length) S.role(S.length - 1, 'compare')
          t.step('mismatch', st.length ? `${c} needs ${PAIR[c]} on top, but the top is ${str[st[st.length - 1]]}. Not balanced.` : `${c} arrives, but nothing is open. Not balanced.`, { i, open: st.length })
          return
        }
        const k = st.pop()!
        paint(i)
        A.role(i, 'compare').role(k, 'compare')
        S.role(S.length - 1, 'compare')
        t.step('match', `${c} matches the top ${str[k]}. Pop: that group is closed.`, { i, open: st.length })
        S.pop()
        done.add(i).add(k)
      }
      paint(null)
      if (st.length) {
        S.role(S.length - 1, 'removed')
        t.step('done', `The input ended with ${st.length} bracket${st.length === 1 ? '' : 's'} still open. Not balanced.`, { open: st.length })
      } else t.step('done', 'Every closer matched and the stack is empty: balanced.', { open: 0 })
    }),
}

/* ───────────────────────── Longest balanced stretch ───────────────────────── */

export const stkLongestValid: Algorithm = {
  id: 'stk-longest-valid',
  title: 'Longest balanced stretch: push indices, keep a wall at the bottom',
  blurb: 'The cell under the top is where the current balanced run starts. i − top is its length.',
  legend: { active: 'reading', window: 'balanced run ending here', best: 'longest so far', pivot: 'wall' },
  inputs: [{ name: 's', label: 'Brackets ( and )', type: 'string', default: ')()())(()())' }],
  random: () => ({ s: Array.from({ length: rint(8, 12) }, () => (Math.random() < 0.55 ? '(' : ')')).join('') }),
  code: {
    pseudo: `
stack ← [−1]; best ← 0                           // −1 is a wall before the string
for i ← 0 to n − 1
  if s[i] = '(': push i                          // @push
  else
    pop
    if stack empty: push i                       // unmatched ')' is the new wall   @wall
    else best ← max(best, i − top)               // @measure
return best                                      // @done`,
    cpp: `
int longest(const string& s) {
    vector<int> st = {-1}; int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') { st.push_back(i); continue; }     // @push
        st.pop_back();
        if (st.empty()) st.push_back(i);                    // @wall
        else best = max(best, i - st.back());               // @measure
    }
    return best;                                            // @done
}`,
    java: `
int longest(String s) {
    Deque<Integer> st = new ArrayDeque<>(); st.push(-1); int best = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') { st.push(i); continue; }   // @push
        st.pop();
        if (st.isEmpty()) st.push(i);                       // @wall
        else best = Math.max(best, i - st.peek());          // @measure
    }
    return best;                                            // @done
}`,
    python: `
def longest(s):
    st, best = [-1], 0
    for i, c in enumerate(s):
        if c == '(':
            st.append(i); continue                          # @push
        st.pop()
        if not st: st.append(i)                             # @wall
        else: best = max(best, i - st[-1])                  # @measure
    return best                                             # @done`,
    js: `
function longest(s) {
  const st = [-1]; let best = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') { st.push(i); continue; }             // @push
    st.pop();
    if (!st.length) st.push(i);                             // @wall
    else best = Math.max(best, i - st[st.length - 1]);      // @measure
  }
  return best;                                              // @done
}`,
    c: `
int longest(const char *s, int *st) {
    int top = 0, best = 0;
    st[top++] = -1;
    for (int i = 0; s[i]; i++) {
        if (s[i] == '(') { st[top++] = i; continue; }       // @push
        top--;
        if (top == 0) st[top++] = i;                        // @wall
        else if (i - st[top - 1] > best) best = i - st[top - 1];   // @measure
    }
    return best;                                            // @done
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).replace(/\s+/g, '')
      if (!str.length) throw new Error('Type some brackets.')
      if (str.length > 14) throw new Error('At most 14 brackets.')
      if (!/^[()]+$/.test(str)) throw new Error('Use only ( and ).')
      const A = t.array('s', str.split(''), { label: 'input' })
      const S = t.stack('st', 'indices (bottom = wall)')
      const st: number[] = [-1]
      S.push(-1)
      let best = 0
      let bestRange: [number, number] | null = null
      const paint = (i: number) => {
        A.clear().ptr('i', i)
        const wall = st[0]
        if (wall >= 0) A.role(wall, 'pivot')
        A.range(bestRange ? [{ from: bestRange[0], to: bestRange[1], role: 'best', label: `best ${best}` }] : [])
        S.clear()
      }
      for (let i = 0; i < str.length; i++) {
        if (str[i] === '(') {
          st.push(i)
          paint(i)
          S.push(i)
          S.role(S.length - 1, 'new')
          t.step('push', `( at ${i}: push its index. It is waiting for a partner.`, { i, best })
          continue
        }
        st.pop()
        S.pop()
        if (!st.length) {
          st.push(i)
          paint(i)
          S.push(i)
          t.step('wall', `) at ${i} has no partner. Nothing balanced can cross it, so it becomes the new wall.`, { i, best })
          continue
        }
        const len = i - st[st.length - 1]
        if (len > best) {
          best = len
          bestRange = [st[st.length - 1] + 1, i]
        }
        paint(i)
        A.role(i, 'active')
        A.range([
          ...(bestRange && (bestRange[0] !== st[st.length - 1] + 1 || bestRange[1] !== i) ? [{ from: bestRange[0], to: bestRange[1], role: 'best' as const, label: `best ${best}` }] : []),
          { from: st[st.length - 1] + 1, to: i, role: 'window', label: `${len}` },
        ])
        t.step('measure', `) at ${i} matched. The top is now ${st[st.length - 1]}, so the balanced run ending here is ${i} − ${st[st.length - 1]} = ${len} long. Best: ${best}.`, { i, best })
      }
      paint(-1)
      A.ptr('i', null)
      t.step('done', `Longest balanced stretch: ${best}. One pass, each index pushed and popped at most once.`, { best })
    }),
}

export const algorithms1: Algorithm[] = [stkOps, stkTwoStacks, stkValidateSeq, stkBrackets, stkLongestValid]
