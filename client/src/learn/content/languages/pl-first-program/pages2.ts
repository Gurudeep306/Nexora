import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Your first program — pages 3 to 5: printing, comments and layout, and the
 * first errors you will meet.
 */

const same = (s: string) => ({ c: s, cpp: s, java: s, python: s, js: s, go: s, rust: s })

export const printing: Page = {
  id: 'printing',
  title: 'Printing',
  summary: 'Printing text and values, staying on the same line, and the escape sequences for newlines, tabs and quotes.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Printing is how a program talks to you, and how judges such as this site's check your answer: they compare what your program prints with the expected output, **character for character**. A missing space or an extra blank line is a wrong answer. So it pays to know exactly what each print statement writes.

Every program has a **standard output** stream: a channel of characters that usually ends up in your terminal (or, on this site, in the output box). Each print call adds characters to the end of it.`,
    },
    {
      t: 'lab',
      title: 'Text and values together',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    // %s is replaced by a string, %d by a whole number, in order
    printf("%s scored %d marks\n", "Asha", 92);
    printf("Total: %d\n", 92 + 85);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << "Asha" << " scored " << 92 << " marks\n";
    std::cout << "Total: " << 92 + 85 << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        // + joins text; a number joined to text is turned into text
        System.out.println("Asha" + " scored " + 92 + " marks");
        System.out.println("Total: " + (92 + 85));
    }
}
`,
        python: prog`
print("Asha", "scored", 92, "marks")   # print puts one space between arguments
print("Total:", 92 + 85)
`,
        js: prog`
console.log("Asha", "scored", 92, "marks");   // one space between arguments
console.log("Total:", 92 + 85);
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Println("Asha", "scored", 92, "marks") // Println puts spaces between arguments
	fmt.Println("Total:", 92+85)
}
`,
        rust: prog`
fn main() {
    // each {} is replaced by the next value, in order
    println!("{} scored {} marks", "Asha", 92);
    println!("Total: {}", 92 + 85);
}
`,
      },
      out: same('Asha scored 92 marks\nTotal: 177\n'),
    },
    {
      t: 'only',
      langs: ['java'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Why the brackets around 92 + 85?',
          md: '`+` works left to right. `"Total: " + 92 + 85` first joins `"Total: "` and `92` into the text `"Total: 92"`, then joins `85`: it prints `Total: 9285`. The brackets make the addition happen first.',
        },
      ],
    },
    {
      t: 'md',
      md: `## Staying on the same line

Most print calls end with a **newline**, so the next output starts on a fresh line. Each language also has a way to print *without* one. Predict the output before you run it.`,
    },
    {
      t: 'lab',
      title: 'Three prints, one line',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    printf("Loading");    // printf adds nothing you did not write
    printf("...");
    printf("done\n");     // \n ends the line
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << "Loading";
    std::cout << "...";
    std::cout << "done\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.print("Loading");   // print: no newline
        System.out.print("...");
        System.out.println("done");    // println: newline at the end
    }
}
`,
        python: prog`
print("Loading", end="")   # end="" replaces the usual newline with nothing
print("...", end="")
print("done")
`,
        js: prog`
process.stdout.write("Loading");   // writes exactly this text (Node only)
process.stdout.write("...");
console.log("done");
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Print("Loading") // Print: no newline
	fmt.Print("...")
	fmt.Println("done")
}
`,
        rust: prog`
fn main() {
    print!("Loading"); // print!: no newline
    print!("...");
    println!("done");
}
`,
      },
      out: same('Loading...done\n'),
    },
    {
      t: 'md',
      md: `## Escape sequences

Some characters cannot be typed inside quotes directly: the newline itself, a tab, or a double quote (which would end the string). A **backslash** starts an *escape sequence* that stands for one such character. They are the same in all seven languages:

| You write | You get |
|---|---|
| \`\\n\` | a newline |
| \`\\t\` | a tab (jumps to the next tab stop, usually every 8 columns) |
| \`\\"\` | a double quote inside a double-quoted string |
| \`\\\\\` | one backslash |`,
    },
    {
      t: 'lab',
      title: 'Tabs, quotes and backslashes',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    printf("Name\tMarks\n");
    printf("Asha\t92\n");
    printf("She said \"well done\"\n");
    printf("Path: C:\\temp\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << "Name\tMarks\n";
    std::cout << "Asha\t92\n";
    std::cout << "She said \"well done\"\n";
    std::cout << "Path: C:\\temp\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Name\tMarks");
        System.out.println("Asha\t92");
        System.out.println("She said \"well done\"");
        System.out.println("Path: C:\\temp");
    }
}
`,
        python: prog`
print("Name\tMarks")
print("Asha\t92")
print('She said "well done"')   # or use single quotes, so " needs no escape
print("Path: C:\\temp")
`,
        js: prog`
console.log("Name\tMarks");
console.log("Asha\t92");
console.log('She said "well done"');   // single quotes work in JavaScript too
console.log("Path: C:\\temp");
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Println("Name\tMarks")
	fmt.Println("Asha\t92")
	fmt.Println("She said \"well done\"")
	fmt.Println("Path: C:\\temp") // or a raw string in backquotes, which has no escapes at all
}
`,
        rust: prog`
fn main() {
    println!("Name\tMarks");
    println!("Asha\t92");
    println!("She said \"well done\"");
    println!("Path: C:\\temp");
}
`,
      },
      out: same('Name\tMarks\nAsha\t92\nShe said "well done"\nPath: C:\\temp\n'),
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Braces in println!',
          md: 'Because `{}` marks a placeholder, a literal brace is written twice: `println!("{{x}}")` prints `{x}`. Rust also has raw strings, `r"C:\\temp"`, where backslashes are kept as typed.',
        },
      ],
    },
    {
      t: 'compare',
      title: 'Printing',
      rows: [
        { aspect: 'Print, then newline', cells: { c: '`printf("…\\n");` or `puts("…");`', cpp: '`std::cout << "…\\n";`', java: '`System.out.println("…");`', python: '`print("…")`', js: '`console.log("…");`', go: '`fmt.Println("…")`', rust: '`println!("…");`' } },
        { aspect: 'Print, no newline', cells: { c: '`printf("…");`', cpp: '`std::cout << "…";`', java: '`System.out.print("…");`', python: '`print("…", end="")`', js: '`process.stdout.write("…");` (Node)', go: '`fmt.Print("…")`', rust: '`print!("…");`' } },
        { aspect: 'Values inside text', cells: { c: '`printf("%d marks", m);`', cpp: '`std::cout << m << " marks";` or `std::format` (C++20)', java: '`String.format("%d marks", m)` or `+`', python: '`f"{m} marks"`', js: '`` `${m} marks` `` (template literal)', go: '`fmt.Printf("%d marks", m)`', rust: '`println!("{m} marks");`' } },
      ],
    },
    { t: 'check', ids: ['pf-print-java-plus', 'pf-print-end', 'pf-print-escape', 'pf-print-judge'] },
  ],
}

export const layout: Page = {
  id: 'layout',
  title: 'Comments, statements and layout',
  summary: 'Notes for human readers, how a program is split into statements and blocks, and why Python cares about spaces.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A **comment** is text the translator ignores completely. It is for the next person who reads the code, very often yourself a few weeks later. Good comments say **why** the code does something, not what it does: the code already says what.

A **statement** is one complete instruction: print this, store that. A **block** groups statements, for example the body of \`main\`. Languages mark the end of a statement and the edges of a block in different ways.`,
    },
    {
      t: 'lab',
      title: 'Comments in every language',
      code: {
        c: prog`
#include <stdio.h>

/* A block comment can span
   several lines. */
int main(void) {
    int length = 8;   // metres
    int width = 5;    // metres
    printf("Area: %d\n", length * width);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

/* A block comment can span
   several lines. */
int main() {
    int length = 8;   // metres
    int width = 5;    // metres
    std::cout << "Area: " << length * width << "\n";
}
`,
        java: prog`
public class Main {
    /* A block comment can span
       several lines. */
    public static void main(String[] args) {
        int length = 8;   // metres
        int width = 5;    // metres
        System.out.println("Area: " + length * width);
    }
}
`,
        python: prog`
# Python has only line comments; each line starts with #.
# A long note is several such lines.
length = 8   # metres
width = 5    # metres
print("Area:", length * width)
`,
        js: prog`
/* A block comment can span
   several lines. */
const length = 8;   // metres
const width = 5;    // metres
console.log("Area:", length * width);
`,
        go: prog`
package main

import "fmt"

/* A block comment can span
   several lines, but Go code mostly uses // lines. */
func main() {
	length := 8 // metres
	width := 5  // metres
	fmt.Println("Area:", length*width)
}
`,
        rust: prog`
/* A block comment can span
   several lines, but Rust code mostly uses // lines. */
fn main() {
    let length = 8; // metres
    let width = 5; // metres
    println!("Area: {}", length * width);
}
`,
      },
      out: same('Area: 40\n'),
    },
    {
      t: 'md',
      md: `**Documentation comments** are a special form that tools turn into reference pages: \`/** … */\` before a Java method (Javadoc) or a JavaScript function (JSDoc), \`///\` before a Rust item (rustdoc), a comment directly above a Go declaration (go doc), and a string as the first line of a Python function, a *docstring* (\`help()\` shows it). You will write them in *Defining and calling functions*.

## Statements and blocks

| | Ends a statement | Marks a block |
|---|---|---|
| C, C++, Java, Rust | \`;\` | \`{ }\` |
| JavaScript | \`;\` (inserted for you at many line ends, but write it) | \`{ }\` |
| Go | the end of the line (the compiler inserts \`;\`) | \`{ }\` |
| Python | the end of the line | **indentation**: the lines indented under a \`:\` |

In the brace languages, spaces and line breaks between parts do not change the meaning: the whole program could be on one line. People still lay code out with care, and each language has a standard formatter that does it for you: \`clang-format\` (C, C++), \`gofmt\` (Go, built in, and used by nearly all Go code), \`rustfmt\` (Rust, \`cargo fmt\`), \`black\` or \`ruff format\` (Python), Prettier (JavaScript).`,
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Spaces are part of Python\'s grammar',
          md: 'In Python the indentation *is* the block. A line indented when it should not be stops the program before it starts: `IndentationError: unexpected indent`. Use 4 spaces per level (PEP 8), and never mix tabs and spaces: Python 3 refuses ambiguous mixes with `TabError`.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Comment out, do not delete',
      md: 'While hunting a bug, put `//` (or `#`) in front of a line to switch it off without losing it. Most editors toggle this with Ctrl + / (⌘ + / on a Mac), including the editor on this page.',
    },
    { t: 'check', ids: ['pf-layout-why', 'pf-layout-python', 'pf-layout-syntax', 'pf-layout-block'] },
  ],
}

export const errors: Page = {
  id: 'errors',
  title: 'Your first errors',
  summary: 'The three kinds of mistake, what each language says about them, and how to read an error message.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `Every programmer sees errors every day; the skill is reading them. Mistakes come in three kinds, found at three different times:

1. **Compile-time errors** (syntax and type errors): the translator cannot understand the program, so nothing runs. A missing \`;\`, a missing quote, a misspelled name in a compiled language.
2. **Run-time errors**: the program starts, then hits something impossible on one line (dividing by zero, an index past the end of a list, a misspelled name in Python or JavaScript) and stops there.
3. **Logic errors**: the program runs to the end and prints the wrong answer. No message at all. These are the hardest, because only you know the answer is wrong.

## What each language says

These are the real messages from the compilers and runtimes this site uses.

**A missing semicolon or quote** (compile time):

\`\`\`text
C        hello.c:4:22: error: expected ';' before 'return'
C++      hello.cpp:4:27: error: expected ';' before '}' token
Java     Main.java:3: error: ';' expected
Rust     error: expected \`;\`, found \`println\`
Python   SyntaxError: unterminated string literal (detected at line 1)
JS       SyntaxError: Invalid or unexpected token
\`\`\`

Go has no semicolons to forget; its version of this mistake is a missing import: \`./hello.go:4:2: undefined: fmt\`.

**A misspelled name**:

\`\`\`text
C        warning: implicit declaration of function 'prinft'; did you mean 'printf'?
         then the linker: undefined reference to \`prinft'
Java     Main.java:3: error: cannot find symbol
Go       ./hello.go:6:6: undefined: fmt.Prinltn
Rust     error: cannot find macro \`printn\` in this scope
Python   NameError: name 'prnt' is not defined. Did you mean: 'print'?   (when that line runs)
JS       ReferenceError: consle is not defined                       (when that line runs)
\`\`\`

**Dividing by zero** (run time):

\`\`\`text
Java     Exception in thread "main" java.lang.ArithmeticException: / by zero
Python   ZeroDivisionError: division by zero
C        the program is killed: "Floating point exception" (undefined behaviour: no message is promised)
\`\`\`

## Reading an error message

Most messages follow one pattern: **file : line : column : kind : description**. \`hello.c:4:22: error: expected ';' before 'return'\` says: in \`hello.c\`, line 4, character 22, the compiler expected a \`;\` and found \`return\`. Notice the line number points at where the compiler *noticed* the problem, which is often the line **after** the real mistake: the semicolon is missing at the end of line 4's \`printf\`, but the compiler only knew when it met \`return\`.

Three habits:

- **Fix the first error first.** One missing bracket can produce twenty messages; the later ones are often echoes of the first.
- **Read the whole first message.** Modern compilers suggest the fix ("did you mean 'printf'?").
- **Change one thing, run again.**`,
    },
    {
      t: 'md',
      md: `## A logic error

This program means to print the average of two marks, 70 and 90. One line runs without any complaint and is still wrong. Predict both lines before running.`,
    },
    {
      t: 'lab',
      title: 'Wrong answer, no error message',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int a = 70, b = 90;
    printf("Wrong average: %d\n", a + b / 2);     // / happens before +
    printf("Right average: %d\n", (a + b) / 2);   // brackets first
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int a = 70, b = 90;
    std::cout << "Wrong average: " << a + b / 2 << "\n";     // / happens before +
    std::cout << "Right average: " << (a + b) / 2 << "\n";   // brackets first
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int a = 70, b = 90;
        System.out.println("Wrong average: " + (a + b / 2));     // / happens before +
        System.out.println("Right average: " + (a + b) / 2);     // brackets first
    }
}
`,
        python: prog`
a, b = 70, 90
print("Wrong average:", a + b // 2)     # // happens before +
print("Right average:", (a + b) // 2)   # brackets first
`,
        js: prog`
const a = 70, b = 90;
console.log("Wrong average:", a + b / 2);     // / happens before +
console.log("Right average:", (a + b) / 2);   // brackets first
`,
        go: prog`
package main

import "fmt"

func main() {
	a, b := 70, 90
	fmt.Println("Wrong average:", a+b/2)   // / happens before +
	fmt.Println("Right average:", (a+b)/2) // brackets first
}
`,
        rust: prog`
fn main() {
    let (a, b) = (70, 90);
    println!("Wrong average: {}", a + b / 2); // / happens before +
    println!("Right average: {}", (a + b) / 2); // brackets first
}
`,
      },
      out: same('Wrong average: 115\nRight average: 80\n'),
      note: 'Division binds tighter than addition, as in school maths, so a + b / 2 is 70 + 45. Testing with numbers whose answer you know is how logic errors are caught.',
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'Turn the warnings on',
          md: 'GCC and Clang print far more help when asked: compile with `-Wall -Wextra`. Many logic errors (an `=` where `==` was meant, a variable used before it has a value) are warnings, not errors, and are silent without these flags. Treat every warning as an error until you know why it is safe.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['python', 'js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Run every line at least once',
          md: 'Because Python and JavaScript find misspelled names only when a line runs, a typo inside an `if` that is rarely true can hide for months. Test each branch of your program, and use a checker (Pylance or mypy for Python, ESLint or TypeScript for JavaScript) that reads the whole file without running it.',
        },
      ],
    },
    { t: 'check', ids: ['pf-err-kinds', 'pf-err-line', 'pf-err-first', 'pf-err-python-when'] },
  ],
}
