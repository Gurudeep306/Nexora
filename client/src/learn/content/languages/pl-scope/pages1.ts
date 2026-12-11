import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Scope and lifetime — pages 1 to 3: block scope, local and global names,
 * and shadowing.
 */

export const blocks: Page = {
  id: 'blocks',
  title: 'Where a name can be used',
  summary: 'Scope: the part of a program where a name means something. Block scope in most languages, function scope in Python.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Every name has a **scope**: the stretch of program text where that name can be used. Outside it, the name does not exist, and using it is an error.

Think of a classroom whiteboard: what is written on it is visible to everyone in the room, and wiped when the class ends. A variable declared inside a block is on that block's board.

In C, C++, Java, JavaScript (with \`let\` and \`const\`), Go and Rust the rule is **block scope**: a variable can be used from the line that declares it to the closing brace of the block it is in. A variable declared inside a loop body exists only inside that body; the loop counter of a \`for\` exists only inside the loop.

Python is different. Its unit is the **function**: a name assigned anywhere in a function can be used anywhere later in that function, even after the \`if\` or \`for\` that set it has finished.`,
    },
    { t: 'viz', algo: 'pl-scope-blocks', caption: 'Each pass of the loop opens a block with its own square, and closing the block wipes it. total lives in the outer scope the whole time.' },
    {
      t: 'lab',
      title: 'Names that end with their block',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 1; i <= 3; i++) {       // i exists only inside the loop
        int square = i * i;              // square: only inside the braces
        total += square;
    }
    printf("total = %d\n", total);
    // printf("%d\n", square);   error: 'square' undeclared
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 3; i++) {       // i exists only inside the loop
        int square = i * i;              // square: only inside the braces
        total += square;
    }
    std::cout << "total = " << total << "\n";
    // std::cout << square;   error: 'square' was not declared in this scope
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 3; i++) {   // i exists only inside the loop
            int square = i * i;          // square: only inside the braces
            total += square;
        }
        System.out.println("total = " + total);
        // System.out.println(square);   error: cannot find symbol
    }
}
`,
        python: prog`
total = 0
for i in range(1, 4):
    square = i * i
    total += square
print("total =", total)
print(f"after the loop: i = {i}, square = {square}")   # still here in Python
`,
        js: prog`
let total = 0;
for (let i = 1; i <= 3; i++) {          // i exists only inside the loop
  const square = i * i;                 // square: only inside the braces
  total += square;
}
console.log("total =", total);
// console.log(square);   ReferenceError: square is not defined
`,
        go: prog`
package main

import "fmt"

func main() {
	total := 0
	for i := 1; i <= 3; i++ { // i exists only inside the loop
		square := i * i // square: only inside the braces
		total += square
	}
	fmt.Println("total =", total)
	// fmt.Println(square)   error: undefined: square
}
`,
        rust: prog`
fn main() {
    let mut total = 0;
    for i in 1..=3 {        // i exists only inside the loop
        let square = i * i; // square: only inside the braces
        total += square;
    }
    println!("total = {total}");
    // println!("{square}");   error[E0425]: cannot find value ${'`'}square${'`'} in this scope
}
`,
      },
      out: {
        c: 'total = 14\n',
        cpp: 'total = 14\n',
        java: 'total = 14\n',
        python: 'total = 14\nafter the loop: i = 3, square = 9\n',
        js: 'total = 14\n',
        go: 'total = 14\n',
        rust: 'total = 14\n',
      },
      note: 'Each commented line is the error you get if you uncomment it. Python is the odd one out: i and square are still there after the loop, holding their last values.',
    },
    {
      t: 'compare',
      title: 'The unit of scope',
      rows: [
        { aspect: 'A name declared in a block', cells: { c: 'ends at the `}`', cpp: 'ends at the `}`', java: 'ends at the `}`', python: 'lives to the end of the function', js: '`let`/`const`: ends at the `}`; `var`: lives to the end of the function', go: 'ends at the `}`', rust: 'ends at the `}`' } },
        { aspect: 'The for-loop counter', cells: { c: 'inside the loop (C99+)', cpp: 'inside the loop', java: 'inside the loop', python: 'still there after the loop', js: '`let`: inside the loop', go: 'inside the loop', rust: 'inside the loop' } },
        { aspect: 'A bare block `{ … }`', cells: { c: 'opens a scope', cpp: 'opens a scope', java: 'opens a scope', python: 'no such thing', js: 'opens a scope', go: 'opens a scope', rust: 'opens a scope (and gives a value)' } },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'var ignores blocks',
          md: 'JavaScript\'s old `var` has function scope, like Python: `for (var i = 0; i < 3; i++) {}` leaves i = 3 behind after the loop. `let` and `const` (2015) have block scope. Use them; treat `var` as something to recognise in old code.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Declare names in the smallest scope that works',
      md: 'A variable that exists only where it is needed cannot be changed by accident somewhere else, and a reader knows it is irrelevant after the block ends. Declare it at first use, inside the block that uses it.',
    },
    { t: 'check', ids: ['sc-blk-after', 'sc-blk-python', 'sc-blk-var', 'sc-blk-error'] },
  ],
}

export const globals: Page = {
  id: 'globals',
  title: 'Local and global',
  summary: 'Variables inside a function, variables outside every function, and what it takes to change a global from a function.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A variable declared **inside a function** is **local**: only that function can use it, and (as the call stack showed) each call gets its own copy.

A variable declared **outside every function**, at the top level of the file, is **global** (Go says *package-level*, Java has no free globals and uses a **static field** of a class). Every function in the file can read it, and its value is shared by all of them.

Globals are convenient and dangerous for the same reason: any function can change them. When a global has the wrong value, every function is a suspect. Keep them for values that really are shared and fixed (a limit, a table), and pass everything else as parameters.`,
    },
    {
      t: 'lab',
      title: 'Counting calls with a global',
      code: {
        c: prog`
#include <stdio.h>

int calls = 0;                           // global: outside every function

void hello(void) {
    calls++;                             // reads and changes the global
    printf("hello %d\n", calls);
}

int main(void) {
    hello();
    hello();
    hello();
    printf("calls: %d\n", calls);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int calls = 0;                           // global: outside every function

void hello() {
    calls++;                             // reads and changes the global
    std::cout << "hello " << calls << "\n";
}

int main() {
    hello();
    hello();
    hello();
    std::cout << "calls: " << calls << "\n";
}
`,
        java: prog`
public class Main {
    static int calls = 0;                // Java: a static field of the class

    static void hello() {
        calls++;
        System.out.println("hello " + calls);
    }

    public static void main(String[] args) {
        hello();
        hello();
        hello();
        System.out.println("calls: " + calls);
    }
}
`,
        python: prog`
calls = 0                               # global: at the top level of the file


def hello():
    global calls                        # without this line, calls += 1 fails
    calls += 1
    print("hello", calls)


hello()
hello()
hello()
print("calls:", calls)
`,
        js: prog`
let calls = 0;                          // top level of the file

function hello() {
  calls++;                              // reads and changes the outer variable
  console.log("hello", calls);
}

hello();
hello();
hello();
console.log("calls:", calls);
`,
        go: prog`
package main

import "fmt"

var calls = 0 // package-level: outside every function

func hello() {
	calls++
	fmt.Println("hello", calls)
}

func main() {
	hello()
	hello()
	hello()
	fmt.Println("calls:", calls)
}
`,
        rust: prog`
// Rust avoids mutable globals: changing a global needs unsafe code or an atomic.
// The usual way is to own the counter in main and lend it to the function.
fn hello(calls: &mut u32) {
    *calls += 1;
    println!("hello {calls}");
}

fn main() {
    let mut calls = 0;
    hello(&mut calls);
    hello(&mut calls);
    hello(&mut calls);
    println!("calls: {calls}");
}
`,
      },
      out: {
        c: 'hello 1\nhello 2\nhello 3\ncalls: 3\n',
        cpp: 'hello 1\nhello 2\nhello 3\ncalls: 3\n',
        java: 'hello 1\nhello 2\nhello 3\ncalls: 3\n',
        python: 'hello 1\nhello 2\nhello 3\ncalls: 3\n',
        js: 'hello 1\nhello 2\nhello 3\ncalls: 3\n',
        go: 'hello 1\nhello 2\nhello 3\ncalls: 3\n',
        rust: 'hello 1\nhello 2\nhello 3\ncalls: 3\n',
      },
      note: 'Rust makes a mutable global awkward on purpose: with threads, two functions changing one global at the same time is a data race. Here main owns the counter and lends it with &mut, which the topic on passing values explains.',
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Assigning makes a name local',
          md: 'Python decides at compile time: if a function **assigns** to a name anywhere (`calls = …`, `calls += 1`), that name is local in the **whole** function. Without `global calls`, the line `calls += 1` tries to read the local calls before it has a value: **UnboundLocalError: cannot access local variable \'calls\' where it is not associated with a value**. Reading a global without assigning it needs no declaration. `nonlocal` does the same for a variable of an enclosing function.',
        },
      ],
    },
    {
      t: 'compare',
      title: 'Global names',
      rows: [
        { aspect: 'Declare', cells: { c: 'outside every function', cpp: 'outside every function (or in a namespace)', java: '`static` field of a class', python: 'top level of a module', js: 'top level of a module or script', go: '`var` at package level', rust: '`static` or `const` at the top' } },
        { aspect: 'Change from a function', cells: { c: 'just assign', cpp: 'just assign', java: 'just assign', python: 'needs `global name`', js: 'just assign', go: 'just assign', rust: '`static mut` needs `unsafe`; use an atomic or pass it' } },
        { aspect: 'Visible in other files', cells: { c: 'yes, unless `static`', cpp: 'yes, unless `static` or in an unnamed namespace', java: 'if `public`', python: 'by importing the module', js: 'if exported', go: 'if the name starts with a capital', rust: 'if `pub`' } },
      ],
    },
    { t: 'check', ids: ['sc-glob-shared', 'sc-glob-python', 'sc-glob-read', 'sc-glob-go'] },
  ],
}

export const shadowing: Page = {
  id: 'shadowing',
  title: 'Shadowing',
  summary: 'An inner name that hides an outer one with the same spelling, which languages allow it, and when it is a bug and when it is an idiom.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Scopes nest: a block inside a function inside a file. A name declared in an inner scope can have the **same spelling** as one in an outer scope. Then, inside the inner scope, the name means the inner variable; the outer one is **shadowed**: still there, unchanged, but out of reach by that name until the inner scope ends.

Shadowing is legal in most languages and occasionally useful, but it is also a classic bug: you meant to update the outer variable and accidentally declared a new one with the same name.`,
    },
    {
      t: 'lab',
      title: 'Two variables called x',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int x = 10;
    printf("outer x = %d\n", x);
    {
        int x = 20;                      // a new x: hides the outer one
        printf("inner x = %d\n", x);
    }                                    // the inner x ends here
    printf("outer x again = %d\n", x);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int x = 10;
    std::cout << "outer x = " << x << "\n";
    {
        int x = 20;                      // a new x: hides the outer one
        std::cout << "inner x = " << x << "\n";
    }                                    // the inner x ends here
    std::cout << "outer x again = " << x << "\n";
}
`,
        java: prog`
public class Main {
    static int x = 10;                   // a field

    public static void main(String[] args) {
        System.out.println("outer x = " + x);
        {
            int x = 20;                  // a local x hides the field
            System.out.println("inner x = " + x);
        }
        System.out.println("outer x again = " + x);
    }
}
`,
        python: prog`
x = 10
print("outer x =", x)


def inner():                            # Python has no bare blocks: use a function
    x = 20                              # a local x: hides the global one
    print("inner x =", x)


inner()
print("outer x again =", x)
`,
        js: prog`
const x = 10;
console.log("outer x =", x);
{
  const x = 20;                         // a new x: hides the outer one
  console.log("inner x =", x);
}                                       // the inner x ends here
console.log("outer x again =", x);
`,
        go: prog`
package main

import "fmt"

func main() {
	x := 10
	fmt.Println("outer x =", x)
	{
		x := 20 // := declares a new x: hides the outer one
		fmt.Println("inner x =", x)
	}
	fmt.Println("outer x again =", x)
}
`,
        rust: prog`
fn main() {
    let x = 10;
    println!("outer x = {x}");
    {
        let x = 20; // a new x: hides the outer one
        println!("inner x = {x}");
    } // the inner x ends here
    println!("outer x again = {x}");
}
`,
      },
      out: {
        c: 'outer x = 10\ninner x = 20\nouter x again = 10\n',
        cpp: 'outer x = 10\ninner x = 20\nouter x again = 10\n',
        java: 'outer x = 10\ninner x = 20\nouter x again = 10\n',
        python: 'outer x = 10\ninner x = 20\nouter x again = 10\n',
        js: 'outer x = 10\ninner x = 20\nouter x again = 10\n',
        go: 'outer x = 10\ninner x = 20\nouter x again = 10\n',
        rust: 'outer x = 10\ninner x = 20\nouter x again = 10\n',
      },
      note: 'Java does not allow a local to hide another local (`int x` in a block inside a method that already has a local x is "variable x is already defined"), so the outer x here is a field. Java does allow a local or a parameter to hide a field, which is why constructors write this.x = x.',
    },
    {
      t: 'md',
      md: `## Which languages allow it

The languages agree that an inner scope may reuse an outer name, and disagree on the details: whether a local may hide another local, and whether a name may be declared twice in the **same** scope.`,
    },
    {
      t: 'compare',
      title: 'Shadowing rules',
      rows: [
        { aspect: 'Inner block hides outer local', cells: { c: 'allowed (`-Wshadow` warns)', cpp: 'allowed (`-Wshadow` warns)', java: 'compile error', python: 'no blocks; a nested function may', js: 'allowed with `let`/`const`', go: 'allowed', rust: 'allowed' } },
        { aspect: 'Local hides a global or field', cells: { c: 'allowed', cpp: 'allowed (`::x` reaches the global)', java: 'allowed (`this.x` reaches the field)', python: 'allowed (`global x` to use the outer one)', js: 'allowed', go: 'allowed', rust: 'allowed' } },
        { aspect: 'Same name twice in one scope', cells: { c: 'error: redefinition', cpp: 'error: redeclaration', java: 'error: already defined', python: 'just assigns again', js: '`let`: SyntaxError', go: 'error (`:=` needs one new name)', rust: 'allowed: a new variable each `let`' } },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: ':= inside a block makes a new variable',
          md: 'In Go, `err := f()` inside an `if` or a loop declares a **new** err that shadows the outer one, so the outer err never sees the error. The shadow analyzer from golang.org/x/tools, run through `go vet` or an editor linter, flags it. Inside a block, use `=` to assign to the outer variable.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'insight',
          title: 'Shadowing as an idiom',
          md: 'Rust allows shadowing in the **same** scope, and uses it to reuse a good name after a conversion: `let input = input.trim();` then `let input: u32 = input.parse().unwrap();`. Each `let` makes a new variable, which may even have a new type, and the old one cannot be used by mistake.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'Ask the compiler to point it out',
          md: 'GCC and Clang warn about shadowing with `-Wshadow`, which is not part of `-Wall` or `-Wextra`. Many teams turn it on, because a shadowed name is usually a mistake.',
        },
      ],
    },
    { t: 'check', ids: ['sc-sh-out', 'sc-sh-java', 'sc-sh-go', 'sc-sh-rust'] },
  ],
}
