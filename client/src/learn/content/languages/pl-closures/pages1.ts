import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Lambdas and closures — pages 1 to 3: functions as values, anonymous
 * functions, and closures that capture variables.
 */

export const values: Page = {
  id: 'values',
  title: 'Functions as values',
  summary: 'A function can be stored in a variable, passed to another function and returned from one, just like a number.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `So far a function has been something you define and then call. In all seven languages a function is also a **value**: you can store it in a variable, pass it to another function, and return it from one. A function that takes or returns a function is called a **higher-order function**.

The difference that matters is the brackets. \`square\` is the function itself; \`square(5)\` calls it and gives 25. Passing \`square\` hands over the function, so the receiver can call it whenever it likes, as many times as it likes.

Each language writes the **type** of a function value differently: C needs a function pointer, \`int (*f)(int)\`; Go writes \`func(int) int\`; Rust \`fn(i32) -> i32\`; C++ often uses \`std::function<int(int)>\`; Java uses an interface such as \`IntUnaryOperator\`. Python and JavaScript need no type at all.`,
    },
    {
      t: 'lab',
      title: 'Passing a function',
      code: {
        c: prog`
#include <stdio.h>

int square(int x) { return x * x; }
int add_one(int x) { return x + 1; }

int twice(int (*f)(int), int x) {       // f points to a function from int to int
    return f(f(x));
}

int main(void) {
    int (*g)(int) = square;             // a function stored in a variable
    printf("g(5) = %d\n", g(5));
    printf("twice(square, 3) = %d\n", twice(square, 3));
    printf("twice(add_one, 3) = %d\n", twice(add_one, 3));
    return 0;
}
`,
        cpp: prog`
#include <functional>
#include <iostream>

int square(int x) { return x * x; }
int add_one(int x) { return x + 1; }

int twice(const std::function<int(int)> &f, int x) {  // any callable from int to int
    return f(f(x));
}

int main() {
    auto g = square;                    // a function stored in a variable
    std::cout << "g(5) = " << g(5) << "\n";
    std::cout << "twice(square, 3) = " << twice(square, 3) << "\n";
    std::cout << "twice(add_one, 3) = " << twice(add_one, 3) << "\n";
}
`,
        java: prog`
import java.util.function.IntUnaryOperator;

public class Main {
    static int square(int x) { return x * x; }
    static int addOne(int x) { return x + 1; }

    static int twice(IntUnaryOperator f, int x) {  // anything from int to int
        return f.applyAsInt(f.applyAsInt(x));
    }

    public static void main(String[] args) {
        IntUnaryOperator g = Main::square;          // a method reference, stored in a variable
        System.out.println("g(5) = " + g.applyAsInt(5));
        System.out.println("twice(square, 3) = " + twice(Main::square, 3));
        System.out.println("twice(add_one, 3) = " + twice(Main::addOne, 3));
    }
}
`,
        python: prog`
def square(x):
    return x * x


def add_one(x):
    return x + 1


def twice(f, x):
    return f(f(x))


g = square                              # no brackets: the function itself
print("g(5) =", g(5))
print("twice(square, 3) =", twice(square, 3))
print("twice(add_one, 3) =", twice(add_one, 3))
`,
        js: prog`
function square(x) {
  return x * x;
}

function addOne(x) {
  return x + 1;
}

function twice(f, x) {
  return f(f(x));
}

const g = square;                       // no brackets: the function itself
console.log("g(5) =", g(5));
console.log("twice(square, 3) =", twice(square, 3));
console.log("twice(add_one, 3) =", twice(addOne, 3));
`,
        go: prog`
package main

import "fmt"

func square(x int) int { return x * x }
func addOne(x int) int { return x + 1 }

func twice(f func(int) int, x int) int { // f: any func from int to int
	return f(f(x))
}

func main() {
	g := square // a function stored in a variable
	fmt.Println("g(5) =", g(5))
	fmt.Println("twice(square, 3) =", twice(square, 3))
	fmt.Println("twice(add_one, 3) =", twice(addOne, 3))
}
`,
        rust: prog`
fn square(x: i32) -> i32 {
    x * x
}

fn add_one(x: i32) -> i32 {
    x + 1
}

fn twice(f: fn(i32) -> i32, x: i32) -> i32 {
    f(f(x)) // f: a pointer to a function from i32 to i32
}

fn main() {
    let g = square; // a function stored in a variable
    println!("g(5) = {}", g(5));
    println!("twice(square, 3) = {}", twice(square, 3));
    println!("twice(add_one, 3) = {}", twice(add_one, 3));
}
`,
      },
      out: {
        c: 'g(5) = 25\ntwice(square, 3) = 81\ntwice(add_one, 3) = 5\n',
        cpp: 'g(5) = 25\ntwice(square, 3) = 81\ntwice(add_one, 3) = 5\n',
        java: 'g(5) = 25\ntwice(square, 3) = 81\ntwice(add_one, 3) = 5\n',
        python: 'g(5) = 25\ntwice(square, 3) = 81\ntwice(add_one, 3) = 5\n',
        js: 'g(5) = 25\ntwice(square, 3) = 81\ntwice(add_one, 3) = 5\n',
        go: 'g(5) = 25\ntwice(square, 3) = 81\ntwice(add_one, 3) = 5\n',
        rust: 'g(5) = 25\ntwice(square, 3) = 81\ntwice(add_one, 3) = 5\n',
      },
      note: 'twice does not know or care which function it gets: square(square(3)) = 81, add_one(add_one(3)) = 5. Java has no function type of its own: a lambda or a method reference (Main::square) becomes an object of an interface with one method, here applyAsInt.',
    },
    {
      t: 'compare',
      title: 'The type of a function from int to int',
      rows: [
        { aspect: 'Parameter type', cells: { c: '`int (*f)(int)`', cpp: '`std::function<int(int)>`, or a template', java: '`IntUnaryOperator` (or `Function<Integer, Integer>`)', python: 'none (hint: `Callable[[int], int]`)', js: 'none', go: '`func(int) int`', rust: '`fn(i32) -> i32`, or `impl Fn(i32) -> i32`' } },
        { aspect: 'Calling it', cells: { c: '`f(x)`', cpp: '`f(x)`', java: '`f.applyAsInt(x)`', python: '`f(x)`', js: '`f(x)`', go: '`f(x)`', rust: '`f(x)`' } },
        { aspect: 'Naming an existing one', cells: { c: '`square`', cpp: '`square`', java: '`Main::square`', python: '`square`', js: '`square`', go: '`square`', rust: '`square`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Calling it by mistake',
      md: '`twice(square(), 3)` or `twice(square(3), 3)` passes a result, not the function: a compile error in the typed languages, and "int object is not callable" or "f is not a function" at run time in Python and JavaScript. Pass the name without brackets.',
    },
    { t: 'check', ids: ['cl-val-out', 'cl-val-brackets', 'cl-val-type', 'cl-val-hof'] },
  ],
}

export const lambdas: Page = {
  id: 'lambdas',
  title: 'Anonymous functions',
  summary: 'Lambdas: small functions written right where they are needed, without a name. The syntax in each language, and what C does instead.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Defining a named function for every tiny test (is it even? is it a multiple of 3?) gets tedious. A **lambda** (also called an anonymous function, or an arrow function in JavaScript) is a function written as an expression, right where it is used:

- C++: \`[](int k) { return k % 2 == 0; }\`
- Java: \`k -> k % 2 == 0\`
- Python: \`lambda k: k % 2 == 0\` (one expression only)
- JavaScript: \`(k) => k % 2 === 0\`
- Go: \`func(k int) bool { return k%2 == 0 }\`
- Rust: \`|k| k % 2 == 0\`

C has no lambdas. A C program defines a small named function and passes a pointer to it.`,
    },
    {
      t: 'lab',
      title: 'Writing a function in place',
      code: {
        c: prog`
#include <stdio.h>

int count_if(int n, int (*pred)(int)) { // how many k in 1..n make pred true?
    int c = 0;
    for (int k = 1; k <= n; k++) {
        if (pred(k)) {
            c++;
        }
    }
    return c;
}

int is_even(int k) { return k % 2 == 0; }     // C has no lambdas: name it
int is_mult3(int k) { return k % 3 == 0; }

int main(void) {
    printf("evens up to 10: %d\n", count_if(10, is_even));
    printf("multiples of 3 up to 10: %d\n", count_if(10, is_mult3));
    return 0;
}
`,
        cpp: prog`
#include <functional>
#include <iostream>

int count_if(int n, const std::function<bool(int)> &pred) {
    int c = 0;
    for (int k = 1; k <= n; k++) {
        if (pred(k)) {
            c++;
        }
    }
    return c;
}

int main() {
    std::cout << "evens up to 10: " << count_if(10, [](int k) { return k % 2 == 0; }) << "\n";
    std::cout << "multiples of 3 up to 10: " << count_if(10, [](int k) { return k % 3 == 0; }) << "\n";
}
`,
        java: prog`
import java.util.function.IntPredicate;

public class Main {
    static int countIf(int n, IntPredicate pred) {
        int c = 0;
        for (int k = 1; k <= n; k++) {
            if (pred.test(k)) {
                c++;
            }
        }
        return c;
    }

    public static void main(String[] args) {
        System.out.println("evens up to 10: " + countIf(10, k -> k % 2 == 0));
        System.out.println("multiples of 3 up to 10: " + countIf(10, k -> k % 3 == 0));
    }
}
`,
        python: prog`
def count_if(n, pred):
    c = 0
    for k in range(1, n + 1):
        if pred(k):
            c += 1
    return c


print("evens up to 10:", count_if(10, lambda k: k % 2 == 0))
print("multiples of 3 up to 10:", count_if(10, lambda k: k % 3 == 0))
`,
        js: prog`
function countIf(n, pred) {
  let c = 0;
  for (let k = 1; k <= n; k++) {
    if (pred(k)) {
      c++;
    }
  }
  return c;
}

console.log("evens up to 10:", countIf(10, (k) => k % 2 === 0));
console.log("multiples of 3 up to 10:", countIf(10, (k) => k % 3 === 0));
`,
        go: prog`
package main

import "fmt"

func countIf(n int, pred func(int) bool) int {
	c := 0
	for k := 1; k <= n; k++ {
		if pred(k) {
			c++
		}
	}
	return c
}

func main() {
	fmt.Println("evens up to 10:", countIf(10, func(k int) bool { return k%2 == 0 }))
	fmt.Println("multiples of 3 up to 10:", countIf(10, func(k int) bool { return k%3 == 0 }))
}
`,
        rust: prog`
fn count_if(n: i32, pred: impl Fn(i32) -> bool) -> i32 {
    let mut c = 0;
    for k in 1..=n {
        if pred(k) {
            c += 1;
        }
    }
    c
}

fn main() {
    println!("evens up to 10: {}", count_if(10, |k| k % 2 == 0));
    println!("multiples of 3 up to 10: {}", count_if(10, |k| k % 3 == 0));
}
`,
      },
      out: {
        c: 'evens up to 10: 5\nmultiples of 3 up to 10: 3\n',
        cpp: 'evens up to 10: 5\nmultiples of 3 up to 10: 3\n',
        java: 'evens up to 10: 5\nmultiples of 3 up to 10: 3\n',
        python: 'evens up to 10: 5\nmultiples of 3 up to 10: 3\n',
        js: 'evens up to 10: 5\nmultiples of 3 up to 10: 3\n',
        go: 'evens up to 10: 5\nmultiples of 3 up to 10: 3\n',
        rust: 'evens up to 10: 5\nmultiples of 3 up to 10: 3\n',
      },
      note: 'One count_if, many questions: the caller writes the question as a lambda on the spot. The types of the lambda\'s parameter (k) are worked out from count_if\'s signature in C++, Java and Rust; Go makes you write them out.',
    },
    {
      t: 'compare',
      title: 'Writing a lambda',
      rows: [
        { aspect: 'One parameter', cells: { c: 'none: name a function', cpp: '`[](int k) { return k * 2; }`', java: '`k -> k * 2`', python: '`lambda k: k * 2`', js: '`(k) => k * 2`', go: '`func(k int) int { return k * 2 }`', rust: '`|k| k * 2`' } },
        { aspect: 'Several statements', cells: { c: 'n/a', cpp: '`{ …; return …; }`', java: '`k -> { …; return …; }`', python: 'not allowed: use `def`', js: '`(k) => { …; return …; }`', go: 'always a block', rust: '`|k| { …; value }`' } },
        { aspect: 'Called…', cells: { c: 'n/a', cpp: 'a lambda expression', java: 'a lambda expression', python: 'a lambda', js: 'an arrow function', go: 'a function literal', rust: 'a closure' } },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Braces need a return',
          md: '`(k) => k * 2` returns k * 2. `(k) => { k * 2 }` returns undefined: with braces the body is a block, and a block needs `return`. And to return an object literal, wrap it in brackets: `(k) => ({ value: k })`.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'When to use def instead',
          md: 'PEP 8 advises against `f = lambda x: x * 2`: if it gets a name, write `def f(x): return x * 2`, which also shows its name in error messages. Keep lambdas for small functions passed straight to another function.',
        },
      ],
    },
    { t: 'check', ids: ['cl-lam-syntax', 'cl-lam-fill', 'cl-lam-js', 'cl-lam-c'] },
  ],
}

export const capture: Page = {
  id: 'capture',
  title: 'Closures',
  summary: 'A function that uses variables from around where it was written, and keeps them alive after that scope has ended.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A lambda can use more than its parameters. It can also use variables from the scope **around where it was written**. Doing so is called **capturing** them, and a function together with the variables it captured is a **closure**.

The surprising part is lifetime. In \`make_counter\`, \`count\` is a local variable, so it should die when make_counter returns. But the function make_counter returns still uses it, so the language keeps \`count\` alive for as long as that function exists. Each call of make_counter makes a **new** \`count\`, so each counter it returns has its own.

This gives a function private memory between calls, without a global variable: the "fresh or kept" problem from the scope topic, solved a third way.`,
    },
    { t: 'viz', algo: 'pl-clo-counter', caption: 'Each counter holds an arrow to its own count. Calling one never touches the other\'s.' },
    {
      t: 'lab',
      title: 'A counter that remembers',
      code: {
        c: prog`
#include <stdio.h>

// C has no closures. The usual stand-in: keep the "captured" variable in a
// struct, and pass the struct to the function every time.
struct counter {
    int count;
};

int next_value(struct counter *c) {
    c->count++;
    return c->count;
}

int main(void) {
    struct counter c1 = {0};
    struct counter c2 = {0};
    printf("c1: %d\n", next_value(&c1));
    printf("c1: %d\n", next_value(&c1));
    printf("c1: %d\n", next_value(&c1));
    printf("c2: %d\n", next_value(&c2));
    return 0;
}
`,
        cpp: prog`
#include <functional>
#include <iostream>

std::function<int()> make_counter() {
    int count = 0;
    return [count]() mutable {          // a copy of count lives inside the lambda
        count++;
        return count;
    };
}

int main() {
    auto c1 = make_counter();
    auto c2 = make_counter();
    std::cout << "c1: " << c1() << "\n";
    std::cout << "c1: " << c1() << "\n";
    std::cout << "c1: " << c1() << "\n";
    std::cout << "c2: " << c2() << "\n";
}
`,
        java: prog`
import java.util.function.IntSupplier;

public class Main {
    static IntSupplier makeCounter() {
        int[] count = {0};              // a captured local cannot be reassigned, so box the number
        return () -> {
            count[0]++;
            return count[0];
        };
    }

    public static void main(String[] args) {
        IntSupplier c1 = makeCounter();
        IntSupplier c2 = makeCounter();
        System.out.println("c1: " + c1.getAsInt());
        System.out.println("c1: " + c1.getAsInt());
        System.out.println("c1: " + c1.getAsInt());
        System.out.println("c2: " + c2.getAsInt());
    }
}
`,
        python: prog`
def make_counter():
    count = 0

    def next_value():
        nonlocal count                  # count belongs to make_counter, not to next_value
        count += 1
        return count

    return next_value


c1 = make_counter()
c2 = make_counter()
print("c1:", c1())
print("c1:", c1())
print("c1:", c1())
print("c2:", c2())
`,
        js: prog`
function makeCounter() {
  let count = 0;
  return () => {
    count++;                            // the outer count, kept alive by this function
    return count;
  };
}

const c1 = makeCounter();
const c2 = makeCounter();
console.log("c1:", c1());
console.log("c1:", c1());
console.log("c1:", c1());
console.log("c2:", c2());
`,
        go: prog`
package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		count++ // the outer count, kept alive by this function
		return count
	}
}

func main() {
	c1 := makeCounter()
	c2 := makeCounter()
	fmt.Println("c1:", c1())
	fmt.Println("c1:", c1())
	fmt.Println("c1:", c1())
	fmt.Println("c2:", c2())
}
`,
        rust: prog`
fn make_counter() -> impl FnMut() -> u32 {
    let mut count = 0;
    move || {
        // move: the closure takes count with it
        count += 1;
        count
    }
}

fn main() {
    let mut c1 = make_counter(); // mut: calling it changes what it holds
    let mut c2 = make_counter();
    println!("c1: {}", c1());
    println!("c1: {}", c1());
    println!("c1: {}", c1());
    println!("c2: {}", c2());
}
`,
      },
      out: {
        c: 'c1: 1\nc1: 2\nc1: 3\nc2: 1\n',
        cpp: 'c1: 1\nc1: 2\nc1: 3\nc2: 1\n',
        java: 'c1: 1\nc1: 2\nc1: 3\nc2: 1\n',
        python: 'c1: 1\nc1: 2\nc1: 3\nc2: 1\n',
        js: 'c1: 1\nc1: 2\nc1: 3\nc2: 1\n',
        go: 'c1: 1\nc1: 2\nc1: 3\nc2: 1\n',
        rust: 'c1: 1\nc1: 2\nc1: 3\nc2: 1\n',
      },
      note: 'c2 starts at 1 because it has its own count. Python needs nonlocal to change count (reading it would work without); Java needs the array box because a captured local may not be changed; C++ needs mutable to change its copy; Rust needs move and FnMut. Go and JavaScript just work.',
    },
    {
      t: 'compare',
      title: 'Changing a captured variable',
      rows: [
        { aspect: 'Read it', cells: { c: 'n/a', cpp: 'capture it: `[count]` or `[&count]`', java: 'yes, if never reassigned ("effectively final")', python: 'yes', js: 'yes', go: 'yes', rust: 'yes' } },
        { aspect: 'Change it', cells: { c: 'n/a', cpp: '`mutable` (own copy) or `[&count]`', java: 'no: box it (`int[]`, `AtomicInteger`)', python: '`nonlocal count`', js: 'yes', go: 'yes', rust: '`FnMut`, usually with `move`' } },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Capturing a local by reference',
          md: 'If make_counter returned `[&count]() { return ++count; }`, the lambda would hold a reference to a local that dies when make_counter returns: a dangling reference, undefined behaviour. Return lambdas that capture by value (`[count]` or `[=]`).',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Closure or object?',
      md: '"A closure is a poor man\'s object, and an object is a poor man\'s closure." A counter can be a class with a private field and a method, or a closure over a variable: both bundle data with behaviour. The C version above shows the object way by hand.',
    },
    { t: 'check', ids: ['cl-cap-out', 'cl-cap-each', 'cl-cap-nonlocal', 'cl-cap-java'] },
  ],
}
