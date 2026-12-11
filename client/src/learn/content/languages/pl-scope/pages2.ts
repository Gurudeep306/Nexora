import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Scope and lifetime — pages 4 and 5: how long a variable lives, and how a
 * name is looked up (and where its scope really starts).
 */

export const lifetime: Page = {
  id: 'lifetime',
  title: 'How long a variable lives',
  summary: 'Lifetime is about time, scope is about text: automatic, static and heap variables, and what happens to each when its scope ends.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Scope answers **where** in the text a name can be used. **Lifetime** answers **when**, while the program runs, the variable's memory exists and holds its value. The two often match, but not always.

There are three kinds of lifetime:

- **Automatic** (local variables): created when the program enters the block or the call, destroyed when it leaves. Each call gets a fresh one in its stack frame. This is the default.
- **Static**: created once, before or when first used, and kept until the program ends. Globals are static. C and C++ also allow a **static local**: its scope is the function, but its lifetime is the whole run, so it keeps its value from one call to the next.
- **Dynamic** (the heap): created on request (\`malloc\`, \`new\`, or any object in Java, Python, JavaScript and Go) and kept until it is freed: by hand in C and C++, by the **garbage collector** in Java, Python, JavaScript and Go once nothing refers to it, and by Rust automatically when its owner's scope ends.`,
    },
    { t: 'viz', algo: 'pl-scope-life', caption: 'fresh is born and wiped with every call. kept lives outside the stack, so it remembers.' },
    {
      t: 'lab',
      title: 'Fresh every call, or kept',
      code: {
        c: prog`
#include <stdio.h>

void tick(void) {
    int fresh = 0;                       // automatic: new on every call
    static int kept = 0;                 // static: made once, kept between calls
    fresh++;
    kept++;
    printf("fresh %d, kept %d\n", fresh, kept);
}

int main(void) {
    tick();
    tick();
    tick();
    return 0;
}
`,
        cpp: prog`
#include <iostream>

void tick() {
    int fresh = 0;                       // automatic: new on every call
    static int kept = 0;                 // static: made once, kept between calls
    fresh++;
    kept++;
    std::cout << "fresh " << fresh << ", kept " << kept << "\n";
}

int main() {
    tick();
    tick();
    tick();
}
`,
        java: prog`
public class Main {
    static int kept = 0;                 // Java has no static locals: a static field

    static void tick() {
        int fresh = 0;                   // automatic: new on every call
        fresh++;
        kept++;
        System.out.println("fresh " + fresh + ", kept " + kept);
    }

    public static void main(String[] args) {
        tick();
        tick();
        tick();
    }
}
`,
        python: prog`
def tick():
    fresh = 0                           # local: new on every call
    fresh += 1
    tick.kept += 1                      # an attribute of the function lives as long as it does
    print(f"fresh {fresh}, kept {tick.kept}")


tick.kept = 0
tick()
tick()
tick()
`,
        js: prog`
let kept = 0;                           // outside the function: lives for the whole run

function tick() {
  let fresh = 0;                        // local: new on every call
  fresh++;
  kept++;
  console.log(${'`'}fresh ${'$'}{fresh}, kept ${'$'}{kept}${'`'});
}

tick();
tick();
tick();
`,
        go: prog`
package main

import "fmt"

var kept = 0 // package-level: lives for the whole run

func tick() {
	fresh := 0 // local: new on every call
	fresh++
	kept++
	fmt.Printf("fresh %d, kept %d\n", fresh, kept)
}

func main() {
	tick()
	tick()
	tick()
}
`,
        rust: prog`
use std::sync::atomic::{AtomicU32, Ordering};

static KEPT: AtomicU32 = AtomicU32::new(0); // static: lives for the whole run

fn tick() {
    let mut fresh = 0; // local: new on every call
    fresh += 1;
    let kept = KEPT.fetch_add(1, Ordering::Relaxed) + 1; // add 1, safely
    println!("fresh {fresh}, kept {kept}");
}

fn main() {
    tick();
    tick();
    tick();
}
`,
      },
      out: {
        c: 'fresh 1, kept 1\nfresh 1, kept 2\nfresh 1, kept 3\n',
        cpp: 'fresh 1, kept 1\nfresh 1, kept 2\nfresh 1, kept 3\n',
        java: 'fresh 1, kept 1\nfresh 1, kept 2\nfresh 1, kept 3\n',
        python: 'fresh 1, kept 1\nfresh 1, kept 2\nfresh 1, kept 3\n',
        js: 'fresh 1, kept 1\nfresh 1, kept 2\nfresh 1, kept 3\n',
        go: 'fresh 1, kept 1\nfresh 1, kept 2\nfresh 1, kept 3\n',
        rust: 'fresh 1, kept 1\nfresh 1, kept 2\nfresh 1, kept 3\n',
      },
      note: 'Only C and C++ can keep a variable private to one function and still have it live for the whole run (static int kept). The others keep it outside the function, which also widens its scope. The lambdas and closures topic shows a third way: a variable captured by a function.',
    },
    {
      t: 'compare',
      title: 'Lifetimes',
      rows: [
        { aspect: 'Local variable', cells: { c: 'ends with its block', cpp: 'ends with its block (destructor runs)', java: 'ends with its block', python: 'ends with the call', js: 'ends with its block, unless captured', go: 'ends with its block, unless something still points to it', rust: 'ends with its block (`drop` runs)' } },
        { aspect: 'Static local', cells: { c: '`static int n;`', cpp: '`static int n;`', java: 'none: a static field', python: 'none: a global or an attribute', js: 'none: an outer variable', go: 'none: a package variable', rust: '`static`, with an atomic or a lock to change it' } },
        { aspect: 'Heap objects freed by', cells: { c: 'you: `free`', cpp: 'you: `delete`, or a smart pointer', java: 'the garbage collector', python: 'reference counting plus a collector', js: 'the garbage collector', go: 'the garbage collector', rust: 'the owner going out of scope' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Do not hand out the address of a local',
          md: 'A function that returns a pointer to its own local variable (`int x = 5; return &x;`) returns the address of memory that dies with its stack frame. The caller gets a **dangling pointer**: reading through it may show 5, garbage, or crash, depending on what reused the space. GCC warns "function returns address of local variable". Return the value itself, or memory from `malloc`/`new` that outlives the call.',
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
          title: 'Go moves it to the heap for you',
          md: 'In Go, `x := 5; return &x` is fine: the compiler sees that x is still needed after the call ("escapes") and allocates it on the heap instead of the stack. `go build -gcflags=-m` prints these decisions.',
        },
      ],
    },
    { t: 'check', ids: ['sc-life-static', 'sc-life-vs', 'sc-life-gc', 'sc-life-dangle'] },
  ],
}

export const lookup: Page = {
  id: 'lookup',
  title: 'How a name is found',
  summary: 'Looking a name up from the innermost scope outwards, Python\'s LEGB order, and where a scope really starts.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `When the program meets a name, it has to decide which variable the name means. Every language here uses the same basic rule, **lexical scoping**: look in the innermost scope that **encloses this line of text**; if the name is not there, look in the scope around it; and so on outwards. The first match wins, which is why an inner name shadows an outer one. If no scope has it, the name is undefined.

"Lexical" means the answer depends on where the code is **written**, not on who called it. A function sees the variables around its definition, never the locals of its caller.

Python names its four levels **LEGB**: **L**ocal (the function), **E**nclosing (any function around it), **G**lobal (the module), **B**uilt-in (\`len\`, \`print\`, \`range\`).`,
    },
    { t: 'viz', algo: 'pl-scope-lookup', caption: 'Try len: it is in no scope you wrote, so the search reaches the built-ins. Try z: no scope has it, so Python raises NameError.' },
    {
      t: 'md',
      md: `## Where does a scope start?

Here the languages split into two groups, and the difference catches people moving between them.

- **C, C++, Java, Go and Rust**: a local's scope starts at its **declaration line**. Above that line, the same name still means the outer variable.
- **Python and JavaScript** (\`let\`, \`const\`): a local belongs to its whole function or block from the **top**. Above the line that sets it, the name already means the local, which has no value yet, so reading it is an error: **UnboundLocalError** in Python, a **ReferenceError** from the "temporal dead zone" in JavaScript.

The lab reads \`count\` before a local \`count\` is declared.`,
    },
    {
      t: 'lab',
      title: 'Reading a name before its local exists',
      code: {
        c: prog`
#include <stdio.h>

int count = 10;

int main(void) {
    printf("first: %d\n", count);        // the global: the local does not exist yet
    int count = 5;                       // the local's scope starts here
    printf("then: %d\n", count);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int count = 10;

int main() {
    std::cout << "first: " << count << "\n";   // the global: the local does not exist yet
    int count = 5;                             // the local's scope starts here
    std::cout << "then: " << count << "\n";
}
`,
        java: prog`
public class Main {
    static int count = 10;

    public static void main(String[] args) {
        System.out.println("first: " + count);  // the field: the local does not exist yet
        int count = 5;                          // the local's scope starts here
        System.out.println("then: " + count);
    }
}
`,
        python: prog`
count = 10


def show():
    try:
        print("first:", count)          # count is local in ALL of show(): no value yet
    except UnboundLocalError as e:
        print("first:", type(e).__name__)
    count = 5
    print("then:", count)


show()
`,
        js: prog`
let count = 10;

function show() {
  try {
    console.log("first:", count);       // the local count already owns the name: dead zone
  } catch (e) {
    console.log("first:", e.name);
  }
  let count = 5;
  console.log("then:", count);
}

show();
`,
        go: prog`
package main

import "fmt"

var count = 10

func main() {
	fmt.Println("first:", count) // the package variable: the local does not exist yet
	count := 5                   // the local's scope starts here
	fmt.Println("then:", count)
}
`,
        rust: prog`
fn main() {
    let count = 10;
    println!("first: {count}"); // the first count
    let count = 5; // a new count, from this line on
    println!("then: {count}");
}
`,
      },
      out: {
        c: 'first: 10\nthen: 5\n',
        cpp: 'first: 10\nthen: 5\n',
        java: 'first: 10\nthen: 5\n',
        python: 'first: UnboundLocalError\nthen: 5\n',
        js: 'first: ReferenceError\nthen: 5\n',
        go: 'first: 10\nthen: 5\n',
        rust: 'first: 10\nthen: 5\n',
      },
      note: 'Five languages print 10 first; Python and JavaScript fail on the first read, because the later declaration already claims the name for the whole function or block. The try blocks catch the error so the program can show it and carry on.',
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Hoisting',
          md: 'JavaScript "hoists" declarations to the top of their scope. A `var` is hoisted and set to undefined, so reading it early quietly gives undefined. `let` and `const` are hoisted but left uninitialised until their line runs (the temporal dead zone), so an early read throws. Function declarations are hoisted whole, which is why you can call a function above the place it is written.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Lexical or dynamic?',
      md: 'A favourite question: `x = 1; def f(): return x; def g(): x = 2; return f()`. What does g() return? With **lexical** scoping (every language here) f sees the x around its definition: the global, 1. With **dynamic** scoping (old Lisps, Bash `local`, Emacs Lisp by default) f would see the caller\'s x, 2.',
    },
    { t: 'check', ids: ['sc-look-order', 'sc-look-builtin', 'sc-look-start', 'sc-look-lexical'] },
  ],
}
