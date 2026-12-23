# Discrete Mathematics: the benchmark

**The bar is [`docs/gate/toc/BENCHMARK.md`](../toc/BENCHMARK.md), all of it**: the eight parts of a category, the
numbers, the wording, the figures, the tricks, the proofs and the checks before a pull request. Read it first, and
open `/courses/toc/dfa` and `/courses/cd` beside your own lesson. This page holds only what is different here.

| In the `toc` page | Here |
|---|---|
| `node scripts/gate-notes/toc-benchmark.mjs NN` | `node scripts/gate-notes/toc-benchmark.mjs dm NN` |
| `python3 scripts/gate-notes/run_checks.py toc` | `python3 scripts/gate-notes/run_checks.py dm` |
| `_checks/toc/toclib.py`, `_tricks.py` | `_checks/dm/` : `logiclib`, `predlib`, `rellib`, `graphlib`, `_bank.py`, `_tricks.py` |
| `tests/automata.test.js` | `tests/discrete-figures.test.js` |
| Figure files `toc-NN-…`, practice ids `nx-toc-NN-MM-…` | `dm-NN-…`, `nx-dm-NN-MM-…` |
| Look at figures in `/viz-lab?machine=toc/…` | `/viz-lab?machine=dm/…` |

## What this subject needs on top

1. **See it, then say it.** The definition comes after a figure in which the reader has already seen the thing happen. A
   definition is at most two sentences, then one thing that has the property and one that just misses it.
2. **The reader's own formula, relation, group or graph.** The main figure of a category runs on whatever the reader types,
   with the same code that drew ours. A figure that shows only our case needs a reason (a printed exam drawing is one).
3. **Break it.** For every property the reader can make it fail and sees the exact witness: the row, the pair, the edge, the
   element without an inverse. “Not transitive” is always shown as the pair that is missing.
4. **Count by building, then by formula.** A formula is shown on a case small enough to list, and the list and the formula
   agree on screen. Every formula says when it does not apply (repeats, order, identical boxes, empty boxes).
5. **A short proof is a picture.** Where a result is asked in GATE, give the reason in three or four animated steps. No
   theorem is only stated; a long proof (Kuratowski, Hall, four colours) is named as a fact with what it lets you decide.
6. **The fast way for the exam.** Each category says how to eliminate options: which small case to try (n = 1, 2, 3; one
   element; the empty set; K₃ and C₄), and when a small case is not enough to prove an option.
7. **Conventions are said once, where they matter**: is 0 a natural number, are the boxes identical, is the graph simple, may
   the domain be empty? Say what the question's own words settle, and never let a figure decide silently.

## Words and symbols, the same in every chapter

- Logic: ¬ ∧ ∨ → ↔ ⊕, `T` and `F`; ∀x P(x), ∃x P(x). A formula is a **tautology**, a **contradiction** or a
  **contingency**; “valid” is said of first-order formulas and arguments. The domain is never empty unless a question says so.
- Sets: ∪ ∩ − ⊕, complement `A'` in figures and $\overline{A}$ in text, |A|, P(A), ∅. ℕ starts at 0 or 1 as the question
  says; write “positive integers” when it matters.
- Relations: `a R b`; S ∘ R means R first, then S. Order diagrams go upwards. Least, greatest, minimal, maximal, lub and glb.
- Groups: `e` identity, `a⁻¹` inverse, |a| order of an element, |G| order of the group, ⟨a⟩, ℤₙ under addition, ℤₙ* under
  multiplication.
- Graphs: **vertex** and **edge**; n vertices and m edges; simple and undirected unless the text says so; walk, then
  **trail** (no edge twice), then **path** (no vertex twice); Kₙ, Cₙ, Pₙ (n vertices), Wₙ (**the lesson says each time how
  many vertices it has**, as papers and books differ), Kₘ,ₙ; χ, χ′, δ, Δ, α, κ, λ.
- “C(n, r)” in figures and $\binom{n}{r}$ in text.

## Facts that books and notes get wrong

- An implication with a false left side is **true**; “p only if q” is p → q; “p unless q” is ¬q → p.
- ∀x (P(x) → Q(x)) goes with →, ∃x (P(x) ∧ Q(x)) with ∧. ∃y ∀x implies ∀x ∃y, never the other way.
- Symmetric and transitive do **not** give reflexive: an element may be in no pair.
- Antisymmetric is not “not symmetric”: a relation can be both, or neither.
- A maximal element need not be greatest. Only in a finite order does a single maximal element have to be the greatest.
- A subset of a lattice can be a lattice and still not a sublattice.
- The converse of Lagrange fails: A₄ has order 12 and no subgroup of order 6. Every group of order below 6 is abelian.
- m ≤ 3n − 6 does **not** prove a graph planar. It needs n ≥ 3 and a simple graph.
- Dirac's and Ore's conditions are enough for a Hamiltonian cycle, never needed: C₅ fails both.
- Big degree does not mean big χ: Kₙ,ₙ has χ = 2. Every graph has χ ≤ Δ + 1.
- König's theorem (largest matching = smallest vertex cover) is for bipartite graphs; K₃ has 1 and 2.
- Equal degree sequences do **not** prove two graphs isomorphic.
- When f(n) in a linear recurrence has the shape of a root of the characteristic equation, the guess is multiplied by n as often
  as that root is repeated.

`content/gate-notes/_errata/dm.md` lists more, found in reference notes. If a sentence begins with “every”, “always” or
“never”, its proof or its search for a counterexample is in your check script.
