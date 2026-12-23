---
id: cd-tricks
subject: cd
chapter: revision
title: "Every trick on one page"
order: 2
prerequisites: [cd-revision]
pyq_topics: []
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Written from the lessons by _checks/cd/ch14_trick_page.py. Each trick is proved in its own chapter's chNN_tricks.py."
updated: "2026-12-23"
---

A trick saves a minute only if you know when it fails. Read a title, say the move aloud, then the case where
it breaks. If you cannot, open it.

## The compiler, end to end

| Lesson | Trick |
|:--|:--|
| Phases | [Follow the form, not the phase](lesson:phases#trick-forms) |
|   | [Strike with the surest pair](lesson:phases#trick-one-sure) |
|   | [Two words decide](lesson:phases#trick-two-words) |
|   | [Put id in place of every name](lesson:phases#trick-replace) |
| Symbol table | [Mistrust the word only](lesson:symbol-table#trick-only) |
|   | [Cross out the closed blocks](lesson:symbol-table#trick-cross-out) |
| After the compiler | [When is it first known?](lesson:after-the-compiler#trick-who-knows) |
|   | [Join or move?](lesson:after-the-compiler#trick-two-jobs) |

## Lexical analysis

| Lesson | Trick |
|:--|:--|
| Tokens | [Quotes first, then pairs of signs](lesson:tokens#trick-strings-first) |
|   | [Name one longer token](lesson:tokens#trick-one-longer) |
|   | [Only three things stop a scanner](lesson:tokens#trick-three-only) |
|   | [Search for the comma](lesson:tokens#trick-comma) |
| Scanner | [Look for the last possible end](lesson:scanner#trick-last-letter) |
|   | [Chunks that begin with a digit](lesson:scanner#trick-digit-start) |
|   | [Length first, order only in a tie](lesson:scanner#trick-length-first) |
|   | [Three probes for a name](lesson:scanner#trick-three-probes) |
|   | [One test in place of two](lesson:scanner#trick-sentinel) |

## Grammars a parser can use

| Lesson | Trick |
|:--|:--|
| Ambiguity | [Cut the string, do not draw](lesson:ambiguity#trick-cut) |
|   | [Two neighbours that can both vanish](lesson:ambiguity#trick-two-empty) |
|   | [Look only at the ends of the rules](lesson:ambiguity#trick-signs) |
|   | [No sign: test the shortest strings and a chain](lesson:ambiguity#trick-chain) |
|   | [Choose the ifs that get an else](lesson:ambiguity#trick-choose) |
|   | [Check what stands between if and else](lesson:ambiguity#trick-middle) |
|   | [Test the shortest, the next and a chain](lesson:ambiguity#trick-three-strings) |
| Precedence | [Name the writer of each operator](lesson:precedence#trick-writer) |
|   | [Cover the operator, look at the sides](lesson:precedence#trick-side) |
|   | [Find the root first](lesson:precedence#trick-root) |
|   | [Follow one operator down its own chain](lesson:precedence#trick-chain-itself) |
|   | [Minus from the right: signs take turns](lesson:precedence#trick-alternate) |
|   | [Rewrite the line once per level](lesson:precedence#trick-rewrite) |
|   | [Fill in the ladder](lesson:precedence#trick-template) |
|   | [Two strings test any repaired grammar](lesson:precedence#trick-two-tests) |
| Grammar repair | [Read only the first symbols](lesson:grammar-repair#trick-first-symbol) |
|   | [Four options: throw out the easy ones](lesson:grammar-repair#trick-options) |
|   | [Say it as a loop: ends, then tails](lesson:grammar-repair#trick-tails) |
|   | [Count the rules without writing them](lesson:grammar-repair#trick-count-rules) |
|   | [Cut the loop at one place](lesson:grammar-repair#trick-cut-loop) |
|   | [Compare first symbols, one variable at a time](lesson:grammar-repair#trick-same-start) |
|   | [Test every claim on S → a S b \| ε](lesson:grammar-repair#trick-tiny) |
| Write a grammar | [Smallest, one more, and one to refuse](lesson:write-a-grammar#trick-smallest) |
|   | [What does one more round add?](lesson:write-a-grammar#trick-one-round) |
|   | [Between, or after each?](lesson:write-a-grammar#trick-between) |
|   | [The body is one statement](lesson:write-a-grammar#trick-body) |
|   | [Compare with the two neighbours](lesson:write-a-grammar#trick-neighbours) |
|   | [Three strings test a “no redundant brackets” grammar](lesson:write-a-grammar#trick-bracket-tests) |

## Top-down parsing

| Lesson | Trick |
|:--|:--|
| FIRST and FOLLOW | [Start with the last rules](lesson:first-follow#trick-bottom-first) |
|   | [A token in the rule kills ε](lesson:first-follow#trick-token-no-eps) |
|   | [Ignore its own rules](lesson:first-follow#trick-own-rules) |
|   | [Two sets for the price of one](lesson:first-follow#trick-same-follow) |
|   | [Each sign has one home](lesson:first-follow#trick-homes) |
|   | [Give the variable a second place](lesson:first-follow#trick-stand-alone) |
|   | [Place the ε first](lesson:first-follow#trick-eps-hole) |
|   | [Which symbol is not explained?](lesson:first-follow#trick-missing-symbol) |
| LL(1) table | [Count without drawing](lesson:ll1-table#trick-count-cells) |
|   | [Check a row against two sets](lesson:ll1-table#trick-check-row) |
|   | [The printed cells already tell you FOLLOW](lesson:ll1-table#trick-given-cells) |
|   | [Climb from the token](lesson:ll1-table#trick-climb) |
|   | [Count moves from the tree](lesson:ll1-table#trick-count-moves) |
|   | [Read tokens plus stack](lesson:ll1-table#trick-stack-form) |
| Is it LL(1)? | [Each choice with its own token](lesson:is-it-ll1#trick-own-token) |
|   | [Two choices that vanish: stop](lesson:is-it-ll1#trick-one-eps) |
|   | [Look in this order](lesson:is-it-ll1#trick-reason-order) |
|   | [Right recursion is never the reason](lesson:is-it-ll1#trick-right-innocent) |
|   | [Must be, or is enough?](lesson:is-it-ll1#trick-needed-enough) |
|   | [Grammar, or language?](lesson:is-it-ll1#trick-grammar-language) |
| Recursive descent | [Calls are inner nodes](lesson:recursive-descent#trick-calls-nodes) |
|   | [Follow the first calls](lesson:recursive-descent#trick-first-call) |
|   | [The second letter names the derivation](lesson:recursive-descent#trick-second-letter) |
|   | [Where is the start symbol's rule?](lesson:recursive-descent#trick-start-last) |

## Bottom-up parsing

| Lesson | Trick |
|:--|:--|
| Shift reduce | [Strike what is not a right side](lesson:shift-reduce#trick-right-side) |
|   | [Draw the tree, cut the leaves](lesson:shift-reduce#trick-cut-tree) |
|   | [Let a token count its rule](lesson:shift-reduce#trick-token-count) |
|   | [All right sides equally long](lesson:shift-reduce#trick-same-length) |
|   | [Read the last letter of the name](lesson:shift-reduce#trick-last-letter) |
|   | [Reverse the list of rules](lesson:shift-reduce#trick-reverse-list) |
|   | [Look for a handle that was forgotten](lesson:shift-reduce#trick-inside) |
|   | [Check the longest one first](lesson:shift-reduce#trick-shorten) |
| LR(0) items | [Count rules, do not write items](lesson:lr0-items#trick-count-rules) |
|   | [S behind the dot again](lesson:lr0-items#trick-start-again) |
|   | [Compare the symbols before the dots](lesson:lr0-items#trick-before-dot) |
|   | [Lay the two left parts together](lesson:lr0-items#trick-suffix) |
|   | [Add the lengths of the right sides](lesson:lr0-items#trick-lengths) |
| LR(0) conflicts | [Look for a finished item first](lesson:lr0-conflicts#trick-finished-first) |
|   | [A token is named: read one column](lesson:lr0-conflicts#trick-named-token) |
|   | [Follow the ε-rule](lesson:lr0-conflicts#trick-eps-beside) |
|   | [One right side begins another](lesson:lr0-conflicts#trick-begins-another) |
|   | [Cover, then read](lesson:lr0-conflicts#trick-pop) |
|   | [Is it an LR(0) table?](lesson:lr0-conflicts#trick-full-rows) |
| Operator precedence | [Search for two capitals](lesson:operator-precedence#trick-two-capitals) |
|   | [Ask who is done first](lesson:operator-precedence#trick-who-first) |
|   | [On which side does the variable repeat?](lesson:operator-precedence#trick-side) |

## SLR, LALR and CLR

| Lesson | Trick |
|:--|:--|
| SLR(1) | [Two cells, not the table](lesson:slr#trick-two-cells) |
|   | [Add up the FOLLOW sets](lesson:slr#trick-count-follow) |
|   | [Find the doubtful pairs in the rules](lesson:slr#trick-suffix) |
| CLR and LALR | [Cover the variable, read the rest](lesson:clr-lalr#trick-cover) |
|   | [Strike the options that split SLR and LALR](lesson:clr-lalr#trick-equal-first) |
|   | [Look for one variable in two places](lesson:clr-lalr#trick-two-places) |
|   | [No dot at the end, no conflict](lesson:clr-lalr#trick-no-end) |
|   | [Ask which side needs the lookahead](lesson:clr-lalr#trick-who-asks) |
| Parser power | [One state, three questions](lesson:parser-power#trick-real-look) |
|   | [Ambiguous: out of all of them](lesson:parser-power#trick-ambiguous-out) |
|   | [Carry three small grammars](lesson:parser-power#trick-three-witnesses) |
|   | [Only the reduces may move](lesson:parser-power#trick-only-reduces) |
|   | [Work from the end](lesson:parser-power#trick-from-end) |
|   | [Stack against next token](lesson:parser-power#trick-stack-against-next) |

## Syntax-directed translation

| Lesson | Trick |
|:--|:--|
| Attributes | [Brackets first, tree never](lesson:attributes#trick-brackets) |
|   | [A chain is count times step plus end](lesson:attributes#trick-chain) |
|   | [Recognise the number, skip the tree](lesson:attributes#trick-read-number) |
|   | [Count reductions from the lists](lesson:attributes#trick-count-uses) |
| Translation order | [Look at the last and the first number](lesson:translation-order#trick-last-first) |
|   | [Operators at the end give postfix](lesson:translation-order#trick-postfix) |
|   | [Turn the scheme into an output grammar](lesson:translation-order#trick-output-grammar) |
|   | [Where the brace stands](lesson:translation-order#trick-brace-place) |
| S- and L-attributed | [Read the name before the equals sign](lesson:s-and-l-attributed#trick-left-of-equals) |
|   | [Which parser can evaluate it](lesson:s-and-l-attributed#trick-which-parser) |
|   | [Who knows first?](lesson:s-and-l-attributed#trick-flow) |
|   | [No way down? Carry the names up](lesson:s-and-l-attributed#trick-list) |
|   | [Separate chains: choose the places](lesson:s-and-l-attributed#trick-interleave) |
|   | [Just below the right side](lesson:s-and-l-attributed#trick-below) |
| Type checking | [Must two places agree on a name?](lesson:type-checking#trick-two-places) |
|   | [One tiny program per option](lesson:type-checking#trick-tiny-program) |
|   | [Real spreads upwards](lesson:type-checking#trick-real-spreads) |

## Intermediate code

| Lesson | Trick |
|:--|:--|
| Trees and postfix | [Two programs, one test](lesson:trees-and-postfix#trick-read-back) |
|   | [Look for the last one done](lesson:trees-and-postfix#trick-last) |
|   | [Count the tokens](lesson:trees-and-postfix#trick-tokens) |
|   | [The operands never change places](lesson:trees-and-postfix#trick-order) |
|   | [Bracket all, then drop](lesson:trees-and-postfix#trick-brackets) |
| Three address code | [Count the operators](lesson:three-address-code#trick-count-lines) |
|   | [Number the operators](lesson:three-address-code#trick-number) |
|   | [= before or after the brackets](lesson:three-address-code#trick-brackets-equal) |
|   | [Ask who uses the gap](lesson:three-address-code#trick-gap) |
|   | [Divide neighbours](lesson:three-address-code#trick-divide) |
| Control flow code | [Count every operator](lesson:control-flow-code#trick-all-operators) |
|   | [Turn the test round](lesson:control-flow-code#trick-turn-round) |
|   | [Run it for no turn and one turn](lesson:control-flow-code#trick-dry-run) |
|   | [Which list is filled?](lesson:control-flow-code#trick-who-waits) |
|   | [Count the exits](lesson:control-flow-code#trick-exits) |
| SSA | [Two looks at each option](lesson:ssa#trick-two-looks) |
|   | [Lines plus strangers](lesson:ssa#trick-left-right) |
|   | [Temporaries are operators](lesson:ssa#trick-operators) |
|   | [Walk back along each edge](lesson:ssa#trick-walk-back) |

## Runtime environments

| Lesson | Trick |
|:--|:--|
| Storage | [Ask when it dies](lesson:storage#trick-when-dies) |
|   | [Recursion is never the heap answer](lesson:storage#trick-recursion-stack) |
|   | [One small program per claim](lesson:storage#trick-one-program) |
|   | [Start at the variables, not at the object](lesson:storage#trick-reachable) |
| Activation records | [Children are your own calls, nothing deeper](lesson:activation-records#trick-own-calls) |
|   | [Count the calls without the tree](lesson:activation-records#trick-count-calls) |
|   | [Mark the node, walk up to the root](lesson:activation-records#trick-path) |
| Access links | [Read the indentation](lesson:access-links#trick-indent) |
|   | [How many links does the caller follow?](lesson:access-links#trick-hops) |
|   | [Its size is written in the text](lesson:access-links#trick-display-size) |
|   | [The display is the access chain, laid flat](lesson:access-links#trick-display-chain) |

## Scope and parameter passing

| Lesson | Trick |
|:--|:--|
| Scoping | [Collect outwards, cross out repeats](lesson:scoping#trick-cross-out) |
|   | [No nesting: straight to the global](lesson:scoping#trick-flat) |
|   | [Dynamic: one pile for each name](lesson:scoping#trick-pile) |
|   | [Can two runs disagree?](lesson:scoping#trick-two-runs) |
| Parameter passing | [Two questions name the rule](lesson:parameter-passing#trick-two-questions) |
|   | [Write the caller's names into the body](lesson:parameter-passing#trick-rename) |
|   | [Look for a second name first](lesson:parameter-passing#trick-alias) |
|   | [The last copy back wins](lesson:parameter-passing#trick-last-copy) |
|   | [Paste the argument into the body](lesson:parameter-passing#trick-paste) |
|   | [Need: trace by name, then freeze](lesson:parameter-passing#trick-freeze) |
|   | [First the box, then the cell](lesson:parameter-passing#trick-box-then-cell) |

## Basic blocks and local optimisation

| Lesson | Trick |
|:--|:--|
| Basic blocks | [One set of numbers](lesson:basic-blocks#trick-one-set) |
|   | [The largest gap](lesson:basic-blocks#trick-largest-gap) |
|   | [Edges without drawing](lesson:basic-blocks#trick-edges) |
|   | [No option fits? Add 2 and 2](lesson:basic-blocks#trick-two-more) |
|   | [In a row multiply, inside add](lesson:basic-blocks#trick-row-inside) |
|   | [Test it on a loop and a switch](lesson:basic-blocks#trick-test-loop) |
| DAG of a block | [Leaves plus new operators](lesson:block-dag#trick-count-parts) |
|   | [“Minimum” means: put in the formulas](lesson:block-dag#trick-start-values) |
|   | [Strike the useless tops](lesson:block-dag#trick-strike-roots) |
|   | [Is this order allowed?](lesson:block-dag#trick-valid-order) |
| Local optimisations | [Folding or propagation?](lesson:local-optimisations#trick-fold-or-spread) |
|   | [“There is scope for …”: find one line](lesson:local-optimisations#trick-one-witness) |
|   | [Make the two places equal](lesson:local-optimisations#trick-make-equal) |
|   | [Read only the lines between](lesson:local-optimisations#trick-between) |
|   | [After the change, one per line](lesson:local-optimisations#trick-one-per-line) |
|   | [With if and else, count one branch](lesson:local-optimisations#trick-one-branch) |
|   | [List what the loop writes](lesson:local-optimisations#trick-who-writes) |
|   | [New step = factor × step](lesson:local-optimisations#trick-step-times) |

## Data-flow analysis

| Lesson | Trick |
|:--|:--|
| Liveness | [Only the first touch counts](lesson:liveness#trick-first-touch) |
|   | [Test one name, not whole sets](lesson:liveness#trick-one-name) |
|   | [USE is always inside IN](lesson:liveness#trick-use-inside) |
|   | [No gap, no change](lesson:liveness#trick-gap) |
|   | [Break an equation with two short lines](lesson:liveness#trick-break) |
|   | [Look right after the write](lesson:liveness#trick-dead-line) |
| Available expressions | [Two questions for each expression](lesson:available-expressions#trick-two-questions) |
|   | [Cross out by the written names](lesson:available-expressions#trick-written) |
|   | [IN is never more than any OUT before it](lesson:available-expressions#trick-smallest) |
| Reaching and constants | [The last write of a block wins](lesson:reaching-and-constants#trick-last-write) |
|   | [Meet first, compute after](lesson:reaching-and-constants#trick-meet-first) |
|   | [Two words place the analysis](lesson:reaching-and-constants#trick-two-words) |

## Registers and code generation

| Lesson | Trick |
|:--|:--|
| Expression registers | [A chain needs 2](lesson:expression-registers#trick-chain) |
|   | [k registers need 2ᵏ⁻¹ variables](lesson:expression-registers#trick-double) |
|   | [Count the loads on the tree](lesson:expression-registers#trick-count-loads) |
|   | [Turn a plus round](lesson:expression-registers#trick-swap) |
|   | [Last in, stays in](lesson:expression-registers#trick-last) |
| Register allocation | [Plus one, minus the dead](lesson:register-allocation#trick-plus-minus) |
|   | [The result takes a dying register](lesson:register-allocation#trick-reuse) |
|   | [Write late, read early](lesson:register-allocation#trick-late) |
|   | [Strike out the easy nodes](lesson:register-allocation#trick-strike) |
|   | [Triangle, then odd ring](lesson:register-allocation#trick-odd-ring) |

## Revision

| Lesson | Trick |
|:--|:--|
| Cd revision | [Read the last sentence first](lesson:cd-revision#trick-last-line) |
|   | [Yes goes up, no goes down](lesson:cd-revision#trick-yes-climbs) |
|   | [Names minus nodes](lesson:cd-revision#trick-names-nodes) |
|   | [Nobody writes? All rules agree](lesson:cd-revision#trick-only-reads) |
|   | [One number with four names](lesson:cd-revision#trick-same-number) |

## When a trick fails

**Spot it:** the question looks like one you know, with one word changed: an extra assignment, one name used twice, a number in place of a variable.

Say the condition of the trick before you use it. If one word of the question breaks it, go back to the definition.

:::machine{#fig-alias spec="cd-14-alias" depth="quick"}
:::

**Rule:** no condition, no trick.

::::example{#ex-alias level="medium" title="One argument, used twice" depth="quick"}
“Reference and value-result print the same.” Body: `x = x + 1; y = y + x;`. Test `f(a, b)` with 2 and 5, and
`f(a, a)` with a = 2.

:::step{why="a and b are two cells. Each parameter has its cell for itself."}
Both rules print 3 and 8.
:::

:::step{why="Now x and y are one cell by reference. By value-result they are two copies."}
Reference: a = 3, then 3 + 3 = 6. Value-result: x = 3, y = 2 + 3 = 5, and the last copy back is 5.
:::

:::answer
The same for `f(a, b)`, but **6** and **5** for `f(a, a)`.
:::
::::

:::trick{#smallest-case title="Try the rule on the smallest cases" depth="quick"}
Not sure of a rule? Work out the sizes 1 to 4 by hand and compare.

- **Works when:** you want to throw a rule out. One wrong case is enough.
- **Fails when:** you stop while the rule still fits, and take that for a proof.
- **Example:** “two registers are enough for any expression” fits one and two operators. With three, $(a + b) * (c - d)$ needs 3.
:::

::::example{#ex-two view="row" level="easy" title="Are two registers always enough?" adds="a chain and a balanced tree need different numbers" depth="quick"}
A load-store machine. How many registers does $(a + b) * c$ need, and how many $(a + b) * (c - d)$?

:::step{why="The left side needs 2, and c needs 1. Unequal sides add nothing."}
First: 2.
:::

:::step{why="Both sides need 2, so one result must wait."}
Second: 3.
:::

:::answer
**2**, then **3**.
:::

:::machine{#fig-ex-two spec="cd-14-ex-two" depth="quick"}
:::
::::

::::example{#ex-stale view="row" level="medium" title="The same text, another value" adds="equal lines are one node only if no operand was written between them" depth="quick"}
`x = a + b` · `a = x * c` · `y = a + b`. Can y share the node of x?

:::step{why="The second line writes a, so the third line adds another a."}
The text is equal, the value is not.
:::

:::answer
**No.** The DAG has 6 nodes: a, b, c, two times `+`, and `*`.
:::

:::machine{#fig-ex-stale spec="cd-14-ex-stale" depth="quick"}
:::
::::

::::example{#ex-books view="row" level="gate" title="A sentence from many books" adds="a famous claim can be false" depth="quick"}
“Every LL(1) grammar is LALR(1).” Is it true?

:::step{why="LL(1) knows the choice at its start. An LR parser decides at the end, with one token of look."}
Every LL(1) grammar is CLR(1). That part is true.
:::

:::step{why="LALR(1) unites twins. Two ε-rules can stand in both twins with crossed lookaheads."}
`S → a A | b B`, `A → C c | D d`, `B → C d | D c`, `C → F E`, `D → F H`, `E → ε`, `F → ε`, `H → ε` is LL(1). After F, the sets of the two ways are united, and E → ε clashes with H → ε.
:::

:::answer
**No.** For the small grammars of an exam it is almost always right, but as a sentence it is false.
:::
::::

Test 3 has ten such questions. In each one, a habit you have gives a wrong answer.

::::mock{#test-3 title="Test 3" minutes="27" depth="quick"}
:::practice{id="nx-cd-14-02-q01" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q02" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q03" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q04" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q05" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q06" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q07" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q08" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q09" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-cd-14-02-q10" view="row" title="Question 10" depth="quick"}
:::
::::

:::summary{#summary title="Before you use a trick" depth="quick"}
- Read **Works when** as a condition. Check it on the question first.
- **Fails when** names the look-alike that GATE likes to ask.
- Two tricks that disagree mean that one condition was not met.
- No trick in sight? Take the smallest string, tree or program and do it by hand.
:::
