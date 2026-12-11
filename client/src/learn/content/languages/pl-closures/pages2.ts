import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Lambdas and closures — pages 4 and 5: capturing a variable versus its
 * value (and the loop trap), and higher-order functions: filter, map, reduce.
 */

export const binding: Page = {
  id: 'binding',
  title: 'The variable, not the value',
  summary: 'A closure usually captures the variable itself, so it sees later changes. The classic loop trap, and how each language copies a value instead.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `When a closure captures a variable, does it keep the variable, or a copy of its value at that moment? It depends on the language:

- **Python, JavaScript and Go** capture the **variable**. If it changes later, the closure sees the new value when it runs. This is called **late binding**.
- **Java** captures the value, but only allows capturing variables that never change after being set ("effectively final"), so you cannot tell the difference.
- **C++** lets you choose for each variable: \`[x]\` copies the value, \`[&x]\` refers to the variable.
- **Rust** borrows the variable by default; \`move\` makes the closure take its own copy (or take ownership).

The classic trap: making functions in a loop. If the loop has **one** variable for all its passes, every function captures the same variable, and all of them see its final value.`,
    },
    { t: 'viz', algo: 'pl-clo-loop', caption: 'Shared: three arrows to one i, read after the loop ends. Type separate to give every pass its own i.' },
    {
      t: 'lab',
      title: 'Captured later',
      code: {
        c: prog`
#include <stdio.h>

int x = 1;

int read_x(void) { return x; }          // reads x when it runs, not when it is named

int main(void) {
    int (*f)(void) = read_x;
    x = 2;
    printf("reads the global: %d\n", f());
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int x = 1;
    auto by_value = [x]() { return x; };    // copies x now
    auto by_ref = [&x]() { return x; };     // refers to the variable x
    x = 2;
    std::cout << "by value: " << by_value() << "\n";
    std::cout << "by reference: " << by_ref() << "\n";
}
`,
        java: prog`
import java.util.function.IntSupplier;

public class Main {
    public static void main(String[] args) {
        IntSupplier[] fs = new IntSupplier[3];
        for (int i = 0; i < 3; i++) {
            int k = i;                      // () -> i would not compile: i keeps changing
            fs[i] = () -> k;
        }
        System.out.println("copies: " + fs[0].getAsInt() + " " + fs[1].getAsInt() + " " + fs[2].getAsInt());
    }
}
`,
        python: prog`
fs = []
for i in range(3):
    fs.append(lambda: i)                # captures the variable i, not its value
print("late:", fs[0](), fs[1](), fs[2]())

gs = []
for i in range(3):
    gs.append(lambda i=i: i)            # a default value is copied when the lambda is made
print("fixed:", gs[0](), gs[1](), gs[2]())
`,
        js: prog`
const a = [];
for (var i = 0; i < 3; i++) {
  a.push(() => i);                      // var: one i for the whole loop
}
const b = [];
for (let j = 0; j < 3; j++) {
  b.push(() => j);                      // let: a new j for every pass
}
console.log("var:", a[0](), a[1](), a[2]());
console.log("let:", b[0](), b[1](), b[2]());
`,
        go: prog`
package main

import "fmt"

func main() {
	var fs []func() int
	for i := 0; i < 3; i++ {
		fs = append(fs, func() int { return i }) // since Go 1.22: a new i for every pass
	}
	fmt.Println("each pass:", fs[0](), fs[1](), fs[2]())

	x := 1
	f := func() int { return x } // captures the variable x
	x = 2
	fmt.Println("captured x:", f())
}
`,
        rust: prog`
fn main() {
    let mut x = 1;
    let by_value = move || x; // i32 is Copy, so the closure takes its own copy
    x = 2;
    println!("moved copy: {}", by_value());
    println!("x now: {x}");
}
`,
      },
      out: {
        c: 'reads the global: 2\n',
        cpp: 'by value: 1\nby reference: 2\n',
        java: 'copies: 0 1 2\n',
        python: 'late: 2 2 2\nfixed: 0 1 2\n',
        js: 'var: 3 3 3\nlet: 0 1 2\n',
        go: 'each pass: 0 1 2\ncaptured x: 2\n',
        rust: 'moved copy: 1\nx now: 2\n',
      },
      note: 'Python\'s three lambdas share one i, left at 2 by the loop; JavaScript\'s var shares one i, left at 3 (the value that ended the loop). let and Go 1.22+ make a new variable per pass. Java forces a copy (k). C++ and Rust let you pick: copy now, or see later changes.',
    },
    {
      t: 'compare',
      title: 'What a closure captures',
      rows: [
        { aspect: 'By default', cells: { c: 'no closures', cpp: 'nothing: you list it (`[x]`, `[&x]`, `[=]`, `[&]`)', java: 'the value (variable must be effectively final)', python: 'the variable', js: 'the variable', go: 'the variable', rust: 'a borrow of the variable' } },
        { aspect: 'To copy the value now', cells: { c: 'n/a', cpp: '`[x]`', java: 'always', python: '`lambda x=x: …`', js: 'a `let` or `const` made inside the loop', go: '`x := x` before the closure', rust: '`move`' } },
        { aspect: 'A loop variable', cells: { c: 'n/a', cpp: 'copy it: `[i]`', java: 'copy it into a local first', python: 'one for the whole loop', js: '`let`: one per pass; `var`: one in all', go: 'one per pass (Go 1.22+)', rust: 'one per pass' } },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Go changed the rule in 1.22',
          md: 'Before Go 1.22 (February 2024), a for loop had one i for all its passes, and the program above printed 3 3 3, a very common bug with goroutines. A module whose go.mod says go 1.21 or older still gets the old behaviour.',
        },
      ],
    },
    { t: 'check', ids: ['cl-bind-py', 'cl-bind-js', 'cl-bind-cpp', 'cl-bind-fix'] },
  ],
}

export const higher: Page = {
  id: 'higher',
  title: 'Higher-order functions',
  summary: 'filter, map and reduce: the library does the looping, you pass a small function that says what to do with one item.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Three higher-order functions cover a huge share of everyday loops:

- **filter**(list, test): a new list of the items for which the test is true.
- **map**(list, f): a new list with f applied to every item.
- **reduce**(list, combine, start) (also called fold): combines all the items into one value, for example a sum.

None of them changes the original list. Chained together they read like a sentence: "keep the even numbers, square them, add them up". Each language spells them differently: Java has **streams**, Python has the built-ins \`map\`, \`filter\` and \`functools.reduce\` (and list comprehensions, which most Python code prefers), JavaScript has array methods, Rust has **iterators**, C++ has \`<algorithm>\` and \`<numeric>\`. C and Go have no built-in map or filter, so you write them (in Go, once, with generics).`,
    },
    { t: 'viz', algo: 'pl-clo-pipeline', caption: 'filter tests every item, map transforms the survivors, reduce folds them into one number.' },
    {
      t: 'lab',
      title: 'filter, map, reduce',
      code: {
        c: prog`
#include <stdio.h>

int is_even(int x) { return x % 2 == 0; }
int square(int x) { return x * x; }
int add(int a, int b) { return a + b; }

int filter(const int *xs, int n, int (*keep)(int), int *out) {
    int m = 0;
    for (int i = 0; i < n; i++) {
        if (keep(xs[i])) {
            out[m] = xs[i];
            m++;
        }
    }
    return m;                           // how many were kept
}

void map(const int *xs, int n, int (*f)(int), int *out) {
    for (int i = 0; i < n; i++) {
        out[i] = f(xs[i]);
    }
}

int reduce(const int *xs, int n, int (*f)(int, int), int start) {
    int acc = start;
    for (int i = 0; i < n; i++) {
        acc = f(acc, xs[i]);
    }
    return acc;
}

void print_all(const char *name, const int *xs, int n) {
    printf("%s:", name);
    for (int i = 0; i < n; i++) {
        printf(" %d", xs[i]);
    }
    printf("\n");
}

int main(void) {
    int xs[6] = {1, 2, 3, 4, 5, 6};
    int evens[6];
    int squares[6];
    int m = filter(xs, 6, is_even, evens);
    map(evens, m, square, squares);
    print_all("evens", evens, m);
    print_all("squares", squares, m);
    printf("sum: %d\n", reduce(squares, m, add, 0));
    return 0;
}
`,
        cpp: prog`
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <vector>

void print_all(const char *name, const std::vector<int> &xs) {
    std::cout << name << ":";
    for (int x : xs) {
        std::cout << " " << x;
    }
    std::cout << "\n";
}

int main() {
    std::vector<int> xs = {1, 2, 3, 4, 5, 6};
    std::vector<int> evens;
    std::vector<int> squares;
    std::copy_if(xs.begin(), xs.end(), std::back_inserter(evens),
                 [](int x) { return x % 2 == 0; });          // filter
    std::transform(evens.begin(), evens.end(), std::back_inserter(squares),
                   [](int x) { return x * x; });              // map
    print_all("evens", evens);
    print_all("squares", squares);
    int sum = std::accumulate(squares.begin(), squares.end(), 0,
                              [](int a, int b) { return a + b; }); // reduce
    std::cout << "sum: " << sum << "\n";
}
`,
        java: prog`
import java.util.Arrays;
import java.util.stream.Collectors;

public class Main {
    static String join(int[] xs) {
        return Arrays.stream(xs).mapToObj(String::valueOf).collect(Collectors.joining(" "));
    }

    public static void main(String[] args) {
        int[] xs = {1, 2, 3, 4, 5, 6};
        int[] evens = Arrays.stream(xs).filter(x -> x % 2 == 0).toArray();
        int[] squares = Arrays.stream(evens).map(x -> x * x).toArray();
        int sum = Arrays.stream(squares).reduce(0, (a, b) -> a + b);
        System.out.println("evens: " + join(evens));
        System.out.println("squares: " + join(squares));
        System.out.println("sum: " + sum);
    }
}
`,
        python: prog`
from functools import reduce

xs = [1, 2, 3, 4, 5, 6]
evens = list(filter(lambda x: x % 2 == 0, xs))
squares = list(map(lambda x: x * x, evens))
total = reduce(lambda a, b: a + b, squares, 0)
print("evens:", *evens)                 # * spreads the list into separate arguments
print("squares:", *squares)
print("sum:", total)
`,
        js: prog`
const xs = [1, 2, 3, 4, 5, 6];
const evens = xs.filter((x) => x % 2 === 0);
const squares = evens.map((x) => x * x);
const sum = squares.reduce((a, b) => a + b, 0);
console.log("evens:", evens.join(" "));
console.log("squares:", squares.join(" "));
console.log("sum:", sum);
`,
        go: prog`
package main

import (
	"fmt"
	"strings"
)

// Go has no built-in map or filter; generics let us write them once.
func Filter[T any](xs []T, keep func(T) bool) []T {
	var out []T
	for _, x := range xs {
		if keep(x) {
			out = append(out, x)
		}
	}
	return out
}

func Map[T, U any](xs []T, f func(T) U) []U {
	out := make([]U, 0, len(xs))
	for _, x := range xs {
		out = append(out, f(x))
	}
	return out
}

func Reduce[T, A any](xs []T, f func(A, T) A, start A) A {
	acc := start
	for _, x := range xs {
		acc = f(acc, x)
	}
	return acc
}

func main() {
	xs := []int{1, 2, 3, 4, 5, 6}
	evens := Filter(xs, func(x int) bool { return x%2 == 0 })
	squares := Map(evens, func(x int) int { return x * x })
	sum := Reduce(squares, func(a, b int) int { return a + b }, 0)
	fmt.Println("evens:", strings.Trim(fmt.Sprint(evens), "[]"))
	fmt.Println("squares:", strings.Trim(fmt.Sprint(squares), "[]"))
	fmt.Println("sum:", sum)
}
`,
        rust: prog`
fn join(xs: &[i32]) -> String {
    xs.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(" ")
}

fn main() {
    let xs = vec![1, 2, 3, 4, 5, 6];
    let evens: Vec<i32> = xs.iter().copied().filter(|x| x % 2 == 0).collect();
    let squares: Vec<i32> = evens.iter().map(|x| x * x).collect();
    let sum = squares.iter().fold(0, |a, b| a + b);
    println!("evens: {}", join(&evens));
    println!("squares: {}", join(&squares));
    println!("sum: {sum}");
}
`,
      },
      out: {
        c: 'evens: 2 4 6\nsquares: 4 16 36\nsum: 56\n',
        cpp: 'evens: 2 4 6\nsquares: 4 16 36\nsum: 56\n',
        java: 'evens: 2 4 6\nsquares: 4 16 36\nsum: 56\n',
        python: 'evens: 2 4 6\nsquares: 4 16 36\nsum: 56\n',
        js: 'evens: 2 4 6\nsquares: 4 16 36\nsum: 56\n',
        go: 'evens: 2 4 6\nsquares: 4 16 36\nsum: 56\n',
        rust: 'evens: 2 4 6\nsquares: 4 16 36\nsum: 56\n',
      },
      note: 'Same three steps everywhere. In real code the sum is usually written more directly: sum(...) in Python, .sum() on a Java stream or a Rust iterator, std::accumulate without the lambda in C++. reduce is the general tool behind all of them.',
    },
    {
      t: 'compare',
      title: 'filter, map, reduce',
      rows: [
        { aspect: 'filter', cells: { c: 'write a loop', cpp: '`std::copy_if`, or `std::views::filter` (C++20)', java: '`stream.filter(…)`', python: '`filter(f, xs)` or `[x for x in xs if …]`', js: '`xs.filter(f)`', go: 'write it (generics)', rust: '`.iter().filter(…)`' } },
        { aspect: 'map', cells: { c: 'write a loop', cpp: '`std::transform`, or `std::views::transform`', java: '`stream.map(…)`', python: '`map(f, xs)` or `[f(x) for x in xs]`', js: '`xs.map(f)`', go: 'write it (generics)', rust: '`.iter().map(…)`' } },
        { aspect: 'reduce', cells: { c: 'write a loop', cpp: '`std::accumulate`', java: '`stream.reduce(0, …)`', python: '`functools.reduce`', js: '`xs.reduce(f, 0)`', go: 'write it (generics)', rust: '`.fold(0, …)`' } },
        { aspect: 'Lazy?', cells: { c: 'n/a', cpp: 'views are; algorithms are not', java: 'yes: nothing runs until `.toArray()`, `.sum()`…', python: '`map` and `filter` are lazy', js: 'no: each makes a new array', go: 'as written', rust: 'yes: nothing runs until `.collect()`…' } },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'reduce without a start value',
          md: '`[].reduce((a, b) => a + b)` throws "Reduce of empty array with no initial value". Always pass the start value: `xs.reduce((a, b) => a + b, 0)`.',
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
          title: 'Comprehensions read better',
          md: '`sum(x * x for x in xs if x % 2 == 0)` does the whole lab in one line, and most Python code prefers comprehensions to `map` and `filter` with a lambda. The ideas are the same.',
        },
      ],
    },
    { t: 'check', ids: ['cl-hof-out', 'cl-hof-order', 'cl-hof-lazy', 'cl-hof-reduce'] },
  ],
}
