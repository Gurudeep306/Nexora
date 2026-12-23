# Compiler Design: the benchmark

**The bar is [`docs/gate/toc/BENCHMARK.md`](../toc/BENCHMARK.md), all of it**: the eight parts of a category, the
numbers, the wording, the figures, the tricks, the proofs and the checks before a pull request. Read it first, and
open `/courses/toc/dfa` and `/courses/toc/dfa-design` beside your own lesson. This page holds only what is different here.

| In the `toc` page | Here |
|---|---|
| `node scripts/gate-notes/toc-benchmark.mjs NN` | `node scripts/gate-notes/toc-benchmark.mjs cd NN` |
| `python3 scripts/gate-notes/run_checks.py toc` | `python3 scripts/gate-notes/run_checks.py cd` |
| `_checks/toc/toclib.py`, `_tricks.py` | `_checks/cd/cdlib.py`, `_checks/cd/_tricks.py` |
| `tests/automata.test.js` | `tests/compiler-figures.test.js` |
| Figure files `toc-NN-…`, practice ids `nx-toc-NN-MM-…` | `cd-NN-…`, `nx-cd-NN-MM-…` |
| Look at figures in `/viz-lab?machine=toc/…` | `/viz-lab?machine=cd/…` |

## What this subject needs on top

1. **The reader's own grammar, program or expression.** Compiler Design is a subject of procedures, so the main figure of
   a category runs the procedure on whatever the reader types, with the same code that drew ours. A figure that can only
   show our own case needs a reason.
2. **One running example.** `position = initial + rate * 60` is the statement that goes through every phase in chapter 1.
   Chapters 2, 7, 8, 11 and 13 meet it again once each. Everywhere else choose the smallest example that shows the point.
3. **Show the table filling, never a finished table alone.** A table (LL(1), ACTION and GOTO, IN and OUT, triples) appears
   one cell or row at a time, with the reason for that cell. At rest it shows the finished picture.
4. **Cause before cure.** Show the conflict, the wrong output or the wasted register first, then the method that removes it.
5. **Hand method and time.** A category whose procedure is long says how to do only the part the question asks: "you need
   two cells, not the table". That is usually the trick.
6. **Conventions are said once, where they matter.** Is ENTRY a node? Is the final result a temporary? Does the count
   include ε-items? Questions differ; say what the question's own words settle, and never let a figure decide silently.

## Words and symbols, the same in every chapter

- Say **variable** for a nonterminal and **token** or **terminal** for a terminal, as the TOC course does. The first
  lesson that uses it says once that exam papers write "non-terminal".
- Rules are written `E → E + T`, with spaces between symbols; the end of the input is `$`; the empty string is ε; a new
  variable is `E'`; the dot of an item is `•`; an LR(1) item is `A → α • β, a`.
- `FIRST(X)`, `FOLLOW(X)`, `M[A, t]`, `IN[B]`, `OUT[B]`, `USE`, `DEF` are written like this in text, KaTeX and figures.
- LR(1) and CLR(1) are the same parser. Say **CLR(1)** for the method and **LR(1) item** for the item.
- Three-address lines are `t1 = a + b`; jumps are `goto L` and `if x < y goto L`.
- Programs are short C, unless the question is in Pascal. A question's own program keeps its language.

## Facts that books and notes get wrong

- "Every LL(1) grammar is LALR(1)" is **false**. Every LL(1) grammar is LR(1). The counterexample is proved in
  `_checks/cd/shared_tools.py`.
- Merging CLR(1) states can create reduce-reduce conflicts, never a new shift-reduce conflict.
- An SLR(1) or LALR(1) parser has as many states as the LR(0) automaton; CLR(1) has at least as many.
- No left recursion and left-factored does **not** make a grammar LL(1).
- Recursion needs a stack of activation records, not a heap.

If a sentence begins with "every", "always" or "never", its proof or its search for a counterexample is in your check script.
