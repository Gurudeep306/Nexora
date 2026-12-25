---
id: closure-regular
subject: toc
chapter: regular-or-not
title: "Closure of regular languages"
order: 1
prerequisites: [dfa-design, epsilon-nfa, product-and-complement]
pyq_topics: [toc/pumping, toc/regular]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/toc/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch05_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 1.1 and 1.2; Hopcroft, Motwani and Ullman, section 4.2."
updated: "2026-12-22"
---

You take two clean glasses of water and pour them together. The result is clean. Now somebody shows you a clean jug and says: “I mixed this from two glasses.” Were both glasses clean? With water you would say yes. With
languages the answer is no, and GATE asks for it nearly every time.

:::why{#why-closure-regular}
- **The problem:** you know that some languages are regular. Now you meet a new one that is built from them. Is it regular too?
- **The obvious way:** build a new machine for every new language.
- **Where it hurts:** the question often gives no concrete language at all. It says “for all regular A and B”, and you cannot build infinitely many machines.
- **The idea:** show once and for all that an operation **keeps** languages regular, by saying how to build the new machine from the old ones. Then the operation is safe for ever. For all others, look for one example that breaks.
:::

:::viz{#story-guest-viz spec="toc-05-story-guests" mode="animate"}
:::

:::terms{#terms-closure-regular}
- **Regular language:** one that some DFA accepts. An NFA or an expression is just as good.
- **Closed under an operation:** if you start with regular languages, the result is always regular.
- **Context-free:** a larger family of languages, which chapter 6 introduces. Here you only need one member, $a^nb^n$.
- **$a^nb^n$:** some a's, then exactly as many b's. It is our standard language that is **not** regular.
- **Superset:** a larger set around the given one.
:::

:::world{#world-closure-regular}
- **Combining filters:** a mail filter “from this address **and not** in this folder” is built from parts that are checked alone.
- **Even numbers do the same:** even plus even is always even. But if a sum is even, the two parts need not be. That is the same trap.
- **Proofs by contradiction:** “if this were regular, that would be regular too, and it is not” is the quickest proof in this chapter.
:::

**Where we are.** You can build machines (chapters 2 to 4). Now comes the other question: for which languages does **no** finite machine exist? This lesson collects what is safe, the next one gives the verdict, and then come the proofs.

## What you may always do

For each line of the table you already know the machine. Take *and*: chapter 3 let two DFAs run side by side.

- Both have finitely many states, so there are finitely many pairs.
- That one sentence proves the claim for **all** regular A and B at once.

If $A$ and $B$ are regular, so is everything in this table. You may use these operations again and
again, **any finite number of times**.

:::table{#closure-table title="Operations that keep a language regular" depth="quick"}
| Operation | Why a machine still exists |
|:--|:--|
| $A \cup B$, $A \cap B$, $A - B$ | run both DFAs side by side |
| complement of $A$ | swap accepting and other states |
| $AB$, $A^*$ | join NFAs with ε moves |
| reversal | turn every arrow round |
| prefixes, suffixes | change where to stop, or where to start |
| $h(A)$, $h^{-1}(A)$: letters replaced | write a string on each arrow, or draw new arrows |
| $A / B$: endings cut off | change where to stop |
:::

Keep three counterexamples ready: the non-regular $a^nb^n$, everything ($\Sigma^*$), and nothing
($\varnothing$).

## Subsets and infinite unions

**Picture it:** a sheet of white paper is as simple as it can be. A drawing on it can be as complicated as you like, and it is a part of the paper. A part need not be as simple as the whole.

**Spot it:** “every subset of…”, “infinite union”, “closed under…”.

A subset can be much harder than the set around it. Even $a^nb^n$ is a subset of $\Sigma^*$. And any
language at all is an infinite union of single strings.

:::pattern{#fig-pile spec="toc-05-pile" depth="quick"}
:::

**Rule:** finite language: always regular. Subset or infinite union: no promise either way.

::::example{#ex-subset level="medium" title="A union that never ends" depth="quick"}
For each $n \ge 1$ let $L_n = \{a^n b^m : m \ge n\}$. Is each $L_n$ regular? Is their union regular?

:::step{why="n is fixed inside one piece, so it is a known constant."}
$L_n = a^n b^n b^*$. For example $L_2 = aabbb^*$. Each piece is **regular**.
:::

:::step{why="In the union n is free again, so the machine must compare two counts."}
The union is $\{a^n b^m : m \ge n \ge 1\}$. After $a^n$ the machine must remember $n$.
:::

:::answer
Every piece is regular, the union is **not**.
:::
::::

:::trick{#trick-single title="Take it apart into single strings" depth="quick"}
Every language is a union of single strings, each of them regular. So $a^nb^n$ breaks “infinite union” and “every subset” at once.

- **Works when:** the claim says “every”, “always” or “closed under”. One counterexample is enough.
- **Fails when:** the claim says “some” or “has a”. “Every language has a regular subset” is true: take $\varnothing$.
- **Example:** infinite intersections fail too: remove the strings $a^nb^n$ from $\Sigma^*$ one by one.
:::

::::example{#ex-finite-union view="row" level="easy" title="Fifty pieces" adds="a union of many pieces is still finite" depth="quick"}
$L = \{ab\} \cup \{aabb\} \cup \ldots \cup \{a^{50}b^{50}\}$. Regular? How many states has its smallest DFA?

:::step{why="Each piece holds one string, so the union holds fifty."}
A finite language: regular.
:::

:::step{why="For n up to N the rule says 2N + 2, with the dead state."}
$2 \cdot 50 + 2 = 102$.
:::

:::answer
**Regular, 102 states.**
:::

:::pattern{#fig-x-finite-union spec="toc-05-x-limit" depth="quick"}
:::
::::

::::example{#ex-good-union view="row" level="medium" title="An endless union that is regular" adds="an infinite union can be regular" depth="quick"}
For each $n \ge 1$ let $L_n = \{a^n\}$. Is $\bigcup L_n$ regular?

:::step{why="The pieces give a, aa, aaa and so on: every block of a’s that is not empty."}
The union is $aa^*$.
:::

:::step{why="This is an ordinary regular expression. One look for an a and one for a b are enough."}
A machine checks for at least one a and no b.
:::

:::answer
**Regular.** Infinite unions can go either way.
:::

:::pattern{#fig-x-good-union spec="toc-05-x-pile" depth="quick"}
:::
::::

::::example{#ex-intersection view="row" level="gate" title="Endless intersection" adds="infinite intersection fails as well" depth="quick"}
$R_n = \Sigma^* - \{a^nb^n\}$ is regular for every $n \ge 0$. Is the intersection of all $R_n$ regular?

:::step{why="Every step removes one string, and in the end all of them are gone."}
What is left in the end is $\Sigma^* - \{a^nb^n : n \ge 0\}$.
:::

:::step{why="Two complements give the language back, and regular languages are closed under complement."}
Its complement $a^nb^n$ is not regular.
:::

:::answer
**Not regular.** So regular languages are not closed under infinite intersection either.
:::
::::

::::example{#ex-hard-subset view="row" level="gate" title="Is there always a hard subset?" adds="pumping can build a hard subset" depth="quick"}
True or false: every **infinite** regular language has a subset that is not regular.

:::step{why="An infinite regular language can be pumped."}
It contains $xy^iz$ for all $i \ge 0$, with $y \ne \varepsilon$.
:::

:::step{why="A set of lengths is regular only if its gaps repeat. Here they grow."}
Keep only $i = 1, 4, 9, 16, \ldots$ This subset is not regular.
:::

:::answer
**True.** In a finite language every subset is regular.
:::

:::pattern{#fig-x-hard-subset spec="toc-05-x-gaps" depth="quick"}
:::
::::

:::trap{#trap-subset title="Finite is about the subset" depth="quick"}
“Every **finite** subset of a non-regular set is regular” is true. A finite set is always regular, wherever it comes from.
:::

:::pyq{id="cse-2021-2-cs-36" view="row" title="Undecidable subsets and finite languages" tests="fig-pile,trap-subset" depth="quick"}
:::
:::pyq{id="cse-2020-cs-8" view="row" title="Union: the parts, and infinitely many" tests="fig-pile" depth="quick"}
:::
:::pyq{id="cse-2007-cs-7" view="row" title="Four claims about subsets and unions" tests="fig-pile,trap-subset" depth="quick"}
:::
:::pyq{id="it-2006-cs-30" view="row" title="Supersets and subsets: find the false claim" tests="trap-subset" depth="quick"}
:::
:::pyq{id="cse-1998-a-41" view="row" title="Find the false claim" tests="trap-subset" depth="quick"}
:::
:::pyq{id="cse-1992-b-16" view="row" title="Three claims, with proof" tests="fig-pile" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q01" view="row" title="Which claims always hold?" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q02" view="row" title="Which endless union is not regular?" depth="quick"}
:::

## The result is regular. What about the parts?

**Picture it:** the jug from the beginning. If one glass already held **everything**, you cannot see what the second one added.

**Spot it:** “$A \cup B$ is regular. Is $B$ regular?”

Think of $A$ as a full plate. Slide anything under it: nothing changes from above.

**On values:** let $A = \Sigma^*$, which is all strings, and $B = a^nb^n$. Then $A \cup B = \Sigma^*$, which is regular. $A$ is regular too. And $B$ is not.

:::pattern{#fig-plate spec="toc-05-plate" depth="quick"}
:::

**Rule:** never reason backwards, unless you can **build** the unknown part from known regular parts.

::::example{#ex-backwards level="gate" title="When backwards does work" depth="quick"}
$R$ is regular, $L \cap R = \varnothing$, and $L \cup R$ is regular. Is $L$ regular?

:::step{why="Nothing of L is hidden inside R, so taking R away leaves exactly L."}
$L = (L \cup R) - R$.
:::

:::step{why="Difference is on the safe list."}
Both on the right are regular, so $L$ is.
:::

:::answer
**Yes, always.** Without the words “$L \cap R = \varnothing$” the answer is no.
:::
::::

:::trick{#trick-plug title="Plug in the extreme sets" depth="quick"}
Put $\Sigma^*$ for the known part of a union, and $\varnothing$ for the known part of an intersection. The unknown part can then be $a^nb^n$.

- **Works when:** the question asks what is “always” true, and the extreme set fits every condition given.
- **Fails when:** the parts may not meet, $A \cap B = \varnothing$. Then $B$ is always regular.
- **Example:** $A$ and $A - B$ are regular. Is $B$? Put $A = \varnothing$: no.
:::

:::trick{#trick-complement title="Judge the complement instead" depth="quick"}
If the complement looks easier, decide that one. $L$ is regular exactly when its complement is.

- **Works when:** the question is about “regular”.
- **Fails when:** the question says “context-free”. The strings that are **not** of the form $ww$ are context-free, but $\{ww\}$ is not.
- **Example:** $\{a^n : n \text{ is not a prime}\}$: its complement has the prime lengths, so it is not regular.
:::

::::example{#ex-meet view="row" level="easy" title="Only the intersection is known" adds="an empty intersection says nothing about the parts" depth="quick"}
$A \cap B = \varnothing$, which is regular. Must $A$ be regular?

:::step{why="Both are hard, and they have no string in common."}
$A = \{a^nb^n : n \ge 1\}$ and $B = \{b^na^n : n \ge 1\}$.
:::

:::step{why="One look at the first letter tells the two apart."}
A string of A starts with a, one of B with b. They share nothing.
:::

:::answer
**No.**
:::

:::pattern{#fig-x-meet spec="toc-05-x-meet" depth="quick"}
:::
::::

::::example{#ex-xor view="row" level="medium" title="Symmetric difference" adds="an operation that can be undone lets you go backwards" depth="quick"}
$A$ is regular, and so is $A \oplus B$, the strings in exactly one of the two. Is $B$ regular?

:::step{why="Doing it twice cancels: what B changed, B changes back."}
$A \oplus (A \oplus B) = B$.
:::

:::step{why="Symmetric difference is built from union and difference, and both are safe."}
So $B$ comes from two regular languages by a safe step.
:::

:::answer
**Yes, always.** Compare this with union, where B can hide under A.
:::

:::pattern{#fig-x-xor spec="toc-05-x-xor" depth="quick"}
:::
::::

::::example{#ex-three-parts view="row" level="gate" title="Three regular pieces" adds="put a language together from its pieces" depth="quick"}
$A - B$, $B - A$ and $A \cap B$ are all regular. Is $A$ regular?

:::step{why="Every string of A is either in B as well or not."}
$A = (A - B) \cup (A \cap B)$.
:::

:::step{why="Union keeps regular languages regular."}
The same works for $B$.
:::

:::answer
**Yes, both are.**
:::

:::pattern{#fig-x-three-parts spec="toc-05-x-three" depth="quick"}
:::
::::

::::example{#ex-tail view="row" level="gate" title="Something is glued on" adds="undo the operation, or hide something under it" depth="quick"}
(i) $L\{a\}$ is regular. (ii) $L\Sigma^*$ is regular. (iii) $L^*$ is regular. In which case must $L$ be regular?

:::step{why="The glued letter is known, so the operation can be undone."}
(i) Every string of $L\{a\}$ ends in one known a. Cut it off: $L$ is the quotient by $\{a\}$, so regular.
:::

:::step{why="ε in L lets the free part make every string, and L is hidden."}
(ii) $L = \{a^nb^n : n \ge 0\}$ contains ε, so $L\Sigma^* = \Sigma^*$.
:::

:::step{why="With one letter the star is always regular."}
(iii) $L = \{a^p : p \text{ prime}\}$ gives $L^* = \varepsilon + aaa^*$.
:::

:::answer
**Only (i).**
:::
::::

:::pyq{id="cse-2026-1-cs-41" view="row" title="L₁ ∩ L₂ and L₂ are regular" tests="fig-plate,ex-backwards" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-13" view="row" title="Two regular languages and one that is not" tests="fig-plate,trick-complement" depth="quick"}
:::
:::pyq{id="cse-1999-b-54-a" view="row" title="A and A ∪ B are regular" tests="fig-plate" depth="quick"}
:::
:::pyq{id="cse-1994-b-41-b" view="row" title="L₁ and L₁ ∪ L₂ are regular" tests="fig-plate" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q03" view="row" title="Combine a non-regular language" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q04" view="row" title="Union and intersection both known" depth="quick"}
:::

## Prefix, suffix, reversal, half and repeat

**Picture it:** you cut the end off a film. To know if the short film is a real beginning, you must only know that **some** ending exists. You need not play it.

**Spot it:** a new operation defined with ∃, such as $\{u : \exists v,\ uv \in L\}$.

Do not search for a formula. Take the DFA of $L$ and ask what must **change** in it.

:::pattern{#fig-edit spec="toc-05-edit" depth="quick"}
:::

Try *Half*: the double rings walk backwards while the string walks forwards. Then try *Repeat*: no
change helps.

**Rule:** guessing a missing part costs nothing. Repeating a part you have read costs memory.

::::example{#ex-repeat level="gate" title="ww in, or ww out?" depth="quick"}
$L$ is regular. Compare $R = \{ww : w \in L\}$ with $S = \{w : ww \in L\}$.

:::step{why="In R the machine reads w and must then check a second copy of it."}
With $L = a^*b$, $R = \{a^nba^nb\}$. The number $n$ must be remembered: not regular.
:::

:::step{why="In S the machine reads w once. The second reading happens on a finite table."}
Reading $w$ gives a table: from each state, where do I end? There are finitely many tables, and each says where $ww$ ends.
:::

:::answer
$R$ can fail. $S$ is **always regular**.
:::
::::

:::trick{#trick-twice title="Is a part repeated in the result?" depth="quick"}
Look at the **new** strings. A part written twice, such as $ww$, can break it: test $L = a^*b$. A missing beginning or end does no harm.

- **Works when:** the operation is defined for every regular $L$.
- **Fails when:** the **middle** is missing and the lengths are linked. The outer thirds of $a^*bc^*$, cut with $a^*c^*$, give $a^nc^n$: not regular.
- **Example:** $\{w : ww \in L\}$: the result has $w$ once, so it is regular.
:::

::::example{#ex-prefix-one view="row" level="easy" title="Prefixes of one string" adds="the prefixes of a single string" depth="quick"}
How many states has the smallest DFA for the prefixes of $\{abb\}$?

:::step{why="A prefix is what you have after reading 0, 1, 2 or 3 letters."}
ε, a, ab, abb.
:::

:::step{why="Each prefix can still grow in its own way, and all other strings are dead."}
4 states and the dead state.
:::

:::answer
**5 states**, all accepting except the dead one.
:::

:::machine{#fig-x-prefix-one spec="toc-05-x-prefix" depth="quick"}
:::
::::

::::example{#ex-reversal view="row" level="medium" title="Reversal can need fewer states" adds="reversal can change the number of states" depth="quick"}
$L$ = strings over $\{a,b\}$ that start with ab. How many states for $L$, and how many for $L^R$?

:::step{why="A wrong start can never be repaired."}
$L$: three states and a dead one, 4 in all.
:::

:::step{why="The reversal holds the strings that end in ba, and there is always another chance."}
$L^R$: no dead state, so 3.
:::

:::answer
**4 and 3.** Reversal keeps “regular”, not the number of states.
:::

:::machine{#fig-x-reversal spec="toc-05-x-ends-ba" depth="quick"}
:::
::::

::::example{#ex-cut-first view="row" level="gate" title="Cut off the first letter" adds="move the start, not the accepting states" depth="quick"}
$L$ = strings over $\{a,b\}$ with an even number of a’s. What is $\{w : aw \in L\}$?

:::step{why="The a has been read already, and one a is an odd number."}
Start in the state “odd”.
:::

:::step{why="The accepting state has not changed: the whole string needs an even count."}
Now w must bring the count back to even, so w has an odd number of a’s.
:::

:::answer
**An odd number of a’s**: same DFA, new start state.
:::

:::machine{#fig-x-cut-first spec="toc-05-x-derivative" depth="quick"}
:::
::::

::::example{#ex-cyclic view="row" level="gate" title="Move the front to the back" adds="an operation that swaps the two parts" depth="quick"}
$L = a^*b$. Describe $\{yx : xy \in L\}$, and count the states of its smallest DFA.

:::step{why="The cut may fall anywhere, and the part behind it moves to the front."}
$aa|aab \to aab\,aa$. The one b can end up anywhere.
:::

:::step{why="Every place can be reached, for any i and j."}
$a^iba^j$ comes from $x = a^j$, $y = a^ib$.
:::

:::answer
$a^*ba^*$: **3 states**, with the dead state. This rotation keeps every regular language regular.
:::

:::machine{#fig-x-cyclic spec="toc-05-x-cyclic" depth="quick"}
:::
::::

:::machine{#try-prefix spec="toc-05-try-prefix" depth="quick"}
:::

:::pyq{id="cse-2019-cs-7" view="row" title="Which one is not regular?" tests="fig-edit,ex-repeat" depth="quick"}
:::
:::pyq{id="it-2006-cs-80" view="row" title="repeat, prefix, suffix, half" tests="fig-edit" depth="quick"}
:::
:::pyq{id="it-2006-cs-81" view="row" title="Pick the L that proves it" tests="ex-repeat" depth="quick"}
:::
:::pyq{id="cse-1997-b-66" view="row" title="Show it: prefixes and reversal" tests="fig-edit" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q05" view="row" title="States for the prefixes of a language" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q06" view="row" title="Four operations on one language" depth="quick"}
:::

## A regular language with a context-free one

**Picture it:** a calm person and an unpredictable one plan a day together. The plan is safe only if in the end the unpredictable one has no say in it.

**Spot it:** “$P$ is regular, $Q$ is context-free, which is **always** regular?”

Simplify each option. If $Q$ drops out, it is regular. If $Q$ stays, put $Q = a^nb^n$ and test.

:::pattern{#fig-regions spec="toc-05-regions" depth="quick"}
:::

**Rule:** safe only when $Q$ disappears.

::::example{#ex-pq level="medium" title="A star around the unknown" depth="quick"}
$Q$ is any language that contains both `a` and `b`, over $\{a, b\}$. Is $Q^*$ regular?

:::step{why="The star joins pieces freely, whatever else Q holds."}
From `a` and `b` it builds every string.
:::

:::answer
$Q^* = \Sigma^*$. $Q$ has dropped out, so it is **always regular**.
:::
::::

:::trick{#trick-sigma title="Set P to everything" depth="quick"}
Put $P = \Sigma^*$ and $Q = a^nb^n$. Strike every option that turns into $Q$ or its complement. Prove what is left with the closure table.

- **Works when:** nothing forbids $P = \Sigma^*$. The condition $Q \subseteq P$ allows it.
- **Fails when:** $P$ is known to be finite. Then $P \cap Q$ is finite, so it is regular after all.
- **Example:** $P \cup Q$ becomes $\Sigma^*$ and survives. Proof: $Q \subseteq P$, so it is just $P$. Always regular.
:::

::::example{#ex-pq-union view="row" level="easy" title="The union with Q inside P" adds="use the condition Q ⊆ P before anything else" depth="quick"}
$P$ is regular, $Q$ is context-free, $Q \subseteq P$. Is $P \cup Q$ always regular?

:::step{why="The condition says that Q lies inside P."}
Everything in $Q$ is already in $P$.
:::

:::answer
**Yes**: $P \cup Q = P$. $Q$ has dropped out.
:::

:::pattern{#fig-x-pq-union spec="toc-05-x-inside" depth="quick"}
:::
::::

::::example{#ex-pq-finite view="row" level="medium" title="Q is finite" adds="a finite Q makes every option regular" depth="quick"}
$P$ is regular and $Q$ is **finite**. Which are always regular: $P \cup Q$, $P \cap Q$, $P - Q$, $Q - P$?

:::step{why="A finite language is regular, so both parts are regular."}
Union, intersection and difference are all on the list.
:::

:::answer
**All four.**
:::
::::

::::example{#ex-pq-difference view="row" level="gate" title="Name the difference" adds="the difference can be context-free and not regular" depth="quick"}
$P = a^*b^*$, $Q = \{a^nb^n : n \ge 0\}$. Is $P - Q$ regular? Is it context-free?

:::step{why="P allows any two numbers, and Q takes the equal ones away."}
$\{a^nb^m : n \ne m\}$.
:::

:::step{why="Regular languages are closed under difference, so taking P − Q away from P must stay regular."}
$P - (P - Q) = Q$ would be regular. It is not.
:::

:::step{why="Not equal means larger or smaller, and a stack can check each case."}
$n > m$ or $n < m$: each has a grammar, and so has the union.
:::

:::answer
**Not regular, but context-free.**
:::

:::pattern{#fig-x-pq-difference spec="toc-05-x-sieve-ne" depth="quick"}
:::
::::

::::example{#ex-pq-always view="row" level="gate" title="Always context-free" adds="the same options, asked for context-free" depth="quick"}
$P$ is regular and $Q$ context-free. Which are **always context-free**: (i) $P \cap Q$, (ii) $P - Q$, (iii) $Q - P$?

:::step{why="A stack and a finite machine can run side by side."}
(i) yes.
:::

:::step{why="Q − P is Q cut with the complement of P, which is regular."}
(iii) yes, by (i).
:::

:::step{why="With P equal to Σ* nothing is left but the complement of Q."}
(ii) no: context-free languages are not closed under complement.
:::

:::answer
**(i) and (iii).**
:::
::::

:::pyq{id="cse-2011-cs-24" view="row" title="P regular, Q context-free, Q inside P" tests="fig-regions" depth="quick"}
:::
:::practice{id="nx-toc-05-01-q07" view="row" title="When the two never meet" depth="quick"}
:::

:::proof{#why-half of="“half(L) is regular”" depth="deep"}
Let $M$ be a DFA for $L$. Build a machine whose state is a pair $(q, B)$. Here $q$ is the state of $M$ after $u$. $B$ is the set of states from which **some** string of length $|u|$ is accepted.

Reading a symbol moves $q$ forward and replaces $B$ by the states with an arrow into $B$. Both depend only on the current pair. Accept when $q \in B$. With $n$ states in $M$ there are at most $n \cdot 2^n$ pairs, so this is a DFA.
:::

:::proof{#why-undecidable of="“every infinite regular language has an undecidable subset”" depth="deep"}
Let $L$ be infinite. It has uncountably many subsets. There are only countably many Turing machines, so only countably many subsets can be decided. Some subset is therefore undecidable.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Safe: ∪, ∩, −, complement, concatenation, star, reversal, prefix, suffix, half. Finitely many times.
- Finite language: always regular.
- Subset, superset, infinite union: no promise.
- Result regular says nothing about the parts, unless you can build the part from regular ones.
- Complement works in both directions.
- $\{ww : w \in L\}$ is the one that breaks.
- With $P$ and $Q$: simplify first, then test $Q = a^nb^n$.
:::

Next: [is this language regular?](lesson:is-it-regular)
