import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Defining and calling functions — pages 4 and 5: overloading (one name,
 * several parameter lists) and default arguments.
 */

export const overloading: Page = {
  id: 'overloading',
  title: 'Overloading',
  summary: 'Several functions with one name and different parameters, how the compiler picks one, and the languages that do not allow it.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `**Overloading** means defining several functions with the **same name** but **different parameter lists**: \`area(int side)\` for a square, \`area(int w, int h)\` for a rectangle, \`area(double r)\` for a circle. At each call the compiler looks at the arguments and picks the one that fits. The name says what the function computes; the arguments say which version.

Only C++ and Java allow it, among the languages here. The others decided that one name should mean one function:

- **C, Go and Rust** use different names: \`area_square\`, \`areaRect\`. (C11's \`_Generic\` can choose by type, and Rust's traits give one method name per type, but neither is everyday overloading.)
- **Python and JavaScript** check nothing at compile time, so a second \`def area\` or \`function area\` simply **replaces** the first. One function that looks at what it was given, or default values (next page), does the job.`,
    },
    {
      t: 'lab',
      title: 'Three areas',
      code: {
        c: prog`
#include <stdio.h>

int area_square(int side) { return side * side; }
int area_rect(int w, int h) { return w * h; }
double area_circle(double r) { return 3.141592653589793 * r * r; }

int main(void) {
    printf("square 4: %d\n", area_square(4));        // C: one name per function
    printf("rectangle 3 x 5: %d\n", area_rect(3, 5));
    printf("circle 1.0: %.2f\n", area_circle(1.0));
    return 0;
}
`,
        cpp: prog`
#include <cstdio>
#include <numbers>

int area(int side) { return side * side; }
int area(int w, int h) { return w * h; }
double area(double r) { return std::numbers::pi * r * r; }

int main() {
    std::printf("square 4: %d\n", area(4));            // area(int)
    std::printf("rectangle 3 x 5: %d\n", area(3, 5));  // area(int, int)
    std::printf("circle 1.0: %.2f\n", area(1.0));      // area(double)
}
`,
        java: prog`
public class Main {
    static int area(int side) { return side * side; }
    static int area(int w, int h) { return w * h; }
    static double area(double r) { return Math.PI * r * r; }

    public static void main(String[] args) {
        System.out.println("square 4: " + area(4));            // area(int)
        System.out.println("rectangle 3 x 5: " + area(3, 5));  // area(int, int)
        System.out.printf("circle 1.0: %.2f%n", area(1.0));    // area(double)
    }
}
`,
        python: prog`
import math


def area_square(side):
    return side * side


def area_rect(w, h):
    return w * h


def area_circle(r):
    return math.pi * r * r


print("square 4:", area_square(4))      # a second def area would replace the first
print("rectangle 3 x 5:", area_rect(3, 5))
print(f"circle 1.0: {area_circle(1.0):.2f}")
`,
        js: prog`
function areaSquare(side) { return side * side; }
function areaRect(w, h) { return w * h; }
function areaCircle(r) { return Math.PI * r * r; }

console.log("square 4:", areaSquare(4));  // a second function area would replace the first
console.log("rectangle 3 x 5:", areaRect(3, 5));
console.log("circle 1.0:", areaCircle(1.0).toFixed(2));
`,
        go: prog`
package main

import (
	"fmt"
	"math"
)

func areaSquare(side int) int     { return side * side }
func areaRect(w, h int) int       { return w * h }
func areaCircle(r float64) float64 { return math.Pi * r * r }

func main() {
	fmt.Println("square 4:", areaSquare(4)) // Go: one name per function
	fmt.Println("rectangle 3 x 5:", areaRect(3, 5))
	fmt.Printf("circle 1.0: %.2f\n", areaCircle(1.0))
}
`,
        rust: prog`
use std::f64::consts::PI;

fn area_square(side: i32) -> i32 { side * side }
fn area_rect(w: i32, h: i32) -> i32 { w * h }
fn area_circle(r: f64) -> f64 { PI * r * r }

fn main() {
    println!("square 4: {}", area_square(4)); // Rust: one name per function
    println!("rectangle 3 x 5: {}", area_rect(3, 5));
    println!("circle 1.0: {:.2}", area_circle(1.0));
}
`,
      },
      out: {
        c: 'square 4: 16\nrectangle 3 x 5: 15\ncircle 1.0: 3.14\n',
        cpp: 'square 4: 16\nrectangle 3 x 5: 15\ncircle 1.0: 3.14\n',
        java: 'square 4: 16\nrectangle 3 x 5: 15\ncircle 1.0: 3.14\n',
        python: 'square 4: 16\nrectangle 3 x 5: 15\ncircle 1.0: 3.14\n',
        js: 'square 4: 16\nrectangle 3 x 5: 15\ncircle 1.0: 3.14\n',
        go: 'square 4: 16\nrectangle 3 x 5: 15\ncircle 1.0: 3.14\n',
        rust: 'square 4: 16\nrectangle 3 x 5: 15\ncircle 1.0: 3.14\n',
      },
      note: 'Standard C has no name for π: M_PI comes from POSIX, not from the C standard, so the C version writes the digits out. C++20 added std::numbers::pi.',
    },
    {
      t: 'md',
      md: `## How the compiler picks

For each call, C++ and Java go through the same steps:

1. Keep only the versions with the **right number** of parameters.
2. Of those, keep the ones each argument can be **passed to**: an exact type match, or a safe widening (int to long, int to double).
3. If more than one is left, pick the **most specific**: an exact match beats a widening. If none is left, or two are equally good, the call does not compile.

The return type plays no part: two functions that differ only in what they return cannot be overloaded.`,
    },
    { t: 'viz', algo: 'pl-fn-overload', caption: 'Try 7L: a long does not fit area(int), but it widens to double, so the circle is chosen.' },
    { t: 'check', ids: ['fn-ovl-which', 'fn-ovl-langs', 'fn-ovl-return', 'fn-ovl-python'] },
  ],
}

export const defaults: Page = {
  id: 'defaults',
  title: 'Default arguments',
  summary: 'Parameters with a value to use when the caller leaves them out, the languages that have them, and the Python trap with a list as the default.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A **default argument** gives a parameter a value to use when the call leaves it out: \`greet(name, greeting = "Hello")\`. Then \`greet("Asha")\` says "Hello, Asha!" and \`greet("Ravi", "Namaste")\` overrides the default.

C++, Python and JavaScript have defaults. The rule is the same in all three: parameters with defaults come **after** the ones without, because arguments still match by position and a missing one can only be at the end.

The others get the same effect another way:

- **Java**: an overload with fewer parameters that calls the full one, \`greet(name)\` → \`greet(name, "Hello")\`.
- **C and Go**: a second function with its own name.
- **Rust**: an \`Option\` parameter, where \`None\` means "use the default".`,
    },
    {
      t: 'lab',
      title: 'Hello by default',
      code: {
        c: prog`
#include <stdio.h>

void greet_with(const char *name, const char *greeting) {
    printf("%s, %s!\n", greeting, name);
}

void greet(const char *name) {           // C: a second function supplies the default
    greet_with(name, "Hello");
}

int main(void) {
    greet("Asha");
    greet_with("Ravi", "Namaste");
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

void greet(std::string name, std::string greeting = "Hello") {
    std::cout << greeting << ", " << name << "!\n";
}

int main() {
    greet("Asha");
    greet("Ravi", "Namaste");
}
`,
        java: prog`
public class Main {
    static void greet(String name, String greeting) {
        System.out.println(greeting + ", " + name + "!");
    }

    static void greet(String name) {     // Java: an overload supplies the default
        greet(name, "Hello");
    }

    public static void main(String[] args) {
        greet("Asha");
        greet("Ravi", "Namaste");
    }
}
`,
        python: prog`
def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")


greet("Asha")
greet("Ravi", "Namaste")
`,
        js: prog`
function greet(name, greeting = "Hello") {
  console.log(${'`'}${'$'}{greeting}, ${'$'}{name}!${'`'});
}

greet("Asha");
greet("Ravi", "Namaste");
`,
        go: prog`
package main

import "fmt"

func greetWith(name, greeting string) {
	fmt.Printf("%s, %s!\n", greeting, name)
}

func greet(name string) { // Go: a second function supplies the default
	greetWith(name, "Hello")
}

func main() {
	greet("Asha")
	greetWith("Ravi", "Namaste")
}
`,
        rust: prog`
fn greet(name: &str, greeting: Option<&str>) {
    let greeting = greeting.unwrap_or("Hello"); // None means: use the default
    println!("{greeting}, {name}!");
}

fn main() {
    greet("Asha", None);
    greet("Ravi", Some("Namaste"));
}
`,
      },
      out: {
        c: 'Hello, Asha!\nNamaste, Ravi!\n',
        cpp: 'Hello, Asha!\nNamaste, Ravi!\n',
        java: 'Hello, Asha!\nNamaste, Ravi!\n',
        python: 'Hello, Asha!\nNamaste, Ravi!\n',
        js: 'Hello, Asha!\nNamaste, Ravi!\n',
        go: 'Hello, Asha!\nNamaste, Ravi!\n',
        rust: 'Hello, Asha!\nNamaste, Ravi!\n',
      },
    },
    {
      t: 'compare',
      title: 'Optional arguments',
      rows: [
        { aspect: 'Default values', cells: { c: 'no', cpp: '`int f(int a, int b = 2)`', java: 'no: an overload', python: '`def f(a, b=2):`', js: '`function f(a, b = 2)`', go: 'no', rust: 'no: `Option<T>`' } },
        { aspect: 'Where they go', cells: { c: '—', cpp: 'at the end, in the declaration', java: '—', python: 'after the parameters without', js: 'anywhere, but only `undefined` triggers one', go: '—', rust: '—' } },
        { aspect: 'Default worked out', cells: { c: '—', cpp: 'at each call', java: '—', python: '**once**, when `def` runs', js: 'at each call', go: '—', rust: '—' } },
        { aspect: 'Any number of arguments', cells: { c: '`...` (as in printf)', cpp: 'variadic templates', java: '`int... xs`', python: '`*args`', js: '`...xs`', go: '`xs ...int`', rust: 'macros (`println!`)' } },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A list as a default is shared by every call',
          md: 'Python works out a default **once**, when the `def` runs, and keeps that one object. With `def add(item, bag=[]): bag.append(item); return bag`, the first `add(1)` gives `[1]` and the second `add(2)` gives `[1, 2]`: both calls used the same list. Use `None` and make a fresh list inside: `def add(item, bag=None):` then `if bag is None: bag = []`.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Only undefined uses the default',
          md: '`greet("Asha", undefined)` says "Hello, Asha!", but `greet("Asha", null)` says "null, Asha!": null is a value that was passed, so the default is not used. Unlike Python, the default is worked out fresh at every call, so `function add(item, bag = [])` gets a new list each time.',
        },
      ],
    },
    { t: 'check', ids: ['fn-dflt-out', 'fn-dflt-order', 'fn-dflt-mutable', 'fn-dflt-java'] },
  ],
}
