import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint, rarr } from '../../../algorithms/util'

/*
 * Arrays and lists — finding a[i] by its address, inserting into the middle
 * of a list (everything after it shifts), and a growable list doubling its
 * capacity.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (v: unknown, d: number[], max: number) => {
  const raw = Array.isArray(v) ? v.filter((x) => Number.isFinite(x)).slice(0, max).map((x) => Math.trunc(x)) : []
  return raw.length ? raw : d
}

/* ───────────── a[i] is found by arithmetic ───────────── */

export const arrIndex: Algorithm = {
  id: 'pl-arr-index',
  title: 'Finding a[i]',
  blurb: 'An array is one block of memory. The address of a[i] is worked out, not searched for: start + i × size.',
  legend: { active: 'the address worked out', found: 'the value read', removed: 'not part of the array' },
  inputs: [
    { name: 'xs', label: 'the array', type: 'array', default: '3 1 4 1 5', maxLen: 8 },
    { name: 'i', label: 'index i (try 5, or -1)', type: 'number', default: '2', min: -3, max: 10 },
  ],
  random: () => ({ xs: rarr(5, 1, 9).join(' '), i: String(rint(-1, 6)) }),
  code: {
    pseudo: `
a ← [3, 1, 4, 1, 5]                    // @start
address ← start of a + i × 4           // @addr
read the 4 bytes at that address       // @read,outside`,
    c: `
int a[5] = {3, 1, 4, 1, 5};            // @start
int *p = a + i;      /* start + i * sizeof(int) */  // @addr
printf("%d\\n", *p);  /* no check that i < 5 */      // @read,outside`,
    java: `
int[] a = {3, 1, 4, 1, 5};             // @start
// the JVM checks 0 <= i < a.length    // @addr
System.out.println(a[i]);              // @read,outside`,
    python: `
a = [3, 1, 4, 1, 5]                    # @start
# a negative i counts from the end     # @addr
print(a[i])                            # @read,outside`,
  },
  run: (inp) => {
    const xs = list(inp.xs, [3, 1, 4, 1, 5], 8)
    const i = num(inp.i, 2, -3, 10)
    const n = xs.length
    const base = 1000
    return trace((t) => {
      const A = t.array('a', xs, { address: { base, size: 4 } })
      t.step('start', `The ${n} ints sit side by side in one block of memory starting at address ${base}. Each takes 4 bytes, so a[1] is at ${base + 4}, a[2] at ${base + 8}, and so on.`, { length: n })
      const addr = base + i * 4
      if (i >= 0 && i < n) {
        A.ptr('i', i)
        A.role(i, 'active')
        t.step('addr', `To find a[${i}], nothing is searched: address = ${base} + ${i} × 4 = ${addr}. One multiplication and one addition, whatever i is. That is why indexing takes the same time for a[0] and a[1000000] (O(1)).`, { i, address: addr })
        A.role(i, 'found')
        t.print(String(xs[i]))
        t.step('read', `Read the 4 bytes at ${addr}: a[${i}] = ${xs[i]}.`, { i, address: addr, 'a[i]': xs[i] })
        return
      }
      for (let k = 0; k < n; k++) A.role(k, 'removed')
      t.step('addr', `i = ${i} is outside the array: valid indexes are 0 to ${n - 1}. The formula still gives an address, ${base} + ${i} × 4 = ${addr}, ${i < 0 ? 'before the start' : 'past the end'} of the block.`, { i, address: addr })
      if (i < 0 && i >= -n) {
        A.clear()
        A.ptr('i', n + i)
        A.role(n + i, 'found')
        t.print(`Python: ${xs[n + i]}`)
        t.step('outside', `What happens now depends on the language. Python treats a negative index as counting from the end: a[${i}] is a[${n + i}] = ${xs[n + i]}. Java throws ArrayIndexOutOfBoundsException, Go and Rust stop with a panic, and C reads whatever bytes are at address ${addr}.`, { i, address: addr })
        return
      }
      t.print(i < 0 ? 'error' : 'error (or garbage in C)')
      t.step('outside', `Java throws ArrayIndexOutOfBoundsException, Python raises IndexError, Go and Rust panic, and JavaScript gives undefined. C and C++ (with []) do not check at all: they read whatever bytes are at ${addr}, which belong to something else. That is undefined behaviour, and a classic security bug.`, { i, address: addr })
    })
  },
}

/* ───────────── Inserting shifts everything after it ───────────── */

export const arrInsert: Algorithm = {
  id: 'pl-arr-insert',
  title: 'Inserting into the middle',
  blurb: 'A list keeps its items side by side. To insert at index k, every item from k to the end first moves one place right.',
  legend: { swap: 'moved one place right', write: 'the new item', new: 'the spare slot', done: 'untouched' },
  inputs: [
    { name: 'xs', label: 'the list', type: 'array', default: '10 20 30 40', maxLen: 7 },
    { name: 'at', label: 'insert at index', type: 'number', default: '1', min: 0, max: 7 },
    { name: 'v', label: 'value to insert', type: 'number', default: '15', min: -99, max: 999 },
  ],
  random: () => ({ xs: rarr(rint(3, 6), 1, 50).join(' '), at: String(rint(0, 3)), v: String(rint(1, 99)) }),
  code: {
    pseudo: `
list ← [10, 20, 30, 40]                    // @start
for j from last index down to k:           // @shift
    list[j + 1] ← list[j]
list[k] ← value                            // @put
// the items before k never moved           @done`,
    python: `
xs = [10, 20, 30, 40]                      # @start
xs.insert(k, value)  # shifts xs[k:] right # @shift,put
print(xs)                                  # @done`,
    java: `
List<Integer> xs = new ArrayList<>(List.of(10, 20, 30, 40)); // @start
xs.add(k, value);    // shifts the rest right               // @shift,put
System.out.println(xs);                                      // @done`,
    js: `
const xs = [10, 20, 30, 40];               // @start
xs.splice(k, 0, value); // shifts the rest // @shift,put
console.log(xs);                           // @done`,
  },
  run: (inp) => {
    const xs = list(inp.xs, [10, 20, 30, 40], 7)
    const n = xs.length
    const at = num(inp.at, 1, 0, n)
    const v = num(inp.v, 15, -99, 999)
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs', capacity: n + 1 })
      t.step('start', `The list holds ${n} items and has room for one more. Insert ${v} at index ${at}.`, { length: n, k: at })
      let moved = 0
      for (let j = n - 1; j >= at; j--) {
        A.clear()
        for (let k = 0; k < at; k++) A.role(k, 'done')
        if (j === n - 1) A.push(xs[j])
        else A.set(j + 1, xs[j])
        moved++
        A.role(j + 1, 'swap')
        A.ptr('j', j)
        t.step('shift', `Move ${xs[j]} from index ${j} to ${j + 1}. Start from the end, so nothing is overwritten before it has moved.`, { j, moved })
      }
      A.ptr('j', null)
      A.clear()
      for (let k = 0; k < at; k++) A.role(k, 'done')
      if (at === n) A.push(v)
      else A.set(at, v)
      A.role(at, 'write')
      t.print(`[${[...xs.slice(0, at), v, ...xs.slice(at)].join(', ')}]`)
      t.step('put', `Index ${at} is free now: put ${v} there.`, { k: at, moved })
      A.clear()
      t.step(
        'done',
        moved === 0
          ? `Inserting at the end moved nothing: appending is cheap. That is why lists are built with push or append.`
          : `${moved} item${moved === 1 ? '' : 's'} had to move to make room. Inserting at the front of a list of a million items moves a million: O(n). Appending at the end moves none.`,
        { moved },
      )
    })
  },
}

/* ───────────── A growable list doubles its capacity ───────────── */

export const arrGrow: Algorithm = {
  id: 'pl-arr-grow',
  title: 'How a list grows',
  blurb: 'A growable list keeps spare room. When it is full, it gets a block twice the size and copies everything across.',
  legend: { new: 'just appended', swap: 'copied to the new block', dim: 'already there' },
  inputs: [{ name: 'n', label: 'how many appends (1 to 17)', type: 'number', default: '10', min: 1, max: 17 }],
  random: () => ({ n: String(rint(5, 17)) }),
  code: {
    pseudo: `
for x from 1 to n:
    if length = capacity:                   // @full
        capacity ← max(1, 2 × capacity)
        copy every item to a new block      // @copy
    put x at index length; length ← length + 1   // @push
// most appends never copy anything        @done`,
    cpp: `
std::vector<int> v;
for (int x = 1; x <= n; x++) {
    // when size() == capacity(): a new block, twice the size  @full,copy
    v.push_back(x);                                         // @push
}                                                           // @done`,
    c: `
for (int x = 1; x <= n; x++) {
    if (len == cap) {                                  // @full
        cap = cap == 0 ? 1 : cap * 2;
        data = realloc(data, cap * sizeof *data);      // @copy
    }
    data[len++] = x;                                   // @push
}                                                      // @done`,
    python: `
xs = []
for x in range(1, n + 1):
    # CPython over-allocates by about 1/8 plus a little  @full,copy
    xs.append(x)                                       # @push
# most appends never copy anything                    @done`,
  },
  run: (inp) => {
    const n = num(inp.n, 10, 1, 17)
    return trace((t) => {
      const A = t.array('list', [], { label: 'the list', capacity: 0, dense: true })
      let cap = 0
      let copies = 0
      let grows = 0
      for (let x = 1; x <= n; x++) {
        A.clear()
        if (A.length === cap) {
          const old = cap
          cap = Math.max(1, cap * 2)
          t.step('full', old === 0 ? 'The list starts with no room at all. The first append must get a block.' : `Full: length ${A.length} = capacity ${old}. There is no room for ${x}.`, { length: A.length, capacity: old })
          A.capacity = cap
          for (let k = 0; k < A.length; k++) A.role(k, 'swap')
          copies += A.length
          grows++
          t.step('copy', old === 0 ? `Get a block with room for ${cap}.` : `Get a new block with room for ${cap} (twice ${old}), copy the ${old} item${old === 1 ? '' : 's'} across and free the old block. ${copies} copies so far.`, { length: A.length, capacity: cap, copies })
          A.clear()
        }
        for (let k = 0; k < A.length; k++) A.role(k, 'dim')
        A.push(x)
        A.role(A.length - 1, 'new')
        t.step('push', `Append ${x}: there is room, so it just goes in at index ${A.length - 1}.`, { length: A.length, capacity: cap, copies })
      }
      A.clear()
      t.print(`length ${n}, capacity ${cap}, copied ${copies}`)
      t.step('done', `${n} append${n === 1 ? '' : 's'} needed ${grows} new block${grows === 1 ? '' : 's'} and ${copies} cop${copies === 1 ? 'y' : 'ies'} in all: fewer than two per append. Because the size doubles, the copying averages out to a constant amount per append (amortised O(1)).`, { length: n, capacity: cap, copies })
    })
  },
}

export const algorithms: Algorithm[] = [arrIndex, arrInsert, arrGrow]
