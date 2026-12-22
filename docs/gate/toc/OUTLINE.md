# Theory of Computation: master outline

The job book, the split into parts and the rules are in
`docs/gate/notes-pipeline/toc.md`; the quality bar is `docs/gate/toc/BENCHMARK.md`.

Every one of the 306 `toc` questions in `src/gate/questions.json` is under exactly one lesson and one
problem category. `content/gate-notes/_checks/toc/outline_pyq_assignment.py` fails if one is missing or used twice.

- **Lesson heading:** `### toc-NN-MM-slug`. The file is `NN-chapter/MM-slug.md` with `id: slug`.
- **Category table:** one row per kind of problem. Each row needs its own animation, at least one worked
  example, its PYQs, and at least one practice question of our own (two if a PYQ from 2016 or later is
  in the row).
- **Bold ids** are from 2016 or later. **—** means no past question: the category is there because later
  ones need it, or because it is an obvious next question.
- **Scope:** GATE = on the syllabus. GATE support = not named in the syllabus, but it explains questions
  that are asked. GATE, low priority = asked only in old papers. Beyond GATE = `scope: beyond`.

## Chapters
| # | Chapter | Folder | Built by | Lessons | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|---|---|
| 1 | Strings and languages | `01-foundations` | Part I | 2 | 10 | 5 | 1 |
| 2 | Deterministic finite automata | `02-finite-automata` | Benchmark | 2 | 17 | 33 | 10 |
| 3 | Nondeterminism and the smallest DFA | `03-nfa-and-minimisation` | Part A | 6 | 26 | 34 | 8 |
| 4 | Regular expressions | `04-regular-expressions` | Part B | 4 | 14 | 40 | 10 |
| 5 | Regular or not? | `05-regular-or-not` | Part C | 5 | 20 | 35 | 9 |
| 6 | Context-free grammars | `06-context-free-grammars` | Part D | 4 | 19 | 36 | 10 |
| 7 | Pushdown automata | `07-pushdown-automata` | Part E | 4 | 17 | 29 | 5 |
| 8 | Context-free or not? | `08-context-free-or-not` | Part F | 3 | 15 | 33 | 14 |
| 9 | Turing machines and language classes | `09-turing-machines` | Part G | 4 | 15 | 27 | 7 |
| 10 | Undecidability | `10-undecidability` | Part H | 6 | 16 | 34 | 11 |
| 11 | Revision | `11-revision` | Part I | 2 | 5 | 0 | 0 |
| | **Total** | | | **42** | **174** | **306** | **85** |

## Chapter 1: Strings and languages

### toc-01-01-strings-languages · Strings, languages and the operations on them

- Scope: GATE
- Goal: Read any language written in set notation and compute with it: length, substrings, concatenation, powers, star, ∅ against {ε}.
- Needs first: none
- `pyq_topics`: toc/regular
- Lab: none; the figures are `:::strings` (`docs/ui/strings-figures.md`), each open to the student's own input
- Traps: ∅* = {ε}; L⁰ = {ε}, even for L = ∅; L⁺ contains ε exactly when L does.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Count the substrings, prefixes and suffixes of a string | A window of each length slides along a 4-letter string; the tally builds n + (n−1) + … + 1, then ε is added as a separate card | `cse-1994-a-15` |
| ∅, {ε} and what concatenation does to them | Two trays of strings are multiplied pair by pair; with ∅ no pair forms, with {ε} every string comes back unchanged | `cse-2013-cs-8` |
| Concatenation does not match counts | aⁿ and bⁿ drawn as two independent dials; turning them separately shows aabbb is in L₁L₂ | `cse-2014-2-cs-15` |
| Is this string in L*? | The string is cut left to right into tiles from L; a dead cut backs up and tries the next tile, and a wrong option gets stuck | `cse-2012-cs-25` |

### toc-01-02-language-laws · Powers, laws and counting

- Scope: GATE; counting is GATE support
- Goal: Decide which claims about all languages are true, reverse an expression, and make the four counts GATE asks for.
- Needs first: strings-languages
- `pyq_topics`: toc/regular
- Lab: none; the figures are `:::strings`
- Traps: (L₁L₂)* is not L₁*L₂*; joining does not spread over ∩; 2x fits "no 111" until length 3.
- PYQs: 1

Related past questions from Discrete Maths, embedded and not counted: cse-1998-a-23 (in toc-01-01), cse-2003-cs-7,
cse-2016-1-cs-2, cse-2015-1-cs-49, cse-2025-1-cs-20, cse-1999-a-3.

| Category | The animation | PYQs |
|---|---|---|
| L⁰, L¹, L², … and when they stop growing | Lengths light up on a number line power by power until two rows are equal | **`cse-2018-cs-52`** |
| Read a language backwards | (LM)ᴿ worked out one operation at a time on the student's own sets, next to the wrong order | — |
| True for every language? | Both sides of six claims, and the shortest string that is on one side only | — |
| Count subsequences and languages | Every symbol is kept or left; a repeated letter gives the same string twice | — |
| Count strings that avoid a pattern | Only good strings grow; a bad one is struck out and nothing follows it | — |
| No equal neighbours, and at least one pair | The same growth over three letters: every string has two good followers | — |

## Chapter 2: Deterministic finite automata

### toc-02-01-dfa · Read and run a DFA

- Scope: GATE
- Goal: Given a picture or a table, say which strings it accepts, how many, and why.
- Needs first: strings-languages
- `pyq_topics`: toc/regular
- Lab: automaton-lab, tab dfa
- Traps: A missing arrow means a dead state; ε is accepted exactly when the start state accepts.
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| Run a given string | The tape head reads one symbol, the arrow lights, the state moves; accept or reject at the end | `it-2006-cs-3` |
| Say in words what a DFA accepts | Each state gets a memory label (“just read ba”) as sample strings pass through; the labels add up to the language | `cse-2004-cs-86` `cse-2005-cs-53` `it-2007-cs-47` `cse-2009-cs-41` **`cse-2025-1-cs-40`** |
| Count accepted strings of a fixed length | A number sits on every state (how many strings end here); each step pushes the counts along the arrows | `cse-2003-cs-50` **`cse-2021-2-cs-17`** |
| How many DFAs are possible | One machine is built choice by choice; the count multiplies at every arrow and every ring | — |
| Compare the languages of two machines | Both machines run on the same string side by side; the first string that splits them is kept as the witness | **`cse-2026-2-cs-37`** |

### toc-02-02-dfa-design · Design a minimal DFA: every category

- Scope: GATE
- Goal: Recognise which family a language belongs to, then build its smallest DFA and count its states.
- Needs first: dfa
- `pyq_topics`: toc/regular
- Lab: automaton-lab, tab build
- Traps: Count the dead state; “at most” and “avoids” both need it; m·n for two counters is only an upper limit until minimality is checked.
- PYQs: 24

| Category | The animation | PYQs |
|---|---|---|
| Starts with a given string | The chain for the prefix is laid state by state; any wrong symbol drops to the dead state | — |
| Ends with a given string | After each symbol the machine keeps the longest suffix that is still a prefix of the pattern; the fall-back arrows appear one by one | `cse-1998-a-40` `cse-2015-2-cs-53` **`cse-2021-1-cs-38`** |
| The first and the last symbol together | One branch per first symbol; inside it only the latest symbol moves | — |
| Contains a substring | Same matching chain, but the last state locks; complementing it afterwards keeps the state count | `cse-2001-b-53-a` `cse-2015-3-cs-18` |
| Avoids a substring or a run | The “contains” machine is built, then its accepting and other states swap: the locked state becomes the trap | `cse-1993-ii-c-27` `cse-2000-b-7-a` `cse-2012-cs-46` **`cse-2023-cs-53`** |
| A given symbol at the k-th place from the left | A counter chain walks to position k, tests it, then checks the length that remains | **`cse-2017-2-cs-25`** |
| Conditions on length: exactly, at least, divisible | A chain for “exactly n” and a ring for “divisible by n”, morphing from one to the other | `cse-1999-a-4` `cse-2002-a-38` **`cse-2016-2-cs-16`** |
| Counts of two symbols, each modulo something | A grid of states: one symbol moves along the row, the other down the column, both wrapping round; accepting cells are shaded for and / or / but not | `cse-1997-b-65` `cse-2001-a-30` `cse-2001-b-53-b` `cse-2007-cs-29` **`cse-2020-cs-51`** |
| Counts with a limit: exactly, at least, at most | Two counts walk down and across; passing an upper limit drops into one shared dead state | — |
| A binary number modulo n | The value r becomes (2r + b) mod n; the arithmetic is shown on the arrow as it is drawn | `cse-1998-a-57` `cse-2006-cs-30` |
| One-letter alphabets: lengths that can be made | A number line where reachable lengths light up; the line curls into a tail and a loop once the pattern repeats | `cse-2006-cs-34` `cse-2011-cs-42` |
| A running value (product mod 7, composed functions) | Each symbol turns a dial to the next value; only the values the dial can reach become states | **`cse-2019-cs-48`** **`cse-2025-2-cs-50`** |

## Chapter 3: Nondeterminism and the smallest DFA

### toc-03-01-nfa · NFA: many possible moves at once

- Scope: GATE
- Goal: Run an NFA as a set of states and design one by guessing.
- Needs first: dfa
- `pyq_topics`: toc/regular
- Lab: automaton-lab, tab nfa
- Traps: No live state left means reject; one accepting branch is enough; swapping states complements a complete DFA only.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Which states are reachable on this string? | All live states glow together; each symbol replaces the whole glowing set, and dead branches fade | `cse-2014-1-cs-16` |
| Design by guessing (ends with, contains, k-th from the end) | The branching tree of runs grows under the machine; one branch that survives is enough | `cse-2002-b-69-a` |
| Say which language an NFA accepts, or compare two | Two starting choices are followed in parallel on the same strings | `it-2005-cs-37` `it-2006-cs-5` `it-2008-it-36` |
| Every state accepting, or accepting and other states swapped | The same string is accepted both before and after the swap: the picture of why swapping does not complement an NFA | `cse-2003-cs-55` **`cse-2016-2-cs-42`** |
| Fewest states an NFA can have | All substrings of w: a straight chain with every state both start and end, against the shortest long string that needs each step | `cse-2010-cs-41` |

### toc-03-02-epsilon-nfa · ε-moves and ε-closure

- Scope: GATE
- Goal: Compute an ε-closure and δ̂, and join machines with ε-arrows.
- Needs first: nfa
- `pyq_topics`: toc/regular
- Lab: automaton-lab, tab nfa
- Traps: Take the closure before the first symbol and after the last one.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| ε-closure and δ̂ on a string | The set floods along ε-arrows, then moves on a symbol, then floods again | **`cse-2017-2-cs-39`** |
| The language (or complement) of a small ε-NFA | Every ε-loop is walked once to show it reads nothing; the accepted strings are listed as they appear | `cse-2012-cs-12` |
| Union, concatenation and star by adding ε-arrows | Two machines slide together; the new ε-arrows are drawn one by one and tested with a string | `cse-1996-b-60` |
| Remove the ε-arrows | For each state and symbol: slide, read, slide; the new arrow is drawn beside the old machine | — |

### toc-03-03-subset-construction · NFA to DFA, and how many states it can cost

- Scope: GATE
- Goal: Convert any NFA and bound the size of the result.
- Needs first: nfa, epsilon-nfa
- `pyq_topics`: toc/regular
- Lab: automaton-lab, tab subset
- Traps: 2ⁿ counts the empty set (the dead state); the minimal DFA can also be smaller than the NFA.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Do the conversion | The table of subsets grows row by row while the new DFA draws itself beside it; unreachable subsets never appear | `cse-2002-b-69-b` |
| k-th symbol from the end | A window of the last k symbols slides: 2ᵏ different windows, so 2ᵏ states, against k + 1 for the NFA | `cse-1991-b-17-b` **`cse-2017-1-cs-22`** |
| Read a machine backwards | Every arrow turns round, start and ring change over, and the reverse is determinised | — |
| What must be true of the sizes n and m | A slider for m from 1 to 2ⁿ; each claim in the options is shown true, or beaten by a real pair of machines | `cse-2001-a-6` `it-2008-it-6` **`cse-2018-cs-6`** **`cse-2025-1-cs-18`** **`cse-2026-1-cs-16`** |

### toc-03-04-product-and-complement · Product, complement and comparing two DFAs

- Scope: GATE
- Goal: Combine two DFAs for and / or / minus, and decide containment.
- Needs first: dfa-design
- `pyq_topics`: toc/regular
- Lab: automaton-lab, tab product
- Traps: Complete the DFA before swapping; drop unreachable pairs before counting states.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Build the product machine | Two machines run together; the pair of states moves on a grid, and shading the accepting cells changes ∩ into ∪ into − | `it-2007-cs-50` `cse-2008-cs-49` `cse-2015-1-cs-52` |
| Complement by swapping states | The accepting rings move to the other states; the same string flips its verdict | `it-2008-it-32` |
| Is L(M₁) inside L(M₂)? | The product is searched for one bad pair (accepts in M₁, not in M₂); the path to it is the counterexample | `cse-1999-b-54-b` |
| Do two DFAs accept the same language? | Pairs are walked, shortest string first, until one pair gives different answers or none are left | — |

### toc-03-05-minimise-dfa · Minimise a DFA

- Scope: GATE
- Goal: Merge equivalent states by partition refinement and know when two states differ.
- Needs first: subset-construction
- `pyq_topics`: toc/regular
- Lab: automaton-lab, tab minimise
- Traps: Remove unreachable states first; the first split is accepting against the rest.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Minimise a given DFA | Unreachable states fade; the groups split round by round with the symbol that splits them; then the states merge | `cse-2007-cs-75` `cse-2011-cs-45` `cse-2013-cs-33` |
| Are these two states distinguishable? | Two tokens start at the two states and read the same string until exactly one of them accepts | **`cse-2024-1-cs-40`** |
| The table of pairs | The triangle of boxes is marked round by round; the boxes left empty merge | — |
| What the minimal size tells you about L | Languages with a 2-state machine are laid out; complementing keeps the size, removing one string can change it | `cse-2000-a-2-8` **`cse-2021-2-cs-9`** |
| Minimise a machine that writes output | The first split is by output row, then refinement as usual | `cse-1997-b-70-a` `cse-1997-b-70-b` |

### toc-03-06-machines-with-output · Moore and Mealy machines

- Scope: GATE, low priority
- Goal: Read a machine that writes output, and convert between the two kinds. Not named in the TOC syllabus; asked under Digital Logic, last in 2025.
- Needs first: dfa
- `pyq_topics`: toc/regular
- Traps: A Moore machine writes one more symbol than a Mealy machine (the start state’s output).
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Add two numbers of any length | Two bit strings feed in from the right; the only memory is the carry, shown as the state | `cse-1994-a-3-3` |
| What does this machine do? | One string is followed while each state is named by what it remembers | — |
| Shortest input that forces a state | Every possible start state gets a token; the inputs merge the tokens into one | `cse-1995-a-48` |
| Moore to Mealy and back | Output labels slide from states to arrows, and a state splits when two outputs meet on it | — |

Asked under Digital Logic and embedded here as well, not counted above: `cse-1996-a-48` and `cse-2025-1-cs-49` in
lesson 5; `cse-2001-b-59-a`, `cse-2002-a-30`, `cse-2005-cs-63`, `cse-2009-cs-27` and `cse-2021-2-cs-28` in lesson 6.

## Chapter 4: Regular expressions

### toc-04-01-regex · Read, write and compare regular expressions

- Scope: GATE
- Goal: Turn words into an expression and back, and test two expressions for equality quickly.
- Needs first: strings-languages, nfa
- `pyq_topics`: toc/regular
- Lab: regex-lab, tab test
- Traps: (a+b)* is not a*+b*; r*s* fixes an order, (r*s*)* does not; check ε first.
- PYQs: 22

| Category | The animation | PYQs |
|---|---|---|
| Which language is this? | The expression generates strings one by one, with the part in use lit; the pattern in words appears last | `it-2005-cs-5` `it-2008-it-5` `cse-2009-cs-15` |
| Write an expression for a condition | The strings are cut into blocks around the special symbol; each block turns into its piece of the expression | `cse-1995-a-9` `cse-1997-a-44` `cse-1998-a-56-b` `cse-1998-b-74-a` `cse-2010-cs-39` **`cse-2016-1-cs-18`** **`cse-2020-cs-7`** |
| Equal, contained or different? | Shortest strings are fed to both expressions; the first string that separates them is the answer | `cse-1991-a-3-xiii` `cse-1992-a-2-xvii` `cse-1996-a-8` `cse-1998-a-9` `cse-2000-a-1-4` `cse-2003-cs-14` `it-2004-it-7` `it-2007-cs-73` |
| Does this string match? What is the shortest that does not? | A match is traced through the expression; for the shortest miss, strings are tried by length | `cse-1998-a-12` `cse-2014-3-cs-15` |
| Count the matching strings up to a length | The strings are laid out by length; overlaps between the parts are struck out so nothing counts twice | **`cse-2024-1-cs-51`** **`cse-2024-2-cs-52`** |

### toc-04-02-regex-to-automaton · Expression to automaton

- Scope: GATE
- Goal: Build an ε-NFA piece by piece, and pick the right machine from four pictures.
- Needs first: regex, epsilon-nfa
- `pyq_topics`: toc/regular
- Lab: regex-lab, tab build
- Traps: Star needs a way round as well as a loop, or ε is lost.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Thompson’s construction | Each operator snaps two small machines into a larger one with ε-arrows | — |
| Which drawn NFA or DFA matches? | The four options run on the same short strings; each wrong one fails on a string you can see | `it-2007-cs-71` `it-2007-cs-72` |

### toc-04-03-automaton-to-regex · Automaton to expression

- Scope: GATE
- Goal: Get the expression by state elimination or Arden’s rule, and by checking options.
- Needs first: regex-to-automaton
- `pyq_topics`: toc/regular
- Lab: regex-lab, tab eliminate
- Traps: Arden’s rule needs P without ε; different elimination orders give different but equal expressions.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Remove states one at a time | A state fades out and each path through it becomes one arrow labelled R₁R₂*R₃ | `cse-1994-a-2-10` `cse-2007-cs-74` `cse-2008-cs-52` `cse-2014-1-cs-36` **`cse-2022-cs-2`** **`cse-2023-cs-4`** **`cse-2024-2-cs-12`** **`cse-2024-2-cs-31`** |
| Solve state equations with Arden’s rule | The equations are rewritten line by line; X = XP + Q unrolls into QP* and the substitution flows upward | `cse-2015-2-cs-35` |
| Expression for “divisible by 3” | The remainder machine loses its states one by one and the expression assembles itself | **`cse-2021-2-cs-47`** |

### toc-04-04-regular-grammars · Regular grammars

- Scope: GATE
- Goal: Move between a right- or left-linear grammar and an automaton, and spot a regular language hiding in a grammar.
- Needs first: automaton-to-regex
- `pyq_topics`: toc/cfg, toc/regular
- Traps: Mixing left-linear and right-linear rules in one grammar can generate a non-regular language.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Grammar to automaton and back | Each variable becomes a state and each rule an arrow | `it-2004-it-41` |
| Which language does it generate? | A derivation and a run play together: the variable at the end of the string is the current state | `cse-2004-cs-88` `it-2007-cs-46` |
| How many states does its DFA need? | The variables form a ring of a’s; chains with the same length merge | `it-2005-cs-39` |
| Regular, although the grammar does not look it | The nested rule and the linear rule run side by side; only one needs to remember a count | `it-2007-cs-49` **`cse-2016-2-cs-17`** |

## Chapter 5: Regular or not?

### toc-05-01-closure-regular · Closure of regular languages

- Scope: GATE
- Goal: Know which operations keep a language regular, and never reason backwards from the result.
- Needs first: product-and-complement, regular-grammars
- `pyq_topics`: toc/pumping, toc/regular
- Traps: A subset of a regular language can be anything, even undecidable; closure under finite union says nothing about infinite union.
- PYQs: 15

| Category | The animation | PYQs |
|---|---|---|
| Subsets and infinite unions | {ab}, {aabb}, {aaabbb}… are each regular; piling up all of them gives aⁿbⁿ | `cse-1992-b-16` `cse-1998-a-41` `it-2006-cs-30` `cse-2007-cs-7` **`cse-2020-cs-8`** **`cse-2021-2-cs-36`** |
| The result is regular: what about the parts? | A∪B is a full plate; pieces of B are swapped under it and the plate never changes | `cse-1994-b-41-b` `cse-1999-b-54-a` **`cse-2024-1-cs-13`** **`cse-2026-1-cs-41`** |
| Prefix, suffix, reversal, half, repeat | The DFA itself is edited: more accepting states for prefix, arrows turned round for reversal; for ww there is nothing to edit, and it fails | `cse-1997-b-66` `it-2006-cs-80` `it-2006-cs-81` **`cse-2019-cs-7`** |
| A regular language combined with a context-free one | P and Q as nested regions; each option shades its own region | `cse-2011-cs-24` |

### toc-05-02-is-it-regular · Is it regular? The patterns

- Scope: GATE
- Goal: Decide in under a minute by asking how much must be remembered.
- Needs first: closure-regular
- `pyq_topics`: toc/pumping, toc/regular
- Traps: Check whether a free middle part can absorb the condition; “bounded” beats “looks like matching”.
- PYQs: 17

| Category | The animation | PYQs |
|---|---|---|
| Finite, or bounded by a constant | The n ≤ 10⁶ limit closes the list of strings: finite, so regular | `cse-1991-a-3-xiv` `it-2005-cs-6` |
| Counts that must match without limit | A memory meter keeps rising while a’s are read; a finite machine runs out of states | `cse-1995-a-49` `cse-1996-a-10` `cse-2001-a-31` `cse-2001-a-4` `cse-2008-cs-53` `it-2008-it-35` `cse-2014-1-cs-15` **`cse-2025-2-cs-42`** |
| Difference bounded at every prefix, against only at the end | Two meters on the same string: one may never leave a band, the other may wander far and return | `cse-2006-cs-29` |
| Looks like w…wᴿ but is regular | The middle part x grows and swallows w until one letter is left at each end | `cse-2007-cs-31` `cse-2015-2-cs-51` **`cse-2022-cs-37`** **`cse-2025-1-cs-34`** |
| Counting patterns that must alternate | 110 and 011 are marked along a string: between two of one there is always one of the other, so the difference stays small | `cse-2014-2-cs-36` |
| Numbers in binary, against unary | 2ⁿ in binary is 10…0, a short machine; in unary the gaps keep growing | `cse-1998-a-10` |

### toc-05-03-pumping-lemma · The pumping lemma as a game

- Scope: GATE
- Goal: Play the game to prove a language is not regular, and find a valid pumping length.
- Needs first: is-it-regular
- `pyq_topics`: toc/pumping
- Lab: pumping-game, tab regular
- Traps: The lemma only ever proves “not regular”; the opponent chooses the cut, not you.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Prove a language is not regular | You pick the string, the opponent cuts x y z, y repeats and the counts break; every legal cut is tried | — |
| Smallest value that works as a pumping length | For a union of two unary loops, a candidate length is tested with the longest string that cannot be pumped | **`cse-2019-cs-15`** |
| What satisfying the lemma does not prove | A non-regular language survives every round of the game | `it-2005-cs-40` |
| Empty, finite or infinite? | Useless states are crossed out; a loop that is left means infinite, so a length from n to 2n − 1 is accepted | — |

### toc-05-04-myhill-nerode · Myhill–Nerode: states are classes of strings

- Scope: GATE support
- Goal: Find the classes, count the minimal states without drawing, and prove non-regularity. Not named in the syllabus, but it explains every “minimum number of states” question.
- Needs first: minimise-dfa
- `pyq_topics`: toc/regular
- Traps: Two strings are in one class only if no ending separates them, not merely because both are accepted.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Name the equivalence classes | Strings drop into bins; a test ending separates two strings, and a new bin opens | `it-2006-cs-29` |
| Prove non-regularity with infinitely many classes | ε, a, aa, aaa… each get their own bin because bⁿ separates them | — |

### toc-05-05-regular-shortcuts · Shortcuts: simplify, combine, rename

- Scope: GATE
- Goal: Turn a language that looks new into a known one with a single extra step.
- Needs first: closure-regular, is-it-regular
- `pyq_topics`: toc/regular
- Traps: A regular result proves nothing about the parts; never reason backwards from h(L).
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Make it simpler first | A regular sieve lets one shape through; what falls through is aⁿbⁿ | — |
| Two non-regular languages can give a regular one | Two hard languages side by side; their union, intersection, product or star fills up to an easy one | — |
| The star of one letter | Sums of block lengths light up on a line until no gap is left; the tail and loop of the DFA are read off | — |
| Replace letters, cut off endings | The machine is edited: arrows become paths, arrows are redrawn, accepting states change | — |

## Chapter 6: Context-free grammars

### toc-06-01-grammars · What does this grammar generate?

- Scope: GATE
- Goal: Read a grammar’s language from its rules, test a string, and write a grammar for a condition.
- Needs first: regular-grammars
- `pyq_topics`: toc/cfg
- Lab: grammar-lab, tab derive
- Traps: Try the shortest strings first; S → ε changes the answer of many options.
- PYQs: 24

| Category | The animation | PYQs |
|---|---|---|
| Which language does it generate? | The rules fire on the growing string; the shape (nested, side by side, free) is outlined and named | `cse-1995-a-45` `it-2008-it-34` `cse-2009-cs-12` **`cse-2016-1-cs-16`** **`cse-2016-1-cs-42`** **`cse-2017-1-cs-10`** **`cse-2025-1-cs-9`** |
| Find the condition on the exponents | Each use of a rule adds to counters for a, b, c, d; the relation that never changes is read off | `cse-1997-a-55-a` `cse-1998-b-66-a` `cse-2000-b-7-b` `it-2006-cs-34` **`cse-2017-2-cs-16`** |
| Recursive in the middle, yet regular | The rule grows both ends, but with the same letter: only the length matters | `cse-2000-a-1-5` **`cse-2023-cs-29`** |
| Which of these strings is generated? | A derivation is searched top down; a wrong option breaks a count that every rule keeps | `it-2006-cs-4` `cse-2007-cs-78` `it-2007-cs-48` `it-2008-it-78` **`cse-2017-1-cs-34`** |
| Which count relations always hold? | A balance sheet per rule: (#a, #b) added by each rule; the totals stay on one side of a line | **`cse-2024-2-cs-42`** **`cse-2026-1-cs-42`** |
| Three blocks: who is paired with whom? | Arcs join each symbol to its partner; they nest or stand side by side, and never cross | — |
| Write a grammar for a condition | aⁱbʲ with i ≠ j: the matched core forms first, then the surplus is added on one side only | `cse-1998-b-66-b` `cse-2006-cs-84` |
| Number of steps in a derivation | A step counter runs beside the derivation; each step is charged to the symbol it creates | `cse-2006-cs-85` |

### toc-06-02-ambiguity · Parse trees and ambiguity

- Scope: GATE
- Goal: Count parse trees, show a grammar is ambiguous, and tell a grammar’s ambiguity from a language’s.
- Needs first: grammars
- `pyq_topics`: toc/cfg
- Lab: grammar-lab, tab trees
- Traps: Two derivations are not two trees: compare leftmost with leftmost.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| How many parse trees? | The top split point moves along the string; each split multiplies the counts of its two sides | `it-2005-cs-83-1` `it-2005-cs-83-2` `cse-2007-cs-79` `it-2008-it-79` |
| Smallest string with two trees | Two trees for bcde grow side by side and differ at the marked node | `cse-1997-a-55-b` |
| Is this grammar ambiguous? What else is true of it? | SS splits in two ways: the two trees overlay; then the same language is given a deterministic machine | `cse-2003-cs-51` `cse-2006-cs-32` |
| Which operator is done first? | Only operators and digits of the parse tree are drawn; the values are worked out from the bottom up | — |
| Inherent ambiguity | {aⁱbʲcᵏ : i = j or j = k}: the strings aⁿbⁿcⁿ sit in the overlap and always get two trees | `cse-1998-b-66-c` |

### toc-06-03-normal-forms · Simplify a grammar, CNF and GNF

- Scope: GATE
- Goal: Remove ε-, unit and useless rules, convert to CNF, and use 2n − 1.
- Needs first: grammars
- `pyq_topics`: toc/cfg
- Lab: grammar-lab, tab cnf
- Traps: Order matters: ε-rules, then unit rules, then useless symbols; remove non-generating before unreachable.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Remove ε-rules and unit rules | Nullable variables light up; each rule splits into its versions with and without them | `cse-1996-b-59` |
| Length of a derivation in CNF | The binary tree on n leaves: n − 1 branch steps and n leaf steps are counted | `cse-1992-a-2-xviii` `cse-1994-b-42` **`cse-2024-1-cs-49`** |
| Longest string in a tree of height h | Every level doubles, and the last one only writes: 2ʰ⁻¹ against h | — |
| Convert to CNF (and what GNF is) | Long rules are cut into pairs with new variables; GNF is shown as a form, not a drill | — |
| Empty, finite or infinite? | Useless rules go first; then arrows show who calls whom, and a loop that writes something is lit | — |

The lessons of this chapter also embed 19 past questions on grammars that the bank files under Compiler Design
(operator order, counting trees, ambiguity, ε-rules). They are not part of the 306.

### toc-06-04-cyk · CYK: does the grammar generate this string?

- Scope: GATE support
- Goal: Fill the CYK table and read the answer. No past question fills a table, but it is why CFG membership is decidable.
- Needs first: normal-forms
- `pyq_topics`: none
- Lab: grammar-lab, tab cyk
- Traps: The answer is one cell: S for the whole string. The time is O(n³) for a fixed grammar.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Fill the table | Cells fill diagonal by diagonal; each cell lights the two cells it joins | — |

## Chapter 7: Pushdown automata

### toc-07-01-pda · Read and run a PDA

- Scope: GATE
- Goal: Follow the stack, name the language, and count its strings.
- Needs first: grammars
- `pyq_topics`: toc/cfg, toc/regular
- Lab: pda-lab, tab run
- Traps: An ε-move can fire at any time; accepting by final state still needs the whole input read.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| Run a string, or complete it | The input tape, state and stack move together; for a palindrome machine the middle is guessed on a branch | `it-2004-it-40` `cse-2015-1-cs-51` |
| Which language does it accept? | The stack height is plotted while the string is read: up on a, down on b; the shape names the language | `cse-1998-b-65-a` `cse-1998-b-65-b` `it-2006-cs-33` **`cse-2016-1-cs-43`** **`cse-2023-cs-30`** |
| Final state against empty stack | One machine gets a new bottom marker and turns into the other kind and back | `cse-1999-a-6` `it-2005-cs-38` |
| Count accepted strings of a length | The push count n slides from 1 to its limit; each value gives one string | **`cse-2021-1-cs-51`** |
| A stack with a limit | The ten-cell stack is unfolded into finitely many states: it is a finite automaton | `cse-2002-a-7` |

### toc-07-02-pda-design · Design a PDA, pattern by pattern

- Scope: GATE
- Goal: Say what one stack symbol means, and write the machine for any of six patterns.
- Needs first: pda
- `pyq_topics`: toc/cfg
- Lab: pda-lab, tab run
- Traps: “Or” is a guess, “and” is not; one ≠ is two endings.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| What one letter is worth | n ≤ m ≤ 2n: each 0 pushes one or two markers, and the branches show the range of m | `cse-2000-b-8-b` `cse-2001-b-54` |
| Mirrors | Four mirrors (marked, even, odd, any) from one machine: only the arrow to the pop state changes | `cse-1996-b-61` `cse-2000-b-8-a` |
| Equal, more, fewer or different | One matching machine with four endings, chosen by what is left on top | — |
| Letters in any order | The stack keeps only the lead of the letter that is ahead | — |
| Three blocks, one equation | j = i + k, k = i + j, i = j + k: the block that is the sum settles with both others | — |
| Two rules joined by “or” | The first move bets on one rule; each branch checks only that one | — |

### toc-07-03-cfg-and-pda · Grammars and PDAs are the same power

- Scope: GATE
- Goal: Turn any CFG into a PDA and understand the way back.
- Needs first: pda
- `pyq_topics`: none
- Lab: pda-lab, tab cfg
- Traps: The machine needs only one working state: all the memory is on the stack.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| CFG to PDA | The leftmost derivation plays on the left while the stack rewrites its top variable on the right | — |
| PDA to CFG (the idea) | A run from p to q that empties one symbol becomes one variable [p, X, q] | — |

### toc-07-04-dpda · Deterministic PDAs

- Scope: GATE
- Goal: Say which languages are deterministic context-free, and where nondeterminism really adds power.
- Needs first: pda
- `pyq_topics`: toc/cfg, toc/tm
- Traps: Every regular language is a DCFL; DCFLs are closed under complement but not under union or intersection.
- PYQs: 14

| Category | The animation | PYQs |
|---|---|---|
| Does nondeterminism add power? | Four pairs of machines side by side (finite, PDA, Turing, multi-tape); only the PDA pair has a gap, held open by wwᴿ | `cse-1992-a-2-xx` `cse-1994-a-16` `cse-1998-a-11` `it-2004-it-9` `cse-2005-cs-54` `cse-2009-cs-16` `cse-2011-cs-8` **`cse-2025-2-cs-14`** |
| Which of these is deterministic? | wcwᴿ has a signal at the middle; wwᴿ has none, and the machine must guess at every letter | `cse-1997-a-46` `cse-2005-cs-57` `it-2006-cs-31` `cse-2007-cs-30` `cse-2014-3-cs-36` |
| Between regular and context-free | Five classes, one inside the other (regular, LL, DCFL = LR, unambiguous, context-free), each with a language that stands in no smaller one; the reader places more languages | **`cse-2020-cs-10`** |
| Empty stack without guessing | A DPDA that empties its stack after one a cannot read a second; an end mark repairs it | — |

## Chapter 8: Context-free or not?

### toc-08-01-is-it-context-free · Is it context-free? The patterns

- Scope: GATE
- Goal: Decide by looking at how the matches sit: nested, side by side, crossing, or three at once.
- Needs first: dpda, is-it-regular
- `pyq_topics`: toc/cfg, toc/pumping
- Traps: Read the sign: m = n and p = q side by side is fine, crossed is not; for one-letter alphabets context-free means regular.
- PYQs: 17

| Category | The animation | PYQs |
|---|---|---|
| One balance of counts | A signed counter goes up and down across the blocks and must end at zero, or away from it | `cse-2004-cs-87` `it-2008-it-33` `cse-2010-cs-40` `cse-2013-cs-32` |
| Nested against crossing matches | Arcs join the matching blocks: nested arcs suit a stack, crossing arcs do not | `cse-2015-3-cs-32` **`cse-2018-cs-35`** **`cse-2019-cs-31`** **`cse-2021-2-cs-41`** **`cse-2026-2-cs-38`** |
| Three counts at once | The stack is emptied by the second block; nothing is left to check the third | `cse-2006-cs-19` `cse-2011-cs-26` **`cse-2016-2-cs-43`** **`cse-2025-1-cs-35`** |
| Copy, reverse, and their complements | ww reads the stack in the wrong order; “not a copy” needs only one mismatch, which a PDA can guess | **`cse-2020-cs-32`** **`cse-2022-cs-38`** |
| Lengths that are primes or squares | Accepted lengths on a number line: the gaps never settle into a repeating pattern | `cse-2008-cs-9` **`cse-2017-2-cs-40`** |
| A square, a power or a product of counts | A grid of i and j: a jump that repeats for ever stays on a line and leaves every curve | — |

### toc-08-02-cfl-pumping · Pumping lemma for context-free languages

- Scope: GATE
- Goal: Prove that a language is not context-free.
- Needs first: is-it-context-free, normal-forms
- `pyq_topics`: toc/pumping
- Lab: none. The figure itself has “Cut it yourself” (`docs/ui/matching.md`)
- Traps: vxy is short but can sit anywhere, so every position is a case.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Play the game with u v x y z | The window vxy slides along the string and never reaches all the parts that must match; v and y repeat and one count is left behind | `cse-1999-b-55` |
| Why it holds | A tall parse tree repeats a variable on one path; the lower tree is pasted into the upper | — |
| When a language passes the lemma | One harmless symbol repeats and the string stays in, although the language is not context-free | — |

### toc-08-03-closure-cfl · Closure of context-free and deterministic languages

- Scope: GATE
- Goal: Answer closure questions, and work out an intersection when they give you actual languages.
- Needs first: is-it-context-free
- `pyq_topics`: toc/cfg, toc/pumping, toc/regular
- Traps: “Not closed” means “not always”: a given pair may still give a CFL, even a regular language.
- PYQs: 15

| Category | The animation | PYQs |
|---|---|---|
| Which operations are safe? | Union and star are built as grammars in front of you; for ∩ two stacks are needed, and only one is there | `cse-1992-a-2-xix` `cse-1999-a-5` `cse-2001-a-5` **`cse-2017-2-cs-4`** **`cse-2021-1-cs-1`** |
| Deterministic languages | One run for each string, so yes and no can be swapped; union and reversal need a guess | — |
| With a regular language: ∩ R and − R | A PDA and a DFA run in step: one stack, one more finite part | `cse-1996-a-33` `cse-1999-a-29` `it-2005-cs-4` `it-2006-cs-32` **`cse-2021-2-cs-12`** |
| Work out this intersection or union | Two sets of exponent conditions overlap; the strings that survive are listed and named | `cse-2005-cs-55` `cse-2009-cs-40` **`cse-2017-1-cs-37`** **`cse-2017-1-cs-38`** |
| Prefixes of a context-free language | Every string can be extended until the counts are equal: init(L) is everything | `cse-1996-a-34` |
| Rename letters, or cut off an end | A homomorphism rewrites the rules of the grammar; a quotient cuts endings off | — |

## Chapter 9: Turing machines and language classes

### toc-09-01-turing-machine · Run and design a Turing machine

- Scope: GATE
- Goal: Trace a transition table, tell accept, reject and loop apart, and design the classic machines.
- Needs first: pda
- `pyq_topics`: toc/tm, toc/turing
- Lab: tm-lab, tabs run and library
- Traps: Accepting L allows looping outside L; deciding does not.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Trace a table: does it halt? | The head moves on the tape while the table row lights; a loop is caught when the same configuration returns | `cse-2003-cs-53` |
| Accepts, decides, halts: what each word means | Three machines for one language on the same input: one halts with no, one never answers | **`cse-2026-2-cs-3`** |
| The classic machines: aⁿbⁿcⁿ, palindromes, add one, copy | Symbols are crossed off in rounds; the round number and the invariant stay on screen | — |

### toc-09-02-tm-variants · Variants that add no power, and limits that remove it

- Scope: GATE
- Goal: Know which changes to the model matter.
- Needs first: turing-machine
- `pyq_topics`: toc/tm
- Lab: tm-lab, tab run
- Traps: The same language power is not the same speed.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Many tapes, nondeterminism, two-way tape | Three tapes are written on one tape in tracks; a branching tree is searched level by level | — |
| Read-only input and constant work space | The machine is boxed in: its work tape has finitely many contents, so it is a finite automaton | `cse-1991-b-17-a` |

### toc-09-03-decidable-recognisable · Recursive and recursively enumerable languages

- Scope: GATE
- Goal: Place a language and its complement, and use the closure rules.
- Needs first: turing-machine
- `pyq_topics`: toc/pumping, toc/tm
- Traps: Complement of RE but not recursive is not RE; a subset can leave every class.
- PYQs: 21

| Category | The animation | PYQs |
|---|---|---|
| L and its complement | Four boxes for (L, L̄); two machines run in turns, and if both exist one must answer | `cse-2002-a-39` `cse-2003-cs-54` `cse-2005-cs-56` `cse-2008-cs-13` `cse-2014-1-cs-35` **`cse-2022-cs-13`** |
| Closure of recursive and RE languages | Machines are wired as boxes with yes and no lamps; the RE box has no “no” lamp, so complement cannot be wired | `cse-2010-cs-17` `cse-2013-cs-17` **`cse-2018-cs-7`** |
| Mixing regular, CFL, recursive and RE | Each operand climbs to the smallest class that holds both, then the closure rule applies | `cse-2006-cs-33` `cse-2015-1-cs-3` **`cse-2016-2-cs-18`** **`cse-2023-cs-14`** **`cse-2025-2-cs-20`** |
| Listing a language, and listing it in order | A printer lists strings: in length order you can stop and say no; in any order you cannot | `cse-2003-cs-15` `cse-2004-cs-89` |
| Computable functions and their graphs | x#y is checked by computing f(x); the other way, y values are tried in turn until one matches | **`cse-2017-1-cs-39`** |
| Decidable although nobody knows the answer | Two trivial deciders stand ready; one of them is right, and that is all the definition asks | `cse-1994-b-41-a` `cse-2003-cs-13` |
| Subsets of RE languages; NP is inside decidable | A checker tries every certificate up to a bound and stops | `cse-2008-cs-48` `cse-2015-2-cs-21` |

### toc-09-04-chomsky-hierarchy · The Chomsky hierarchy

- Scope: GATE
- Goal: Place any language or grammar in the smallest class, including context-sensitive languages and linear bounded automata.
- Needs first: decidable-recognisable, closure-cfl
- `pyq_topics`: toc/cfg
- Traps: Context-sensitive rules never shrink the string; every CSL is recursive, but not every recursive language is a CSL.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Which type is this grammar? | The rule shapes are checked against a gate for each type; the rule falls to the first that lets it through | `cse-1995-a-10` |
| Programming-language features and their class | “Declared before use” is a copy language, parameter counts are a crossing match: each drops into its ring | `cse-2002-a-43` `cse-2008-cs-51` |
| The whole map | Rings from regular outward; twelve known languages are dropped in one at a time | — |

## Chapter 10: Undecidability

### toc-10-01-countability · Countable and uncountable

- Scope: GATE
- Goal: Say which sets can be listed, and why languages outnumber machines.
- Needs first: strings-languages
- `pyq_topics`: toc/tm
- Traps: All strings: countable. All languages: uncountable. All RE languages: countable, one per machine.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Which of these sets is countable? | Strings are listed by length; the diagonal builds a language that differs from every row | `cse-1997-a-19` `cse-2014-3-cs-16` **`cse-2019-cs-34`** |
| Numbers that encode strings and machines | The number is split into prime powers and each exponent is decoded; an impossible exponent stops it | `cse-2003-cs-39` |
| Fractions, finite subsets, functions | Pairs of numbers are put in one list by their sum; one row of choices, ending or endless | related, from other subjects: CSE 2018 Q27, CSE 1994 A3.9 |

### toc-10-02-halting · The halting problem

- Scope: GATE
- Goal: Prove that halting is undecidable and use the universal machine.
- Needs first: countability, decidable-recognisable
- `pyq_topics`: toc/tm
- Traps: Halting is RE: simulate and wait. Only the “no” side cannot be answered.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| The proof by contradiction | HALTS is fed its own opposite: each of its two answers turns out wrong | `cse-1999-b-58-a` `cse-1999-b-58-b` |
| “Loops forever” is not even RE | If both sides had recognisers they would run in turns and decide halting | `cse-2001-b-55-a` `cse-2001-b-55-b` |
| Which language features make halting hard? | Without unbounded loops and recursion every program ends; the features are switched on one by one | `cse-1999-a-30` |

### toc-10-03-reductions · Reductions: which way does it go?

- Scope: GATE
- Goal: Use A ≤ B in the right direction, and build a simple reduction.
- Needs first: halting
- `pyq_topics`: toc/tm
- Traps: To prove B undecidable, reduce a known undecidable problem to B, not from B.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| What follows from A ≤ B? | An arrow from A to B: “easy” flows back along it, “hard” flows forward; the four statements are tested on it | `cse-2005-cs-45` `cse-2014-2-cs-16` **`cse-2016-1-cs-44`** |
| Build the machine for a reduction | A new machine is assembled around M and w: ignore the input, run M on w, then act | `cse-2002-b-62-a` `cse-2002-b-62-b` `cse-2002-b-62-c` |
| Does M ever enter state q? | Halting is rewired as entering a marked state; simulation answers yes but never no | `cse-2001-a-32` |
| Halting on the blank tape | The input is moved inside the machine, letter by letter, and the tape starts empty | related, from other subjects: CSE 2003 Q52 |

### toc-10-04-rice · Rice’s theorem and the step-limit trap

- Scope: GATE
- Goal: Judge a set of machine descriptions at sight.
- Needs first: reductions
- `pyq_topics`: toc/tm, toc/turing
- Traps: Rice needs a non-trivial property of L(M); steps, states and tape cells are properties of M.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| A property of the language: undecidable, and is it RE? | The machines are sorted by L(M) alone; two machines with one language must fall on the same side | `cse-2014-2-cs-35` **`cse-2020-cs-26`** **`cse-2022-cs-36`** |
| A property of the first k steps: decidable | In k steps the head can see only a bounded stretch of tape, so finitely many inputs are run and the timer stops them all | **`cse-2016-2-cs-44`** **`cse-2021-1-cs-39`** |

### toc-10-05-decision-table · Decidable or not: the full table

- Scope: GATE
- Goal: Answer any “which of these is decidable” question from one table built from reasons.
- Needs first: rice, cyk
- `pyq_topics`: toc/tm
- Traps: For CFGs: membership, emptiness and finiteness are decidable; equality, Σ*, ambiguity and intersection are not.
- PYQs: 13

| Category | The animation | PYQs |
|---|---|---|
| Membership, emptiness, finiteness, equality and the rest, for each class | The table fills cell by cell, each with its algorithm or its reduction; then one row is hidden and you fill it | `cse-1996-a-9` `cse-1997-a-45` `cse-2000-a-2-9` `cse-2007-cs-6` `cse-2008-cs-10` `cse-2012-cs-24` `cse-2013-cs-41` `cse-2014-3-cs-35` **`cse-2016-1-cs-17`** **`cse-2017-2-cs-41`** **`cse-2018-cs-36`** **`cse-2021-1-cs-12`** **`cse-2025-2-cs-15`** |
| A regex beside the grammar, and the machines in between | Two boxes per question: the grammar inside or outside the regular set; then linear bounded and deterministic machines | — |

### toc-10-06-post-correspondence · Post’s correspondence problem

- Scope: Beyond GATE
- Goal: See where the undecidability of ambiguity and CFG intersection comes from.
- Needs first: reductions
- `pyq_topics`: none
- Traps: Decidable for a one-letter alphabet; undecidable in general.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Match the dominoes | Dominoes are laid until the top and bottom rows agree; a second set never closes | — |
| From dominoes to grammars | Each row becomes a grammar; a match is a string both generate | — |

## Chapter 11: Revision

### toc-11-01-toc-revision · The whole subject on one page

- Scope: GATE
- Goal: Revise in an hour: the decision steps, the closure table, the decidability table, and three mixed tests.
- Needs first: all
- `pyq_topics`: none
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| The full closure table | Hide any cell and fill it from its reason | — |
| Which class? One decision path for every language | A language walks through the questions: finite? bounded memory? one stack? halts? | — |
| The decidability table: seven questions, six kinds of machine | Column by column, or from memory; each example shows only the rows it needs | — |
| Three mixed tests of our own (10 questions each, GATE timing) | none | — |

### toc-11-02-toc-tricks · Every trick on one page

- Scope: GATE
- Goal: Say every trick of the subject and the case where it breaks, then sit a test where tricks fail. The tables are written by `_checks/toc/ch11_trick_page.py --write`.
- Needs first: toc-revision
- `pyq_topics`: none
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| When a trick fails | The machine for “the k-th symbol from the end is a”: change k and count the states | — |
