---
id: closure-cfl
subject: toc
chapter: context-free-or-not
title: Closure of context-free and deterministic languages
order: 3
prerequisites: [is-it-context-free, dpda, closure-regular]
pyq_topics: [toc/cfg, toc/pumping, toc/regular]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is worked out by _checks/toc/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg, toc/pumping, toc/regular); every key derived again in _checks/toc/ch08_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 2.3 and 2.4; Hopcroft, Motwani and Ullman, section 7.3."
updated: "2026-12-22"
---

Take two context-free languages and combine them. Is the result still context-free? GATE asks this almost
every year, for one or two marks. One table and one habit answer all of it.

## The table to know by heart

**CFL** is a context-free language. **DCFL** is one that a *deterministic* PDA accepts. Every regular language is a
DCFL, and every DCFL is a CFL.

:::table{#closure-table title="Is the result always in the same class?" depth="quick"}
| Operation | DCFL | CFL |
|:--|:-:|:-:|
| union | no | **yes** |
| concatenation, star | no | **yes** |
| reversal | no | **yes** |
| intersection | no | **no** |
| complement | **yes** | **no** |
| $\cap$ with a regular language | **yes** | **yes** |
| $-$ a regular language | **yes** | **yes** |
:::

Regular languages are closed under all of these. The two classes above are almost opposites. A CFL may **guess**, so union is easy. A DCFL never guesses, so its yes and
no can be swapped.

## Which operations are safe?

**Spot it:** “closed under”, “always context-free”, “not necessarily context-free”.

Union, concatenation and star only need one new grammar rule. Intersection would need two stacks. And a
complement would give intersection back, by De Morgan.

:::machine{#fig-safe spec="toc-08-closure" depth="quick"}
:::

**Rule:** CFL: safe for $\cup$, concatenation, star and reversal. Not safe for $\cap$, complement and $-$.

::::example{#ex-safe level="medium" title="Difference of two CFLs" depth="quick"}
Are context-free languages closed under $L_1 - L_2$?

:::step{why="All strings together form a context-free language, so it may be chosen as the first one."}
Take $L_1 = \Sigma^*$. Then $L_1 - L_2$ is the complement of $L_2$.
:::

:::answer
**No.** Difference would give complement, and complement is not safe.
:::
::::

:::trap{#trap-always title="“Not closed” means “not always”" depth="quick"}
$L_1 \cap L_2$ **can** be context-free, or even empty. “Not closed” only says that some pair fails. Read the
question twice: *necessarily*, *always* and *can be* have different answers.
:::

:::pyq{id="cse-2021-1-cs-1" view="row" title="Regular and context-free, combined" tests="closure-table,ex-safe" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-4" view="row" title="Two CFLs and one regular language" tests="closure-table" depth="quick"}
:::
:::pyq{id="cse-2001-a-5" view="row" title="Pick the true statement" tests="closure-table" depth="quick"}
:::
:::pyq{id="cse-1999-a-5" view="row" title="Closed under which pair?" tests="fig-safe" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-xix" view="row" title="Closed under which operations?" tests="fig-safe" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q01" view="row" title="One of four is not safe" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q02" view="row" title="The same question for DCFLs" depth="quick"}
:::

## With a regular language

**Spot it:** one of the two is regular: $L \cap R$, $L - R$, $R - L$.

A DFA needs no stack. So it can run beside the PDA, one step each per symbol, and both finish together. One
machine with one stack does both jobs.

:::machine{#fig-beside spec="toc-08-with-regular" depth="quick"}
:::

**Rule:** $L \cap R$ and $L - R$ are always context-free. $R - L$ is **not**: it needs the complement of $L$.

::::example{#ex-filter level="gate" title="Use a regular filter" depth="quick"}
Show that $L = \{w \in \{a,b,c,d\}^* : \#a = \#c,\ \#b = \#d\}$ is not context-free.

:::step{why="A regular filter puts the letters in order, and keeps L context-free if it was."}
Take $R = a^*b^*c^*d^*$. Then $L \cap R = \{a^m b^n c^m d^n\}$.
:::

:::step{why="This is the crossing pattern."}
$a^m b^n c^m d^n$ is not context-free, so $L$ cannot be context-free.
:::

:::answer
**Not context-free.** One filter replaces a full pumping proof.
:::
::::

:::proof{#why-beside of="L ∩ R is context-free" depth="deep"}
Let the PDA for $L$ have states $Q$ and the DFA for $R$ states $D$. Build a PDA with states $Q \times D$ and the same
stack. When it reads a symbol, both parts move. When the PDA moves on $\varepsilon$, the DFA part waits.

Accept in $(q, d)$ when both $q$ and $d$ accept. The first part is always a real run of the PDA, and the second is
the DFA's run on the same symbols. So exactly the strings in both languages are accepted.

For $L - R$, use the DFA of the complement of $R$. If the PDA is deterministic, so is the new one.
:::

:::pyq{id="cse-2021-2-cs-12" view="row" title="Four mixed expressions" tests="fig-beside,closure-table" depth="quick"}
:::
:::pyq{id="it-2006-cs-32" view="row" title="The class of L ∩ M" tests="fig-beside" depth="quick"}
:::
:::pyq{id="it-2005-cs-4" view="row" title="Union of two complements" tests="fig-beside,trap-always" depth="quick"}
:::
:::pyq{id="cse-1999-a-29" view="row" title="Which claims are false?" tests="fig-beside" depth="quick"}
:::
:::pyq{id="cse-1996-a-33" view="row" title="One of these need not be context-free" tests="closure-table" depth="quick"}
:::
:::note{#note-1996 title="A misprint in this question" depth="quick"}
In GATE 1996 options B and C are printed the same, $L_1 \cap L_2$. One of them was meant to be $L_1 \cap R$, which
is always context-free. The answer is the option $L_1 \cap L_2$.
:::
:::practice{id="nx-toc-08-03-q03" view="row" title="Which differences are safe?" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q04" view="row" title="Choose the best filter" depth="quick"}
:::

## Work out this intersection or union

**Spot it:** $L_1$ and $L_2$ are written out, and you must name the class of $L_1 \cap L_2$ or $L_1 \cup L_2$.

Do not use the closure table here. It only says “not always”. **Write the set**: which strings meet both
conditions? Then use the patterns on the result.

:::machine{#fig-overlap spec="toc-08-overlap" depth="quick"}
:::

**Rule:** a union of two CFLs is context-free. For an intersection, put both conditions on the same string first.

::::example{#ex-overlap level="gate" title="Two conditions that leave little" depth="quick"}
$L_1 = \{a^i b^j : j = 2i\}$ and $L_2 = \{a^i b^j : i = 2j\}$. What is $L_1 \cap L_2$?

:::step{why="Both conditions speak about the same i and j."}
$j = 2i$ and $i = 2j$ give $j = 4j$, so $j = 0$ and $i = 0$.
:::

:::answer
Only $\varepsilon$. The intersection is **finite**, so it is regular.
:::
::::

:::machine{#try-two spec="toc-08-try-two-languages" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-38" view="row" title="Union and intersection of aⁿbⁿcᵐ, aᵐbⁿcⁿ" tests="fig-overlap" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-37" view="row" title="Intersect the languages of two grammars" tests="ex-overlap" depth="quick"}
:::
:::pyq{id="cse-2009-cs-40" view="row" title="aᵐbᵐcaⁿbⁿ meets aⁱbʲcᵏ" tests="ex-overlap" depth="quick"}
:::
:::pyq{id="cse-2005-cs-55" view="row" title="Two CFLs: find the false statement" tests="fig-overlap" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q05" view="row" title="How many strings are in both?" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q06" view="row" title="Equal counts in any order" depth="quick"}
:::

## Prefixes of a context-free language

**Spot it:** $\text{init}(L)$, “the set of all prefixes of strings in $L$”.

For a string $u$, ask one question: **can it still be saved?** If some ending carries it into $L$, then $u$ is a
prefix. The ending may be as long as you like.

:::machine{#fig-prefix spec="toc-08-prefixes" depth="quick"}
:::

**Rule:** the prefixes of a context-free language are always context-free, and can be simpler than $L$.

::::example{#ex-prefix level="medium" title="Prefixes of even palindromes" depth="quick"}
What is $\text{init}(L)$ for $L = \{ww^R : w \in \{0,1\}^*\}$?

:::step{why="The ending is ours to choose."}
Take any $u$ and add $u^R$. The string $uu^R$ is in $L$.
:::

:::answer
**All** strings over $\{0, 1\}$. $L$ is not regular, but its set of prefixes is.
:::
::::

:::pyq{id="cse-1996-a-34" view="row" title="Prefixes when 0s and 1s are equal" tests="fig-prefix" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q07" view="row" title="Prefixes of aⁿb²ⁿ" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- CFL: safe for $\cup$, concatenation, star, reversal. Not for $\cap$, complement, $-$.
- DCFL: safe for complement. Not for $\cup$, $\cap$, concatenation, star, reversal.
- With a regular $R$: $L \cap R$ and $L - R$ are safe for both. $R - L$ is not safe for CFLs.
- “Not closed” means “not always”. Watch the word *necessarily*.
- Languages written out: find the set first, then its class.
- Filter with a regular language to reach a known bad pattern.
- Prefixes: ask whether the string can still be saved.
:::

Next: [a machine that can write](lesson:turing-machine).
