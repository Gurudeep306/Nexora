import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Defining and calling functions — pages 1 to 3: defining and calling,
 * parameters and results, and the call stack.
 */

export const define: Page = {
  id: 'define',
  title: 'Defining and calling',
  summary: 'Giving a piece of work a name, calling it, getting a value back, and functions that return nothing.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A **function** is a piece of work with a name. You **define** it once: its name, the values it needs (its **parameters**), the work, and the value it gives back. Then you **call** it by name wherever that work is needed, as often as you like.

Functions do three jobs at once:

- **No repetition.** The work is written once. A bug is fixed in one place.
- **A name for an idea.** \`max3(a, b, c)\` says what it does; the six lines of ifs inside it do not.
- **Building up.** Small functions are used to write bigger ones: \`max3\` below is two calls to \`max2\`.

A call is an expression: \`square(7)\` **is** the value the function returns, 49, and can be used anywhere 49 could: in a sum, in a print, as an argument to another call.`,
    },
    {
      t: 'lab',
      title: 'square, max2, max3 and rule',
      code: {
        c: prog`
#include <stdio.h>

int square(int x) {
    return x * x;
}

int max2(int a, int b) {
    return a > b ? a : b;
}

int max3(int a, int b, int c) {
    return max2(max2(a, b), c);          // built from max2
}

void rule(int width) {                   // void: gives nothing back
    for (int i = 0; i < width; i++) putchar('-');
    putchar('\n');
}

int main(void) {
    printf("square(7) = %d\n", square(7));
    printf("max3(4, 9, 2) = %d\n", max3(4, 9, 2));
    printf("square(2 + 3) = %d\n", square(2 + 3));
    rule(10);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int square(int x) {
    return x * x;
}

int max2(int a, int b) {
    return a > b ? a : b;
}

int max3(int a, int b, int c) {
    return max2(max2(a, b), c);          // built from max2
}

void rule(int width) {                   // void: gives nothing back
    std::cout << std::string(width, '-') << "\n";
}

int main() {
    std::cout << "square(7) = " << square(7) << "\n";
    std::cout << "max3(4, 9, 2) = " << max3(4, 9, 2) << "\n";
    std::cout << "square(2 + 3) = " << square(2 + 3) << "\n";
    rule(10);
}
`,
        java: prog`
public class Main {
    static int square(int x) {
        return x * x;
    }

    static int max2(int a, int b) {
        return a > b ? a : b;
    }

    static int max3(int a, int b, int c) {
        return max2(max2(a, b), c);      // built from max2
    }

    static void rule(int width) {        // void: gives nothing back
        System.out.println("-".repeat(width));
    }

    public static void main(String[] args) {
        System.out.println("square(7) = " + square(7));
        System.out.println("max3(4, 9, 2) = " + max3(4, 9, 2));
        System.out.println("square(2 + 3) = " + square(2 + 3));
        rule(10);
    }
}
`,
        python: prog`
def square(x):
    return x * x


def max2(a, b):
    return a if a > b else b


def max3(a, b, c):
    return max2(max2(a, b), c)          # built from max2


def rule(width):                        # no return: gives back None
    print("-" * width)


print("square(7) =", square(7))
print("max3(4, 9, 2) =", max3(4, 9, 2))
print("square(2 + 3) =", square(2 + 3))
rule(10)
`,
        js: prog`
function square(x) {
  return x * x;
}

function max2(a, b) {
  return a > b ? a : b;
}

function max3(a, b, c) {
  return max2(max2(a, b), c);           // built from max2
}

function rule(width) {                  // no return: gives back undefined
  console.log("-".repeat(width));
}

console.log("square(7) =", square(7));
console.log("max3(4, 9, 2) =", max3(4, 9, 2));
console.log("square(2 + 3) =", square(2 + 3));
rule(10);
`,
        go: prog`
package main

import (
	"fmt"
	"strings"
)

func square(x int) int {
	return x * x
}

func max2(a, b int) int { // a, b int: both are ints
	if a > b {
		return a
	}
	return b
}

func max3(a, b, c int) int {
	return max2(max2(a, b), c) // built from max2
}

func rule(width int) { // no result type: gives nothing back
	fmt.Println(strings.Repeat("-", width))
}

func main() {
	fmt.Println("square(7) =", square(7))
	fmt.Println("max3(4, 9, 2) =", max3(4, 9, 2))
	fmt.Println("square(2 + 3) =", square(2+3))
	rule(10)
}
`,
        rust: prog`
fn square(x: i32) -> i32 {
    x * x // the last expression, with no semicolon, is the result
}

fn max2(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}

fn max3(a: i32, b: i32, c: i32) -> i32 {
    max2(max2(a, b), c) // built from max2
}

fn rule(width: usize) { // no -> type: gives back () (unit)
    println!("{}", "-".repeat(width));
}

fn main() {
    println!("square(7) = {}", square(7));
    println!("max3(4, 9, 2) = {}", max3(4, 9, 2));
    println!("square(2 + 3) = {}", square(2 + 3));
    rule(10);
}
`,
      },
      out: {
        c: 'square(7) = 49\nmax3(4, 9, 2) = 9\nsquare(2 + 3) = 25\n----------\n',
        cpp: 'square(7) = 49\nmax3(4, 9, 2) = 9\nsquare(2 + 3) = 25\n----------\n',
        java: 'square(7) = 49\nmax3(4, 9, 2) = 9\nsquare(2 + 3) = 25\n----------\n',
        python: 'square(7) = 49\nmax3(4, 9, 2) = 9\nsquare(2 + 3) = 25\n----------\n',
        js: 'square(7) = 49\nmax3(4, 9, 2) = 9\nsquare(2 + 3) = 25\n----------\n',
        go: 'square(7) = 49\nmax3(4, 9, 2) = 9\nsquare(2 + 3) = 25\n----------\n',
        rust: 'square(7) = 49\nmax3(4, 9, 2) = 9\nsquare(2 + 3) = 25\n----------\n',
      },
      note: 'square(2 + 3) is 25, not 2 + 9: the argument 2 + 3 is worked out first, and the function receives 5. In Java every function lives inside a class, so these are static methods of Main.',
    },
    {
      t: 'compare',
      title: 'Writing a function',
      rows: [
        { aspect: 'Definition', cells: { c: '`int square(int x) { … }`', cpp: '`int square(int x) { … }`', java: '`static int square(int x) { … }` in a class', python: '`def square(x):`', js: '`function square(x) { … }` or `const square = (x) => …`', go: '`func square(x int) int { … }`', rust: '`fn square(x: i32) -> i32 { … }`' } },
        { aspect: 'Result type', cells: { c: 'before the name', cpp: 'before the name (or `auto … -> int`)', java: 'before the name', python: 'none (optional hint `-> int`)', js: 'none', go: 'after the parameters', rust: 'after `->`' } },
        { aspect: 'No result', cells: { c: '`void`', cpp: '`void`', java: '`void`', python: 'returns `None`', js: 'returns `undefined`', go: 'no result type', rust: 'returns `()`' } },
        { aspect: 'Use before definition?', cells: { c: 'needs a declaration first', cpp: 'needs a declaration first', java: 'yes', python: 'once the `def` has run', js: 'yes (function declarations are hoisted)', go: 'yes', rust: 'yes' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Declare before use',
          md: 'C and C++ read a file top to bottom, so a function must be known before the line that calls it. Either define it above `main`, as here, or write a **declaration** (a prototype) at the top: `int square(int x);`, a line with no body. Header files (`.h`) are mostly lists of declarations.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Falling off the end without a return',
          md: 'In C and C++, if an int function reaches its closing brace without `return`, the caller gets a garbage value (in C++ it is undefined behaviour). GCC warns with `-Wreturn-type`, part of `-Wall`. Rust has the opposite trap: `fn square(x: i32) -> i32 { x * x; }` does not compile, because the semicolon turns the result into a statement and the function then gives back `()`.',
        },
      ],
    },
    { t: 'check', ids: ['fn-def-call', 'fn-def-arg', 'fn-def-void', 'fn-def-c'] },
  ],
}

export const params: Page = {
  id: 'params',
  title: 'Parameters and results',
  summary: 'Parameters and arguments, matching them by position or by name, and giving back more than one value.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Two words that are easy to mix up:

- A **parameter** is the name in the definition: in \`int square(int x)\`, x.
- An **argument** is the value given at the call: in \`square(7)\`, 7.

At the call, each argument is worked out, and then the parameters are set to the arguments **in order**: the first argument to the first parameter, and so on. The order is all that connects them. \`describe("Asha", 19)\` and \`describe(19, "Asha")\` are different calls, and in a language without types to object, the second one silently mixes them up.

Python adds **keyword arguments**: \`describe(age=19, name="Asha")\` matches by name, so the order no longer matters and the call says what each value is.`,
    },
    {
      t: 'md',
      md: `## Giving back two values

A function returns **one** value. When the answer has two parts (a quotient and a remainder, a minimum and a maximum), the languages package them in different ways:

- **Go** lets a function return several values: \`func divide(a, b int) (int, int)\`.
- **Python** and **Rust** return a **tuple**, which the caller unpacks: \`q, r = divide(17, 5)\`.
- **JavaScript** returns an array or an object and **destructures** it: \`const [q, r] = divide(17, 5)\`.
- **C++** returns a \`std::pair\` and unpacks it with \`auto [q, r]\`.
- **Java** returns a small **record**, and **C** a **struct**: a type with two named fields.`,
    },
    {
      t: 'lab',
      title: 'Quotient and remainder',
      code: {
        c: prog`
#include <stdio.h>

struct division {                        // a struct holds the two answers
    int quotient;
    int remainder;
};

struct division divide(int a, int b) {
    struct division d = {a / b, a % b};
    return d;
}

int main(void) {
    struct division d = divide(17, 5);
    printf("17 / 5 = %d remainder %d\n", d.quotient, d.remainder);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <utility>

std::pair<int, int> divide(int a, int b) {
    return {a / b, a % b};
}

int main() {
    auto [q, r] = divide(17, 5);         // structured binding unpacks the pair
    std::cout << "17 / 5 = " << q << " remainder " << r << "\n";
}
`,
        java: prog`
public class Main {
    record Division(int quotient, int remainder) {}   // a small type with two fields

    static Division divide(int a, int b) {
        return new Division(a / b, a % b);
    }

    public static void main(String[] args) {
        Division d = divide(17, 5);
        System.out.println("17 / 5 = " + d.quotient() + " remainder " + d.remainder());
    }
}
`,
        python: prog`
def divide(a, b):
    return a // b, a % b                # a tuple of two values


q, r = divide(17, 5)                    # unpacked into two names
print(f"17 / 5 = {q} remainder {r}")
`,
        js: prog`
function divide(a, b) {
  return [Math.trunc(a / b), a % b];
}

const [q, r] = divide(17, 5);           // destructuring unpacks the array
console.log(${'`'}17 / 5 = ${'$'}{q} remainder ${'$'}{r}${'`'});
`,
        go: prog`
package main

import "fmt"

func divide(a, b int) (int, int) { // two results
	return a / b, a % b
}

func main() {
	q, r := divide(17, 5)
	fmt.Printf("17 / 5 = %d remainder %d\n", q, r)
}
`,
        rust: prog`
fn divide(a: i32, b: i32) -> (i32, i32) {
    (a / b, a % b) // a tuple
}

fn main() {
    let (q, r) = divide(17, 5);
    println!("17 / 5 = {q} remainder {r}");
}
`,
      },
      out: {
        c: '17 / 5 = 3 remainder 2\n',
        cpp: '17 / 5 = 3 remainder 2\n',
        java: '17 / 5 = 3 remainder 2\n',
        python: '17 / 5 = 3 remainder 2\n',
        js: '17 / 5 = 3 remainder 2\n',
        go: '17 / 5 = 3 remainder 2\n',
        rust: '17 / 5 = 3 remainder 2\n',
      },
      note: 'Python has this one built in as divmod(17, 5). Go functions very often return a value and an error this way: n, err := strconv.Atoi(s).',
    },
    {
      t: 'compare',
      title: 'Arguments and results',
      rows: [
        { aspect: 'By position', cells: { c: 'yes', cpp: 'yes', java: 'yes', python: 'yes', js: 'yes', go: 'yes', rust: 'yes' } },
        { aspect: 'By name', cells: { c: 'no', cpp: 'no', java: 'no', python: '`f(age=19)`', js: 'pass an object: `f({ age: 19 })`', go: 'no', rust: 'no' } },
        { aspect: 'Wrong number of arguments', cells: { c: 'compile error', cpp: 'compile error', java: 'compile error', python: 'TypeError when called', js: 'allowed: missing ones are `undefined`, extra ones ignored', go: 'compile error', rust: 'compile error' } },
        { aspect: 'Several results', cells: { c: 'a struct', cpp: '`std::pair`, `std::tuple` or a struct', java: 'a record or a class', python: 'a tuple', js: 'an array or an object', go: 'built in: `(int, int)`', rust: 'a tuple or a struct' } },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'JavaScript does not check the count',
          md: '`square()` runs with x = undefined and returns NaN; `square(3, 4)` ignores the 4. No error is raised. Default values (the last page of this topic) and TypeScript are the usual guards.',
        },
      ],
    },
    { t: 'check', ids: ['fn-par-words', 'fn-par-order', 'fn-par-kw', 'fn-par-two'] },
  ],
}

export const callStack: Page = {
  id: 'stack',
  title: 'The call stack',
  summary: 'What happens at a call and a return: frames, local variables that belong to one call, and why the last call made is the first to finish.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `When a function is called, the program has to remember three things: **where to come back to** when it returns, the **parameters** of this call, and its **local variables**. It keeps them in a **stack frame**, a block of memory made fresh for each call.

Frames sit on the **call stack**, one on top of another:

1. A call **pushes** a new frame on top. That function is now running; the one below it waits.
2. A return **pops** the top frame, throws away its locals, and hands the result to the frame below, which carries on from where it was.

So the most recent call always finishes first ("last in, first out"), and each call has its **own** copy of its locals: two calls of the same function, or two functions that both use the name x, never share them.`,
    },
    { t: 'viz', algo: 'pl-fn-call', caption: 'A call is replaced by its result: the expression shrinks from two calls to two numbers to one.' },
    { t: 'viz', algo: 'pl-fn-stack', caption: 'max3 waits while each max2 runs on top of it. Only the top frame is ever running.' },
    {
      t: 'lab',
      title: 'Every call has its own x',
      code: {
        c: prog`
#include <stdio.h>

int b(void) {
    int x = 3;
    printf("b: x = %d\n", x);
    return x * 10;
}

int a(void) {
    int x = 2;
    printf("a: x = %d\n", x);
    int got = b();                       // a waits here while b runs
    printf("a: x is still %d, b gave %d\n", x, got);
    return x + got;
}

int main(void) {
    int x = 1;
    printf("main: x = %d\n", x);
    int got = a();
    printf("main: x is still %d, a gave %d\n", x, got);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int b() {
    int x = 3;
    std::cout << "b: x = " << x << "\n";
    return x * 10;
}

int a() {
    int x = 2;
    std::cout << "a: x = " << x << "\n";
    int got = b();                       // a waits here while b runs
    std::cout << "a: x is still " << x << ", b gave " << got << "\n";
    return x + got;
}

int main() {
    int x = 1;
    std::cout << "main: x = " << x << "\n";
    int got = a();
    std::cout << "main: x is still " << x << ", a gave " << got << "\n";
}
`,
        java: prog`
public class Main {
    static int b() {
        int x = 3;
        System.out.println("b: x = " + x);
        return x * 10;
    }

    static int a() {
        int x = 2;
        System.out.println("a: x = " + x);
        int got = b();                   // a waits here while b runs
        System.out.println("a: x is still " + x + ", b gave " + got);
        return x + got;
    }

    public static void main(String[] args) {
        int x = 1;
        System.out.println("main: x = " + x);
        int got = a();
        System.out.println("main: x is still " + x + ", a gave " + got);
    }
}
`,
        python: prog`
def b():
    x = 3
    print("b: x =", x)
    return x * 10


def a():
    x = 2
    print("a: x =", x)
    got = b()                           # a waits here while b runs
    print(f"a: x is still {x}, b gave {got}")
    return x + got


def main():
    x = 1
    print("main: x =", x)
    got = a()
    print(f"main: x is still {x}, a gave {got}")


main()
`,
        js: prog`
function b() {
  const x = 3;
  console.log("b: x =", x);
  return x * 10;
}

function a() {
  const x = 2;
  console.log("a: x =", x);
  const got = b();                      // a waits here while b runs
  console.log(${'`'}a: x is still ${'$'}{x}, b gave ${'$'}{got}${'`'});
  return x + got;
}

function main() {
  const x = 1;
  console.log("main: x =", x);
  const got = a();
  console.log(${'`'}main: x is still ${'$'}{x}, a gave ${'$'}{got}${'`'});
}

main();
`,
        go: prog`
package main

import "fmt"

func b() int {
	x := 3
	fmt.Println("b: x =", x)
	return x * 10
}

func a() int {
	x := 2
	fmt.Println("a: x =", x)
	got := b() // a waits here while b runs
	fmt.Printf("a: x is still %d, b gave %d\n", x, got)
	return x + got
}

func main() {
	x := 1
	fmt.Println("main: x =", x)
	got := a()
	fmt.Printf("main: x is still %d, a gave %d\n", x, got)
}
`,
        rust: prog`
fn b() -> i32 {
    let x = 3;
    println!("b: x = {x}");
    x * 10
}

fn a() -> i32 {
    let x = 2;
    println!("a: x = {x}");
    let got = b(); // a waits here while b runs
    println!("a: x is still {x}, b gave {got}");
    x + got
}

fn main() {
    let x = 1;
    println!("main: x = {x}");
    let got = a();
    println!("main: x is still {x}, a gave {got}");
}
`,
      },
      out: {
        c: 'main: x = 1\na: x = 2\nb: x = 3\na: x is still 2, b gave 30\nmain: x is still 1, a gave 32\n',
        cpp: 'main: x = 1\na: x = 2\nb: x = 3\na: x is still 2, b gave 30\nmain: x is still 1, a gave 32\n',
        java: 'main: x = 1\na: x = 2\nb: x = 3\na: x is still 2, b gave 30\nmain: x is still 1, a gave 32\n',
        python: 'main: x = 1\na: x = 2\nb: x = 3\na: x is still 2, b gave 30\nmain: x is still 1, a gave 32\n',
        js: 'main: x = 1\na: x = 2\nb: x = 3\na: x is still 2, b gave 30\nmain: x is still 1, a gave 32\n',
        go: 'main: x = 1\na: x = 2\nb: x = 3\na: x is still 2, b gave 30\nmain: x is still 1, a gave 32\n',
        rust: 'main: x = 1\na: x = 2\nb: x = 3\na: x is still 2, b gave 30\nmain: x is still 1, a gave 32\n',
      },
      note: 'Three different variables are all called x, one in each frame. Setting x in b could never change the x of a or main: they are in other frames. The calls finish in reverse order: b, then a, then main.',
    },
    {
      t: 'md',
      md: `## Where the stack shows up

- **Error traces.** When a program crashes, the trace it prints (a "stack trace" or "traceback") is the call stack at that moment, read from the frame that failed down to main. Reading it tells you not only where the error happened but how the program got there.
- **The debugger.** Pausing a program shows the same list of frames; clicking one shows that call's own variables.
- **Limits.** The stack is a fixed-size region (often 1 to 8 MB). A chain of calls that goes too deep, usually a function that calls itself without stopping, fills it: a **stack overflow**. The recursion topic draws that frame by frame.`,
    },
    { t: 'check', ids: ['fn-stk-order', 'fn-stk-locals', 'fn-stk-top', 'fn-stk-trace'] },
  ],
}
