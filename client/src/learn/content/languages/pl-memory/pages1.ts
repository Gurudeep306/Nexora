import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Stack and heap — pages 1 to 3: the call stack and its frames, the heap and
 * blocks that outlive a call, and values copied against objects shared.
 */

export const stack: Page = {
  id: 'stack',
  title: 'The stack',
  summary: 'Every call gets a frame on the call stack for its parameters and locals. The frame is made when the call starts and wiped when it returns.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A running program keeps its memory in a few areas. The busiest one is the **call stack** (or just "the stack").

Each time a function is called, a **frame** is pushed on top of the stack. The frame holds the call's parameters, its local variables and the place to go back to when it returns. When the call returns, its frame is **wiped** and the frame below carries on. Frames come and go in strict last-in, first-out order, like a pile of plates.

That makes the stack very fast and very simple:

- **Making room costs almost nothing.** The machine moves one pointer (the stack pointer) by the size of the frame.
- **Freeing costs nothing either.** Moving the pointer back is the whole job. Nobody has to remember to free a local.
- **But a local lives only as long as its call.** Every call gets fresh locals, and they vanish when it returns. A value that must survive the call has to live somewhere else: in a global or static variable, or on the heap (next page).

This is the same in all seven languages. What differs is what goes **in** the frame: in C, C++, Go and Rust a whole struct or array can sit in a frame, while in Java, Python and JavaScript a frame holds small values and references, and the objects themselves are on the heap (page 3).`,
    },
    { t: 'viz', algo: 'pl-mem-stack', caption: 'main calls area, area calls mul. Each call pushes a frame; each return wipes one.' },
    {
      t: 'lab',
      title: 'Fresh every call',
      code: {
        c: prog`
#include <stdio.h>

int fresh(void) {
    int count = 0;          // a local: made new in every call's frame
    count++;
    return count;
}

int kept(void) {
    static int count = 0;   // static: lives outside any frame, for the whole run
    count++;
    return count;
}

int main(void) {
    printf("local count:");
    for (int i = 0; i < 3; i++) {
        printf(" %d", fresh());
    }
    printf("\n");
    printf("kept count:");
    for (int i = 0; i < 3; i++) {
        printf(" %d", kept());
    }
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int fresh() {
    int count = 0;          // a local: made new in every call's frame
    count++;
    return count;
}

int kept() {
    static int count = 0;   // static: lives outside any frame, for the whole run
    count++;
    return count;
}

int main() {
    std::cout << "local count:";
    for (int i = 0; i < 3; i++) {
        std::cout << " " << fresh();
    }
    std::cout << "\n";
    std::cout << "kept count:";
    for (int i = 0; i < 3; i++) {
        std::cout << " " << kept();
    }
    std::cout << "\n";
}
`,
        java: prog`
public class Main {
    static int keptCount = 0;   // a static field: one for the whole program

    static int fresh() {
        int count = 0;          // a local: made new in every call's frame
        count++;
        return count;
    }

    static int kept() {
        keptCount++;
        return keptCount;
    }

    public static void main(String[] args) {
        System.out.print("local count:");
        for (int i = 0; i < 3; i++) {
            System.out.print(" " + fresh());
        }
        System.out.println();
        System.out.print("kept count:");
        for (int i = 0; i < 3; i++) {
            System.out.print(" " + kept());
        }
        System.out.println();
    }
}
`,
        python: prog`
kept_count = 0  # module level: lives for the whole run


def fresh():
    count = 0  # a local: made new in every call
    count += 1
    return count


def kept():
    global kept_count
    kept_count += 1
    return kept_count


print("local count:", *(fresh() for _ in range(3)))
print("kept count:", *(kept() for _ in range(3)))
`,
        js: prog`
let keptCount = 0; // module level: lives for the whole run

function fresh() {
  let count = 0; // a local: made new in every call
  count++;
  return count;
}

function kept() {
  keptCount++;
  return keptCount;
}

const local = [];
const keptValues = [];
for (let i = 0; i < 3; i++) local.push(fresh());
for (let i = 0; i < 3; i++) keptValues.push(kept());
console.log("local count: " + local.join(" "));
console.log("kept count: " + keptValues.join(" "));
`,
        go: prog`
package main

import "fmt"

var keptCount = 0 // package level: lives for the whole run

func fresh() int {
	count := 0 // a local: made new in every call
	count++
	return count
}

func kept() int {
	keptCount++
	return keptCount
}

func main() {
	fmt.Print("local count:")
	for i := 0; i < 3; i++ {
		fmt.Print(" ", fresh())
	}
	fmt.Println()
	fmt.Print("kept count:")
	for i := 0; i < 3; i++ {
		fmt.Print(" ", kept())
	}
	fmt.Println()
}
`,
        rust: prog`
use std::sync::atomic::{AtomicU32, Ordering};

// A static lives for the whole run. Changing one safely needs an atomic
// (or a Cell inside thread_local!); a plain "static mut" needs unsafe.
static KEPT: AtomicU32 = AtomicU32::new(0);

fn fresh() -> u32 {
    let mut count = 0; // a local: made new in every call
    count += 1;
    count
}

fn kept() -> u32 {
    KEPT.fetch_add(1, Ordering::Relaxed) + 1
}

fn main() {
    let local: Vec<String> = (0..3).map(|_| fresh().to_string()).collect();
    let kept_values: Vec<String> = (0..3).map(|_| kept().to_string()).collect();
    println!("local count: {}", local.join(" "));
    println!("kept count: {}", kept_values.join(" "));
}
`,
      },
      out: {
        c: 'local count: 1 1 1\nkept count: 1 2 3\n',
        cpp: 'local count: 1 1 1\nkept count: 1 2 3\n',
        java: 'local count: 1 1 1\nkept count: 1 2 3\n',
        python: 'local count: 1 1 1\nkept count: 1 2 3\n',
        js: 'local count: 1 1 1\nkept count: 1 2 3\n',
        go: 'local count: 1 1 1\nkept count: 1 2 3\n',
        rust: 'local count: 1 1 1\nkept count: 1 2 3\n',
      },
      note: 'fresh() starts from 0 every time, because its count is in the call\'s own frame and is wiped when the call returns. kept() uses one variable that lives outside every frame (static in C and C++, a static field in Java, module or package level elsewhere), so it remembers between calls.',
    },
    {
      t: 'compare',
      title: 'A value that outlives the call, without the heap',
      rows: [
        { aspect: 'Inside the function', cells: { c: '`static int count = 0;`', cpp: '`static int count = 0;`', java: 'not allowed: use a static field', python: 'not allowed: a module-level name with `global`', js: 'not allowed: a module-level `let`, or a closure', go: 'not allowed: a package-level `var`', rust: '`static` with an atomic, or `thread_local!`' } },
        { aspect: 'Made', cells: { c: 'before main starts', cpp: 'the first time the line runs', java: 'when the class is loaded', python: 'when the line runs', js: 'when the line runs', go: 'before main starts', rust: 'before main starts (a constant start value)' } },
        { aspect: 'Locals not set', cells: { c: 'garbage', cpp: 'garbage', java: 'compile error', python: 'NameError when read', js: 'ReferenceError (`let`) or undefined (`var`)', go: 'the zero value', rust: 'compile error' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A local is not 0 until you set it',
          md: 'A static or global variable starts at 0, but a plain local holds whatever bytes the last frame left there. `int count; count++;` reads garbage: undefined behaviour. Always give locals a value (`-Wall` warns about many of these).',
        },
      ],
    },
    { t: 'check', ids: ['mem-stk-order', 'mem-stk-local', 'mem-stk-static', 'mem-stk-frames'] },
  ],
}

export const heap: Page = {
  id: 'heap',
  title: 'The heap',
  summary: 'The heap is memory that is not tied to any call. A block made there stays until it is freed: by you in C, by its owner in C++ and Rust, by the garbage collector elsewhere.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `The stack has two limits: a frame vanishes when its call returns, and the size of each frame must be known when the function is compiled. For everything else there is the **heap**: a large pool of memory where a program can ask for a block of any size, at any time, and keep it **for as long as it wants**.

A function can make a list on the heap and return it: its frame is wiped, but the block stays, and the caller keeps a **reference** to it (in C, its address). The price is that someone must give the block back when it is no longer needed, and this is where the languages split:

- **C**: you do it. \`malloc\` asks for a block, \`free\` gives it back, exactly once. Forget, and the program **leaks**; free too early or twice, and it corrupts memory.
- **C++ and Rust**: an **owner** does it. A \`std::vector\`, \`std::unique_ptr\`, \`Vec\` or \`Box\` frees its block when the owner goes out of scope (topics *RAII* and *Ownership*).
- **Java, Python, JavaScript and Go**: a **garbage collector** does it. Every object or array you make is on the heap (Go decides for itself, see below), and the collector frees it some time after nothing refers to it any more.

The heap is slower than the stack: finding a free block takes work, and so does freeing it. But it is the only place for data whose size or lifetime is not known in advance.`,
    },
    { t: 'viz', algo: 'pl-mem-heap', caption: 'The frame of squares is wiped when it returns. The block on the heap stays, because main refers to it.' },
    {
      t: 'lab',
      title: 'A list that outlives its function',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>

// Returns a block on the heap. The caller must free it.
int *squares(int n) {
    int *xs = malloc(n * sizeof *xs);
    if (xs == NULL) {
        return NULL;            // malloc can fail: always check
    }
    for (int i = 0; i < n; i++) {
        xs[i] = i * i;
    }
    return xs;                  // fine: the block outlives this call
}

int main(void) {
    int n = 5;
    int *s = squares(n);
    if (s == NULL) {
        printf("out of memory\n");
        return 1;
    }
    printf("made %d squares:", n);
    for (int i = 0; i < n; i++) {
        printf(" %d", s[i]);
    }
    printf("\n");
    printf("last one, back in main: %d\n", s[n - 1]);
    free(s);                    // give the block back, exactly once
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

// The vector object is small; its items live in a block on the heap.
std::vector<int> squares(int n) {
    std::vector<int> xs;
    for (int i = 0; i < n; i++) {
        xs.push_back(i * i);
    }
    return xs;                  // moved out to the caller, not copied
}

int main() {
    int n = 5;
    std::vector<int> s = squares(n);
    std::cout << "made " << n << " squares:";
    for (int x : s) {
        std::cout << " " << x;
    }
    std::cout << "\n";
    std::cout << "last one, back in main: " << s.back() << "\n";
}   // s goes out of scope here and frees its block
`,
        java: prog`
public class Main {
    static int[] squares(int n) {
        int[] xs = new int[n];  // every array and object is made on the heap
        for (int i = 0; i < n; i++) {
            xs[i] = i * i;
        }
        return xs;
    }

    public static void main(String[] args) {
        int n = 5;
        int[] s = squares(n);
        StringBuilder line = new StringBuilder("made " + n + " squares:");
        for (int x : s) {
            line.append(" ").append(x);
        }
        System.out.println(line);
        System.out.println("last one, back in main: " + s[n - 1]);
    }   // the collector frees the array some time after nothing refers to it
}
`,
        python: prog`
def squares(n):
    xs = [i * i for i in range(n)]  # the list object lives on the heap
    return xs


n = 5
s = squares(n)
print(f"made {n} squares:", *s)
print("last one, back in main:", s[-1])
`,
        js: prog`
function squares(n) {
  const xs = []; // the array object lives on the heap
  for (let i = 0; i < n; i++) xs.push(i * i);
  return xs;
}

const n = 5;
const s = squares(n);
console.log("made " + n + " squares: " + s.join(" "));
console.log("last one, back in main: " + s[n - 1]);
`,
        go: prog`
package main

import "fmt"

func squares(n int) []int {
	xs := make([]int, n) // returned, so it "escapes": Go puts it on the heap
	for i := range xs {
		xs[i] = i * i
	}
	return xs
}

func main() {
	n := 5
	s := squares(n)
	fmt.Printf("made %d squares:", n)
	for _, x := range s {
		fmt.Print(" ", x)
	}
	fmt.Println()
	fmt.Println("last one, back in main:", s[n-1])
}
`,
        rust: prog`
fn squares(n: usize) -> Vec<i32> {
    let mut xs = Vec::with_capacity(n); // the items live on the heap
    for i in 0..n as i32 {
        xs.push(i * i);
    }
    xs // ownership of the block moves to the caller
}

fn main() {
    let n = 5;
    let s = squares(n);
    let parts: Vec<String> = s.iter().map(|x| x.to_string()).collect();
    println!("made {} squares: {}", n, parts.join(" "));
    println!("last one, back in main: {}", s[n - 1]);
} // s is dropped here, and its block is freed
`,
      },
      out: {
        c: 'made 5 squares: 0 1 4 9 16\nlast one, back in main: 16\n',
        cpp: 'made 5 squares: 0 1 4 9 16\nlast one, back in main: 16\n',
        java: 'made 5 squares: 0 1 4 9 16\nlast one, back in main: 16\n',
        python: 'made 5 squares: 0 1 4 9 16\nlast one, back in main: 16\n',
        js: 'made 5 squares: 0 1 4 9 16\nlast one, back in main: 16\n',
        go: 'made 5 squares: 0 1 4 9 16\nlast one, back in main: 16\n',
        rust: 'made 5 squares: 0 1 4 9 16\nlast one, back in main: 16\n',
      },
      note: 'Same output everywhere, but look at who frees the block. C calls free(s) by hand. In C++ and Rust, s frees it when main ends. In Java, Python, JavaScript and Go nobody writes anything: the garbage collector frees it later.',
    },
    {
      t: 'compare',
      title: 'Asking for heap memory',
      rows: [
        { aspect: 'Make a block', cells: { c: '`malloc(n * sizeof *p)`', cpp: '`std::vector<T>`, `std::make_unique<T>()`', java: '`new int[n]`, `new Point()`', python: 'every object: `[…]`, `Point()`', js: 'every object: `[]`, `{}`, `new Point()`', go: '`make`, `new`, `&Point{}` (the compiler decides)', rust: '`Vec::new()`, `Box::new(x)`' } },
        { aspect: 'Freed by', cells: { c: 'you: `free(p)`', cpp: 'the owner, at the end of its scope', java: 'the garbage collector', python: 'reference counting, plus a collector for cycles', js: 'the garbage collector', go: 'the garbage collector', rust: 'the owner, when it is dropped' } },
        { aspect: 'Out of memory', cells: { c: '`malloc` returns NULL', cpp: 'throws `std::bad_alloc`', java: 'throws `OutOfMemoryError`', python: 'raises `MemoryError`', js: 'the engine stops the program', go: 'the program stops (fatal error)', rust: 'the program stops (abort)' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Never return the address of a local',
          md: '`int *bad(void) { int xs[5]; …; return xs; }` hands back the address of memory inside a frame that is about to be wiped. The caller gets a **dangling pointer**: the next call reuses that memory. GCC warns ("function returns address of local variable"). Return a heap block (and free it later), or let the caller pass in the array to fill.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Go chooses for you',
          md: 'In Go you never say "heap". The compiler\'s **escape analysis** keeps a value on the stack when it can prove the value is not used after the call, and moves it to the heap when it escapes (returned, stored in a global, captured by a goroutine). Returning `&x` of a local is therefore safe in Go. `go build -gcflags=-m` prints each decision ("moved to heap: x").',
        },
      ],
    },
    { t: 'check', ids: ['mem-heap-outlive', 'mem-heap-who', 'mem-heap-ret', 'mem-heap-go'] },
  ],
}

export const objects: Page = {
  id: 'objects',
  title: 'Values and objects',
  summary: 'Assigning a struct copies it in C, C++, Go and Rust. Assigning an object in Java, Python and JavaScript copies only a reference, so two names share one object.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Take a point with two fields, x and y, and write \`p2 = p1\`. What happens depends on **where the point lives**:

- **C, C++, Go and Rust**: a struct is a **value**. Its fields sit right inside the variable, on the stack (or inside whatever holds it). \`p2 = p1\` copies every field: two separate points. Changing \`p2.x\` cannot touch p1. To share one point you ask for it on purpose, with an address or a reference: \`&p1\` in C and Go, \`Point &q = p1\` in C++, \`&mut p1\` in Rust.
- **Java, Python and JavaScript**: an object always lives on the **heap**, and a variable holds only a **reference** to it. \`p2 = p1\` copies the reference: two names, one object. Changing \`p2.x\` changes the one object, so p1 sees it too. To get a separate point you copy on purpose: \`new Point(p1.x, p1.y)\`, \`copy.copy(p1)\`, \`{ ...p1 }\`.

Numbers and booleans are copied in every language (in Java they are the primitive types; in Python and JavaScript they cannot be changed, so sharing them is harmless). This is the same split you met for function parameters in *Passing values and references*: a parameter is just one more assignment.`,
    },
    { t: 'viz', algo: 'pl-mem-copy', caption: 'Switch between values and references: the same three lines, two very different pictures.' },
    {
      t: 'lab',
      title: 'Copy or share?',
      code: {
        c: prog`
#include <stdio.h>

struct Point {
    int x, y;
};

int main(void) {
    struct Point p1 = {1, 2};
    printf("p1 = (%d, %d)\n", p1.x, p1.y);

    struct Point p2 = p1;       // copies both fields
    p2.x = 9;
    printf("p2 = p1, then p2.x = 9: p1.x is %d, p2.x is %d\n", p1.x, p2.x);

    struct Point *q = &p1;      // q holds p1's address: nothing is copied
    q->x = 5;
    printf("q refers to p1, then q.x = 5: p1.x is %d, q.x is %d\n", p1.x, q->x);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

struct Point {
    int x, y;
};

int main() {
    Point p1 = {1, 2};
    std::cout << "p1 = (" << p1.x << ", " << p1.y << ")\n";

    Point p2 = p1;              // copies both fields
    p2.x = 9;
    std::cout << "p2 = p1, then p2.x = 9: p1.x is " << p1.x << ", p2.x is " << p2.x << "\n";

    Point &q = p1;              // a reference: another name for p1
    q.x = 5;
    std::cout << "q refers to p1, then q.x = 5: p1.x is " << p1.x << ", q.x is " << q.x << "\n";
}
`,
        java: prog`
public class Main {
    static class Point {
        int x, y;

        Point(int x, int y) {
            this.x = x;
            this.y = y;
        }
    }

    public static void main(String[] args) {
        Point p1 = new Point(1, 2);
        System.out.println("p1 = (" + p1.x + ", " + p1.y + ")");

        Point p2 = p1;                    // copies the reference only
        p2.x = 9;
        System.out.println("p2 = p1, then p2.x = 9: p1.x is " + p1.x + ", p2.x is " + p2.x);

        Point p3 = new Point(p1.x, p1.y); // a real copy: a second object
        p3.x = 5;
        System.out.println("p3 copies p1, then p3.x = 5: p1.x is " + p1.x + ", p3.x is " + p3.x);
    }
}
`,
        python: prog`
import copy
from dataclasses import dataclass


@dataclass
class Point:
    x: int
    y: int


p1 = Point(1, 2)
print(f"p1 = ({p1.x}, {p1.y})")

p2 = p1  # copies the reference only
p2.x = 9
print(f"p2 = p1, then p2.x = 9: p1.x is {p1.x}, p2.x is {p2.x}")

p3 = copy.copy(p1)  # a real copy: a second object
p3.x = 5
print(f"p3 copies p1, then p3.x = 5: p1.x is {p1.x}, p3.x is {p3.x}")
`,
        js: prog`
const p1 = { x: 1, y: 2 };
console.log("p1 = (" + p1.x + ", " + p1.y + ")");

const p2 = p1; // copies the reference only
p2.x = 9;
console.log("p2 = p1, then p2.x = 9: p1.x is " + p1.x + ", p2.x is " + p2.x);

const p3 = { ...p1 }; // a real copy: a second object
p3.x = 5;
console.log("p3 copies p1, then p3.x = 5: p1.x is " + p1.x + ", p3.x is " + p3.x);
`,
        go: prog`
package main

import "fmt"

type Point struct {
	X, Y int
}

func main() {
	p1 := Point{1, 2}
	fmt.Printf("p1 = (%d, %d)\n", p1.X, p1.Y)

	p2 := p1 // copies both fields
	p2.X = 9
	fmt.Printf("p2 = p1, then p2.x = 9: p1.x is %d, p2.x is %d\n", p1.X, p2.X)

	q := &p1 // q holds p1's address: nothing is copied
	q.X = 5
	fmt.Printf("q refers to p1, then q.x = 5: p1.x is %d, q.x is %d\n", p1.X, q.X)
}
`,
        rust: prog`
#[derive(Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let mut p1 = Point { x: 1, y: 2 };
    println!("p1 = ({}, {})", p1.x, p1.y);

    let mut p2 = p1; // Copy: both fields are copied
    p2.x = 9;
    println!("p2 = p1, then p2.x = 9: p1.x is {}, p2.x is {}", p1.x, p2.x);

    let q = &mut p1; // q borrows p1: nothing is copied
    q.x = 5;
    let qx = q.x; // q's last use: after this, p1 can be read again
    println!("q refers to p1, then q.x = 5: p1.x is {}, q.x is {}", p1.x, qx);
}
`,
      },
      out: {
        c: 'p1 = (1, 2)\np2 = p1, then p2.x = 9: p1.x is 1, p2.x is 9\nq refers to p1, then q.x = 5: p1.x is 5, q.x is 5\n',
        cpp: 'p1 = (1, 2)\np2 = p1, then p2.x = 9: p1.x is 1, p2.x is 9\nq refers to p1, then q.x = 5: p1.x is 5, q.x is 5\n',
        java: 'p1 = (1, 2)\np2 = p1, then p2.x = 9: p1.x is 9, p2.x is 9\np3 copies p1, then p3.x = 5: p1.x is 9, p3.x is 5\n',
        python: 'p1 = (1, 2)\np2 = p1, then p2.x = 9: p1.x is 9, p2.x is 9\np3 copies p1, then p3.x = 5: p1.x is 9, p3.x is 5\n',
        js: 'p1 = (1, 2)\np2 = p1, then p2.x = 9: p1.x is 9, p2.x is 9\np3 copies p1, then p3.x = 5: p1.x is 9, p3.x is 5\n',
        go: 'p1 = (1, 2)\np2 = p1, then p2.x = 9: p1.x is 1, p2.x is 9\nq refers to p1, then q.x = 5: p1.x is 5, q.x is 5\n',
        rust: 'p1 = (1, 2)\np2 = p1, then p2.x = 9: p1.x is 1, p2.x is 9\nq refers to p1, then q.x = 5: p1.x is 5, q.x is 5\n',
      },
      note: 'The second line splits the languages in two. In C, C++, Go and Rust, p2 = p1 made a second point, so p1.x stayed 1; sharing needed an address or reference (third line). In Java, Python and JavaScript, p2 = p1 shared the one object, so p1.x became 9; a separate point needed a copy made on purpose (third line).',
    },
    {
      t: 'compare',
      title: 'p2 = p1 for a point',
      rows: [
        { aspect: 'What is copied', cells: { c: 'both fields', cpp: 'both fields (the copy constructor)', java: 'the reference', python: 'the reference', js: 'the reference', go: 'both fields', rust: 'both fields if the type is `Copy`; otherwise p1 is moved' } },
        { aspect: 'Share on purpose', cells: { c: '`struct Point *q = &p1;`', cpp: '`Point &q = p1;` or a pointer', java: 'just assign: it already shares', python: 'just assign: it already shares', js: 'just assign: it already shares', go: '`q := &p1`', rust: '`let q = &mut p1;` (a borrow)' } },
        { aspect: 'Copy on purpose', cells: { c: 'just assign', cpp: 'just assign', java: 'a copy constructor, or `clone()`', python: '`copy.copy(p1)`; `copy.deepcopy` for nested objects', js: '`{ ...p1 }`; `structuredClone(p1)` for nested objects', go: 'just assign', rust: 'just assign (`Copy`), or `p1.clone()`' } },
      ],
    },
    {
      t: 'only',
      langs: ['python', 'js', 'java'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A shallow copy shares what is inside',
          md: '`copy.copy`, `{ ...p }` and a plain field-by-field copy make a new outer object, but a field that is itself a list or object is still shared. If a point held a list of tags, both copies would change the same list. Use `copy.deepcopy` (Python) or `structuredClone` (JavaScript), or copy the inner list yourself (Java).',
        },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Without Copy, assignment moves',
          md: 'Take away `#[derive(Clone, Copy)]` and `let p2 = p1;` **moves** the point: p1 can no longer be used at all, and reading `p1.x` is a compile error. Types that own heap memory, such as `String` and `Vec`, are never `Copy`, so assigning them always moves. The topic *Ownership* is about exactly this.',
        },
      ],
    },
    { t: 'check', ids: ['mem-obj-out', 'mem-obj-which', 'mem-obj-copy', 'mem-obj-ref'] },
  ],
}
