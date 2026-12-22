import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Queues — animations, part 1: the queue itself, the circular buffer, and first uses. */

export const ints = (x: unknown, name: string, lo: number, hi: number, maxLen = 12, minLen = 1) => {
  const a = (Array.isArray(x) ? x : String(x).split(/[\s,]+/).filter(Boolean)).map(Number)
  if (a.length < minLen) throw new Error(minLen === 1 ? `${name} must not be empty.` : `${name}: at least ${minLen} values.`)
  if (a.length > maxLen) throw new Error(`${name}: at most ${maxLen} values.`)
  for (const v of a) if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name}: every value must be a whole number in [${lo}, ${hi}].`)
  return a
}

export const num = (x: unknown, name: string, lo: number, hi: number) => {
  const v = Number(x)
  if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name} must be a whole number in [${lo}, ${hi}].`)
  return v
}

/* ───────────────────────── Enqueue, dequeue, front ───────────────────────── */

type Op = { kind: 'enqueue'; x: number } | { kind: 'dequeue' } | { kind: 'front' }

const parseOps = (s: unknown): Op[] => {
  const parts = String(s)
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (!parts.length) throw new Error('Give some operations, like: enqueue 4, enqueue 9, dequeue, front.')
  if (parts.length > 14) throw new Error('At most 14 operations.')
  return parts.map((p) => {
    const m = /^enqueue\s+(-?\d+)$/i.exec(p)
    if (m) {
      const x = Number(m[1])
      if (Math.abs(x) > 999) throw new Error('Keep values between −999 and 999.')
      return { kind: 'enqueue', x }
    }
    if (/^dequeue$/i.test(p)) return { kind: 'dequeue' }
    if (/^front$/i.test(p)) return { kind: 'front' }
    throw new Error(`"${p}" is not an operation. Use enqueue x, dequeue or front.`)
  })
}

export const queOps: Algorithm = {
  id: 'que-ops',
  title: 'A queue: join at the back, leave from the front',
  blurb: 'First in, first out. An array with a head index and a tail index makes every operation O(1).',
  legend: { write: 'just written at tail', compare: 'the front, read', removed: 'dequeued', dim: 'already left' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'enqueue 4, enqueue 9, enqueue 7, dequeue, front, enqueue 2, dequeue, dequeue, enqueue 5, dequeue, dequeue, dequeue' }],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < 10; i++) {
      if (size === 0 || Math.random() < 0.55) {
        ops.push(`enqueue ${rint(1, 30)}`)
        size++
      } else {
        ops.push(Math.random() < 0.8 ? 'dequeue' : 'front')
        if (ops[ops.length - 1] === 'dequeue') size--
      }
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
enqueue(x): a[tail] ← x; tail ← tail + 1        // @enq
dequeue():  if head = tail: report EMPTY         // @empty
            head ← head + 1; return a[head − 1]  // @deq
front():    return a[head]                       // @front`,
    cpp: `
vector<int> a(MAXQ); int head = 0, tail = 0;     // the queue is a[head..tail-1]
void enqueue(int x) { a[tail++] = x; }           // @enq
int dequeue() {
    if (head == tail) throw "EMPTY";             // @empty
    return a[head++];                            // @deq
}
int front() { return a[head]; }                  // @front`,
    java: `
int[] a = new int[MAXQ]; int head = 0, tail = 0; // the queue is a[head..tail-1]
void enqueue(int x) { a[tail++] = x; }           // @enq
int dequeue() {
    if (head == tail) throw new RuntimeException("EMPTY");   // @empty
    return a[head++];                            // @deq
}
int front() { return a[head]; }                  // @front`,
    python: `
from collections import deque
q = deque()
def enqueue(x): q.append(x)                      # @enq
def dequeue():
    if not q: raise IndexError("EMPTY")          # @empty
    return q.popleft()                           # @deq
def front(): return q[0]                         # @front`,
    js: `
const a = []; let head = 0;                      // never shift(): it is O(n)
const enqueue = (x) => a.push(x);                // @enq
const dequeue = () => {
  if (head === a.length) throw new Error('EMPTY');   // @empty
  return a[head++];                              // @deq
};
const front = () => a[head];                     // @front`,
    c: `
int a[MAXQ], head = 0, tail = 0;                 /* the queue is a[head..tail-1] */
void enqueue(int x) { a[tail++] = x; }           // @enq
int dequeue(void) {
    if (head == tail) { puts("EMPTY"); return 0; }   // @empty
    return a[head++];                            // @deq
}
int front(void) { return a[head]; }              // @front`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const L = parseOps(ops)
      const cap = Math.max(1, L.filter((o) => o.kind === 'enqueue').length)
      const A = t.array('a', Array(cap).fill(null), { label: 'the array: cells head … tail − 1 are the queue' })
      let head = 0
      let tail = 0
      const paint = () => {
        A.clear().ptr('head', head).ptr('tail', tail < cap ? tail : null)
        for (let k = 0; k < head; k++) A.role(k, 'dim')
      }
      for (const op of L) {
        paint()
        if (op.kind === 'enqueue') {
          A.set(tail, op.x)
          A.role(tail, 'write')
          tail++
          t.step('enq', `enqueue ${op.x}: write it at tail, then move tail on. It joins the back; nobody in front moves.`, { head, tail, size: tail - head })
        } else if (head === tail) {
          t.step('empty', `${op.kind} on an empty queue (head = tail): nothing to ${op.kind === 'dequeue' ? 'remove' : 'read'}. Always check first.`, { head, tail, size: 0 })
        } else if (op.kind === 'front') {
          A.role(head, 'compare')
          t.step('front', `front reads ${A.get(head)} at head without removing it: the oldest value still waiting.`, { head, tail, front: A.get(head) })
        } else {
          const v = A.get(head)
          A.role(head, 'removed')
          t.step('deq', `dequeue gives ${v}: of everything still waiting, it arrived first.`, { head, tail, out: v })
          head++
        }
      }
      paint()
      t.step('deq', head === tail ? 'Done: head = tail, so the queue is empty. Each operation moved one index by one: O(1).' : `Done: ${tail - head} value${tail - head === 1 ? '' : 's'} still waiting, oldest at head. Each operation moved one index by one: O(1).`, { head, tail, size: tail - head })
    }),
}

/* ───────────────────────── Pass the parcel ───────────────────────── */

export const queHotPotato: Algorithm = {
  id: 'que-hot-potato',
  title: 'Pass the parcel: rotate k − 1 times, then the front is out',
  blurb: 'Passing moves the front child to the back. After k − 1 passes, the child at the front leaves.',
  legend: { active: 'holding the parcel', removed: 'out' },
  inputs: [
    { name: 'n', label: 'Children', type: 'number', default: '6', min: 2, max: 8 },
    { name: 'k', label: 'Every k-th leaves', type: 'number', default: '3', min: 1, max: 6 },
  ],
  random: () => ({ n: String(rint(4, 8)), k: String(rint(2, 5)) }),
  code: {
    pseudo: `
q ← 1, 2, …, n
while size of q > 1
  repeat k − 1 times: enqueue(dequeue())       // pass the parcel   @pass
  print dequeue()                              // the front is out  @out
print front                                    // the winner        @win`,
    cpp: `
queue<int> q; for (int i = 1; i <= n; i++) q.push(i);
while (q.size() > 1) {
    for (int r = 0; r < k - 1; r++) { q.push(q.front()); q.pop(); }   // @pass
    cout << q.front() << ' '; q.pop();                               // @out
}
cout << q.front();                                                    // @win`,
    java: `
ArrayDeque<Integer> q = new ArrayDeque<>();
for (int i = 1; i <= n; i++) q.addLast(i);
while (q.size() > 1) {
    for (int r = 0; r < k - 1; r++) q.addLast(q.pollFirst());        // @pass
    System.out.print(q.pollFirst() + " ");                           // @out
}
System.out.println(q.peekFirst());                                    // @win`,
    python: `
q = deque(range(1, n + 1))
while len(q) > 1:
    for _ in range(k - 1): q.append(q.popleft())    # @pass
    print(q.popleft(), end=' ')                     # @out
print(q[0])                                         # @win`,
    js: `
const q = Array.from({ length: n }, (_, i) => i + 1);
let head = 0;
while (q.length - head > 1) {
  for (let r = 0; r < k - 1; r++) q.push(q[head++]);   // @pass
  out.push(q[head++]);                                // @out
}
out.push(q[head]);                                    // @win`,
    c: `
int q[MAXQ], head = 0, tail = 0;
for (int i = 1; i <= n; i++) q[tail++] = i;
while (tail - head > 1) {
    for (int r = 0; r < k - 1; r++) q[tail++] = q[head++];   // @pass
    printf("%d ", q[head++]);                               // @out
}
printf("%d\\n", q[head]);                                    // @win`,
  },
  run: ({ n, k }) =>
    trace((t) => {
      const N = num(n, 'Children', 2, 8)
      const K = num(k, 'k', 1, 6)
      const Q = t.queue('q', 'children in passing order (front on the left)')
      const out: number[] = []
      for (let i = 1; i <= N; i++) Q.push(i)
      Q.role(0, 'active')
      t.step('pass', `Children 1 to ${N} queue up. Child 1 holds the parcel. Each pass sends the front child to the back.`, { out: '' })
      while (Q.length > 1) {
        for (let r = 0; r < K - 1; r++) {
          const v = Q.pop()!.v
          Q.push(v)
          Q.clear().role(0, 'active')
          t.step('pass', `Pass ${r + 1} of ${K - 1}: child ${v} hands it on and goes to the back. Child ${Q.peek()!.v} holds it now.`, { out: out.join(' ') })
        }
        Q.clear().role(0, 'removed')
        const v = Q.peek()!.v as number
        t.step('out', `Child ${v} is at the front after ${K - 1} pass${K - 1 === 1 ? '' : 'es'}: out.`, { out: out.join(' ') })
        Q.pop()
        out.push(v)
        Q.clear()
      }
      Q.clear().role(0, 'active')
      t.step('win', `Only child ${Q.peek()!.v} is left: the winner. Leaving order: ${out.join(', ')}.`, { out: out.join(' '), winner: Q.peek()!.v })
    }),
}

/* ───────────────────────── Recent requests ───────────────────────── */

export const queRecent: Algorithm = {
  id: 'que-recent',
  title: 'Recent requests: old times leave from the front',
  blurb: 'Times only grow, so a request that is too old now stays too old. It can leave the queue for good.',
  legend: { new: 'just arrived', removed: 'older than t − 3000', window: 'still counted' },
  inputs: [{ name: 'times', label: 'Request times (ms, increasing)', type: 'array', default: '1 1200 2900 3500 4600 7000 9000', maxLen: 10 }],
  random: () => {
    let x = 0
    return { times: list(Array.from({ length: rint(6, 9) }, () => (x += rint(200, 1800)))) }
  },
  code: {
    pseudo: `
for each time t
  enqueue t                                     // @arrive
  while front < t − 3000: dequeue               // too old for ever   @drop
  print size                                    // @count`,
    cpp: `
queue<int> q;
int ping(int t) {
    q.push(t);                                  // @arrive
    while (q.front() < t - 3000) q.pop();       // @drop
    return q.size();                            // @count
}`,
    java: `
ArrayDeque<Integer> q = new ArrayDeque<>();
int ping(int t) {
    q.addLast(t);                               // @arrive
    while (q.peekFirst() < t - 3000) q.pollFirst();   // @drop
    return q.size();                            // @count
}`,
    python: `
q = deque()
def ping(t):
    q.append(t)                                 # @arrive
    while q[0] < t - 3000: q.popleft()          # @drop
    return len(q)                               # @count`,
    js: `
const q = []; let head = 0;
function ping(t) {
  q.push(t);                                    // @arrive
  while (q[head] < t - 3000) head++;            // @drop
  return q.length - head;                       // @count
}`,
    c: `
int q[MAXQ], head = 0, tail = 0;
int ping(int t) {
    q[tail++] = t;                              // @arrive
    while (q[head] < t - 3000) head++;          // @drop
    return tail - head;                         // @count
}`,
  },
  run: ({ times }) =>
    trace((t) => {
      const ts = ints(times, 'Times', 1, 99999, 10)
      for (let i = 1; i < ts.length; i++) if (ts[i] <= ts[i - 1]) throw new Error('Times must increase strictly.')
      const Q = t.queue('q', 'requests in the last 3000 ms')
      const counts: number[] = []
      for (const x of ts) {
        Q.clear()
        Q.push(x)
        Q.role(Q.length - 1, 'new')
        t.step('arrive', `A request at ${x}. It counts the range [${x - 3000}, ${x}].`, { t: x, from: x - 3000 })
        while ((Q.peek()!.v as number) < x - 3000) {
          Q.clear().role(0, 'removed')
          t.step('drop', `${Q.peek()!.v} < ${x - 3000}: too old. Later requests come even later, so it will never count again. Dequeue it.`, { t: x, from: x - 3000 })
          Q.pop()
        }
        Q.clear()
        counts.push(Q.length)
        t.step('count', `The front ${Q.peek()!.v} is in range, so everything behind it is too. Answer: ${Q.length}.`, { t: x, count: Q.length })
      }
      t.step('count', `Answers: ${counts.join(' ')}. Each request joined once and left at most once: O(n) in total.`, { answers: counts.join(' ') })
    }),
}

/* ───────────────────────── First unique letter ───────────────────────── */

export const queFirstUnique: Algorithm = {
  id: 'que-first-unique',
  title: 'First unique letter in a stream: clean only the front',
  blurb: 'A repeated letter can never be unique again. When it reaches the front, drop it; the front is the answer.',
  legend: { new: 'just arrived', removed: 'repeated: dropped', found: 'first unique' },
  inputs: [{ name: 's', label: 'Stream', type: 'string', default: 'aabcbcd' }],
  random: () => ({ s: Array.from({ length: rint(6, 9) }, () => 'abcd'[rint(0, 3)]).join('') }),
  code: {
    pseudo: `
for each letter c
  count[c] ← count[c] + 1; enqueue c            // @arrive
  while front has count > 1: dequeue            // never unique again   @drop
  print front, or # if empty                    // @answer`,
    cpp: `
int cnt[26] = {0}; queue<char> q; string out;
for (char c : s) {
    cnt[c - 'a']++; q.push(c);                          // @arrive
    while (!q.empty() && cnt[q.front() - 'a'] > 1) q.pop();   // @drop
    out += q.empty() ? '#' : q.front();                 // @answer
}`,
    java: `
int[] cnt = new int[26]; ArrayDeque<Character> q = new ArrayDeque<>();
for (char c : s.toCharArray()) {
    cnt[c - 'a']++; q.addLast(c);                       // @arrive
    while (!q.isEmpty() && cnt[q.peekFirst() - 'a'] > 1) q.pollFirst();   // @drop
    out.append(q.isEmpty() ? '#' : q.peekFirst());      // @answer
}`,
    python: `
cnt, q, out = Counter(), deque(), []
for c in s:
    cnt[c] += 1; q.append(c)                    # @arrive
    while q and cnt[q[0]] > 1: q.popleft()      # @drop
    out.append(q[0] if q else '#')              # @answer`,
    js: `
const cnt = {}, q = []; let head = 0;
for (const c of s) {
  cnt[c] = (cnt[c] || 0) + 1; q.push(c);                 // @arrive
  while (head < q.length && cnt[q[head]] > 1) head++;    // @drop
  out.push(head < q.length ? q[head] : '#');             // @answer
}`,
    c: `
int cnt[26] = {0}, head = 0, tail = 0; char q[MAXN];
for (int i = 0; s[i]; i++) {
    cnt[s[i] - 'a']++; q[tail++] = s[i];                 // @arrive
    while (head < tail && cnt[q[head] - 'a'] > 1) head++;   // @drop
    out[i] = head < tail ? q[head] : '#';                // @answer
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).trim()
      if (!/^[a-z]{1,12}$/.test(str)) throw new Error('Use 1 to 12 lowercase letters.')
      const Q = t.queue('q', 'letters that may still be unique (oldest first)')
      const cnt: Record<string, number> = {}
      let out = ''
      for (const c of str) {
        cnt[c] = (cnt[c] ?? 0) + 1
        Q.clear()
        Q.push(c)
        Q.role(Q.length - 1, 'new')
        t.step('arrive', cnt[c] === 1 ? `'${c}' arrives for the first time. It joins the back.` : `'${c}' arrives again: now seen ${cnt[c]} times. It can never be unique again, but it only matters once it reaches the front.`, { c, count: cnt[c], out })
        while (Q.length && cnt[Q.peek()!.v as string] > 1) {
          Q.clear().role(0, 'removed')
          t.step('drop', `The front '${Q.peek()!.v}' has been seen ${cnt[Q.peek()!.v as string]} times: drop it for good.`, { out })
          Q.pop()
        }
        Q.clear()
        if (Q.length) Q.role(0, 'found')
        out += Q.length ? (Q.peek()!.v as string) : '#'
        t.step('answer', Q.length ? `The front '${Q.peek()!.v}' was seen once: it is the first unique letter so far.` : 'The queue is empty: no unique letter yet, answer #.', { out })
      }
      Q.clear()
      t.step('answer', `Output: ${out}. Each letter joined once and left at most once: O(n).`, { out })
    }),
}

/* ───────────────────────── Binary numbers ───────────────────────── */

export const queBinary: Algorithm = {
  id: 'que-binary',
  title: 'Binary numbers 1 to n: take one, add its two children',
  blurb: 'x0 and x1 come after every shorter number and after each other. A queue gives them out in exactly that order.',
  legend: { active: 'taken from the front', new: 'joined the back' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '7', min: 1, max: 10 }],
  random: () => ({ n: String(rint(5, 10)) }),
  code: {
    pseudo: `
q ← "1"
repeat n times
  x ← dequeue; print x                          // @take
  enqueue x + "0"; enqueue x + "1"              // its children wait   @children`,
    cpp: `
queue<string> q; q.push("1");
for (int i = 0; i < n; i++) {
    string x = q.front(); q.pop(); cout << x << ' ';   // @take
    q.push(x + "0"); q.push(x + "1");                  // @children
}`,
    java: `
ArrayDeque<String> q = new ArrayDeque<>(); q.addLast("1");
for (int i = 0; i < n; i++) {
    String x = q.pollFirst(); System.out.print(x + " ");   // @take
    q.addLast(x + "0"); q.addLast(x + "1");                // @children
}`,
    python: `
q = deque(['1'])
for _ in range(n):
    x = q.popleft(); print(x, end=' ')          # @take
    q.append(x + '0'); q.append(x + '1')        # @children`,
    js: `
const q = ['1']; let head = 0;
for (let i = 0; i < n; i++) {
  const x = q[head++]; out.push(x);             // @take
  q.push(x + '0', x + '1');                     // @children
}`,
    c: `
int q[MAXQ], head = 0, tail = 0; q[tail++] = 1;   /* store numbers, print in binary */
for (int i = 0; i < n; i++) {
    int x = q[head++]; print_bin(x);            // @take
    q[tail++] = 2 * x; q[tail++] = 2 * x + 1;   // @children
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = num(n, 'n', 1, 10)
      const Q = t.queue('q', 'waiting strings (front on the left)')
      const out: string[] = []
      Q.push('1')
      for (let i = 0; i < N; i++) {
        Q.clear().role(0, 'active')
        const x = Q.peek()!.v as string
        out.push(x)
        t.step('take', `Take ${x} from the front and print it: that is ${parseInt(x, 2)} in binary.`, { printed: out.join(' ') })
        Q.pop()
        Q.push(x + '0')
        Q.push(x + '1')
        Q.clear().role(Q.length - 1, 'new')
        t.step('children', `${x}0 and ${x}1 join the back. They are longer than everything ahead of them, so they come out later, in order.`, { printed: out.join(' ') })
      }
      Q.clear()
      t.step('take', `Printed ${out.join(' ')}: 1 to ${N}. The queue walks the tree of binary strings level by level.`, { printed: out.join(' ') })
    }),
}

/* ───────────────────────── Circular queue ───────────────────────── */

type COp = { kind: 'enqueue'; x: number } | { kind: 'dequeue' }

export const queCircular: Algorithm = {
  id: 'que-circular',
  title: 'A circular queue: after the last cell comes cell 0',
  blurb: 'A fixed array reused forever. The back is (head + size) mod k; a size counter tells full from empty.',
  legend: { write: 'just written', removed: 'dequeued', window: 'the queue', dim: 'free cell' },
  inputs: [
    { name: 'k', label: 'Capacity k', type: 'number', default: '4', min: 1, max: 8 },
    { name: 'ops', label: 'Operations', type: 'string', default: 'enqueue 5, enqueue 8, enqueue 1, dequeue, dequeue, enqueue 6, enqueue 3, enqueue 9, enqueue 2, dequeue' },
  ],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < 10; i++) {
      if (size === 0 || Math.random() < 0.6) {
        ops.push(`enqueue ${rint(1, 30)}`)
        size++
      } else {
        ops.push('dequeue')
        size--
      }
    }
    return { k: '4', ops: ops.join(', ') }
  },
  code: {
    pseudo: `
enqueue(x): if size = k: report FULL                   // @full
            a[(head + size) mod k] ← x; size ← size + 1  // @enq
dequeue():  x ← a[head]
            head ← (head + 1) mod k; size ← size − 1     // @deq`,
    cpp: `
bool enqueue(int x) {
    if (size == k) return false;                 // @full
    a[(head + size++) % k] = x; return true;     // @enq
}
int dequeue() {
    int x = a[head]; head = (head + 1) % k; size--; return x;   // @deq
}`,
    java: `
boolean enqueue(int x) {
    if (size == k) return false;                 // @full
    a[(head + size++) % k] = x; return true;     // @enq
}
int dequeue() {
    int x = a[head]; head = (head + 1) % k; size--; return x;   // @deq
}`,
    python: `
def enqueue(x):
    global size
    if size == k: return False                   # @full
    a[(head + size) % k] = x; size += 1; return True   # @enq
def dequeue():
    global head, size
    x = a[head]; head = (head + 1) % k; size -= 1; return x   # @deq`,
    js: `
function enqueue(x) {
  if (size === k) return false;                  // @full
  a[(head + size++) % k] = x; return true;       // @enq
}
function dequeue() {
  const x = a[head]; head = (head + 1) % k; size--; return x;   // @deq
}`,
    c: `
int enqueue(int x) {
    if (size == k) return 0;                     // @full
    a[(head + size++) % k] = x; return 1;        // @enq
}
int dequeue(void) {
    int x = a[head]; head = (head + 1) % k; size--; return x;   // @deq
}`,
  },
  run: ({ k, ops }) =>
    trace((t) => {
      const K = num(k, 'Capacity', 1, 8)
      const parts = String(ops).split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)
      if (!parts.length || parts.length > 14) throw new Error('Give 1 to 14 operations: enqueue x or dequeue.')
      const L: COp[] = parts.map((p) => {
        const m = /^enqueue\s+(-?\d+)$/i.exec(p)
        if (m) return { kind: 'enqueue', x: Number(m[1]) }
        if (/^dequeue$/i.test(p)) return { kind: 'dequeue' }
        throw new Error(`"${p}" is not an operation. Use enqueue x or dequeue.`)
      })
      const A = t.array('a', Array(K).fill(null), { label: `a fixed array of ${K} cells, used in a circle` })
      let head = 0
      let size = 0
      const paint = () => {
        A.clear().ptr('head', size ? head : null).ptr('back', size < K ? (head + size) % K : null)
        for (let c = 0; c < K; c++) {
          const inQ = (c - head + K) % K < size
          if (!inQ) A.role(c, 'dim')
        }
      }
      for (const op of L) {
        paint()
        if (op.kind === 'enqueue') {
          if (size === K) {
            t.step('full', `size = ${K} = k: every cell holds a value. enqueue ${op.x} reports FULL.`, { head, size })
            continue
          }
          const at = (head + size) % K
          A.set(at, op.x)
          size++
          paint()
          A.role(at, 'write')
          t.step('enq', at < head || (at === 0 && head > 0) ? `enqueue ${op.x}: (${head} + ${size - 1}) mod ${K} = ${at}. The back wrapped round to the start, into a cell freed earlier.` : `enqueue ${op.x}: it goes in cell (${head} + ${size - 1}) mod ${K} = ${at}.`, { head, size })
        } else {
          if (size === 0) {
            t.step('deq', 'dequeue on an empty queue: size = 0, report EMPTY.', { head, size })
            continue
          }
          const v = A.get(head)
          A.role(head, 'removed')
          t.step('deq', `dequeue gives ${v} from cell ${head}. head moves to (${head} + 1) mod ${K} = ${(head + 1) % K}.`, { head, size, out: v })
          A.set(head, null)
          head = (head + 1) % K
          size--
        }
      }
      paint()
      t.step('deq', `Done: ${size} value${size === 1 ? '' : 's'} in ${K} cells. Nothing ever moved; only head and size changed.`, { head, size })
    }),
}

/* ───────────────────────── Petrol pumps ───────────────────────── */

export const queTour: Algorithm = {
  id: 'que-tour',
  title: 'Petrol pumps: drop the whole queue when the tank runs dry',
  blurb: 'If the truck runs dry at pump i, no pump between the start and i can be the start either. Begin again after i.',
  legend: { window: 'pumps since the start', removed: 'ran dry here', found: 'the start' },
  inputs: [
    { name: 'gas', label: 'Gas at each pump', type: 'array', default: '4 1 5 3 2 6', maxLen: 9 },
    { name: 'cost', label: 'Cost to the next pump', type: 'array', default: '3 4 2 4 1 5', maxLen: 9 },
  ],
  random: () => {
    const n = rint(5, 8)
    return { gas: list(rarr(n, 0, 6)), cost: list(rarr(n, 0, 6)) }
  },
  code: {
    pseudo: `
if sum(gas) < sum(cost): return −1             // @total
start ← 0; tank ← 0
for i ← 0 to n − 1
  tank ← tank + gas[i] − cost[i]               // @drive
  if tank < 0: start ← i + 1; tank ← 0         // nobody so far can start   @reset
return start                                   // @done`,
    cpp: `
long long total = 0;                                       // a start exists only if total ≥ 0
for (int i = 0; i < n; i++) total += gas[i] - cost[i];     // @total
int start = 0; long long tank = 0;
for (int i = 0; i < n; i++) {
    tank += gas[i] - cost[i];                              // @drive
    if (tank < 0) { start = i + 1; tank = 0; }             // @reset
}
return total < 0 ? -1 : start;                             // @done`,
    java: `
long total = 0;                                            // a start exists only if total ≥ 0
for (int i = 0; i < n; i++) total += gas[i] - cost[i];     // @total
int start = 0; long tank = 0;
for (int i = 0; i < n; i++) {
    tank += gas[i] - cost[i];                              // @drive
    if (tank < 0) { start = i + 1; tank = 0; }             // @reset
}
return total < 0 ? -1 : start;                             // @done`,
    python: `
if sum(gas) < sum(cost): return -1             # @total
start = tank = 0
for i in range(n):
    tank += gas[i] - cost[i]                   # @drive
    if tank < 0: start, tank = i + 1, 0        # @reset
return start                                   # @done`,
    js: `
let total = 0;                                             // a start exists only if total ≥ 0
for (let i = 0; i < n; i++) total += gas[i] - cost[i];     // @total
let start = 0, tank = 0;
for (let i = 0; i < n; i++) {
  tank += gas[i] - cost[i];                                // @drive
  if (tank < 0) { start = i + 1; tank = 0; }               // @reset
}
return total < 0 ? -1 : start;                             // @done`,
    c: `
long long total = 0;                                       /* a start exists only if total ≥ 0 */
for (int i = 0; i < n; i++) total += gas[i] - cost[i];     // @total
int start = 0; long long tank = 0;
for (int i = 0; i < n; i++) {
    tank += gas[i] - cost[i];                              // @drive
    if (tank < 0) { start = i + 1; tank = 0; }             // @reset
}
return total < 0 ? -1 : start;                             // @done`,
  },
  run: ({ gas, cost }) =>
    trace((t) => {
      const g = ints(gas, 'Gas', 0, 20, 9)
      const c = ints(cost, 'Cost', 0, 20, 9)
      if (g.length !== c.length) throw new Error('Give one cost for every pump.')
      const n = g.length
      const D = t.array('d', g.map((x, i) => x - c[i]), { label: 'gas − cost at each pump' })
      const total = g.reduce((s, x) => s + x, 0) - c.reduce((s, x) => s + x, 0)
      t.step('total', total < 0 ? `Total gas − cost = ${total} < 0: the whole road needs more fuel than all pumps give. No start works.` : `Total gas − cost = ${total} ≥ 0, so some start works. Find the first.`, { total })
      if (total < 0) return
      let start = 0
      let tank = 0
      for (let i = 0; i < n; i++) {
        tank += g[i] - c[i]
        D.clear().ptr('start', start < n ? start : null).ptr('i', i)
        if (tank < 0) {
          if (i > start) D.range([{ from: start, to: i - 1, role: 'window' }])
          D.role(i, 'removed')
          t.step('reset', `Tank ${tank} < 0 after pump ${i}. Every pump from ${start} to ${i} reaches here with no more fuel than ${start} did, so none of them is the start. Empty the queue; try ${i + 1}.`, { start, i, tank })
          start = i + 1
          tank = 0
        } else {
          D.range([{ from: start, to: i, role: 'window' }])
          t.step('drive', `Pump ${i}: tank += ${g[i]} − ${c[i]} → ${tank}. Still ≥ 0, so pump ${i} joins the queue.`, { start, i, tank })
        }
      }
      D.clear().ptr('start', start).role(start, 'found')
      t.step('done', `The truck from pump ${start} reaches the end, and the total is ≥ 0, so it also covers the stretch before ${start}. Answer: ${start}, in one pass.`, { start })
    }),
}

export const algorithms1: Algorithm[] = [queOps, queHotPotato, queRecent, queFirstUnique, queBinary, queCircular, queTour]
