---
id: special-lattices
subject: dm
chapter: posets-lattices
title: Distributive, complemented and Boolean lattices
order: 4
prerequisites: [lattices]
pyq_topics: [dm/posets]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is worked out by _checks/dm/ch06_lessons.py, ch06_tricks.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (dm/posets); every key derived again in _checks/dm/ch06_pyqs.py."
  - "Facts checked against Davey and Priestley, Introduction to Lattices and Order, chapters 4 and 5, and Rosen, Discrete Mathematics and Its Applications, sections 9.6 and 12.1."
updated: "2026-12-23"
---

Two small drawings decide this whole lesson: the pentagon and the diamond. Learn to see them, and you can say in seconds
whether a lattice is distributive. Add complements, and you have a Boolean algebra.

## Two drawings that break the law

In sets, $A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$. In a lattice the same law can fail. Watch where the two sides end.

:::machine{#fig-both spec="dm-06-both" depth="quick"}
:::

:::definition{#dist-def term="Distributive lattice" depth="quick"}
A lattice with $x \wedge (y \vee z) = (x \wedge y) \vee (x \wedge z)$ for all x, y, z. The law with ∨ and ∧ swapped then holds
as well.
:::

All subsets of a set form one. The **diamond** and the **pentagon** just miss it.

## Distributive or not?

**Spot it:** “is the lattice distributive?”, or $x \vee (y \wedge z) = (x \vee y) \wedge (x \vee z)$ with a Hasse diagram.

You need not try all triples. Take one element x and write down its meet and its join with every partner. Two partners with
the **same** two results: not distributive.

:::machine{#fig-twins spec="dm-06-twins" depth="quick"}
:::

**Rule:** a lattice is distributive exactly when no pentagon and no diamond sits in it as a sublattice.

::::example{#ex-dist level="medium" title="Six elements, one bad element" depth="quick"}
A lattice has 0 below a and c, a below b, b and c below d, and d below 1. Is it distributive?

:::step{why="c stands beside a and b. Take c as the element x."}
With a: meet 0, join d. With b: meet 0, join d.
:::

:::step{why="Two partners of c look the same."}
0, a, b, c and d form a pentagon.
:::

:::answer
**No.** Check: b ∧ (a ∨ c) = b ∧ d = b, but (b ∧ a) ∨ (b ∧ c) = a ∨ 0 = a.
:::
::::

:::trick{#trick-same-results title="Two partners, same results" depth="quick"}
Find x, y, z with x ∧ y = x ∧ z and x ∨ y = x ∨ z, but y ≠ z. Then the lattice is not distributive.

- **Works when:** **both** results agree.
- **Fails when:** only one agrees. In the subsets of {a, b}, {a} joins {b} and {a, b} in the same set, and the lattice is distributive.
- **Example:** an element with two complements is such an x.
:::

:::trick{#trick-dist-sight title="Distributive at sight" depth="quick"}
Total orders, all subsets of a set, and all divisors of a number are distributive. So is every sublattice of them.

- **Works when:** joins and meets are really ∪ and ∩, lcm and gcd, or larger and smaller.
- **Fails when:** elements were left out and a join moved. {1, 2, 3, 5, 30} under “divides” is the diamond.
- **Example:** the divisors of 72: distributive, no test needed.
:::

::::example{#ex-dist-line view="row" level="easy" title="A line, and a square" adds="lattices with up to four elements never fail" depth="quick"}
Is a total order distributive? Is the lattice $\{0, a, b, 1\}$ with a and b side by side?

:::step{why="Join and meet are the larger and the smaller one."}
In a line both sides of the law pick the same element.
:::

:::step{why="It is the picture of the subsets of a two-element set."}
The square $\{0, a, b, 1\}$ is distributive too.
:::

:::answer
**Yes** and **yes**. A failure needs at least five elements.
:::

:::machine{#mv-dist-line spec="dm-06-ex-dist-line" depth="quick"}
:::
::::

::::example{#ex-dist-count view="row" level="medium" title="How often does it fail?" adds="failing triples can be counted" depth="quick"}
In the pentagon $0 < a < b < 1$ with c beside a and b, for how many of the 125 triples does $x \wedge (y \vee z) = (x \wedge y) \vee (x \wedge z)$ fail?

:::step{why="If two of the three can be compared, except a and b, nothing goes wrong."}
Only the elements a, b and c together can fail.
:::

:::step{why="b ∧ (a ∨ c) = b, but (b ∧ a) ∨ (b ∧ c) = a. With x = a or x = c both sides agree."}
x = b, and y, z are a and c in either order.
:::

:::answer
**2** triples. In the diamond it is 6: all orders of a, b, c.
:::

:::machine{#mv-dist-count spec="dm-06-ex-dist-count" depth="quick"}
:::
::::

::::example{#ex-dist-cube view="row" level="medium" title="A pentagon that does not count" adds="the five elements must keep their joins and meets" depth="quick"}
Among the subsets of $\{a, b, c\}$ take ∅, {a}, {a, b}, {c} and {a, b, c}. Drawn alone they form a pentagon. Is the lattice of all subsets not distributive?

:::step{why="In the large lattice {a} ∪ {c} = {a, c}, which is not among the five."}
The five are no sublattice.
:::

:::answer
It **is distributive**. Before you accept a pentagon, check that joins and meets stay inside it.
:::

:::machine{#mv-dist-cube spec="dm-06-ex-dist-cube" depth="quick"}
:::
::::

::::example{#ex-dist-numbers view="row" level="gate" title="Divisors, but not all" adds="leaving out divisors can break the law" depth="quick"}
Is $\{1, 2, 3, 5, 30\}$ under “divides” a lattice? A distributive one?

:::step{why="Any two of 2, 3, 5 have only 30 above them and only 1 below."}
Every pair has a join and a meet: a lattice.
:::

:::step{why="2 has the partners 3 and 5, both with meet 1 and join 30."}
2, 3 and 5 between 1 and 30 form the diamond.
:::

:::answer
A lattice, **not distributive**.
:::

:::machine{#mv-dist-numbers spec="dm-06-ex-dist-numbers" depth="quick"}
:::
::::

:::machine{#try-five spec="dm-06-five" depth="quick"}
:::

:::pyq{id="cse-2015-1-cs-34" view="row" title="Pick three elements at random" tests="ex-dist-count" depth="quick"}
:::
:::pyq{id="cse-2005-cs-9" view="row" title="Name the property of this lattice" tests="fig-twins,trick-same-results" depth="quick"}
:::
:::practice{id="nx-dm-06-04-q01" view="row" title="Which lattices are distributive?" depth="quick"}
:::
:::practice{id="nx-dm-06-04-q02" view="row" title="Count the failing triples" depth="quick"}
:::

## Find the complements

**Spot it:** “how many complements does e have?”, “is it a complemented lattice?”

A **complement** of x is a y with x ∨ y = 1 (the top) **and** x ∧ y = 0 (the bottom). A lattice is **complemented** when every
element has at least one.

:::machine{#fig-partners spec="dm-06-partners" depth="quick"}
:::

**Rule:** in a distributive lattice an element has at most one complement.

::::example{#ex-comp level="medium" title="Three lines between two ends" depth="quick"}
Between 0 and 1 stand three separate lines: a below b, then c alone, then d alone. How many complements has a, and how many has c?

:::step{why="b can be compared with a, so it drops out. c and d meet a only in 0 and join it only in 1."}
a has the complements c and d.
:::

:::step{why="Everything outside the line of c works."}
c has the complements a, b and d.
:::

:::answer
**2** and **3**. So this lattice is complemented and not distributive.
:::
::::

:::trick{#trick-skip-comparable title="Strike out what compares" depth="quick"}
Asked for complements of x? Drop everything above or below x. Test only the rest.

- **Works when:** x is neither the top nor the bottom.
- **Fails when:** x is the bottom or the top. These two are complements of each other, and they do compare.
- **Example:** in a line of three or more, a middle element has no complement.
:::

:::trick{#trick-gcd-one title="Divisors: is the gcd 1?" depth="quick"}
In all divisors of n the only candidate for d is n/d. It works when gcd(d, n/d) = 1.

- **Works when:** all divisors of n are there.
- **Fails when:** the set is only a part. In {1, 2, 3, 5, 30} the number 2 has the complements 3 and 5, not 15.
- **Example:** n = 12: 4 has the complement 3, but 2 and 6 share a 2, so 2 has none.
:::

::::example{#ex-comp-line view="row" level="easy" title="The middle of a line" adds="a line has complements only at its ends" depth="quick"}
In the total order 1, 2, 3, 4 with ≤, which elements have a complement?

:::step{why="The join of two numbers is the larger one, so it is 4 only if one of them is 4. The meet is 1 only if one is 1."}
Only the pair 1 and 4 works.
:::

:::answer
**1 and 4**. So a line with three or more elements is not complemented.
:::

:::machine{#mv-comp-line spec="dm-06-ex-comp-line" depth="quick"}
:::
::::

::::example{#ex-comp-twelve view="row" level="medium" title="Divisors of 12" adds="some elements have a complement, others have none" depth="quick"}
Which divisors of 12 have a complement in the lattice of all divisors of 12?

:::step{why="Take d and 12/d, and look at the gcd."}
1 and 12: gcd 1. 3 and 4: gcd 1. 2 and 6: gcd 2.
:::

:::answer
**1, 3, 4 and 12**. 2 and 6 have none.
:::

:::machine{#mv-comp-twelve spec="dm-06-ex-comp-twelve" depth="quick"}
:::
::::

::::example{#ex-comp-count view="row" level="gate" title="Count them for 360" adds="each prime power goes to one side as a whole" depth="quick"}
In the lattice of all divisors of $360 = 2^3 \cdot 3^2 \cdot 5$, how many elements have a complement?

:::step{why="d and 360/d may not share a prime."}
d takes each of 8, 9 and 5 completely or not at all.
:::

:::answer
$2^3 =$ **8** of the 24 divisors.
:::
::::

::::example{#ex-comp-two view="row" level="gate" title="Complements that compare" adds="two complements of one element can stand above each other" depth="quick"}
In the pentagon $0 < a < b < 1$ with c beside them, find all complements of c, of a and of b.

:::step{why="c ∨ a = c ∨ b = 1 and c ∧ a = c ∧ b = 0."}
c has the complements a and b, although a is below b.
:::

:::step{why="a and b compare, so neither is a complement of the other."}
a has only c, and b has only c.
:::

:::answer
c has **2**, a and b have **1** each. The lattice is complemented.
:::

:::machine{#mv-comp-two spec="dm-06-ex-comp-two" depth="quick"}
:::
::::

:::machine{#try-complements spec="dm-06-complements" depth="quick"}
:::

:::pyq{id="cse-1997-a-18" view="row" title="Complements of e" tests="fig-partners,trick-skip-comparable" depth="quick"}
:::
:::practice{id="nx-dm-06-04-q03" view="row" title="Divisors with a complement" depth="quick"}
:::

## Boolean algebra or not?

**Spot it:** “is it a Boolean algebra?”, functions to {0, 1}, bit strings, divisors of n.

A **Boolean algebra** is a lattice that is distributive **and** complemented. In the finite case there is only one picture for each size.

:::machine{#fig-cube spec="dm-06-cube" depth="quick"}
:::

**Rule:** a finite Boolean algebra looks like all subsets of a k-element set: $2^k$ elements, k of them right above the bottom.

Now type your own n and see whether its divisors fit.

:::machine{#fig-divisors spec="dm-06-divisors" depth="quick"}
:::

::::example{#ex-bool level="medium" title="Divisors of 42 and of 18" depth="quick"}
Is the lattice of all divisors a Boolean algebra for $n = 42$? For $n = 18$?

:::step{why="42 = 2 · 3 · 7, and no prime comes twice."}
Each d has the complement 42/d. Yes, with $2^3 = 8$ elements.
:::

:::step{why="18 = 2 · 3 · 3, so 9 divides it. The only candidate for 3 is 18/3 = 6, and gcd(3, 6) = 3."}
3 has no complement.
:::

:::answer
42: **yes**. 18: **no**.
:::
::::

:::trick{#trick-square title="Look for a square" depth="quick"}
All divisors of n form a Boolean algebra exactly when no square larger than 1 divides n.

- **Works when:** the set holds all divisors of n and the order is “divides”.
- **Fails when:** the set is a part. {1, 4, 9, 36} is a Boolean algebra, although every number in it but 1 has a square factor.
- **Example:** 70 = 2·5·7: yes. 45 = 9·5: no.
:::

:::trick{#trick-power-two title="Count before you test" depth="quick"}
A finite Boolean algebra has 2, 4, 8, 16, … elements. Any other number: refuse at once.

- **Works when:** the count is not a power of 2.
- **Fails when:** it is one. That proves nothing: 24 has 8 divisors, and 2 has no complement among them.
- **Example:** 12 has 6 divisors, so it cannot be a Boolean algebra.
:::

::::example{#ex-bool-six view="row" level="easy" title="Which small sets fit?" adds="size 4 comes in two shapes, and only one is Boolean" depth="quick"}
Under “divides”: is $\{1, 2, 3, 6\}$ a Boolean algebra? Is $\{1, 2, 4, 8\}$?

:::step{why="2 and 3 are complements, and 1 and 6 are."}
$\{1, 2, 3, 6\}$ is a Boolean algebra.
:::

:::step{why="It is a line of four, and 2 in the middle has no complement."}
$\{1, 2, 4, 8\}$ is not, though it has 4 elements.
:::

:::answer
**Yes** and **no**.
:::

:::machine{#mv-bool-six spec="dm-06-ex-bool-six" depth="quick"}
:::
::::

::::example{#ex-bool-bits view="row" level="medium" title="Bit strings of length n" adds="join and meet of bit strings work place by place" depth="quick"}
On bit strings of length 3 let $u \preceq w$ when $u$ has a 1 only where $w$ has one. Find the join, the meet and the complement for $u = 110$ and $w = 011$.

:::step{why="At each place take the larger bit for the join and the smaller for the meet."}
Join 111, meet 010.
:::

:::step{why="Turn every bit."}
The complement of 110 is 001.
:::

:::answer
**111**, **010**, **001**. Such strings, functions to {0, 1} and subsets are one and the same lattice.
:::

:::machine{#mv-bool-bits spec="dm-06-ex-bool-bits" depth="quick"}
:::
::::

::::example{#ex-bool-atoms view="row" level="medium" title="From the atoms to everything" adds="the elements right above the bottom fix the whole algebra" depth="quick"}
A finite Boolean algebra has 5 elements right above the bottom. How many elements has it? How many edges has its Hasse diagram, and how long is its longest chain?

:::step{why="It looks like the subsets of a 5-element set."}
$2^5 = 32$ elements, and $5 \cdot 2^4 = 80$ edges.
:::

:::step{why="A chain adds one member at a time, from none to five."}
A longest chain has 6 elements.
:::

:::answer
**32**, **80** and **6**.
:::
::::

::::example{#ex-bool-order view="row" level="medium" title="The order hidden in the operations" adds="a ≤ b can be written as an equation" depth="quick"}
In a Boolean algebra write $\bar{b}$ for the complement of b. Which of these say the same as $a \le b$: $a \wedge \bar{b} = 0$, $\bar{a} \vee b = 1$, $a \vee \bar{b} = 1$?

:::step{why="Read a and b as sets. a ∧ b̄ holds what is in a and not in b, so it is empty exactly when a lies inside b."}
$a \wedge \bar{b} = 0$ says the same as $a \le b$.
:::

:::step{why="Take the complement of both sides of the first equation."}
$\bar{a} \vee b = 1$ is the same statement.
:::

:::step{why="The third one swaps the roles of a and b."}
$a \vee \bar{b} = 1$ says $b \le a$.
:::

:::answer
The **first two**. For logic this is $a \rightarrow b$ written as $\neg a \vee b$.
:::
::::

::::example{#ex-bool-count view="row" level="gate" title="Eight divisors, three shapes" adds="the number of divisors does not settle it" depth="quick"}
24, 30 and 128 have 8 divisors each. Which of them give a Boolean algebra?

:::step{why="24 = 2³ · 3 and 128 = 2⁷ contain the square 4."}
In 24 and in 128, 2 has no complement.
:::

:::step{why="30 = 2 · 3 · 5 is free of squares."}
In 30 all 8 divisors have a complement.
:::

:::answer
Only **30**. All three lattices are distributive; complements make the difference.
:::

:::machine{#mv-bool-count spec="dm-06-ex-bool-count" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-32" view="row" title="Functions to {0, 1}, place by place" tests="fig-cube,ex-bool-bits" depth="quick"}
:::
:::practice{id="nx-dm-06-04-q04" view="row" title="Which divisor lattices are Boolean?" depth="quick"}
:::
:::practice{id="nx-dm-06-04-q05" view="row" title="Count Boolean divisor lattices" depth="quick"}
:::
:::practice{id="nx-dm-06-04-q06" view="row" title="Size of a Boolean algebra" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Not distributive: some x has two partners with the same meet and the same join.
- That is a pentagon or a diamond, with joins and meets inside it.
- Lines, all subsets, all divisors of n: distributive at sight.
- Complement of x: join is the top **and** meet is the bottom. Skip what compares with x.
- Distributive: at most one complement. Two complements: not distributive.
- Boolean algebra = distributive + complemented. Finite ones have $2^k$ elements.
- All divisors of n: Boolean exactly when no square divides n.
:::
