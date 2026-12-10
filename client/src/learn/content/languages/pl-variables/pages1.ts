import type { Page } from '@/learn/types'

/*
 * Variables, values and types — pages 1 and 2: what a variable is, and how
 * each language declares, assigns and reads one. Every lab is checked by
 * scripts/languages/verify.mjs (each program is compiled, run and its output
 * compared byte for byte).
 */

/** A program written as it appears in the editor: backslashes stay as typed, the first newline goes. */
export const prog = (s: TemplateStringsArray) => String.raw(s).replace(/^\n/, '')

export const idea: Page = {
  id: 'idea',
  title: 'A variable is a named box',
  summary: 'Why programs need variables, what the machine does when you make one, and what = really means.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A program has to **remember** things while it runs: a student's marks, how many tickets are left, the name someone typed. A **variable** is how it remembers: a name you choose, tied to a place in memory that holds a value.

Think of the lockers at a railway station. Every locker has a number painted on it (its address), and you can stick your own name tag on one. "Put my bag in Ravi's locker" is easier to say than "put it in locker 1004". A variable is that name tag: you say \`age\`, and the machine knows which bytes of memory you mean.

## What the machine does

Memory is one long row of numbered bytes. When a program in C, C++, Java, Go or Rust says \`int age = 19\`, three things happen:

1. **A box is set aside.** An \`int\` needs 4 bytes, so 4 bytes at some free address (say 1000 to 1003) now belong to \`age\`.
2. **The name is tied to that address.** From now on, \`age\` in the code means "the box at 1000".
3. **The value is written in.** The bits for 19 are stored in those 4 bytes.

Run the animation and watch each box. Change the starting age and run it again.`,
    },
    { t: 'viz', algo: 'pl-var-boxes', caption: 'Each declaration takes its own box; = writes into a box; copying makes a second box with the same value.' },
    {
      t: 'md',
      md: `Two things to take from it:

- **\`=\` means "store", not "is equal to".** \`age = age + 1\` is nonsense in maths, but in a program it is an instruction: read the box, add one, write the result back into the same box. The old value is gone.
- **Assignment copies the value at that moment.** \`copy = age\` puts the *current* value of \`age\` into \`copy\`'s own box. Changing \`age\` later does not touch \`copy\`. The two names are not linked.

Here it is as a real program. Before you press Run, say what it will print.`,
    },
    {
      t: 'lab',
      title: 'Your first variables',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int age = 19;                 // a box for a whole number, holding 19
    printf("Age: %d\n", age);     // %d is replaced by the int's value
    age = age + 1;                // read 19, add 1, store 20 in the same box
    printf("Next year: %d\n", age);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int age = 19;                 // a box for a whole number, holding 19
    std::cout << "Age: " << age << "\n";
    age = age + 1;                // read 19, add 1, store 20 in the same box
    std::cout << "Next year: " << age << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int age = 19;             // a box for a whole number, holding 19
        System.out.println("Age: " + age);
        age = age + 1;            // read 19, add 1, store 20 in the same box
        System.out.println("Next year: " + age);
    }
}
`,
        python: prog`
age = 19                  # the name age now refers to the value 19
print("Age:", age)        # print puts a space between its arguments
age = age + 1             # work out 19 + 1, then tie age to 20
print("Next year:", age)
`,
        js: prog`
let age = 19;                 // let makes a variable you may change later
console.log("Age:", age);     // console.log puts a space between its arguments
age = age + 1;                // read 19, add 1, store 20
console.log("Next year:", age);
`,
        go: prog`
package main

import "fmt"

func main() {
	age := 19 // := declares age and gives it 19; Go works out the type (int)
	fmt.Println("Age:", age)
	age = age + 1 // plain = changes a variable that already exists
	fmt.Println("Next year:", age)
}
`,
        rust: prog`
fn main() {
    let mut age = 19; // mut: this variable may change (Rust's default is "never")
    println!("Age: {age}"); // {age} is replaced by the value of age
    age = age + 1;
    println!("Next year: {age}");
}
`,
      },
      out: {
        c: 'Age: 19\nNext year: 20\n',
        cpp: 'Age: 19\nNext year: 20\n',
        java: 'Age: 19\nNext year: 20\n',
        python: 'Age: 19\nNext year: 20\n',
        js: 'Age: 19\nNext year: 20\n',
        go: 'Age: 19\nNext year: 20\n',
        rust: 'Age: 19\nNext year: 20\n',
      },
      note: 'Every language reads the right side first, then stores the result on the left.',
    },
    {
      t: 'md',
      md: `Now the copy from the animation. Predict both numbers, then run it.`,
    },
    {
      t: 'lab',
      title: 'Copying a value does not link two names',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int age = 20;
    int copy = age;   // copy gets its own box, holding 20
    age = 30;         // only age's box changes
    printf("age = %d, copy = %d\n", age, copy);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int age = 20;
    int copy = age;   // copy gets its own box, holding 20
    age = 30;         // only age's box changes
    std::cout << "age = " << age << ", copy = " << copy << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int age = 20;
        int copy = age;   // copy gets its own box, holding 20
        age = 30;         // only age's box changes
        System.out.println("age = " + age + ", copy = " + copy);
    }
}
`,
        python: prog`
age = 20
copy = age        # copy is tied to the same 20 as age
age = 30          # age is tied to a new value; copy stays on 20
print(f"age = {age}, copy = {copy}")   # an f-string fills in {age} and {copy}
`,
        js: prog`
let age = 20;
let copy = age;   // a number is copied by value
age = 30;
console.log("age = " + age + ", copy = " + copy);
`,
        go: prog`
package main

import "fmt"

func main() {
	age := 20
	copy := age // copy gets its own int, holding 20
	age = 30
	fmt.Printf("age = %d, copy = %d\n", age, copy)
}
`,
        rust: prog`
fn main() {
    let mut age = 20;
    let copy = age; // an i32 is copied, so age is still usable
    age = 30;
    println!("age = {age}, copy = {copy}");
}
`,
      },
      out: {
        c: 'age = 30, copy = 20\n',
        cpp: 'age = 30, copy = 20\n',
        java: 'age = 30, copy = 20\n',
        python: 'age = 30, copy = 20\n',
        js: 'age = 30, copy = 20\n',
        go: 'age = 30, copy = 20\n',
        rust: 'age = 30, copy = 20\n',
      },
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'md',
          md: `## Python's variables are name tags, not boxes

The boxes picture is how C, C++, Go and Rust work, and how Java works for its basic types. Python works differently, and knowing how saves you real bugs later.

In Python **every value is an object** somewhere in memory, and a variable is only a **name tied to an object**. \`age = 19\` makes an int object holding 19 and ties the name \`age\` to it. \`copy = age\` makes no new object at all: it ties a second name to the *same* object.

Then why did \`copy\` stay at 20 in the lab? Because an int object can **never change** (it is *immutable*). \`age = 30\` cannot alter the object; it ties \`age\` to a different object, and \`copy\` stays where it was. Watch the names move:`,
        },
        { t: 'viz', algo: 'pl-var-names', caption: 'Assignment ties a name to an object. Only the name on the left moves.' },
        {
          t: 'md',
          md: `For numbers, strings and tuples (all immutable) the two pictures give the same results. They differ for objects that *can* change, such as lists: two names tied to one list both see a change made through either name. You will meet that in *Passing values and references*.`,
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
          title: 'Numbers and strings are copied; objects are shared',
          md: 'In JavaScript, numbers, strings and booleans are *primitive values*: `let copy = age` copies the value, exactly as in the lab. Objects and arrays are different: assigning one copies a *reference* to the same object, so a change through one name shows through the other. You will meet that in *Passing values and references*.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['java'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Primitives are boxes; objects are reached through references',
          md: "Java's eight primitive types (`int`, `long`, `double`, `boolean`, `char`, `byte`, `short`, `float`) live in the variable's own box, exactly as drawn. A variable of any other type (`String`, an array, your own class) holds a *reference* to an object elsewhere, and copying it copies the reference. *Passing values and references* shows what that means.",
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: '= is not ==',
      md: 'One `=` stores a value; two `==` compare two values. In C, C++ and JavaScript, `if (age = 18)` runs: it stores 18 in `age`, and the test is always true. With warnings on (`-Wall`), GCC suggests parentheses around the assignment, which is its way of asking whether you meant `==`. Java, Go and Rust refuse to compile it, and Python stops with a SyntaxError that asks "Maybe you meant \'==\' or \':=\'".',
    },
    { t: 'check', ids: ['pv-idea-print', 'pv-idea-copy', 'pv-idea-assign', 'pv-idea-python'] },
    {
      t: 'md',
      md: `## Sources

Read for this topic and explained here in our own words and examples:

- Kernighan & Ritchie, *The C Programming Language* (2e), ch. 1.2 and 2.1–2.4 (variables, types and declarations).
- K. N. King, *C Programming: A Modern Approach* (2e), ch. 2.4 (variables and assignment).
- Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective* (3e), ch. 2.1 (memory as an array of bytes, addresses).
- Stroustrup, *A Tour of C++* (3e), ch. 1.4–1.6 (types, variables, initialisation, constants).
- Horstmann, *Core Java* (12e), vol. I, ch. 3.3–3.4 (data types, variables and constants).
- Ramalho, *Fluent Python* (2e), ch. 6 ("Variables are not boxes").
- Haverbeke, *Eloquent JavaScript* (4e), ch. 1–2 (values, bindings).
- Donovan & Kernighan, *The Go Programming Language*, ch. 2.3–2.5 (variables, assignment, type declarations).
- Klabnik & Nichols, *The Rust Programming Language*, ch. 3.1 (variables and mutability, constants, shadowing).
- Official: the C17 standard (N2176 draft, 6.2 and 6.7), cppreference "Declarations", the Java Language Specification §4.12 (variables) and §16 (definite assignment), the Python Language Reference §4.2 (naming and binding), MDN "let" and "const", the Go specification ("Variable declarations", "The zero value"), the Rust Reference ("let statements").`,
    },
  ],
}

export const declare: Page = {
  id: 'declare',
  title: 'Declaring, assigning and reading',
  summary: 'The parts of a declaration in each language, what an unset variable holds, and swapping two values.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `Every language lets you do three things with a variable. The words matter because compilers use them in their error messages:

- **Declare** it: say the name exists (and, in many languages, its type).
- **Initialise** it: give it its first value, usually in the same line.
- **Assign** to it: replace the value later.

Reading it is the fourth thing: wherever the name appears on the right side of \`=\` or inside an expression, the machine fetches the value.`,
    },
    {
      t: 'lab',
      title: 'Declare, assign, read',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int score = 0;        // declare and initialise
    score = score + 10;   // assign: read 0, store 10
    score += 5;           // the same as score = score + 5
    int bonus;            // declared, but holds no value yet
    bonus = 3;            // its first value
    printf("score = %d, bonus = %d, total = %d\n", score, bonus, score + bonus);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int score = 0;        // declare and initialise
    score = score + 10;   // assign: read 0, store 10
    score += 5;           // the same as score = score + 5
    int bonus;            // declared, but holds no value yet
    bonus = 3;            // its first value
    std::cout << "score = " << score << ", bonus = " << bonus
              << ", total = " << score + bonus << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int score = 0;        // declare and initialise
        score = score + 10;   // assign: read 0, store 10
        score += 5;           // the same as score = score + 5
        int bonus;            // declared; Java will not let you read it yet
        bonus = 3;            // its first value
        System.out.println("score = " + score + ", bonus = " + bonus + ", total = " + (score + bonus));
    }
}
`,
        python: prog`
score = 0            # the first assignment creates the variable
score = score + 10
score += 5           # the same as score = score + 5
bonus = 3            # Python has no "declare without a value"
print(f"score = {score}, bonus = {bonus}, total = {score + bonus}")
`,
        js: prog`
let score = 0;        // declare and initialise
score = score + 10;   // assign: read 0, store 10
score += 5;           // the same as score = score + 5
let bonus;            // declared; holds undefined until assigned
bonus = 3;
console.log("score = " + score + ", bonus = " + bonus + ", total = " + (score + bonus));
`,
        go: prog`
package main

import "fmt"

func main() {
	score := 0          // declare and initialise (type int is inferred)
	score = score + 10  // assign: read 0, store 10
	score += 5          // the same as score = score + 5
	var bonus int       // declared with no value: Go gives it the zero value, 0
	bonus = 3
	fmt.Printf("score = %d, bonus = %d, total = %d\n", score, bonus, score+bonus)
}
`,
        rust: prog`
fn main() {
    let mut score = 0; // mut, because we change it below
    score = score + 10;
    score += 5; // the same as score = score + 5
    let bonus; // declared now, given its one value below (no mut needed)
    bonus = 3;
    println!("score = {score}, bonus = {bonus}, total = {}", score + bonus);
}
`,
      },
      out: {
        c: 'score = 15, bonus = 3, total = 18\n',
        cpp: 'score = 15, bonus = 3, total = 18\n',
        java: 'score = 15, bonus = 3, total = 18\n',
        python: 'score = 15, bonus = 3, total = 18\n',
        js: 'score = 15, bonus = 3, total = 18\n',
        go: 'score = 15, bonus = 3, total = 18\n',
        rust: 'score = 15, bonus = 3, total = 18\n',
      },
    },
    { t: 'md', md: `## The line, part by part` },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java'],
      blocks: [
        {
          t: 'md',
          md: `\`int score = 0;\`

| Part | What it is |
|---|---|
| \`int\` | The **type**: a whole number. It fixes the box's size (4 bytes for \`int\` on the machines we run on) and what you may do with it. |
| \`score\` | The **name** (an *identifier*). Letters, digits and \`_\`, not starting with a digit. |
| \`= 0\` | The **initialiser**: the first value. Optional, but see "What an unset variable holds" below. |
| \`;\` | Ends the statement. Forgetting it is the most common first compile error. |

You can declare several at once, \`int a = 1, b = 2;\`, but one per line is easier to read and to comment.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'md',
          md: `C++ also accepts **brace initialisation**, \`int score{0};\`. It does the same here, but it refuses to lose information: \`int n{2.5};\` is a compile error ("narrowing conversion"), while \`int n = 2.5;\` silently stores 2. Modern C++ guides (the C++ Core Guidelines, ES.23) prefer the braces for that reason.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'md',
          md: `\`score = 0\`

| Part | What it is |
|---|---|
| \`score\` | The **name**. Letters, digits and \`_\`, not starting with a digit. |
| \`=\` | **Binds** the name to the value on the right. The first binding creates the variable; there is no separate declaration. |
| \`0\` | The **value**: an int object. Its type belongs to the value, not to the name. |

No type and no semicolon. The end of the line ends the statement.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'md',
          md: `\`let score = 0;\`

| Part | What it is |
|---|---|
| \`let\` | **Declares** a variable that may be reassigned, visible only inside its \`{ }\` block. \`const\` declares one that may not be reassigned. |
| \`score\` | The **name**. Letters, digits, \`_\` and \`$\`, not starting with a digit. |
| \`= 0\` | The **initialiser**. Without it the variable holds \`undefined\`. |
| \`;\` | Ends the statement. JavaScript inserts missing semicolons for you, but the rules for that have surprises; write them. |

You will see \`var\` in older code. It still works but is scoped to the whole function, not the block, which causes bugs that \`let\` cannot. Use \`let\` and \`const\`.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'md',
          md: `\`score := 0\` and \`var bonus int\`

| Part | What it is |
|---|---|
| \`:=\` | **Short declaration**: declare and initialise, with the type taken from the value. Only inside functions. |
| \`var bonus int\` | The **long form**: \`var\`, the name, then the type. Without a value the variable gets its type's **zero value**. |
| \`=\` | Plain assignment, for a variable that already exists. Using \`:=\` again on the same name in the same block is an error ("no new variables on left side of :="). |

Go also refuses to compile a program with a local variable that is never used ("declared and not used: x"). It is strict on purpose: an unused variable is usually a bug.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'md',
          md: `\`let mut score = 0;\`

| Part | What it is |
|---|---|
| \`let\` | **Declares** a variable (Rust calls it a *binding*). |
| \`mut\` | Allows it to change. Without \`mut\`, a second assignment is a compile error ("cannot assign twice to immutable variable"). |
| \`score\` | The **name**, in snake_case. |
| \`= 0\` | The value. The type is inferred: a plain whole number defaults to \`i32\`. Write \`let score: i64 = 0;\` to choose it. |
| \`;\` | Ends the statement. |

\`let bonus;\` followed later by \`bonus = 3;\` is allowed without \`mut\`: it is still assigned exactly once, and the compiler checks that it is assigned before it is read.`,
        },
      ],
    },
    {
      t: 'compare',
      title: 'Declaring a variable',
      rows: [
        { aspect: 'Declare with a value', cells: { c: '`int score = 0;`', cpp: '`int score = 0;` or `int score{0};`', java: '`int score = 0;`', python: '`score = 0`', js: '`let score = 0;`', go: '`score := 0` or `var score int = 0`', rust: '`let mut score = 0;`' } },
        { aspect: 'Declare without a value', cells: { c: '`int score;`', cpp: '`int score;`', java: '`int score;`', python: 'not possible: a name exists once it is bound', js: '`let score;`', go: '`var score int`', rust: '`let score;` (type inferred from the later assignment)' } },
        { aspect: 'Where the type lives', cells: { c: 'on the variable', cpp: 'on the variable', java: 'on the variable', python: 'on the value', js: 'on the value', go: 'on the variable', rust: 'on the variable' } },
        { aspect: 'Changeable by default?', cells: { c: 'yes (`const` to forbid)', cpp: 'yes (`const` to forbid)', java: 'yes (`final` to forbid)', python: 'yes (nothing forbids it)', js: 'with `let` yes, with `const` no', go: 'yes (`const` only for constants)', rust: 'no (`mut` to allow)' } },
      ],
    },
    {
      t: 'md',
      md: `## What an unset variable holds

What happens if you read a variable before giving it a value? Each language answers differently, and the answers say a lot about each language's design:

| Language | Reading a local variable that was never given a value |
|---|---|
| C, C++ | **Undefined behaviour.** The box holds whatever bits were there before; the program may print rubbish, a different value on each run, or be "optimised" in strange ways. GCC with \`-Wall\` warns: \`warning: 'score' is used uninitialized\`. |
| Java | **Compile error**: \`error: variable score might not have been initialized\`. The compiler proves every local is assigned before it is read. |
| Python | **NameError** when that line runs: \`NameError: name 'score' is not defined\`. |
| JavaScript | A \`let\` declared without a value holds \`undefined\`. Reading it *before* the \`let\` line runs throws \`ReferenceError: Cannot access 'score' before initialization\`. |
| Go | The **zero value**: \`0\` for numbers, \`""\` for strings, \`false\` for booleans, \`nil\` for pointers. Always defined. |
| Rust | **Compile error**: \`error[E0381]: used binding \`score\` isn't initialized\`. |`,
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'lab',
          title: 'Zero values',
          code: {
            go: prog`
package main

import "fmt"

func main() {
	var count int
	var price float64
	var name string
	var done bool
	// %q prints a string in quotes, so the empty string is visible
	fmt.Printf("%d %v %q %v\n", count, price, name, done)
}
`,
          },
          out: { go: '0 0 "" false\n' },
        },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'lab',
          title: 'Declared but not assigned',
          code: {
            js: prog`
let total;
console.log(total);          // undefined: declared, no value yet
console.log(typeof total);   // typeof tells you the kind of value
total = 42;
console.log(total);
`,
          },
          out: { js: 'undefined\nundefined\n42\n' },
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Give every variable a value when you declare it',
      md: 'In C and C++ an uninitialised local is a real bug that may pass every test on your machine and fail on the judge. The habit that prevents it in every language: declare a variable where you first know its value, and initialise it in the same line.',
    },
    {
      t: 'md',
      md: `## Swapping two values

A classic first puzzle: \`a\` holds 5 and \`b\` holds 9. Make \`a\` hold 9 and \`b\` hold 5. Try "a = b, then b = a" in your head first. Then run the animation once with the way set to \`no-temp\`, and once with \`temp\`.`,
    },
    { t: 'viz', algo: 'pl-var-swap', caption: 'Without a third box, the first assignment destroys a value that is still needed.' },
    {
      t: 'md',
      md: `The temporary variable is the general answer and works in every language. Several languages also have a shorter, idiomatic way, shown in the lab below.`,
    },
    {
      t: 'lab',
      title: 'Swapping two values',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int a = 5, b = 9;
    int temp = a;   // keep a's value safe
    a = b;
    b = temp;
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <utility>

int main() {
    int a = 5, b = 9;
    std::swap(a, b);   // the standard library's swap does the temp dance for you
    std::cout << "a = " << a << ", b = " << b << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int a = 5, b = 9;
        int temp = a;   // Java has no swap for two local variables
        a = b;
        b = temp;
        System.out.println("a = " + a + ", b = " + b);
    }
}
`,
        python: prog`
a, b = 5, 9
a, b = b, a     # the right side (9, 5) is worked out first, then unpacked
print(f"a = {a}, b = {b}")
`,
        js: prog`
let a = 5, b = 9;
[a, b] = [b, a];   // destructuring: build [9, 5], then unpack it
console.log("a = " + a + ", b = " + b);
`,
        go: prog`
package main

import "fmt"

func main() {
	a, b := 5, 9
	a, b = b, a // Go evaluates the whole right side before assigning
	fmt.Printf("a = %d, b = %d\n", a, b)
}
`,
        rust: prog`
fn main() {
    let (mut a, mut b) = (5, 9);
    (a, b) = (b, a); // build the pair (9, 5), then assign both parts
    println!("a = {a}, b = {b}");
}
`,
      },
      out: {
        c: 'a = 9, b = 5\n',
        cpp: 'a = 9, b = 5\n',
        java: 'a = 9, b = 5\n',
        python: 'a = 9, b = 5\n',
        js: 'a = 9, b = 5\n',
        go: 'a = 9, b = 5\n',
        rust: 'a = 9, b = 5\n',
      },
      note: 'The one-line swaps work because the right side is evaluated completely before anything on the left is changed.',
    },
    { t: 'check', ids: ['pv-dec-trace', 'pv-dec-unset', 'pv-dec-swap', 'pv-dec-plus-eq'] },
  ],
}
