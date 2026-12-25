---
id: is-it-context-free
subject: toc
chapter: context-free-or-not
title: "Is it context-free? The patterns"
order: 1
prerequisites: [pda, grammars]
pyq_topics: [toc/cfg, toc/pumping]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is worked out from the words of the question by _checks/toc/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg, toc/pumping); every key derived again in _checks/toc/ch08_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 2; Hopcroft, Motwani and Ullman, chapters 5 to 7."
updated: "2026-12-22"
---

A van has only a door at the back. You load the parcel for the first stop, then the one for the second. At the first stop the wrong parcel stands in front. Had you loaded them the other way round, everything would have been easy. The parcels are the same. Only the **order** decides.

:::why{#why-is-it-context-free}
- **The problem:** you see a language in set notation and must say whether one stack is enough for it.
- **The obvious way:** look for a grammar. If you find one, the answer is yes.
- **Where it hurts:** if you find none, you know nothing. Perhaps there is none, perhaps you did not look long enough.
- **The idea:** ask what has to be **compared**, and in which order it is needed again. What was stored last must be needed first. That can be seen at the exponents, without any grammar.
:::

:::viz{#story-van-viz spec="toc-08-story-van" mode="animate"}
:::

:::terms{#terms-is-it-context-free}
- **Block:** a run of equal letters, such as $a^m$.
- **To compare two blocks:** to check a condition on their lengths, such as “equally long”.
- **Nested:** one pair lies completely inside the other, as in `( [ ] )`.
- **Crossing:** the pairs overlap, as in `( [ ) ]`.
- **To balance:** to add for some letters and take away for others, until one number is left.
- **Linear:** the counts are only added and multiplied by fixed numbers, never by each other.
:::

:::world{#world-is-it-context-free}
- **HTML:** `<b><i>text</i></b>` is nested. In `<b><i>text</b></i>` the pairs cross, and that is an error.
- **Variables in a program:** “every name must be declared before it is used” asks for the same word twice. No grammar can check that, so a compiler keeps a table beside it.
- **Functions:** “as many arguments as parameters” is the same problem, and it too is checked after the grammar.
:::

**Where we are:** Chapter 7 built machines with one stack. This chapter shows where they end, first at sight, then with a proof.

## One stack, one job at a time

**Try it with the pile of plates:** for $a^nb^nc^n$ you lay down a plate for each a and take one away for each b. The pile is now empty, which is right. But the c's are still to come, and nothing says how many.

A context-free language is one that a PDA accepts: states, plus **one stack**. You can only see the top
of the stack. To compare with something deeper, you must first throw away what lies above it.

:::table{#families title="What must the stack compare?" depth="quick"}
| The language asks for | One stack? | Example |
|:--|:--|:--|
| one sum of counts to balance | yes | $i + k = j$ |
| pairs, nested or side by side | yes | $a^m b^n c^n d^m$ |
| pairs that cross | no | $a^m b^n c^m d^n$ |
| three counts tied together | no | $a^n b^n c^n$ |
| a word, then its reverse | yes | $ww^R$ |
| a word, then the same word | no | $ww$ |
| one letter, lengths in equal steps | yes, even regular | $a^{3n+2}$ |
| one letter, growing gaps | no | $a^{n^2}$ |
| a square or a product of counts | no | $a^n b^{n^2}$ |
:::

## One balance of counts

**Picture it:** a bank account. Some letters pay in, others take out. At the end you look at one number: is it zero, below or above?

**Spot it:** one equation or one inequality between the counts: $i + k = j$, $i \ne 2j$, $m < n$.

Move everything to one side: $i - j + k = 0$. Now it is a score. Each symbol adds or takes a fixed
amount, and the stack holds the score. Below zero, it holds marks of the other sign.

:::machine{#fig-balance spec="toc-08-one-counter" depth="quick"}
:::

**Rule:** one linear condition on the counts, with $=, \ne, <$ or $>$, is **always context-free**.

::::example{#ex-balance level="medium" title="A condition with a 2 in it" depth="quick"}
Is $\{0^i 1^j 2^k : j \le i + 2k\}$ context-free?

:::step{why="One side only: then every symbol has one fixed job."}
Write $i - j + 2k \ge 0$. A `0` adds 1, a `1` takes 1, a `2` adds 2.
:::

:::step{why="The states know which block is being read, so only the score needs the stack."}
At the end, accept when the score is not negative.
:::

:::answer
**Yes**, context-free. The order of the blocks does not matter for one balance.
:::
::::

:::trick{#trick-same-sign title="All signs the same: no stack at all" depth="quick"}
Move all counts to one side and the number to the other. If every count has the **same sign**, the language is even **regular**.

- **Works when:** the right side is a fixed number and the counts are only added: $2i + 3j \le 20$.
- **Fails when:** one sign differs. $i - j = 3$ also has a fixed number, but it needs the stack: not regular.
- **Example:** $\{a^i b^j c^k : i + j + k = 10\}$ has finitely many strings: regular.
:::

:::machine{#try-jobs spec="toc-08-try-stack-jobs" depth="quick"}
:::
::::example{#ex-more-twice view="row" level="easy" title="Two b’s for every a" adds="one a can be worth two pushes" depth="quick"}
Is $\{a^i b^j : j = 2i\}$ context-free? Is it regular?

:::step[Bring both counts to one side]{why="With everything on one side, the stack holds one number: the score."}
$2i - j = 0$. Each `a` adds 2, each `b` takes 1.
:::

:::step{why="A regular language would need only finitely many different scores."}
After $a^i$ the score is $2i$. It can be any even number, so finitely many states are not enough.
:::

:::answer
Context-free, **not regular**.
:::

:::machine{#fig-ex-more-twice spec="toc-08-ex-more-twice" depth="quick"}
:::
::::

::::example{#ex-more-against-two view="row" level="medium" title="One block against the other two" adds="two different letters may pop the same stack" depth="quick"}
Is $\{0^i 1^j 2^k : i > j + k\}$ context-free?

:::step{why="There is one inequality, although three counts are in it."}
Write $i - j - k > 0$.
:::

:::step{why="Pushing only happens in the first block."}
Push for every `0`. Pop for every `1` and every `2`. At the end something must be left.
:::

:::answer
**Yes**, and even deterministic: the PDA never has to guess.
:::

:::machine{#fig-ex-more-against-two spec="toc-08-ex-more-against-two" depth="quick"}
:::
::::

::::example{#ex-unequal-with-twos view="row" level="gate" title="“Not equal” in the middle of three blocks" adds="“not equal” is as easy as “equal”, and so is the complement" depth="quick"}
Is $\{a^i b^j c^k : 2i + k \ne 2j\}$ context-free? Is its complement context-free?

:::step{why="The sign ≠ does not change the work of the stack."}
The score is $2i - 2j + k$. Accept when it does not end at 0.
:::

:::step[The complement has two kinds of strings]{why="A string fails either by its order or by its counts."}
Either the blocks are out of order, which is regular, or $2i + k = 2j$, which is one balance.
:::

:::answer
**Both** are context-free. One signed counter decides them, so both are deterministic.
:::

:::machine{#fig-ex-unequal-with-twos spec="toc-08-ex-unequal-with-twos" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-32" view="row" title="Unequal outer blocks of 0s" tests="fig-balance" depth="quick"}
:::
:::pyq{id="cse-2010-cs-40" view="row" title="Four conditions on 0ⁱ1ʲ" tests="fig-balance,ex-balance" depth="quick"}
:::
:::pyq{id="it-2008-it-33" view="row" title="Two languages, one true statement" tests="fig-balance" depth="quick"}
:::
:::note{#note-it-2008 title="About this question" depth="quick"}
In the scanned IT 2008 paper the definition of $L_2$ cannot be read. We use $j = 2i$, as other published
copies do.
:::
:::pyq{id="cse-2004-cs-87" view="row" title="The class of aᵐbⁿcᵐ⁺ⁿ" tests="fig-balance,try-jobs" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q01" view="row" title="Which of these really need a stack?" depth="quick"}
:::

## Nested against crossing

**Picture it:** the van again. Join each loading with its unloading by an arc. If no two arcs cross, nobody has to move a parcel out of the way.

**Spot it:** two separate conditions on four blocks, such as $i = \ell$ and $j = k$.

Join every pair that must match with an arc. The stack closes the **latest** open arc first. So arcs may
nest, or stand side by side, but they may never cross.

:::machine{#fig-arcs spec="toc-08-nested-or-crossing" depth="quick"}
:::

**Rule:** no arcs cross: context-free. Two growing pairs cross: not context-free.

::::example{#ex-arcs level="gate" title="Split the middle block" depth="quick"}
Is $\{a^m b^{m+n} c^n\}$ context-free?

:::step{why="A sum in an exponent is two blocks written together. You may choose which part comes first."}
Write it as $a^m\, b^m\, b^n\, c^n$.
:::

:::step{why="The stack is empty again before the second pair begins."}
The arcs $a$ to $b$ and $b$ to $c$ stand side by side.
:::

:::answer
**Yes**, context-free: $a^m b^m$ followed by $b^n c^n$.
:::
::::

:::trick{#trick-brackets title="Write the pairs as brackets" depth="quick"}
Give each pair its own bracket: `(` for the first block, `)` for its partner. Properly closed brackets: context-free. `( [ ) ]`: not.

- **Works when:** each block belongs to one pair, and both pairs can grow without limit.
- **Fails when:** there is only **one** equation. $i + k = j + \ell$ is one balance: context-free, whatever arcs you draw.
- **Example:** $a^m b^n c^n d^m$ is `( [ ] )`: yes. $a^m b^n c^m d^n$ is `( [ ) ]`: no.
:::

:::trap{#trap-pairs title="Two conditions are not the problem" depth="quick"}
$m = n$ and $p = q$ on $a^m b^n c^p d^q$ is context-free: the pairs stand side by side. $m = p$ and
$n = q$ is not: they cross. Look at the **places**, not at the number of conditions.
:::

::::example{#ex-side-by-side view="row" level="easy" title="Two pairs, one after the other" adds="arcs side by side use the stack one after the other" depth="quick"}
Is $\{a^n b^n c^m d^m\}$ context-free?

:::step{why="The first pair is closed before the second one opens, so the stack is empty again."}
Draw one arc from a to b, and one from c to d.
:::

:::answer
**Yes.** It is $\{a^n b^n\}$ followed by $\{c^m d^m\}$.
:::

:::machine{#fig-ex-side-by-side spec="toc-08-ex-side-by-side" depth="quick"}
:::
::::

::::example{#ex-outer-pair-only view="row" level="medium" title="Only the outer blocks must match" adds="free blocks between a pair are simply read past" depth="quick"}
Is $\{a^i b^j c^k d^\ell : i = \ell\}$ context-free?

:::step{why="A free block needs no stack."}
Push the a's, read all b's and c's without touching the stack.
:::

:::step{why="The a's are still there, untouched."}
Pop one a for every d.
:::

:::answer
**Yes.** The length of what lies between a pair does not matter.
:::

:::machine{#fig-ex-outer-pair-only spec="toc-08-ex-outer-pair-only" depth="quick"}
:::
::::

::::example{#ex-chain-of-equals view="row" level="gate" title="Two arcs that share a block" adds="a block with two partners is as bad as a crossing" depth="quick"}
Is $\{a^i b^j c^k d^\ell : i = k \text{ and } k = \ell\}$ context-free?

:::step{why="The arcs do not cross, but one block has two partners."}
a to c, and c to d. The c's are needed twice.
:::

:::step[Put the free block to 0]{why="A regular filter without b keeps a context-free language context-free."}
With $j = 0$ the rest is $a^n c^n d^n$: three counts tied together.
:::

:::answer
**No.** Arcs may nest or stand side by side, but each block may have only one partner.
:::

:::machine{#fig-ex-chain-of-equals spec="toc-08-ex-chain-of-equals" depth="quick"}
:::
::::

::::example{#ex-crossing-or view="row" level="gate" title="Crossing pairs joined by “or”" adds="“or” lets the PDA guess and check one pair only" depth="quick"}
Is $\{a^i b^j c^k d^\ell : i = k \text{ or } j = \ell\}$ context-free?

:::step{why="“Or” is a union."}
Split it: strings with $i = k$, together with strings with $j = \ell$.
:::

:::step{why="Each half has one arc only."}
Guess at the start which condition to check. Ignore the other two blocks.
:::

:::answer
**Yes.** With “and” the same two pairs would cross, and the answer would be no.
:::

:::machine{#fig-ex-crossing-or spec="toc-08-ex-crossing-or" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-38" view="row" title="Which conditions keep aⁱbʲcᵏdˡ context-free?" tests="fig-arcs,trap-pairs" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-41" view="row" title="w, x and their reverses in four orders" tests="fig-arcs" depth="quick"}
:::
:::pyq{id="cse-2019-cs-31" view="row" title="Pick the one that is not context-free" tests="fig-arcs" depth="quick"}
:::
:::pyq{id="cse-2018-cs-35" view="row" title="Four conditions on four blocks" tests="trap-pairs,fig-balance" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-32" view="row" title="aᵐbⁿaⁿbᵐ against aᵐbⁿaᵐbⁿ" tests="fig-arcs" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q02" view="row" title="Arcs with weights 2 and 3" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q03" view="row" title="A counted pair around a reversed word" depth="quick"}
:::

## Three counts at once

**Picture it:** you check a delivery with a pile of vouchers, one for each chair. For each cushion you hand one in. All fits, but now the pile is gone, and the lamps still have to be checked.

**Spot it:** one letter, usually $n$, ties three blocks together: $a^n b^n c^n$, $a^n b^n c^{2n}$.

To compare a's with b's, the stack must pop the a's. When the c's arrive, the number is gone. Choose any
pair below: a wrong string always gets through.

:::machine{#fig-three spec="toc-08-three-counts" depth="quick"}
:::

**Rule:** three growing counts fixed by one number: not context-free. A **sum** such as $c^{m+n}$ is
only one balance: context-free.

::::example{#ex-three level="gate" title="A third condition that costs nothing" depth="quick"}
Is $\{a^i b^j c^k : i = j \text{ and } k \le 5\}$ context-free?

:::step{why="The stack has only one real comparison to make."}
The stack checks $i = j$ and is empty when the c's begin.
:::

:::step{why="A count with a fixed limit fits in the states."}
Six states count the c's from 0 to 5. The stack is not needed.
:::

:::answer
**Yes**, context-free. Only counts that can grow without limit fight for the stack.
:::
::::

:::trick{#trick-zero title="Set one count to 0" depth="quick"}
Drop one block. If what is left is **not** context-free, the whole language is not either.

- **Works when:** the rest is a known bad pattern. Dropping a block is a filter with a regular language, so it is allowed.
- **Fails when:** the rest is harmless. $a^n b^n c^n$ with $n = 0$ is only $\varepsilon$. That proves nothing: the language is still not context-free.
- **Example:** $a^n b^n c^n d^q$ with $q \ne n$: put $q = 0$ and $a^n b^n c^n$ with $n \ge 1$ is left. Not context-free.
:::

::::example{#ex-third-is-free view="row" level="easy" title="The third block is free" adds="three blocks are not three counts" depth="quick"}
Is $\{a^n b^n c^m\}$ context-free?

:::step{why="Three blocks are not yet three counts."}
Only a and b are tied. $m$ appears once, so the c's are free.
:::

:::answer
**Yes**: $a^n b^n$ followed by $c^*$.
:::

:::machine{#fig-ex-third-is-free spec="toc-08-ex-third-is-free" depth="quick"}
:::
::::

::::example{#ex-bounded-n view="row" level="medium" title="aⁿbⁿcⁿ with a limit" adds="a limit on n makes any pattern finite" depth="quick"}
Is $\{a^n b^n c^n : n \le 1000\}$ context-free?

:::step[Look at how many strings there are]{why="A limit on n is a limit on the number of strings."}
One string for each $n$ from 0 to 1000: that is 1001 strings.
:::

:::step{why="A finite language is always regular."}
A very large DFA can simply list them.
:::

:::answer
**Yes**, and even **regular**. The pattern only hurts when $n$ has no limit.
:::
::::

::::example{#ex-double-middle view="row" level="gate" title="A fixed ratio does not help" adds="the same n in two pairs is a third count" depth="quick"}
Is $\{a^n b^{2n} c^n\}$ context-free? It looks like $a^n b^n$ followed by $b^n c^n$.

:::step[Compare with the case that works]{why="With two different numbers, the first pair is finished before the second one starts."}
$a^m b^{m+n} c^n$ splits into two independent pairs. Here both parts of the b's must use the **same** $n$.
:::

:::step{why="One number controls three growing blocks."}
Whatever window you pump, at least one block keeps its old length.
:::

:::answer
**No.** $a^m b^m b^n c^n$ is context-free, but asking for $m = n$ is a third count.
:::

:::machine{#fig-ex-double-middle spec="toc-08-ex-double-middle" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-35" view="row" title="aᵐbᵐcᵐ⁺ⁿ against aᵐbⁿcᵐ⁺ⁿ" tests="fig-three,fig-balance" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-43" view="row" title="A sum against a fixed ratio" tests="fig-three" depth="quick"}
:::
:::pyq{id="cse-2011-cs-26" view="row" title="Three languages, one false statement" tests="fig-three" depth="quick"}
:::
:::pyq{id="cse-2006-cs-19" view="row" title="Exponents built from n + m" tests="fig-three,ex-arcs" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q04" view="row" title="Inequalities on three counts" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q05" view="row" title="Count the context-free ones" depth="quick"}
:::

## Copy, reverse and “not a copy”

**Picture it:** you lay down cards 1, 2, 3 and want to compare them with a second row 1, 2, 3. On top lies the 3, but you need the 1.

**Spot it:** $ww$, $ww^R$, or $x \ne y$ with $\lvert x\rvert = \lvert y\rvert$.

A stack returns the **last** symbol first. That is right for a reverse and wrong for a copy. To show that
a string is *not* a copy, one wrong place is enough, so the PDA guesses that place.

:::machine{#fig-copy spec="toc-08-copy-or-reverse" depth="quick"}
:::

**Rule:** $ww^R$ is context-free. $ww$ is not. The **complement** of $ww$ is context-free.

::::example{#ex-copy level="gate" title="Copies of a one-letter word" depth="quick"}
Is $\{ww : w \in a^*\}$ context-free?

:::step[Write the strings out]{why="With one letter, only the length of a word is left."}
$w = a^n$ gives $ww = a^{2n}$: every even length, and nothing else.
:::

:::answer
**Yes**, and it is even **regular**. With one letter there is no order to remember.
:::
::::

:::proof{#why-not-copy of="“not a copy” is context-free" depth="deep"}
Strings of odd length are never copies, and they form a regular language. Take a string of even length
$2n$ whose halves differ at place $i$. Let $s$ and $t$ be the symbols at places $i$ and $n + i$, so $s \ne t$.

Before $s$ there are $i - 1$ symbols, after $t$ there are $n - i$, and between them $n - 1$. Since
$n - 1 = (i - 1) + (n - i)$, cut the middle after $i - 1$ symbols.

The string is now $P\,Q$. $P$ has $s$ exactly in its middle, with $i - 1$ symbols on each side. $Q$ has $t$ in
its middle, with $n - i$ on each side.

So the even strings that are not copies are $AB \cup BA$, where $A \to cAc \mid a$ and $B \to cBc \mid b$ for all
symbols $c$. In the other direction, any such $PQ$ has different symbols at places $i$ and $n + i$.
:::

:::trick{#trick-swallow title="Make w one symbol, let x swallow the rest" depth="quick"}
When a free $x$ stands inside, give it all symbols of $w$ except the outermost one. Often only the ends are left to compare.

- **Works when:** the symbols you hand over touch $x$ on both sides, as in $w x w^R$.
- **Fails when:** the second $w$ is not reversed. $w x w$ contains `abbab`, whose first and last symbols differ. It is not regular.
- **Example:** $\{w x w^R : w, x \in \{a,b\}^+\}$ is “first symbol = last symbol, length at least 3”: regular.
:::

::::example{#ex-odd-palindromes view="row" level="easy" title="Palindromes of every length" adds="the middle of a palindrome may be one symbol" depth="quick"}
Is the set of **all** palindromes over $\{a, b\}$ context-free?

:::step{why="The first symbol must equal the last one, and so on inwards."}
$S \to aSa \mid bSb$ writes both ends together.
:::

:::step{why="The middle may be empty or one symbol."}
Add $S \to a \mid b \mid \varepsilon$.
:::

:::answer
**Yes.** One grammar covers even and odd lengths.
:::

:::machine{#fig-ex-odd-palindromes spec="toc-08-ex-odd-palindromes" depth="quick"}
:::
::::

::::example{#ex-short-copies view="row" level="medium" title="Copies of a word of length 3" adds="a copy of fixed length needs no queue" depth="quick"}
Is $\{ww : w \in \{a,b\}^*,\ \lvert w\rvert = 3\}$ context-free?

:::step[Count the strings before you use a pattern]{why="A fixed length leaves only finitely many words."}
There are $2^3 = 8$ words $w$, so 8 strings $ww$.
:::

:::answer
**Yes**, finite and so regular. The copy needs a queue only when $w$ can grow.
:::

:::machine{#fig-ex-short-copies spec="toc-08-ex-short-copies" depth="quick"}
:::
::::

::::example{#ex-three-mirrors view="row" level="gate" title="A word, its reverse, and the word again" adds="a stack is empty after one comparison" depth="quick"}
Is $\{w\,w^R\,w : w \in \{0,1\}^*\}$ context-free?

:::step{why="Each neighbouring pair is a palindrome, but the middle part is used twice."}
After $w w^R$ is checked the stack is empty. Nothing is left to compare the last $w$ with.
:::

:::step[Confirm it with one string]{why="The four blocks have p or 2p symbols, so a window of length p never reaches three of them."}
Take $w = 0^p1^p$, so $s = 0^p\,1^{2p}\,0^{2p}\,1^p$. A short window changes at most two neighbouring blocks, and the ratio $1 : 2 : 2 : 1$ breaks.
:::

:::answer
**No.** It is the word version of three counts.
:::
::::

:::pyq{id="cse-2022-cs-38" view="row" title="ww, aⁿbⁿcᵐ and aᵐbⁿcⁿ: what is false?" tests="fig-copy,fig-three" depth="quick"}
:::
:::pyq{id="cse-2020-cs-32" view="row" title="wxyx, and halves that differ" tests="fig-copy,why-not-copy" depth="quick"}
:::
:::pyq{id="cse-1994-a-18" view="row" title="What can a grammar not check?" tests="fig-copy" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q06" view="row" title="With a marker in the middle" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q07" view="row" title="wxwᴿ against wwᴿx" depth="quick"}
:::

## One letter: look at the lengths

**Picture it:** a person walks and leaves footprints on a long beach. After a while every step is equally long. Somebody whose steps get longer and longer cannot be this walker.

**Spot it:** $a^p$ with $p$ prime, $a^{n^2}$, $a^{2^n}$.

With one letter, a string is only its length. A repeated piece adds the same step again and again. If the
gaps between accepted lengths keep growing, every fixed step sooner or later lands in a gap.

:::machine{#fig-lengths spec="toc-08-lengths" depth="quick"}
:::

**Rule:** accepted lengths must settle into equal steps. Primes, squares and powers of 2 never do.

::::example{#ex-lengths level="gate" title="Lengths that are not prime" depth="quick"}
Is $\{a^{ij} : i, j \ge 2\}$ context-free?

:::step{why="Every product of two numbers from 2 up is composite, and every composite is such a product."}
The lengths are exactly the composite numbers 4, 6, 8, 9, 10, …
:::

:::step{why="With one letter, context-free means regular, and regular languages may be complemented."}
If this were context-free, the primes together with 0 and 1 would be regular. They are not.
:::

:::answer
**No**, not context-free.
:::
::::

:::trick{#trick-star title="One letter under a star is always regular" depth="quick"}
See a star around a one-letter language? Answer **regular**, whatever the lengths inside are.

- **Works when:** there is one letter only and the star is outside: sums of lengths settle into equal steps.
- **Fails when:** there are two letters. $\{a^n b^n\}^*$ is not regular. Without the star, $a^p$ for primes $p$ is not even context-free.
- **Example:** $\{a^p : p \text{ prime}\}^*$ has every length except 1, because sums of 2s and 3s reach all of them.
:::

:::trap{#trap-one-letter title="“Context-free but not regular” over one letter" depth="quick"}
Over a **one-letter** alphabet, every context-free language is regular. So an option that says
“context-free but not regular” about $a^{\ldots}$ is always wrong.
:::

:::proof{#why-one-letter of="one letter: context-free means regular" depth="deep"}
Use the [pumping lemma](lesson:cfl-pumping) with length $p$. Take a string $a^n$ in $L$ with $n \ge p$. The pieces
$v$ and $y$ together have a length $k$ with $1 \le k \le p$, and $a^{n + tk}$ is in $L$ for every $t \ge 0$.

Let $K = p!$. Every such $k$ divides $K$, so $a^{n + tK}$ is in $L$ for every $t \ge 0$. Now look at each remainder
modulo $K$. From its first accepted length that is at least $p$, every later length with that remainder is
accepted.

So $L$ is a finite set together with at most $K$ sequences of equal step $K$. That is regular.
:::

::::example{#ex-equal-steps view="row" level="easy" title="Lengths 2, 5, 8, 11, …" adds="a constant gap means a cycle of states" depth="quick"}
Is $\{a^{3n+2} : n \ge 0\}$ regular?

:::step[Look at the gaps between the lengths]{why="With one letter, only the length matters."}
Every gap is 3, so a cycle of 3 states counts the remainder.
:::

:::answer
**Yes**, regular, and so context-free.
:::

:::machine{#fig-ex-equal-steps spec="toc-08-ex-equal-steps" depth="quick"}
:::
::::

::::example{#ex-powers-of-two view="row" level="medium" title="Lengths 1, 2, 4, 8, …" adds="growing gaps beat every fixed step" depth="quick"}
Is $\{a^{2^n} : n \ge 0\}$ context-free?

:::step[Look at the gaps]{why="With one letter, only the length matters."}
They are 1, 2, 4, 8, … and grow without limit.
:::

:::step{why="Pumping adds a step of at most p."}
From a large power $2^n > p$, one step lands before $2^{n+1}$: in the gap.
:::

:::answer
**No**, neither regular nor context-free.
:::

:::machine{#fig-ex-powers-of-two spec="toc-08-ex-powers-of-two" depth="quick"}
:::
::::

::::example{#ex-square-plus-free view="row" level="gate" title="A square plus something free" adds="a free summand can hide the square" depth="quick"}
Is $\{a^{n^2 + m} : n, m \ge 0\}$ context-free?

:::step[Before you say “square, so no”, try the smallest n]{why="You may choose n and m, so the easiest n already gives strings of the language."}
With $n = 0$ the length is $m$, and $m$ is any number.
:::

:::answer
**Yes**, it is $a^*$: regular. The free $m$ fills every gap.
:::
::::

:::pyq{id="cse-2017-2-cs-40" view="row" title="Four languages, four claims" tests="fig-lengths,trap-one-letter,fig-three" depth="quick"}
:::
:::pyq{id="cse-2008-cs-9" view="row" title="Prime lengths" tests="fig-lengths,trap-one-letter" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q08" view="row" title="Four sets of lengths" depth="quick"}
:::
:::practice{id="nx-toc-08-01-q09" view="row" title="Context-free but not regular?" depth="quick"}
:::

## A square, a power or a product of counts

**Picture it:** a straight road over a map. If the allowed places lie on a curve, the road touches it and leaves it again.

**Spot it:** counts are multiplied or raised: $j = i^2$, $j = 2^i$, $k = i \cdot j$.

Pumping adds the same few symbols again and again. In a picture of all pairs $(i, j)$, that is one jump repeated along
a **straight line**. A curve cannot hold such a line.

:::machine{#fig-curve spec="toc-08-straight-or-curved" depth="quick"}
:::

**Rule:** a square, a power or a product that ties growing counts together: not context-free.

::::example{#ex-product level="gate" title="A product that is not one" depth="quick"}
Is $\{a^m b^n : m \cdot n \text{ is even}\}$ context-free?

:::step[Say the condition without the multiplication]{why="One even factor is enough to make a product even."}
$m \cdot n$ is even exactly when $m$ is even **or** $n$ is even.
:::

:::answer
**Yes**, and it is even **regular**. Four states remember both remainders.
:::
::::

:::trick{#trick-fake-product title="Is the product real?" depth="quick"}
Ask what the product is compared with. A fixed number or a remainder leaves only finitely many cases: **regular**.

- **Works when:** the other side is fixed: $ij = 12$, $ij$ is even, $ij \le 5$.
- **Fails when:** the other side is a count that grows. $a^i b^j c^{ij}$ is not context-free.
- **Example:** $\{a^i b^j : ij = 12\}$ has six strings, one for each way to write 12 as a product.
:::

:::proof{#why-curve of="aⁿ with n² b’s is not context-free" depth="deep"}
Let $L = \{a^i b^{i^2}\}$ and take a long string of $L$. Pumping $v$ and $y$ stays in $L$, so neither piece mixes the two
letters. Together they add $x$ a's and $y$ b's each time, with $x + y \ge 1$.

So all pairs $(i + tx,\; i^2 + ty)$ for $t = 0, 1, 2, \ldots$ satisfy the condition. They are infinitely many points on one
straight line. But a line meets the curve $j = i^2$ in at most two points. Contradiction.
:::

::::example{#ex-straight-line view="row" level="easy" title="A straight line on the grid" adds="one repeating jump gives the grammar rule" depth="quick"}
Which jump keeps $\{a^i b^j : j = 2i\}$ going for ever?

:::step{why="One more a needs two more b's."}
The jump is 1 a and 2 b's: from $(0,0)$ to $(1,2)$, $(2,4)$, $(3,6)$ and on.
:::

:::answer
Add `a` in front and `bb` behind: $S \to aSbb \mid \varepsilon$. Context-free.
:::

:::machine{#fig-ex-straight-line spec="toc-08-ex-straight-line" depth="quick"}
:::
::::

::::example{#ex-between-two-lines view="row" level="medium" title="Between two straight lines" adds="a choice of two rules fills the space between two lines" depth="quick"}
Is $\{a^i b^j : i \le j \le 2i\}$ context-free?

:::step{why="Two conditions, but both speak about the same pair of blocks."}
Each a may be paid with one b or with two b's.
:::

:::step[Write exactly that as rules]{why="Every number from i to 2i is a sum of i ones and twos."}
$S \to aSb \mid aSbb \mid \varepsilon$.
:::

:::answer
**Yes.** Two inequalities are fine when one pairing satisfies both.
:::

:::machine{#fig-ex-between-two-lines spec="toc-08-ex-between-two-lines" depth="quick"}
:::
::::

::::example{#ex-false-square view="row" level="gate" title="Two squares that cancel" adds="simplify the condition before you judge it" depth="quick"}
Which are context-free: $L_1 = \{a^i b^j : i^2 = j^2\}$ and $L_2 = \{a^i b^j : j = 2^i\}$?

:::step{why="Counts are never negative, so the squares can be removed."}
$i^2 = j^2$ is the same as $i = j$. So $L_1 = \{a^n b^n\}$.
:::

:::step{why="This one cannot be simplified."}
$j = 2^i$ is a curve, and equal jumps leave it.
:::

:::answer
Only $L_1$.
:::

:::machine{#fig-ex-false-square spec="toc-08-ex-false-square" depth="quick"}
:::
::::

:::practice{id="nx-toc-08-01-q10" view="row" title="Real products and false ones" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One equation or inequality between counts: context-free, in any order of blocks.
- Draw the arcs. Nested or side by side: yes. Crossing: no.
- One number tying three growing blocks: no. A sum such as $m + n$ is only one balance.
- $ww^R$ yes, $ww$ no, “not $ww$” yes.
- A count with a fixed limit goes into the states and costs nothing.
- One letter: context-free means regular. Growing gaps mean neither.
- A square, power or product of growing counts: no. First check that the product is real.
:::

Next: [prove it is not, with the pumping lemma](lesson:cfl-pumping).
