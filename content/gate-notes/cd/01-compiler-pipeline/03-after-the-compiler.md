---
id: after-the-compiler
subject: cd
chapter: compiler-pipeline
title: "Assembler, linker, loader"
order: 3
prerequisites: [phases]
pyq_topics: [cd/runtime]
est_minutes: 20
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every address is worked out by _checks/cd/ch01_lessons.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cd/runtime, os/processes); every key derived again in _checks/cd/ch01_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools, section 1.1."
updated: "2026-12-24"
---

Your `main.c` calls `printf`. You never wrote `printf`, and the compiler never saw its code. Still the program runs and prints. Who brought the two together?

The compiler translates **one file at a time**. When it has finished `main.c`, it still does not know what the other files hold, or where in memory the program will lie. Somebody has to finish the job.

:::why{#why-linking}
- **The problem:** real programs are made of many files and use libraries other people wrote. A call must name an address, but the address is not known yet.
- **The obvious way:** put everything into one huge file and compile it all together, for one fixed place in memory.
- **Where it hurts:** change one line, and every file and every library is compiled again. And two programs built for the same place in memory cannot run side by side.
- **The idea:** compile each file alone, leave a **hole** wherever something is unknown, and let later stages fill the holes.
:::

:::viz{#story-parcel-viz spec="cd-story-parcel" mode="animate"}
:::

:::terms{#terms-after}
- **Assembly code:** machine orders written with readable names, such as `CALL sq`.
- **Label:** a name for a place in the code, such as `end:`.
- **Object file:** the machine code of one source file, with holes and a list of what is missing.
- **Library:** object files that somebody else has already compiled.
- **Linker:** the program that joins object files into one and fills the holes.
- **Loader:** the part of the operating system that brings the program into memory and starts it.
:::

## Fill one hole by hand

You send three friends a chapter each to write. In your own chapter you want to say “see the page with the map”. You do not know the page number yet, so you write “see page ___”.

- When all chapters are put into one book, somebody counts and fills in: page 12.
- When the book becomes part of a bigger volume that begins at page 500, every number moves by 500: page 512.

A call goes through exactly this. `main.o` is 4 words long, and `sq.o` begins with the function `sq`.

1. **After compiling:** `CALL ___`, with a note “here goes the address of sq”.
2. **After linking:** `sq.o` stands behind the 4 words of `main.o`, so sq is at place 4. Now it reads `CALL 4`.
3. **After loading at address 500:** everything moves by 500. Now it reads `CALL 504`.

Nobody was lazy. Each stage filled in what it was the first to know, and that is the thought behind this whole lesson.

:::world{#world-after}
- **“undefined reference to …”:** this message of a C build comes from the linker. Every file compiled well, but one hole stayed empty.
- **Shared libraries:** `.dll` files on Windows and `.so` files on Linux are joined to a program only when it starts or runs. Many programs then share one copy.
- **A quick rebuild:** tools such as `make` compile only the files that changed, and link again.
:::

## Compile, link, load or run time?

**Picture it:** you plan a trip. The day is fixed months before, the platform is announced an hour before, and your seat neighbour you learn on the train.

Each fact is settled when it can first be known. So is every fact about a program.

**Spot it:** “…is resolved at”, “the process of adjusting addresses is called”, “which is not done during compilation?”.

Each stage fills in what the last one could not know.

:::machine{#fig-linking spec="cd-01-linking" depth="quick"}
:::

| When | Who | What is settled |
|---|---|---|
| before | preprocessor | macros |
| compile time | compiler | types, scopes, offsets |
| assembly | assembler | labels in one file |
| link time | linker | names from other files |
| load time | loader | the start address |
| run time | the program | heap, stack frames, values |

**Rule:** address = load address + lengths of all files before + place inside the file.

:::trick{#trick-who-knows title="When is it first known?" depth="quick"}
Ask what must be known to do the job. The job is done at the first stage that knows it.

- **Works when:** the question asks at which time something is resolved.
- **Fails when:** a library is linked **dynamically**. Its functions get their addresses at load or run time, though they are external names.
- **Example:** `malloc(n)` needs the value of n, and only the running program has it: run time.
:::

:::trick{#trick-two-jobs title="Join or move?" depth="quick"}
Joining a name with its definition is **symbol resolution**. Moving addresses by a fixed number is **relocation**.

- **Works when:** a definition of one job is given and its name is asked.
- **Fails when:** the question asks **who** does it. A linker resolves names and also moves the files behind the first one.
- **Example:** “assigning load addresses and adjusting code and data” only moves: relocation.
:::

::::example{#ex-address level="medium" title="Follow one address" depth="quick"}
`main.o` has 4 instructions, `sq.o` has 2 and begins with the function `sq`. One word each, linked in this order, loaded at 500. What is written in `CALL sq` after each stage?

:::step{why="The compiler sees main.c only."}
Object file: a hole, `CALL ?`
:::

:::step{why="sq.o is laid behind the 4 instructions of main.o."}
After the linker: `CALL 4`
:::

:::step{why="The loader adds the start of the program to each address."}
After the loader: `CALL 504`
:::

:::answer
?, then 4, then 504. Constants stay.
:::
::::

:::machine{#fig-address spec="cd-01-address" depth="quick"}
:::

::::example{#ex-missing-file view="row" level="easy" title="Every file compiles, the program does not" adds="an error that only the linker can see" depth="quick"}
`main.c` calls `fro()`, declared there but defined nowhere. Which stage reports the error?

:::step{why="The declaration promises that fro exists somewhere."}
The compiler believes it and leaves a hole.
:::

:::step{why="The linker has all files and finds fro in none."}
The hole cannot be filled.
:::

:::answer
The linker: “undefined reference to fro”.
:::

:::machine{#fig-ex-missing-file spec="cd-01-missing" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="medium" title="One name, two definitions" adds="two correct files that cannot be joined" depth="quick"}
`sq.c` and `old.c` both define the function `sq`. Both compile. What happens then?

:::step{why="Inside one file, sq is defined once, so the compiler finds nothing wrong."}
Two object files, both say “I have sq”.
:::

:::step{why="A call of sq could mean either of them."}
The linker stops.
:::

:::answer
A link error: multiple definition.
:::

:::machine{#fig-ex-twice spec="cd-01-twice" depth="quick"}
:::
::::

::::example{#ex-two-pass view="row" level="medium" title="Why an assembler reads twice" adds="the location counter, and a label used before its line" depth="quick"}
A program starts at 100. Its third line is `JZ end`, and `end:` stands before the fifth line. One word each. Which address does `JZ` get, and why is one pass not enough?

:::step{why="The location counter holds the address of the line being read: 100, 101, 102, 103, 104."}
`end` is 104.
:::

:::step{why="At line 3 the assembler has not seen line 5 yet."}
Pass 1 collects the labels. Pass 2 puts the addresses in.
:::

:::answer
`JZ 104`. The label is used before it is known.
:::

:::machine{#fig-ex-two-pass spec="cd-01-assembler" depth="quick"}
:::
::::

::::example{#ex-three-files view="row" level="gate" title="Three files, two calls" adds="a function that does not begin its file" depth="quick"}
`a.o`, `b.o` and `c.o` have 3, 3 and 2 instructions of one word and are linked in this order. `f` is at place 1 in `b.o`, `g` at place 0 in `c.o`. The program is loaded at 200. Give both addresses.

:::step{why="Before b.o lie the 3 words of a.o."}
$f = 200 + 3 + 1 = 204$
:::

:::step{why="Before c.o lie 3 + 3 words."}
$g = 200 + 6 + 0 = 206$
:::

:::answer
204 and 206.
:::

:::machine{#fig-ex-three-files spec="cd-01-three" depth="quick"}
:::
::::

::::example{#ex-cross view="row" level="gate" title="A compiler for a new machine" adds="a cross compiler, and a compiler that translates itself" depth="quick"}
You have a C compiler that runs on x86 and makes x86 code. You write a new C compiler, in C, that makes ARM code. How do you get it to run on ARM itself?

:::step{why="The old compiler makes x86 code from any C program, also from your compiler."}
Translate it with the old compiler. The result runs on x86 and makes ARM code: a **cross compiler**.
:::

:::step{why="The cross compiler makes ARM code from any C program, also from its own source."}
Translate the same source with the cross compiler. The result runs on ARM and makes ARM code.
:::

:::answer
2 translations. The compiler has translated itself, which is called **bootstrapping**.
:::
::::

:::pyq{id="cse-2014-2-cs-18" view="row" title="What is not done during compilation?" tests="trick-who-knows" depth="quick"}
:::
:::pyq{id="cse-2004-cs-9" view="row" title="A function in another module" tests="ex-address" depth="quick"}
:::
:::pyq{id="cse-2001-a-17" view="row" title="Assigning load addresses" tests="trick-two-jobs" depth="quick"}
:::
:::pyq{id="cse-1998-a-25" view="row" title="What must stay in main memory?" tests="ex-address" depth="quick"}
:::
:::pyq{id="cse-1996-a-42" view="row" title="Location counter and relocation" tests="ex-two-pass" depth="quick"}
:::
:::pyq{id="cse-1991-a-3-ix" view="row" title="What does a link editor do?" tests="trick-two-jobs" depth="quick"}
:::
:::practice{id="nx-cd-01-03-q01" view="row" title="Compile, link, load or run?" depth="quick"}
:::
:::practice{id="nx-cd-01-03-q02" view="row" title="The address after loading" depth="quick"}
:::
:::practice{id="nx-cd-01-03-q03" view="row" title="Which error, and when?" depth="quick"}
:::
:::practice{id="nx-cd-01-03-q04" view="row" title="How many words does the loader change?" depth="quick"}
:::
:::practice{id="nx-cd-01-03-q05" view="row" title="Labels in the first pass" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Compiler: one file, types and offsets. Holes stay for names from other files.
- Assembler: two passes, because a label may be used before its line. The location counter gives the addresses.
- Linker: joins the files and fills the holes (symbol resolution).
- Loader: brings the program into memory and moves its addresses (relocation).
- Run time: `malloc`, activation records, values.
:::

Next: [cut a program into tokens](lesson:tokens).
