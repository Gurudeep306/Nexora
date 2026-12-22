---
id: closure-cfl
subject: toc
chapter: context-free-or-not
title: Closure of context-free and deterministic languages
order: 3
prerequisites: [is-it-context-free]
pyq_topics: [toc/cfg, toc/pumping, toc/regular]
est_minutes: 65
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
| $\cup$ with a regular language | **yes** | **yes** |
| $-$ a regular language | **yes** | **yes** |
| renaming letters (homomorphism) | no | **yes** |
| inverse homomorphism | **yes** | **yes** |
| quotient $L / R$, with $R$ regular | **yes** | **yes** |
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

:::trick{#trick-extreme title="Put Σ* or ∅ in place of one language" depth="quick"}
To test “always context-free”, replace one language by $\Sigma^*$ or by $\varnothing$. If a bare complement appears, the claim is false.

- **Works when:** you want to **kill** a claim. One bad case is enough.
- **Fails when:** you want to prove “always”. $L_1 \cap L_2$ with $L_1 = \Sigma^*$ is just $L_2$, which looks safe. Intersection is still not safe.
- **Example:** $L_1 - L_2$ with $L_1 = \Sigma^*$ is $\overline{L_2}$: not always context-free.
:::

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
:::practice{id="nx-toc-08-03-q08" view="row" title="Subsets, finite and infinite unions" depth="quick"}
:::

## Deterministic languages

**Spot it:** “deterministic context-free”, “DPDA”, “accepted without guessing”.

A deterministic PDA has exactly one run for each string. So its yes and no can be swapped. But it cannot guess, and
union, reversal, concatenation and star all need a guess.

:::machine{#fig-deterministic spec="toc-08-deterministic" depth="quick"}
:::

**Rule:** DCFL: safe for complement and with a regular partner. Two DCFLs together are not safe.

::::example{#ex-not-dcfl level="gate" title="Context-free, but not deterministic" depth="quick"}
Show that $L = \{a^i b^j c^k : i \ne j \text{ or } j \ne k\}$ is not deterministic.

:::step{why="If L were deterministic, its complement would be deterministic too."}
Take the complement of $L$ and keep only the strings in $a^*b^*c^*$.
:::

:::step{why="The complement of “one pair differs” is “all pairs are equal”."}
What is left is $\{a^n b^n c^n\}$, which is not even context-free.
:::

:::answer
**Not deterministic.** $L$ itself is context-free: guess the pair that differs.
:::
::::

:::trick{#trick-complement-test title="Look at the complement" depth="quick"}
To show that a context-free language is **not deterministic**, show that its complement is not context-free.

- **Works when:** the complement is a known bad language, such as $ww$.
- **Fails when:** the complement is context-free. For the palindromes $ww^R$ it is, and still they are not deterministic. The test then says nothing.
- **Example:** “not of the form $ww$” is context-free, its complement $ww$ is not. So no DPDA accepts it.
:::

:::practice{id="nx-toc-08-03-q02" view="row" title="The same question for DCFLs" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q09" view="row" title="Its complement is not context-free" depth="quick"}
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

:::trick{#trick-sort title="Sort the letters so that the arcs cross" depth="quick"}
If a language counts letters in **any order**, filter it with $a^*b^*c^*d^*$. Then draw the arcs.

- **Works when:** the order you choose makes the arcs cross. You may pick any order of the letters.
- **Fails when:** your order hides the cross. With $a^*c^*b^*d^*$ the pairs of $L$ stand side by side: context-free, and nothing is proved.
- **Example:** $\#a = \#c$ and $\#b = \#d$: the order $a, b, c, d$ gives $a^m b^n c^m d^n$. Not context-free.
:::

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

:::trick{#trick-free-counts title="Count what is still free" depth="quick"}
Each new equation between the counts removes one free count. None left: finite, so **regular**.

- **Works when:** the equations are linear and really different.
- **Fails when:** one equation repeats another. $i = j$ and $2i = 2j$ is one condition, so $a^n b^n$ is left: not regular.
- **Example:** two counts with $j = 2i$ and $i = 2j$: nothing is free. Only $\varepsilon$ is left.
:::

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

:::trick{#trick-repair title="Can every start be repaired?" depth="quick"}
If each symbol can be made up for later, **every** string is a prefix: $\text{init}(L) = \Sigma^*$.

- **Works when:** the letters may come in any order, as in “equally many a's and b's”.
- **Fails when:** the blocks have a fixed order. For $a^n b^n$ the start `ba` can never be repaired.
- **Example:** for $\#a = \#b$ the start `aab` needs one more `b`: `aabb`. Every other start works the same way.
:::

:::pyq{id="cse-1996-a-34" view="row" title="Prefixes when 0s and 1s are equal" tests="fig-prefix" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q07" view="row" title="Prefixes of aⁿb²ⁿ" depth="quick"}
:::

## Rename letters, or cut off an end

**Spot it:** a homomorphism such as $h(a) = 0$, $h(b) = 01$, or a quotient $L / R$.

A homomorphism writes a fixed word for each letter. Do it inside the grammar rules and you have a grammar again. The
quotient $L / R$ cuts an ending that is in $R$ off the strings of $L$.

:::machine{#fig-rename spec="toc-08-rename" depth="quick"}
:::

**Rule:** both keep a language context-free, for regular $R$. The result can be simpler than $L$.

::::example{#ex-quotient level="gate" title="Cut the b’s off aⁿbⁿ" depth="quick"}
What is $L / R$ for $L = \{a^n b^n\}$ and $R = b^*$?

:::step{why="x is in L / R when some y in R completes it to a string of L."}
From $a^n b^n$ we may cut off any number of b's.
:::

:::answer
$\{a^n b^k : k \le n\}$: context-free, and not regular.
:::
::::

:::trick{#trick-erase title="Erase all letters but one" depth="quick"}
Rename every other letter to $\varepsilon$. If the lengths that remain have growing gaps, the language was **not context-free**.

- **Works when:** one block alone already has bad lengths.
- **Fails when:** the lengths look fine. $a^n b^n c^n$ leaves $a^*$, which is regular. That proves nothing: it is still not context-free.
- **Example:** $a^n b^{n^2}$ without its a's is $b^{n^2}$, the squares. Not context-free.
:::

:::practice{id="nx-toc-08-03-q10" view="row" title="When does the image become regular?" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q11" view="row" title="Cut the c’s off aⁿbⁿcⁿ" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- CFL: safe for $\cup$, concatenation, star, reversal. Not for $\cap$, complement, $-$.
- DCFL: safe for complement. Not for $\cup$, $\cap$, concatenation, star, reversal, renaming.
- With a regular $R$: $L \cap R$ and $L - R$ are safe for both. $R - L$ is not safe for CFLs.
- “Not closed” means “not always”. Watch the word *necessarily*.
- Languages written out: find the set first, then its class.
- Filter with a regular language, or erase letters, to reach a known bad pattern.
- Prefixes: ask whether the string can still be saved.
:::
