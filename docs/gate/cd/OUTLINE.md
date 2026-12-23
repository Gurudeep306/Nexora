# Compiler Design: master outline

The job book, the split into parts and the rules are in
`docs/gate/notes-pipeline/cd.md`; the quality bar is `docs/gate/cd/BENCHMARK.md`.

Every one of the 214 `cd` questions in `src/gate/questions.json` is under exactly one lesson and one
problem category. `content/gate-notes/_checks/cd/outline_pyq_assignment.py` fails if one is missing or used twice.

- **Lesson heading:** `### cd-NN-MM-slug`. The file is `NN-chapter/MM-slug.md` with `id: slug`. Slugs are fixed:
  links and progress are stored by them.
- **Category table:** one row per kind of problem. Each row needs its own animation, a worked example, at least
  three folded examples, its PYQs, and at least one practice question of our own (two if a PYQ from 2016 or
  later is in the row).
- **The animation** column is the idea to show. A better one is welcome; a weaker one is not.
- **Bold ids** are from 2016 or later. **—** means no past question: the category is there because the syllabus
  names it, later ones need it, or it is an obvious next question.
- **Scope:** GATE = on the syllabus. GATE support = not named in the syllabus, but asked. GATE, low priority =
  asked only in old papers.
- "Needs first" names lessons a student should have read. It never means one part waits for another.

## Chapters
| # | Chapter | Folder | Built by | Lessons | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|---|---|
| 1 | The compiler, end to end | `01-compiler-pipeline` | Part A | 3 | 7 | 22 | 9 |
| 2 | Lexical analysis | `02-lexical-analysis` | Part A | 2 | 8 | 9 | 3 |
| 3 | Grammars a parser can use | `03-grammars-for-parsing` | Part B | 4 | 16 | 27 | 8 |
| 4 | Top-down parsing | `04-top-down-parsing` | Part C | 4 | 12 | 29 | 8 |
| 5 | Bottom-up parsing | `05-bottom-up-parsing` | Part D | 4 | 13 | 15 | 8 |
| 6 | SLR, LALR and CLR | `06-lr-parsers` | Part E | 3 | 10 | 14 | 4 |
| 7 | Syntax-directed translation | `07-syntax-directed-translation` | Part F | 4 | 12 | 25 | 10 |
| 8 | Intermediate code | `08-intermediate-code` | Part G | 4 | 12 | 14 | 5 |
| 9 | Runtime environments | `09-runtime-environments` | Part H | 3 | 7 | 14 | 2 |
| 10 | Scope and parameter passing | `10-scope-and-parameters` | Part H | 2 | 8 | 20 | 1 |
| 11 | Basic blocks and local optimisation | `11-local-optimisation` | Part I | 3 | 10 | 11 | 5 |
| 12 | Data-flow analysis | `12-data-flow-analysis` | Part J | 3 | 9 | 6 | 5 |
| 13 | Registers and code generation | `13-registers` | Part J | 2 | 6 | 8 | 1 |
| 14 | Revision | `14-revision` | Part K | 2 | 7 | 0 | 0 |
| | **Total** | | | **43** | **137** | **214** | **69** |

## Chapter 1: The compiler, end to end

### cd-01-01-phases · One statement through every phase

- Scope: GATE
- Goal: Name the phase that does any job, its input and its output, and the phase that reports any error.
- Needs first: none
- `pyq_topics`: cd/lexical, cd/icg, cd/sdt
- Traps: Type checking comes after parsing, not before; a misspelt keyword is an identifier to the scanner; “declared before use” cannot be written in a context-free grammar.
- PYQs: 15
- Asked under other subjects, embed as extras, not counted: `cse-2005-cs-32` `cse-1996-a-42`

| Category | The animation | PYQs |
|---|---|---|
| Which phase does this job? | The statement `position = initial + rate * 60` travels through all the phases: characters, tokens, tree, checked tree, three-address code, better code, machine code; the reader's own assignment works too | `cse-2011-cs-1` **`cse-2017-2-cs-5`** **`cse-2018-cs-8`** **`cse-2024-2-cs-11`** |
| Match each phase with its theory or tool | Each phase opens to show the machine inside it: DFA, stack, tree walk, activation record, coloured graph; wrong pairs are pulled apart with the reason | `cse-1994-a-3-5` `cse-2009-cs-17` `cse-2015-2-cs-19` **`cse-2016-2-cs-19`** |
| Front end, back end and why there is a code in between | m languages and n machines: m × n lines without a middle, m + n with one; the reader sets m and n | `cse-1994-a-12` `cse-2008-cs-12` `cse-2014-3-cs-17` **`cse-2023-cs-1`** |
| Which phase reports this error? | A faulty line is carried from phase to phase until the first one that cannot accept it stops it | `cse-2005-cs-61` **`cse-2021-2-cs-3`** **`cse-2026-1-cs-17`** |

### cd-01-02-symbol-table · The symbol table

- Scope: GATE
- Goal: Say what is stored for a name, which phases read or write it, and find a name through nested blocks.
- Needs first: phases
- `pyq_topics`: cd/runtime, cd/lexical
- Traps: Every phase may use the table, not only the first two; the lifetime of a variable is not in it.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| What is in it, and who uses it | A two-line program is compiled; every read and write of the table is drawn from the phase that makes it | `cse-2010-cs-13` **`cse-2020-cs-9`** **`cse-2025-1-cs-2`** |
| Find a name through nested blocks | A chain of small tables, one per block; the search walks outwards and stops at the first hit; closing a block drops its table | — |

### cd-01-03-after-the-compiler · Assembler, linker, loader

- Scope: GATE support
- Goal: Say what is settled at compile time, link time, load time and run time.
- Needs first: phases
- `pyq_topics`: cd/runtime
- Traps: A call into another file is settled by the linker; heap memory is given out at run time, never while compiling.
- PYQs: 4
- Asked under other subjects, embed as extras, not counted: `cse-1998-a-25`

| Category | The animation | PYQs |
|---|---|---|
| Compile, link, load or run time? | Two source files become object files with holes; the linker fills the holes, the loader moves the program and corrects its addresses | `cse-1991-a-3-ix` `cse-2001-a-17` `cse-2004-cs-9` `cse-2014-2-cs-18` |

## Chapter 2: Lexical analysis

### cd-02-01-tokens · Tokens, lexemes and counting them

- Scope: GATE
- Goal: Count the tokens in any C statement and find lexical errors.
- Needs first: phases
- `pyq_topics`: cd/lexical
- Traps: A whole string literal is one token; comments and spaces are none; `++` and `<=` are one token each; `&i` is two.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Count the tokens in a C statement | A scanner boxes one lexeme after another and a counter ticks; strings, comments and two-character operators each get their moment; the reader types a statement | `cse-2000-a-1-18` |
| Must the scanner look one character further? | After each character the scanner asks “could this grow?”; `begin` may become `beginner`, `<>` cannot grow | `cse-1995-a-13` |
| Is this a lexical error? | Characters fall into the token DFA; only a character that no token can take stops it; a wrong but well-formed token walks on to the parser | `cse-1995-b-58-b` |
| Languages that ignore spaces | FORTRAN's `DO 10 I = 1.25` against `DO 10 I = 1,25`: the same start, and the decision waits for the dot or the comma | `cse-1993-a-1-4` `cse-1999-a-39` |

### cd-02-02-scanner · How a scanner is built

- Scope: GATE
- Goal: Run a scanner with longest match and rule order, and turn token patterns into one automaton.
- Needs first: tokens; toc: nfa, subset construction, regex
- `pyq_topics`: cd/lexical
- Traps: Longest match first, then the earlier rule; the scanner must be able to give characters back; it never fails because a longer token was possible, only when none was.
- PYQs: 4
- Asked under other subjects, embed as extras, not counted: `cse-1995-a-9`

| Category | The animation | PYQs |
|---|---|---|
| Longest match cuts the input | Two pointers on the input: one runs ahead and remembers the last accepting place, the other jumps there when the run dies | **`cse-2018-cs-37`** **`cse-2026-2-cs-25`** |
| When two rules match the same text | `if` matches both the keyword and the identifier; the rules light in order and the first one listed wins | — |
| The automaton of a token | The identifier NFA is built from its pattern and then turned into a DFA; a wrong option accepts a string it must not | `cse-2011-cs-19` **`cse-2023-cs-9`** |
| Input buffer and sentinels | Two half-buffers refill in turn; with a sentinel the two tests per character become one | — |

## Chapter 3: Grammars a parser can use

### cd-03-01-ambiguity · Ambiguous grammars and the dangling else

- Scope: GATE
- Goal: Prove a grammar ambiguous with one short string, and repair it.
- Needs first: phases; toc: ambiguity
- `pyq_topics`: cd/parsing
- Traps: Different leftmost and rightmost derivations do not mean ambiguity; repairing a grammar must not change its language.
- PYQs: 7
- Asked under other subjects, embed as extras, not counted: `it-2005-cs-83-1` `it-2005-cs-83-2` `cse-2003-cs-51` `cse-1997-a-55-b`

| Category | The animation | PYQs |
|---|---|---|
| Find a string with two trees | Two trees grow side by side from the same tokens until they differ; the reader tries other strings | `cse-2001-b-66-b` `cse-2002-b-70-a` **`cse-2026-1-cs-15`** |
| Spot an ambiguous grammar at sight | Shapes that give it away (S → SS, E → E + E, S → aS \| Sa) are laid over the options, each with its shortest witness | `cse-1999-a-40` **`cse-2026-2-cs-19`** |
| The dangling else | One `else`, two `if`s: the branch swings from one to the other; the repaired grammar leaves one place for it | `cse-1996-a-35` |
| What repairing changes, and what it does not | Both languages are listed string by string and stay equal while the number of trees falls to one | `it-2007-cs-9` |

### cd-03-02-precedence · Precedence and associativity

- Scope: GATE
- Goal: Read them from a grammar or a tree, write them into a grammar, and evaluate with an unusual table.
- Needs first: ambiguity
- `pyq_topics`: cd/parsing
- Traps: Deeper in the grammar means done earlier; left recursion means left associative; read the given table, not the one you know from C.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Read precedence from a grammar | The grammar becomes a ladder: the operator furthest from the start is done first; recursion on a side gives the grouping | `cse-1991-b-10-a` `cse-1997-a-6` `cse-2000-a-2-21` `cse-2002-b-70-b` `cse-2014-2-cs-17` |
| Read it from a parse tree, or draw the tree | Brackets close in the order the tree is evaluated, lowest node first | `cse-2011-cs-27` **`cse-2018-cs-38`** |
| Evaluate with a strange table | The strongest operator grabs its neighbours, the line shortens and the value drops in; ties go left or right as the table says | **`cse-2016-1-cs-45`** **`cse-2024-1-cs-23`** |
| Repair the expression grammar | One level per precedence: E → E + E \| E * E splits into E, T and F, and only one tree survives | `cse-2002-b-70-c` |

### cd-03-03-grammar-repair · Left recursion and left factoring

- Scope: GATE
- Goal: Remove direct and indirect left recursion, left-factor, and know what the result still does not promise.
- Needs first: ambiguity
- `pyq_topics`: cd/parsing
- Traps: An ε-rule can hide left recursion; removing recursion does not remove ambiguity; the new grammar is right recursive, so the tree leans the other way.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Is it left recursive? | From each variable an arrow goes to every variable that can stand first; a cycle is left recursion; ε-rules add arrows | **`cse-2016-2-cs-45`** |
| Remove direct left recursion | A → Aα \| β unrolls to β α α α and folds back as β A′; the rules change as the string is read | `cse-1991-b-10-c` `cse-2001-b-66-a` **`cse-2017-2-cs-32`** |
| Remove indirect left recursion | Variables in a fixed order; each earlier one is substituted, then the direct case is solved | `cse-1998-a-58-b` |
| Left factoring | Two rules with the same start are laid on each other; the common part becomes one rule and the choice moves later | — |
| What can always be done to a grammar? | Each claim (ε-rules, unit rules, recursion, normal forms) is run on a grammar and holds or breaks | `cse-2008-cs-50` |

### cd-03-04-write-a-grammar · Write a grammar for a language construct

- Scope: GATE
- Goal: Write a short unambiguous grammar for declarations, statements and expressions.
- Needs first: precedence
- `pyq_topics`: cd/parsing
- Traps: Two grammars that look different can generate the same declarations; check the shortest and the second shortest string.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Which grammar generates this declaration? | `int a[10][3];` is derived in both grammars at the same time; a dead end shows where one fails | **`cse-2016-2-cs-46`** |
| Statements, blocks and expressions | A small Pascal-like language is assembled rule by rule, and each new rule is tested on a program | `cse-1993-ii-c-25` `cse-1997-b-67` |
| No redundant brackets | The rules allow a bracket only where the operator inside is weaker than the one outside | `cse-1991-b-10-b` |

## Chapter 4: Top-down parsing

### cd-04-01-first-follow · FIRST and FOLLOW

- Scope: GATE
- Goal: Compute both sets for any grammar, including ones full of ε, without missing a symbol.
- Needs first: grammar-repair
- `pyq_topics`: cd/parsing
- Traps: ε is never in FOLLOW; $ is always in FOLLOW of the start; when everything after B can vanish, FOLLOW of the left side flows into FOLLOW(B).
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Compute FIRST | Terminals flow up the rules round by round; an ε opens the door to the next symbol; the reader's own grammar works | `cse-2001-b-64-a` |
| Compute FOLLOW | The rule is read with a finger on B: what can stand next, and what flows in from the left side when the rest vanishes | `cse-2012-cs-52` **`cse-2017-1-cs-17`** **`cse-2019-cs-19`** |
| Claims about FIRST and FOLLOW | Each claim is tested on small grammars; a false one lights the grammar that breaks it | `cse-1992-a-2-xiii` **`cse-2025-1-cs-36`** |
| Find the missing rules from the sets | The sets are given and the rules have holes; each candidate rule is placed and its sets are compared with the given ones | **`cse-2024-1-cs-28`** |

### cd-04-02-ll1-table · The LL(1) table

- Scope: GATE
- Goal: Fill any entry of the table and run the parser with it.
- Needs first: first-follow
- `pyq_topics`: cd/parsing
- Traps: An ε-rule goes under every symbol of FOLLOW, not of FIRST; a blank entry is an error, two rules in one entry mean the grammar is not LL(1).
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Fill the whole table | Each rule walks to its row and drops into the columns of FIRST, then of FOLLOW if it can vanish | `cse-1995-b-56` `cse-1998-b-74-b` `cse-2001-b-64-b` |
| Fill the missing entries | Only the asked cells light; the one rule that can start that way is tried in each | `cse-2003-cs-56` `cse-2006-cs-58` `cse-2012-cs-53` **`cse-2021-1-cs-31`** **`cse-2024-2-cs-30`** |
| Run the parser: stack, input, action | The stack top meets the next token: match, or replace by the rule in that cell; the tree grows beside it | — |

### cd-04-03-is-it-ll1 · Is this grammar LL(1)?

- Scope: GATE
- Goal: Decide in under a minute, and judge claims about LL(1) grammars.
- Needs first: ll1-table
- `pyq_topics`: cd/parsing
- Traps: No left recursion, no common start and no ambiguity are all necessary, and together still not sufficient; a regular grammar may fail LL(1).
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| Test the grammar pair by pair | For every variable its alternatives are laid side by side and must not share a symbol, with FOLLOW joining in for ε | `cse-2003-cs-57` `cse-2010-cs-38` |
| Not LL(1): give the reason | The grammar is held against four stamps (left recursive, common start, ambiguous, FIRST/FOLLOW clash) and the true one lands | `cse-2005-cs-14` `cse-2007-cs-52` `cse-2015-3-cs-31` **`cse-2025-2-cs-41`** |
| True or false: claims about LL(1) | Regions for ambiguous, LL(1) and regular grammars; each claim puts a real grammar in the place that proves or breaks it | `cse-1995-b-57-b` `cse-2001-a-18` `cse-2003-cs-16` `cse-2007-cs-53` **`cse-2026-1-cs-18`** |

### cd-04-04-recursive-descent · Recursive descent and the family of parsers

- Scope: GATE
- Goal: Turn a grammar into functions, and tell top-down parsers from bottom-up ones.
- Needs first: ll1-table
- `pyq_topics`: cd/parsing, cd/runtime
- Traps: A left-recursive rule makes its function call itself for ever; a predictive parser never goes back.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Grammar to functions | Each variable is a function; the call stack rises and falls with the parse tree; a left-recursive rule fills it without reading anything | `cse-1991-a-3-x` |
| Top-down or bottom-up? | The same string parsed both ways: the tree grows from the root, or from the leaves | `cse-2000-a-1-19` `cse-2007-cs-18` |

## Chapter 5: Bottom-up parsing

### cd-05-01-shift-reduce · Shift, reduce and the handle

- Scope: GATE
- Goal: Trace a shift-reduce parser, name the handle at each step and count the reductions.
- Needs first: ambiguity
- `pyq_topics`: cd/parsing
- Traps: The handle is always at the top of the stack; not every matching right side is a handle; the reductions are a rightmost derivation read backwards.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Find the handles | Tokens slide on the stack; the handle is framed before each reduce, and a tempting wrong match is shown leading nowhere | `cse-2005-cs-59` `cse-2008-cs-11` |
| Count the reductions | Each inner node of the parse tree ticks once; for a grammar with no ε and no unit rule the count can never reach n | `cse-2013-cs-9` **`cse-2020-cs-24`** |
| Which derivation, which kind of parser | The reductions are recorded and played backwards: a rightmost derivation appears | **`cse-2019-cs-3`** **`cse-2024-1-cs-16`** |
| Viable prefixes | Every stack that can occur is a path in one automaton; a stack with a handle buried under other symbols has no path | `cse-2015-1-cs-13` |

### cd-05-02-lr0-items · LR(0) items, closure and goto

- Scope: GATE
- Goal: Build any item set and count its items or the states of the automaton.
- Needs first: shift-reduce; toc: subset construction
- `pyq_topics`: cd/parsing
- Traps: Closure is repeated until nothing new appears; a new variable after the dot adds all its rules; goto then needs its own closure.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Count the items of closure and goto | The dot steps over a symbol, then each variable behind a dot pulls its rules in; a counter runs; the reader's own grammar works | **`cse-2019-cs-43`** **`cse-2021-2-cs-51`** **`cse-2022-cs-19`** **`cse-2024-2-cs-55`** |
| Can these items share a set? | Two items are traced back to the symbol before the dot; different symbols can never meet in one goto | `cse-2006-cs-7` |
| Build the whole automaton | States appear one by one, a goto to a known set bends back to it instead of making a new state | — |

### cd-05-03-lr0-conflicts · LR(0) tables and conflicts

- Scope: GATE
- Goal: Read the conflicts of a state, and run the LR parser with its table.
- Needs first: lr0-items
- `pyq_topics`: cd/parsing
- Traps: LR(0) reduces on every terminal; a conflict needs two actions for the same symbol, so look at what follows each dot.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Which conflict is in this state? | Each item of the state is asked for its action on the next symbol; two answers in one cell light it | `cse-2014-1-cs-34` |
| Count all the conflicts of a grammar | The automaton is scanned state by state and the tally grows with each bad cell | **`cse-2026-2-cs-31`** |
| Run the LR parser | States ride on the stack with the symbols; the table cell in use lights; reduce pops and goto pushes | — |

### cd-05-04-operator-precedence · Operator precedence parsing

- Scope: GATE, low priority
- Goal: Check an operator grammar and parse with precedence relations.
- Needs first: shift-reduce, precedence
- `pyq_topics`: cd/parsing
- Traps: No ε-rule and no two variables side by side; the relations are not an order: a ⋖ b does not give b ⋗ a.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Is this an operator grammar? | Each right side is scanned for two variables that touch, or nothing at all | `cse-2004-cs-8` |
| Parse with the relations | Between neighbouring terminals the relation appears; the first ⋗ closes the handle back to the last ⋖ | — |
| Fill the relation table | LEADING and TRAILING first, then one pair of neighbours at a time puts its sign into the table; a cell with two signs is the end of the method | — |

## Chapter 6: SLR, LALR and CLR

### cd-06-01-slr · SLR(1): reduce only on FOLLOW

- Scope: GATE
- Goal: Build an SLR(1) table and see which LR(0) conflicts it removes.
- Needs first: lr0-conflicts, first-follow
- `pyq_topics`: cd/parsing
- Traps: FOLLOW is a guess from the whole grammar, not from this state, so an SLR conflict need not be a real one.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Build the SLR(1) table | The LR(0) table loses its reduce entries outside FOLLOW; the cells that had two actions are watched | — |
| SLR(1) or not? | The conflict state is opened: the symbols after the dot against FOLLOW; the overlap decides | — |

### cd-06-02-clr-lalr · LR(1) items and merging to LALR(1)

- Scope: GATE
- Goal: Compute lookaheads, count the states of each method and merge correctly.
- Needs first: slr
- `pyq_topics`: cd/parsing
- Traps: The lookahead comes from FIRST(βa), not from FOLLOW; merging can create reduce-reduce conflicts but never a new shift-reduce conflict.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Compute the lookaheads | The closure is repeated with a lookahead carried along; what follows the variable in the item becomes the new lookahead | — |
| How many states has each parser? | Three automata of one grammar side by side; CLR states with the same core slide together until the count equals SLR's | `cse-2003-cs-17` `cse-2005-cs-60` |
| Merge two sets of LR(1) items | Two sets with one core are laid over each other and the lookaheads unite; the cell with two reduces is looked for | `cse-2013-cs-40` |
| Which conflicts can merging make? | A shift does not depend on the lookahead: a shift-reduce clash after merging is traced back to one before it | `cse-2008-cs-55` **`cse-2022-cs-3`** |

### cd-06-03-parser-power · Which parsers accept this grammar?

- Scope: GATE
- Goal: Place a grammar in LL(1), LR(0), SLR, LALR, CLR, and rank the methods.
- Needs first: clr-lalr, is-it-ll1
- `pyq_topics`: cd/parsing
- Traps: Every LL(1) grammar is LR(1) but it need not be LALR(1) or SLR(1); being unambiguous does not make a grammar LR(1).
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| Place one grammar | The grammar runs through the five tests in order and settles in the smallest region that takes it; the reader's own grammar works | **`cse-2025-2-cs-30`** |
| Rank the methods | Nested regions, each border held by a grammar that is inside one and outside the next | `cse-1998-a-26` `cse-1999-a-17` `cse-2015-3-cs-16` **`cse-2017-2-cs-6`** **`cse-2021-1-cs-5`** |
| What the tables share | The SLR and LALR tables are laid over each other: same shifts, same gotos, fewer reduces | `cse-1992-a-2-xiv` |
| Yacc and ambiguous grammars | A conflict cell is settled by the default (shift) or by declared precedence, and the same input gives two values | `cse-2005-cs-83a` `cse-2005-cs-83b` |

## Chapter 7: Syntax-directed translation

### cd-07-01-attributes · Attributes on a parse tree

- Scope: GATE
- Goal: Evaluate any set of semantic rules on a parse tree.
- Needs first: shift-reduce
- `pyq_topics`: cd/sdt
- Traps: Precedence comes from the grammar, not from the symbol you know; an operator may stand for another operation; length attributes decide the value after a point.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Compute the value at the root | The tree is drawn from the input, values rise from the leaves and each rule is worked out as it fires; the reader changes the input | `cse-2000-b-19-a` `cse-2004-cs-45` **`cse-2022-cs-55`** **`cse-2024-1-cs-27`** |
| Numbers bit by bit | A binary number with a point: val and length rise together; the part after the point is divided at the end | `cse-1998-b-75` `cse-1999-b-57` **`cse-2023-cs-50`** |
| Write your own attribute | Count something about the tree: the reader picks a rule for each production and the tree is evaluated against the right count | `cse-2000-b-19-b` |

### cd-07-02-translation-order · Actions that print

- Scope: GATE
- Goal: Predict what a translation scheme prints, bottom-up or top-down.
- Needs first: attributes
- `pyq_topics`: cd/sdt
- Traps: In a bottom-up parser an action at the end runs at the reduction, so inner rules print first; an action in the middle of a rule runs when the walk reaches it.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Actions at the end of a rule, bottom-up | Every reduction prints; the output line grows in the order in which handles are reduced | `cse-1995-a-35` `cse-1996-b-68` **`cse-2016-1-cs-46`** |
| Actions inside a rule | The actions hang in the tree as leaves of their own; one walk, left to right, prints them | `cse-2003-cs-58` `cse-2006-cs-59` |

### cd-07-03-s-and-l-attributed · S-attributed and L-attributed definitions

- Scope: GATE
- Goal: Classify a definition rule by rule and choose an evaluation order.
- Needs first: attributes
- `pyq_topics`: cd/sdt, cd/parsing
- Traps: An inherited attribute may use the parent's inherited ones and anything of its left brothers, nothing from the right; every S-attributed definition is L-attributed.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| S, L, both or neither? | For each rule arrows are drawn from what it reads to what it sets; one arrow from the right, or from itself, breaks L | **`cse-2020-cs-33`** **`cse-2024-2-cs-19`** **`cse-2025-2-cs-12`** |
| Types flow through a declaration | `int a, b, c`: the type goes across to L and down the list, and each name gets it in the symbol table; the rewritten grammar needs only synthesised attributes | `cse-1992-b-11-a` **`cse-2019-cs-36`** **`cse-2026-1-cs-43`** |
| Dependency graph and evaluation order | The attributes of one tree become nodes; those without waiting arrows are evaluated first; a cycle stops it | — |
| Evaluate while parsing | Values ride on the parser's stack; an inherited value is found at a known depth below the top | `cse-2003-cs-18` `cse-2009-cs-42` |

### cd-07-04-type-checking · Type checking and semantic rules

- Scope: GATE
- Goal: Say what a set of checks accepts, and add conversions.
- Needs first: attributes
- `pyq_topics`: cd/sdt
- Traps: A check on types does not catch a name that was never declared unless a rule looks it up; grammars alone cannot do either.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| What a grammar cannot check | The same syntactically right program is held against the grammar, then against the symbol table | `cse-1994-a-18` `cse-1998-a-27` |
| What does this type checker accept? | A tree is typed from the leaves; the node where the two sides disagree turns red | **`cse-2021-1-cs-26`** |
| Choose the operator by type | integer and real operands meet; the conversion is put in and the typed operator is chosen | `cse-1997-b-68` |

## Chapter 8: Intermediate code

### cd-08-01-trees-and-postfix · Syntax trees and postfix

- Scope: GATE
- Goal: Turn an expression into its syntax tree and its postfix form.
- Needs first: precedence
- `pyq_topics`: cd/icg, cd/sdt
- Traps: The operands never change their order; the power operator is right associative; a unary minus is one operator with one child.
- PYQs: 4
- Asked under other subjects, embed as extras, not counted: `cse-1998-b-71-b` `cse-2007-cs-38` `cse-2015-3-cs-12` `cse-1997-a-7`

| Category | The animation | PYQs |
|---|---|---|
| Which of these is an intermediate form? | One expression shown as tree, DAG, postfix and three-address code; the symbol table stands beside them as something else | **`cse-2021-2-cs-13`** |
| From parse tree to syntax tree | The parse tree sheds its brackets and single-child chains until operators sit over operands | `cse-1995-b-57-a` |
| Infix to postfix | Operands go straight to the output, operators wait on a stack until a weaker one arrives | `cse-1995-a-46` `cse-2004-cs-38` |

### cd-08-02-three-address-code · Three-address code, quadruples and triples

- Scope: GATE
- Goal: Translate expressions and array references, and move between the three representations.
- Needs first: trees-and-postfix
- `pyq_topics`: cd/icg, cd/sdt
- Traps: Triples point at each other by number, so they cannot be moved; indirect triples can; `x[i] = y` needs two triples.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Translate an expression | The tree is walked and each operator writes one line with a new temporary | `cse-1994-b-45` `cse-2003-cs-59` |
| Quadruples, triples, indirect triples | The same lines in three tables; a triple is moved and the references that pointed to it break | **`cse-2024-2-cs-33`** |
| Array addresses | The index grid folds into one row of memory; each index is multiplied by the size of what it skips; the sizes are read back from the constants | `cse-2014-2-cs-34` |

### cd-08-03-control-flow-code · Conditions, loops and backpatching

- Scope: GATE
- Goal: Translate if, while, repeat and Boolean expressions, with and without short circuit.
- Needs first: three-address-code
- `pyq_topics`: cd/icg, cd/sdt
- Traps: Without short circuit every relation is evaluated; backpatching fills jumps whose target was not known yet, for conditions and for statements.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Boolean expressions as numbers | Every comparison becomes a 0 or 1 in a temporary, then and and or are ordinary operators | `cse-1992-b-11-b` |
| Statements with labels | if, while and repeat-until as boxes of code joined by labels; the jump lines are drawn over the code | `cse-2001-b-65` |
| Backpatching | Jumps are written with a blank target and wait on the true and false lists; when the target is known the whole list is filled | **`cse-2025-2-cs-11`** |

### cd-08-04-ssa · Static single assignment and counting names

- Scope: GATE
- Goal: Convert to SSA and count the names it needs.
- Needs first: three-address-code
- `pyq_topics`: cd/icg, cd/optimization
- Traps: Every definition gets a new name; variables that are read before any definition count too when the question says total variables; read whether the last result has its own name.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Rename to SSA | Each assignment gets the next number, and later reads follow the newest one | **`cse-2017-1-cs-12`** |
| Count the names or temporaries | The tally grows with every operator, and the inputs are added or not as the question says | `cse-2015-1-cs-55` **`cse-2016-1-cs-19`** |
| Where paths meet: φ | Two versions arrive at one block and φ picks the one of the edge that was taken | — |

## Chapter 9: Runtime environments

### cd-09-01-storage · Static, stack or heap?

- Scope: GATE
- Goal: Say which kind of storage a language feature needs.
- Needs first: phases
- `pyq_topics`: cd/runtime
- Traps: Recursion needs a stack, not a heap; garbage collection is a convenience, never a need for recursion.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Which storage does this feature need? | Features (recursion, unknown sizes, data that outlives a call) are dropped on static memory; the first that cannot fit moves to the stack or the heap | `cse-1994-a-1` `cse-1997-a-10` `cse-1997-a-8` `cse-2010-cs-14` `cse-2014-3-cs-18` |
| Statements about storage and nesting | Each statement is tried on a small language that has just that feature | `cse-2008-cs-54` |
| Garbage collection in one picture | Reference counts fall to zero, and a cycle that keeps itself alive is found only by marking | — |

### cd-09-02-activation-records · Activation trees and the call stack

- Scope: GATE
- Goal: Draw the activation tree of a program and say what is on the stack at any moment.
- Needs first: storage
- `pyq_topics`: cd/runtime
- Traps: The stack is one path of the tree, from the root to the running call; calls are preorder, returns are postorder.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Draw the activation tree | The program runs and each call hangs a node under its caller; the reader changes the argument | **`cse-2021-1-cs-4`** **`cse-2023-cs-26`** |
| What is on the stack now? | The tree and the stack side by side: records come and go as the walk goes down and back up; one record is opened to its fields | `cse-2002-a-17` |

### cd-09-03-access-links · Access links and displays

- Scope: GATE
- Goal: Draw control and access links for nested procedures and reach a non-local variable.
- Needs first: activation-records
- `pyq_topics`: cd/runtime
- Traps: The access link goes to the procedure that encloses the text, not to the caller; follow it (n_call − n_declared) times.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Draw the links | Each new record sends one line to its caller and one to the newest record of the procedure written around it | `cse-1997-b-69` `cse-1999-b-64` `cse-2012-cs-36` |
| The display | One pointer per nesting level; a call saves the old pointer and a return puts it back, so any variable is one step away | `cse-1992-b-10-b` `cse-1998-a-50` |

## Chapter 10: Scope and parameter passing

### cd-10-01-scoping · Static and dynamic scoping

- Scope: GATE
- Goal: Find the variable a name refers to under either rule and predict the output.
- Needs first: activation-records
- `pyq_topics`: cd/runtime
- Traps: Static looks at the text, dynamic looks at the callers; static scope is settled early, dynamic scope late.
- PYQs: 7
- Asked under other subjects, embed as extras, not counted: `cse-1991-b-9-b` `cse-2012-cs-48`

| Category | The animation | PYQs |
|---|---|---|
| Which variables are visible here? | The program is drawn as boxes inside boxes; the search goes outwards from the use; an inner name hides an outer one | `cse-1995-b-58-a` `cse-1997-a-33` |
| Same program, two outputs | The name is looked up twice: along the boxes of the text and down the call stack; both outputs are written | `cse-1994-b-44-i` `cse-1994-b-44-ii` `cse-1999-a-38` `it-2007-cs-34` |
| Early and late binding | A line from writing to running the program; each decision is placed where it is made | `it-2007-cs-35` |

### cd-10-02-parameter-passing · Value, reference, value-result, name, need

- Scope: GATE
- Goal: Predict the output under each passing rule.
- Needs first: scoping
- `pyq_topics`: cd/runtime
- Traps: Value-result and reference differ only when the same cell has two names; name works the argument out again at each use, need only once.
- PYQs: 13
- Asked under other subjects, embed as extras, not counted: `cse-2001-a-42` `cse-2001-a-44` `cse-2004-cs-2` `cse-2013-cs-42` `cse-1997-a-54-a-i` `cse-1997-a-54-a-ii` `cse-1997-a-54-b`

| Category | The animation | PYQs |
|---|---|---|
| Name the mechanism | What is put in the callee's record, and what is copied back at the return, in five versions of the same call | `cse-1992-b-10-a` `cse-1993-ii-c-26` |
| Reference: two names for one cell | The formal and the actual are joined by a line to one cell; a write through one is seen through the other | `cse-2006-cs-56` `it-2007-cs-33` |
| Value-result against reference | Both runs side by side; the copy-back at the end, and its order, make the difference | `cse-1996-b-67` `cse-1999-b-63` `cse-2002-a-18` |
| Name and need | The argument travels as an expression; under name it is worked out at each use with today's values, under need only the first time | `cse-1994-a-20` `cse-2003-cs-73` |
| Scope and passing together | The name is resolved first (which box), then the parameter rule (which cell); one step for each | `cse-2000-b-18-a` `cse-2000-b-18-b` `cse-2003-cs-74` **`cse-2016-1-cs-36`** |

## Chapter 11: Basic blocks and local optimisation

### cd-11-01-basic-blocks · Leaders, basic blocks and the flow graph

- Scope: GATE
- Goal: Split code into blocks and count blocks, nodes, edges and paths.
- Needs first: control-flow-code
- `pyq_topics`: cd/icg, cd/optimization
- Traps: The line after a jump is a leader even if no jump goes to it; read whether ENTRY and EXIT are counted as nodes.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Count the basic blocks | Leaders are flagged by the three rules, then the code is cut in front of every flag | **`cse-2024-1-cs-29`** **`cse-2025-1-cs-42`** |
| Count nodes and edges | Blocks move apart; the fall-through and jump edges are drawn from the last line of each | `cse-2015-2-cs-29` |
| Count the paths | Each if doubles the paths, a sequence multiplies; the count runs beside the graph | **`cse-2017-1-cs-43`** |
| Syntax tree or flow graph? | The same program as a tree (what is part of what) and as a graph (what runs after what), with a loop | `cse-2015-2-cs-14` |

### cd-11-02-block-dag · The DAG of a basic block

- Scope: GATE
- Goal: Build the DAG, count its nodes and edges, and write the shorter block back.
- Needs first: basic-blocks
- `pyq_topics`: cd/icg, cd/optimization
- Traps: A redefined operand makes a new node; substitute definitions to find the least DAG; b + c and d + b can turn out to be the same value.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Build it and count | Each line looks for a node with the same operator and children; a found one only gets one more label | `cse-2014-3-cs-34` **`cse-2021-1-cs-50`** |
| Write the block back | Nodes are listed children first; labels that are not needed later are dropped and lines disappear | — |

### cd-11-03-local-optimisations · The optimisations by name

- Scope: GATE
- Goal: Name an optimisation from before and after code, and say when it is safe.
- Needs first: block-dag
- `pyq_topics`: cd/optimization
- Traps: An expression that looks common is not when a store may change what it reads; two pointers may be one address.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Name the optimisation | A block goes through folding, copy propagation, strength reduction and dead-code removal, one line changing at a time | `cse-2006-cs-60` `cse-2014-1-cs-17` |
| Is the change safe? | Two array indexes slide together: when they meet, the store changes the value that was to be reused | `cse-2006-cs-55` |
| Count what is saved | Loads and additions tick up in both versions of a loop, inside and before it | **`cse-2021-2-cs-30`** |
| Loops: motion, reduction, peephole | A computation that never changes moves out in front of the loop; a multiplication becomes an addition per turn | — |

## Chapter 12: Data-flow analysis

### cd-12-01-liveness · Live variables

- Scope: GATE
- Goal: Compute the live sets of any flow graph, by hand, in one or two rounds.
- Needs first: basic-blocks
- `pyq_topics`: cd/optimization
- Traps: Work backwards; IN = USE ∪ (OUT − DEF); at a definition the variable is dead just before it unless the same line reads it.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Is this variable live here? | From the point, paths run forward: the first thing that happens to x is a read (live) or a write (dead) | `cse-2015-1-cs-50` |
| Compute IN and OUT for every block | The equations run backwards block by block until a round changes nothing; the reader edits a block | **`cse-2023-cs-27`** **`cse-2026-2-cs-35`** |
| The equations themselves | Two statements in a row: OUT of the first is IN of the second, and each wrong equation meets a counterexample | **`cse-2021-2-cs-38`** |
| What liveness is used for | Lifetimes become bars; two bars that never overlap share a register | **`cse-2025-1-cs-3`** |

### cd-12-02-available-expressions · Available expressions and global common subexpressions

- Scope: GATE
- Goal: Find the expressions that need not be computed again.
- Needs first: liveness
- `pyq_topics`: cd/optimization
- Traps: Available on all paths, not on some; a new value for any operand kills it; start from everything, not from nothing.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Which expressions are redundant? | The expression flows down every path; at a join only what arrives on all of them survives; an assignment to an operand kills it | **`cse-2026-1-cs-32`** |
| Compute the available sets | IN is the intersection of the predecessors; the sets shrink round by round from the full set | — |

### cd-12-03-reaching-and-constants · Reaching definitions and constant propagation

- Scope: GATE
- Goal: Compute reaching definitions, and carry constants through joins.
- Needs first: available-expressions
- `pyq_topics`: cd/optimization
- Traps: Constant propagation is named in the syllabus but no past question asks it yet; two different constants at a join are no constant.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Which definitions reach here? | Each definition is a numbered token that flows forward until the variable is written again | — |
| Constant propagation | Each variable is unknown, a constant or not a constant; at a join the two values meet and may only fall | — |
| Which way, and which meet? | One table for the four analyses: forward or backward, any path or all paths; the arrows turn as the reader chooses | — |

## Chapter 13: Registers and code generation

### cd-13-01-expression-registers · Registers for one expression

- Scope: GATE support
- Goal: Label a tree and give the fewest registers, for load-store and two-address machines.
- Needs first: trees-and-postfix
- `pyq_topics`: cd/icg, cd/optimization
- Traps: Do the needier side first; two equal sides cost one more; an immediate or memory operand can save a register, so read the machine first.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Fewest registers for a tree | Numbers rise from the leaves: equal children add one, unequal keep the larger; then the code is written in that order | `cse-2011-cs-36` **`cse-2017-1-cs-52`** |
| Memory operands and two addresses | The same tree when an operand may stay in memory: the labels fall and the loads are counted | `cse-1991-a-1-xi` `cse-2007-cs-54` |
| Which side first? | With one register the wrong order forces a store and a load; both orders run side by side | `cse-2004-cs-10` |

### cd-13-02-register-allocation · Registers for a block of code

- Scope: GATE support
- Goal: Find the fewest registers by live ranges or colouring, and the fewest spills.
- Needs first: liveness
- `pyq_topics`: cd/icg, cd/optimization
- Traps: A result may take the register of an operand that dies on the same line; the fewest colours can be more than you can see at one line only when ranges branch.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Fewest registers without spilling | Live ranges are drawn as bars; the line where most bars stand is the answer; bars are then packed into registers | `cse-2010-cs-37` `cse-2013-cs-49` |
| Moving code to save registers | A line moves down past others; its bar shortens and one spill disappears | `cse-2013-cs-48` |
| Colour the interference graph | Two names live together are joined; nodes with few neighbours are taken off, then coloured on the way back | — |

## Chapter 14: Revision

### cd-14-01-cd-revision · The whole subject on one page

- Scope: GATE
- Goal: Name the topic of a question at sight, make its first move, and carry one grammar, one block and one program through every method.
- Needs first: all
- `pyq_topics`: none
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| What does the question show? | Six signs in a fixed order; the first yes names the topic and the first move | — |
| One grammar, five methods | Five grammars, one on each border between LL(1), LR(0), SLR(1), LALR(1) and CLR(1) | — |
| One block, every count | The same block counted three ways: DAG nodes, SSA names, registers | — |
| One program, every rule | One program under all five passing rules | — |
| Two mixed tests | Three questions to name; then `:::mock` tests 1 and 2, 27 minutes each | — |

### cd-14-02-cd-tricks · Every trick on one page

- Scope: GATE
- Goal: Recall every trick with its condition, and see what happens when the condition is gone.
- Needs first: `cd-revision`
- `pyq_topics`: none
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Every trick in one place | Written by `_checks/cd/ch14_trick_page.py` from the lessons | — |
| When a trick fails | Two passing rules on two cells, then on one; then test 3 | — |
