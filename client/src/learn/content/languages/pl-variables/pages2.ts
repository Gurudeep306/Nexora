import type { Page } from '@/learn/types'
import { prog } from './pages1'

/*
 * Variables, values and types — pages 3 to 5: types, constants and names.
 */

export const types: Page = {
  id: 'types',
  title: 'Every value has a type',
  summary: 'What a type decides, static and dynamic typing, and letting the compiler work out the type for you.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `Inside the machine every value is just bits. The bits \`01000001\` could be the number 65 or the letter A. The **type** is what tells the program how to read the bits, and so:

- **how many bytes** the box needs,
- **which values** fit in it (an 8-bit signed number holds −128 to 127, nothing more),
- **which operations** make sense (you can multiply two numbers, not two names).

Every language has whole numbers, numbers with a fraction, true/false, and text. They differ in the names, the sizes, and *when* types are checked.`,
    },
    {
      t: 'lab',
      title: 'Four kinds of value',
      code: {
        c: prog`
#include <stdio.h>
#include <stdbool.h>   // gives C the names bool, true and false

int main(void) {
    int count = 42;          // whole number
    double price = 99.5;     // number with a fraction
    char grade = 'A';        // one character (really a small number: 65)
    bool passed = true;      // true or false
    printf("%d %.1f %c %d\n", count, price, grade, passed);
    // sizeof gives a type's size in bytes (%zu prints that size)
    printf("bytes: int %zu, double %zu, char %zu, bool %zu\n",
           sizeof count, sizeof price, sizeof grade, sizeof passed);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int count = 42;          // whole number
    double price = 99.5;     // number with a fraction
    char grade = 'A';        // one character
    bool passed = true;      // true or false
    std::cout << std::boolalpha;   // print bools as true/false, not 1/0
    std::cout << count << " " << price << " " << grade << " " << passed << "\n";
    std::cout << "bytes: int " << sizeof count << ", double " << sizeof price
              << ", char " << sizeof grade << ", bool " << sizeof passed << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int count = 42;          // whole number, always 32 bits
        double price = 99.5;     // number with a fraction, 64 bits
        char grade = 'A';        // one UTF-16 code unit, 16 bits
        boolean passed = true;   // true or false
        System.out.println(count + " " + price + " " + grade + " " + passed);
        System.out.println("bytes: int " + Integer.BYTES + ", double " + Double.BYTES
                + ", char " + Character.BYTES);
    }
}
`,
        python: prog`
count = 42          # int: a whole number of any size
price = 99.5        # float: a number with a fraction
grade = "A"         # str: text (Python has no separate character type)
passed = True       # bool: True or False, with capitals
print(count, price, grade, passed)
# type() tells you the type of a value; __name__ is its short name
print(type(count).__name__, type(price).__name__, type(grade).__name__, type(passed).__name__)
`,
        js: prog`
let count = 42;         // number
let price = 99.5;       // also number: JavaScript has one type for both
let grade = "A";        // string (no separate character type)
let passed = true;      // boolean
console.log(count, price, grade, passed);
console.log(typeof count, typeof price, typeof grade, typeof passed);
`,
        go: prog`
package main

import "fmt"

func main() {
	count := 42    // int
	price := 99.5  // float64
	grade := 'A'   // rune: a Unicode code point, stored as int32
	passed := true // bool
	fmt.Printf("%d %.1f %c %t\n", count, price, grade, passed)
	// %T prints the type of a value
	fmt.Printf("%T %T %T %T\n", count, price, grade, passed)
}
`,
        rust: prog`
use std::mem::size_of_val;

fn main() {
    let count = 42; // i32 unless something says otherwise
    let price = 99.5; // f64
    let grade = 'A'; // char: any Unicode scalar value
    let passed = true; // bool
    println!("{count} {price} {grade} {passed}");
    println!(
        "bytes: i32 {}, f64 {}, char {}, bool {}",
        size_of_val(&count),
        size_of_val(&price),
        size_of_val(&grade),
        size_of_val(&passed)
    );
}
`,
      },
      out: {
        c: '42 99.5 A 1\nbytes: int 4, double 8, char 1, bool 1\n',
        cpp: '42 99.5 A true\nbytes: int 4, double 8, char 1, bool 1\n',
        java: '42 99.5 A true\nbytes: int 4, double 8, char 2\n',
        python: '42 99.5 A True\nint float str bool\n',
        js: '42 99.5 A true\nnumber number string boolean\n',
        go: '42 99.5 A true\nint float64 int32 bool\n',
        rust: '42 99.5 A true\nbytes: i32 4, f64 8, char 4, bool 1\n',
      },
      note: 'Sizes in C and C++ depend on the machine: the standard only promises minimums. These are the sizes on the 64-bit Linux machines that run your code here.',
    },
    {
      t: 'md',
      md: `Look at the character in each language: 1 byte in C and C++ (enough for ASCII), 2 bytes in Java (a UTF-16 unit), 4 bytes in Rust and Go (any Unicode character), and no character type at all in Python and JavaScript, where \`"A"\` is a string of length 1. *Characters and strings* explains why.

## When are types checked?

**Static typing** (C, C++, Java, Go, Rust): the *variable* has a type, fixed when it is declared, and the compiler checks every use before the program runs. A mistake is a compile error, with a line number:

\`\`\`text
Java:  error: incompatible types: String cannot be converted to int
Go:    cannot use "five" (untyped string constant) as int value in assignment
Rust:  error[E0308]: mismatched types ... expected integer, found \`&str\`
\`\`\`

**Dynamic typing** (Python, JavaScript): the *value* has a type, and a variable may hold a value of any type. Checks happen while the program runs, on the line that does something impossible:

\`\`\`text
Python:  TypeError: unsupported operand type(s) for +: 'int' and 'str'
\`\`\`

Neither is "better". Static types catch a whole class of mistakes before you run anything, and let the compiler make faster code. Dynamic types make small programs quicker to write. Large Python and JavaScript projects often add optional type checking (type hints with mypy, or TypeScript) to get some of both.`,
    },
    {
      t: 'only',
      langs: ['python', 'js'],
      blocks: [
        {
          t: 'lab',
          title: 'One name, values of different types',
          code: {
            python: prog`
x = 5
print(x, type(x).__name__)
x = "five"          # allowed: the name is simply tied to a str now
print(x, type(x).__name__)
`,
            js: prog`
let x = 5;
console.log(x, typeof x);
x = "five";         // allowed: x now holds a string
console.log(x, typeof x);
`,
          },
          out: { python: '5 int\nfive str\n', js: '5 number\nfive string\n' },
          note: 'Allowed, but a variable that changes its type halfway through a program is hard to read. Keep one kind of value per name.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'C and C++ convert silently',
          md: "Static does not mean strict. `int n = 2.5;` compiles in C and C++ and stores 2 (the fraction is dropped); `char c = 300;` stores a value that fits in a char. Compile with `-Wall -Wextra` (and `-Wconversion` when you want more) to be told. In C++, brace initialisation `int n{2.5};` turns the silent loss into an error.",
        },
      ],
    },
    {
      t: 'md',
      md: `## Let the compiler work out the type

Writing the type on every line can be noise when the value already makes it obvious. Most statically typed languages can **infer** the type from the initial value. The variable is still statically typed; you just did not have to spell it out.`,
    },
    {
      t: 'only',
      langs: ['cpp', 'java', 'go', 'rust'],
      blocks: [
        {
          t: 'lab',
          title: 'Inferred types',
          code: {
            cpp: prog`
#include <iostream>

int main() {
    auto items = 10;          // int
    auto rate = 2.5;          // double
    auto total = items * rate;   // int * double gives double
    std::cout << total << "\n";
}
`,
            java: prog`
public class Main {
    public static void main(String[] args) {
        var items = 10;           // int (var works for local variables, Java 10 and later)
        var rate = 2.5;           // double
        var total = items * rate; // int * double gives double
        System.out.println(total);
    }
}
`,
            go: prog`
package main

import "fmt"

func main() {
	items := 10   // int
	rate := 2.5   // float64
	total := float64(items) * rate // Go never mixes int and float64 by itself
	fmt.Println(total)
}
`,
            rust: prog`
fn main() {
    let items = 10; // i32 by default
    let rate = 2.5; // f64 by default
    let total = items as f64 * rate; // Rust never converts silently: "as f64" says so
    println!("{total}");
}
`,
          },
          out: { cpp: '25\n', java: '25.0\n', go: '25\n', rust: '25\n' },
          note: 'The same value, 25.0, printed in each language\'s default style. Notice Go and Rust make you convert the int yourself.',
        },
      ],
    },
    {
      t: 'compare',
      title: 'Types and inference',
      rows: [
        { aspect: 'Checked', cells: { c: 'at compile time', cpp: 'at compile time', java: 'at compile time', python: 'at run time', js: 'at run time', go: 'at compile time', rust: 'at compile time' } },
        { aspect: 'Infer a local\'s type', cells: { c: 'no (C17; `auto` arrived in C23)', cpp: '`auto x = 1;`', java: '`var x = 1;`', python: 'nothing to infer: values carry types', js: 'nothing to infer: values carry types', go: '`x := 1`', rust: '`let x = 1;`' } },
        { aspect: 'Mixing int and fraction', cells: { c: 'int is converted to double', cpp: 'int is converted to double', java: 'int is converted to double', python: 'int becomes float', js: 'one number type', go: 'compile error: convert yourself', rust: 'compile error: convert with `as`' } },
        { aspect: 'Type of `\'A\'`', cells: { c: '`int` (stored in a `char`)', cpp: '`char`, 1 byte', java: '`char`, 2 bytes', python: '`str` (single or double quotes)', js: '`string` (single or double quotes)', go: '`rune` (int32), 4 bytes', rust: '`char`, 4 bytes' } },
      ],
    },
    { t: 'check', ids: ['pv-types-static', 'pv-types-java-char', 'pv-types-go-rune', 'pv-types-js'] },
  ],
}

export const constants: Page = {
  id: 'constants',
  title: 'Constants: values that never change',
  summary: 'Marking a value as fixed in each language, what the compiler says when you try to change it, and what "fixed" really covers.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Some values must never change while a program runs: the number of seconds in a minute, the pass mark, the maximum size of a list. Writing them as **named constants** does two jobs:

1. **The name explains the number.** \`if (marks >= PASS_MARK)\` says why; \`if (marks >= 33)\` makes the reader guess.
2. **The language guards it.** If some line tries to change it by mistake, the compiler (or the interpreter) stops you.

And if the pass mark ever changes, you change it in one place.`,
    },
    {
      t: 'lab',
      title: 'Seconds in a week',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    const int SECONDS_PER_MINUTE = 60;   // const: may not be assigned again
    const int MINUTES_PER_HOUR = 60;
    const int HOURS_PER_DAY = 24;
    const int SECONDS_PER_DAY = SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY;
    printf("Seconds in a day: %d\n", SECONDS_PER_DAY);
    printf("Seconds in a week: %d\n", 7 * SECONDS_PER_DAY);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    constexpr int seconds_per_minute = 60;   // constexpr: worked out at compile time
    constexpr int minutes_per_hour = 60;
    constexpr int hours_per_day = 24;
    constexpr int seconds_per_day = seconds_per_minute * minutes_per_hour * hours_per_day;
    std::cout << "Seconds in a day: " << seconds_per_day << "\n";
    std::cout << "Seconds in a week: " << 7 * seconds_per_day << "\n";
}
`,
        java: prog`
public class Main {
    // static final: one value for the whole class, never reassigned
    static final int SECONDS_PER_MINUTE = 60;
    static final int MINUTES_PER_HOUR = 60;
    static final int HOURS_PER_DAY = 24;
    static final int SECONDS_PER_DAY = SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY;

    public static void main(String[] args) {
        System.out.println("Seconds in a day: " + SECONDS_PER_DAY);
        System.out.println("Seconds in a week: " + 7 * SECONDS_PER_DAY);
    }
}
`,
        python: prog`
# Capital letters say "constant" to every Python programmer.
# The language itself does not stop you changing them.
SECONDS_PER_MINUTE = 60
MINUTES_PER_HOUR = 60
HOURS_PER_DAY = 24
SECONDS_PER_DAY = SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY

print("Seconds in a day:", SECONDS_PER_DAY)
print("Seconds in a week:", 7 * SECONDS_PER_DAY)
`,
        js: prog`
const SECONDS_PER_MINUTE = 60;   // const: may not be reassigned
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const SECONDS_PER_DAY = SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY;

console.log("Seconds in a day:", SECONDS_PER_DAY);
console.log("Seconds in a week:", 7 * SECONDS_PER_DAY);
`,
        go: prog`
package main

import "fmt"

// const values are fixed when the program is compiled
const (
	secondsPerMinute = 60
	minutesPerHour   = 60
	hoursPerDay      = 24
	secondsPerDay    = secondsPerMinute * minutesPerHour * hoursPerDay
)

func main() {
	fmt.Println("Seconds in a day:", secondsPerDay)
	fmt.Println("Seconds in a week:", 7*secondsPerDay)
}
`,
        rust: prog`
// const needs its type written out, and is worked out at compile time
const SECONDS_PER_MINUTE: u32 = 60;
const MINUTES_PER_HOUR: u32 = 60;
const HOURS_PER_DAY: u32 = 24;
const SECONDS_PER_DAY: u32 = SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY;

fn main() {
    println!("Seconds in a day: {SECONDS_PER_DAY}");
    println!("Seconds in a week: {}", 7 * SECONDS_PER_DAY);
}
`,
      },
      out: {
        c: 'Seconds in a day: 86400\nSeconds in a week: 604800\n',
        cpp: 'Seconds in a day: 86400\nSeconds in a week: 604800\n',
        java: 'Seconds in a day: 86400\nSeconds in a week: 604800\n',
        python: 'Seconds in a day: 86400\nSeconds in a week: 604800\n',
        js: 'Seconds in a day: 86400\nSeconds in a week: 604800\n',
        go: 'Seconds in a day: 86400\nSeconds in a week: 604800\n',
        rust: 'Seconds in a day: 86400\nSeconds in a week: 604800\n',
      },
    },
    {
      t: 'md',
      md: `## Try to change one

Add a line such as \`SECONDS_PER_DAY = 1\` to the lab and run it. What each language says:

| Language | What happens |
|---|---|
| C | \`error: assignment of read-only variable 'SECONDS_PER_DAY'\` |
| C++ | \`error: assignment of read-only variable 'seconds_per_day'\` |
| Java | \`error: cannot assign a value to final variable SECONDS_PER_DAY\` |
| Python | Nothing: the name is simply tied to 1. Capitals are a promise between programmers, and tools such as mypy check \`typing.Final\`. |
| JavaScript | \`TypeError: Assignment to constant variable.\`, when that line runs |
| Go | \`cannot assign to secondsPerDay (neither addressable nor a map index expression)\` |
| Rust | \`error[E0070]: invalid left-hand side of assignment\` for a \`const\`; for a plain \`let\`, \`error[E0384]: cannot assign twice to immutable variable\` |`,
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'md',
          md: `### Rust: immutable is the default

In Rust *every* \`let\` is unchangeable unless you write \`mut\`, so most variables are already "constants" in the everyday sense. \`const\` is for something stronger: a value known when the program is compiled, usable anywhere (even outside functions), with its type written out. Use \`let\` for values worked out while running, \`const\` for fixed facts such as \`SECONDS_PER_DAY\`.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'md',
          md: `### const, constexpr and #define

- In C, \`const int N = 10;\` makes a read-only *variable*. Old C code uses \`#define N 10\`, which is plain text substitution done before compiling: no type, no scope, and surprises with expressions (\`#define TWO 1+1\` makes \`3 * TWO\` equal 4). Prefer \`const\` or an \`enum\`.
- In C++, \`constexpr\` asks the compiler to work the value out at compile time (so it can size an array, for example), and \`const\` means "not changed after initialisation". Prefer \`constexpr\` for fixed facts.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['js', 'java'],
      blocks: [
        {
          t: 'md',
          md: `### What "constant" covers

\`const\` in JavaScript and \`final\` in Java fix the **variable**, not the object it refers to. You cannot point the name at a different array, but you can change what is inside the array. Predict the output:`,
        },
        {
          t: 'lab',
          title: 'A constant name, a changeable object',
          code: {
            js: prog`
const marks = [90, 80];
marks.push(70);       // allowed: the array itself changes
console.log(marks);
// marks = [1, 2];    // not allowed: TypeError: Assignment to constant variable.
`,
            java: prog`
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        final int[] marks = {90, 80};
        marks[0] = 95;        // allowed: the array itself changes
        System.out.println(Arrays.toString(marks));
        // marks = new int[2];  // not allowed: cannot assign a value to final variable marks
    }
}
`,
          },
          out: { js: '[ 90, 80, 70 ]\n', java: '[95, 80]\n' },
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Make things constant by default',
      md: 'A value that cannot change is one less thing to keep in your head. Good practice in every language: declare with `const` / `final` / plain `let` (Rust) first, and loosen it only when the code really needs to change the value.',
    },
    {
      t: 'compare',
      title: 'Constants',
      rows: [
        { aspect: 'Keyword', cells: { c: '`const` (or `#define`, `enum`)', cpp: '`constexpr`, `const`', java: '`final` (`static final` for class constants)', python: 'none: UPPER_CASE by convention', js: '`const`', go: '`const`', rust: '`const`; plain `let` is already unchangeable' } },
        { aspect: 'Checked', cells: { c: 'at compile time', cpp: 'at compile time', java: 'at compile time', python: 'not at all (type checkers can, with `Final`)', js: 'at run time, when the assignment runs', go: 'at compile time', rust: 'at compile time' } },
        { aspect: 'Fixes the object too?', cells: { c: 'yes, for the value in the box', cpp: 'yes (`const` objects allow only `const` methods)', java: 'no, only the reference', python: 'no', js: 'no, only the binding', go: 'constants are only numbers, strings and booleans', rust: 'yes: no `mut`, no change through it' } },
      ],
    },
    { t: 'check', ids: ['pv-const-js-push', 'pv-const-python', 'pv-const-why', 'pv-const-define'] },
  ],
}

export const names: Page = {
  id: 'names',
  title: 'Good names',
  summary: 'The rules every compiler enforces, the style each language expects, and names that make code read like an explanation.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A name is read far more often than it is written. \`t\` tells the reader nothing; \`total_marks\` tells them what the box holds. Two kinds of rules apply.

**Rules the compiler enforces** (the same idea everywhere):

- Letters, digits and \`_\` only (JavaScript and Java also allow \`$\`).
- Not starting with a digit: \`2nd\` is not a name, \`second\` is.
- Not a **keyword** of the language: \`int\`, \`class\`, \`for\`, \`def\`, \`let\`, \`func\`, \`fn\`…
- **Case-sensitive** in all seven languages: \`total\`, \`Total\` and \`TOTAL\` are three different names.

**Style the community expects**: not enforced (except a warning in Rust and one rule in Go), but every experienced reader expects it, and code reviews check it.`,
    },
    {
      t: 'lab',
      title: 'Names that explain',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int maths_marks = 80;      // C style: lower_case_with_underscores
    int physics_marks = 90;
    int total_marks = maths_marks + physics_marks;
    int subject_count = 2;
    printf("Average: %d\n", total_marks / subject_count);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int maths_marks = 80;      // the standard library uses snake_case; so do many projects
    int physics_marks = 90;
    int total_marks = maths_marks + physics_marks;
    int subject_count = 2;
    std::cout << "Average: " << total_marks / subject_count << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int mathsMarks = 80;       // Java style: camelCase for variables
        int physicsMarks = 90;
        int totalMarks = mathsMarks + physicsMarks;
        int subjectCount = 2;
        System.out.println("Average: " + totalMarks / subjectCount);
    }
}
`,
        python: prog`
maths_marks = 80          # Python style (PEP 8): snake_case
physics_marks = 90
total_marks = maths_marks + physics_marks
subject_count = 2
print("Average:", total_marks // subject_count)   # // divides and drops the fraction
`,
        js: prog`
let mathsMarks = 80;          // JavaScript style: camelCase
let physicsMarks = 90;
let totalMarks = mathsMarks + physicsMarks;
let subjectCount = 2;
console.log("Average:", totalMarks / subjectCount);
`,
        go: prog`
package main

import "fmt"

func main() {
	mathsMarks := 80 // Go style: mixedCaps, never underscores
	physicsMarks := 90
	totalMarks := mathsMarks + physicsMarks
	subjectCount := 2
	fmt.Println("Average:", totalMarks/subjectCount)
}
`,
        rust: prog`
fn main() {
    let maths_marks = 80; // Rust style: snake_case (the compiler warns otherwise)
    let physics_marks = 90;
    let total_marks = maths_marks + physics_marks;
    let subject_count = 2;
    println!("Average: {}", total_marks / subject_count);
}
`,
      },
      out: {
        c: 'Average: 85\n',
        cpp: 'Average: 85\n',
        java: 'Average: 85\n',
        python: 'Average: 85\n',
        js: 'Average: 85\n',
        go: 'Average: 85\n',
        rust: 'Average: 85\n',
      },
      note: 'Each program divides two whole numbers. Python uses // for that; a single / would print 85.0. Numbers and arithmetic explains why.',
    },
    {
      t: 'compare',
      title: 'Naming style',
      rows: [
        { aspect: 'Variables', cells: { c: '`total_marks`', cpp: '`total_marks` (some projects use `totalMarks`)', java: '`totalMarks`', python: '`total_marks`', js: '`totalMarks`', go: '`totalMarks`', rust: '`total_marks`' } },
        { aspect: 'Constants', cells: { c: '`MAX_SIZE`', cpp: '`max_size` or `kMaxSize` (project style)', java: '`MAX_SIZE`', python: '`MAX_SIZE`', js: '`MAX_SIZE`', go: '`maxSize` (or `MaxSize` to export it)', rust: '`MAX_SIZE`' } },
        { aspect: 'Types', cells: { c: '`struct student`', cpp: '`Student`', java: '`Student`', python: '`Student`', js: '`Student`', go: '`Student`', rust: '`Student`' } },
        { aspect: 'Who says so', cells: { c: 'K&R and most C code', cpp: 'the C++ Core Guidelines (NL rules)', java: 'Oracle\'s Java conventions', python: 'PEP 8', js: 'MDN and most style guides', go: 'Effective Go; gofmt formats the rest', rust: 'the Rust API guidelines; the compiler warns' } },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'In Go, the first letter is a rule',
          md: 'A name declared at package level that starts with a capital letter (`MaxSize`) is **exported**: other packages can use it. A lower-case one (`maxSize`) is private to its package. That is the only visibility rule Go has, so the first letter of a name carries meaning.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'md',
          md: `### Shadowing: the same name, a new variable

Rust lets you declare a new variable with the name of an old one. The new one **shadows** the old from that line on. It is a new box, so it may even have a different type. A common use is converting a value and keeping its name:`,
        },
        {
          t: 'lab',
          title: 'Shadowing',
          code: {
            rust: prog`
fn main() {
    let input = "42"; // text, as it might arrive from the keyboard
    let input: i32 = input.parse().unwrap(); // a new variable named input, now a number
    println!("{}", input + 1);
}
`,
          },
          out: { rust: '43\n' },
          note: 'Shadowing is not mutation: the first input was never changed, and it needed no mut.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'How long should a name be?',
      md: 'As long as its reach. A loop counter used in two lines can be `i`. A value used across a whole function deserves a full name (`remaining_seats`). Avoid abbreviations nobody else knows (`rmnSts`), and names that differ by one letter (`total` and `totals`) in the same place.',
    },
    { t: 'check', ids: ['pv-names-valid', 'pv-names-case', 'pv-names-style', 'pv-names-rust-shadow'] },
  ],
}
