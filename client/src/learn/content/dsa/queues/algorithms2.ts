import { trace, type TStack } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { ints, num } from './algorithms1'

/* Queues — animations, part 2: queues from stacks and stacks from queues, and the deque. */

/** A deque drawn as a queue: the tracer's queue adds at the back and removes at the front. */
const pushFront = (Q: TStack, v: number | string) => {
  Q.push(v)
  Q.items.unshift(Q.items.pop()!)
}
const popBack = (Q: TStack) => Q.items.pop()

/* ───────────────────────── Queue from two stacks ───────────────────────── */

export const queTwoStacks: Algorithm = {
  id: 'que-two-stacks',
  title: 'A queue from two stacks: pour only when "out" is empty',
  blurb: 'A stack reverses order; pouring into a second stack reverses it back. Each value is poured at most once.',
  legend: { new: 'just pushed', removed: 'dequeued', swap: 'poured across' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'enqueue 1, enqueue 2, enqueue 3, dequeue, enqueue 4, dequeue, dequeue, enqueue 5, dequeue, dequeue' }],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < 10; i++) {
      if (size === 0 || Math.random() < 0.55) {
        ops.push(`enqueue ${rint(1, 30)}`)
        size++
      } else {
        ops.push('dequeue')
        size--
      }
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
enqueue(x): push x onto in                       // @enq
dequeue():  if out is empty
              while in not empty: push pop(in) onto out   // @pour
            return pop(out)                      // the oldest is on top   @deq`,
    cpp: `
stack<int> in, out;
void enqueue(int x) { in.push(x); }              // @enq
int dequeue() {
    if (out.empty())
        while (!in.empty()) { out.push(in.top()); in.pop(); }   // @pour
    int x = out.top(); out.pop(); return x;      // @deq
}`,
    java: `
ArrayDeque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
void enqueue(int x) { in.push(x); }              // @enq
int dequeue() {
    if (out.isEmpty())
        while (!in.isEmpty()) out.push(in.pop());   // @pour
    return out.pop();                            // @deq
}`,
    python: `
inn, out = [], []
def enqueue(x): inn.append(x)                    # @enq
def dequeue():
    if not out:
        while inn: out.append(inn.pop())         # @pour
    return out.pop()                             # @deq`,
    js: `
const inn = [], out = [];
const enqueue = (x) => inn.push(x);              // @enq
function dequeue() {
  if (!out.length) while (inn.length) out.push(inn.pop());   // @pour
  return out.pop();                              // @deq
}`,
    c: `
int in[MAXQ], out[MAXQ], ni = 0, no = 0;
void enqueue(int x) { in[ni++] = x; }            // @enq
int dequeue(void) {
    if (no == 0) while (ni) out[no++] = in[--ni];   // @pour
    return out[--no];                            // @deq
}`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const parts = String(ops).split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)
      if (!parts.length || parts.length > 14) throw new Error('Give 1 to 14 operations: enqueue x or dequeue.')
      const I = t.stack('in', 'in (newest on top)')
      const O = t.stack('out', 'out (oldest on top)')
      let pours = 0
      for (const p of parts) {
        I.clear()
        O.clear()
        const m = /^enqueue\s+(-?\d+)$/i.exec(p)
        if (m) {
          I.push(Number(m[1]))
          I.role(I.length - 1, 'new')
          t.step('enq', `enqueue ${m[1]}: push it onto in. O(1).`, { in: I.length, out: O.length, pours })
          continue
        }
        if (!/^dequeue$/i.test(p)) throw new Error(`"${p}" is not an operation. Use enqueue x or dequeue.`)
        if (!O.length && !I.length) {
          t.step('deq', 'dequeue: both stacks are empty, so the queue is empty.', { in: 0, out: 0, pours })
          continue
        }
        if (!O.length) {
          while (I.length) {
            const v = I.pop()!.v
            O.push(v)
            pours++
            I.clear()
            O.clear().role(O.length - 1, 'swap')
            t.step('pour', `out is empty, so pour: ${v} moves from in to out. The order flips, so the oldest value ends on top of out.`, { in: I.length, out: O.length, pours })
          }
        }
        O.clear().role(O.length - 1, 'removed')
        const v = O.peek()!.v
        t.step('deq', `dequeue gives ${v}, the top of out: the oldest value still waiting.`, { in: I.length, out: O.length, pours, gives: v })
        O.pop()
        O.clear()
      }
      I.clear()
      O.clear()
      t.step('deq', `Done. ${pours} pour move${pours === 1 ? '' : 's'} in total, never more than the number of enqueues: O(1) amortised per operation.`, { in: I.length, out: O.length, pours })
    }),
}

/* ───────────────────────── Stack from one queue ───────────────────────── */

export const queStackFromQueue: Algorithm = {
  id: 'que-stack-from-queue',
  title: 'A stack from one queue: rotate the newcomer to the front',
  blurb: 'After enqueuing x, move every older value from the front to the back. Now the front is the newest: the top.',
  legend: { new: 'just pushed', swap: 'rotated to the back', removed: 'popped' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'push 1, push 2, push 3, pop, push 4, pop, pop' }],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < 7; i++) {
      if (size === 0 || (size < 3 && Math.random() < 0.6)) {
        ops.push(`push ${rint(1, 30)}`)
        size++
      } else {
        ops.push('pop')
        size--
      }
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
push(x): enqueue x                               // @push
         repeat size − 1 times: enqueue(dequeue())   // @rotate
pop():   return dequeue()                        // the front is the newest   @pop`,
    cpp: `
queue<int> q;
void push(int x) {
    q.push(x);                                           // @push
    for (size_t r = 1; r < q.size(); r++) { q.push(q.front()); q.pop(); }   // @rotate
}
int pop() { int x = q.front(); q.pop(); return x; }      // @pop`,
    java: `
ArrayDeque<Integer> q = new ArrayDeque<>();
void push(int x) {
    q.addLast(x);                                        // @push
    for (int r = 1; r < q.size(); r++) q.addLast(q.pollFirst());   // @rotate
}
int pop() { return q.pollFirst(); }                      // @pop`,
    python: `
q = deque()
def push(x):
    q.append(x)                                  # @push
    for _ in range(len(q) - 1): q.append(q.popleft())   # @rotate
def pop(): return q.popleft()                    # @pop`,
    js: `
// q is a queue: enqueue, dequeue, size
function push(x) {
  q.enqueue(x);                                  // @push
  for (let r = 1; r < q.size; r++) q.enqueue(q.dequeue());   // @rotate
}
const pop = () => q.dequeue();                   // @pop`,
    c: `
void push(int x) {
    enqueue(x);                                  // @push
    for (int r = 1; r < size; r++) enqueue(dequeue());   // @rotate
}
int pop(void) { return dequeue(); }              // @pop`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const parts = String(ops).split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)
      if (!parts.length || parts.length > 10) throw new Error('Give 1 to 10 operations: push x or pop.')
      const Q = t.queue('q', 'one queue (front on the left = top of the stack)')
      for (const p of parts) {
        Q.clear()
        const m = /^push\s+(-?\d+)$/i.exec(p)
        if (m) {
          if (Q.length >= 6) throw new Error('Keep the stack to at most 6 values.')
          Q.push(Number(m[1]))
          Q.role(Q.length - 1, 'new')
          t.step('push', `push ${m[1]}: enqueue it. It is at the back, but a stack must give it out first.`, { size: Q.length })
          const r = Q.length - 1
          for (let k = 0; k < r; k++) {
            const v = Q.pop()!.v
            Q.push(v)
            Q.clear().role(Q.length - 1, 'swap')
            t.step('rotate', `Rotate ${k + 1} of ${r}: ${v} goes from the front to the back.`, { size: Q.length })
          }
          if (r) {
            Q.clear()
            t.step('rotate', `${m[1]} is at the front, and the older values follow newest first. The queue reads like a stack from the top.`, { size: Q.length })
          }
          continue
        }
        if (!/^pop$/i.test(p)) throw new Error(`"${p}" is not an operation. Use push x or pop.`)
        if (!Q.length) {
          t.step('pop', 'pop on an empty stack: nothing to give.', { size: 0 })
          continue
        }
        Q.role(0, 'removed')
        const v = Q.peek()!.v
        t.step('pop', `pop: dequeue the front, ${v}, the newest value. O(1); the cost was paid at push time.`, { size: Q.length, gives: v })
        Q.pop()
        Q.clear()
      }
      t.step('pop', 'Push costs O(n) and pop O(1). Making pop the slow one instead also works.', { size: Q.length })
    }),
}

/* ───────────────────────── Reverse the first k ───────────────────────── */

export const queReverseK: Algorithm = {
  id: 'que-reverse-k',
  title: 'Reverse the first k of a queue: through a stack and round again',
  blurb: 'The stack reverses the first k. They come back at the end, so rotate the other n − k behind them.',
  legend: { new: 'just moved', swap: 'rotated to the back' },
  inputs: [
    { name: 'arr', label: 'Queue (front first)', type: 'array', default: '1 2 3 4 5', maxLen: 8 },
    { name: 'k', label: 'k', type: 'number', default: '3', min: 1, max: 8 },
  ],
  random: () => {
    const n = rint(5, 8)
    return { arr: list(rarr(n, 1, 20)), k: String(rint(2, n)) }
  },
  code: {
    pseudo: `
repeat k times: push dequeue() onto st           // @tostack
while st not empty: enqueue pop(st)              // reversed, at the back   @back
repeat n − k times: enqueue dequeue()            // the rest goes behind   @rotate`,
    cpp: `
for (int i = 0; i < k; i++) { st.push(q.front()); q.pop(); }      // @tostack
while (!st.empty()) { q.push(st.top()); st.pop(); }               // @back
for (int i = 0; i < n - k; i++) { q.push(q.front()); q.pop(); }   // @rotate`,
    java: `
for (int i = 0; i < k; i++) st.push(q.pollFirst());               // @tostack
while (!st.isEmpty()) q.addLast(st.pop());                        // @back
for (int i = 0; i < n - k; i++) q.addLast(q.pollFirst());         // @rotate`,
    python: `
for _ in range(k): st.append(q.popleft())       # @tostack
while st: q.append(st.pop())                    # @back
for _ in range(n - k): q.append(q.popleft())    # @rotate`,
    js: `
for (let i = 0; i < k; i++) st.push(q.dequeue());         // @tostack
while (st.length) q.enqueue(st.pop());                    // @back
for (let i = 0; i < n - k; i++) q.enqueue(q.dequeue());   // @rotate`,
    c: `
for (int i = 0; i < k; i++) st[top++] = dequeue();        // @tostack
while (top) enqueue(st[--top]);                           // @back
for (int i = 0; i < n - k; i++) enqueue(dequeue());       // @rotate`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = ints(arr, 'Queue', -99, 99, 8)
      const K = num(k, 'k', 1, a.length)
      const Q = t.queue('q', 'queue (front on the left)')
      const S = t.stack('st', 'stack')
      for (const x of a) Q.push(x)
      for (let i = 0; i < K; i++) {
        const v = Q.pop()!.v
        S.push(v)
        Q.clear()
        S.clear().role(S.length - 1, 'new')
        t.step('tostack', `Dequeue ${v} and push it on the stack.`, { moved: i + 1, k: K })
      }
      while (S.length) {
        const v = S.pop()!.v
        Q.push(v)
        S.clear()
        Q.clear().role(Q.length - 1, 'new')
        t.step('back', `Pop ${v} and enqueue it: the first ${K} come back newest first, so reversed.`, { k: K })
      }
      for (let i = 0; i < a.length - K; i++) {
        const v = Q.pop()!.v
        Q.push(v)
        Q.clear().role(Q.length - 1, 'swap')
        t.step('rotate', `Rotate ${v} to the back (${i + 1} of ${a.length - K}).`, { k: K })
      }
      Q.clear()
      t.step('rotate', `Done: the first ${K} reversed, the rest in place. Every value moved at most twice: O(n).`, { k: K })
    }),
}

/* ───────────────────────── The deque ───────────────────────── */

export const queDeque: Algorithm = {
  id: 'que-deque',
  title: 'A deque: add and remove at both ends',
  blurb: 'A double-ended queue. Both ends cost O(1): on a circular array, the front can step back as easily as the back steps forward.',
  legend: { new: 'just added', removed: 'just removed' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'pushBack 1, pushBack 2, pushFront 3, pushFront 4, popBack, popFront, pushBack 5, popFront' }],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < 9; i++) {
      if (size === 0 || (size < 8 && Math.random() < 0.55)) {
        ops.push(`${Math.random() < 0.5 ? 'pushFront' : 'pushBack'} ${rint(1, 30)}`)
        size++
      } else {
        ops.push(Math.random() < 0.5 ? 'popFront' : 'popBack')
        size--
      }
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
pushFront(x): head ← (head − 1 + k) mod k; a[head] ← x; size++   // @pushFront
pushBack(x):  a[(head + size) mod k] ← x; size++                 // @pushBack
popFront():   x ← a[head]; head ← (head + 1) mod k; size−−       // @popFront
popBack():    x ← a[(head + size − 1) mod k]; size−−             // @popBack`,
    cpp: `
deque<int> d;
d.push_front(x);                                 // @pushFront
d.push_back(x);                                  // @pushBack
x = d.front(); d.pop_front();                    // @popFront
x = d.back();  d.pop_back();                     // @popBack`,
    java: `
ArrayDeque<Integer> d = new ArrayDeque<>();
d.addFirst(x);                                   // @pushFront
d.addLast(x);                                    // @pushBack
x = d.pollFirst();                               // @popFront
x = d.pollLast();                                // @popBack`,
    python: `
d = deque()
d.appendleft(x)                                  # @pushFront
d.append(x)                                      # @pushBack
x = d.popleft()                                  # @popFront
x = d.pop()                                      # @popBack`,
    js: `
// a circular buffer of k cells, as in the lesson
head = (head - 1 + k) % k; a[head] = x; size++;  // @pushFront
a[(head + size++) % k] = x;                      // @pushBack
x = a[head]; head = (head + 1) % k; size--;      // @popFront
x = a[(head + --size) % k];                      // @popBack`,
    c: `
head = (head - 1 + k) % k; a[head] = x; size++;  // @pushFront
a[(head + size++) % k] = x;                      // @pushBack
x = a[head]; head = (head + 1) % k; size--;      // @popFront
x = a[(head + --size) % k];                      // @popBack`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const parts = String(ops).split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)
      if (!parts.length || parts.length > 12) throw new Error('Give 1 to 12 operations.')
      const Q = t.queue('d', 'deque (front on the left, back on the right)')
      for (const p of parts) {
        Q.clear()
        const m = /^(pushFront|pushBack)\s+(-?\d+)$/i.exec(p)
        if (m) {
          if (Q.length >= 8) throw new Error('Keep the deque to at most 8 values.')
          const front = m[1].toLowerCase() === 'pushfront'
          if (front) pushFront(Q, Number(m[2]))
          else Q.push(Number(m[2]))
          Q.role(front ? 0 : Q.length - 1, 'new')
          t.step(front ? 'pushFront' : 'pushBack', `${front ? 'pushFront' : 'pushBack'} ${m[2]}: it joins at the ${front ? 'front' : 'back'}. Nothing else moves.`, { size: Q.length })
          continue
        }
        const pf = /^popFront$/i.test(p)
        if (!pf && !/^popBack$/i.test(p)) throw new Error(`"${p}" is not an operation. Use pushFront x, pushBack x, popFront or popBack.`)
        if (!Q.length) {
          t.step(pf ? 'popFront' : 'popBack', `${pf ? 'popFront' : 'popBack'} on an empty deque: nothing to remove.`, { size: 0 })
          continue
        }
        const at = pf ? 0 : Q.length - 1
        const v = Q.items[at].v
        Q.role(at, 'removed')
        t.step(pf ? 'popFront' : 'popBack', `${pf ? 'popFront' : 'popBack'} removes ${v} from the ${pf ? 'front' : 'back'}.`, { size: Q.length, gives: v })
        if (pf) Q.pop()
        else popBack(Q)
        Q.clear()
      }
      t.step('popBack', 'A deque is a stack at either end and a queue from end to end. Every operation was O(1).', { size: Q.length })
    }),
}

/* ───────────────────────── Reveal cards in order ───────────────────────── */

export const queReveal: Algorithm = {
  id: 'que-reveal',
  title: 'Reveal cards in order: run the reveal on positions',
  blurb: 'The reveal only moves positions around. Replay it on 0 … n − 1 and fill the positions it reveals with the sorted cards.',
  legend: { active: 'revealed now', swap: 'sent to the bottom', write: 'card placed' },
  inputs: [{ name: 'arr', label: 'Cards (distinct)', type: 'array', default: '17 13 11 2 3 5 7', maxLen: 8 }],
  random: () => {
    const s = new Set<number>()
    const n = rint(5, 8)
    while (s.size < n) s.add(rint(1, 30))
    return { arr: list([...s]) }
  },
  code: {
    pseudo: `
sort the cards; pos ← queue 0, 1, …, n − 1
for each card c in increasing order
  res[dequeue(pos)] ← c                          // this position is revealed next   @place
  if pos not empty: enqueue(dequeue(pos))        // the next goes to the bottom   @bottom`,
    cpp: `
sort(a.begin(), a.end());
deque<int> pos; for (int i = 0; i < n; i++) pos.push_back(i);
for (int c : a) {
    res[pos.front()] = c; pos.pop_front();                                   // @place
    if (!pos.empty()) { pos.push_back(pos.front()); pos.pop_front(); }        // @bottom
}`,
    java: `
Arrays.sort(a);
for (int c : a) {
    res[pos.pollFirst()] = c;                                   // @place
    if (!pos.isEmpty()) pos.addLast(pos.pollFirst());           // @bottom
}`,
    python: `
pos = deque(range(n))
for c in sorted(a):
    res[pos.popleft()] = c                       # @place
    if pos: pos.append(pos.popleft())            # @bottom`,
    js: `
a.sort((x, y) => x - y);
for (const c of a) {
  res[pos[head++]] = c;                          // @place
  if (head < pos.length) pos.push(pos[head++]);  // @bottom
}`,
    c: `
qsort(a, n, sizeof(int), cmp);
for (int i = 0; i < n; i++) {
    res[pos[head++]] = a[i];                     // @place
    if (head < tail) pos[tail++] = pos[head++];  // @bottom
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Cards', 1, 99, 8)
      if (new Set(a).size !== a.length) throw new Error('Cards must be distinct.')
      const s = [...a].sort((x, y) => x - y)
      const n = s.length
      const R = t.array('res', Array(n).fill(null), { label: 'the deck, top at index 0' })
      const P = t.queue('pos', 'positions in reveal order (front on the left)')
      for (let i = 0; i < n; i++) P.push(i)
      for (const c of s) {
        const p = P.peek()!.v as number
        R.clear()
        P.clear().role(0, 'active')
        t.step('place', `Position ${p} is revealed next, and the next smallest card is ${c}: it must sit at ${p}.`, { card: c, pos: p })
        P.pop()
        R.set(p, c)
        R.role(p, 'write')
        P.clear()
        if (P.length) {
          const b = P.pop()!.v
          P.push(b)
          R.clear()
          P.role(P.length - 1, 'swap')
          t.step('bottom', `After a reveal, the next top card goes to the bottom: position ${b} moves to the back.`, { card: c })
        }
      }
      R.clear()
      P.clear()
      t.step('place', `The deck is ${R.values().join(' ')}. Revealing it gives ${s.join(', ')}. Sorting costs O(n log n); the queue part is O(n).`, {})
    }),
}

/* ───────────────────────── Smallest order through a deque ───────────────────────── */

export const queDequeMin: Algorithm = {
  id: 'que-deque-min',
  title: 'Smallest order through a deque: front only if smaller',
  blurb: 'A number put at the front now stays in front of everything already there. So it goes to the front exactly when it beats the current front.',
  legend: { compare: 'the current front', new: 'just added' },
  inputs: [{ name: 'arr', label: 'Numbers (distinct)', type: 'array', default: '3 1 4 0 2', maxLen: 9 }],
  random: () => {
    const s = new Set<number>()
    const n = rint(5, 8)
    while (s.size < n) s.add(rint(0, 20))
    return { arr: list([...s]) }
  },
  code: {
    pseudo: `
d ← [a[0]]
for each next x
  if x < front of d: pushFront x                 // a smaller start   @front
  else: pushBack x                               // @back`,
    cpp: `
deque<int> d{a[0]};
for (int i = 1; i < n; i++) {
    if (a[i] < d.front()) d.push_front(a[i]);    // @front
    else d.push_back(a[i]);                      // @back
}`,
    java: `
ArrayDeque<Integer> d = new ArrayDeque<>(); d.add(a[0]);
for (int i = 1; i < n; i++) {
    if (a[i] < d.peekFirst()) d.addFirst(a[i]);  // @front
    else d.addLast(a[i]);                        // @back
}`,
    python: `
d = deque([a[0]])
for x in a[1:]:
    if x < d[0]: d.appendleft(x)                 # @front
    else: d.append(x)                            # @back`,
    js: `
for (let i = 1; i < n; i++) {
  if (a[i] < d[front]) d[--front] = a[i];        // @front
  else d[back++] = a[i];                         // @back
}`,
    c: `
for (int i = 1; i < n; i++) {
    if (a[i] < d[front]) d[--front] = a[i];      // @front
    else d[back++] = a[i];                       // @back
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Numbers', -99, 99, 9)
      if (new Set(a).size !== a.length) throw new Error('Numbers must be distinct.')
      const Q = t.queue('d', 'the deque (front on the left)')
      Q.push(a[0])
      Q.role(0, 'new')
      t.step('back', `${a[0]} starts the deque.`, { x: a[0] })
      for (const x of a.slice(1)) {
        const f = Q.peek()!.v as number
        Q.clear().role(0, 'compare')
        if (x < f) {
          t.step('front', `${x} < ${f}, the front: putting ${x} first makes the sequence start smaller. Push it at the front.`, { x, front: f })
          pushFront(Q, x)
          Q.clear().role(0, 'new')
          t.step('front', `${x} is the new front.`, { x })
        } else {
          t.step('back', `${x} > ${f}, the front: in front it would make the start bigger. Push it at the back.`, { x, front: f })
          Q.push(x)
          Q.clear().role(Q.length - 1, 'new')
          t.step('back', `${x} joins the back.`, { x })
        }
      }
      Q.clear()
      t.step('back', `Result: ${Q.items.map((c) => c.v).join(' ')}. One comparison per number: O(n).`, {})
    }),
}

/* ───────────────────────── 0-1 BFS ───────────────────────── */

export const queZeroOne: Algorithm = {
  id: 'que-zero-one',
  title: 'Fewest walls to break: 0-1 BFS with a deque',
  blurb: 'A free step keeps the distance, so that cell goes to the front. Breaking a wall adds 1, so it goes to the back. The deque stays sorted.',
  legend: { active: 'popped from the front', new: 'just pushed', done: 'distance final' },
  inputs: [{ name: 'grid', label: 'Grid rows (. open, # wall)', type: 'string', default: '.#.. .##. ...#' }],
  random: () => {
    const r = rint(3, 4)
    const c = rint(3, 5)
    return { grid: Array.from({ length: r }, () => Array.from({ length: c }, () => (Math.random() < 0.4 ? '#' : '.')).join('')).join(' ') }
  },
  code: {
    pseudo: `
dist[start] ← (start is a wall); push start
while deque not empty
  cell ← popFront                                       // @pop
  for each neighbour v, w ← (v is a wall)
    if dist[cell] + w < dist[v]
      dist[v] ← dist[cell] + w
      w = 0: pushFront v; w = 1: pushBack v             // @push`,
    cpp: `
while (!d.empty()) {
    int cell = d.front(); d.pop_front();                // @pop
    for (int v : neighbours(cell)) {
        int w = isWall(v);
        if (dist[cell] + w < dist[v]) {
            dist[v] = dist[cell] + w;
            if (w) d.push_back(v); else d.push_front(v);   // @push
        }
    }
}`,
    java: `
while (!d.isEmpty()) {
    int cell = d.pollFirst();                           // @pop
    for (int v : neighbours(cell)) {
        int w = isWall(v) ? 1 : 0;
        if (dist[cell] + w < dist[v]) {
            dist[v] = dist[cell] + w;
            if (w == 1) d.addLast(v); else d.addFirst(v);  // @push
        }
    }
}`,
    python: `
while d:
    cell = d.popleft()                                  # @pop
    for v in neighbours(cell):
        w = 1 if wall[v] else 0
        if dist[cell] + w < dist[v]:
            dist[v] = dist[cell] + w
            d.append(v) if w else d.appendleft(v)       # @push`,
    js: `
while (size > 0) {
  const cell = popFront();                              // @pop
  for (const v of neighbours(cell)) {
    const w = wall[v] ? 1 : 0;
    if (dist[cell] + w < dist[v]) {
      dist[v] = dist[cell] + w;
      if (w) pushBack(v); else pushFront(v);            // @push
    }
  }
}`,
    c: `
while (size > 0) {
    int cell = pop_front();                             // @pop
    for (int k = 0; k < 4; k++) {
        int v = neighbour(cell, k); if (v < 0) continue;
        int w = wall[v];
        if (dist[cell] + w < dist[v]) {
            dist[v] = dist[cell] + w;
            if (w) push_back(v); else push_front(v);    // @push
        }
    }
}`,
  },
  run: ({ grid }) =>
    trace((t) => {
      const rows = String(grid).trim().split(/[\s,;]+/).filter(Boolean)
      if (!rows.length || rows.length > 5) throw new Error('Give 1 to 5 rows.')
      const c = rows[0].length
      if (c < 1 || c > 6 || rows.some((r) => r.length !== c || !/^[.#]+$/.test(r))) throw new Error('Rows must be equal, 1 to 6 characters of . and #.')
      const r = rows.length
      const wall = (i: number, j: number) => rows[i][j] === '#'
      const G = t.grid('g', rows.map((row) => [...row].map((ch) => (ch === '#' ? '#' : '·'))), { label: 'grid: the number in a cell is its fewest walls so far' })
      const D = t.queue('d', 'deque of cells (front on the left)')
      const INF = 1e9
      const dist = rows.map((row) => [...row].map(() => INF))
      const name = (i: number, j: number) => `${i},${j}`
      const final = new Set<string>()
      const show = () => {
        G.clear()
        for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
          if (dist[i][j] < INF) G.set(i, j, wall(i, j) ? `#${dist[i][j]}` : dist[i][j])
          if (final.has(name(i, j))) G.role(i, j, 'done')
        }
        D.clear()
      }
      dist[0][0] = wall(0, 0) ? 1 : 0
      D.push(name(0, 0))
      show()
      D.role(0, 'new')
      t.step('push', `Start at the top-left with ${dist[0][0]} wall${dist[0][0] === 1 ? '' : 's'} broken.`, { dist: dist[0][0] })
      let pops = 0
      while (D.length && pops < 40) {
        const [i, j] = (D.peek()!.v as string).split(',').map(Number)
        D.pop()
        pops++
        const stale = final.has(name(i, j))
        final.add(name(i, j))
        show()
        G.role(i, j, 'active')
        t.step('pop', stale ? `Cell (${i}, ${j}) again: an old copy. Its distance is already final; nothing new.` : `Pop (${i}, ${j}) from the front, distance ${dist[i][j]}: no cell in the deque has a smaller one, so this distance is final.`, { cell: `(${i}, ${j})`, dist: dist[i][j] })
        if (stale) continue
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (a < 0 || a >= r || b < 0 || b >= c) continue
          const w = wall(a, b) ? 1 : 0
          if (dist[i][j] + w < dist[a][b]) {
            dist[a][b] = dist[i][j] + w
            if (w) D.push(name(a, b))
            else pushFront(D, name(a, b))
            show()
            D.role(w ? D.length - 1 : 0, 'new')
            t.step('push', w ? `(${a}, ${b}) is a wall: distance ${dist[a][b]}, one more. Push it at the back.` : `(${a}, ${b}) is open: same distance ${dist[a][b]}, a free step. Push it at the front.`, { cell: `(${a}, ${b})`, dist: dist[a][b] })
          }
        }
      }
      show()
      G.role(r - 1, c - 1, 'found')
      t.step('pop', `The bottom-right needs ${dist[r - 1][c - 1]} broken wall${dist[r - 1][c - 1] === 1 ? '' : 's'}. Every cell was handled in O(1) at a time: O(rc), no heap.`, { answer: dist[r - 1][c - 1] })
    }),
}

export const algorithms2: Algorithm[] = [queTwoStacks, queStackFromQueue, queReverseK, queDeque, queReveal, queDequeMin, queZeroOne]
