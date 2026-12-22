# The Programming Languages course

> **Read [PLAN.md](PLAN.md) first (2026-12-22).** It rules the course's order, the shape of a page and the file
> layout; [PARTS.md](PARTS.md) splits the work. From this file, the rules on labs, sources, truth and
> plain writing stay binding. Where the two differ, PLAN.md wins.

Owner's brief (2026-12-03): complete courses for every major language, with
syntax explained properly, a real code editor in every part, the code
visualizer, as many animations as understanding needs, and one shared course
shape — the core ideas are the same in every language, only the syntax
differs — while each language's own parts (its OOP, memory model, and so on)
are covered fully. Built from open books, official documents and web pages.

## Shape: one course, your language

`/learn/languages` is one course. The student picks a language once (it is
remembered) and every page speaks that language:

- **One concept path.** Each idea (a variable, a loop, a function call, a
  reference, a class, an exception, a thread…) is explained once, in plain
  words, with an animation of what the machine does. Then the same idea is
  shown in the chosen language's syntax, line by line.
- **Compare.** A table puts the idea side by side in every language, so a
  student who knows one language learns the next in an afternoon.
- **Own chapters.** Where languages really differ, each gets its own pages:
  OOP in each language (Python's data model and dunders, Java's classes and
  interfaces, C++ classes, RAII and virtual dispatch, JavaScript prototypes and
  classes, Go's structs, methods, embedding and interfaces, Rust's structs,
  traits and enums), C and C++ pointers and memory, Rust ownership and
  lifetimes, Go goroutines and channels, the JavaScript event loop, Java's JVM
  and collections, Python's object model and generators.
- **Code you can touch.** Every example is a live editor: edit it, **Run**
  it (the site's own judge, every language), or **Visualize** it (the site's
  code visualizer steps through it: stack frames, variables, arrays, objects
  and pointers drawn as the program runs).

Languages, wave 1: **C, C++, Java, Python, JavaScript, Go, Rust**.
Wave 2: Kotlin, C#, Swift, TypeScript (when their compilers are installed for
verification).

## Files

```
client/src/learn/content/languages/
  curriculum.ts              units → topics (id, title, blurb, langs)
  registry.ts                written topics (meta + lazy load)
  <topic>/meta.ts            { ready, pages }
  <topic>/index.ts           assembleTopic({ id, title, blurb, pages, questions, algorithms })
  <topic>/pages*.ts          pages (≈600 lines per file at most)
  <topic>/questions*.ts      quiz questions
  <topic>/algorithms*.ts     concept animations (the Learn engine's tracer)
```

Topic ids start with `pl-` (`pl-variables`, `pl-oop-python`). A topic for some
languages only lists them in `langs` in curriculum.ts (`langs: ['rust']`).

## Blocks (client/src/learn/types.ts)

Everything the DSA and AI lessons use (`md`, `viz`, `callout`, `steps`,
`check`, `stage`, `derive`, `complexity`), plus three made for this course:

```ts
// A live example: editable, runnable, visualizable. One program per language.
{ t: 'lab', title: 'Integer division', code: { c: '…', cpp: '…', java: '…', python: '…', js: '…', go: '…', rust: '…' },
  out: { c: '…exact output…', … }, stdin?: '…', note?: '…' }

// The same idea in every language, side by side.
{ t: 'compare', title: 'Declaring a variable', rows: [
    { aspect: 'Syntax', cells: { c: '`int x = 5;`', python: '`x = 5`', … } },
    { aspect: 'Type checked', cells: { c: 'at compile time', python: 'at run time', … } } ] }

// Blocks shown only when the student's language is one of these.
{ t: 'only', langs: ['c', 'cpp'], blocks: [ … ] }
```

Language ids: `c`, `cpp`, `java`, `python`, `js`, `go`, `rust`.

Rules for labs:
- Every lab has a complete program **in every language the topic covers**
  (`main` included, the imports it needs), small (usually under 30 lines), and
  its exact output in `out`. The verifier runs each one and fails on any
  difference: `node scripts/languages/verify.mjs <topic>`.
- Programs print what they teach. Name variables plainly. Comments explain
  the syntax the first time it appears.
- Write the idiomatic code of each language, not a translation of another.
  A Go lab looks like Go, a Rust lab like Rust.
- At least one lab per page; a page that teaches syntax shows the syntax in
  a lab, not only in prose.

## Every page (the quality bar)

1. **The idea**, in plain words and a picture from life, then **what the
   machine does** (memory, steps), with an animation for anything that moves
   (`viz`: a loop counting, a call stack growing, a reference copied, a
   pointer followed, an object's fields, a hash map filling).
2. **The syntax, line by line**: a lab, then each part of the line explained
   (keyword, name, type, value, terminator), the variants, and the rules
   (what the compiler or interpreter accepts and rejects, with the error
   message the student will actually see).
3. **Compare**: the same idea across the languages, and where they truly
   differ (integer division and `%` with negatives, string mutability,
   pass-by-value of references, overflow, default values, scoping).
4. **Pitfalls** (`callout` kind `pitfall`) and **interview** notes where they
   are real.
5. **Check yourself**: 3–6 questions per page (predict the output, spot the
   bug, choose the right syntax), each with a full explanation.

A topic is 3–8 pages. Depth: everything a university course and the
language's official tutorial teach on the topic, then the parts working
programmers need (idioms, standard library, performance notes).

## Sources (binding)

Every topic is built on the **best books** for its language, read for the
topic, then explained in **our own words, with our own examples**. Never copy
sentences, code listings, exercises or figures from any book or page. Each
topic uses at least two of these books and at least one official source:

- **C:** Kernighan & Ritchie, *The C Programming Language* (2e); K. N. King,
  *C Programming: A Modern Approach* (2e); Jens Gustedt, *Modern C*; Robert
  Seacord, *Effective C*; Peter van der Linden, *Expert C Programming*.
- **C++:** Bjarne Stroustrup, *The C++ Programming Language* (4e) and *A Tour
  of C++* (3e); Scott Meyers, *Effective C++* and *Effective Modern C++*;
  Josuttis, *The C++ Standard Library* (2e); Lippman, Lajoie & Moo, *C++ Primer*
  (5e).
- **Java:** Joshua Bloch, *Effective Java* (3e); Horstmann, *Core Java*
  (12e); Goetz et al., *Java Concurrency in Practice*; Sierra & Bates, *Head
  First Java*; the Java Language Specification.
- **Python:** Luciano Ramalho, *Fluent Python* (2e); Mark Lutz, *Learning
  Python*; Brett Slatkin, *Effective Python* (3e); the Python Language
  Reference.
- **JavaScript:** Marijn Haverbeke, *Eloquent JavaScript* (4e); Kyle Simpson,
  *You Don't Know JS Yet*; David Flanagan, *JavaScript: The Definitive Guide*
  (7e); MDN; the ECMAScript specification.
- **Go:** Donovan & Kernighan, *The Go Programming Language*; Jon Bodner,
  *Learning Go* (2e); Katherine Cox-Buday, *Concurrency in Go*; the Go
  specification and Effective Go.
- **Rust:** Klabnik & Nichols, *The Rust Programming Language*; Blandy,
  Orendorff & Tindall, *Programming Rust* (2e); Mara Bos, *Rust Atomics and
  Locks*; Jon Gjengset, *Rust for Rustaceans*; the Rust Reference.
- **Across languages:** Abelson & Sussman, *Structure and Interpretation of
  Computer Programs*; Bryant & O'Hallaron, *Computer Systems: A Programmer's
  Perspective* (memory, representation of numbers); Robert Nystrom, *Crafting
  Interpreters* (how languages run); Scott, *Programming Language Pragmatics*.

Where the books disagree with each other or with the current language
version, say so and follow the current official specification. Open
documents and pages to use as well:

- C: the C standard drafts (N3220), cppreference (C part, CC BY-SA), Beej's
  Guide to C Programming, Modern C (Gustedt), GNU C manual.
- C++: cppreference (CC BY-SA), the C++ Core Guidelines, learncpp.com
  (reading only), the ISO draft.
- Java: the Java Language Specification and JVM spec, the Java Tutorials, Think
  Java (CC BY-NC-SA), OpenJDK docs.
- Python: the Python documentation (tutorial, language and library reference;
  PSF licence), Think Python (CC BY-NC), PEPs.
- JavaScript: MDN (CC BY-SA), the ECMAScript specification, Eloquent JavaScript
  (CC BY-NC), javascript.info (reading only).
- Go: the Go specification, Effective Go, the Go blog, Go by Example, the Go
  tour (BSD / CC BY).
- Rust: The Rust Programming Language (MIT/Apache), Rust by Example, the Rust
  Reference, the Rustonomicon, std docs.

List what you used per topic in the topic's first page (`md` "Sources" at the
end of the page, chapter or section names).

## Writing (the explanation bar)

Every idea is explained so a first-year student understands it on the first
read and a working programmer still learns something:

- **Why before how.** Say what problem the feature solves before its syntax.
- **One idea at a time**, in the order a teacher would draw it on a board:
  picture from life → what the machine does (animation) → the syntax → a
  small example → a variation → the common mistake and how to spot it.
- **Show the machine.** Memory, the call stack, references and copies are
  drawn, never only described.
- **Predict, then run.** Before a lab's output, ask the student what it will
  print; after it, explain why it printed that.
- **No hand-waving.** Every rule gets its reason ("Java passes object
  references by value, so…"); every "usually" says when it is not.

Short sentences. Plain words. Explain every term the first time. Use the
student's chosen language's names in its pages (list vs ArrayList vs Vec).
Numbers on screen and in text must agree. Everything claimed about a language
must be true for the version we run (see `/api/languages`: C17/C++20, Java 21,
Python 3.13, Node 22, Go 1.2x, Rust 1.9x).
