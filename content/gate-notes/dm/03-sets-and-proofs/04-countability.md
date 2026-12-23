---
id: countability
subject: dm
chapter: sets-and-proofs
title: Countable and uncountable sets
order: 4
prerequisites: [sets, proofs]
pyq_topics: [dm/sets]
est_minutes: 30
difficulty: medium
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every numbering is run both ways for thousands of members in _checks/dm/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (dm/sets); every key derived again in _checks/dm/ch03_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 2, and Lehman, Leighton and Meyer, Mathematics for Computer Science, chapter 8."
updated: "2026-12-23"
---

Some infinite sets can be written as a list: first, second, third, and every member comes at some
point. Others cannot, whatever you try. GATE gives four sets and asks which are which. After this
lesson you need one line for each.

## Can it be listed?

**Spot it:** “which of these sets are countable?”

**Countable** means: finite, or every member gets a number 0, 1, 2, … of its own. Take the pairs of
natural numbers. Row by row never leaves the first row. Diagonal by diagonal reaches every pair.

:::machine{#fig-walk spec="dm-03-walk" depth="quick"}
:::

So $\mathbb N \times \mathbb N$ is countable. With it, so is every set whose members are fixed by
finitely many natural numbers. Even all **finite** subsets of $\mathbb N$ have numbers:

:::machine{#fig-code spec="dm-03-code" depth="quick"}
:::

:::trick{#trick-text title="Can one member be written down?" depth="quick"}
If **every** member has a finite description over a fixed keyboard, the set is countable. List the short texts first.

- **Works when:** each member fits into one finite text: fractions, strings, programs, finite sets.
- **Fails when:** you call $P(\mathbb N)$ countable because “the even numbers” is a finite text. Some members can be described; most cannot.
- **Example:** all C programs: finite texts, so countable.
:::

:::trick{#trick-free title="Count the free choices" depth="quick"}
How many choices fix one member? Finitely many choices from ℕ: countable. One choice for **every** natural number, with at least two options each: uncountable.

- **Works when:** the choices are independent of each other.
- **Fails when:** only finitely many choices may be “yes”. Finite subsets of $\mathbb N$ also decide every number, but they are countable.
- **Example:** $\{0,1\} \to \mathbb N$: two choices. $\mathbb N \to \{0,1\}$: endlessly many.
:::

::::example{#ex-functions level="medium" title="Turn the arrow round" depth="quick"}
Which is countable: the functions from $\{0, 1, 2\}$ to $\mathbb N$, or those from $\mathbb N$ to $\{0, 1, 2\}$?

:::step{why="A function is fixed by its values. Count how many values it has."}
The first kind has three values: a triple such as (4, 0, 7). The second has a value for **every** number.
:::

:::answer
The first is **countable**, the second is **not**. The input set decides.
:::
::::

::::example{#ex-integers view="row" level="easy" title="Two directions, one list" adds="take turns between two endless parts" depth="quick"}
Show that the integers $\mathbb Z$ are countable.

:::machine{#fig-integers spec="dm-03-ex-integers" depth="quick"}
:::

:::step{why="All positive numbers first would never finish. So alternate."}
0, 1, −1, 2, −2, … A positive k gets the number $2k - 1$, and $-k$ gets $2k$.
:::

:::answer
Every integer is on the list. A part of $\mathbb N$ is just as large as $\mathbb Z$.
:::
::::

::::example{#ex-strings view="row" level="medium" title="All strings over a and b" adds="sort by length first, then in dictionary order" depth="quick"}
Is the set of all finite strings over $\{a, b\}$ countable? Is dictionary order a list?

:::machine{#fig-strings spec="dm-03-ex-strings" depth="quick"}
:::

:::step{why="In dictionary order endlessly many strings a, aa, aaa, … come before b."}
By length there are only $2^n$ strings of length n, so every length gets finished.
:::

:::answer
**Countable**, with the short strings first. Dictionary order alone is no list.
:::
::::

::::example{#ex-fractions view="row" level="medium" title="The fractions on the grid" adds="a list may skip repeats and stay a list" depth="quick"}
Why are the positive fractions countable, although there is one between any two?

:::step{why="p/q is a pair of positive integers, and pairs are already listed."}
Walk the diagonals and skip a value that was there before, such as 2/2.
:::

:::answer
Every fraction gets a number. Alternating the sign as for $\mathbb Z$ gives all of $\mathbb Q$.
:::

:::machine{#fig-fractions spec="dm-03-ex-fractions" depth="quick"}
:::
::::

::::example{#ex-polynomials view="row" level="gate" title="Polynomials and their roots" adds="countably many sets that are each countable make a countable set" depth="quick"}
Are the polynomials with integer coefficients countable? Are the real numbers that are roots of one of them (not the zero polynomial)?

:::step{why="A polynomial is a finite row of integers, so a finite text."}
So the polynomials can be listed.
:::

:::step{why="A nonzero polynomial of degree d has at most d roots."}
Go through the list and write down the roots of each: finitely many every time.
:::

:::answer
**Both** countable. So most real numbers are not roots of any such polynomial.
:::
::::

Sort these yourself.

:::machine{#fig-tray2 spec="dm-03-try-tray2" depth="quick"}
:::

:::pyq{id="cse-2018-cs-27" view="row" title="Fractions, functions and finite subsets" tests="trick-free,fig-code" depth="quick"}
:::
:::pyq{id="cse-1994-a-3-9" view="row" title="A part of a countable set" tests="ex-fractions" depth="quick"}
:::
:::practice{id="nx-dm-03-04-q01" view="row" title="Which of these have a list?" depth="quick"}
:::
:::practice{id="nx-dm-03-04-q02" view="row" title="Where does it stand in the walk?" depth="quick"}
:::

## The diagonal argument

**Spot it:** $P(\mathbb N)$, functions from $\mathbb N$, real numbers, “all languages”.

Take **any** list of endless rows of 0 and 1. Go down the diagonal and change every cell. The new row
differs from row 0 in place 0, from row 1 in place 1, and so on.

:::machine{#fig-flip spec="dm-03-flip" depth="quick"}
:::

It is not on this list, and that works for every list. The rows of 0 and 1 are **uncountable**, and so are the
subsets of $\mathbb N$: a 1 in place i means that i is in the set.

:::trap{#trap-add title="“Then add the new row”" depth="quick"}
Adding it gives a new list, and that list has its own missing row. The argument defeats every list.
:::

:::trick{#trick-rows title="Find the 0/1 rows inside" depth="quick"}
Show that every endless row of 0 and 1 gives a **different** member of the set. Then the set is uncountable, and nothing else has to be proved.

- **Works when:** different rows really give different members.
- **Fails when:** only rows with finitely many 1s fit. Those are the finite subsets, and they can be listed.
- **Example:** functions $\mathbb N \to \mathbb N$: those with values 0 and 1 are already uncountable.
:::

::::example{#ex-reals level="medium" title="The numbers between 0 and 1" depth="quick"}
Why are the real numbers uncountable?

:::step{why="Look only at decimals with the digits 0 and 1. Two different rows are two different numbers."}
$0.0110\dots$, $0.1010\dots$: each is an endless row of 0 and 1.
:::

:::answer
Already this small part cannot be listed. A countable set has only countable subsets, so $\mathbb R$ is **uncountable**.
:::
::::

::::example{#ex-flip view="row" level="easy" title="Write the missing row" adds="only the diagonal cells matter for the start of the new row" depth="quick"}
A list begins `1011…`, `0010…`, `1101…`, `0111…`. Give four digits of a row that is not on it.

:::machine{#fig-exflip spec="dm-03-ex-flip" depth="quick"}
:::

:::step{why="Read the diagonal, then change every digit."}
Diagonal: 1, 0, 0, 1.
:::

:::answer
`0110…`
:::
::::

::::example{#ex-finite view="row" level="medium" title="Why not the finite sets too?" adds="the new row must itself belong to the set" depth="quick"}
All **finite** subsets of $\mathbb N$ are in a list. The diagonal gives a set that is not on it. Is that a contradiction?

:::machine{#fig-finite spec="dm-03-ex-finite" depth="quick"}
:::

:::step{why="The argument needs a new member of the same kind."}
In a complete list of the finite sets, the changed diagonal has endlessly many 1s. It is an **infinite** set.
:::

:::answer
**No.** An infinite set was never meant to be on the list. The finite subsets stay countable.
:::
::::

::::example{#ex-languages view="row" level="gate" title="More problems than programs" adds="uncountable minus countable is still uncountable" depth="quick"}
Over the alphabet $\{0, 1\}$: are the languages countable? Are the C programs? What follows?

:::step{why="Strings can be listed. A language says yes or no to each string: an endless 0/1 row."}
Languages: **uncountable**. Programs are finite texts: **countable**.
:::

:::answer
There are languages that no program decides, and even uncountably many of them. In the same way the irrational numbers are uncountable: $\mathbb R$ without $\mathbb Q$.
:::
::::

:::practice{id="nx-dm-03-04-q03" view="row" title="Which argument is right?" depth="quick"}
:::
:::practice{id="nx-dm-03-04-q04" view="row" title="Uncountable or not?" depth="quick"}
:::

## Unions of finite and infinite sets

**Spot it:** $S_1 \cup \dots \cup S_n$ is infinite. What follows for the single sets?

Pour an endless supply into finitely many boxes. If every box had a bottom, they would all be full
at some time.

:::machine{#fig-pour spec="dm-03-pour" depth="quick"}
:::

So **at least one** of the sets is infinite. That is all that follows. The others may be finite, empty
or infinite.

:::trick{#trick-negate title="Suppose all were finite" depth="quick"}
Turn the claim round: finitely many finite sets have a finite union. So an infinite union needs an infinite set in it.

- **Works when:** there are finitely many sets.
- **Fails when:** there are endlessly many. $\{0\} \cup \{1\} \cup \{2\} \cup \dots = \mathbb N$ is infinite, and every single set is finite.
- **Example:** $\mathbb N = A \cup B$ with A finite: B is infinite.
:::

::::example{#ex-union level="medium" title="What must hold?" depth="quick"}
$S_1 \cup S_2 \cup S_3 = \mathbb N$. Must one be infinite? Must one be finite?

:::step{why="Three finite sets have at most |S₁| + |S₂| + |S₃| elements together."}
So not all three are finite.
:::

:::step{why="Try to make all three infinite: split the numbers by their remainder mod 3."}
$\{0, 3, 6, \dots\}$, $\{1, 4, 7, \dots\}$, $\{2, 5, 8, \dots\}$
:::

:::answer
One must be **infinite**. None must be finite.
:::
::::

::::example{#ex-full view="row" level="easy" title="Four finite boxes" adds="the size of a union is at most the sum of the sizes" depth="quick"}
Four sets have 2, 4, 1 and 3 elements. How large can their union be?

:::machine{#fig-full spec="dm-03-ex-full" depth="quick"}
:::

:::step{why="Shared elements are counted once, so the sum is the upper limit."}
$2 + 4 + 1 + 3 = 10$
:::

:::answer
At most **10**, when no two sets share an element.
:::
::::

::::example{#ex-intersect view="row" level="medium" title="Infinite sets that hardly meet" adds="intersections of infinite sets can be finite, even empty" depth="quick"}
A and B are infinite. Must $A \cap B$ be infinite? Must $A \cup B$?

:::step{why="Try the even and the odd numbers."}
$A \cap B = \varnothing$. And $A \cup B$ holds all of A.
:::

:::answer
The intersection **need not** be, the union **must** be.
:::
::::

::::example{#ex-many view="row" level="gate" title="Endlessly many countable sets" adds="countably many countable sets are walked along diagonals" depth="quick"}
$S_0, S_1, S_2, \dots$ are all countable. Is their union countable?

:::machine{#fig-many spec="dm-03-ex-many" depth="quick"}
:::

:::step{why="Put each set into its own row: S_i gives row i. Then it is the grid of pairs."}
Every member stands in some row and some column. The walk along the diagonals reaches it.
:::

:::answer
**Yes.** But the union over an uncountable family, such as all $\{x\}$ with $x \in \mathbb R$, need not be.
:::
::::

:::pyq{id="cse-1993-ii-a-8-3" view="row" title="An infinite union" tests="trick-negate,ex-union" depth="quick"}
:::
:::practice{id="nx-dm-03-04-q05" view="row" title="What follows from an infinite union?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Countable: finite, or every member gets a number of its own.
- Countable: $\mathbb Z$, $\mathbb Q$, $\mathbb N \times \mathbb N$, all strings, all programs, all **finite** subsets of $\mathbb N$, functions from a finite set to $\mathbb N$.
- Uncountable: $\mathbb R$, $P(\mathbb N)$, functions from $\mathbb N$ to $\{0, 1\}$, all languages.
- Every subset of a countable set is countable. So is a countable union of countable sets.
- To show “uncountable”: find all endless 0/1 rows inside the set.
- Finitely many sets with an infinite union: at least one is infinite, nothing more.
:::

Next: in the chapter on functions, [one-one, onto and inverse functions](lesson:functions).
