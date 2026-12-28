# Computer Organisation and Architecture (`coa`): the job book

How separate sessions write this course at the same time. Read this first, then:

| File | What it holds |
|---|---|
| [`docs/gate/coa/OUTLINE.md`](../coa/OUTLINE.md) | Every lesson with its fixed slug, every kind of question with its animation, all 272 past questions |
| [`docs/teaching/FLOW.md`](../../teaching/FLOW.md) | How a lesson opens and explains |
| [`docs/gate/toc/BENCHMARK.md`](../toc/BENCHMARK.md), [`docs/gate/cn/BENCHMARK.md`](../cn/BENCHMARK.md) §1 and §2 | The bar for lessons, for formulas and for animations |
| [`docs/ui/computer-figures.md`](../../ui/computer-figures.md) (and [`network-figures.md`](../../ui/network-figures.md) under it) | How every figure is made, and [the look](../../ui/computer-figures.md#the-look): real boards and real objects, never icons |
| [`README.md`](README.md) | The pipeline: folders, frontmatter, checks |

**Where they differ:** the owner's words, then `FLOW.md`, this file, the benchmarks, `README.md`.
**The model:** `content/gate-notes/coa/02-the-whole-computer/02-instruction-cycle.md`, read at `/courses/coa/instruction-cycle`, with its figures
`machines/coa-02-*.json` and its check `_checks/coa/ch02_instruction_cycle.py`. Every lesson is held to it.

## What the owner asked for (2026-12-28)

- The best place in the world to learn this subject, and very visual: it is a subject you understand by seeing it.
- From scratch to the top, in order. At one point the whole computer is explained, with everything in it.
- Proper diagrams, animations from start to end, pictures the reader can **work with**, in the GATE part too.
- Explained as a very good teacher would.
- The GATE syllabus first, complete. After it an extra part: how computers became what they are today.

## The syllabus (GATE 2027, official)

“Instruction set and addressing modes. Design of arithmetic and logic unit (ALU). Design of control unit – hardwired and microprogrammed. Memory interfacing and
hierarchy: performance, cache memory mapping. I/O interface (interrupt and DMA). Instruction pipelining, pipeline hazards.” New against 2026: the design of the ALU
and of both control units, and memory interfacing, are named.

**Taught in Digital Logic, link and never teach twice:** number systems, two's complement, floating point, Booth, gates and minimising, flip-flops in depth, counters,
PLA. **Taught in Operating Systems:** page replacement, disk scheduling. One line of reminder and a link.

## Who owns what

| Part | Chapters | Lessons | Past questions | Views files |
|---|---|---|---|---|
| **A** From a switch to the whole computer, performance | `01`, `02` (without lesson 02), `03` | 11 | 9 | `logic.ts`, `cpu.ts`, `speed.ts` |
| **B** Instructions | `04` | 8 | 49 | `formats.ts`, `modes.ts` |
| **C** ALU, data path, control | `05`, `06` | 10 | 18 | `alu.ts`, `control.ts` |
| **D** Pipelining | `07` | 9 | 56 | `pipeline.ts`, `hazards.ts` |
| **E** Main memory, disk, virtual memory | `08`, `10` | 8 | 35 | `memory.ts`, `disk.ts` |
| **F** Cache | `09` | 9 | 71 | `cache.ts` |
| **Base** Input and output, the whole machine, the course home, joining all parts | the model lesson, `11`, `12` | 10 | 34 | `io.ts`, `revision.ts`, `course.ts`, `story.ts`, `example.ts` |
| **Beyond** How computers became what they are | from `13`, outline `docs/gate/coa/BEYOND.md` | | 0 | `evolution.ts`, `modern.ts`, `gpu.ts`, `today.ts` |

**Yours alone:** your chapter folders (`_meta.json`, lessons, `practice.json`); figures `coa/machines/coa-NN-….json` with your chapter numbers; your views files in
`client/src/motion/computer/views/` (they exist, are registered, and are empty except `logic.ts` and `cpu.ts`); new files `computer/rules/<topic>.ts`,
`computer/boards/<name>.ts` and folders `computer/<views file>/`; checks `_checks/coa/chNN_*.py` and `_checks/coa/_<topic>.py`; tests `tests/computer-<topic>.test.js`;
errata `_errata/coa-NN.md`.

| Shared file | Rule |
|---|---|
| `computer/panels/`, `picture.ts`, `spec.ts`, `computer.css`, `rules/n16.ts`, `boards/computer.ts`, `client/src/motion/network/`, `motion/compiler/` | The base. Found a bug, or need a shape? A small addition in a commit of its own, reported, so the others get it. Never change what is there |
| `_checks/coa/coalib.py`, `_practice.py`, `_tricks.py`, `_n16.py` | Add, never change |
| `src/gate/solutions/<paper>.json` | Only your own question ids. Never reformat the file |
| `docs/gate/coa/OUTLINE.md` | Only your own chapters and their rows in the table |
| `coa/_meta.json`, `content/nexus/coa.json`, `content/syllabus/`, `AGENTS.md`, this file | The base |
| `src/gate/notes/*.json`, `coa/_coverage.md`, `content/courses/_tree.json`, `client/src/lib/site-counts.json` | Built by scripts. **Do not commit them on your branch** (`git checkout -- <file>` before each commit); the shared branch builds them |

A part may split or join lessons inside its own chapters when its plan is better: change the outline (rows, slugs, totals), keep the slugs that stay, say it in the report.

## Branches

- **The shared branch is `claude/project-thread-36pc8g`** until its pull request is merged, `main` after that. Start yours from it, and merge it again now and then.
- Push after every finished lesson. Unpushed work is lost when a session stops.
- **Parts do not merge to `main`** and open no pull request there: report the branch and what is finished. The base merges it in, builds the shared files and
  releases. The subject is `hidden` (staff only) until the GATE part is complete.
- Links to lessons of another part (`lesson:slug`) fail the build until that lesson exists. Write its name in plain words; the base makes the links at the end.

## A lesson

1. **Opening** as in `FLOW.md`: a real problem, `:::why`, `:::terms`, then **the idea on something from daily life as a figure**, then the same thing in hardware.
   Set `"flow": true` in the chapter's `_meta.json`.
2. **One main figure the reader works with** (the *Live* line of the outline): tap a switch, write a program, pull a number. Not one lesson without it. The reader changes
   something, and what follows is computed. A control that only changes a colour does not count.
3. **From known to new:** a new machine is drawn out of the last one. The whole computer of chapter 2 keeps its places and colours; the bus, the control unit, the
   pipeline and the cache are the same parts looked at more closely.
4. **One `##` section for each kind of question** of the outline: Picture it, the figure, the **Rule**, a worked example with `why` on every step, **Spot it:**, one or two
   `:::trick`, three or more folded examples (easy, medium, gate; at least two with a figure), the past questions, our own questions.
5. **Every formula is derived in a figure first** (`cn/BENCHMARK.md` §1) and has a worked example of its own. List it in `docs/gate/coa/formulas/NN.json` in the shape
   given there: the formula sheet of chapter 12 is made from these files.
6. **`:::world`**: a real chip, phone or program where it is seen, with a source, and when it is **not** so.
7. **`practice.json`**: at least five questions with `common_wrong`, ids `nx-coa-NN-MM-qKK`.
8. **Past questions:** work the key out in the check, then give its solution a `shortcut` (`Works when`, `Fails when`). Say which assumption the key uses, above all in
   pipelines: may a register be written and read in one cycle, is there forwarding, where is a branch decided. A wrong key: `_errata/coa-NN.md`, and report it.
9. **`:::summary`**, at most seven lines.

## Words

| Say | Not |
|---|---|
| processor (once: CPU) | microprocessor, engine |
| trip to memory; memory cycle only where a question says so | memory reference, memory access as three different things |
| the clock ticks, a cycle | T-state, except in old questions |
| MDR (once: MBR) | both in turn |
| line (of a cache), block (of memory) | block and line mixed |
| KB, MB with 1 K = 1024 for memory; 10⁶ for rates, unless the question says otherwise | |

Short plain sentences, points before paragraphs, no long dashes. Every word is explained before it is used.

## Tools each part leaves behind

A part whose questions are worked out by the same steps writes a rules file once, and every figure, answer and check uses it: **D** a pipeline simulator (stages, cycles per
stage, forwarding, where a branch is decided, delay slots), **F** a cache simulator (size, block, ways, FIFO, LRU, optimal, write rules, two levels) and an address
splitter, **B** an effective-address evaluator and a counter of opcodes, **C** register transfers on one, two and three buses, **E** chips and decoders, disk time.
Each has its second engine in Python.

## Facts

Check against Hamacher, Vranesic and Zaky, *Computer Organization*; Patterson and Hennessy, *Computer Organization and Design*; Hennessy and Patterson, *Computer
Architecture: A Quantitative Approach*; Mano, *Computer System Architecture*; manuals of the maker for a real chip. All text, examples and drawings are our own.

## Order of work, and the checks

1. Read the files above and the model lesson **in the browser**. Read every past question of yours in full.
2. The rules file and its proof, then one lesson completely, looked at on a wide screen and at 360 px, light and dark. Push. Then the next.
3. A second pass over all of them: missing kinds of question, figures that only decorate, sentences a beginner cannot follow.

```bash
npm run notes:build                                   # about a minute; refuses a figure that does not fit
node scripts/gate-notes/toc-benchmark.mjs coa 04      # the measured part of the bar, for chapter 04
node scripts/gate-notes/flow-check.mjs coa 04         # the opening
python3 scripts/gate-notes/run_checks.py coa          # every number again
node --test tests/computer-*.test.js                  # figures, N16, your rules
cd client && npx tsc -b && npx oxlint src/motion/computer
```

A report names: the branch, the lessons that are finished, what was looked at, wrong keys, changes to shared files, what is open.
