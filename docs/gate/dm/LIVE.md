# Discrete Mathematics: worlds the reader builds

On 2026-12-29 this subject had 392 past questions, 5 of its 33 planned lessons ([`_outline.md`](../../../content/gate-notes/dm/_outline.md)), and no figure the reader could
change. This page is the plan for both: live figures for the lessons that are there, then the missing chapters, one at a time.

**What the owner asked for (2026-12-28 and 29):** the live subjects one at a time, each with its own content; nothing that feels like a ready-made video, but
something to work in and look into; premium and real, never cartoonish.

**What does not change:** text, ids, past questions, practice, Labs and recorded animations of the five lessons. No history chapter.

## The idea of the course: find the world that breaks it

Every claim of this subject says that something holds in **all** cases. So every figure lets the reader look for the one case that breaks it, and says honestly
when there is none, and why. The same move carries all eight chapters: a row of a truth table, a board with pieces, a relation drawn with arrows, a group table, a
graph on the desk.

## The main live figure of each lesson

*Change* is what the reader does; what follows is worked out, never typed. ✓ is built.

| Lesson | Change | What they see |
|---|---|---|
| propositions-connectives ✓ | letters, own formula | truth climbing the tree; four promises, two truths; chains that count |
| equivalence-normal-forms ✓ | formulas, wishes, corners, clauses, kits | laws that hold or break; forcing a formula false; the cube of worlds; Post's families |
| inference-resolution ✓ | premises, cards, statements | worlds falling away; the counterexample; the way to □; who is lying |
| predicates-quantifiers ✓ | a 3D board of pieces and arrows | ∀ and ∃ checked piece by piece; the order of quantifiers; “exactly one” |
| quantifier-laws-validity ✓ | the same board | counter-worlds for the wrong laws; worlds that cannot exist |
| sets ✓ | elements in circles and boxes, own expressions | identities region by region; element or subset in 3D; counts as free choices |
| relations ✓ | arrows and the matrix at once | which property the last arrow broke, and the smallest repair; Warshall round by round; counts cell by cell |
| equivalence-relations ✓ | elements moved between classes | the square falling into blocks; ∩ and ∪ as rows and columns; every partition in turn |
| functions ✓ | arrows between two sets | one-one, onto, composed, turned round; images against preimages; all functions counted |
| countability-proofs ✓ | the list and the digits, dominoes | the diagonal that is on no list; an endless square numbered; the step that does not reach |
| posets-hasse ✓ | a relation, or a set of divisors | the order combed into its Hasse diagram; bounds; layers and chains; every line that keeps the order |
| lattices ✓ | two elements | the bounds and the nearest one; partners; how often the distributive law fails; divisors as a block in 3D |
| binary-operations ✓ | the operation's table, an own rule | the evidence for each law, and the triple that breaks associativity |
| groups ✓ | turns of a solid in 3D, cells of a table | two turns making one; a table that fills itself; the walk of one element |
| subgroups-lagrange ✓ | an element, a subgroup | who visits everyone; cosets tiling the group, left and right |
| modular-rings-fields ✓ | the modulus, a large power | powers in a circle; three lines instead of 111 digits; who has an inverse |
| counting-basics | the choices | the tree of cases, and when it is a product |
| combinations-binomial | a path on a grid | every path is a choice |
| distributions | balls and bars | one row of signs for each way to share |
| inclusion-exclusion | overlapping sets | what is counted twice, taken out, put back |
| pigeonhole | the items | the box that must be crowded |
| sums-series | the terms | areas; sums that fold up |
| forming-recurrences | the first step | the problem opening into smaller copies |
| solving-recurrences | the coefficients | the roots, and which one wins |
| generating-functions | the factors | coefficients as countings |
| graph-basics ✓ | a graph on the desk, a list of degrees, a rule | every edge counted at both ends; which lists are possible; walks in the powers of the matrix |
| isomorphism-complements ✓ | two graphs | one dragged onto the other, or the reason it cannot be |
| connectivity ✓ | a vertex or an edge taken out | the graph falling apart |
| trees ✓ | edges | cycles closing, trees spanning |
| euler-hamilton ✓ | a walk | the vertex where it gets stuck |
| planarity ✓ | vertices, a body in 3D | crossings, a body opened and laid flat, faces, Euler's sum |
| colouring ✓ | colours | the clash; how few will do |
| matching-covers ✓ | edges | augmenting paths; the cover that proves it is the most |

## Order of work

1. ✓ The five lessons that are there.
2. ✓ Chapter 3, sets, relations and functions, ✓ chapter 4, orders and lattices, and ✓ chapter 5, operations, groups and rings.
3. ✓ Chapter 8, graph theory, the chapter with the most past questions.
4. Chapters 6 and 7, counting and recurrences.

Each chapter is one pull request, and goes live after the owner's yes. Text of a new chapter follows [`docs/teaching/FLOW.md`](../../teaching/FLOW.md) and the pipeline in
[`notes-pipeline/dm.md`](../notes-pipeline/dm.md). How the logic figures are made: [`docs/ui/logic-figures.md`](../../ui/logic-figures.md); those of
chapters 3 and 4: [`docs/ui/sets-figures.md`](../../ui/sets-figures.md); those of chapter 5: [`docs/ui/group-figures.md`](../../ui/group-figures.md);
those of chapter 8: [`docs/ui/graph-figures.md`](../../ui/graph-figures.md).
