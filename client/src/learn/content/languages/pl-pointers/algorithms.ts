import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint, rarr } from '../../../algorithms/util'

/*
 * Pointers — a pointer holding the address of x and then of y, reading and
 * writing through it; pointer arithmetic walking an array by addresses; and a
 * pointer walking a chain of structs through their next fields.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : d)))
const list = (v: unknown, d: number[], max: number) => {
  const raw = Array.isArray(v) ? v.filter((x) => Number.isFinite(x)).slice(0, max).map((x) => Math.trunc(x)) : []
  return raw.length ? raw : d
}

/* ───────────── & takes an address, * follows it ───────────── */

export const ptrDeref: Algorithm = {
  id: 'pl-ptr-deref',
  title: 'Following a pointer',
  blurb: 'p holds an address. *p follows it to the int that lives there: reading *p reads that int, writing *p changes it. Point p somewhere else and *p means a different int.',
  legend: { active: 'where p points', write: 'changed through p', found: 'read through p' },
  inputs: [
    { name: 'x', label: 'x (-99 to 99)', type: 'number', default: '5', min: -99, max: 99 },
    { name: 'y', label: 'y (-99 to 99)', type: 'number', default: '8', min: -99, max: 99 },
  ],
  random: () => ({ x: String(rint(1, 30)), y: String(rint(1, 30)) }),
  code: {
    pseudo: `
x ← 5; y ← 8                     // @start
p ← address of x                 // @take
print the int at p               // @read
the int at p ← 20                // @write
p ← address of y                 // @move
the int at p ← the int at p + 1  // @write2`,
    c: `
int x = 5, y = 8;                // @start
int *p = &x;                     // @take
printf("%d\\n", *p);              // @read
*p = 20;                         // @write
p = &y;                          // @move
*p = *p + 1;                     // @write2`,
    cpp: `
int x = 5, y = 8;                // @start
int *p = &x;                     // @take
std::cout << *p << "\\n";         // @read
*p = 20;                         // @write
p = &y;                          // @move
*p = *p + 1;                     // @write2`,
  },
  run: (inp) => {
    const x = num(inp.x, 5, -99, 99)
    const y = num(inp.y, 8, -99, 99)
    const BASE = 1000
    return trace((t) => {
      const M = t.array('mem', [x, y], { address: { base: BASE, size: 4 } })
      M.ptr('x', 0).ptr('y', 1)
      const P = t.array('p', ['?'], { label: 'p, a pointer: it holds an address' })
      t.step('start', `x = ${x} and y = ${y} are two ints in memory, 4 bytes each: x at address ${BASE}, y at ${BASE + 4}. (Real addresses are long and change from run to run; these are made short.)`, { x, y })
      P.set(0, BASE)
      P.role(0, 'new')
      M.role(0, 'active')
      t.step('take', `p = &x. The & operator gives the address of x, ${BASE}, and p stores that number. p does not hold ${x}: it holds where ${x} is.`, { x, y, p: BASE })
      P.clear()
      M.clear().role(0, 'found')
      t.print(String(x))
      t.step('read', `*p follows the address in p to address ${BASE} and reads the int there: ${x}. Reading *p is reading x.`, { x, y, p: BASE, '*p': x })
      M.clear().set(0, 20)
      M.role(0, 'write')
      t.step('write', `*p = 20 writes through the pointer: the int at address ${BASE} becomes 20. That int is x, so x is now 20, although the line never names x.`, { x: 20, y, p: BASE, '*p': 20 })
      P.set(0, BASE + 4)
      P.role(0, 'new')
      M.clear().role(1, 'active')
      t.step('move', `p = &y. p now holds ${BASE + 4}, the address of y. x keeps its 20; from here on, *p means y.`, { x: 20, y, p: BASE + 4, '*p': y })
      P.clear()
      M.clear().set(1, y + 1)
      M.role(1, 'write')
      t.step('write2', `*p = *p + 1 reads the int at ${BASE + 4} (${y}) and writes back ${y + 1}. So y = ${y + 1}. The same two characters, *p, changed x before and y now: it depends only on the address inside p.`, { x: 20, y: y + 1, p: BASE + 4, '*p': y + 1 })
    })
  },
}

/* ───────────── Pointer arithmetic walks an array ───────────── */

export const ptrArith: Algorithm = {
  id: 'pl-ptr-arith',
  title: 'Walking an array with a pointer',
  blurb: 'p = a points at a[0]. p + 1 is the next int, 4 bytes on, not the next byte. Walk p from a to a + n, one int at a time, and add up what *p reads.',
  legend: { active: 'where p points', done: 'already added', removed: 'one past the end: never read' },
  inputs: [{ name: 'a', label: 'The array', type: 'array', default: '10 20 30 40 50', maxLen: 6 }],
  random: () => ({ a: rarr(rint(3, 6), 1, 60).join(' ') }),
  code: {
    pseudo: `
p ← address of a[0];  end ← p + n      // @start
while p ≠ end:
    total ← total + (the int at p)     // @add
    p ← p + 1   (moves by one int)     // @step
print total                            // @end`,
    c: `
int *p = a, *end = a + n;              // @start
while (p != end) {
    total += *p;                       // @add
    p++;  /* address + sizeof(int) */  // @step
}
printf("%d\\n", total);                 // @end`,
    cpp: `
int *p = a, *end = a + n;              // @start
while (p != end) {
    total += *p;                       // @add
    p++;  // address + sizeof(int)     // @step
}
std::cout << total << "\\n";            // @end`,
  },
  run: (inp) => {
    const a = list(inp.a, [10, 20, 30, 40, 50], 6)
    const n = a.length
    const BASE = 2000
    return trace((t) => {
      const A = t.array('a', [...a, '·'], { address: { base: BASE, size: 4 } })
      A.role(n, 'removed')
      A.ptr('p', 0).ptr('end', n)
      t.step('start', `p = a: an array's name turns into the address of its first item, ${BASE}. end = a + ${n} is ${BASE} + ${n} × 4 = ${BASE + 4 * n}, one place past the last int. It is fine to point there, but never to read there.`, { p: BASE, end: BASE + 4 * n, total: 0 })
      let total = 0
      for (let i = 0; i < n; i++) {
        A.clear()
        for (let j = 0; j < i; j++) A.role(j, 'done')
        A.role(i, 'active').role(n, 'removed')
        total += a[i]
        t.step('add', `p = ${BASE + 4 * i}, not end yet. *p reads the int there, a[${i}] = ${a[i]}. total = ${total}.`, { p: BASE + 4 * i, '*p': a[i], total })
        A.ptr('p', i + 1)
        A.clear()
        for (let j = 0; j <= i; j++) A.role(j, 'done')
        A.role(n, 'removed')
        t.step('step', `p++ adds one int, not one byte: ${BASE + 4 * i} + 4 = ${BASE + 4 * (i + 1)}.${i + 1 === n ? ' That is end.' : i === 0 ? ' In general p + k is the address + k × sizeof(int), so *(a + k) is exactly a[k].' : ''}`, { p: BASE + 4 * (i + 1), total })
      }
      A.clear()
      for (let j = 0; j < n; j++) A.role(j, 'done')
      A.role(n, 'removed')
      t.print(String(total))
      t.step('end', `p == end, so the loop stops without reading past the array. total = ${total}. This "begin and end pointer" loop is exactly how C++ iterators and range-for work underneath.`, { p: BASE + 4 * n, total })
    })
  },
}

/* ───────────── A pointer walks a chain of structs ───────────── */

export const ptrList: Algorithm = {
  id: 'pl-ptr-list',
  title: 'Following next pointers',
  blurb: 'Each struct node holds a value and next, a pointer to the following node. p = head; p != NULL; p = p->next visits them all, then lands on NULL.',
  legend: { active: 'the node p points at', done: 'already visited' },
  inputs: [{ name: 'vals', label: 'Node values', type: 'array', default: '1 2 3', maxLen: 6 }],
  random: () => ({ vals: rarr(rint(2, 5), 1, 9).join(' ') }),
  code: {
    pseudo: `
p ← head                           // @start
while p is not null:
    print the value in p's node    // @visit
    p ← the next field of p's node // @next
stop: p is null                    // @null`,
    c: `
struct Node *p = head;             // @start
while (p != NULL) {
    printf("%d\\n", p->value);      // @visit
    p = p->next;                   // @next
}
/* p is NULL here */               // @null`,
    cpp: `
Node *p = head;                    // @start
while (p != nullptr) {
    std::cout << p->value << "\\n"; // @visit
    p = p->next;                   // @next
}
// p is nullptr here               // @null`,
  },
  run: (inp) => {
    const vals = list(inp.vals, [1, 2, 3], 6)
    return trace((t) => {
      const L = t.list('L', vals, { label: 'nodes: value and next' })
      let cur = L.head
      let count = 0
      L.ptr('p', cur).role(cur, 'active')
      t.step('start', `p = head: p now holds the address of the first node. Nodes need not sit side by side in memory; each one's next field says where the following one is.`, { visited: 0 })
      while (cur) {
        L.clear()
        let k = L.head
        for (let i = 0; i < count; i++) {
          L.role(k, 'done')
          k = L.next(k)
        }
        L.role(cur, 'active')
        count++
        t.print(String(L.v(cur)))
        t.step('visit', `p != NULL, so the loop runs. p->value reads the value field of the node p points at: ${L.v(cur)}. (p->value is short for (*p).value.)`, { visited: count, value: Number(L.v(cur)) })
        const nx = L.next(cur)
        L.role(cur, 'done')
        cur = nx
        L.ptr('p', cur)
        if (cur) L.role(cur, 'active')
        t.step('next', cur ? `p = p->next copies the address stored in this node's next field into p. p now points at the node holding ${L.v(cur)}.` : 'p = p->next: the last node\'s next field is NULL, so p becomes NULL.', { visited: count })
      }
      L.clear()
      for (const id of L.ids()) L.role(id, 'done')
      t.step('null', `p == NULL, so the loop ends. It visited ${count === 1 ? '1 node' : `${count} nodes`}. Reading p->value now would dereference NULL, which crashes the program: the loop condition is what keeps it safe.`, { visited: count })
    })
  },
}

export const algorithms: Algorithm[] = [ptrDeref, ptrArith, ptrList]
