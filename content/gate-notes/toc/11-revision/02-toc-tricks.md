---
id: toc-tricks
subject: toc
chapter: revision
title: "Every trick on one page"
order: 2
prerequisites: [toc-revision]
pyq_topics: []
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Written from the lessons by _checks/toc/ch11_trick_page.py. Each trick is proved in its own chapter's chNN_tricks.py."
updated: "2026-12-22"
---

You know a short cut through the park. It saves ten minutes. In the evening the gate is locked, and the short cut
costs you twenty. A trick in the exam is the same: it is worth something only if you know **when the gate is locked**.

:::why{#why-toc-tricks}
- **The problem:** you have less than three minutes for a question, and the full method often takes longer.
- **The obvious way:** learn many tricks by heart.
- **Where it hurts:** GATE changes one word, and the trick gives a wrong answer. It does not warn you.
- **The idea:** learn each trick together with the reason why it works. If the reason is missing in the question, the trick is not allowed.
:::

:::viz{#story-shortcut-viz spec="toc-11-story-shortcut" mode="animate"}
:::

:::terms{#terms-toc-tricks}
- **Condition:** what must be true so that the trick may be used.
- **Works when:** the line of a trick that names its condition.
- **Fails when:** the line that names a question which looks alike and is not.
- **Look-alike:** a question with one word changed.
:::

:::world{#world-toc-tricks}
- **Adding up digits** tells you whether a number is divisible by 3. The same trick with 7 gives nonsense: 16 has the digit sum 7.
- **Reading only the headline** is quick, and usually enough. Sometimes the important word stands in the last line.
:::

**How to use this page:** read a title and say the move aloud, then the case where it breaks. If you cannot, open
it: you land on the trick, beside its example.

## Strings and languages

| Lesson | The fast way |
|:--|:--|
| Strings | [Read set notation with small numbers](lesson:strings-languages#read-sets) |
|   | [Two blocks of letters: multiply](lesson:strings-languages#two-blocks) |
|   | [Write 0 and 1](lesson:strings-languages#zero-one) |
|   | [Break the claim with one short string](lesson:strings-languages#take-shortest) |
|   | [Is the cut forced?](lesson:strings-languages#forced-cut) |
|   | [Or cut from the right](lesson:strings-languages#cut-from-right) |
| Language laws | [When L is drawn as a machine](lesson:language-laws#machine-lengths) |
|   | [No ε? Then it does not settle](lesson:language-laws#no-eps-no-stop) |
|   | [Write it from right to left](lesson:language-laws#read-back) |
|   | [Test with tiny sets](lesson:language-laws#test-small) |
|   | [A star over a mixture](lesson:language-laws#sandwich) |
|   | [All strings up to length n](lesson:language-laws#one-less) |
|   | [A letter comes back: double, then take back](lesson:language-laws#double-take-back) |
|   | [Let small numbers pick the recurrence](lesson:language-laws#test-recurrence) |
|   | [First symbol free, then one less](lesson:language-laws#first-then-less) |

## Finite automata

| Lesson | The fast way |
|:--|:--|
| DFA | [Delete what does nothing](lesson:dfa#trick-no-op) |
|   | [Kill options with short strings](lesson:dfa#kill-options) |
|   | [Look at the arrows out of the double ring](lesson:dfa#trick-exit) |
|   | [Count the smaller side](lesson:dfa#count-free) |
|   | [No 11: add the last two counts](lesson:dfa#trick-fibonacci) |
|   | [Fixed detail, factor gone](lesson:dfa#trick-same-machine) |
|   | [How long must you test?](lesson:dfa#trick-long-enough) |
| DFA design | [Fixed start: add the parts](lesson:dfa-design#trick-add-parts) |
|   | [Where can an arrow land?](lesson:dfa-design#trick-land-on) |
|   | [Several endings: count their starts](lesson:dfa-design#trick-several-endings) |
|   | [As many 01 as 10](lesson:dfa-design#trick-01-10) |
|   | [Several copies: walk the path again](lesson:dfa-design#trick-copies) |
|   | [Runs: k + 2](lesson:dfa-design#trick-runs) |
|   | [Length first, then add one](lesson:dfa-design#trick-free-test) |
|   | [Count the factors without a star](lesson:dfa-design#trick-factors) |
|   | [Finite language: longest string + 2](lesson:dfa-design#trick-longest) |
|   | [Two counts: can one number decide?](lesson:dfa-design#trick-one-number) |
|   | [One count: write the row of verdicts](lesson:dfa-design#trick-verdict-row) |
|   | [Multiply the live parts, add one](lesson:dfa-design#trick-live-parts) |
|   | [Fill the table by counting](lesson:dfa-design#trick-count-table) |
|   | [Take out the common factor](lesson:dfa-design#trick-common-factor) |
|   | [Can every symbol be undone?](lesson:dfa-design#trick-undo) |
|   | [The shortest string gives a floor](lesson:dfa-design#trick-floor) |

## NFA and minimisation

| Lesson | The fast way |
|:--|:--|
| NFA | [Look at the last symbol only](lesson:nfa#trick-last-symbol) |
|   | [Shortest string plus one](lesson:nfa#trick-shortest) |
|   | [Read the path between the loops](lesson:nfa#trick-middle) |
|   | [Find a symbol the start cannot read](lesson:nfa#trick-no-arrow) |
|   | [Cut strings into pairs](lesson:nfa#trick-cuts) |
| Epsilon NFA | [States on an ε-ring are one state](lesson:epsilon-nfa#trick-ring) |
|   | [One letter: write only the lengths](lesson:epsilon-nfa#trick-lengths) |
|   | [Slide before, not after](lesson:epsilon-nfa#trick-once) |
|   | [Test the first part alone](lesson:epsilon-nfa#trick-first-part) |
| Subset construction | [An accepting trap swallows everything](lesson:subset-construction#trick-trap) |
|   | [Count the NFA from the easier end](lesson:subset-construction#trick-turn-nfa) |
|   | [Count factors from the marked symbol](lesson:subset-construction#trick-factors) |
|   | [Keep two machines ready](lesson:subset-construction#trick-two-machines) |
| Product and complement | [Say both conditions in words first](lesson:product-and-complement#trick-words) |
|   | [One string must change its answer](lesson:product-and-complement#trick-flip-one) |
|   | [Try the shortest strings first](lesson:product-and-complement#trick-short-first) |
|   | [Compare the minimal sizes](lesson:product-and-complement#trick-sizes) |
| Minimise DFA | [Merge twin rows first](lesson:minimise-dfa#trick-twins) |
|   | [Count groups, not empty boxes](lesson:minimise-dfa#trick-groups) |
|   | [Give every state a number](lesson:minimise-dfa#trick-count) |
|   | [Try the empty language and one string](lesson:minimise-dfa#trick-tiny) |
|   | [Two quick limits](lesson:minimise-dfa#trick-bounds) |
| Machines with output | [Feed it zeros first](lesson:machines-with-output#trick-probe) |
|   | [Count the possible carries](lesson:machines-with-output#trick-carry) |
|   | [Work back from the target](lesson:machines-with-output#trick-backwards) |
|   | [Count the different entries](lesson:machines-with-output#trick-entries) |

## Regular expressions

| Lesson | The fast way |
|:--|:--|
| Regex | [Shortest string first](lesson:regex#trick-shortest) |
|   | [Glue the demand to its symbol](lesson:regex#trick-glue) |
|   | [Exactly, at least, at most](lesson:regex#trick-how-many) |
|   | [Drop what the others can build](lesson:regex#trick-swallow) |
|   | [One big star: test single symbols](lesson:regex#trick-singles) |
|   | [Write the order backwards](lesson:regex#trick-backwards) |
|   | [Count the runs](lesson:regex#trick-runs) |
|   | [Know the count per length](lesson:regex#trick-per-length) |
|   | [Blocks of one size: use a power](lesson:regex#trick-same-length) |
| Regex to DFA | [Count without drawing](lesson:regex-to-automaton#trick-state-sum) |
|   | [Look at the start state first](lesson:regex-to-automaton#trick-start) |
|   | [The shortest string gives a lower limit](lesson:regex-to-automaton#trick-lower) |
| DFA to regex | [One formula for two states](lesson:automaton-to-regex#trick-two-states) |
|   | [Forbid a run of one symbol](lesson:automaton-to-regex#trick-short-runs) |
|   | [Put the option into the equation](lesson:automaton-to-regex#trick-put-in) |
|   | [Powers of 2: only the last bits count](lesson:automaton-to-regex#trick-last-bits) |
|   | [Divisible by 3 without dividing](lesson:automaton-to-regex#trick-odd-even) |
| Regular grammars | [Mirror the rules, mirror the strings](lesson:regular-grammars#trick-mirror) |
|   | [Loops with a star, then the exit](lesson:regular-grammars#trick-loop-exit) |
|   | [Drop the longer round trip](lesson:regular-grammars#trick-drop-loop) |
|   | [One terminal means regular](lesson:regular-grammars#trick-one-terminal) |

## Regular or not?

| Lesson | The fast way |
|:--|:--|
| Closure regular | [Take it apart into single strings](lesson:closure-regular#trick-single) |
|   | [Plug in the extreme sets](lesson:closure-regular#trick-plug) |
|   | [Judge the complement instead](lesson:closure-regular#trick-complement) |
|   | [Is a part repeated in the result?](lesson:closure-regular#trick-twice) |
|   | [Set P to everything](lesson:closure-regular#trick-sigma) |
| Is it regular | [Look for a number before the shape](lesson:is-it-regular#trick-limit) |
|   | [Underline the letters in the exponents](lesson:is-it-regular#trick-underline) |
|   | [Start with a million 0s](lesson:is-it-regular#trick-long-run) |
|   | [Where does the free part stand?](lesson:is-it-regular#trick-where-x) |
|   | [Two in a row?](lesson:is-it-regular#trick-in-a-row) |
|   | [Write down the gaps](lesson:is-it-regular#trick-gaps) |
| Pumping lemma | [Which way should you pump?](lesson:pumping-lemma#trick-direction) |
|   | [Take the largest option](lesson:pumping-lemma#trick-largest) |
|   | [Strike out “satisfies, so”](lesson:pumping-lemma#trick-one-way) |
|   | [Cross out useless states](lesson:pumping-lemma#trick-cross-out) |
| Myhill–Nerode | [Count lists of endings](lesson:myhill-nerode#trick-endings) |
|   | [Finish the shorter one](lesson:myhill-nerode#trick-mn) |
| Regular shortcuts | [Try a\*b\* first](lesson:regular-shortcuts#trick-sieve) |
|   | [Take A and its complement](lesson:regular-shortcuts#trick-pair) |
|   | [The longest length you cannot make](lesson:regular-shortcuts#trick-frobenius) |
|   | [Replace inside the exponents](lesson:regular-shortcuts#trick-image) |

## Context-free grammars

| Lesson | The fast way |
|:--|:--|
| Grammars | [Read the end first, then the tail](lesson:grammars#trick-ends) |
|   | [Use one rule alone: that is an edge](lesson:grammars#trick-edges) |
|   | [One letter: write only the lengths](lesson:grammars#trick-lengths) |
|   | [Let the counts reject, not accept](lesson:grammars#trick-reject) |
|   | [Give S a value and test every rule](lesson:grammars#trick-value) |
|   | [Far pair outside, near pair inside](lesson:grammars#trick-far) |
|   | [Read the sign, choose the ending](lesson:grammars#trick-surplus) |
|   | [One symbol for each step](lesson:grammars#trick-one-each) |
| Ambiguity | [Brackets leave no choice](lesson:ambiguity#brackets) |
|   | [Where can two choices meet?](lesson:ambiguity#trick-meet) |
|   | [Different first symbols: one tree](lesson:ambiguity#trick-first) |
|   | [The same variable at both ends](lesson:ambiguity#trick-both-ends) |
|   | [Bracket level by level](lesson:ambiguity#trick-brackets-in) |
|   | [Test the “or” for strings in both parts](lesson:ambiguity#trick-overlap) |
| Normal forms | [Equal neighbours: count plus one](lesson:normal-forms#trick-versions) |
|   | [An even number is wrong](lesson:normal-forms#trick-odd) |
|   | [Next power of 2, then one more](lesson:normal-forms#trick-powers) |
|   | [Count the rules without converting](lesson:normal-forms#trick-count-rules) |
|   | [Look for the loop, not for strings](lesson:normal-forms#trick-loop) |
| CYK | [An empty cell kills its cut](lesson:cyk#trick-empty) |

## Pushdown automata

| Lesson | The fast way |
|:--|:--|
| PDA | [Count before you run](lesson:pda#trick-length) |
|   | [Read the last arrow first](lesson:pda#trick-last-arrow) |
|   | [Look for the move that pops Z](lesson:pda#trick-pops-z) |
|   | [Half the length](lesson:pda#trick-half) |
|   | [Is the limit a number?](lesson:pda#trick-fixed-limit) |
| PDA design | [Test the range with one 0](lesson:pda-design#trick-one-zero) |
|   | [Read only the arrow to the pop state](lesson:pda-design#trick-middle-arrow) |
|   | [Split “different” into two](lesson:pda-design#trick-split) |
|   | [Give every letter a weight](lesson:pda-design#trick-weights) |
|   | [Draw an arc for each pair](lesson:pda-design#trick-arcs) |
|   | [“Or” is a guess, “and” is not](lesson:pda-design#trick-or-and) |
| CFG and PDA | [Count a run without running it](lesson:cfg-and-pda#trick-steps) |
|   | [Look where symbols disappear](lesson:cfg-and-pda#trick-useful) |
| DPDA | [Only the PDA row has a gap](lesson:dpda#trick-pda-row) |
|   | [Try two futures](lesson:dpda#trick-two-futures) |
|   | [LL decides first, LR decides last](lesson:dpda#trick-first-letter) |
|   | [Find one string inside another](lesson:dpda#trick-prefix) |

## Context-free or not?

| Lesson | The fast way |
|:--|:--|
| Is it context free | [All signs the same: no stack at all](lesson:is-it-context-free#trick-same-sign) |
|   | [Write the pairs as brackets](lesson:is-it-context-free#trick-brackets) |
|   | [Set one count to 0](lesson:is-it-context-free#trick-zero) |
|   | [Make w one symbol, let x swallow the rest](lesson:is-it-context-free#trick-swallow) |
|   | [One letter under a star is always regular](lesson:is-it-context-free#trick-star) |
|   | [Is the product real?](lesson:is-it-context-free#trick-fake-product) |
| CFL pumping | [Stand on the edge of the condition](lesson:cfl-pumping#trick-witness) |
|   | [Find the variable that comes back](lesson:cfl-pumping#trick-loop) |
|   | [Pin the free letter, then look again](lesson:cfl-pumping#trick-pin) |
| Closure CFL | [Put Σ\* or ∅ in place of one language](lesson:closure-cfl#trick-extreme) |
|   | [Look at the complement](lesson:closure-cfl#trick-complement-test) |
|   | [Sort the letters so that the arcs cross](lesson:closure-cfl#trick-sort) |
|   | [Count what is still free](lesson:closure-cfl#trick-free-counts) |
|   | [Can every start be repaired?](lesson:closure-cfl#trick-repair) |
|   | [Erase all letters but one](lesson:closure-cfl#trick-erase) |

## Turing machines and language classes

| Lesson | The fast way |
|:--|:--|
| Turing machine | [Look for two boxes that play ping-pong](lesson:turing-machine#trick-ping-pong) |
|   | [Test the option on a string outside L](lesson:turing-machine#trick-outside) |
|   | [Rounds times width](lesson:turing-machine#trick-rounds) |
|   | [Two probes kill three options](lesson:turing-machine#trick-probe) |
|   | [The halting state counts once](lesson:turing-machine#trick-halt-once) |
| TM variants | [Same languages, squared time](lesson:tm-variants#trick-square) |
|   | [Count the memories without a limit](lesson:tm-variants#trick-memories) |
|   | [D or N matters only for the PDA](lesson:tm-variants#trick-dn) |
|   | [No pencil, or no way back: regular](lesson:tm-variants#trick-pencil) |
| Decidable or RE | [Wait for a yes on each side](lesson:decidable-recognisable#trick-wait) |
|   | [Look for the hidden bar](lesson:decidable-recognisable#trick-bar) |
|   | [Larger class, three dangers](lesson:decidable-recognisable#trick-dangers) |
|   | [Ask when you may stop waiting](lesson:decidable-recognisable#trick-stop) |
|   | [Defined everywhere? Then RE is enough](lesson:decidable-recognisable#trick-total) |
|   | [Solve it once for yes, once for no](lesson:decidable-recognisable#trick-cases) |
|   | [“Every subset”: try Σ\*](lesson:decidable-recognisable#trick-subset) |
| Chomsky hierarchy | [Left sides first, then lengths](lesson:chomsky-hierarchy#trick-two-looks) |
|   | [Follow the numbers, not the rules](lesson:chomsky-hierarchy#trick-balance) |
|   | [Draw the arcs](lesson:chomsky-hierarchy#trick-arcs) |
|   | [One letter: look at the gaps](lesson:chomsky-hierarchy#trick-gaps) |

## Undecidability

| Lesson | The fast way |
|:--|:--|
| Countability | [Subtract the sets you know](lesson:countability#trick-subtract) |
|   | [For functions, look at the domain](lesson:countability#trick-domain) |
|   | [Three crosses, from the outside in](lesson:countability#kill-codes) |
| Halting | [Give it its own name, then try both answers](lesson:halting#trick-own-code) |
|   | [What would you see?](lesson:halting#trick-yes-event) |
|   | [Cross out the options with a safe construct](lesson:halting#trick-safe-out) |
| Reductions | [Complement both sides](lesson:reductions#complement-both) |
|   | [Read it as sizes](lesson:reductions#trick-size) |
|   | [Write L(N) twice](lesson:reductions#trick-two-cases) |
|   | [One event in a run](lesson:reductions#trick-event) |
|   | [The input is no help](lesson:reductions#trick-input-inside) |
| Rice | [Test the empty language](lesson:rice#trick-empty) |
|   | [Add a useless state](lesson:rice#trick-spare-state) |
|   | [Look for a limit on steps or cells](lesson:rice#trick-limit) |
| Decision table | [Is the answer the same every time?](lesson:decision-table#always-yes) |
|   | [One language or two?](lesson:decision-table#trick-split) |
|   | [Can it become emptiness?](lesson:decision-table#regex-side) |
|   | [Does it always answer? Is it closed?](lesson:decision-table#other-classes) |
| Post correspondence | [Check the two ends and the lengths](lesson:post-correspondence#trick-ends) |
|   | [One letter: only lengths](lesson:post-correspondence#one-letter) |
|   | [Read the numbers backwards](lesson:post-correspondence#trick-read-back) |

## Revision

| Lesson | The fast way |
|:--|:--|
| TOC revision | [Meet a regular language, keep the class](lesson:toc-revision#keep-class) |
|   | [Put in ∅ and Σ\*](lesson:toc-revision#all-or-nothing) |
|   | [Count the comparisons](lesson:toc-revision#count-comparisons) |
|   | [One letter: regular or not context-free](lesson:toc-revision#one-letter) |
|   | [One given word? Run it](lesson:toc-revision#run-on-one) |
|   | [“Every string” is “the complement is empty”](lesson:toc-revision#flip-to-empty) |
|   | [Let short strings choose](lesson:toc-revision#short-first) |

:::summary{#summary title="Before you use one" depth="quick"}
- Read **Works when** as a condition. Check it on the question first.
- **Fails when** names the look-alike that GATE likes to ask.
- Two tricks that disagree mean that one condition was not met.
- No trick in sight? Write the shortest strings.
:::

## When a trick fails

**Picture it:** a key that fits the front door also goes into the lock of the cellar. It just does not turn. Notice it before you push harder.

**Spot it:** the question looks like one you know, with one word changed: another alphabet, a limit, a condition that repeats.

Say the condition of the trick before you use it. If one word of the question breaks it, go back to the definition.

:::machine{#fig-from-end spec="toc-11-from-end"}
:::

**Rule:** no condition, no trick.

::::example{#ex-one-letter level="medium" title="One letter less" depth="quick"}
“The third symbol from the end is a” needs $2^3 = 8$ states over $\{a,b\}$. How many over $\{a\}$ alone?

:::step{why="$2^k$ counts the possible last k symbols. One letter gives only one kind of symbol."}
The condition of the trick is gone.
:::

:::step{why="Over one letter, only the length is left to remember."}
The string needs length 3 or more: lengths 0, 1, 2 and “3 or more”.
:::

:::answer
**4** states, not 8.
:::
::::

:::trick{#smallest-case title="Try the rule on the smallest cases" depth="quick"}
Not sure of a counting rule? Work out sizes 1 to 4 by hand and compare.

- **Works when:** you want to throw a rule out. One wrong case is enough.
- **Fails when:** you stop while the rule still fits, and take that for a proof.
- **Example:** “divisible by $n$ needs $n$ states”, in binary, fits $n = 1, 2, 3$. At $n = 4$ the DFA has 3 states.
:::

::::example{#ex-not-double view="row" level="easy" title="From 3 states to 8?" adds="2ⁿ is a limit, not the answer" depth="quick"}
An NFA for “ends with ab” has 3 states. How many states has the smallest DFA?

:::step{why="$2^3$ is the most that three states can need. It is not the size of this DFA."}
Do not write 8.
:::

:::step{why="Only the part of ab that is matched at the end can still matter."}
Nothing, a, or ab.
:::

:::answer
**3** states.
:::

:::machine{#fig-ex-not-double spec="toc-11-ex-ends-ab" depth="quick"}
:::
::::

::::example{#ex-one-inside view="row" level="medium" title="By 4 and by 2" adds="multiply only when the counts do not depend on each other" depth="quick"}
How many states has the smallest DFA for strings over $\{a,b\}$ whose number of a’s is divisible by 4 and by 2?

:::step{why="Multiplying suits two separate counts. Here both count the same a’s."}
Do not write $4 \cdot 2 = 8$.
:::

:::step{why="A number divisible by 4 is always even."}
The second condition adds nothing.
:::

:::answer
**4** states.
:::

:::machine{#fig-ex-one-inside spec="toc-11-ex-four-two" depth="quick"}
:::
::::

::::example{#ex-short-arc view="row" level="gate" title="Crossing arcs, but one is short" adds="a limit on one count removes its arc" depth="quick"}
$L = \{a^nb^mc^nd^m \mid n \le 2,\ m \ge 0\}$. The arcs a–c and b–d cross. Is $L$ context-free?

:::step{why="Crossing arcs matter only when both counts can grow."}
$n$ is 0, 1 or 2, so the states can remember it.
:::

:::step{why="The stack is free for the other pair."}
Push the b’s, read $n$ c’s with the states, pop with the d’s.
:::

:::answer
**Yes**, and even deterministic. Without the limit on $n$ it is not.
:::
::::

Test 4 has ten such questions. In each one, a trick you know gives a wrong answer.

::::mock{#test-4 title="Test 4" minutes="27" depth="quick"}
:::practice{id="nx-toc-11-02-q01" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q02" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q03" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q04" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q05" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q06" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q07" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q08" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q09" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-toc-11-02-q10" view="row" title="Question 10" depth="quick"}
:::
::::
