---
id: closure-cfl
subject: toc
chapter: context-free-or-not
title: Closure of context-free and deterministic languages
order: 3
prerequisites: [is-it-context-free, dpda, closure-regular]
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

Two people check the tickets at a gate, and each needs a pile of vouchers for it. If **one** of them has to agree, a guest simply goes to the right one. If **both** have to agree, both need the pile at the same moment, and there is only one table. This is the whole lesson in one picture.

:::why{#why-closure-cfl}
- **The problem:** you know two context-free languages. What about both together, one of them, or everything except the first?
- **The obvious way:** build a new grammar or machine each time.
- **Where it hurts:** for some combinations there is none, and you would search forever.
- **The idea:** ask how many stacks the combination needs **at the same time**. One is fine. Two are too many. A partner without a stack, a regular language, never gets in the way.
:::

:::viz{#story-gate-viz spec="toc-08-story-gate" mode="animate"}
:::

:::terms{#terms-closure-cfl}
- **Closed under an operation:** the result is **always** of the same kind again.
- **CFL:** a context-free language.
- **DCFL:** one that a stack machine accepts without guessing.
- **Complement:** all strings that are not in the language.
- **De Morgan:** “both” is the same as “not (not the one or not the other)”.
- **Homomorphism:** write a fixed word in place of each letter.
- **Prefix:** a beginning of a string.
- **Quotient $L/R$:** cut an ending that lies in R off the strings of L.
:::

:::world{#world-closure-cfl}
- **Compilers:** a scanner without a stack and a parser with one work side by side. It is the safe case: context-free and regular.
- **Auto-complete:** while you type, the editor asks whether your beginning can still become a correct program. That is the question about prefixes.
- **Two parsers for one file:** asking whether both accept the same file is an intersection, and there is no general program that decides whether such a file exists. Chapter 10 says why.
:::

## The table to know by heart

Do not learn it row by row. Three questions give most of it:

- **May I guess?** Then “one of the two”, “first this, then that” and “several times” are easy.
- **Do both need the stack at once?** Then it is not safe.
- **Is there exactly one run?** Only then can you swap yes and no.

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

**Picture it:** for “one or the other”, choose a gate at the entrance. For “one after the other”, the second begins when the pile of the first is cleared. For “both at once”, two people pull at one pile.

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

::::example{#ex-three-in-one view="row" level="easy" title="Several safe steps in a row" adds="check a long expression from the inside out" depth="quick"}
$L_1, L_2, L_3$ are context-free. Is $(L_1 \cup L_2)\,L_3^*$ always context-free?

:::step[Take it from the inside out]{why="Each step takes context-free languages and gives a context-free one."}
The union is safe, the star is safe, and joining the two is safe.
:::

:::step[You can also write the rules]{why="A grammar is a proof: X is the union, Y is the star."}
$S \to XY$, $X \to S_1 \mid S_2$, $Y \to S_3 Y \mid \varepsilon$.
:::

:::answer
**Yes**, always.
:::

:::machine{#fig-ex-three-in-one spec="toc-08-ex-three-in-one" depth="quick"}
:::
::::

::::example{#ex-hidden-intersection view="row" level="medium" title="An intersection in disguise" adds="De Morgan can hide an intersection" depth="quick"}
Is $\overline{\overline{L_1} \cup \overline{L_2}}$ always context-free, for context-free $L_1$ and $L_2$?

:::step[Remove the long bar with De Morgan]{why="De Morgan: “not (not A or not B)” is “A and B”."}
The expression is $L_1 \cap L_2$.
:::

:::step[Now use the table]{why="A safe operation would have to be safe for every pair."}
Two context-free languages may meet in $a^n b^n c^n$.
:::

:::answer
**No**, not always.
:::

:::machine{#fig-ex-hidden-intersection spec="toc-08-ex-hidden-intersection" depth="quick"}
:::
::::

::::example{#ex-symmetric-difference view="row" level="gate" title="In exactly one of the two" adds="test each half of “exactly one” on its own" depth="quick"}
$L$ is context-free and $R$ is regular. Is $(L - R) \cup (R - L)$ always context-free?

:::step[Check each half]{why="L − R is L with the complement of R, which is regular."}
$L - R$ is safe. $R - L$ needs the complement of $L$.
:::

:::step[Try the extreme $R = \Sigma^*$]{why="With all strings as R, only the complement is left."}
Then $L - R$ is empty and $R - L$ is $\overline{L}$.
:::

:::answer
**No.** For $R = \Sigma^*$ it is just the complement of $L$.
:::
::::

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

**Picture it:** a referee who gives exactly one verdict can be turned round: “out” becomes “in”. Of a group in which one yes is enough, you cannot say that. One member's “no” does not mean that the group says no.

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

::::example{#ex-swap-by-hand view="row" level="easy" title="Complement by swapping" adds="the complement also holds all strings in a wrong order" depth="quick"}
A DPDA accepts $\{a^n b^n\}$. Which strings does it accept after yes and no are swapped?

:::step{why="Every string has exactly one run."}
A string that got “no” now gets “yes”, and the other way round.
:::

:::answer
All strings that are not $a^n b^n$: a wrong order such as `ba`, and unequal counts such as `aab`.
:::

:::machine{#fig-ex-swap-by-hand spec="toc-08-ex-swap-by-hand" depth="quick"}
:::
::::

::::example{#ex-union-with-regular view="row" level="medium" title="A union that stays deterministic" adds="a regular partner never forces a guess" depth="quick"}
$L$ is deterministic and $R$ is regular. Is $L \cup R$ deterministic?

:::step[Run both at the same time]{why="A pair of states can hold the state of both machines."}
The DFA for $R$ needs no stack, so it runs beside the DPDA without a guess.
:::

:::step[Or use only safe steps]{why="De Morgan turns a union into an intersection."}
$L \cup R = \overline{\overline{L} \cap \overline{R}}$: complement and “with a regular language” are both safe.
:::

:::answer
**Yes.** Only a union of two DCFLs is a problem.
:::
::::

::::example{#ex-mark-first view="row" level="gate" title="Where does the mark stand?" adds="a mark helps only when it is read before the counting" depth="quick"}
Which is deterministic: $\{1a^nb^n\} \cup \{2a^nb^{2n}\}$, or $\{a^nb^n1\} \cup \{a^nb^{2n}2\}$?

:::step[With the mark first, the job is known before the counting starts]{why="The states remember the mark, so every step has one choice only."}
After `1` pop one a for each b, after `2` pop one a for each two b's.
:::

:::step[With the mark last, the b's must be counted before the job is known]{why="Cutting off a last symbol keeps a deterministic language deterministic."}
Without the marks this is $a^nb^n$ together with $a^nb^{2n}$, a standard example that needs a guess.
:::

:::answer
Only the **first** one. Both are context-free.
:::

:::machine{#fig-ex-mark-first spec="toc-08-ex-mark-first" depth="quick"}
:::
::::

:::practice{id="nx-toc-08-03-q02" view="row" title="The same question for DCFLs" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q09" view="row" title="Its complement is not context-free" depth="quick"}
:::

## With a regular language

**Picture it:** one checker works with the pile, the other only watches the colour of the cards and keeps the last one in mind. They do not disturb each other.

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

::::example{#ex-even-number view="row" level="easy" title="aⁿbⁿ with an even n" adds="a DFA can add a condition on remainders" depth="quick"}
What is $\{a^n b^n\} \cap (aa)^* b^*$, and what is its class?

:::step{why="Both conditions speak about the same string."}
The DFA asks for an even number of a's, the PDA for equal counts.
:::

:::answer
$\{a^{2n} b^{2n}\}$: context-free, not regular.
:::

:::machine{#fig-ex-even-number spec="toc-08-ex-even-number" depth="quick"}
:::
::::

::::example{#ex-remove-a-few view="row" level="medium" title="Take away a few strings" adds="finitely many strings never change the class" depth="quick"}
$L = \{a^nb^n : n \ge 0\}$. Is $L - \{ab, aabb\}$ context-free? Can it become regular when you remove more strings?

:::step{why="A finite set is regular."}
So $L - F$ is context-free for every finite $F$.
:::

:::step[Put the strings back]{why="Regular languages stay regular when you add finitely many strings."}
If $L - F$ were regular, then $L = (L - F) \cup (L \cap F)$ would be regular too.
:::

:::answer
Context-free, and **never regular** as long as only finitely many strings are removed.
:::
::::

::::example{#ex-filter-any-order view="row" level="gate" title="Equal counts of three letters" adds="a filter puts the letters in order for you" depth="quick"}
Is $\{w \in \{a,b,c\}^* : \#a = \#b = \#c\}$ context-free?

:::step[Letters in any order are hard to draw. Sort them with a filter]{why="A regular filter cannot make a context-free language harder."}
Take $R = a^*b^*c^*$.
:::

:::step{why="The filter keeps a context-free language context-free."}
But $L \cap R = \{a^n b^n c^n\}$ is not context-free.
:::

:::answer
**No.** With only two letters, $\#a = \#b$ is context-free.
:::

:::machine{#fig-ex-filter-any-order spec="toc-08-ex-filter-any-order" depth="quick"}
:::
::::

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

**Picture it:** two people describe the same hidden thing. “It has as many a's as b's.” “It has as many b's as c's.” Do not ask what kind of people they are. Put the two sentences together: all three are equal.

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
::::example{#ex-two-inequalities view="row" level="easy" title="At most, and at least" adds="≤ and ≥ together give =" depth="quick"}
$L_1 = \{a^i b^j : i \le j\}$ and $L_2 = \{a^i b^j : i \ge j\}$. What is $L_1 \cap L_2$?

:::step{why="Both conditions hold for the same i and j."}
$i \le j$ and $i \ge j$ together mean $i = j$.
:::

:::answer
$\{a^n b^n\}$: context-free, not regular.
:::

:::machine{#fig-ex-two-inequalities spec="toc-08-ex-two-inequalities" depth="quick"}
:::
::::

::::example{#ex-union-fills-all view="row" level="medium" title="A union that becomes regular" adds="two non-regular languages can add up to a regular one" depth="quick"}
$L_1 = \{a^i b^j : i = j\}$ and $L_2 = \{a^i b^j : i \ne j\}$. What is the class of $L_1 \cup L_2$?

:::step{why="Every pair is in one of the two."}
So the union is $a^*b^*$.
:::

:::answer
**Regular**, although neither $L_1$ nor $L_2$ is.
:::

:::machine{#fig-ex-union-fills-all spec="toc-08-ex-union-fills-all" depth="quick"}
:::
::::

::::example{#ex-limit-on-one view="row" level="gate" title="One condition puts a limit on the other" adds="a limit on one block passes to its partner" depth="quick"}
$L_1 = \{a^n b^n c^m\}$ and $L_2 = \{a^i b^j c^k : j \le 2\}$. What is the class of $L_1 \cap L_2$?

:::step{why="The limit on j is a limit on n."}
Only $n = 0, 1, 2$ are left, and $m$ is free.
:::

:::answer
$c^* \cup abc^* \cup aabbc^*$: **regular**.
:::

:::machine{#fig-ex-limit-on-one spec="toc-08-ex-limit-on-one" depth="quick"}
:::
::::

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

**Picture it:** you interrupt somebody in the middle of a sentence. Could what you heard still become a correct sentence? Then it is a prefix.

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

::::example{#ex-prefix-of-blocks view="row" level="easy" title="Prefixes of aⁿbⁿ" adds="too few can be repaired, too many cannot" depth="quick"}
What is $\text{init}(L)$ for $L = \{a^n b^n\}$?

:::step{why="After some a's and fewer b's, the missing b's can still come."}
So $a^i b^j$ with $j \le i$ is fine.
:::

:::step{why="Nothing that comes later can take a symbol away."}
More b's than a's, or an a after a b: no ending helps.
:::

:::answer
$\{a^i b^j : j \le i\}$: context-free, not regular.
:::

:::machine{#fig-ex-prefix-of-blocks spec="toc-08-ex-prefix-of-blocks" depth="quick"}
:::
::::

::::example{#ex-prefix-finite view="row" level="medium" title="Write all prefixes of a small language" adds="ε and the whole string count as prefixes" depth="quick"}
What is $\text{init}(\{ab, ba\})$?

:::step[Cut each string after every symbol, and also before the first one]{why="A prefix may be empty, and it may be the whole string."}
`ab` gives $\varepsilon$, `a`, `ab`. `ba` gives $\varepsilon$, `b`, `ba`.
:::

:::answer
$\{\varepsilon, a, b, ab, ba\}$: five strings. $\varepsilon$ is a prefix of every string.
:::
::::

::::example{#ex-prefix-with-marker view="row" level="gate" title="A marker that fixes the ending" adds="the prefixes can stay non-regular" depth="quick"}
What is $\text{init}(L)$ for $L = \{w c w^R : w \in \{0,1\}^*\}$? Is it regular?

:::step[Before the c everything is still open]{why="Any w can still be finished with c and its reverse."}
Every string over 0 and 1 is a prefix.
:::

:::step[After the c the rest is decided]{why="Once w is complete, only one ending is right."}
$wcx$ is a prefix exactly when $x$ is a prefix of $w^R$.
:::

:::answer
$\{0,1\}^* \cup \{wcx : x \text{ is a prefix of } w^R\}$. Context-free, and **not regular**: what follows the c must still match.
:::

:::machine{#fig-ex-prefix-with-marker spec="toc-08-ex-prefix-with-marker" depth="quick"}
:::
::::

:::pyq{id="cse-1996-a-34" view="row" title="Prefixes when 0s and 1s are equal" tests="fig-prefix" depth="quick"}
:::
:::practice{id="nx-toc-08-03-q07" view="row" title="Prefixes of aⁿb²ⁿ" depth="quick"}
:::

## Rename letters, or cut off an end

**Picture it:** a secret code replaces each letter by a word. If the message had a structure, the coded one has it too: replace the letters already in the rules.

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

::::example{#ex-write-the-image view="row" level="easy" title="Write the image of a language" adds="one letter may turn into a whole string" depth="quick"}
$h(a) = 01$, $h(b) = 1$. What is $h(\{a^n b^n\})$?

:::step[Replace every letter, one at a time]{why="h of a string is h of each letter, joined together."}
`aabb` becomes `01 01 1 1`.
:::

:::answer
$\{(01)^n 1^n\}$: context-free, not regular.
:::

:::machine{#fig-ex-write-the-image spec="toc-08-ex-write-the-image" depth="quick"}
:::
::::

::::example{#ex-inverse-image view="row" level="medium" title="Read the homomorphism backwards" adds="put h into the condition and solve it" depth="quick"}
$h(0) = aa$, $h(1) = b$. Which strings $w$ have $h(w)$ in $\{a^n b^n\}$?

:::step{why="h(w) must have all a's first."}
So $w = 0^i 1^j$, and $h(w) = a^{2i} b^j$.
:::

:::step[Now use the condition of the language]{why="h doubles the 0's and keeps the number of 1's."}
$j = 2i$.
:::

:::answer
$\{0^n 1^{2n}\}$. The **inverse** image of a context-free language is always context-free.
:::
::::

::::example{#ex-quotient-at-least-one view="row" level="gate" title="Cut off at least one b" adds="one star more or less changes the border case" depth="quick"}
What is $L / R$ for $L = \{a^n b^n\}$ and $R = bb^*$?

:::step{why="Now the ending has at least one b."}
From $a^n b^n$ we cut $1, 2, \ldots, n$ b's. So $n \ge 1$, and fewer than $n$ b's are left.
:::

:::answer
$\{a^n b^k : k < n\}$. The string $a^n b^n$ itself is **not** in it, and $\varepsilon$ is not either.
:::

:::machine{#fig-ex-quotient-at-least-one spec="toc-08-ex-quotient-at-least-one" depth="quick"}
:::
::::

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

Next: [a machine that can write](lesson:turing-machine).
