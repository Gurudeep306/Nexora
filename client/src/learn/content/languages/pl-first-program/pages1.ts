import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Your first program — pages 1 and 2: how code runs, and the parts of a
 * program. Every lab is compiled, run and compared by
 * scripts/languages/verify.mjs.
 */

const HELLO = 'Hello, world!\n'

export const runs: Page = {
  id: 'runs',
  title: 'From text to a running program',
  summary: 'Why a computer cannot run what you type, and the two ways languages bridge the gap: compiling ahead of time and running on a virtual machine.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A processor (CPU) understands exactly one language: **machine code**, a few hundred simple instructions written as numbers ("add these two registers", "load 4 bytes from this address", "jump to instruction 812"). Nobody writes programs that way any more. We write **source code** in a programming language, because it is made for people: names instead of addresses, \`if\` and loops instead of jumps.

So something must translate. Think of a speech given in Hindi to an audience that only knows Japanese. You can translate the whole speech in advance and hand out printed copies (fast for the audience, but the translator works first). Or a translator can stand beside the speaker and translate sentence by sentence (nothing to prepare, but every talk is slower). Programming languages use both ideas:

- **Compiled ahead of time** (C, C++, Go, Rust): a **compiler** reads the whole program, checks it, and writes a machine-code file once. Running it later needs no translator.
- **Compiled to bytecode, run by a virtual machine** (Java, Python, JavaScript): the source is translated into **bytecode**, instructions for an imaginary machine, and a program called the **virtual machine** (or interpreter) carries them out. Java and JavaScript's virtual machines also compile the busiest parts to real machine code while the program runs (**just-in-time**, JIT).

Pick a language in the box and follow its path.`,
    },
    { t: 'viz', algo: 'pl-run-pipeline', caption: 'Ahead of time: one translation, then the CPU runs the result directly. Bytecode: a virtual machine stands between the program and the CPU.' },
    {
      t: 'md',
      md: `The difference is not only speed. It changes **when you find mistakes**. A compiler checks the whole program before anything runs, so a misspelled name in a line that rarely runs is still caught. Python and JavaScript check only the grammar up front; a misspelled name is found when its line is reached, possibly months later. Page 5 shows both kinds of error.

## Hello, world

Since Kernighan and Ritchie's C book (1978), the first program in every language prints one line. It is small on purpose: it tests that the whole chain (editor, translator, runtime, output) works, before you have to think about anything else.`,
    },
    {
      t: 'lab',
      title: 'Hello, world',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    printf("Hello, world!\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << "Hello, world!\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, world!");
    }
}
`,
        python: prog`
print("Hello, world!")
`,
        js: prog`
console.log("Hello, world!");
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Println("Hello, world!")
}
`,
        rust: prog`
fn main() {
    println!("Hello, world!");
}
`,
      },
      out: { c: HELLO, cpp: HELLO, java: HELLO, python: HELLO, js: HELLO, go: HELLO, rust: HELLO },
      note: 'Press Run: the site sends your program to the same compilers and runtimes listed in the table below, and shows what it printed.',
    },
    {
      t: 'compare',
      title: 'How each language runs',
      rows: [
        { aspect: 'Translated by', cells: { c: 'a compiler (gcc, clang, MSVC)', cpp: 'a compiler (g++, clang++, MSVC)', java: '`javac` to bytecode, then the JVM', python: 'CPython: bytecode, then its interpreter', js: 'an engine (V8 in Node and Chrome): bytecode, then JIT', go: 'the `go` tool\'s compiler', rust: '`rustc` (usually through `cargo`)' } },
        { aspect: 'Build and run', cells: { c: '`gcc -std=c17 hello.c -o hello` then `./hello`', cpp: '`g++ -std=c++20 hello.cpp -o hello` then `./hello`', java: '`javac Main.java` then `java Main`', python: '`python3 main.py`', js: '`node main.js`', go: '`go run hello.go` (or `go build`, then `./hello`)', rust: '`rustc main.rs` then `./main` (or `cargo run`)' } },
        { aspect: 'What you ship', cells: { c: 'a machine-code file for one kind of computer', cpp: 'a machine-code file for one kind of computer', java: '`.class` or `.jar` files that run wherever a JVM is installed', python: 'the source; the user needs Python', js: 'the source; the user needs Node or a browser', go: 'one machine-code file, with everything it needs inside', rust: 'a machine-code file for one kind of computer' } },
        { aspect: 'Mistakes found before running', cells: { c: 'grammar, names, types', cpp: 'grammar, names, types', java: 'grammar, names, types', python: 'grammar only', js: 'grammar only', go: 'grammar, names, types, unused variables and imports', rust: 'grammar, names, types, and memory-safety rules' } },
      ],
    },
    {
      t: 'callout',
      kind: 'note',
      title: '"Compiled" and "interpreted" describe tools, not languages',
      md: 'There are C interpreters and Python compilers (PyPy has a JIT; Cython turns Python into C). When people say "Python is interpreted", they mean its usual implementation, CPython. What *is* fixed by the language is how much the language lets a tool check before running: types written in the code let a compiler catch more.',
    },
    { t: 'check', ids: ['pf-runs-cpu', 'pf-runs-match', 'pf-runs-bytecode', 'pf-runs-when'] },
    {
      t: 'md',
      md: `## Sources

Read for this topic and explained here in our own words and examples:

- Kernighan & Ritchie, *The C Programming Language* (2e), ch. 1.1 (getting started) and ch. 7.1–7.2 (standard output, printf).
- Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective* (3e), ch. 1.1–1.4 (from source text to a running process).
- Nystrom, *Crafting Interpreters*, ch. 2 ("A map of the territory": compilers, interpreters, bytecode, JIT).
- Stroustrup, *A Tour of C++* (3e), ch. 1.2 (programs) and 1.3 (functions).
- Horstmann, *Core Java* (12e), vol. I, ch. 2 and 3.1 (the JDK, a simple Java program).
- Lutz, *Learning Python* (5e), ch. 2 (how Python runs programs, bytecode and the PVM).
- Haverbeke, *Eloquent JavaScript* (4e), introduction and ch. 2.
- Donovan & Kernighan, *The Go Programming Language*, ch. 1.1 (hello, world).
- Klabnik & Nichols, *The Rust Programming Language*, ch. 1.2–1.3 (hello, world, hello, cargo).
- Official: the C17 standard (N2176, 5.1.2.2 program startup), the Java Language Specification §12.1 (virtual machine start-up), the Python Language Reference §2 (lexical analysis) and the dis module docs, the V8 blog (Ignition and TurboFan), Go's "How to write Go code", the Rust Reference ("crates and source files").`,
    },
  ],
}

export const anatomy: Page = {
  id: 'anatomy',
  title: 'The parts of a program',
  summary: 'Where a program starts, what the lines around the print statement are for, and what each language requires.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Python and JavaScript run a file from its first line to its last. C, C++, Java, Go and Rust need to be told **where to start**: a function called \`main\`. When the program is run, the operating system (or the JVM) calls \`main\`, and when \`main\` finishes, the program ends.

Everything else in "Hello, world" is there to make that work: bringing in the printing code, and wrapping the statements in \`main\`. Here is a slightly longer program, a railway ticket, so there is more than one statement to see.`,
    },
    {
      t: 'lab',
      title: 'A ticket, line by line',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    printf("NexoraGuru Express\n");
    printf("From: Pune\n");
    printf("To: Mumbai\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << "NexoraGuru Express\n";
    std::cout << "From: Pune\n";
    std::cout << "To: Mumbai\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("NexoraGuru Express");
        System.out.println("From: Pune");
        System.out.println("To: Mumbai");
    }
}
`,
        python: prog`
print("NexoraGuru Express")
print("From: Pune")
print("To: Mumbai")
`,
        js: prog`
console.log("NexoraGuru Express");
console.log("From: Pune");
console.log("To: Mumbai");
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Println("NexoraGuru Express")
	fmt.Println("From: Pune")
	fmt.Println("To: Mumbai")
}
`,
        rust: prog`
fn main() {
    println!("NexoraGuru Express");
    println!("From: Pune");
    println!("To: Mumbai");
}
`,
      },
      out: {
        c: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
        cpp: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
        java: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
        python: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
        js: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
        go: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
        rust: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
      },
      note: 'Statements run one after another, top to bottom. Swap two lines and the ticket prints in the new order.',
    },
    { t: 'md', md: `## Each part, in your language` },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'md',
          md: `| Line | What it does |
|---|---|
| \`#include <stdio.h>\` | Pastes in the declarations of the standard input/output functions, including \`printf\`. Lines starting with \`#\` are handled by the *preprocessor* before compiling. |
| \`int main(void)\` | Defines the function where the program starts. \`int\`: it returns a whole number to the operating system. \`(void)\`: it takes no arguments. |
| \`{ … }\` | The function's **body**: the statements that run, in order. |
| \`printf("…\\n");\` | Calls \`printf\` with a string. \`\\n\` is the newline character: without it the next output continues on the same line. The \`;\` ends the statement. |
| \`return 0;\` | Ends \`main\` and gives the operating system the **exit status** 0, which means "success". Any other number means something went wrong. (C99 and later return 0 for you if \`main\` reaches its closing brace, but writing it is the usual style.) |`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'md',
          md: `| Line | What it does |
|---|---|
| \`#include <iostream>\` | Brings in the standard stream library: \`std::cout\` (output) and \`std::cin\` (input). |
| \`int main()\` | The function where the program starts; it returns an \`int\` exit status. |
| \`std::cout << "…\\n";\` | Sends the string to standard output. \`std::\` says \`cout\` lives in the standard library's *namespace*; \`<<\` means "send this to the stream", and you can chain several. |
| (no \`return\`) | In \`main\` only, reaching the closing brace returns 0 ("success") automatically. |

You will see \`using namespace std;\` in many examples, which lets you write \`cout\` instead of \`std::cout\`. It is fine in a tiny program, but it pulls every name of the standard library into yours, where they can clash with your own names; the C++ Core Guidelines (SF.7) forbid it at global scope in a header file. This course writes \`std::\` out.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['java'],
      blocks: [
        {
          t: 'md',
          md: `| Line | What it does |
|---|---|
| \`public class Main {\` | In Java every piece of code lives inside a **class**. A public class must be in a file with the same name, so this one is \`Main.java\`. |
| \`public static void main(String[] args)\` | The method the JVM calls first. \`public\`: callable from outside. \`static\`: belongs to the class, so no object is needed. \`void\`: returns nothing. \`String[] args\`: the words typed after \`java Main\` on the command line. |
| \`System.out.println("…");\` | \`System.out\` is the standard output stream; \`println\` prints the text and then a newline. |
| \`}\` \`}\` | Close the method, then the class. |

That is a lot of words for one line of output. Java 21 has a preview feature, and Java 25 a final one, that lets a beginner write just \`void main() { … }\`; this course uses the classic form, which every Java version and every judge accepts.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'md',
          md: `| Line | What it does |
|---|---|
| \`print("…")\` | Calls the built-in function \`print\`, which writes its arguments and then a newline. No import is needed: \`print\` is always available. |

That is all. A Python file is run from top to bottom; there is no \`main\` and no braces. Larger programs often add this at the end:

\`\`\`python
def main():
    print("NexoraGuru Express")

if __name__ == "__main__":
    main()
\`\`\`

It means "run \`main()\` only when this file is run directly, not when another file imports it". You will need it once your programs span several files (*Modules and packages*).`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'md',
          md: `| Line | What it does |
|---|---|
| \`console.log("…");\` | Writes its arguments to the console (in Node, standard output), then a newline. \`console\` is always available, in Node and in browsers. |

Like Python, a JavaScript file runs from top to bottom, with no \`main\`. The same file can run in a browser, where \`console.log\` writes to the developer tools' console instead of the terminal.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'md',
          md: `| Line | What it does |
|---|---|
| \`package main\` | Every Go file belongs to a package. The package named \`main\` is special: it builds into a program you can run. |
| \`import "fmt"\` | Brings in the standard **f**or**m**a**t**ting package, which prints. Go refuses to compile if you import a package and do not use it. |
| \`func main() {\` | The function where the program starts. No arguments, no return value: a Go program's exit status is 0 unless it calls \`os.Exit\`. |
| \`fmt.Println("…")\` | \`Println\` (capital P: it is exported from \`fmt\`) prints its arguments with spaces between them, then a newline. No semicolon: Go adds them for you at line ends. |

The opening brace must be on the same line as \`func main()\`. Putting it on the next line is a compile error, because of the way Go inserts those semicolons.`,
        },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'md',
          md: `| Line | What it does |
|---|---|
| \`fn main() {\` | \`fn\` defines a function; \`main\` is where the program starts. |
| \`println!("…");\` | Prints the text and a newline. The \`!\` means \`println!\` is a **macro**, not a function: it is expanded by the compiler, which lets it check the \`{}\` placeholders in the text against the values you pass. |
| \`;\` | Ends the statement. |

Real Rust projects are made with \`cargo new hello\`, which writes this exact \`main.rs\` into \`src/\`, plus a \`Cargo.toml\` describing the project. \`cargo run\` then builds and runs it.`,
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Case matters everywhere',
      md: '`Main`, `MAIN` and `main` are different names. `System.out.Println` is an error in Java (it is `println`); `fmt.println` is an error in Go (it is `Println`); `Print("hi")` is an error in Python. Copy the case exactly.',
    },
    { t: 'check', ids: ['pf-anat-main', 'pf-anat-order', 'pf-anat-exit', 'pf-anat-java-file'] },
  ],
}
