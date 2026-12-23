---
id: set-identities
subject: dm
chapter: sets-and-proofs
title: Simplify and compare set expressions
order: 2
prerequisites: [sets]
pyq_topics: [dm/sets]
est_minutes: 40
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every identity is tried on all 256 fillings of the regions in _checks/dm/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (dm/sets); every key derived again in _checks/dm/ch03_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 2."
updated: "2026-12-23"
---

Three sets cut the world into only eight regions. So every expression with three sets is a choice of
regions, and nothing more. Once you see that, no identity has to be learned by heart: you shade, or
you try one element.

## Simplify with regions

**Spot it:** a long expression with ∪, ∩, − and complements, and “is equal to”.

Shade from the innermost bracket outwards. When the last bracket is done, look at the shading and
write it in the shortest way.

:::machine{#fig-shade spec="dm-03-shade" depth="quick"}
:::

A difference is an intersection in disguise: $A - B = A \cap \overline{B}$. And a complement turns the
signs round (De Morgan): $\overline{A \cup B} = \overline{A} \cap \overline{B}$ and
$\overline{A \cap B} = \overline{A} \cup \overline{B}$.

:::trick{#trick-extreme title="Make one set empty, or everything" depth="quick"}
Put ∅ or the whole universe U in place of one set. The expression shrinks at once. Strike out every option that gives something else.

- **Works when:** you compare options with a given expression.
- **Fails when:** two options agree there. With $C = \varnothing$, both $A - C$ and $A \cup C$ become A. Then try U, or empty another set.
- **Example:** $(A \cup B) - A$ with $A = \varnothing$ gives B. So “A” and “∅” are out.
:::

::::example{#ex-shade level="medium" title="A difference inside a difference" depth="quick"}
Write $A - (B - C)$ without a bracket after the minus sign.

:::step{why="B − C holds what is in B and not in C. Taking it away leaves the rest of A."}
An element of A stays if it is **not in B**, or if it is **in C**.
:::

:::answer
$A - (B - C) = (A - B) \cup (A \cap C)$. Choose it in the figure: three regions of A stay.
:::
::::

::::example{#ex-absorb view="row" level="easy" title="The smaller set changes nothing" adds="a set next to a part of itself: ∪ gives the larger, ∩ the smaller" depth="quick"}
Simplify $A \cup (A \cap B)$ and $A \cap (A \cup B)$.

:::machine{#fig-absorb spec="dm-03-ex-absorb" depth="quick"}
:::

:::step{why="A ∩ B lies inside A, and A lies inside A ∪ B."}
Joining a part of A adds nothing. Cutting with something larger than A removes nothing.
:::

:::answer
Both are **A**. This is called absorption.
:::
::::

::::example{#ex-twice view="row" level="medium" title="Subtract twice" adds="taking away what is not shared leaves what is shared" depth="quick"}
Simplify $A - (A - B)$.

:::step{why="A − B is the part of A outside B."}
Take that part away from A, and only the part **inside** B is left.
:::

:::answer
$A - (A - B) = A \cap B$. So intersection can be written with − alone.
:::

:::machine{#fig-twice spec="dm-03-ex-twice" depth="quick"}
:::
::::

::::example{#ex-ring view="row" level="gate" title="Three differences in a ring" adds="find the few regions that are missing instead of the many that are kept" depth="quick"}
Simplify $(A - B) \cup (B - C) \cup (C - A) \cup (A \cap B \cap C)$.

:::machine{#fig-ring spec="dm-03-ex-ring" depth="quick"}
:::

:::step{why="If x is in some of the sets but not in all, then going round A, B, C, A there is a set with x followed by one without."}
So the three differences cover everything except “in all three” and “in none”.
:::

:::answer
$A \cup B \cup C$. The last part fills the middle.
:::
::::

:::pyq{id="cse-2008-cs-2" view="row" title="Three sets and two complements" tests="trick-extreme" depth="quick"}
:::
:::pyq{id="cse-1996-a-1" view="row" title="Two differences and the middle" tests="ex-ring" depth="quick"}
:::
:::practice{id="nx-dm-03-02-q01" view="row" title="Two complements inside" depth="quick"}
:::
:::practice{id="nx-dm-03-02-q02" view="row" title="Which one is not A − B?" depth="quick"}
:::

## Are X and Y equal?

**Spot it:** two expressions, and options such as $X = Y$, $X \subset Y$, $Y \subset X$.

Shade both on **one** picture. In a region with one letter alone, an element would be in one set and
not in the other.

:::machine{#fig-equal spec="dm-03-equal" depth="quick"}
:::

**Rule:** no region with one letter alone means $X = Y$. If only Y stands alone somewhere, then
$X \subseteq Y$ always, and the two can differ. If both do, neither contains the other in general.

:::trap{#trap-minus title="Minus has no freedom" depth="quick"}
$A - B$ is not $B - A$, and $(A - B) - C$ is not $A - (B - C)$. Never move brackets across a minus sign.
:::

:::trick{#trick-element title="Drop one element into a region" depth="quick"}
Pick a region, such as “in A and C, not in B”. Is the element in the left side? In the right side? If the answers differ, the claim is dead.

- **Works when:** the claim is about all sets A, B, C.
- **Fails when:** a condition closes the region. Given $A \subseteq B$, nothing is in A and outside B.
- **Example:** $(A - B) - C$ against $A - (B - C)$: an element of A and C only is in the second alone.
:::

::::example{#ex-equal level="medium" title="Where the bracket stands" depth="quick"}
Compare $X = (A \cup B) - C$ and $Y = A \cup (B - C)$.

:::step{why="Outside C both sides are A ∪ B. So only elements of C can make a difference."}
Inside C, X keeps nothing. Y keeps every element of A.
:::

:::answer
$X \subseteq Y$. They are equal exactly when $A \cap C = \varnothing$.
:::
::::

::::example{#ex-swap view="row" level="easy" title="Swap the two sides of a minus" adds="two sets that never share an element are equal only when both are empty" depth="quick"}
When is $A - B = B - A$?

:::machine{#fig-swap spec="dm-03-ex-swap" depth="quick"}
:::

:::step{why="The first side lies outside B, the second inside B."}
The two can only be equal if both are empty.
:::

:::answer
Exactly when $A = B$.
:::
::::

::::example{#ex-spread view="row" level="medium" title="Does the outer sign go inside?" adds="∩ spreads over −, ∪ does not" depth="quick"}
Which is always true: $A \cap (B - C) = (A \cap B) - (A \cap C)$ or the same with ∪ in place of ∩?

:::machine{#fig-spread spec="dm-03-ex-spread" depth="quick"}
:::

:::step{why="Try an element that is in A alone."}
With ∩ it is on neither side. With ∪ it is in $A \cup (B - C)$, but the right side takes all of A away.
:::

:::answer
Only the one with **∩**.
:::
::::

::::example{#ex-demorgan view="row" level="gate" title="Take away a union" adds="under a minus sign ∪ becomes ∩" depth="quick"}
Is $A - (B \cup C)$ equal to $(A - B) \cup (A - C)$?

:::step{why="An element of A must avoid both B and C. “Both” is an intersection."}
An element of A and B only is on the right side, through $A - C$. It is not on the left side.
:::

:::answer
**No.** The correct form is $A - (B \cup C) = (A - B) \cap (A - C)$.
:::

:::machine{#fig-demorgan spec="dm-03-ex-demorgan" depth="quick"}
:::
::::

::::example{#ex-cancel view="row" level="gate" title="Cancel A on both sides" adds="∪ alone or ∩ alone does not cancel, both together do" depth="quick"}
Suppose $A \cup B = A \cup C$ and $A \cap B = A \cap C$. Must $B = C$?

:::step{why="Look at an element of B, first when it is in A, then when it is not."}
In A: it is in $A \cap B = A \cap C$, so in C. Not in A: it is in $A \cup B = A \cup C$, so again in C.
:::

:::answer
**Yes**: $B \subseteq C$, and $C \subseteq B$ in the same way. One equation alone is not enough: with $A = U$ the first one holds for all B and C.
:::
::::

Shade one yourself.

:::machine{#fig-pick spec="dm-03-try-pick" depth="quick"}
:::

:::pyq{id="cse-2006-cs-22" view="row" title="E, F and G with four minus signs" tests="fig-equal,trick-element" depth="quick"}
:::
:::pyq{id="cse-2005-cs-8" view="row" title="Take C away early or late" tests="ex-spread" depth="quick"}
:::
:::practice{id="nx-dm-03-02-q03" view="row" title="One bracket moved" depth="quick"}
:::

## Symmetric difference and bit vectors

**Spot it:** ⊕ or Δ between sets, “in exactly one of them”, or a set stored as an array of bits.

$A \oplus B$ holds what is in **exactly one** of the two. Written as rows of bits, it is addition
without carry.

:::machine{#fig-bits spec="dm-03-bits" depth="quick"}
:::

**Rule:** $A \oplus A = \varnothing$, $A \oplus \varnothing = A$, and order and brackets do not matter.
Of a longer chain, exactly the elements in an **odd** number of the sets stay.

:::trick{#trick-cancel title="Strike out pairs" depth="quick"}
In a chain of ⊕, two equal sets cancel, wherever they stand. To move a set to the other side of an equation, add it there.

- **Works when:** every sign in the chain is ⊕.
- **Fails when:** a ∪ stands between them. $A \cup (B \oplus B) = A$, but $(A \cup B) \oplus B = A - B$: nothing cancels across a ∪.
- **Example:** $A \oplus B \oplus C \oplus A \oplus C = B$.
:::

::::example{#ex-same level="medium" title="Cancel the same set" depth="quick"}
Suppose $A \oplus B = A \oplus C$. Must $B = C$?

:::step{why="Adding A to both sides keeps them equal, and A ⊕ A is empty."}
$A \oplus A \oplus B = A \oplus A \oplus C$, so $\varnothing \oplus B = \varnothing \oplus C$.
:::

:::answer
**Yes**, always. With ∪ or ∩ in place of ⊕ this fails.
:::
::::

::::example{#ex-self view="row" level="easy" title="With itself, with nothing, with all" adds="the three special partners of ⊕" depth="quick"}
Find $A \oplus A$, $A \oplus \varnothing$ and $A \oplus U$.

:::machine{#fig-self spec="dm-03-ex-self" depth="quick"}
:::

:::step{why="Equal bits give 0, different bits give 1. U is a row of 1s."}
Adding 0 changes no bit. Adding 1 changes every bit.
:::

:::answer
$\varnothing$, $A$ and $\overline{A}$.
:::
::::

::::example{#ex-three view="row" level="medium" title="Three sets in a chain" adds="the middle region survives in a chain of three" depth="quick"}
Which elements are in $A \oplus B \oplus C$?

:::step{why="Do the first bracket, then compare with C."}
In A ⊕ B: exactly one of A, B. Then exactly one of “in A ⊕ B” and “in C”.
:::

:::answer
Those in exactly **one** of the sets, and those in **all three**. An odd number each time.
:::

:::machine{#fig-three spec="dm-03-ex-three" depth="quick"}
:::
::::

::::example{#ex-solve view="row" level="gate" title="Find the unknown set" adds="an equation with ⊕ always has exactly one solution" depth="quick"}
$A = \{0, 1, 3\}$ and $A \oplus X = \{1, 2, 3\}$. Find X.

:::machine{#fig-solve spec="dm-03-ex-solve" depth="quick"}
:::

:::step{why="Add A to both sides. On the left A cancels."}
$X = \{0, 1, 3\} \oplus \{1, 2, 3\}$
:::

:::answer
$X = \{0, 2\}$.
:::
::::

::::example{#ex-size view="row" level="gate" title="How large is A ⊕ B?" adds="the shared part is counted twice, so it goes out twice" depth="quick"}
$|A| = 12$, $|B| = 9$ and $|A \cap B| = 4$. Find $|A \oplus B|$.

:::step{why="The shared elements are in both numbers, and none of them may stay."}
$12 - 4 = 8$ only in A, and $9 - 4 = 5$ only in B.
:::

:::answer
$8 + 5 = 13$. In one line: $|A| + |B| - 2|A \cap B|$.
:::
::::

:::pyq{id="cse-2006-cs-50" view="row" title="A loop over two bit arrays" tests="fig-bits" depth="quick"}
:::
:::pyq{id="it-2006-cs-23" view="row" title="Which law spreads?" tests="ex-spread,trick-extreme" depth="quick"}
:::
:::practice{id="nx-dm-03-02-q04" view="row" title="A chain with repeats" depth="quick"}
:::

## Claims about all subsets

**Spot it:** options that begin with $\forall X$ or $\exists X, Y$, where X and Y are subsets of a small set.

“For all” is refused by **one** bad pair. “For some” is proved by **one** good pair. So look at a
few extreme sets first.

:::machine{#fig-claims spec="dm-03-claims" depth="quick"}
:::

:::trick{#trick-try title="Try ∅, S, and two single elements" depth="quick"}
Test every “for all” with $X = \varnothing$, with $X = S$, and with $X = \{1\}$, $Y = \{2\}$. Most false laws break on one of them.

- **Works when:** you want to refute a law, or strike out options.
- **Fails when:** the law survives them. $|X| \ne 2$ is true for ∅, for a large S and for single elements, yet it is no law. Then shade regions.
- **Example:** $X - Y = Y - X$: take $\varnothing$ and $\{1\}$.
:::

:::trick{#trick-overlap title="The smallest possible overlap" depth="quick"}
Two subsets of S with sizes $a$ and $b$ share at least $a + b - |S|$ elements.

- **Works when:** that number is positive. Then disjoint sets of these sizes do not exist.
- **Fails when:** it is negative or 0. Then the overlap can be 0, not a negative number.
- **Example:** sizes 5 and 4 in a set of 7: at least 2 common elements.
:::

::::example{#ex-fit level="medium" title="Do they fit side by side?" depth="quick"}
S has 5 elements. Are there $X, Y \subseteq S$ with $|X| = |Y| = 3$ and $X \cap Y = \varnothing$?

:::step{why="Disjoint sets need room for all their elements."}
$3 + 3 = 6$ different elements, but S has only 5.
:::

:::answer
**No.** At least $3 + 3 - 5 = 1$ element is shared.
:::
::::

::::example{#ex-inside view="row" level="easy" title="Larger or smaller than X?" adds="∩ shrinks, ∪ grows, and equality is a special case" depth="quick"}
Which holds for all X and Y: $X \cap Y \subseteq X$ or $X \subseteq X \cap Y$?

:::machine{#fig-inside spec="dm-03-ex-inside" depth="quick"}
:::

:::step{why="Try Y = ∅."}
$X \cap \varnothing = \varnothing$. It lies in X, but X does not lie in it.
:::

:::answer
Only the first. The second holds exactly when $X \subseteq Y$.
:::
::::

::::example{#ex-less view="row" level="medium" title="Subtract the sizes?" adds="the same formula is false for all and true for some" depth="quick"}
Is $|X - Y| = |X| - |Y|$ true for all X and Y? For some?

:::machine{#fig-less spec="dm-03-ex-less" depth="quick"}
:::

:::step{why="Only the part of Y inside X is taken away."}
$X = \varnothing$ and $Y = \{1\}$ give 0 and −1.
:::

:::answer
Not for all, but for some: exactly when $Y \subseteq X$. Always true is $|X - Y| = |X| - |X \cap Y|$.
:::
::::

::::example{#ex-sum view="row" level="gate" title="Which size law always holds?" adds="count how often one element is counted on each side" depth="quick"}
Which holds for all X and Y: $|X \cup Y| + |X \cap Y| = |X| + |Y|$, or $|X \oplus Y| = |X| + |Y|$?

:::step{why="Follow one element. If both sides count it equally often, wherever it stands, the law holds."}
In both sets: 2 and 2 in the first law, but 0 and 2 in the second. In one set: 1 on every side.
:::

:::answer
The **first**. The second holds only for disjoint sets.
:::

:::machine{#fig-sum spec="dm-03-ex-sum" depth="quick"}
:::
::::

:::pyq{id="cse-2015-3-cs-23" view="row" title="Four claims about six elements" tests="trick-try,trick-overlap" depth="quick"}
:::
:::practice{id="nx-dm-03-02-q05" view="row" title="True for all subsets?" depth="quick"}
:::
:::practice{id="nx-dm-03-02-q06" view="row" title="The least they can share" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Three sets make eight regions. An expression is the list of regions it keeps.
- $A - B = A \cap \overline{B}$, and $A - (B - C) = (A - B) \cup (A \cap C)$.
- Equal means: no region with one letter alone. One element dropped into a region refutes a law.
- $A \oplus B$ is addition without carry. Pairs cancel; an odd number of appearances stays.
- $|A \oplus B| = |A| + |B| - 2|A \cap B|$.
- “For all”: hunt one counterexample with ∅, S and single elements. “For some”: one example is a proof.
- Sizes $a$ and $b$ inside S share at least $a + b - |S|$.
:::

Next: [Proofs and induction](lesson:proofs).
