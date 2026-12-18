import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Dynamic memory in C and C++ — a growable array that doubles its block with
 * realloc, a pointer overwritten before its block is freed (a leak), and a
 * pointer used after free that reads someone else's data.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : d)))

/* ───────────── Growing a block by doubling ───────────── */

export const dynGrow: Algorithm = {
  id: 'pl-dyn-grow',
  title: 'Growing by doubling',
  blurb: 'A growable array keeps a block with spare room. When the block is full, realloc gets one twice as big and copies the items over. Doubling keeps the copying cheap on average.',
  legend: { new: 'just added', write: 'copied into the bigger block', active: 'the block is full' },
  inputs: [{ name: 'n', label: 'How many items to add (1 to 12)', type: 'number', default: '9', min: 1, max: 12 }],
  random: () => ({ n: String(rint(3, 12)) }),
  code: {
    pseudo: `
cap ← 2; block ← room for 2 items          // @start
for each new item x:
    if count = cap:                        // @full
        cap ← cap × 2; move items to a block of cap   // @grow
    block[count] ← x; count ← count + 1    // @add
done                                       // @done`,
    c: `
int cap = 2, count = 0;
int *a = malloc(cap * sizeof *a);          // @start
for (int x = 1; x <= n; x++) {
    if (count == cap) {                    // @full
        cap *= 2;
        a = realloc(a, cap * sizeof *a);   // @grow
    }
    a[count++] = x;                        // @add
}
free(a);                                   // @done`,
    cpp: `
int cap = 2, count = 0;
int *a = new int[cap];                     // @start
for (int x = 1; x <= n; x++) {
    if (count == cap) {                    // @full
        int *b = new int[cap * 2];
        std::copy(a, a + count, b); delete[] a; a = b; cap *= 2;   // @grow
    }
    a[count++] = x;                        // @add
}
delete[] a;                                // @done`,
  },
  run: (inp) => {
    const n = num(inp.n, 9, 1, 12)
    return trace((t) => {
      let cap = 2
      const A = t.array('block', [], { label: 'the block on the heap', capacity: cap })
      let copies = 0
      t.step('start', 'malloc gets a block with room for 2 ints. count = 0: nothing is in it yet, but the room is already paid for.', { count: 0, cap, copies })
      for (let x = 1; x <= n; x++) {
        if (A.length === cap) {
          A.clear()
          for (let i = 0; i < A.length; i++) A.role(i, 'active')
          t.step('full', `count = cap = ${cap}: the block is full, and ${x} does not fit.`, { count: A.length, cap, copies })
          cap *= 2
          A.capacity = cap
          copies += A.length
          A.clear()
          for (let i = 0; i < A.length; i++) A.role(i, 'write')
          t.step('grow', `realloc asks for a block of ${cap} ints, copies the ${A.length} items across and frees the old block. (If there happens to be free room right after the old block, realloc may just extend it in place.) ${copies} copies so far.`, { count: A.length, cap, copies })
        }
        A.clear()
        A.push(x)
        A.role(A.length - 1, 'new')
        t.step('add', `a[${A.length - 1}] = ${x}. count = ${A.length}, cap = ${cap}.`, { count: A.length, cap, copies })
      }
      A.clear()
      t.step('done', `${n === 1 ? '1 item' : `${n} items`} added, with ${copies === 1 ? '1 copy' : `${copies} copies`} in all: fewer than 2 copies per item on average, because each doubling copies only what is there. Growing by 1 each time would copy 1 + 2 + 3 + … items instead. Last, free(a) gives the block back.`, { count: A.length, cap, copies })
    })
  },
}

/* ───────────── A leak: losing the only pointer to a block ───────────── */

export const dynLeak: Algorithm = {
  id: 'pl-dyn-leak',
  title: 'How a leak happens',
  blurb: 'p holds the only address of a block. Point p at a new block without freeing the old one, and the old block can never be freed: it is leaked.',
  legend: { new: 'just allocated', active: 'p points here', removed: 'freed', dim: 'leaked: nothing points here' },
  inputs: [{ name: 'mode', label: 'leak or fixed', type: 'string', default: 'leak' }],
  random: () => ({ mode: rint(0, 1) ? 'leak' : 'fixed' }),
  code: {
    pseudo: `
p ← a new block A                    // @first
(fixed) free the block p points to   // @free
p ← a new block B                    // @second
free the block p points to           // @end
the program ends                     // @exit`,
    c: `
int *p = malloc(3 * sizeof *p);      // @first
free(p);   /* the fixed version */   // @free
p = malloc(3 * sizeof *p);           // @second
free(p);                             // @end
return 0;                            // @exit`,
    cpp: `
int *p = new int[3]{1, 2, 3};        // @first
delete[] p;  // the fixed version    // @free
p = new int[3]{4, 5, 6};             // @second
delete[] p;                          // @end
return 0;                            // @exit`,
  },
  run: (inp) => {
    const fixed = String(inp.mode ?? '').trim().toLowerCase().startsWith('f')
    return trace((t) => {
      const S = t.stack('stack', 'stack')
      S.push('p → block A')
      S.role(0, 'new')
      const A = t.array('A', [1, 2, 3], { label: 'heap: block A' })
      A.role(0, 'new').role(1, 'new').role(2, 'new')
      t.step('first', 'p = malloc(…) gets block A on the heap and stores its address in p. p is the only thing in the program that knows where A is.', { blocks: 1, freed: 0 })
      if (fixed) {
        A.clear().role(0, 'removed').role(1, 'removed').role(2, 'removed')
        S.set(0, 'p (A freed)')
        S.clear()
        t.step('free', 'free(p) first, while p still holds A\'s address. Block A goes back to the allocator, to be reused.', { blocks: 1, freed: 1 })
      }
      const B = t.array('B', [4, 5, 6], { label: 'heap: block B' })
      B.role(0, 'new').role(1, 'new').role(2, 'new')
      S.set(0, 'p → block B')
      S.clear()
      S.role(0, 'new')
      if (!fixed) {
        A.clear().role(0, 'dim').role(1, 'dim').role(2, 'dim')
        t.step('second', 'p = malloc(…) again. p now holds B\'s address, and A\'s address is gone for good: no variable remembers it. A can never be freed. That is a leak.', { blocks: 2, freed: 0, leaked: 3 })
      } else {
        t.step('second', 'p = malloc(…) again, for block B. Nothing is lost: A was already freed.', { blocks: 2, freed: 1 })
      }
      B.clear().role(0, 'removed').role(1, 'removed').role(2, 'removed')
      S.set(0, 'p (B freed)')
      S.clear()
      t.step('end', fixed ? 'free(p) gives back B. Every malloc has had its free.' : 'free(p) gives back B, but only B. A is still taken, and nothing can reach it.', fixed ? { blocks: 2, freed: 2 } : { blocks: 2, freed: 1, leaked: 3 })
      t.step('exit', fixed ? 'The program ends with nothing leaked: two blocks, two frees.' : 'The program ends with 3 ints leaked. Here the operating system takes all memory back at exit, so it is harmless. In a server that runs for months and leaks a little on every request, memory use climbs until the program is killed.', fixed ? { blocks: 2, freed: 2 } : { blocks: 2, freed: 1, leaked: 3 })
    })
  },
}

/* ───────────── Use after free reads someone else's data ───────────── */

export const dynDangle: Algorithm = {
  id: 'pl-dyn-dangle',
  title: 'Use after free',
  blurb: 'q is a second pointer to the same block as p. After free(p), q still holds the address. The allocator hands that block to the next malloc, and reading through q now reads the new owner\'s data.',
  legend: { new: 'just allocated', active: 'read through q', removed: 'freed', write: 'written by the new owner' },
  inputs: [{ name: 'v', label: 'The value p stores (1 to 99)', type: 'number', default: '5', min: 1, max: 99 }],
  random: () => ({ v: String(rint(1, 50)) }),
  code: {
    pseudo: `
p ← a new block; the int at p ← 5    // @alloc
q ← p                                // @share
free the block p points to           // @free
r ← a new block of the same size     // @reuse
the int at r ← 99                    // @write
print the int at q                   // @read`,
    c: `
int *p = malloc(sizeof *p); *p = 5;  // @alloc
int *q = p;                          // @share
free(p);                             // @free
int *r = malloc(sizeof *r);          // @reuse
*r = 99;                             // @write
printf("%d\\n", *q);  /* a bug */     // @read`,
    cpp: `
int *p = new int(5);                 // @alloc
int *q = p;                          // @share
delete p;                            // @free
int *r = new int;                    // @reuse
*r = 99;                             // @write
std::cout << *q << "\\n";  // a bug   // @read`,
  },
  run: (inp) => {
    const v = num(inp.v, 5, 1, 99)
    const other = v === 99 ? 42 : 99
    return trace((t) => {
      const S = t.stack('stack', 'stack')
      S.push('p → the block')
      S.role(0, 'new')
      const H = t.array('heap', [v], { label: 'heap: one int-sized block' })
      H.role(0, 'new')
      t.step('alloc', `p = malloc(sizeof(int)) and *p = ${v}. One small block on the heap holds ${v}.`, { '*p': v })
      S.push('q → the block')
      S.clear()
      S.role(1, 'new')
      H.clear()
      t.step('share', 'q = p copies the address, not the block. Two pointers, one block. Nothing records that q exists.', { '*p': v, '*q': v })
      S.set(0, 'p (freed)')
      S.clear()
      S.role(1, 'active')
      H.clear().role(0, 'removed')
      t.step('free', `free(p) returns the block to the allocator. q still holds the address: it is now a dangling pointer. Reading *q right now might still show ${v}, which makes the bug easy to miss.`, { '*q': '?' })
      S.push('r → the block')
      S.clear()
      S.role(2, 'new')
      H.clear().role(0, 'new')
      t.step('reuse', 'The next malloc of the same size very often gets the block that was just freed: allocators reuse recent blocks because it is fast. r now owns it.', { '*q': '?' })
      H.set(0, other)
      H.clear().role(0, 'write')
      t.step('write', `*r = ${other}: the new owner stores its own data, as it is entitled to.`, { '*r': other })
      H.clear().role(0, 'active')
      S.clear()
      S.role(1, 'active')
      t.print(String(other))
      t.step('read', `*q reads ${other}, not ${v}. q's owner thinks it is reading its old value, but it is reading r's data, and a write through q would silently corrupt it. This is use after free: undefined behaviour, behind many security holes. AddressSanitizer reports it at the exact line.`, { '*q': other, '*r': other })
    })
  },
}

export const algorithms: Algorithm[] = [dynGrow, dynLeak, dynDangle]
