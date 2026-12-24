# One course for every language: the plan

Owner's brief (2026-12-22): one unified course, because the ideas are the same in every language and
only the syntax changes. One path from start to end, every language connected at every step, OOP left
out of the shared path, then the standard library (STL) and OOP taught separately for each language.
Animations first, not text heavy, professional quality, one part per thread.

This file is the ruling document for `/learn/languages`. It replaces the order in
[CURRICULUM.md](CURRICULUM.md) and the page shape in [README.md](README.md); the README's rules on labs,
sources and truth still hold. The work is split in [PARTS.md](PARTS.md).

## 1. Where we start

The course is not new. 20 of 41 planned topics are live, in C, C++, Java, Python, JavaScript, Go and
Rust, with every program compiled and checked. That content is kept and rebuilt into the new shape.
What a visit to the live lessons on 2026-12-22 showed (`pl-loops`, reading in Go):

| Problem | Seen |
|---|---|
| Text comes first | the first screen is all prose; the animation starts below it |
| Animations ignore your language | the reader chose Go; the animation offers Pseudocode, Java and Python. No animation has Go or Rust code |
| Some code ignores it too | the `do … while` sample and the check questions are in C for everyone |
| Comparing is hard | a seven-column table squeezed into the reading column |
| You watch and answer, you never build | no task where the student writes a program and it is judged |
| OOP sits inside the shared path; there is no STL anywhere | units 5, 6 and 9 of the old order |
| Topics can't be built side by side | every topic edits `registry.ts`, `curriculum.ts` and one status table |
| Its animations are not in the motion tests | `tests/nexora-motion*.test.js` never load this course |

## 2. The shape

```
THE PATH (shared, 29 stops, every language)
 Start → Values → Decide and repeat → Functions → Collections → Memory and records
       → When things go wrong → Real programs
                         │
                         ▼   then, in your language
 LANGUAGE TRACKS   Library (STL and its equals)  ·  Types and OOP  ·  Only in this language
                         │
                         ▼
 SYNTAX ATLAS      every other language the site runs, on the same stops
```

- **One language at a time, all of them one tap away.** The student picks a language once. Every
  animation, syntax card, lab, question and task speaks it. Switching keeps the place on the page.
- **Early doors.** Where a language needs its own idea early, the stop offers that track chapter and
  brings the student back: Rust's ownership after `pl-passing`, C and C++ pointers after `pl-memory`.
  A door shows only once its chapter is live.
- **Your next language.** A student who finished the path in Python opens it in Go and sees only what
  changes: stops marked "same as Python" shrink to the syntax card and one task.

### Which languages

The site runs 36 languages. "All of them" at three depths, so nothing is half done:

| Depth | Languages | What they get |
|---|---|---|
| Full course | C, C++, Java, Python, JavaScript, Go, Rust (now); TypeScript, C#, Kotlin, Swift (parts 16–19) | the whole path; the first seven also get their tracks. All eleven already work in the step-by-step visualizer |
| Syntax atlas | the other 25: Ruby, PHP, Perl, Lua, Shell, R, Scala, Dart, PowerShell, Julia, F#, Clojure, Scheme, Objective-C, Pascal, Elixir, Tcl, Haskell, OCaml, D, Nim, Zig, Crystal, Groovy, Common Lisp | one page each on the path's stops: the syntax, a program that runs, and what is different |

Tracks for TypeScript, C#, Kotlin and Swift come after this plan, once their path is live. No obvious
teaching language is missing from the 36; SQL has its own course.

## 3. The path

Topic ids stay, so finished lessons and links keep working. "New" means not written yet.
The hero is the animation the stop opens with.

| # | Stop | State | Hero animation |
|---|---|---|---|
| **Start** | | | |
| 1 | `pl-first-program` Your first program | rebuild | your text travels to the CPU: compiler route and virtual machine route side by side |
| **Values** | | | |
| 2 | `pl-variables` Variables, values and types | rebuild | a name tied to a box; assignment changes the box (or moves the name, in Python and JavaScript) |
| 3 | `pl-numbers` Numbers and arithmetic | rebuild | an integer counter rolls over at its limit; 0.1 + 0.2 on a number line |
| 4 | `pl-bits` Bits and bitwise operators | **new** | two rows of bits combine under &, \|, ^; a shift slides the row |
| 5 | `pl-text` Characters and strings | rebuild | a word opens into characters, codes and UTF-8 bytes (नमस्ते included) |
| 6 | `pl-input-output` Reading input and printing | rebuild | typed characters wait in a buffer; each read takes its share |
| **Decide and repeat** | | | |
| 7 | `pl-conditions` Booleans and conditions | rebuild | `a && b`: the right side goes dark when it is skipped |
| 8 | `pl-if` if, else and switch | rebuild | a value rolls through a chain of gates into one branch |
| 9 | `pl-loops` Loops | rebuild, **the gold lesson** | the loop as a ring: test, body, update, with the counter in step |
| 10 | `pl-patterns` Nested loops and patterns | **new** | a triangle of stars prints itself while two counters turn like clock hands |
| **Functions** | | | |
| 11 | `pl-functions` Defining and calling | rebuild | a frame lands on the call stack, works, and hands its answer back |
| 12 | `pl-scope` Scope and lifetime | rebuild | blocks as rooms; names appear on entry and vanish on exit |
| 13 | `pl-passing` Copies and references | rebuild | the same call three ways: a copy, an arrow, a shared object |
| 14 | `pl-recursion` Recursion | rebuild | frames pile up to the base case and unwind with their answers |
| 15 | `pl-closures` Functions as values | rebuild | a function leaves home carrying a backpack of captured variables |
| **Collections** | | | |
| 16 | `pl-arrays` Arrays and lists | rebuild | a full list moves house to double the space |
| 17 | `pl-grids` Grids and matrices | **new** (takes the grid page of `pl-arrays`) | a grid unrolls into one line of memory; row order against column order |
| 18 | `pl-strings` Working with strings | rebuild | building in a loop: copies pile up; a builder appends in place |
| 19 | `pl-maps-sets` Maps and sets | rebuild | a key is hashed to its bucket; two keys collide |
| 20 | `pl-iteration` Iterating and transforming | rebuild | values ride a line through map, filter and reduce |
| **Memory and records** | | | |
| 21 | `pl-memory` Stack and heap | rebuild | the stack rises and falls while heap blocks stay until freed |
| 22 | `pl-structs` Records and enums | **new** | loose variables snap into one record; the record is copied or shared |
| **When things go wrong** | | | |
| 23 | `pl-debugging` Reading errors and debugging | **new** | an error message taken apart; a breakpoint freezes the run |
| 24 | `pl-errors` Exceptions and error values | **new** | an exception falls down the stack to its catch, beside an error value handed up step by step |
| 25 | `pl-files` Files and cleaning up | **new** (was `pl-resources`) | open, use, close, with the close still running after an error |
| **Real programs** | | | |
| 26 | `pl-modules` Modules and packages | **new** | one long file splits into modules joined by imports |
| 27 | `pl-testing` Testing your code | **new** | tests turn green, a change breaks one, the test points at the line |
| 28 | `pl-projects` Three projects | **new** | none: expense tracker, word counter, text game, each built in judged steps |
| 29 | `pl-next-language` Your next language | **new** | a whole program changes language piece by piece, each piece marked same, renamed or trap |

18 stops are rebuilt from live topics and 11 are new. Records stay in the path because every language
groups data; behaviour, inheritance and interfaces are OOP and live in the tracks.

## 4. The language tracks

Each chapter is a lesson in the same format, in one language. `pl-pointers` and
`pl-dynamic-memory` are live already; they belong to the C track and the C++ track links to them.

| Language | Library | Types and OOP | Only in this language |
|---|---|---|---|
| **C** | `pl-c-text` string.h, ctype · `pl-c-files` stdio · `pl-c-sort` qsort, bsearch, function pointers · `pl-c-numbers` math, limits, time, random | `pl-c-structs` layout and padding · `pl-c-unions` unions, enums, typedef · `pl-c-linked` records that point to records · `pl-c-objects` object style in C | `pl-pointers` · `pl-dynamic-memory` · `pl-c-build` preprocessor, headers, make · `pl-c-undefined` undefined behaviour |
| **C++** | `pl-cpp-stl` the STL in one picture · `pl-cpp-sequences` vector, deque, list, array · `pl-cpp-maps` map, set and unordered · `pl-cpp-adapters` stack, queue, priority_queue · `pl-cpp-algorithms` sort, binary search, erase-remove · `pl-cpp-utilities` pair, tuple, optional, ranges | `pl-cpp-classes` · `pl-cpp-lifecycle` construct, copy, move, destroy · `pl-cpp-operators` · `pl-cpp-inheritance` · `pl-cpp-virtual` virtual calls and the vtable | `pl-cpp-raii` RAII and smart pointers · `pl-cpp-templates` · `pl-cpp-threads` |
| **Java** | `pl-java-collections` the family tree · `pl-java-lists` · `pl-java-maps` maps and sets · `pl-java-queues` ArrayDeque, PriorityQueue · `pl-java-sorting` Comparable, Comparator · `pl-java-streams` streams, Optional · `pl-java-text` StringBuilder, formatting, regex | `pl-java-classes` · `pl-java-inheritance` · `pl-java-interfaces` interfaces, abstract classes · `pl-java-records` records, enums, sealed · `pl-java-generics` | `pl-java-jvm` the JVM and garbage collection · `pl-java-exceptions` checked and unchecked · `pl-java-threads` threads, virtual threads |
| **Python** | `pl-py-collections` deque, Counter, defaultdict · `pl-py-heapq` heapq, bisect · `pl-py-itertools` itertools, functools · `pl-py-text` re, formatting, datetime · `pl-py-files` pathlib, json, csv | `pl-py-classes` · `pl-py-dunder` special methods · `pl-py-inheritance` super and the MRO · `pl-py-dataclasses` properties, dataclasses · `pl-py-protocols` ABCs, protocols | `pl-py-generators` · `pl-py-decorators` · `pl-py-with` context managers · `pl-py-objects` the object model and garbage collection · `pl-py-typing` · `pl-py-async` asyncio, threads and the GIL |
| **JavaScript** | `pl-js-arrays` array methods · `pl-js-maps` Map, Set, WeakMap · `pl-js-destructuring` spread, rest, destructuring · `pl-js-data` JSON, dates, regular expressions | `pl-js-objects` · `pl-js-this` · `pl-js-prototypes` · `pl-js-classes` | `pl-js-coercion` == and === · `pl-js-event-loop` · `pl-js-promises` promises, async, await · `pl-js-modules` |
| **Go** | `pl-go-slices` · `pl-go-maps` · `pl-go-text` strings, strconv, fmt · `pl-go-sorting` sort, slices · `pl-go-data` io, time, encoding/json | `pl-go-methods` · `pl-go-interfaces` · `pl-go-embedding` · `pl-go-generics` | `pl-go-defer` defer, panic, recover · `pl-go-goroutines` · `pl-go-channels` · `pl-go-sync` select, sync, context · `pl-go-gc` escape analysis and garbage collection |
| **Rust** | `pl-rust-vec` Vec and slices · `pl-rust-strings` String, &str · `pl-rust-maps` HashMap, BTreeMap · `pl-rust-iterators` · `pl-rust-results` Option, Result, ? | `pl-rust-structs` structs, impl · `pl-rust-enums` enums, match · `pl-rust-traits` · `pl-rust-generics` · `pl-rust-dyn` trait objects | `pl-rust-ownership` · `pl-rust-borrowing` · `pl-rust-lifetimes` · `pl-rust-smart-pointers` Box, Rc, RefCell · `pl-rust-threads` |

## 5. One lesson

A stop has 3 to 6 pages. **One page teaches one idea** in seven beats, in this order. A page may leave
out a beat it has no use for, never Watch, Syntax or Predict.

**The ten steps (owner, 2026-12-24).** A first-time reader must know why an idea exists before meeting its syntax, so five
blocks now stand around the beats. The order of a page:

| Step the owner asked for | Block |
|---|---|
| 1 real problem, 2 what people did before and what went wrong, 3 intuition, 4 every term | `start`: the opening picture sets each everyday thing beside its place in the program |
| how one gets to the idea | a story animation (the problem itself, no code), then `reason`: the questions that lead to it |
| 5 build it up, from the simplest case | `viz`, then `syntax` |
| 6 the rule, and why each step is there | `recipe` |
| 7 a worked example | `lab` (predict and run), then `worked`: that run, or the animation's with another input, step by step; then `tries`: more examples, from other settings |
| 8 where it is used, and when not | `use` |
| 9 common mistakes and a recap | `breakit`, then `recap` |
| 10 the questions | `arrange`, `make`, `bridge`, `check` |

The first page of a stage or a track starts with `opening`: what this whole part is for. The path of thinking, the stories and the
extra examples came on 2026-12-24, when the owner asked for the quality of the DSA course here too: intuition from scratch, "the way
we should think, not just the ratification". Under `--strict` every page needs `reason` and `tries`, and every stop a story.

Every page says what one would do without its idea (*before*) and what goes wrong then: "why does it exist" is asked of each page.
On a page it reads in this order: problem, before, trouble, idea, the picture, the terms.
Every use and every bit of history has a source in the part's status file; what has none is left out. The beats:

| Beat | What the student sees | Block |
|---|---|---|
| **Watch** | the animation, on the first screen, with one sentence. Its code pane is in the student's language, the running line lit. It **stops once and asks** what happens next, then shows it | `viz` with `asks` |
| **Syntax** | one line of code taken apart: tap a part, it lights up and says its job in at most 12 words | `syntax` |
| **Predict** | a program and "what will it print?". The answer first, then Run, then why | `lab` with `ask` |
| **Break** | a program with a common mistake. **Find the wrong line first** (tap it), then run it, read the real message, see the fix. The title never gives the mistake away | `breakit` with `line` |
| **Arrange** | shuffled lines to put in order, some with a blank to fill | `arrange` |
| **Make** | a small program to write, judged on several inputs, with three hints. A common wrong answer gets **its own reply**, not only "expected 3, got 4". After passing: how this language's programmers would write it, and why | `make` with `slips` |
| **Switch** | tap another language: the same code changes shape piece by piece, and each difference is labelled | `bridge` |

Switch moved to the end on 2026-12-22: a beginner first uses the idea in one language, then sees it in the others.
A `check` closes the page.

Depth is not lost: anything longer goes in **Go deeper** (`deeper`, new), a closed fold with the
derivation, the language lawyer's detail, the history or the performance note. Sources go there too.

### The bridge labels

Every difference carries one of five labels, in words and with an icon, never colour alone:

- **Same**: same look, same meaning.
- **New words**: same meaning, different syntax (`for c {` in Go is `while (c) {` in C).
- **Trap**: looks the same, behaves differently (`/` on integers in Python and in C).
- **Only here**: exists in this language alone (Rust's `loop` that returns a value).
- **Not here**: missing, with what to write instead.

### Limits the checker enforces

- Minutes are worked out from the blocks, never typed by hand.
- The ten steps: 80 to 560 words a page (120 at least on a stop's first page), at most 24 words a point, 40 for an answer of `reason` and 30 for the opening
  scene. The steps of a worked example don't count towards the total, and what they print is compared with the real run.
- Outside them, at most **150 words** of always-visible prose per page and **45 words** between two things to look at
  or do. Captions, notes and callouts count; code and folds don't.
- After `start` (and the story and `reason`) comes a `viz` with an `ask`. `opening`, stories and `tries` don't count as words. Each page has a `lab` and a `make`; each stop has at least two `arrange`.
- Each `make` has at least two `slips`: a wrong program kept for the checker, the outputs it gives, and the reply. The
  checker runs it and fails if a slip passes the tests or prints something else.
- Each mistake to find names its wrong line in every language.
- Every animation, syntax card, bridge, lab, question with code and task exists **in every language the
  topic covers**. A question about one language names it.
- Every program compiles without warnings and prints exactly what the page says. Every `make` has a
  reference solution per language that passes its tests, and its starter code fails them.
- Every broken example fails with the recorded error.

### Why this shape

- Students carry ideas over when look and meaning match, stumble when the look matches but the meaning
  doesn't, and miss the link when only the look differs. Teaching those cases openly improved
  understanding of the second language ([Tshukudu, Glasgow, 2022](https://theses.gla.ac.uk/82984)).
  Hence the labels.
- Asking for a prediction kept students far more active than showing them the same animation, although
  scores after a 20-minute test did not differ
  ([RPTEL, 2015](https://link.springer.com/article/10.1186/s41039-015-0014-0)). Hence Predict, and tasks
  after it.
- Predict, Run, Investigate, Modify, Make improved results in a 2018 study of about 500 learners aged 11 to 14
  ([Raspberry Pi Foundation summary](https://static.raspberrypi.org/files/curriculum/quickreads/11-Pedagogy_Summary_PRIMM_V4_2023.pdf)).
- Arranging lines with blanks taught programming patterns better than writing or tracing code
  ([Berkeley, CHI 2021](https://acelab.berkeley.edu/wp-content/papercite-data/pdf/parsons-chi2021.pdf)).
- In 13 months of quizzes inside the Rust book (62,526 readers), many left at the first hard idea, and questions
  about *why* beat questions about *whether*
  ([Brown, 2023](https://cel.cs.brown.edu/paper/profiling-pl-learning/)). Hence small pages, and early
  doors for ownership.
- Naming the purpose of each step in worked examples went with better quiz scores and about half as many
  students failing or leaving, in five sections of one Java course; exam averages did not differ
  ([Margulieux and others, 2020](https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-020-00222-7)).
  Hence the job on every syntax part.
- Teaching a fixed way to debug improved both skill and confidence
  ([Michaeli and Romeike, 2019](https://portal.fis.tum.de/en/publications/improving-debugging-skills-in-the-classroom-the-effects-of-teachi/)).
  Hence finding the line before seeing the fix.
- 840 learners from 86 countries who don't have English as a first language asked for simpler English, more
  pictures, neutral examples and a dictionary in the text
  ([Guo, CHI 2018](https://pg.ucsd.edu/publications/non-native-english-speakers-learning-programming_CHI-2018.txt)).
  Hence the tap-a-word meanings of §10.
- A small study of a Python-to-R tutor found people wanted to run the code themselves and shorter explanations
  ([Transfer Tutor, 2018](https://arxiv.org/pdf/1808.09008)).

## 6. Animations

- Drawn by **Nexora Motion** only, in the Ink figure grammar. No second renderer, nothing placed by hand.
- Program animations keep `trace()`: its input can be changed, and the code pane follows it.
- One picture per idea, kept through the course: a variable is always the same box, a call the same
  frame, a reference the same arrow. A student at stop 21 recognises everything from stop 2.
- Where languages behave differently, the *animation* differs, not only its code: `b = a` for a list
  shows a copy in C++, a second arrow in Python, a move in Rust.
- On arrival, the opening picture is on screen. Scrolled to, the animation's picture, the sentence of the current step and the play and step buttons share one screen, at
  1280 × 800 and at 390 × 844. No empty band between them, no code cut off at the side.
- Readable at 360 px, in light and dark, and still under reduced motion (steps, no movement).
- Added to the motion tests: geometry, mid-frames, stability, labels.
- The Switch beat uses [shiki-magic-move](https://github.com/shikijs/shiki-magic-move) (MIT, works with
  the Shiki and React versions we have), loaded only when a page shows one.

## 7. The course home

`/learn/languages`, in the Ink look, one column:

1. Title, the language choice, and one line on the language.
2. **Continue** with the next stop.
3. **The path**: eight stages as a line of stops, done and next marked. A stage opens to its stops.
4. **Your language's tracks**: Library, Types and OOP, Only in it.
5. **All languages**: the eleven full ones and the atlas.

Track home `/learn/languages/<language>` (`/learn/languages/python`), atlas page at the same address
for the other 25, lessons unchanged at `/learn/languages/<topic>/<page>`. Topic ids start with `pl-`, so
the two never clash. The programming-language subjects in Courses link here.

## 8. How the files are laid out

So that threads never edit the same file. Shared teaching is apart from each language's words and code:

```
client/src/learn/content/languages/
  path/<stage>.ts            the stops of one stage, in order (one owner per stage)
  tracks/<language>.ts       the chapters of one track, in order (one owner per language)
  <topic>/meta.ts            { ready, pages }, found by folder: no shared list to edit
  <topic>/pages.ts           the beats and the shared words
  <topic>/algorithms.ts      the animations, without their code
  <topic>/questions.ts
  <topic>/in/<language>.ts   everything in one language: animation code, syntax, bridge rows, labs with
                             outputs, broken examples, tasks with solutions
  atlas/<language>.ts        one atlas language
```

A reader downloads only the languages on screen. Adding a language to a finished topic adds one file and changes
none. `registry.ts` and `curriculum.ts` read the folders and are not edited again after part 1. Old-format
topics keep working beside new ones until they are rebuilt.

## 9. The quality bar

A stop or chapter is finished when every line is a yes. The author writes the answers in the part's status
file; **part 27, which wrote none of it, checks them again** and its answer counts. Lines marked ⚙ are
enforced by the checker.

**It teaches**
1. The stop names the three wrong beliefs beginners most often hold about its idea. Each is met by a prediction, a
   mistake to find or a slip. Look in [progmiscon.org](https://progmiscon.org) (198 collected ones for Java, JavaScript
   and Python) and in the questions people get wrong.
2. Without the text, the animation alone still explains the idea. Try it: cover the words.
3. A student writes a working program on every page ⚙, and each task needs *this* page's idea to solve.
4. Nothing is used before it is taught on the path. A stop may lean only on earlier stops.
5. Every wrong answer says why it is wrong, not only what is right.

**It is true**

6. Every program, message and output comes from a real run, in every language ⚙.
7. The code in each language is what its own programmers write, checked against that language's style guide.
8. At least two books and one official source per topic, in our own words and examples.

**It is a pleasure to use**

9. The limits of §5 ⚙. Each sentence that the picture already says is gone.
10. The first screen shows the opening picture, and the animation fits one screen (§6), in dark, light and at 390 px.
11. No accessibility violations; everything works with the keyboard alone and under reduced motion.
12. Looked at in two languages, one of them C, Go or Rust; every animation watched to the end with its default
    input and one odd input (empty, one, limit). Pictures in the pull request.

**And the machine agrees**: `node scripts/languages/verify.mjs <topics>`, `npm test`, the typecheck, lint, the build
and `npm run ink:budget` pass.

And the owner's closing question: **from the page alone, would a first-time reader know what this is, why it exists, how
it works and when to use it?** One missing means no.

"The best course in the world" can't be proved by us. Real students decide it. No student has used these
lessons yet, so §10 also builds the way to see where they get stuck, and fixes follow from that.

## 10. Against the best that exist

Compared on 2026-12-22 with the lessons then built (Loops, Functions, Scope, conditions, if, patterns).

| Course | What it does best | Where we stood | What we add |
|---|---|---|---|
| [Python MOOC, Helsinki](https://programming-26.mooc.fi/grading-and-exams) | a lot of judged exercises in every part, and an exam that needs both | 3 to 5 tasks a stop, no way to prove yourself | **Practice sets** (parts 24, 25) and a **checkpoint** after each stage (part 23) |
| [CS50, Harvard](https://cs50.harvard.edu/college/2025/fall/syllabus) | work is judged on correctness, design and style; it ends in your own project | only correctness | "how this language's programmers would write it" after every task; a design and style review in the projects |
| [Exercism](https://github.com/exercism/v3/blob/master/docs/rationale-for-v3.md) | its plan: teach a concept, then practise it, with automatic feedback on your own code | a wrong answer showed only expected and got | **slips**: a reply for each common mistake |
| [Hyperskill](https://hyperskill.org/) | you build real projects from the first day | projects only at the very end | a small **build** closes every stage from 2 to 7 (part 23) |
| [Boot.dev](https://www.boot.dev/blog/news/training-grounds-launch) | practice that comes back to what you found hard | nothing came back | **Keep it**: five minutes of what you missed, spaced out (part 26) |
| [Rust book, Brown](https://cel.cs.brown.edu/paper/profiling-pl-learning/) | questions that show where readers fail, then better pages: about 20% higher scores on 12 hard questions | attempts are stored, nobody looks | **lesson health** for staff (part 26) |

What we have that none of these pages describe: the same idea in many languages, one tap apart, with
differences labelled and every animation in the reader's own language. That stays our first strength.

Being honest about one of them: coming back to old questions after a gap helped only a little in nine university
courses (about 2 points in 100, and unevenly, [2024](https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00468-5)).
Keep it short and never make it a duty.

### What the new pieces are

- **Checkpoint**, one after each of stages 2 to 7. *Build it*: one useful program in four judged steps, using
  only what the path has taught (a bill splitter, a guessing game, …). *Prove it*: ten mixed questions and two
  tasks with no hints and no label saying which idea they need. Someone who already knows the stage can take it
  first and skip ahead. Nothing is ever locked.
- **Practice set**, four judged problems under each stop: two like the lesson, one that mixes in an earlier
  stop, one hard. Stories from daily life in India, simple English.
- **Keep it**, on the course home: up to five questions you missed or haven't seen for a while. Never a streak
  to lose, never blocks the next lesson.
- **Lesson health**, for staff: per page and language, where people answer wrong, take many tries or stop.
  Counts only, no names.
- **Words**: a term of the course is underlined the first time a page uses it. Tap it for its meaning in one
  simple line, in English and Hindi. One shared list.
- **Your language on one page**: a cheat sheet per language, made from the syntax cards, so it can't disagree with
  the lessons. Prints on two sides.
