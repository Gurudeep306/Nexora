# One course for every language: the parts

[PLAN.md](PLAN.md) split so that **one thread builds one part**. Each part owns its files, so parts in the
same wave never edit the same file.

## Order

| Wave | Parts | Starts when |
|---|---|---|
| 0 | **1** Foundation and the gold lesson | now, alone |
| 1 | **2** Home · **3** Values · **4** Decisions · **5** Functions | part 1 is merged and the owner likes the gold lesson |
| 2 | **6** Collections · **7** Memory and errors · **8** Real programs · **9** C++ track | a wave 1 part finishes |
| 3 | **10** Python · **11** Java · **12** C · **13** JavaScript | a wave 2 part finishes |
| 4 | **14** Go · **15** Rust · **16** TypeScript · **17** C# | parts 3–8 are merged (16, 17) |
| 5 | **18** Kotlin · **19** Swift · **20** Atlas A · **21** Atlas B | parts 3–8 are merged (18, 19); part 2 is merged (20, 21) |
| 6 | **22** Final pass | everything else is merged |

Four parts at a time at most: more open pull requests only make each other wait for the checks. After
part 1, a free slot takes the next part whose condition holds. Part 1 is alone because every other part
writes in the format it creates; a mistake there would be repeated on every page.

## Rules for every part

1. Read `AGENTS.md`, `PLAN.md`, `README.md` (labs, sources, truth) and your part here. From part 2 on, open
   `pl-loops` on the site and in the code: it is the bar.
2. Before starting, check the open pull requests so no part is built twice.
3. **Edit only the files your part owns.** Need something from the format, a block or Nexora Motion? Open a
   small separate pull request for it named `Languages format: …`, one at a time, before using it.
4. One topic per pull request, finished fully before the next. At most two open per part. Title:
   `Languages <part>: <topic>`.
5. A rebuilt topic keeps its id, and keeps a page's id while the page teaches the same idea, so
   nobody loses their progress. Reuse the live topic's programs, questions and research; cut its prose.
6. Meet the quality bar in PLAN §9. Merging puts it on the live site: merge only on green checks, then
   open the page on nexoraguru.in.
7. Keep your own status in `docs/languages/status/<part number>.md` (done, open, next, problems). Nobody else edits it.
   Push work in progress often; a thread that stops must leave that file true.

## Part 1 · Foundation and the gold lesson

**Builds** everything the others write with, proved on one real topic.

- The file layout of PLAN §8: `path/`, `tracks/`, topics found by folder, `in/<language>.ts` loaded one
  language at a time. The old curriculum's 41 topics move into it; nothing on the live page disappears.
- The new blocks of PLAN §5: `syntax`, `bridge` (with the five labels and the code morph), `lab` with `ask`,
  `breakit`, `arrange`, `make`, `deeper`. Keyboard, phone, light and dark, reduced motion. `arrange` works
  without dragging. `make` runs on the site's judge and never sends the solution to the browser before
  it is asked for.
- Animations and questions in the reader's language, Go and Rust included; room for TypeScript, C#,
  Kotlin, Swift in the language lists (hidden until a topic has them).
- `scripts/languages/verify.mjs`: the limits of PLAN §5, the new blocks and both formats. On a pull request it runs the changed
  topics; the whole course runs weekly. Check which of the two verify scripts CI uses and keep one.
- This course's animations in the motion tests. Every hero in PLAN §3 checked against what Nexora
  Motion can draw; missing kinds listed in `status/01.md` and added here.
- **The gold lesson: `pl-loops`**, all pages, all seven languages, in the new format.
- `client/src/learn/content/languages/AUTHORING.md`: how to write a stop, using `pl-loops` as the example.

**Owns** `client/src/learn/types.ts`, `client/src/learn/ui/`, `client/src/learn/engine/`, `client/src/motion/`
(only what this needs), `content/languages/{registry,curriculum,langs,prog}.ts`, `path/`, `tracks/`
(created here, then handed over), `pl-loops/`, `scripts/languages/`, the languages job in CI.
**Also** the DSA and AI courses use the same blocks: they must look and work as before.
**Done when** the owner has seen `pl-loops` live and said yes. That yes opens wave 1.

**Pull requests**: (a) layout and loading, (b) blocks and checker, (c) `pl-loops`.

## Part 2 · The course home

**Builds** PLAN §7: the path as a line of stages, tracks, all languages, the track home and the atlas page
template; the "Your next language" view with its "same as" marks; search, ⌘K, Explore and the links from
Courses. Research note in `docs/redesign/polish/research/languages-home.md` first (owner's rule).
**Owns** `pages/learn-ink/InkLanguages.tsx` and new files beside it, `LanguagesCoursePage.tsx`, the
`/learn/languages` routes in `App.tsx`, its lines in `nav.ts`, `features.ts` and the sitemap.
**Done when** the way from home to a stop to the next stop needs no menu, at 1280 and 360 px.

## Parts 3–8 · The path

Every stop in C, C++, Java, Python, JavaScript, Go and Rust. Each part **owns** its stage files in `path/`
and its topics' folders, nothing else.

| Part | Topics, in order | Look out for |
|---|---|---|
| **3 · Start and Values** | `pl-first-program`, `pl-variables`, `pl-numbers`, `pl-bits` (new), `pl-text`, `pl-input-output` | the two longest topics today (2,800 words each): the hardest cut. A total beginner arrives here |
| **4 · Decide and repeat** | `pl-conditions`, `pl-if`, `pl-patterns` (new) | the smallest path part; `pl-loops` is done in part 1. Patterns: rows, columns and the rule linking them |
| **5 · Functions** | `pl-functions`, `pl-scope`, `pl-passing`, `pl-recursion`, `pl-closures` | `pl-passing` is where languages differ most: the animation itself changes. The early door to Rust ownership opens here |
| **6 · Collections** | `pl-arrays`, `pl-grids` (new), `pl-strings`, `pl-maps-sets`, `pl-iteration` | the shared idea only; each language's full toolbox is its Library track. C has no built-in map: say so and show what C programmers do |
| **7 · Memory, records, errors** | `pl-memory`, `pl-structs` (new), `pl-debugging` (new), `pl-errors` (new), `pl-files` (new) | records without methods. Error messages are recorded from real compilers. Files: check what the runner's sandbox allows first |
| **8 · Real programs** | `pl-modules` (new), `pl-testing` (new), `pl-projects` (new), `pl-next-language` (new) | the judge runs one file: modules are shown with real recorded builds. Three projects × seven languages, each in 5–8 judged steps |

## Parts 9–15 · The language tracks

One thread per language; chapters and order in PLAN §4, Library first, then Types and OOP, then Only in
this language. Each part **owns** `tracks/<language>.ts` and its own topics' folders. Written for that
language alone, so no `bridge` to all seven; one is used where a reader is likely to arrive with a
habit from another language. Chapters link back to the stop they grow from.

| Part | Chapters | Look out for |
|---|---|---|
| **9 · C++** | 14 | the STL as one picture: containers, iterators, algorithms. Costs shown by counting steps, not only O( ). The vtable drawn as memory |
| **10 · Python** | 16 | everything is an object, drawn once and reused; the MRO as a walk |
| **11 · Java** | 15 | the collections family tree; dynamic dispatch step by step; the garbage collector at work |
| **12 · C** | 12 (2 live: `pl-pointers`, `pl-dynamic-memory`) | the two live topics also serve C++ readers: keep both languages in them. C has no OOP: the chapter shows the pattern C programs use |
| **13 · JavaScript** | 12 | `this` and the prototype chain as arrows; the event loop with its two queues |
| **14 · Go** | 14 | slices sharing one array; goroutines and channels as moving messages |
| **15 · Rust** | 15 | write ownership, borrowing and lifetimes **first** (the path's early door needs them); show the real compiler messages |

## Parts 16–19 · Four more full languages

**16 TypeScript · 17 C# · 18 Kotlin · 19 Swift.** Each adds one file, `in/<language>.ts`, to all 29 stops and
switches the language on in `langs.ts` when the last stop passes (one line each; merge `main` first).
It changes no lesson: a stop that can't hold the language's way of doing something gets a format pull request.
**Look out for**: only what the real compiler accepts. The GitHub check machine already has .NET, Kotlin
and Swift; the job for each language is added by its part. TypeScript lists what JavaScript readers already know as "same".

## Parts 20–21 · The syntax atlas

One page per language: the path's stops in order, each with a short program that runs and one line on what is
different, plus "Not here" where the idea is missing. **Owns** `atlas/<language>.ts`.

- **20 · Atlas A**: Ruby, PHP, Perl, Lua, Shell, R, Scala, Dart, PowerShell, Julia, F#, Groovy, Objective-C.
- **21 · Atlas B**: Haskell, OCaml, Clojure, Scheme, Common Lisp, Elixir, Pascal, D, Nim, Zig, Crystal, Tcl.

**Rule**: a language is published only when every program on its page has been run by its real compiler or
interpreter in our checks. One without that stays unlisted, and the status file says why. Don't use the
free public runners for bulk checking; they ask for gentle use. Part 20 builds the shared check, so it
starts a little before 21.

## Part 22 · The final pass

Walk the whole course as a new student in Python, then again in Go as someone who knows Python, then one
track from start to end. Fix what jars: repeated words, one thing drawn two ways, a missing link, a slow page.
Remove the old format, blocks nobody uses and `curriculum.ts`'s leftovers. Link the language subjects'
skills in Courses to these lessons. Update `AGENTS.md`. Report what is live, with numbers counted, not guessed.

## Starting a thread

> Build **part N** of the programming languages course in Gurudeep306/Nexora. Read `AGENTS.md`,
> `docs/languages/PLAN.md`, then part N in `docs/languages/PARTS.md`, and follow them. Edit only the files your
> part owns. One topic per pull request. Keep `docs/languages/status/<N>.md` true.
