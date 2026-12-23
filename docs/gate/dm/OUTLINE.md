# Discrete Mathematics: master outline

The job book, the split into parts and the rules are in
`docs/gate/notes-pipeline/dm.md`; the quality bar is `docs/gate/dm/BENCHMARK.md`.

Every one of the 392 `dm` questions in `src/gate/questions.json` is under exactly one lesson and one
problem category. `content/gate-notes/_checks/dm/outline_pyq_assignment.py` fails if one is missing or used twice.

- **Lesson heading:** `### dm-NN-MM-slug`. The file is `NN-chapter/MM-slug.md` with `id: slug`. Slugs are fixed:
  links and progress are stored by them.
- **Category table:** one row per kind of problem. Each row needs its own animation, a worked example, at least
  three folded examples, its PYQs, and at least one practice question of our own (two if a PYQ from 2016 or
  later is in the row).
- **The animation** column is the idea to show. A better one is welcome; a weaker one is not.
- **Bold ids** are from 2016 or later. **—** means no past question: the category is there because the syllabus
  names it, later ones need it, or it is an obvious next question.
- **Scope:** GATE = on the syllabus. GATE support = not named in the syllabus, but asked or needed.
- "Needs first" names lessons a student should have read. It never means one part waits for another.

## Chapters
| # | Chapter | Folder | Built by | Lessons | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|---|---|
| 1 | Propositional logic | `01-propositional-logic` | Part A | 4 | 17 | 42 | 8 |
| 2 | First-order logic | `02-predicate-logic` | Part B | 4 | 15 | 36 | 9 |
| 3 | Sets and proofs | `03-sets-and-proofs` | Part C | 4 | 13 | 22 | 2 |
| 4 | Relations | `04-relations` | Part D | 4 | 13 | 34 | 5 |
| 5 | Functions | `05-functions` | Part C | 3 | 10 | 24 | 4 |
| 6 | Partial orders and lattices | `06-posets-lattices` | Part E | 4 | 13 | 24 | 3 |
| 7 | Monoids and groups | `07-algebraic-structures` | Part F | 5 | 19 | 47 | 11 |
| 8 | Counting | `08-counting` | Part G | 4 | 16 | 35 | 7 |
| 9 | Inclusion–exclusion, pigeonhole and sums | `09-inclusion-pigeonhole-sums` | Part H | 3 | 10 | 17 | 2 |
| 10 | Recurrences and generating functions | `10-recurrences` | Part H | 3 | 11 | 21 | 9 |
| 11 | Graphs and degrees | `11-graphs` | Part I | 4 | 12 | 26 | 4 |
| 12 | Connectivity and trees | `12-connectivity-and-trees` | Part J | 4 | 14 | 29 | 7 |
| 13 | Tours and planar graphs | `13-tours-and-planarity` | Part K | 3 | 7 | 15 | 2 |
| 14 | Colouring, matching and covers | `14-colouring-and-matching` | Part L | 5 | 12 | 20 | 10 |
| 15 | Revision | `15-revision` | Part M | 3 | 2 | 0 | 0 |
| | **Total** | | | **57** | **184** | **392** | **83** |

## Chapter 1: Propositional logic

### dm-01-01-propositions-connectives · Statements, connectives and English

- Scope: GATE
- Goal: Turn an English sentence into a formula and a formula into its truth table, and never misread “only if” or “unless”.
- Needs first: none
- `pyq_topics`: dm/logic
- Traps: “p only if q” is p → q, not q → p; an implication with a false left side is true; “unless” means “if not”.
- PYQs: 14

| Category | The animation | PYQs |
|---|---|---|
| English into a formula | The sentence is cut into its simple parts, each part gets a letter, and the joining word turns into its connective; swapping “if” and “only if” turns the arrow round | **`cse-2024-2-cs-2`** **`cse-2017-2-cs-11`** `cse-2002-a-8` |
| Converse, inverse, contrapositive | Four cards on a square: turning the arrow and negating both sides move between them; cards with the same truth column join up | `cse-2014-3-cs-1` `cse-1998-a-5` |
| Fill a truth table and read it | Columns fill from the inside of the formula outwards, one connective at a time; the reader types any formula | `cse-2014-1-cs-53` `cse-1994-a-3-13` |
| A connective defined by its table | The strange operator's rows are laid over the known ones until one matches; then each option is run through it | `cse-2009-cs-24` `cse-2006-cs-28` |
| Some truths are given: what follows? | Only the rows that agree with the given facts stay lit; the question is read off those rows | **`cse-2017-1-cs-29`** **`cse-2016-1-cs-1`** **`cse-2016-2-cs-1`** `cse-2000-a-2-7` `cse-1995-a-44` |

### dm-01-02-tautologies · Tautology, contradiction or neither

- Scope: GATE
- Goal: Classify any formula in under a minute by trying to make it false.
- Needs first: propositions-connectives
- `pyq_topics`: dm/logic
- Traps: One false row is enough to refuse a tautology; satisfiable does not mean valid; “not a tautology” does not mean contradiction.
- PYQs: 13

| Category | The animation | PYQs |
|---|---|---|
| Try to make it false | The whole formula is set to F and the F is pushed down the tree; either two values clash (tautology) or a falsifying row drops out | **`cse-2021-2-cs-15`** `cse-2014-2-cs-53` `cse-1999-b-62-a` `cse-1997-a-17` `cse-1992-a-2-xvi` |
| Two formulas, two verdicts | Both formulas run over the same rows side by side; a tautology stays T to the end, the other shows its first F | **`cse-2021-1-cs-7`** `cse-2006-cs-27` `cse-2002-b-53-b` |
| Satisfiable, valid, unsatisfiable | A bar of all rows: all lit, none lit or some lit; each formula lands in its zone and its negation in the mirrored one | `cse-2004-cs-70` `cse-2001-a-3` `cse-1996-a-28` |
| Facts about formulas you cannot see | Unknown formulas are strips of T and F; the given fact forbids some patterns, and only what holds in all that are left is true | `cse-1999-b-62-b` `cse-1991-a-3-xii` |

### dm-01-03-equivalence-normal-forms · Equivalence, normal forms and complete sets

- Scope: GATE
- Goal: Decide equivalence by law or by table, write the canonical forms, and tell a complete set of connectives.
- Needs first: tautologies
- `pyq_topics`: dm/logic
- Traps: → is not associative and not commutative; ∨ on the left of → turns into ∧; every CNF clause removes rows, every DNF term adds them; EX-NOR alone is not complete.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Rewrite with the laws | A formula shrinks line by line, the changed part lit and the law named beside it; the truth column under it never changes | **`cse-2017-1-cs-1`** `cse-1993-ii-a-8-2` |
| Which of these are equivalent? | The truth columns of all options stand side by side; equal columns slide together into groups | `cse-2015-1-cs-14` `cse-2008-cs-31` `cse-2005-cs-40` |
| Canonical DNF and CNF | The T rows of the table become minterms, the F rows become maxterms with every letter flipped; the reader's own formula works | `cse-2007-cs-48` `cse-1995-b-61` |
| Is this set of connectives complete? | From the given connectives new ones are built until ¬ and ∧ appear; a set that fails is stopped by the property all its formulas share | `it-2008-it-1` |

### dm-01-04-inference-resolution · Valid arguments, rules and resolution

- Scope: GATE
- Goal: Check an argument by its critical rows, name the rule used, and refute with resolution.
- Needs first: tautologies
- `pyq_topics`: dm/logic
- Traps: An argument can be valid with a false conclusion; affirming the consequent and denying the antecedent are the two classic fallacies; resolution removes one pair at a time.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Does the conclusion follow? | Rows where a premise is F go dark; the conclusion is checked only on the rows left | `cse-2015-2-cs-3` `cse-2012-cs-1` `it-2004-it-31` `cse-1993-ii-b-18` |
| Resolution | Two clauses meet, one letter and its negation cancel, the rest joins; the tree narrows to the empty clause | `cse-2003-cs-72` |
| Truth-tellers and liars | Each person is tried as truthful and as liar; the world that contradicts itself fades | `cse-2015-3-cs-24` |
| Complete and consistent systems | A small axiom system loses one axiom: nothing new can be proved, so it stays consistent, but a theorem goes out of reach | `cse-1991-a-4-iv` |


## Chapter 2: First-order logic

### dm-02-01-predicates-quantifiers · From English to quantifiers

- Scope: GATE
- Goal: Translate “all”, “some”, “none”, “only” and “not all” without mixing up → and ∧.
- Needs first: propositions-connectives
- `pyq_topics`: dm/logic
- Traps: ∀ goes with →, ∃ goes with ∧; “gold and silver are precious” needs ∨; “not all” is ∃ with ¬ inside.
- PYQs: 12

| Category | The animation | PYQs |
|---|---|---|
| All A are B, some A are B | A small world of people with their properties: the formula walks over them; ∀ with ∧ fails at the first outsider, ∃ with → is true for the wrong reason | `cse-2012-cs-13` `cse-2009-cs-23` `cse-2006-cs-26` |
| Not all, none, only | One world is changed until each sentence flips; the two ways to write “not all” flip together | `cse-2014-1-cs-1` `cse-2014-3-cs-53` `cse-2013-cs-27` `cse-2007-cs-22` |
| Two quantifiers in one sentence | A grid of who likes whom: the sentence asks for a mark in every row, for one full row, or for one full column | **`cse-2026-2-cs-1`** `cse-2008-cs-30` `cse-2005-cs-41` `cse-2004-cs-23` |
| Exactly one | “At least one” and “at most one” are two tests; the grid row passes only when both do | **`cse-2025-1-cs-38`** |

### dm-02-02-nested-quantifiers · Order, negation and reading formulas

- Scope: GATE
- Goal: Push a negation through any chain of quantifiers, and say in plain words what a formula means.
- Needs first: predicates-quantifiers
- `pyq_topics`: dm/logic
- Traps: ∃x∀y implies ∀y∃x, never the other way; ¬(A → B) is A ∧ ¬B, so the quantified implication turns into “and”.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| ∀∃ against ∃∀ | The same grid: every row has a mark, then the marks are pulled into one column; one witness must now serve all | — |
| Push the negation in | The ¬ walks to the right and flips each quantifier it passes; at the end it splits the → | `cse-2013-cs-47` `cse-2009-cs-26` `it-2008-it-22` `it-2004-it-3` |
| Prove or break a claim | For ∀ one bad element ends the claim, for ∃ one good one proves it; the search stops at the deciding element | **`cse-2023-cs-16`** |
| What does this formula say? | The formula is read inside out over 1, 2, 3, …: numbers that pass stay lit, and the property gets its name | **`cse-2019-cs-35`** `cse-2011-cs-30` `cse-2010-cs-30` |

### dm-02-03-quantifier-laws-validity · Which quantifier laws are valid?

- Scope: GATE
- Goal: Know the two-way laws, the one-way laws and the two-element world that breaks each wrong direction.
- Needs first: nested-quantifiers
- `pyq_topics`: dm/logic
- Traps: ∀ splits over ∧ and ∃ over ∨; the other two work one way only; pulling ∀ out of the left side of → turns it into ∃.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Valid, or broken by a tiny world? | A world of two elements is filled so that the left side is true and the right side false; when no filling does it, the law holds | **`cse-2016-2-cs-27`** `cse-2015-2-cs-55` `it-2007-cs-21` `it-2005-cs-36` `cse-2003-cs-32` `cse-1992-a-2-xv` |
| Move a quantifier past a formula without x | W stands outside like a constant; it is let in and out of the big AND or OR, and on the left of → the quantifier flips | **`cse-2020-cs-39`** `it-2008-it-21` |
| What does ∀x∃y R imply? | Each candidate sentence is tested on the grids that satisfy it; one grid is enough to refuse it | **`cse-2017-1-cs-2`** |
| Induction as a formula | Truth runs along 0, 1, 2, …: a start and a step light everything after the start, and nothing before it | **`cse-2025-2-cs-5`** |

### dm-02-04-models · Interpretations, models and logic programs

- Scope: GATE
- Goal: Check a formula in a given world, and say how small or large its models can be.
- Needs first: quantifier-laws-validity
- `pyq_topics`: dm/logic
- Traps: Valid means true in every non-empty world; satisfiable means true in one; ∃…∃∀…∀ sentences without function symbols have a small model if they have any.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| True in this world? | The formula is run over the given domain, one element at a time, inner quantifier first | `it-2006-cs-21` `cse-2003-cs-33` |
| How small, how large can a model be? | The witnesses of the ∃s are kept and everything else is dropped: the ∀s still hold; beside it a chain that can never close | **`cse-2018-cs-28`** `cse-1991-b-15-b` |
| Clauses with variables, and logic programs | A rule's free variables are bound by ∀; a variable only on the right becomes ∃; the clauses are resolved to the empty clause | `cse-2003-cs-71` `cse-1992-b-15-a` |


## Chapter 3: Sets and proofs

### dm-03-01-sets · Sets, power sets and counting subsets

- Scope: GATE
- Goal: Tell ∈ from ⊆ with sets inside sets, and count subsets and pairs of subsets by one choice per element.
- Needs first: none
- `pyq_topics`: dm/sets, dm/combinatorics
- Traps: ∅ is a subset of every set but an element of few; {∅} has one element; A ⊆ B leaves three choices per element, not four.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Element or subset? | Boxes inside boxes: opening one level shows the elements; a subset is a new box round some of them | `cse-2015-1-cs-16` `cse-2000-a-2-6` `cse-1995-a-20` |
| The power set and its size | Each new element doubles the list: every old subset once without it and once with it | `cse-2015-2-cs-18` `cse-2001-b-51-a` `cse-1993-ii-a-8-4` |
| Pairs of subsets | Every element chooses its place in a small tree: in both, only in B, in neither; the choices multiply | **`cse-2021-2-cs-50`** |

### dm-03-02-set-identities · Simplify and compare set expressions

- Scope: GATE
- Goal: Settle any identity by shading regions or by one 0/1 row per region.
- Needs first: sets
- `pyq_topics`: dm/sets
- Traps: Difference is neither commutative nor associative; Δ is addition mod 2, so ∩ spreads over Δ but ∪ does not.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Simplify with regions | The expression is shaded region by region on three circles; the finished shading is the shortest answer; the reader types an expression | `cse-2008-cs-2` `cse-1996-a-1` |
| Are X and Y equal? | Both sides are shaded at the same time on two diagrams; the first region that differs decides | `cse-2006-cs-22` `cse-2005-cs-8` |
| Symmetric difference and bit vectors | Two rows of bits are added without carry; equal bits cancel | `cse-2006-cs-50` `it-2006-cs-23` |
| Claims about all subsets | Subsets of a small set are lined up by size; each claim is tested with a pair picked from them | `cse-2015-3-cs-23` |

### dm-03-03-proofs · Proofs and induction

- Scope: GATE support
- Goal: Choose a proof method and write an induction with a base, a step and the place where the assumption is used.
- Needs first: none
- `pyq_topics`: dm/sets, dm/combinatorics, dm/recurrences
- Traps: An induction without its base proves nothing; the step may use the claim for n, never for n + 1; one example proves “some”, not “all”.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Write an induction proof | The first case falls and each case pushes the next; take out the base or one step and the run stops there; the polygon gains a corner and n − 1 diagonals | `cse-2001-b-51-b` `cse-1998-b-62-a` `cse-1995-b-71` |
| Direct, contrapositive, contradiction | One claim, three routes on a small map of statements; the blocked route shows why the other one is easier | `cse-2001-a-27` |
| gcd, lcm and prime factors | Two numbers as towers of primes: gcd keeps the lower tower, lcm the higher one, and together they use every block once | `cse-1991-b-15-a` |

### dm-03-04-countability · Countable and uncountable sets

- Scope: GATE
- Goal: Decide in one line whether a set of sets, functions or strings can be listed.
- Needs first: sets, proofs
- `pyq_topics`: dm/sets
- Traps: Finite subsets of ℕ are countable, all subsets are not; functions from a finite set to ℕ are countable, functions from ℕ to {0, 1} are not.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Can it be listed? | A finger runs through the grid of pairs along diagonals and gives each pair its number; ℚ, finite subsets and strings are put in the same grid | **`cse-2018-cs-27`** `cse-1994-a-3-9` |
| The diagonal argument | A list of 0/1 rows; the diagonal is flipped cell by cell, and the new row differs from every row of the list | — |
| Unions of finite and infinite sets | Finitely many boxes are filled from an endless supply: at least one never gets full | `cse-1993-ii-a-8-3` |


## Chapter 4: Relations

### dm-04-01-relation-properties · The properties of a relation

- Scope: GATE
- Goal: Check all six properties from a rule, a list of pairs or a matrix, with the pair that breaks each.
- Needs first: sets
- `pyq_topics`: dm/sets
- Traps: Symmetric and antisymmetric can both hold; the empty relation is symmetric and transitive; symmetric and transitive together do not give reflexive.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| Check a given list of pairs | The matrix and the arrows light together; each property looks at its own cells and stops at the pair that breaks it; the reader switches cells on and off | `cse-2009-cs-4` `cse-2002-a-42` `cse-1998-a-38` |
| Check a relation given by a rule | The rule fills a small matrix; the pattern on the diagonal and its mirror gives the answer, and a small counterexample confirms it | **`cse-2016-2-cs-26`** `cse-2015-2-cs-16` `cse-2015-3-cs-41` `cse-1996-a-27` `cse-1994-a-2-3` |
| Symmetric and transitive, so reflexive? | An element without any arrow stands alone: the proof never gets its first pair | `cse-1999-b-51-1` `cse-1999-b-51-2` `cse-1995-a-19` |

### dm-04-02-combining-relations · Composition, powers and closures

- Scope: GATE
- Goal: Compose relations, find when the powers repeat, and close a relation with the fewest new pairs.
- Needs first: relation-properties
- `pyq_topics`: dm/sets
- Traps: R⁰ is the identity, not the empty relation; one pass of adding pairs may not be enough for the transitive closure.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Compose two relations | Arrows A to B and B to C are joined at the middle; each joined pair becomes one arrow A to C | `it-2004-it-4` |
| When do the powers repeat? | Walkers take one arrow per tick; cycles of length 2 and 3 meet again after lcm ticks, after the tail is used up | `cse-1998-b-62-b` |
| Closures with the fewest pairs | Missing loops, mirrored arrows and shortcuts appear in turn; for the transitive closure each vertex opens as a stopover | `cse-2004-cs-24` `cse-2002-b-52-a` |

### dm-04-03-equivalence-relations · Equivalence relations and partitions

- Scope: GATE
- Goal: Test for an equivalence, name and count the classes, and go from partition to relation and back.
- Needs first: relation-properties
- `pyq_topics`: dm/sets
- Traps: Classes never overlap; the smallest equivalence relation has n pairs, not 0; the intersection of two is one, the union often is not.
- PYQs: 14

| Category | The animation | PYQs |
|---|---|---|
| Is it an equivalence relation? | Elements that are related pull together into groups; a relation that is not an equivalence leaves a chain that cannot close | **`cse-2026-2-cs-16`** `cse-2001-a-2` `cse-2000-a-2-5` `cse-1992-b-15-b` |
| Classes from a function or a preorder | Elements with the same output fall into the same box; the boxes match the outputs one to one | **`cse-2023-cs-39`** `cse-1997-b-58-a` `cse-1996-b-56` |
| From partition to pairs | The rows and columns are reordered until the ones form square blocks; each block of size k gives k² pairs | `cse-2007-cs-2` `cse-1998-b-63-a` `cse-1998-b-63-b` `cse-1998-a-6` |
| Union and intersection | Two sets of blocks are laid on each other: the intersection cuts them finer, the union leaves a missing shortcut | `cse-2005-cs-42` `cse-1998-a-7` |
| A property you have never seen | “Circular” is taken apart: feed it a reflexive pair and it becomes symmetry, feed it symmetry and it becomes transitivity | **`cse-2021-1-cs-43`** |

### dm-04-04-counting-relations · How many relations are there?

- Scope: GATE
- Goal: Count relations of every kind by free cells of the matrix, and equivalences by Bell numbers.
- Needs first: relation-properties, equivalence-relations
- `pyq_topics`: dm/sets
- Traps: Reflexive fixes the n diagonal cells; symmetric leaves n(n+1)/2 free cells; antisymmetric gives each mirrored pair three choices, not four.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Free cells of the matrix | Diagonal and mirrored pairs are coloured by the choices they still have; the choices multiply as the property changes | **`cse-2020-cs-17`** `cse-2010-cs-3` `cse-2002-b-51-a` `cse-1999-a-2` |
| Count the equivalence relations | The Bell triangle grows row by row, beside the partitions it counts | `cse-1997-a-43` |


## Chapter 5: Functions

### dm-05-01-functions · One-one, onto and inverse functions

- Scope: GATE
- Goal: Classify a function, find its inverse, and use sizes to decide what is possible.
- Needs first: relation-properties
- `pyq_topics`: dm/sets
- Traps: One-one and onto are separate questions; on finite sets of equal size each gives the other, on infinite sets not.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| One-one, onto, both? | Arrows land on targets: a target hit twice refuses one-one, an empty target refuses onto; the reader moves arrows | `cse-2001-b-52-a` `cse-2001-b-52-b` |
| Find the inverse | The arrows turn round; for a formula the two equations are solved for the old pair | `cse-1996-a-26` |
| What sizes allow a bijection? | Two rows of dots are paired off; what is left over decides | **`cse-2024-1-cs-22`** **`cse-2021-2-cs-11`** |
| A function defined by its own values | Numbers that must share a value are tied together, and the tied groups are counted | **`cse-2016-1-cs-28`** `cse-2014-3-cs-49` |

### dm-05-02-composition · Composition, images and preimages

- Scope: GATE
- Goal: Say which of f and g must be one-one or onto, and which image laws hold.
- Needs first: functions
- `pyq_topics`: dm/sets
- Traps: If g∘f is onto the outer one is onto; if it is one-one the inner one is one-one; f(A ∩ B) can be smaller than f(A) ∩ f(B).
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| The composition is onto or one-one | Three columns of dots; the inner function leaves some dots unused and the result stays onto | **`cse-2025-1-cs-7`** `cse-2005-cs-43` `it-2005-cs-31` |
| Images and preimages of sets | Two sets with nothing in common are sent to the same target: the image of the intersection is empty, the intersection of the images is not | `cse-2014-3-cs-2` `cse-2003-cs-37` `cse-2001-a-28` |

### dm-05-03-counting-functions · How many functions are there?

- Scope: GATE
- Goal: Count all, one-one, onto, increasing and Boolean functions by the choices of each input.
- Needs first: functions
- `pyq_topics`: dm/sets, dm/combinatorics
- Traps: n^m has the target size at the bottom; onto a 2-element set is 2^n − 2; an increasing function is only a choice of its values.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| All functions | Every input opens a branch per output; the levels multiply | `cse-2002-b-51-b` `cse-2002-b-51-c` `cse-1998-a-8` `cse-1996-a-3` |
| One-one and increasing functions | Each input leaves one output fewer; when the order is fixed the branches with the same outputs fall together | `cse-1997-b-57-a` `cse-1997-b-57-b` `cse-1997-b-57-c` `cse-1993-ii-a-8-6` |
| Onto a small set | From all functions those that miss an output are taken away | `cse-2012-cs-37` |
| Functions of functions | The input set itself is a set of functions: its size is worked out first and goes into the exponent | `cse-2014-1-cs-50` `cse-2006-cs-2` |


## Chapter 6: Partial orders and lattices

### dm-06-01-posets · Partial orders and Hasse diagrams

- Scope: GATE
- Goal: Test an order, draw its Hasse diagram and count the edges.
- Needs first: relation-properties
- `pyq_topics`: dm/posets
- Traps: The strict < is not reflexive, so it is no partial order in this sense; two elements may be incomparable; the Hasse diagram keeps only direct steps.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Is it a partial order? | The three properties are tested on pairs; a cycle or a missing loop stops the test and is shown | `cse-2006-cs-4` `cse-1997-b-58-b` `cse-1993-ii-a-8-5` |
| Draw the Hasse diagram | Loops go, shortcuts go, and what is left rises into levels; the reader picks a number and gets its divisors | `cse-1996-a-2` |
| Orders on pairs, digits and partitions | One element is held and the grid of pairs splits into above, below and neither; with “first part first” the grid becomes one line | `cse-2007-cs-26` `it-2007-cs-23` `cse-1998-b-63-c` |

### dm-06-02-extremes-and-chains · Extremes, chains and total orders

- Scope: GATE
- Goal: Find minimal, maximal, least and greatest elements, longest chains, and count the total orders that contain a partial one.
- Needs first: posets
- `pyq_topics`: dm/posets, dm/sets
- Traps: Minimal is not least; a poset can have many minimal elements and no least one; the longest chain gives the number of antichains needed.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Minimal, least and what truth carries up | True is dropped on one element and flows to everything above it; elements not above it stay open | `cse-2014-2-cs-50` `cse-2003-cs-31` |
| Chains and antichains | The poset is sliced level by level into antichains; the longest chain takes one element from each slice | `it-2005-cs-32` `cse-1991-a-1-xiv` |
| Count the total orders | An element with nothing below it is taken off, again and again; the choices branch into a tree and its leaves are counted | **`cse-2024-2-cs-24`** `cse-1997-a-41` |

### dm-06-03-lattices · Is it a lattice?

- Scope: GATE
- Goal: Find the join and meet of any pair, and the pair that has none.
- Needs first: posets
- `pyq_topics`: dm/posets
- Traps: Two upper bounds that cannot be compared mean no least one; every finite lattice has a top and a bottom; complete lattices need bounds for every subset.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Join and meet of a pair | From two elements the common upper bounds light; the lowest of them is the join, if there is one lowest | `cse-2002-b-52-b` `cse-1999-a-28` `cse-1992-b-14-b` |
| Lattice or not? | Pairs are tried until one has two lowest upper bounds or none; the reader draws an order and gets the failing pair | **`cse-2017-2-cs-21`** `it-2008-it-28` `cse-1994-a-2-9` |
| What must be added to make a lattice? | The missing meet is asked for by a pair, and only that set is added | `cse-2004-cs-73` |
| Laws of join and meet | A law typed by the reader is worked out on a small lattice, side by side, until the two results agree or stand on different elements | — |

### dm-06-04-special-lattices · Distributive, complemented and Boolean lattices

- Scope: GATE
- Goal: Spot the pentagon and the diamond, find complements, and tell when a lattice is a Boolean algebra.
- Needs first: lattices
- `pyq_topics`: dm/posets
- Traps: In a distributive lattice a complement is unique, so two complements refuse it; a total order is distributive but rarely complemented; divisors of n form a Boolean algebra only when no square divides n.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Distributive? | Three elements are combined in both ways; in the pentagon and the diamond the two results land on different elements | `cse-2015-1-cs-34` `cse-2005-cs-9` |
| Find the complements | For one element, partners must join to the top and meet at the bottom; every candidate is tried | `cse-1997-a-18` |
| Boolean algebra or not? | Subsets of {a, b, c} settle into a cube; functions to {0, 1} and divisors of 30 land on the same cube, divisors of 12 do not | **`cse-2025-2-cs-32`** |


## Chapter 7: Monoids and groups

### dm-07-01-binary-operations · Operations, semigroups and monoids

- Scope: GATE
- Goal: Check closure, associativity, commutativity, identity and distributivity of any operation.
- Needs first: functions
- `pyq_topics`: dm/groups
- Traps: Commutative does not give associative; an identity must work on both sides; max on all integers has no identity.
- PYQs: 12

| Category | The animation | PYQs |
|---|---|---|
| Test the operation | Triples run through both bracketings; the first triple with two results refuses associativity; the reader's own formula or table works | **`cse-2024-1-cs-42`** `cse-2013-cs-1` `cse-1994-a-2-2` |
| Is there an identity? | A candidate row and column must copy the headings; each element is tried | `it-2006-cs-2` `cse-1997-a-16` |
| Semigroup, monoid or group? | A ladder of rules: the structure climbs while it passes and stops at the rule it breaks | **`cse-2025-1-cs-39`** `cse-2003-cs-7` |
| Read answers from two tables | Two small tables: every value for x and y is put through both equations | `cse-2003-cs-38` |
| Prove it from associativity alone | A product is bracketed in another way, line by line, until the claim appears | `cse-1998-b-64-a` `cse-1998-b-64-b` `cse-1998-b-64-c` `cse-1993-ii-c-28` |

### dm-07-02-groups · Groups and their tables

- Scope: GATE
- Goal: Decide whether a set with an operation is a group, find inverses, and complete a table.
- Needs first: binary-operations
- `pyq_topics`: dm/groups
- Traps: Zero has no inverse under ×; every row and column of a group table holds each element once; (ab)⁻¹ is b⁻¹a⁻¹; matrices with determinant 0 break the group.
- PYQs: 17

| Category | The animation | PYQs |
|---|---|---|
| Is it a group? | Four gates in a row: closed, associative, identity, inverses; the set stops at the gate it fails with the element that fails | **`cse-2023-cs-41`** `cse-2010-cs-4` `cse-2009-cs-1` `cse-2005-cs-46` `cse-2002-a-6` `cse-2000-b-4-a` `cse-2000-b-4-b` `cse-1996-a-4` `cse-1996-a-29` `cse-1995-a-42` |
| Inverses modulo n | On the row of a number the 1 is searched; numbers that share a factor with n never reach it | `cse-2006-cs-3` `cse-2005-cs-13` |
| Complete the table | Each empty cell is forced because its row and column already hold the others | `cse-2004-cs-72` |
| Abelian or not? | (ab)² and a²b² are written out and cancelled from both ends until ab = ba is left | **`cse-2022-cs-17`** `cse-1994-a-10` |
| Elements that are their own inverse | Every element is paired with its inverse; the ones left alone are counted, also in a product of groups | **`cse-2024-2-cs-53`** `cse-1992-b-14-a` |

### dm-07-03-cyclic-groups · Orders, generators and cyclic groups

- Scope: GATE
- Goal: Find the order of an element, all generators, and the groups of small order.
- Needs first: groups
- `pyq_topics`: dm/groups
- Traps: A generator reaches every element; ℤₙ has φ(n) of them; the Klein group has order 4 and no generator.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Find the generators | A pointer jumps by the element round the circle; a generator lands on every place before it comes home | `cse-2009-cs-22` |
| Which groups of this order exist? | Orders of the elements are compared: two groups of order 4 stand side by side and cannot be matched | `cse-2007-cs-21` |
| A group from its generators and rules | Words in x and y are shortened with the rules until no new word appears | `cse-2014-3-cs-50` |

### dm-07-04-subgroups-lagrange · Subgroups, cosets and Lagrange

- Scope: GATE
- Goal: Test a subgroup and use “its order divides the order of the group” in seconds.
- Needs first: cyclic-groups, equivalence-relations
- `pyq_topics`: dm/groups
- Traps: The union of two subgroups is seldom one; Lagrange gives the possible sizes, not a promise that each exists; a group of prime order is cyclic.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Possible sizes of a subgroup | The group is a floor of tiles; only blocks of equal size cover it, so the size must divide | **`cse-2021-1-cs-34`** **`cse-2020-cs-18`** **`cse-2018-cs-19`** `cse-2014-3-cs-3` |
| Cosets cover the group | aH is made by shifting H; two shifts are the same block or do not touch | `cse-1999-b-52-a` `cse-1999-b-52-b` `cse-1999-b-52-c` |
| Subgroup or not? | The product of two chosen elements must stay inside; for a union the escaping product is shown | `cse-1995-b-69-a` `cse-1995-b-69-b` |
| Conjugates and classes | Elements are grouped by g⁻¹bg; the reflexive test decides which relation is an equivalence | **`cse-2019-cs-10`** |

### dm-07-05-modular-arithmetic · Powers modulo n, rings and fields

- Scope: GATE support
- Goal: Compute a large power modulo n by its cycle, and tell a ring from a field.
- Needs first: cyclic-groups
- `pyq_topics`: dm/groups
- Traps: The cycle length divides p − 1 but may be smaller; a field needs an inverse for every element except 0; ℤₙ is a field only for prime n.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| A large power modulo n | Powers walk round a circle and come back to 1; the exponent is cut by the length of the round | **`cse-2019-cs-21`** **`cse-2016-2-cs-29`** `it-2007-cs-16` |
| Ring, integral domain or field? | The multiplication table without 0 is searched for a zero product, then for a 1 in every row | `it-2008-it-26` `cse-1994-b-38` |


## Chapter 8: Counting

### dm-08-01-counting-rules · The product, sum and complement rules

- Scope: GATE
- Goal: Break a count into independent choices, or count the opposite and subtract.
- Needs first: counting-functions
- `pyq_topics`: dm/combinatorics
- Traps: Fill the most restricted place first; adding is for either-or, multiplying for both; subtract what was counted twice.
- PYQs: 12

| Category | The animation | PYQs |
|---|---|---|
| One choice after another | A decision tree grows; equal branches fold into one factor; restricted places are filled first | `cse-2003-cs-5` `cse-2001-a-26` `cse-1991-a-1-xiii` |
| Count the opposite | All strings stand in a block; the ones without the pattern are lifted out by the choices per place | **`cse-2025-1-cs-20`** |
| The last ones are forced | A 0/1 square is filled freely except its last row and column, which parity decides | **`cse-2026-1-cs-2`** `cse-2014-1-cs-37` |
| Divisors and prime powers | A grid with one axis per prime: every cell is a divisor; for n! the multiples of p, p², … are counted in layers | `cse-2015-2-cs-9` `cse-2014-2-cs-49` `it-2008-it-24` `cse-1995-a-55-a` |
| Substrings and pairs of colours | A start and an end slide along the string; every pair is one substring | `cse-2004-cs-75` `cse-1998-a-23` |

### dm-08-02-permutations · Permutations and arrangements

- Scope: GATE
- Goal: Arrange with repeats, in circles, in fixed relative order, and use symmetry in place of counting.
- Needs first: counting-rules
- `pyq_topics`: dm/combinatorics
- Traps: Divide by the arrangements that look alike; a circle loses a factor n; “A before B” is a fixed share of all permutations.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Repeats and circles | Copies are marked, arranged, then the marks fade and equal rows fall together | — |
| Conditions on order | Only the places of the special elements matter: they are chosen first, the rest fills freely | **`cse-2023-cs-38`** |
| Use symmetry | Every element of A ∪ B is equally likely to hold the smallest value; the favourable ones are read off | `cse-2006-cs-24` |

### dm-08-03-combinations-binomial · Combinations, binomials and paths

- Scope: GATE
- Goal: Choose, prove an identity by counting twice, and count lattice paths and Catalan objects.
- Needs first: permutations
- `pyq_topics`: dm/combinatorics
- Traps: A path through a point multiplies, a forbidden point subtracts; half of all subsets have an odd size; Catalan is C(2n, n)/(n + 1).
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Choose, then everything is fixed | Which places belong to B is chosen; the sorted order then leaves one way | `cse-2003-cs-4` `cse-1999-a-3` |
| Count the same thing twice | A table is summed by rows and by columns; both totals are the same number | **`cse-2019-cs-5`** `cse-2006-cs-25` `cse-1994-a-2-4` |
| Lattice paths | Each point gets the sum of its two sources; a closed point sends 0 onward; the reader closes a point | `cse-2007-cs-84` `cse-2007-cs-85` |
| Catalan numbers | A path that crosses the line is mirrored at its first bad step, which counts the bad ones; trees, brackets and strings give the same number | **`cse-2016-2-cs-40`** `cse-1991-b-16-a` `cse-1991-a-2-iv` |

### dm-08-04-distributions · Balls into boxes

- Scope: GATE
- Goal: Say which things are identical, then use stars and bars, Stirling numbers or partitions.
- Needs first: combinations-binomial
- `pyq_topics`: dm/combinatorics
- Traps: Identical balls in distinct boxes are stars and bars; identical boxes too means a list of partitions; two colours of balls multiply.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| Stars and bars | Bars slide between stars; each position of the bars is one distribution; the reader sets balls and boxes | `cse-2015-3-cs-5` `it-2008-it-25` `cse-2000-b-5-a` `cse-2000-b-5-b` `cse-1999-a-27` |
| At least so many in each box | The required balls are placed first, the bars share the rest | `cse-2003-cs-34` `cse-2002-b-61-a` `cse-2002-b-61-b` `cse-2002-b-61-c` |
| Identical boxes | Shapes with rows that never grow are drawn one by one: each is one partition | **`cse-2022-cs-22`** |
| Distinct balls, distinct boxes, conditions | The fixed jobs are placed, the rest is split by cases on what is still missing | **`cse-2021-1-cs-19`** |


## Chapter 9: Inclusion–exclusion, pigeonhole and sums

### dm-09-01-inclusion-exclusion · Inclusion–exclusion and derangements

- Scope: GATE
- Goal: Count “at least one” and “none” with alternating sums, and use the table of derangements.
- Needs first: combinations-binomial
- `pyq_topics`: dm/combinatorics
- Traps: Divide by the lcm, not the product, when the numbers share factors; the triple overlap is added back; “exactly two” is not “at least two”.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Two or three overlapping groups | The regions show how often they have been counted: +, −, + brings every region to one | `it-2004-it-2` `cse-1998-a-39` `cse-1993-ii-b-17` |
| Divisible by one of, or by none | Multiples are struck out on a number strip; numbers struck twice are given back; the reader sets the divisors | **`cse-2017-1-cs-47`** `it-2006-cs-24` `cse-1995-b-73-b` |
| Euler's φ | Multiples of each prime factor are removed from 1 to n; the share that stays multiplies | `it-2005-cs-34` |
| Onto functions | Functions that miss one output are taken off, those that miss two are given back | `cse-2015-2-cs-40` |
| Nobody in the right place | A square with its diagonal closed; places are filled and the derangement numbers 1, 0, 1, 2, 9, 44 build up | **`cse-2020-cs-42`** `it-2004-it-35` |

### dm-09-02-pigeonhole · The pigeonhole principle

- Scope: GATE
- Goal: Find the boxes and the worst case, and add one.
- Needs first: counting-rules
- `pyq_topics`: dm/combinatorics
- Traps: “To guarantee” asks for the worst case plus one; the skill is choosing the boxes, not the formula.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| How many to guarantee? | Boxes fill evenly to one below the goal; the next item must finish one | `cse-2005-cs-44` `cse-2000-a-1-1` |
| There must be two alike | n numbers and their sums of a run fall into n − 1 classes: two share one | — |

### dm-09-03-sums · Sums you must know

- Scope: GATE support
- Goal: Evaluate arithmetic, telescoping, squared and harmonic sums without long algebra.
- Needs first: proofs
- `pyq_topics`: dm/combinatorics, dm/recurrences
- Traps: Watch both ends when a sum telescopes; the sum of the first n odd numbers is n².
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Proof by picture | Odd numbers wrap round a square as L-shapes; two staircases make a rectangle | `cse-2008-cs-24` `cse-1994-b-37-c` `cse-1994-b-37-d` |
| Telescoping | Neighbouring pieces cancel in pairs until the first and the last are left | `cse-2015-1-cs-26` |
| Harmonic and other double sums | The terms stand in a triangle; it is added by columns in place of rows | `it-2004-it-34` |


## Chapter 10: Recurrences and generating functions

### dm-10-01-forming-recurrences · Find the recurrence

- Scope: GATE
- Goal: Turn “how many strings, tilings, sequences” into a rule by looking at the last step.
- Needs first: counting-rules, proofs
- `pyq_topics`: dm/recurrences
- Traps: Split by the ending so that no case is counted twice; two consecutive 1s and no two consecutive 1s have different rules; check with n = 1, 2, 3.
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| Strings with a forbidden or required pattern | All strings of length n are sorted by their ending; each group is a shorter list plus fixed letters | **`cse-2016-1-cs-2`** `cse-2015-1-cs-49` `cse-2008-cs-78` `cse-2008-cs-79` |
| Tilings and sequences with a sum | The last tile is taken away: what is left is a smaller case; the reader sets n | `cse-2014-1-cs-49` |
| A recurrence from a program | The loop runs and its counter is the answer; the counter's rule is read from the loop bounds | `cse-1992-b-7-a` `cse-1992-b-7-b` |
| Prove a property by induction | Odd, odd, even: the pattern moves along the Fibonacci numbers three at a time | `cse-2000-b-3` `cse-1996-b-57` |

### dm-10-02-solving-recurrences · Solve the recurrence

- Scope: GATE
- Goal: Unroll, substitute, or use the characteristic equation, and check with two values.
- Needs first: forming-recurrences, sums
- `pyq_topics`: dm/recurrences
- Traps: A double root brings n·rⁿ; when the right side is itself a solution, multiply by n; the largest root decides the growth.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Unroll and add | Each line replaces the last term by its own rule; the pattern is a sum | **`cse-2016-1-cs-27`** `cse-2003-cs-35` `cse-2002-a-3` `cse-1998-a-58-a` |
| The characteristic equation | The recurrence turns into a polynomial, its roots into powers, and two starting values fix the weights; the reader's own recurrence works | **`cse-2024-2-cs-5`** **`cse-2023-cs-5`** |
| Halving recurrences | n is written in binary and its digits drive the rule | **`cse-2022-cs-41`** |
| A right side that is not zero | The part that follows the right side is guessed, checked and added to the free part | — |

### dm-10-03-generating-functions · Generating functions

- Scope: GATE
- Goal: Go from sequence to closed form and back, and read a coefficient without expanding.
- Needs first: solving-recurrences, distributions
- `pyq_topics`: dm/recurrences, dm/combinatorics
- Traps: 1/(1 − x)² starts with 1, 2, 3, not 0, 1, 2; pull out common powers of x before reading a coefficient.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Sequence to closed form | The sequence is split into known ones; each has its closed form and the pieces are added | **`cse-2022-cs-26`** **`cse-2018-cs-1`** `cse-2005-cs-50` |
| Read a coefficient | One term is taken from each factor so that the powers add up; the ways are counted by stars and bars | **`cse-2017-2-cs-47`** **`cse-2016-1-cs-26`** |
| Solve a recurrence with it | The equation for the whole series is shifted, subtracted and solved, then split into simple fractions | — |


## Chapter 11: Graphs and degrees

### dm-11-01-degrees · Degrees and the handshake lemma

- Scope: GATE
- Goal: Turn any degree question into “the degrees add up to twice the edges”.
- Needs first: none
- `pyq_topics`: dm/graphs
- Traps: The number of odd vertices is even; a minimum degree gives a lower bound for edges, so an upper bound for vertices.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| Add up the degrees | Every edge drops one token at each end; the tokens are twice the edges | **`cse-2017-2-cs-23`** `cse-2014-1-cs-51` `it-2004-it-37` `cse-1994-a-2-5` |
| Odd vertices come in pairs | Edges are added one at a time and the odd vertices are recounted: 0, 2 or the same | **`cse-2016-2-cs-28`** `cse-2013-cs-25` `cse-1995-b-72` |
| Two vertices of equal degree | n vertices look for n different degrees; 0 and n − 1 cannot both be taken | `cse-2009-cs-3` `cse-1991-b-16-b` |
| Is this a degree sequence? | The largest degree is removed and served by the next ones, again and again, until zeros or a negative number; the reader's own sequence works | `cse-2014-1-cs-52` `cse-2010-cs-28` |

### dm-11-02-graph-families · Families of graphs and how many there are

- Scope: GATE
- Goal: Know vertices, edges and degrees of the standard graphs, and count labelled graphs.
- Needs first: degrees, combinations-binomial
- `pyq_topics`: dm/graphs, dm/combinatorics
- Traps: Labelled and unlabelled counts differ; the best bipartite graph splits the vertices in half; Wₙ may mean n or n + 1 vertices.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| The standard graphs | One set of vertices is rewired: path, cycle, wheel, complete, bipartite, cube; the edge count follows | `cse-2014-2-cs-3` `cse-2002-a-25` |
| Count the graphs | Every pair of vertices is a switch: on or off | `cse-2013-cs-24` `cse-2004-cs-79` `cse-2001-a-40` |
| Graphs built from subsets | Subsets become vertices; the rule for an edge is counted for a subset of size k | `cse-2006-cs-71` `cse-2006-cs-72` `cse-2000-b-6-a` |

### dm-11-03-graph-matrices · Graphs as matrices

- Scope: GATE
- Goal: Read degrees, walks and triangles from powers of the adjacency matrix.
- Needs first: degrees
- `pyq_topics`: dm/graphs
- Traps: Aᵏ counts walks, not paths; each triangle is counted six times in the trace of A³.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Walks and triangles in the powers | One entry of A² is multiplied out: every hit is a stopover between the two vertices | **`cse-2022-cs-27`** **`cse-2022-cs-42`** |

### dm-11-04-isomorphism-complements · Isomorphism, complements and line graphs

- Scope: GATE
- Goal: Match two graphs or show the one feature that differs, and use complements.
- Needs first: graph-families
- `pyq_topics`: dm/graphs
- Traps: Equal degree sequences do not prove isomorphism; a self-complementary graph needs n(n − 1)/4 whole.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Same graph, other drawing? | Vertices glide until the drawings agree, or a feature (degrees, triangles, a cycle length) differs | `cse-2012-cs-26` |
| Complements | Every missing edge appears as the present ones fade; the 5-cycle turns into itself | `cse-2015-2-cs-28` `cse-2014-2-cs-51` |
| Graphs without names | Labelled drawings of the same shape fall on one pile; the piles are counted | `cse-1994-a-6` |
| The line graph | Each edge grows a vertex in its middle, and edges that meet get joined | `cse-2013-cs-26` |


## Chapter 12: Connectivity and trees

### dm-12-01-components · Paths, components and edge bounds

- Scope: GATE
- Goal: Count components, and give the least and the most edges for n vertices and k components.
- Needs first: degrees
- `pyq_topics`: dm/graphs
- Traps: The most edges come from one big complete part and single vertices; more than (n − 1)(n − 2)/2 edges force a connected graph.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| How many components? | A flood starts at one vertex and fills all it can reach; the next dry vertex starts the next component | **`cse-2018-cs-43`** `cse-2006-cs-73` `cse-2000-b-6-b` `cse-1997-a-42` |
| Fewest and most edges | Vertices move one by one from the small part into the big one and the edge count rises | **`cse-2022-cs-20`** `cse-1995-a-25` `cse-1991-a-1-xv` |
| Distance and diameter | Rings grow round a vertex; edges of length two are added and the rings halve | **`cse-2021-1-cs-36`** |

### dm-12-02-cuts · Cut vertices, bridges and connectivity

- Scope: GATE
- Goal: Find what falls apart when a vertex or an edge goes, and the smallest cut.
- Needs first: components
- `pyq_topics`: dm/graphs
- Traps: A bridge lies on no cycle; an end of a bridge need not be a cut vertex when it is a leaf; vertex connectivity ≤ edge connectivity ≤ least degree.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Cut vertices | A vertex is lifted out and the rest is flooded again; the reader lifts any vertex | `cse-2003-cs-8` `cse-1999-a-15` |
| Bridges | An edge on a cycle has a way round; an edge without one is a bridge | `cse-2015-2-cs-50` `cse-2004-cs-81` |
| The smallest cut | A line sweeps round groups of vertices and counts the edges it crosses | `cse-1999-b-53-a` `cse-1999-b-53-b` `cse-1999-b-53-c` |

### dm-12-03-trees · Trees and forests

- Scope: GATE
- Goal: Use n − 1 edges, leaves and degree sums to settle a tree question in one line.
- Needs first: components
- `pyq_topics`: dm/graphs
- Traps: n − 1 edges alone do not make a tree, it must be connected or acyclic too; a forest with k trees has n − k edges.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Edges of a tree or a forest | Every new vertex brings one edge; an extra edge closes exactly one cycle | **`cse-2017-1-cs-20`** `cse-2014-3-cs-51` `cse-2010-cs-1` `it-2004-it-5` `cse-1992-a-3-iii` |
| Leaves and inner vertices | Degree tokens are dealt: each vertex of degree 3 pays for one more leaf | `it-2008-it-76` `it-2008-it-77` |
| One edge more than a tree | The one cycle lights up; taking away any of its edges leaves a tree | `it-2007-cs-25` `cse-1993-ii-a-8-1` |
| Distances in a tree | Messages climb to the root and come down; the hops are averaged by level | `it-2007-cs-63` |

### dm-12-04-spanning-trees · Counting spanning trees

- Scope: GATE
- Goal: Count spanning trees by cycles, by Cayley and by the matrix, also with a fixed edge or a root.
- Needs first: trees, graph-matrices
- `pyq_topics`: dm/graphs
- Traps: Cayley counts labelled trees; a fixed edge lies in 2/n of the trees of Kₙ.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| How many spanning trees? | The code of a tree is written leaf by leaf and read back: one code for each tree, nⁿ⁻² codes | **`cse-2026-2-cs-26`** **`cse-2024-1-cs-24`** |
| Any graph: delete a row and take the determinant | Degrees on the diagonal, −1 per edge; one row and column go, and the determinant is the count; the reader's own graph works | — |
| Directed trees from a root | Every vertex but the root chooses one incoming edge; without cycles the choices multiply | **`cse-2022-cs-48`** |
| Edge-disjoint spanning trees | The edges are coloured with two colours; each colour alone reaches every vertex | `cse-2008-cs-42` |


## Chapter 13: Tours and planar graphs

### dm-13-01-euler · Euler circuits and trails

- Scope: GATE support
- Goal: Decide by the degrees, and build the circuit.
- Needs first: components
- `pyq_topics`: dm/graphs
- Traps: All degrees even is not enough, the edges must be connected; exactly two odd vertices give a trail that starts at one and ends at the other.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Does it have an Euler circuit? | The odd vertices light; the pen walks every edge once and splices in a second loop where the first one closed; the reader's own graph works | `it-2008-it-27` `cse-2007-cs-23` |
| Trails and the fewest added edges | Two odd vertices are the two ends; joining odd vertices in pairs closes the tour | — |

### dm-13-02-hamilton · Hamiltonian cycles

- Scope: GATE support
- Goal: Count cycles in complete graphs, and show why some graph has none.
- Needs first: euler
- `pyq_topics`: dm/graphs
- Traps: Dirac's and Ore's conditions are enough but not needed; a bipartite graph with unequal sides has no Hamiltonian cycle.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Count the cycles in Kₙ | Orders of the vertices are written down; the same cycle appears once per start and once per direction | **`cse-2019-cs-12`** `cse-2012-cs-38` |
| Is there a Hamiltonian cycle? | The path grows, gets stuck and steps back; two colours show why the sides must match | — |

### dm-13-03-planarity · Planar graphs and Euler's formula

- Scope: GATE support
- Goal: Compute vertices, edges and faces, and refuse planarity by the edge bound.
- Needs first: trees
- `pyq_topics`: dm/graphs
- Traps: The outer face counts as a face; 3n − 6 is a bound, not a test: K₃,₃ passes it and is not planar; with k components v − e + f = k + 1.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| Vertices, edges, faces | The drawing starts as a tree with one face; every further edge cuts a face in two | **`cse-2021-1-cs-16`** `cse-2012-cs-17` `cse-2005-cs-10` |
| Count edges by faces | Every edge is walked from both sides: 3f ≤ 2e; with that, 3n − 6 and the vertex of degree at most 5 fall out | `cse-2015-1-cs-54` `cse-2014-3-cs-52` `cse-2003-cs-40` `cse-1992-a-1-x` |
| Planar or not? | Vertices glide until no edges cross; in a graph that is not planar a subdivided K₅ or K₃,₃ lights up | `cse-2011-cs-17` `cse-2007-cs-4` `cse-2005-cs-47` `cse-1992-a-2-viii` |


## Chapter 14: Colouring, matching and covers

### dm-14-01-colouring · Vertex colouring

- Scope: GATE
- Goal: Find the chromatic number: a clique from below, a colouring from above.
- Needs first: graph-families
- `pyq_topics`: dm/graphs
- Traps: A large chromatic number does not need a large clique; an odd cycle needs 3; “at most Δ + 1” is not “equal to”.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| The chromatic number of a drawn graph | A clique forces the first colours, then every vertex takes the lowest colour that is free; the reader colours it by hand | **`cse-2024-2-cs-50`** **`cse-2018-cs-18`** `it-2008-it-3` `cse-2004-cs-77` |
| Standard graphs and claims about χ | Cycle, wheel, cube and Petersen graph are coloured in turn; each claim is tested on them | **`cse-2024-1-cs-41`** **`cse-2022-cs-40`** `it-2006-cs-25` `cse-2002-a-4` |
| Greedy colouring and its order | The same graph in two orders: one uses 2 colours, the other many | **`cse-2023-cs-45`** |
| Colouring planar graphs | A map turns into a graph and gets four colours; the largest colour class is an independent set | **`cse-2016-2-cs-3`** `cse-2008-cs-23` |

### dm-14-02-bipartite · Bipartite graphs and odd cycles

- Scope: GATE
- Goal: Decide 2-colourable by layers, or show the odd cycle.
- Needs first: colouring
- `pyq_topics`: dm/graphs
- Traps: A graph is bipartite exactly when it has no odd cycle; trees and even cycles are, an edge inside a layer is the proof that it is not.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Two colours or an odd cycle | Layers from a start vertex take the colours in turn; an edge inside a layer closes an odd cycle | **`cse-2026-1-cs-45`** `cse-2009-cs-2` |

### dm-14-03-edge-colouring · Edge colouring

- Scope: GATE support
- Goal: Find the least number of colours for the edges.
- Needs first: colouring
- `pyq_topics`: dm/graphs
- Traps: The answer is Δ or Δ + 1; bipartite graphs need exactly Δ; a round with n players, n odd, leaves one out each time.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Colour the edges | At every vertex the colours must differ; each colour is one matching, taken off in turn | **`cse-2020-cs-52`** |

### dm-14-04-matching · Matchings

- Scope: GATE
- Goal: Count matchings, find a largest one and prove that it is largest.
- Needs first: bipartite
- `pyq_topics`: dm/graphs
- Traps: Maximal is not maximum; a perfect matching needs an even number of vertices, and that is not enough.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Count the matchings | The first vertex picks its partner and the rest is a smaller case; on a path the count follows Fibonacci | **`cse-2026-1-cs-47`** `cse-2003-cs-36` |
| Find a largest matching | A path that starts and ends free is flipped and the matching grows by one; the reader clicks edges | — |
| Is there a perfect matching? | A group of vertices with too few neighbours lights up: it can never be served | — |

### dm-14-05-covers · Vertex covers and independent sets

- Scope: GATE
- Goal: Go from cover to independent set to matching with one subtraction.
- Needs first: matching
- `pyq_topics`: dm/graphs
- Traps: Smallest cover + largest independent set = n in every graph; cover = matching only in bipartite graphs; a maximal independent set can be small.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Cover and independent set | The vertices outside a cover have no edge between them: the two sets swap | **`cse-2026-1-cs-37`** `cse-2005-cs-11` |
| Smallest maximal independent set | Chosen vertices block their neighbours; spread out they block the most | `it-2008-it-4` |
| Largest matching and smallest cover | Non-zero cells are edges between rows and columns; lines cover them, and each line holds at most one chosen cell | `cse-2004-cs-76` |


## Chapter 15: Revision

### dm-15-01-formulas · Every formula and fact on one page

- Scope: GATE
- Goal: Recall each count, bound and equivalence, with the case it needs.
- Needs first: all
- Traps: A formula without its condition is a trap.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Pick the formula | A question's words are matched with “ordered or not, identical or not”, and one formula is left | — |
| Which condition is missing? | True-looking statements get a counterexample | — |

### dm-15-02-tricks · All tricks on one page

- Scope: GATE
- Goal: Find each trick with the look-alike question where it fails.
- Needs first: all
- PYQs: 0

### dm-15-03-timed-tests · Timed tests

- Scope: GATE
- Goal: Solve mixed questions at exam speed.
- Needs first: all
- PYQs: 0
