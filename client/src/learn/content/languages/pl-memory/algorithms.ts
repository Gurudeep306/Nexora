import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Stack and heap — frames pushed and wiped as calls start and return, a list
 * made on the heap that outlives the function that made it, and a struct
 * copied by value against an object shared through two references.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : d)))

/* ───────────── The call stack: a frame per call ───────────── */

export const memStack: Algorithm = {
  id: 'pl-mem-stack',
  title: 'Frames on the stack',
  blurb: 'Every call gets a frame on top of the stack, holding its parameters and locals. When the call returns, its frame is wiped and the one below carries on.',
  legend: { new: 'the call running now', dim: 'waiting for a call to return', removed: 'returning: about to be wiped', found: 'the result' },
  inputs: [
    { name: 'w', label: 'width (1 to 20)', type: 'number', default: '3', min: 1, max: 20 },
    { name: 'h', label: 'height (1 to 20)', type: 'number', default: '4', min: 1, max: 20 },
  ],
  random: () => ({ w: String(rint(2, 12)), h: String(rint(2, 12)) }),
  code: {
    pseudo: `
function mul(a, b):
    return a × b                  // @ret
function area(w, h):
    s ← mul(w, h)                 // @call2
    return s                      // @ret2
main starts                       // @start
x ← area(w, h)                    // @call
print x                           // @done`,
    c: `
int mul(int a, int b) {
    return a * b;                 // @ret
}
int area(int w, int h) {
    int s = mul(w, h);            // @call2
    return s;                     // @ret2
}
int main(void) {                  // @start
    int x = area(3, 4);           // @call
    printf("%d\\n", x);            // @done
}`,
    java: `
static int mul(int a, int b) {
    return a * b;                 // @ret
}
static int area(int w, int h) {
    int s = mul(w, h);            // @call2
    return s;                     // @ret2
}
public static void main(String[] args) {  // @start
    int x = area(3, 4);           // @call
    System.out.println(x);        // @done
}`,
    python: `
def mul(a, b):
    return a * b                  # @ret
def area(w, h):
    s = mul(w, h)                 # @call2
    return s                      # @ret2
# the program starts here         # @start
x = area(3, 4)                    # @call
print(x)                          # @done`,
  },
  run: (inp) => {
    const w = num(inp.w, 3, 1, 20)
    const h = num(inp.h, 4, 1, 20)
    const p = w * h
    return trace((t) => {
      const S = t.stack('stack', 'call stack, newest on top')
      S.push('main: x = ?')
      S.role(0, 'new')
      t.step('start', 'The program starts with one frame, for main. It has room for its local x, which has no value yet.', { frames: 1 })
      S.push(`area: w = ${w}, h = ${h}, s = ?`)
      S.clear()
      S.role(0, 'dim')
      S.role(1, 'new')
      t.step('call', `area(${w}, ${h}) is called. A new frame goes on top, with the parameters w = ${w} and h = ${h} and room for s. main waits underneath.`, { frames: 2, w, h })
      S.push(`mul: a = ${w}, b = ${h}`)
      S.clear()
      S.role(0, 'dim')
      S.role(1, 'dim')
      S.role(2, 'new')
      t.step('call2', `area calls mul(w, h): a third frame, with its own a = ${w} and b = ${h}. Three calls are now running, but only the top one is doing anything.`, { frames: 3, a: w, b: h })
      S.set(2, `mul: a = ${w}, b = ${h} → ${p}`)
      S.clear()
      S.role(0, 'dim')
      S.role(1, 'dim')
      S.role(2, 'removed')
      t.step('ret', `mul returns ${w} × ${h} = ${p}. The value is handed down to area, and mul's frame, with a and b, is wiped.`, { frames: 3, result: p })
      S.pop()
      S.set(1, `area: w = ${w}, h = ${h}, s = ${p}`)
      S.clear()
      S.role(0, 'dim')
      S.role(1, 'removed')
      t.step('ret2', `Back in area: s = ${p}. area returns s, and its frame goes too. Wiping a frame costs nothing: the top of the stack simply moves down.`, { frames: 2, s: p })
      S.pop()
      S.set(0, `main: x = ${p}`)
      S.clear()
      S.role(0, 'found')
      t.print(String(p))
      t.step('done', `Only main's frame is left, and x = ${p}. Frames come and go in strict last-in, first-out order: that is why it is called a stack.`, { frames: 1, x: p })
    })
  },
}

/* ───────────── A list on the heap outlives its function ───────────── */

export const memHeap: Algorithm = {
  id: 'pl-mem-heap',
  title: 'A block on the heap',
  blurb: 'squares(n) asks for a block on the heap and fills it. When the function returns its frame is wiped, but the block stays, because main still refers to it.',
  legend: { new: 'just made', write: 'being written', dim: 'waiting', found: 'still in use', removed: 'freed' },
  inputs: [{ name: 'n', label: 'How many squares (1 to 8)', type: 'number', default: '5', min: 1, max: 8 }],
  random: () => ({ n: String(rint(2, 8)) }),
  code: {
    pseudo: `
function squares(n):
    xs ← a new block of n numbers on the heap   // @alloc
    for i from 0 to n − 1:
        xs[i] ← i × i                           // @fill
    return xs                                   // @ret
main: s ← squares(n)                            // @start
print the last item of s                        // @use
free the block (or let the collector do it)     // @free`,
    c: `
int *squares(int n) {
    int *xs = malloc(n * sizeof *xs);    // @alloc
    for (int i = 0; i < n; i++)
        xs[i] = i * i;                   // @fill
    return xs;                           // @ret
}
int *s = squares(5);                     // @start
printf("%d\\n", s[4]);                    // @use
free(s);                                 // @free`,
    java: `
static int[] squares(int n) {
    int[] xs = new int[n];               // @alloc
    for (int i = 0; i < n; i++)
        xs[i] = i * i;                   // @fill
    return xs;                           // @ret
}
int[] s = squares(5);                    // @start
System.out.println(s[4]);                // @use
s = null;  // now the collector may free it   // @free`,
    python: `
def squares(n):
    xs = [0] * n                         # @alloc
    for i in range(n):
        xs[i] = i * i                    # @fill
    return xs                            # @ret
s = squares(5)                           # @start
print(s[-1])                             # @use
del s  # no name refers to the list now  # @free`,
  },
  run: (inp) => {
    const n = num(inp.n, 5, 1, 8)
    const nums = n === 1 ? '1 number' : `${n} numbers`
    return trace((t) => {
      const S = t.stack('stack', 'stack')
      S.push('main: s = ?')
      S.role(0, 'new')
      t.step('start', `main calls squares(${n}). Its local s will hold whatever squares hands back.`, { n })
      S.push(`squares: n = ${n}, xs → the block`)
      S.clear()
      S.role(0, 'dim')
      S.role(1, 'new')
      const H = t.array('heap', [], { label: `heap: a block of ${nums}`, capacity: n })
      t.step('alloc', `squares asks for a block of ${nums} on the heap. The frame keeps only xs, a reference to where the block is (in C, its address). The block itself is not in the frame.`, { n })
      for (let i = 0; i < n; i++) {
        H.clear()
        H.push(i * i)
        H.role(i, 'write')
        t.step('fill', `xs[${i}] = ${i} × ${i} = ${i * i}. The numbers go into the heap block, through the reference.`, { i, value: i * i })
      }
      H.clear()
      S.pop()
      S.set(0, 'main: s → the block')
      S.clear()
      S.role(0, 'new')
      for (let i = 0; i < n; i++) H.role(i, 'found')
      t.step('ret', `squares returns xs and its frame is wiped, n and xs with it. The block is not wiped: heap memory is not tied to any call. main's s now refers to it.`, { frames: 1 })
      H.clear()
      for (let i = 0; i < n; i++) H.role(i, i === n - 1 ? 'found' : 'dim')
      t.print(String((n - 1) * (n - 1)))
      t.step('use', `main reads the last item, s[${n - 1}] = ${(n - 1) * (n - 1)}, long after the function that made it has returned.`, { last: (n - 1) * (n - 1) })
      H.clear()
      for (let i = 0; i < n; i++) H.role(i, 'removed')
      S.set(0, 'main: s (no block)')
      S.clear()
      S.role(0, 'dim')
      t.step('free', 'Someone must give the block back. In C it is your job: free(s), exactly once, and never use s again. In Java, Python, JavaScript and Go the garbage collector frees it some time after nothing refers to it any more. C++ and Rust free it when its owner goes out of scope.', { frames: 1 })
    })
  },
}

/* ───────────── Copy a value, or share an object ───────────── */

export const memCopy: Algorithm = {
  id: 'pl-mem-copy',
  title: 'Copy or share?',
  blurb: 'p2 = p1 copies a struct value in C, C++, Go and Rust: two separate points. In Java, Python and JavaScript p1 and p2 are references, so they share one object.',
  legend: { new: 'just made', write: 'being changed', active: 'being read', found: 'the answer' },
  inputs: [
    { name: 'mode', label: 'values (C, C++, Go, Rust) or references (Java, Python, JS)', type: 'string', default: 'values' },
    { name: 'x', label: 'new x for p2 (-99 to 99)', type: 'number', default: '9', min: -99, max: 99 },
  ],
  random: () => ({ mode: rint(0, 1) ? 'values' : 'references', x: String(rint(5, 50)) }),
  code: {
    pseudo: `
p1 ← a point with x = 1, y = 2   // @start
p2 ← p1                          // @copy
p2.x ← 9                         // @change
print p1.x, p2.x                 // @read`,
    c: `
struct Point p1 = {1, 2};        // @start
struct Point p2 = p1;            // @copy
p2.x = 9;                        // @change
printf("%d %d\\n", p1.x, p2.x);   // @read`,
    java: `
Point p1 = new Point(1, 2);      // @start
Point p2 = p1;                   // @copy
p2.x = 9;                        // @change
System.out.println(p1.x + " " + p2.x);  // @read`,
    python: `
p1 = Point(1, 2)                 # @start
p2 = p1                          # @copy
p2.x = 9                         # @change
print(p1.x, p2.x)                # @read`,
  },
  run: (inp) => {
    const ref = String(inp.mode ?? '').trim().toLowerCase().startsWith('r')
    const nx = num(inp.x, 9, -99, 99)
    return trace((t) => {
      if (!ref) {
        const A = t.array('p1', [1, 2], { label: 'p1 on the stack: x, y' })
        A.role(0, 'new').role(1, 'new')
        t.step('start', 'p1 is a struct value: its two fields, x = 1 and y = 2, sit right inside the variable, on the stack.', { 'p1.x': 1 })
        A.clear()
        const B = t.array('p2', [1, 2], { label: 'p2 on the stack: x, y' })
        B.role(0, 'new').role(1, 'new')
        t.step('copy', 'p2 = p1 copies both fields into p2\'s own space. There are now two points that happen to be equal.', { 'p1.x': 1, 'p2.x': 1 })
        B.clear()
        B.set(0, nx)
        B.role(0, 'write')
        t.step('change', `p2.x = ${nx} changes p2's own field. p1 is a different block of memory and is not touched.`, { 'p1.x': 1, 'p2.x': nx })
        B.clear()
        A.role(0, 'found')
        B.role(0, 'active')
        t.print(`1 ${nx}`)
        t.step('read', `p1.x is still 1 and p2.x is ${nx}. Assigning a struct copies it. To share one point, you take its address (C, Go), a reference (C++, Rust) or a pointer.`, { 'p1.x': 1, 'p2.x': nx })
        return
      }
      const S = t.stack('vars', 'variables on the stack')
      const O = t.array('obj', [1, 2], { label: 'one Point object on the heap: x, y' })
      S.push('p1 → the object')
      S.role(0, 'new')
      O.role(0, 'new').role(1, 'new')
      t.step('start', 'Point(1, 2) makes an object on the heap. The variable p1 holds only a reference to it, not the fields themselves.', { 'p1.x': 1 })
      S.push('p2 → the same object')
      S.clear()
      S.role(1, 'new')
      O.clear()
      t.step('copy', 'p2 = p1 copies the reference, not the object. Both variables now lead to the same one Point.', { 'p1.x': 1, 'p2.x': 1 })
      O.set(0, nx)
      O.role(0, 'write')
      S.clear()
      S.role(1, 'active')
      t.step('change', `p2.x = ${nx} follows p2 to the object and changes its x field. There is only one object, so this is p1's x too.`, { 'p1.x': nx, 'p2.x': nx })
      O.clear()
      O.role(0, 'found')
      S.clear()
      S.role(0, 'active')
      S.role(1, 'active')
      t.print(`${nx} ${nx}`)
      t.step('read', `p1.x is ${nx} and p2.x is ${nx}: one object, two names. For a separate point you must copy on purpose: new Point(p1.x, p1.y), copy.copy(p1), { ...p1 }.`, { 'p1.x': nx, 'p2.x': nx })
    })
  },
}

export const algorithms: Algorithm[] = [memStack, memHeap, memCopy]
