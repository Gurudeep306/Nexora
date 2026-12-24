# One course for every language: the parts

[PLAN.md](PLAN.md) split so that **one thread builds one part**. Each part owns its files, so two parts
never edit the same file.

## Order

**Everything goes live together** (owner, 2026-12-22). Every part bases its pull requests on the launch branch
`claude/project-thread-u9ldip`, and the Loops thread (part 1) merges them there. Nothing goes to `main` before the launch.

| Can start | Parts |
|---|---|
| running | **1** Format and Loops · **2** Home · **3** Values · **4** Decisions · **5** Functions · **6** Collections · **7** Memory and errors · **8** Real programs |
| any time | the tracks: **9** C++ · **10** Python · **11** Java · **12** C · **13** JavaScript · **14** Go · **15** Rust. The atlas: **20** · **21** |
| after the second format (below) is on the launch branch | **23** Checkpoints · **24**, **25** Practice sets · **26** Keep it and lesson health |
| after parts 3–8 are on the launch branch | **16** TypeScript · **17** C# · **18** Kotlin · **19** Swift |
| as soon as one part says it is finished | **27** Fresh eyes, part by part |
| last | **22** Final pass, then the launch |

### The second format (2026-12-22)

Comparing the first lessons with the best courses changed the format (PLAN §5, §6, §10). Part 1 builds it; every
other part then brings its finished topics up to it. In short:

1. The first animation of a page stops once and asks what comes next (`asks`).
2. In Break, the student taps the wrong line before running (`line`); titles and `say` don't give it away.
3. Each `make` has two or more `slips`: common wrong programs, each with its own reply.
4. After passing, a line on how this language's programmers write it.
5. The bridge moves to after `make`.
6. Picture, sentence and buttons fit the first screen.
7. A `make` on every page, two `arrange` a stop. Minutes come from the blocks.

Until it is on the launch branch, go on in the first format: nothing you write is thrown away, only added to.

## Rules for every part

1. Read `AGENTS.md`, `PLAN.md`, `README.md` (labs, sources, truth) and your part here. From part 2 on, open
   `pl-loops` on the site and in the code: it is the bar.
2. Before starting, check the open pull requests so no part is built twice.
3. **Edit only the files your part owns.** Need something from the format, a block or Nexora Motion? Open a
   small separate pull request for it named `Languages format: …`, one at a time, before using it.
4. One topic per pull request, finished fully before the next, based on the launch branch. At most two open per part. Title:
   `Languages <part>: <topic>`.
5. A rebuilt topic keeps its id, and keeps a page's id while the page teaches the same idea, so
   nobody loses their progress. Reuse the live topic's programs, questions and research; cut its prose.
6. Meet the quality bar in PLAN §9. Write its twelve answers for each topic in your status file, with the three wrong
   beliefs the topic beats. A no is allowed there; hiding one is not.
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
**Then the second format** (above): the blocks, the checker, `AUTHORING.md`, `pl-loops` rebuilt in it, and one script that
moves the bridges of finished topics. Also **Words** (PLAN §10): the tap-a-word meaning and its one list, `words.ts`; other
parts send words in their status file. **Seen on 2026-12-22, to fix here:** at 1280 × 900 the step sentence starts at the
bottom edge and the buttons are below it; a large empty band sits between picture and input; the C++ code in
`pl-patterns` is cut off at the side of the animation; "Yours prints 4" is all a wrong program gets.

## Part 2 · The course home

**Builds** PLAN §7: the path as a line of stages, tracks, all languages, the track home and the atlas page
template; the "Your next language" view with its "same as" marks; search, ⌘K, Explore and the links from
Courses. Research note in `docs/redesign/polish/research/languages-home.md` first (owner's rule).
**Owns** `pages/learn-ink/InkLanguages.tsx` and new files beside it, `LanguagesCoursePage.tsx`, the
`/learn/languages` routes in `App.tsx`, its lines in `nav.ts`, `features.ts` and the sitemap.
**Second format**: a place on the home for each stage's checkpoint, for Keep it, and *Your language on one page* (PLAN §10),
made from the syntax cards. **Seen on 2026-12-22, to fix here:** the sidebar's Continue card says "Pl functions"
instead of the stop's title.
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
| **7 · Memory, records, errors** | `pl-memory`, `pl-structs` (new), `pl-debugging` (new), `pl-errors` (new), `pl-files` (new) | records without methods. Error messages are recorded from real compilers. Files: check what the runner's sandbox allows first. `pl-debugging` teaches one fixed way to debug: read the message, make it happen again, guess, check the guess, fix, run every test |
| **8 · Real programs** | `pl-modules` (new), `pl-testing` (new), `pl-projects` (new), `pl-next-language` (new) | the judge runs one file: modules are shown with real recorded builds. Three projects × seven languages, each in 5–8 judged steps, ending in a check of the design and style of your own code (names, small functions, no repeats) |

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

## Part 23 · Checkpoints

Six, one after each of stages 2 to 7 (PLAN §10): *Build it*, one useful program in four judged steps, and
*Prove it*, ten mixed questions and two tasks without hints or labels. All in seven languages. A build uses only what the
path has taught by then, and is a thing someone would really use. Passing first try marks the stage's stops as known,
without hiding them.
**Owns** `content/languages/checkpoints/<stage>/` and its page. The route and the place on the home come from part 2.
**Done when** someone who only read the lessons fails, and someone who did the tasks passes.

## Parts 24 and 25 · Practice sets

Four judged problems for each stop, under its last page: two like the lesson, one that mixes in an earlier stop, one hard.
Each with tests that catch the usual slips, three hints, two slips, and a solution in seven languages.

- **24**: stages 1 to 4 (15 stops, 60 problems). Builds the block that shows a set.
- **25**: stages 5 to 7, `pl-modules` and `pl-testing` (12 stops, 48 problems). A module or test problem is judged as one file.

**Owns** `content/languages/practice/<topic>/`. Problems are our own; never copied from a site or a book.
**Look out for**: no problem may be one of the lesson's own tasks with new numbers.

## Part 26 · Keep it, and lesson health

- **Keep it** (PLAN §10): what to bring back and when, from the stored attempts; the card for the home. India's day.
- **Lesson health**: a staff page in Admin: per page and language, wrong first answers, tries per task, where people stop.
  Counts only, no names; a page is shown only once at least ten people have used it.

**Owns** `src/learn/keep.js`, `src/learn/health.js`, their routes and tests, and its own components. It records what the format
does not store yet (which wrong option, which slip) through a format pull request.

## Part 27 · Fresh eyes

Reviews every finished stop, chapter, checkpoint and set against the twelve lines of PLAN §9. Someone who wrote none of it.
It takes each lesson as a student would, in Python and in one of C, Go or Rust: answers wrongly on purpose, writes the
tasks without the hints, covers the words and watches. It looks for what a checker can't: a true but confusing
picture, a task that doesn't need the idea, unnatural code, a jump too big.
**Writes** `docs/languages/review/<part>.md`: the line, the page, what is wrong, how to fix it. It changes no lesson; the part
that wrote it fixes it, and part 27 looks again. **A topic launches only with twelve yeses.** Two threads can share this
part: one for the path, one for the tracks.

## Part 22 · The final pass

After part 27. Walk the whole course as a new student in Python, then again in Go as someone who knows Python, then one
track from start to end. Fix what only shows when it is all together: repeated words, one thing drawn two ways,
a missing link, a slow page, a term used before its stop. Remove the old format, blocks nobody uses and
`curriculum.ts`'s leftovers. Link the language subjects' skills in Courses to these lessons. Update `AGENTS.md`. Report what
is there, with numbers counted, not guessed. Then the launch.

## Starting a thread

> Build **part N** of the programming languages course in Gurudeep306/Nexora. Read `AGENTS.md`,
> `docs/languages/PLAN.md`, then part N in `docs/languages/PARTS.md`, and follow them. Edit only the files your
> part owns. One topic per pull request, based on the launch branch `claude/project-thread-u9ldip`. Keep `docs/languages/status/<N>.md` true.
