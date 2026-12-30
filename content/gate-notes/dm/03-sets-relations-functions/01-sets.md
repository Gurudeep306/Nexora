---
id: sets
subject: dm
chapter: sets-relations-functions
title: Sets, set operations and identities
order: 1
prerequisites: [equivalence-normal-forms]
pyq_topics: [dm/sets]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every count, membership claim, identity, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l3_01_sets.py with plain Python sets."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (sets, set operations)."
updated: "2026-12-29"
---

A college has two clubs, Coding and Music, and one question for the notice board: who is in **exactly one** of
them? With two lists of 200 names, people argue for an hour. With sets, the answer is one line, and a machine
finds it in one pass.

:::why{#why-sets depth="quick"}
- **The problem:** Coding has 200 members and Music has 150. The college wants everyone who is in one club but not in both, and it wants the number checked.
- **The obvious way:** Read each name on the first list and search for it on the second list, then do it the other way round.
- **Where it hurts:** That is up to 200 × 150 = 30,000 looks for the first list, and as many again for the second. Two people doing it get two answers.
- **The idea:** Forget order and repetition. A group is only a collection of members, and for each person there is one question: in or out? Then groups can be combined like true and false.
:::

:::terms{#terms-sets depth="quick"}
- **Set:** a collection in which only one thing matters: what is in it. Order and repetition do not count, so $\{2, 1, 1\} = \{1, 2\}$.
- **Element:** a thing that lies in the set. We write $x \in A$, and $x \notin A$ when it does not.
- **Subset:** $A \subseteq B$ when everything in $A$ is also in $B$.
- **Empty set:** $\varnothing = \{\}$, the set with nothing in it.
- **Universal set:** $U$, everything we are talking about at the moment. It is needed to say "all the others".
- **Size:** $|A|$, the number of different elements of a finite set.
:::

## Where this fits

This lesson opens Chapter 3. You know the connectives of [Chapter 1](lesson:propositions-connectives) and the laws that
go with them. Sets are the same laws in another dress: $\cup$ is "or", $\cap$ is "and", the complement is "not".

- [Relations](lesson:relations) are sets of **pairs**: who likes whom, what comes before what.
- [Equivalence relations](lesson:equivalence-relations) cut a set into classes.
- [Functions](lesson:functions) are relations in which everyone has exactly one partner.
- [Countability](lesson:countability-proofs) asks how large an infinite set is.

:::table{#radar title="GATE radar: sets" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 14 (1993–2021) |
| Pattern 1 | Element or subset? Power sets of sets that hold sets: 1995, 2000, 2015 (two papers) |
| Pattern 2 | Are two expressions the same set? 1996, 2005, 2006 (CSE and IT), 2008, 2015 |
| Pattern 3 | Sizes: $2^n$, $2^{n^2}$, and $3^n$ for pairs $A \subseteq B$: 1993, 2015, 2021 |
| What examiners test | $\in$ against $\subseteq$; $\varnothing$ against $\{\varnothing\}$; $A - B = A \cap B'$; "each element chooses" |
:::

## A set is a box

:::intuition{#box-intuition title="Open the box once, and only once" depth="standard"}
Think of a set as an open box with things in it. A thing can be a number, a person, or **another box**.

- $x \in A$ asks: is $x$ itself one of the things I see when I open $A$?
- $x \subseteq A$ asks: if I open $x$ as well, are all **its** things lying directly in $A$?

So $\in$ compares a thing with the contents, and $\subseteq$ compares contents with contents. What lies in an inner
box does not lie in the outer one: opening a drawer does not open the matchbox in it.
:::

**Try it: element or subset?** Pick a thing and read the four lines. Then look into an inner box, or take the power set.

:::machine{#fig-boxes spec="dm-03-boxes" depth="quick"}
:::

- **6 and {6}:** the box $\{6\}$ lies in $A$, the number 6 does not. It is one box further in.
- **∅:** it is a subset of everything, but it is an element only where somebody put an empty box.
- **Your own set:** write one with a box in a box and guess the four letters before you look.

:::definition{#member-subset term="Element, subset, equal sets" depth="quick"}
- $x \in A$: $x$ is one of the elements of $A$.
- $A \subseteq B$: for every $x$, if $x \in A$ then $x \in B$.
- $A \subset B$ (proper subset): $A \subseteq B$ and $A \neq B$.
- $A = B$: they have the same elements, which means $A \subseteq B$ **and** $B \subseteq A$.
:::

:::theorem{#empty-subset name="The empty set is a subset of every set" depth="standard"}
$\varnothing \subseteq A$ for every set $A$, and there is only one empty set.
:::

:::proof{#proof-empty-subset of="the empty set" depth="standard"}
**Idea first:** to break $\varnothing \subseteq A$ you would need an element of $\varnothing$ that is missing from $A$.

- $\varnothing$ has no elements, so no such element exists. The promise "if $x \in \varnothing$ then $x \in A$" is never broken.
- If $E$ is empty too, then $\varnothing \subseteq E$ and $E \subseteq \varnothing$, so $E = \varnothing$.
:::

:::trap{#trap-empty-box title="∅ and {∅} are different" depth="quick"}
$\varnothing$ is an empty box, with 0 elements. $\{\varnothing\}$ is a box that holds an empty box, with 1 element. So
$\varnothing \in \{\varnothing\}$ is true and $\varnothing \in \varnothing$ is false. Counting $\{\varnothing\}$ as size 0 is the wrong answer
that the 1995 and 2015 questions wait for.
:::

## Worked examples: element or subset

::::example{#ex-mem-easy level="easy" title="A set with a set in it" depth="quick"}
Let $A = \{1, 2, \{3\}\}$. Decide: $3 \in A$, $\{3\} \in A$, $\{1, 2\} \subseteq A$, $\{3\} \subseteq A$.

:::step{why="List what lies directly in the box."}
The three elements of $A$ are $1$, $2$ and $\{3\}$.
:::

:::step{why="For ∈, look for the thing itself."}
$3$ is not on the list, so $3 \in A$ is **false**. $\{3\}$ is on the list: **true**.
:::

:::step{why="For ⊆, open the left side and look for each of its things."}
$\{1, 2\}$ holds 1 and 2, both on the list: **true**. $\{3\}$ holds 3, which is not on the list: **false**.
:::

:::answer
False, true, true, false.
:::
::::

::::example{#ex-mem-count level="easy" title="How many elements?" depth="quick"}
Find $|\{1, 1, 2\}|$, $|\{\{1, 2\}\}|$, $|\{\varnothing, \{\varnothing\}\}|$.

:::step{why="Repeating a thing does not add one."}
$\{1, 1, 2\} = \{1, 2\}$, so the size is 2.
:::

:::step{why="Count only what lies directly inside."}
$\{\{1, 2\}\}$ holds one thing, a box, so the size is 1.
:::

:::step{why="An empty box is still a thing."}
$\varnothing$ and $\{\varnothing\}$ are two different things, so the size is 2.
:::

:::answer
2, 1, 2.
:::
::::

::::example{#ex-mem-both level="medium" title="Element and subset at the same time" depth="standard"}
Can $x \in A$ and $x \subseteq A$ both be true for one $x$? Give an example, or show that it cannot be.

:::step{why="∈ needs the box itself in A, ⊆ needs its contents in A. Put both in."}
Take $x = \{1\}$ and $A = \{1, \{1\}\}$.
:::

:::step{why="Check both."}
$\{1\}$ is one of the two things in $A$, so $x \in A$. Its only content 1 is in $A$, so $x \subseteq A$.
:::

:::step{why="Look for the smallest case."}
With $x = \varnothing$ it is even simpler: $\varnothing \in \{\varnothing\}$ and $\varnothing \subseteq \{\varnothing\}$.
:::

:::answer
Yes. $x = \{1\}$, $A = \{1, \{1\}\}$. The two questions are separate, so all four combinations of answers occur.
:::
::::

::::example{#ex-mem-chain level="gate" title="Does ∈ pass on?" depth="standard"}
True or false for all sets: (i) if $A \subseteq B$ and $B \subseteq C$ then $A \subseteq C$; (ii) if $A \in B$ and $B \in C$ then $A \in C$.

:::step{why="Follow one element through (i)."}
Take $x \in A$. Then $x \in B$ from the first, and $x \in C$ from the second. So (i) is **true**.
:::

:::step{why="For (ii), build boxes step by step and look into the last one."}
Let $A = 1$, $B = \{1\}$, $C = \{\{1\}\}$. Then $A \in B$ and $B \in C$.
:::

:::step{why="Open C only once."}
$C$ holds one thing, the box $\{1\}$. The number 1 is not directly in it. So (ii) is **false**.
:::

:::answer
(i) true, (ii) false. $\subseteq$ passes on, $\in$ does not.
:::
::::

::::check{#check-member title="Quick check" depth="quick"}
$A = \{a, \{b\}, \{a, b\}\}$. Which are true: $b \in A$, $\{a\} \subseteq A$, $\{a, b\} \subseteq A$, $\{a, b\} \in A$?

:::answer
False, true, false ($b$ is not directly in $A$), true.
:::
::::

**Recap.** Open the box once. $\in$ looks for the thing itself, $\subseteq$ opens the left side too. $\varnothing$ is a subset of
every set, and an element only if it was put in.

## The power set

:::intuition{#power-intuition title="One switch for each element" depth="standard"}
You pack a bag from three things: apple, book, cap. For each thing there is one decision, take it or leave it. Every
list of decisions gives one bag, from the empty bag to the full one. Three yes-or-no decisions give $2 \times 2 \times 2 = 8$ bags.
The set of **all possible bags** is the power set.
:::

:::definition{#power-def term="Power set" depth="quick"}
$P(A) = \{X : X \subseteq A\}$, the set of all subsets of $A$. It is also written $2^A$.

The bridge between the two signs: $\quad X \in P(A) \iff X \subseteq A.$
:::

:::viz{#power-viz spec="power-doubling" mode="animate" depth="standard"}
:::

:::theorem{#power-size name="Size of the power set" depth="standard"}
If $|A| = n$, then $|P(A)| = 2^n$.
:::

:::proof{#proof-power-size of="the size of the power set" depth="standard"}
**Idea first:** a subset is a row of $n$ yes-or-no decisions.

- Number the elements $a_1, \dots, a_n$. For a subset $X$ write 1 in place $i$ if $a_i \in X$, and 0 otherwise.
- Different subsets give different rows, and every row of $n$ bits comes from a subset.
- There are $2 \times 2 \times \cdots \times 2 = 2^n$ rows.

**Sanity check:** $n = 0$ gives $2^0 = 1$, and indeed $P(\varnothing) = \{\varnothing\}$ has one element.
:::

:::trap{#trap-power-count title="Count the elements first, then raise" depth="quick"}
$|P(A)|$ depends only on how many things lie **directly** in $A$. For $\{\{\varnothing\}, 1, \{2, 3\}\}$ that is three, so the answer
is $2^3 = 8$. Counting 1, 2, 3 and $\varnothing$ gives 16, which is wrong.
:::

:::theorem{#power-laws name="Power set and the operations" depth="standard"}
For all sets $A$ and $B$:

- $P(A \cap B) = P(A) \cap P(B)$.
- $P(A) \cup P(B) \subseteq P(A \cup B)$, and the two are equal only if one of $A$, $B$ contains the other.
:::

:::proof{#proof-power-laws of="power set and the operations" depth="standard"}
**Idea first:** replace $X \in P(\cdot)$ by $X \subseteq \cdot$ and read on.

- $X \in P(A \cap B) \iff X \subseteq A \cap B \iff X \subseteq A$ and $X \subseteq B \iff X \in P(A) \cap P(B)$.
- If $X \subseteq A$ or $X \subseteq B$, then $X \subseteq A \cup B$. That is the second line.
- Suppose neither set contains the other. Take $a \in A - B$ and $b \in B - A$. Then $\{a, b\} \subseteq A \cup B$, but it is a subset of
  neither $A$ nor $B$. So $P(A \cup B)$ is larger.
:::

## Worked examples: power sets

::::example{#ex-pow-easy level="easy" title="Write it out" depth="quick"}
List $P(\{1, 2\})$ and $P(\{\varnothing\})$.

:::step{why="Go by size: 0 elements, 1 element, 2 elements."}
$P(\{1, 2\}) = \{\varnothing, \{1\}, \{2\}, \{1, 2\}\}$, which is $2^2 = 4$ sets.
:::

:::step{why="The set {∅} has one element, so expect two subsets."}
Take nothing: $\varnothing$. Take the one element: $\{\varnothing\}$. So $P(\{\varnothing\}) = \{\varnothing, \{\varnothing\}\}$.
:::

:::answer
Four subsets and two subsets.
:::
::::

::::example{#ex-pow-tower level="medium" title="Again and again" depth="standard"}
Find $|P(P(P(\varnothing)))|$.

:::step{why="Only the size matters, so start with 0 and raise 2 each time."}
$|P(\varnothing)| = 2^0 = 1$.
:::

:::step{why="Use that size as the next exponent."}
$|P(P(\varnothing))| = 2^1 = 2$.
:::

:::step{why="Once more."}
$|P(P(P(\varnothing)))| = 2^2 = 4$.
:::

:::answer
4. One more step would give $2^4 = 16$, and the next $2^{16} = 65{,}536$.
:::
::::

::::example{#ex-pow-product level="gate" title="Subsets of a product" depth="standard"}
$|A| = 3$ and $|B| = 4$. How many subsets does $A \times B$ have, and how many of them are non-empty?

:::step{why="Find the size of the set whose subsets are counted."}
A pair $(a, b)$ has 3 choices and then 4 choices, so $|A \times B| = 12$.
:::

:::step{why="Each of these 12 pairs is in or out."}
$2^{12} = 4096$ subsets.
:::

:::step{why="Only one subset is empty."}
$4096 - 1 = 4095$.
:::

:::answer
4096 and 4095. A common wrong answer is $2^3 \times 2^4 = 128$, which counts pairs of subsets.
:::
::::

::::example{#ex-pow-fixed level="gate" title="Subsets that must obey" depth="standard"}
$S = \{1, 2, \dots, 8\}$. How many subsets contain 1 and 2 but not 8?

:::step{why="Three elements have no choice left."}
1 and 2 are in, 8 is out: one way each.
:::

:::step{why="The others decide freely."}
3, 4, 5, 6, 7 are five free elements: $2^5 = 32$.
:::

:::answer
32. Each fixed element halves the count: $2^8 / 2^3 = 32$.
:::
::::

::::example{#ex-pow-edge level="gate" title="Is the power set of S ever inside S?" depth="standard"}
$S = \{1, \{1\}\}$. Which of these hold: $\{1\} \in P(S)$, $\{1\} \subseteq P(S)$, $\{\{1\}\} \in P(S)$, $\{\{1\}\} \subseteq P(S)$?

:::step{why="Turn ∈ P(S) into ⊆ S."}
$\{1\} \subseteq S$ since $1 \in S$: true. $\{\{1\}\} \subseteq S$ since $\{1\} \in S$: true.
:::

:::step{why="For ⊆ P(S), each element of the left side must be a subset of S."}
$\{1\} \subseteq P(S)$ needs $1 \in P(S)$, but 1 is no set: false.
:::

:::step{why="The other one."}
$\{\{1\}\} \subseteq P(S)$ needs $\{1\} \in P(S)$, which we just found: true.
:::

:::answer
True, false, true, true. Always change $\in P(S)$ into $\subseteq S$ first; the rest is opening boxes.
:::
::::

**Recap.** $P(A)$ holds all subsets, $2^n$ of them. $X \in P(A)$ and $X \subseteq A$ say the same. The empty set and $A$ itself are
always in $P(A)$.

## Operations: regions of a picture

:::intuition{#region-intuition title="A set operation is a rule for one person" depth="standard"}
Draw Coding and Music as two circles. Every student stands in exactly one of four places: only Coding, only Music,
both, neither. A set operation says which places count. "Exactly one club" lights the two outer parts and leaves the
middle dark. Nothing else is needed: an expression **is** its lit places.
:::

:::definition{#ops-def term="The five operations" depth="quick"}
| Name | Sign | $x$ belongs to it when | In logic |
|:--|:--|:--|:--|
| Union | $A \cup B$ | $x \in A$ or $x \in B$ (or both) | $a \vee b$ |
| Intersection | $A \cap B$ | $x \in A$ and $x \in B$ | $a \wedge b$ |
| Difference | $A - B$ | $x \in A$ and $x \notin B$ | $a \wedge \neg b$ |
| Symmetric difference | $A \mathbin{\Delta} B$ | $x$ is in exactly one of them | $a \oplus b$ |
| Complement | $A'$ (also $A^c$, $\overline{A}$) | $x \in U$ and $x \notin A$ | $\neg a$ |

$A$ and $B$ are **disjoint** when $A \cap B = \varnothing$. The difference is also written $A \setminus B$.
:::

**Try it: light the regions.** Tap a line, or write your own expression. Drag the numbers and read the new sets.

:::machine{#fig-circles spec="dm-03-circles" depth="quick"}
:::

- **Exactly one** is the answer for the notice board: $\text{Coding} \mathbin{\Delta} \text{Music}$.
- **Difference** is not symmetric. Move a number from only $A$ to only $B$ and watch $A - B$ lose it.
- **Outside** needs the frame. Without a universal set, "everything else" has no meaning.

:::theorem{#size-union name="Sizes of the pieces" depth="standard"}
For finite sets, $|A \cup B| = |A| + |B| - |A \cap B|$ and $|A \mathbin{\Delta} B| = |A| + |B| - 2|A \cap B|$.
:::

:::proof{#proof-size-union of="sizes of the pieces" depth="standard"}
**Idea first:** adding $|A|$ and $|B|$ counts the middle twice.

- An element in both is counted once in $|A|$ and once in $|B|$. The union wants it once, so take $|A \cap B|$ off once.
- The symmetric difference does not want it at all, so take it off twice.

**Sanity check:** 200 in Coding, 150 in Music and 40 in both give $200 + 150 - 40 = 310$ people and $310 - 40 = 270$ in exactly one club.
:::

:::definition{#product-def term="Ordered pair and Cartesian product" depth="quick"}
An **ordered pair** $(a, b)$ has a first and a second place, so $(1, 2) \neq (2, 1)$, while $\{1, 2\} = \{2, 1\}$.

$A \times B = \{(a, b) : a \in A,\ b \in B\}$, and $|A \times B| = |A| \cdot |B|$.

- $A \times B \neq B \times A$ in general, but the sizes are equal.
- $A \times \varnothing = \varnothing$: there is no way to fill the second place.
:::

:::viz{#product-viz spec="product-grid" mode="animate" depth="standard"}
:::

:::trick{#trick-bits title="Sets as rows of bits" depth="standard"}
Number the universe $0, 1, \dots, n - 1$ and store a set as $n$ bits. Then union is bitwise OR, intersection is AND, symmetric
difference is XOR, complement is NOT, and $A - B$ is `A & ~B`.

**Why it works:** each element is one bit, and each operation is a rule for one element. **When it fails:** when the universe is too
large to give every element a bit.
:::

## Worked examples: operations

::::example{#ex-op-easy level="easy" title="All five at once" depth="quick"}
$U = \{1, \dots, 8\}$, $A = \{1, 2, 3, 4\}$, $B = \{3, 4, 5\}$. Find $A \cup B$, $A \cap B$, $A - B$, $B - A$, $A \mathbin{\Delta} B$, $(A \cup B)'$.

:::step{why="Fill the regions first: both, only A, only B, neither."}
Both: 3, 4. Only $A$: 1, 2. Only $B$: 5. Neither: 6, 7, 8.
:::

:::step{why="Read each answer off the regions."}
$A \cup B = \{1, 2, 3, 4, 5\}$, $A \cap B = \{3, 4\}$, $A - B = \{1, 2\}$, $B - A = \{5\}$.
:::

:::step{why="The last two in the same way."}
$A \mathbin{\Delta} B = \{1, 2, 5\}$ and $(A \cup B)' = \{6, 7, 8\}$.
:::

:::answer
As listed. Placing every element once saves reading the lists six times.
:::
::::

::::example{#ex-op-bits level="medium" title="With bits" depth="standard"}
The universe is $\{0, \dots, 7\}$ with bit 7 on the left. $X = 01101100$ and $Y = 01011010$. Which set is $X \mathbin{\Delta} Y$?

:::step{why="Symmetric difference is XOR: 1 where the bits differ."}
$01101100 \oplus 01011010 = 00110110$.
:::

:::step{why="Read the places of the ones, counting from 0 at the right."}
Ones at places 1, 2, 4, 5.
:::

:::step{why="Check with the lists."}
$X = \{2, 3, 5, 6\}$ and $Y = \{1, 3, 4, 6\}$. In exactly one of them: $1, 2, 4, 5$.
:::

:::answer
$\{1, 2, 4, 5\}$.
:::
::::

::::example{#ex-op-count level="gate" title="Three clubs" depth="standard"}
100 students. 45 read Hindi papers, 38 read English papers, 21 read both. How many read neither, and how many read exactly one?

:::step{why="Start from the middle and go outwards."}
Both 21. Only Hindi $45 - 21 = 24$. Only English $38 - 21 = 17$.
:::

:::step{why="Add up the inside and take it from 100."}
$24 + 21 + 17 = 62$ read at least one, so $100 - 62 = 38$ read neither.
:::

:::step{why="Exactly one is the two outer parts."}
$24 + 17 = 41$.
:::

:::answer
38 read neither, 41 read exactly one. Check with the formula: $45 + 38 - 2 \cdot 21 = 41$.
:::
::::

::::example{#ex-op-product level="gate" title="A product and its complement" depth="standard"}
$A = \{1, 2, 3\}$, $B = \{2, 3\}$. Find $|(A \times B) \cap (B \times A)|$.

:::step{why="A pair must be allowed by both products."}
$(x, y)$ needs $x \in A$, $y \in B$ and also $x \in B$, $y \in A$.
:::

:::step{why="Collect the demands on each place."}
$x \in A \cap B$ and $y \in A \cap B$, so the set is $(A \cap B) \times (A \cap B)$.
:::

:::step{why="Count."}
$A \cap B = \{2, 3\}$, so $2 \times 2 = 4$ pairs.
:::

:::answer
4. The pairs are $(2, 2), (2, 3), (3, 2), (3, 3)$.
:::
::::

:::world{#world-sets depth="standard"}
- **Permissions on a file:** Linux keeps read, write and execute for owner, group and others as 9 bits, a subset of 9 rights. `chmod` changes the subset.
- **Databases:** SQL has `UNION`, `INTERSECT` and `EXCEPT`. They are $\cup$, $\cap$ and $-$ on rows.
- **Python and Java:** `a | b`, `a & b`, `a - b` and `a ^ b` on Python sets are the four operations of this section.
- **Search:** "java and not coffee" keeps a set of pages for each word and combines the sets.
:::

**Recap.** Two sets make 4 regions, three sets make 8. An expression is the list of regions it lights. $A - B = A \cap B'$, and
$\Delta$ is "exactly one".

## Identities: when two expressions are the same set

:::intuition{#identity-intuition title="Same lights, same set" depth="standard"}
You have two switch panels wired in different ways. If they light the same lamps for every setting, nobody outside can
tell them apart. Two set expressions are equal **for all sets** when they light the same regions. If one region differs, put a
single element there, and you hold a counterexample in your hand.
:::

**Try it: find the difference.** Step through both sides, then compare them. Red shows a region that only one side lights.

:::machine{#fig-identity spec="dm-03-identity" depth="quick"}
:::

- **De Morgan:** no red at all. Drag the numbers anywhere, the two sets stay equal.
- **Taking away twice:** put a number into $A$ and $C$. The right side keeps it, the left side does not.
- **Equal here is not equal always.** With an unlucky choice of numbers two different expressions agree.

:::table{#laws title="The laws, in pairs (swap ∪ with ∩ and U with ∅)" depth="quick"}
| Law | With $\cup$ | With $\cap$ |
|:--|:--|:--|
| Identity | $A \cup \varnothing = A$ | $A \cap U = A$ |
| Domination | $A \cup U = U$ | $A \cap \varnothing = \varnothing$ |
| Idempotent | $A \cup A = A$ | $A \cap A = A$ |
| Complement | $A \cup A' = U$ | $A \cap A' = \varnothing$ |
| Commutative | $A \cup B = B \cup A$ | $A \cap B = B \cap A$ |
| Associative | $(A \cup B) \cup C = A \cup (B \cup C)$ | $(A \cap B) \cap C = A \cap (B \cap C)$ |
| Distributive | $A \cup (B \cap C) = (A \cup B) \cap (A \cup C)$ | $A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$ |
| Absorption | $A \cup (A \cap B) = A$ | $A \cap (A \cup B) = A$ |
| De Morgan | $(A \cup B)' = A' \cap B'$ | $(A \cap B)' = A' \cup B'$ |
| Difference | $A - B = A \cap B'$ | $A \mathbin{\Delta} B = (A - B) \cup (B - A)$ |
:::

:::derivation{#deriv-demorgan of="De Morgan's law, by following one element" depth="standard"}
$x \in (A \cup B)' \iff \neg(x \in A \vee x \in B) \iff x \notin A \wedge x \notin B \iff x \in A' \cap B'$.

Every set law comes from a law of logic in this way, because an element is either in a set or not. This is called
**element chasing**.
:::

:::trick{#trick-three-ways title="Three ways to decide whether two expressions are equal" depth="standard"}
1. **Regions.** Number the 8 regions of three circles and write the list for both sides. It always works, for up to three sets.
2. **Algebra.** Turn every $-$ into $\cap$ with a complement, then use the laws. It is short when only $\cap$ and $-$ occur.
3. **One element.** For an option that looks wrong, put one element into one region and compute both sides.

**When it fails:** a check with one example proves nothing if the sides agree. It can only refute.
:::

:::theorem{#delta-laws name="The symmetric difference behaves like XOR" depth="standard"}
$\Delta$ is commutative and associative, $A \mathbin{\Delta} \varnothing = A$, $A \mathbin{\Delta} A = \varnothing$, and
$A \cap (B \mathbin{\Delta} C) = (A \cap B) \mathbin{\Delta} (A \cap C)$.
So $A \mathbin{\Delta} B = C$ gives $B = A \mathbin{\Delta} C$.
:::

:::proof{#proof-delta-laws of="the laws of the symmetric difference" depth="standard"}
**Idea first:** for one element each set is a bit, and $\Delta$ is addition of bits without carry.

- XOR is commutative and associative, $a \oplus 0 = a$ and $a \oplus a = 0$. So the same holds region by region for $\Delta$.
- If $a = 0$, both sides of the last law are 0. If $a = 1$, both sides are $b \oplus c$.
- From $A \mathbin{\Delta} B = C$: apply $A \mathbin{\Delta}$ on both sides. The left side becomes $(A \mathbin{\Delta} A) \mathbin{\Delta} B = B$.
:::

:::trap{#trap-cancel title="You cannot cancel ∪ or ∩" depth="quick"}
$A \cup B = A \cup C$ does **not** give $B = C$: take $A = \{1\}$, $B = \{1\}$, $C = \varnothing$. The same happens with $\cap$. With both
together, $A \cup B = A \cup C$ and $A \cap B = A \cap C$, it does follow. With $\Delta$ one equation is enough.
:::

:::table{#ways-to-say title="Five ways to say A ⊆ B" depth="quick"}
| Said as | Because |
|:--|:--|
| $A \cap B = A$ | cutting with $B$ takes nothing away |
| $A \cup B = B$ | $A$ adds nothing new |
| $A - B = \varnothing$ | the region "only $A$" is empty |
| $B' \subseteq A'$ | the contrapositive |
| $A' \cup B = U$ | $a \to b$ is always true |
:::

**Try it: four past questions.** Each side is built region by region. Decide before you tap "Are they equal?".

:::machine{#fig-past spec="dm-03-past" depth="quick"}
:::

- **1996:** three pieces that together are the whole union.
- **2005 and 2006:** all the minus signs turn into $\cap$ with a complement.

## Worked examples: identities

::::example{#ex-id-easy level="easy" title="Simplify" depth="quick"}
Simplify $(A \cap B) \cup (A \cap B')$.

:::step{why="A stands in both parts: take it out with the distributive law."}
$A \cap (B \cup B')$.
:::

:::step{why="Then use the complement law and the identity law."}
$B \cup B' = U$ and $A \cap U = A$.
:::

:::answer
$A$. In words: the part of $A$ inside $B$ and the part outside $B$ together are all of $A$.
:::
::::

::::example{#ex-id-minus level="medium" title="Take away B, then C" depth="standard"}
Show that $(A - B) - C = A - (B \cup C)$.

:::step{why="Write every minus as an intersection with a complement."}
$(A - B) - C = A \cap B' \cap C'$.
:::

:::step{why="Put the two complements together with De Morgan."}
$B' \cap C' = (B \cup C)'$.
:::

:::step{why="Read it as a difference again."}
$A \cap (B \cup C)' = A - (B \cup C)$.
:::

:::answer
Equal. Taking away twice is taking away the union. It is not the same as $A - (B - C)$.
:::
::::

::::example{#ex-id-2005 level="gate" title="Two ways to take C away" depth="standard"}
Compare $X = (A - B) - C$ with $Y = (A - C) - (B - C)$ for all sets.

:::step{why="Turn Y into intersections."}
$Y = (A \cap C') \cap (B \cap C')' = A \cap C' \cap (B' \cup C)$.
:::

:::step{why="Distribute C′ over the bracket."}
$C' \cap (B' \cup C) = (C' \cap B') \cup (C' \cap C) = C' \cap B'$.
:::

:::step{why="Compare."}
$Y = A \cap B' \cap C' = X$.
:::

:::answer
$X = Y$, always. In regions: both light only the part of $A$ outside $B$ and $C$. An option such as "$X \subset Y$" is out, since a proper subset would need a region that only $Y$ lights.
:::
::::

::::example{#ex-id-delta level="gate" title="Solve for a set" depth="standard"}
$A = \{1, 2, 3, 4\}$ and $A \mathbin{\Delta} B = \{2, 5\}$. Find $B$.

:::step{why="Δ can be undone by applying the same set again."}
$B = A \mathbin{\Delta} (A \mathbin{\Delta} B) = \{1, 2, 3, 4\} \mathbin{\Delta} \{2, 5\}$.
:::

:::step{why="Keep what is in exactly one of the two."}
1, 3, 4 are only in the first, 5 only in the second. 2 is in both and goes.
:::

:::answer
$B = \{1, 3, 4, 5\}$. Check: $A \mathbin{\Delta} B = \{2, 5\}$.
:::
::::

::::example{#ex-id-edge level="gate" title="Always, sometimes or never?" depth="standard"}
Is $A - (B - C) = (A - B) \cup (A \cap C)$ for all sets?

:::step{why="Turn the left side into intersections."}
$A \cap (B \cap C')' = A \cap (B' \cup C)$.
:::

:::step{why="Distribute A."}
$(A \cap B') \cup (A \cap C) = (A - B) \cup (A \cap C)$.
:::

:::answer
Yes, always. In words: what is taken back by $C$ stays in $A$.
:::
::::

**Recap.** Equal for all sets means the same regions. Turn $-$ into $\cap$ with a complement. One element in a differing region is a
complete counterexample.

## Counting pairs of sets

:::intuition{#choice-intuition title="Do not count sets, let the elements choose" depth="standard"}
How many pairs $(A, B)$ with $A \subseteq B$ are there? Counting pairs of sets directly is a mess. Turn it round and ask **one element**:
where may you stand? Outside both, only in $B$, or in both. "Only in $A$" is forbidden by $A \subseteq B$. Three places, and no
element cares what the others do. So the choices multiply.
:::

**Try it: forbid a region.** Tap a region and watch the count. Tap an element to send it to its next place.

:::machine{#fig-choices spec="dm-03-choices" depth="quick"}
:::

- **$A \subseteq B$** forbids one region, so 3 places are left and the count is $3^n$.
- **Any rule about regions** works the same way: allowed places to the power $n$.

:::theorem{#pairs-count name="Pairs of subsets" depth="standard"}
Let $|S| = n$. The number of pairs $(A, B)$ of subsets of $S$ is

| Rule | Allowed places | Count |
|:--|:--|:--|
| none | 4 | $4^n$ |
| $A \subseteq B$ | 3 | $3^n$ |
| $A \cap B = \varnothing$ | 3 | $3^n$ |
| $A \cup B = S$ | 3 | $3^n$ |
| $A \cap B = \varnothing$ and $A \cup B = S$ | 2 | $2^n$ |
| $A \subset B$ (proper) | | $3^n - 2^n$ |
:::

:::proof{#proof-pairs-count of="pairs of subsets" depth="standard"}
**Idea first:** a pair of subsets is one place for each element, and nothing more.

- Each element stands in one of the four regions. The pair $(A, B)$ and the list of places determine each other.
- A rule such as $A \subseteq B$ forbids regions. The $k$ regions that are left can be chosen freely by each element: $k^n$.
- For the proper subset, take away the pairs with $A = B$. There are $2^n$ of them.
:::

:::trap{#trap-pairs title="The rule must be about single elements" depth="quick"}
"$|A| = |B|$" or "$|A \cap B| = 2$" is **not** a rule about regions: one element's choice then limits the others. The power
formula fails. "$|A \cap B| = 2$" needs a choice of the two elements first: $\binom{n}{2} \cdot 3^{n-2}$.
:::

## Worked examples: counting pairs

::::example{#ex-pair-easy level="easy" title="Pairs with nothing in common" depth="quick"}
$|S| = 5$. How many pairs $(A, B)$ of disjoint subsets of $S$ are there?

:::step{why="Ask one element for its allowed places."}
Only $A$, only $B$, or neither: 3 places.
:::

:::step{why="Multiply over the 5 elements."}
$3^5 = 243$.
:::

:::answer
243.
:::
::::

::::example{#ex-pair-chain level="medium" title="Three sets in a chain" depth="standard"}
How many triples with $A \subseteq B \subseteq C \subseteq S$ are there for $|S| = 4$?

:::step{why="Say when an element enters the chain."}
It can be in all three, in $B$ and $C$ only, in $C$ only, or in none: 4 places.
:::

:::step{why="Multiply."}
$4^4 = 256$.
:::

:::answer
256. A chain of $k$ sets gives $(k + 1)^n$. With $k = 2$ this is $3^n$ again.
:::
::::

::::example{#ex-pair-exact level="gate" title="Exactly one common element" depth="standard"}
$|S| = 6$. How many pairs $(A, B)$ have $|A \cap B| = 1$?

:::step{why="The rule is not about single elements, so first choose the common one."}
6 ways.
:::

:::step{why="The other five may stand anywhere except in both."}
$3^5 = 243$.
:::

:::step{why="Multiply."}
$6 \times 243 = 1458$.
:::

:::answer
1458.
:::
::::

::::example{#ex-pair-unordered level="gate" title="When the order does not matter" depth="standard"}
Into how many **unordered** pairs $\{A, B\}$ of disjoint sets with $A \cup B = S$ can a set of 6 elements be split, if both parts must be non-empty?

:::step{why="Count ordered pairs first: each element goes left or right."}
$2^6 = 64$.
:::

:::step{why="Remove the pairs with an empty part."}
$(\varnothing, S)$ and $(S, \varnothing)$: $64 - 2 = 62$.
:::

:::step{why="Swapping the two parts gives the same split."}
$62 / 2 = 31$.
:::

:::answer
31, which is $2^{n-1} - 1$. You will meet this number again as the ways to cut a set into two classes.
:::
::::

**Recap.** Turn a count of sets into a choice for each element. $k$ allowed regions give $k^n$. If the rule speaks of sizes, choose the
special elements first.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1993-ii-a-8-4" tests="power-size,ex-pow-product" depth="standard"}
:::

:::pyq{id="cse-1995-a-20" tests="trap-power-count,member-subset" depth="standard"}
:::

:::pyq{id="cse-1996-a-1" tests="ops-def,ex-id-easy" depth="standard"}
:::

:::pyq{id="cse-2000-a-2-6" tests="power-def,trap-empty-box" depth="standard"}
:::

:::pyq{id="cse-2001-b-51-a" tests="power-laws,proof-power-laws" depth="standard"}
:::

:::pyq{id="cse-2005-cs-8" tests="laws,ex-id-2005" depth="standard"}
:::

:::pyq{id="cse-2006-cs-22" tests="laws,trick-three-ways" depth="standard"}
:::

:::pyq{id="cse-2006-cs-50" tests="trick-bits,ops-def,ex-op-bits" depth="standard"}
:::

:::pyq{id="it-2006-cs-23" tests="delta-laws,trick-three-ways" depth="standard"}
:::

:::pyq{id="cse-2008-cs-2" tests="laws,ex-id-easy" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-16" tests="member-subset,power-def,ex-pow-edge" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-18" tests="power-size" depth="standard"}
:::

:::pyq{id="cse-2015-3-cs-23" tests="laws,ways-to-say" depth="standard"}
:::

:::pyq{id="cse-2021-2-cs-50" tests="pairs-count,ex-pair-easy" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-03-01-q01" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q02" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q03" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q04" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q05" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q06" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q07" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q08" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q09" depth="standard"}
:::

:::practice{id="nx-dm-03-01-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Sets on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| $\in$ and $\subseteq$ | $\in$: the thing itself is in the box. $\subseteq$: all its contents are |
| $\varnothing$ | subset of every set; $\lvert\varnothing\rvert = 0$ but $\lvert\{\varnothing\}\rvert = 1$ |
| Power set | $X \in P(A) \iff X \subseteq A$; $\lvert P(A)\rvert = 2^n$ |
| Product | $\lvert A \times B\rvert = \lvert A\rvert \lvert B\rvert$; subsets of $A \times A$: $2^{n^2}$ |
| Difference | $A - B = A \cap B'$; $(A - B) - C = A - (B \cup C)$ |
| $\Delta$ | exactly one, XOR; $A \mathbin{\Delta} B = C \iff B = A \mathbin{\Delta} C$ |
| De Morgan | $(A \cup B)' = A' \cap B'$, $(A \cap B)' = A' \cup B'$ |
| Sizes | $\lvert A \cup B\rvert = \lvert A\rvert + \lvert B\rvert - \lvert A \cap B\rvert$ |
| Equal expressions | same regions; one element in a differing region refutes |
| Pairs of subsets | $4^n$ in all, $3^n$ with $A \subseteq B$, $3^n - 2^n$ with $A \subset B$ |
:::

## Common mistakes

- Looking into an inner box: $6 \in \{5, \{6\}\}$ is false.
- Reading $X \in P(A)$ as $X \in A$. It means $X \subseteq A$.
- Forgetting $\varnothing$ or $A$ itself when listing subsets.
- Counting the digits in a set of sets, instead of its elements, before raising 2 to that power.
- Treating $A - (B - C)$ as $(A - B) - C$.
- Believing an identity because one example agrees.
- Using $k^n$ when the rule speaks about the size of a set.
