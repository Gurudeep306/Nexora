# The Programming Languages course: curriculum

> **Being replaced (2026-12-22).** The new order, the language tracks and the split of the work are in
> [PLAN.md](PLAN.md) and [PARTS.md](PARTS.md). This page describes what is live until part 1 moves it.

The source of truth is `client/src/learn/content/languages/curriculum.ts`
(units → topics, with the languages each topic covers). This file explains
the order and the choices. The writing rules are in [README.md](README.md).

## Why this order

The course follows the order a first university programming course and
the official tutorials share (K&R ch. 1–6, the Python tutorial, the Rust
Book ch. 3–16, *A Tour of Go*): values first, then control, then functions,
then collections, then memory, then building your own types, then errors,
bigger programs and concurrency. Each idea appears once, in the unit where
the student has everything needed to understand it:

- **Values before control.** A loop is meaningless until you can hold a
  number that changes.
- **Functions before collections.** Passing an array to a function is
  where "copy or share?" first matters, so *Passing values and references*
  sits at the end of Functions and is used straight away in Collections.
- **Memory before your own types.** Classes, structs and traits only make
  sense once the student can picture where an object lives and who frees
  it. That is also where the languages differ most, so Memory has the most
  language-only topics.
- **Language-only topics sit with the shared idea they belong to.** Rust
  ownership is in Memory, Go interfaces in Building your own types, the
  JavaScript event loop in Concurrency. A student who picked Python never
  sees the C pointer pages in their list, but can open them ("Show all").

## Units

| # | Unit | Topics | Languages-only topics |
|---|---|---|---|
| 1 | Getting started | first program, variables, numbers, text, input and output | — |
| 2 | Making decisions and repeating | conditions, if/switch, loops | — |
| 3 | Functions | functions, scope, passing, recursion, closures | — |
| 4 | Collections | arrays and lists, strings, maps and sets, iteration | — |
| 5 | Memory | stack and heap, pointers, dynamic memory, RAII, ownership, lifetimes, garbage collection | pointers and dynamic memory (C, C++), RAII (C++), ownership and lifetimes (Rust), garbage collection (Java, Python, JS, Go) |
| 6 | Building your own types | structs, classes, Python's object model, Java classes and interfaces, C++ classes, JS prototypes, Go methods and interfaces, Rust traits, generics | one topic per language's own object model |
| 7 | Errors | exceptions and error values, cleaning up resources | — |
| 8 | Bigger programs | modules and packages, testing | — |
| 9 | Doing many things at once | threads, goroutines, the event loop, async | goroutines (Go), event loop (JS), async (Python, Java, Rust) |

41 topics in all. A topic is "being written" in the course list until its
folder exists and `meta.ready` is true.

## Status

| Topic | Status |
|---|---|
| `pl-first-program` Your first program | written: 5 pages, 7 labs (49 programs), 1 animation, 20 questions |
| `pl-variables` Variables, values and types | written: 5 pages, 13 labs (60 programs), 3 animations, 20 questions |
| `pl-numbers` Numbers and arithmetic | written: 5 pages, 5 labs (35 programs), 3 animations, 22 questions |
| `pl-text` Characters and strings | written: 5 pages, 6 labs (42 programs), 3 animations, 21 questions |
| `pl-input-output` Reading input and printing output | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-conditions` Booleans and conditions | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-if` if, else and switch | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-loops` Loops | written: 5 pages, 6 labs (42 programs), 3 animations, 20 questions |
| `pl-functions` Defining and calling functions | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-scope` Scope and lifetime | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-passing` Passing values and references | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-recursion` Recursion | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-closures` Lambdas and closures | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-arrays` Arrays and lists | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-strings` Working with strings | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-maps-sets` Maps and sets | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-iteration` Iterating and transforming | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-memory` Stack and heap | written: 5 pages, 5 labs (35 programs), 3 animations, 20 questions |
| `pl-pointers` Pointers (C, C++) | written: 5 pages, 5 labs (10 programs), 3 animations, 20 questions |
| `pl-dynamic-memory` Dynamic memory in C and C++ | written: 5 pages, 5 labs (10 programs), 3 animations, 20 questions |
| everything else | not written |

Don't write new topics in this order. Take a part from [PARTS.md](PARTS.md).

## Checking a topic

```bash
node scripts/languages/verify.mjs pl-variables            # shape, then compile and run every lab
node scripts/languages/verify.mjs pl-variables --shape    # shape only (no compilers needed)
node scripts/languages/verify.mjs pl-variables --record   # print each lab's real output
```

The verifier compiles every lab with the same versions the judge runs
(gcc C17, g++ C++20, Java 21, Python 3.13, Node 22, Go 1.2x, Rust 1.9x),
refuses a lab that compiles with warnings, and compares the output byte for
byte. CI runs it on every pull request (job "Languages course labs").
