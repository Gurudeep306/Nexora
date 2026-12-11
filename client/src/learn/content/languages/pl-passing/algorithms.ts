import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint, rarr } from '../../../algorithms/util'

/*
 * Passing values and references — a value copied into a parameter, a swap
 * through pointers (or through copies, which does nothing), and a list passed
 * by sharing: changed through the parameter, then the parameter re-pointed.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Pass by value: the parameter is a copy ───────────── */

export const passCopy: Algorithm = {
  id: 'pl-pass-copy',
  title: 'A copy goes in',
  blurb: 'bump(x) copies the value of x into its own parameter n. Changing n changes the copy; x in main is never touched.',
  legend: { new: 'the call running now', write: 'being changed', dim: 'waiting', found: 'the result' },
  inputs: [
    { name: 'x', label: 'x in main (-99 to 99)', type: 'number', default: '5', min: -99, max: 99 },
    { name: 'add', label: 'bump adds (1 to 50)', type: 'number', default: '10', min: 1, max: 50 },
  ],
  random: () => ({ x: String(rint(-20, 50)), add: String(rint(1, 20)) }),
  code: {
    pseudo: `
function bump(n):
    n ← n + add                 // @change
    print "inside:", n          // @inside
x ← 5                           // @start
bump(x)                         // @call
print "after:", x               // @after`,
    c: `
void bump(int n) {
    n = n + add;                         // @change
    printf("inside: %d\\n", n);           // @inside
}
int x = 5;                               // @start
bump(x);                                 // @call
printf("after: %d\\n", x);                // @after`,
    java: `
static void bump(int n) {
    n = n + add;                         // @change
    System.out.println("inside: " + n);  // @inside
}
int x = 5;                               // @start
bump(x);                                 // @call
System.out.println("after: " + x);       // @after`,
    python: `
def bump(n):
    n = n + add                 # @change
    print("inside:", n)         # @inside
x = 5                           # @start
bump(x)                         # @call
print("after:", x)              # @after`,
  },
  run: (inp) => {
    const x = num(inp.x, 5, -99, 99)
    const add = num(inp.add, 10, 1, 50)
    return trace((t) => {
      const S = t.stack('stack', 'call stack')
      S.push(`main: x = ${x}`)
      S.role(0, 'new')
      t.step('start', `main's frame holds x = ${x}.`, { x })
      S.push(`bump: n = ${x}`)
      S.clear()
      S.role(0, 'dim')
      S.role(1, 'new')
      t.step('call', `Calling bump(x) makes a new frame. The value of x, ${x}, is copied into the parameter n. From now on n and x are two separate boxes.`, { x, n: x })
      const n = x + add
      S.set(1, `bump: n = ${n}`)
      S.role(1, 'write')
      t.step('change', `n = n + ${add} changes bump's own copy: n = ${n}. main's x is a different box and still holds ${x}.`, { x, n })
      t.print(`inside: ${n}`)
      S.role(1, 'new')
      t.step('inside', `bump prints its n: ${n}.`, { x, n })
      S.pop()
      S.clear()
      S.role(0, 'found')
      t.print(`after: ${x}`)
      t.step('after', `bump returns and its frame, with n, is wiped. x was never touched: after: ${x}. To get the new value out, bump would have to return it (x = bump(x)).`, { x })
    })
  },
}

/* ───────────── Swap through pointers, or through copies ───────────── */

export const passSwap: Algorithm = {
  id: 'pl-pass-swap',
  title: 'Swapping through pointers',
  blurb: 'swap(&a, &b) gets the addresses of a and b, so it can change them. swap(a, b) with plain copies swaps only its own copies.',
  legend: { active: 'followed now', write: 'being changed', new: 'just made', removed: 'about to be wiped', found: 'the result' },
  inputs: [
    { name: 'a', label: 'a (-99 to 99)', type: 'number', default: '1', min: -99, max: 99 },
    { name: 'b', label: 'b (-99 to 99)', type: 'number', default: '2', min: -99, max: 99 },
    { name: 'how', label: 'pass: pointers or copies', type: 'string', default: 'pointers' },
  ],
  random: () => ({ a: String(rint(1, 9)), b: String(rint(10, 20)), how: pick(['pointers', 'copies']) }),
  code: {
    pseudo: `
a ← 1; b ← 2                         // @start
swap(address of a, address of b)     // @call
    tmp ← value at p                 // @tmp
    value at p ← value at q          // @first
    value at q ← tmp                 // @second
    return                           // @ret
print a, b                           // @done`,
    c: `
int a = 1, b = 2;               // @start
swap(&a, &b);                   // @call
void swap(int *p, int *q) {
    int tmp = *p;               // @tmp
    *p = *q;                    // @first
    *q = tmp;                   // @second
}                               // @ret
printf("%d %d\\n", a, b);        // @done`,
    cpp: `
int a = 1, b = 2;               // @start
swap(a, b);                     // @call
void swap(int &p, int &q) {
    int tmp = p;                // @tmp
    p = q;                      // @first
    q = tmp;                    // @second
}                               // @ret
std::cout << a << " " << b;     // @done`,
  },
  run: (inp) => {
    const a0 = num(inp.a, 1, -99, 99)
    const b0 = num(inp.b, 2, -99, 99)
    const how = typeof inp.how === 'string' && inp.how.trim().toLowerCase().startsWith('c') ? 'copies' : 'pointers'
    const ptr = how === 'pointers'
    return trace((t) => {
      const G = t.graph(
        'mem',
        [
          { id: 'a', label: `a = ${a0}`, x: 18, y: 28 },
          { id: 'b', label: `b = ${b0}`, x: 18, y: 76 },
        ],
        [],
        { label: ptr ? 'main | swap(int *p, int *q)' : 'main | swap(int p, int q)', directed: true },
      )
      const label = (id: string, text: string) => {
        const n = G.nodes.find((k) => k.id === id)
        if (n) n.label = text
      }
      let a = a0
      let b = b0
      t.step('start', `main has a = ${a} and b = ${b}. The goal: a function that swaps them.`, { a, b })
      if (ptr) {
        G.addNode({ id: 'p', label: 'p = &a', x: 58, y: 28 }).addNode({ id: 'q', label: 'q = &b', x: 58, y: 76 })
        G.addEdge('p', 'a').addEdge('q', 'b')
        G.role('p', 'new').role('q', 'new')
        t.step('call', 'swap(&a, &b) passes the addresses. The parameters p and q are still copies, but copies of addresses: each one points back at a variable in main.', { a, b })
      } else {
        G.addNode({ id: 'p', label: `p = ${a}`, x: 58, y: 28 }).addNode({ id: 'q', label: `q = ${b}`, x: 58, y: 76 })
        G.role('p', 'new').role('q', 'new')
        t.step('call', `swap(a, b) passes the values. p and q are fresh copies, ${a} and ${b}, with no link back to main.`, { a, b, p: a, q: b })
      }
      G.clear()
      const tmp = a
      G.addNode({ id: 'tmp', label: `tmp = ${tmp}`, x: 86, y: 52 })
      G.role('tmp', 'new')
      if (ptr) {
        G.role('p', 'active').edgeRole('p', 'a', 'active').role('a', 'active')
        t.step('tmp', `tmp = *p: follow p to a and copy its value. tmp = ${tmp}.`, { a, b, tmp })
      } else {
        G.role('p', 'active')
        t.step('tmp', `tmp = p: tmp = ${tmp}.`, { a, b, p: a, q: b, tmp })
      }
      G.clear()
      if (ptr) {
        a = b
        label('a', `a = ${a}`)
        G.role('a', 'write').edgeRole('p', 'a', 'active').edgeRole('q', 'b', 'active').role('b', 'active')
        t.step('first', `*p = *q: follow q to b, read ${b}, follow p to a and write it there. a = ${a}: main's variable has changed.`, { a, b, tmp })
      } else {
        label('p', `p = ${b}`)
        G.role('p', 'write').role('q', 'active')
        t.step('first', `p = q: p = ${b}. Only the copy changes; a in main is still ${a}.`, { a, b, p: b, q: b, tmp })
      }
      G.clear()
      if (ptr) {
        b = tmp
        label('b', `b = ${b}`)
        G.role('b', 'write').role('tmp', 'active').edgeRole('q', 'b', 'active')
        t.step('second', `*q = tmp: follow q to b and write ${tmp}. b = ${b}.`, { a, b, tmp })
      } else {
        label('q', `q = ${tmp}`)
        G.role('q', 'write').role('tmp', 'active')
        t.step('second', `q = tmp: q = ${tmp}. The copies are swapped: p = ${b}, q = ${tmp}.`, { a, b, p: b, q: tmp, tmp })
      }
      G.clear()
      G.role('p', 'removed').role('q', 'removed').role('tmp', 'removed')
      t.step('ret', 'swap returns: its frame, with p, q and tmp, is wiped.', { a, b })
      G.removeEdge('p', 'a').removeEdge('q', 'b')
      G.nodes = G.nodes.filter((k) => k.id === 'a' || k.id === 'b')
      G.clear()
      G.role('a', 'found').role('b', 'found')
      t.print(`${a} ${b}`)
      t.step(
        'done',
        ptr
          ? `main prints ${a} ${b}: swapped, because swap wrote through the addresses. C++ references (int &p) and Rust's &mut do the same without the * and &.`
          : `main prints ${a} ${b}: nothing changed. swap only ever had copies. In Java, Python and JavaScript an int can only be passed this way, so a swap function cannot work; write a, b = b, a instead.`,
        { a, b },
      )
    })
  },
}

/* ───────────── Pass by sharing: change it, or re-point it ───────────── */

const show = (xs: number[]) => `[${xs.join(', ')}]`

export const passShare: Algorithm = {
  id: 'pl-pass-share',
  title: 'Two arrows to one list',
  blurb: 'In Java, Python, JavaScript and Go, a list is passed as a copy of the arrow to it. Changing the list through the parameter shows in main; re-pointing the parameter does not.',
  legend: { active: 'followed now', write: 'being changed', new: 'just made', removed: 'about to be wiped', found: 'the result' },
  inputs: [{ name: 'xs', label: 'the list in main', type: 'array', default: '1 2 3', maxLen: 4 }],
  random: () => ({ xs: rarr(rint(2, 4), 1, 9).join(' ') }),
  code: {
    pseudo: `
xs ← [1, 2, 3]                  // @start
change(xs)                      // @call
    xs[0] ← 99                  // @mutate
    xs ← [7, 7, 7]              // @rebind
    print "inside:", xs[0]      // @inside
print "after:", xs[0]           // @after`,
    java: `
int[] xs = {1, 2, 3};                     // @start
change(xs);                               // @call
static void change(int[] xs) {
    xs[0] = 99;                           // @mutate
    xs = new int[] {7, 7, 7};             // @rebind
    System.out.println("inside: " + xs[0]); // @inside
}
System.out.println("after: " + xs[0]);    // @after`,
    python: `
xs = [1, 2, 3]                  # @start
change(xs)                      # @call
def change(xs):
    xs[0] = 99                  # @mutate
    xs = [7, 7, 7]              # @rebind
    print("inside:", xs[0])     # @inside
print("after:", xs[0])          # @after`,
    js: `
let xs = [1, 2, 3];             // @start
change(xs);                     // @call
function change(xs) {
  xs[0] = 99;                   // @mutate
  xs = [7, 7, 7];               // @rebind
  console.log("inside:", xs[0]); // @inside
}
console.log("after:", xs[0]);   // @after`,
  },
  run: (inp) => {
    const raw = Array.isArray(inp.xs) ? inp.xs.filter((v) => Number.isFinite(v)).slice(0, 4).map((v) => Math.trunc(v)) : []
    const xs = raw.length ? raw : [1, 2, 3]
    const fresh = xs.map(() => 7)
    return trace((t) => {
      const G = t.graph(
        'heap',
        [
          { id: 'main', label: 'main: xs', x: 16, y: 28 },
          { id: 'A', label: show(xs), x: 70, y: 28 },
        ],
        [{ from: 'main', to: 'A' }],
        { label: 'variables | objects', directed: true },
      )
      const label = (id: string, text: string) => {
        const n = G.nodes.find((k) => k.id === id)
        if (n) n.label = text
      }
      G.role('A', 'new')
      t.step('start', `main's xs does not hold the list itself: it holds an arrow (a reference) to a list object, ${show(xs)}.`, { 'xs[0]': xs[0] })
      G.clear()
      G.addNode({ id: 'param', label: 'change: xs', x: 16, y: 76 })
      G.addEdge('param', 'A')
      G.role('param', 'new').edgeRole('param', 'A', 'new')
      t.step('call', 'change(xs) copies the arrow, not the list. Now two variables point at the same one list. This is pass by sharing: a value is copied, and the value is a reference.', { 'xs[0]': xs[0] })
      G.clear()
      const changed = [99, ...xs.slice(1)]
      label('A', show(changed))
      G.role('A', 'write').role('param', 'active').edgeRole('param', 'A', 'active')
      t.step('mutate', `xs[0] = 99 follows the arrow and changes the list object: ${show(changed)}. main's arrow points at the same object, so main will see this.`, { 'xs[0]': 99 })
      G.clear()
      G.addNode({ id: 'B', label: show(fresh), x: 70, y: 76 })
      G.removeEdge('param', 'A')
      G.addEdge('param', 'B')
      G.role('B', 'new').role('param', 'write').edgeRole('param', 'B', 'new')
      t.step('rebind', `xs = ${show(fresh)} makes a new list and points change's own xs at it. main's arrow does not move: re-pointing a parameter never reaches the caller.`, { 'xs[0]': 7 })
      G.clear()
      G.role('param', 'active').edgeRole('param', 'B', 'active')
      t.print('inside: 7')
      t.step('inside', 'Inside, xs[0] is now the new list\'s first item: 7.', { 'xs[0]': 7 })
      G.clear()
      G.role('param', 'removed').role('B', 'removed')
      t.step('after', `change returns. Its xs is wiped, and nothing points at ${show(fresh)} any more, so the garbage collector will free it.`, { 'xs[0]': changed[0] })
      G.removeEdge('param', 'B')
      G.nodes = G.nodes.filter((k) => k.id === 'main' || k.id === 'A')
      G.clear()
      G.role('A', 'found').edgeRole('main', 'A', 'active')
      t.print(`after: ${changed[0]}`)
      t.step('after', `main prints after: ${changed[0]}. It kept the change made through the shared list, and missed the re-pointing.`, { 'xs[0]': changed[0] })
    })
  },
}

export const algorithms: Algorithm[] = [passCopy, passSwap, passShare]
