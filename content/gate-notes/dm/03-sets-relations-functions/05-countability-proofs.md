---
id: countability-proofs
subject: dm
chapter: sets-relations-functions
title: Countable sets, the diagonal and proofs by induction
order: 5
prerequisites: [functions]
pyq_topics: [dm/sets]
est_minutes: 65
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every numbering, inequality, base case, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l3_05_countability.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (cardinality of sets, methods of proof, induction)."
updated: "2026-12-29"
---

A hotel has endlessly many rooms, numbered 0, 1, 2, …, and all are taken. One more guest arrives. "No problem", says the
manager, and asks everybody to move one room up. Room 0 is free. Then a bus comes with endlessly many people, and even
they find a place. Is there a crowd that this hotel can **not** take?

:::why{#why-countability depth="quick"}
- **The problem:** Compare sets that never end. Are there more fractions than whole numbers? More programs than questions one could ask a program?
- **The obvious way:** Count both sides and compare the two numbers.
- **Where it hurts:** Counting never ends, and "both are infinite" says nothing. Half of the whole numbers are even, but the hotel can seat all of them on the even rooms.
- **The idea:** Do not count. Try to **list** the set: a first, a second, a third, so that everybody has a place. Some infinite sets can be listed. Others cannot, whatever you try, and this can be proved.
:::

:::terms{#terms-countability depth="quick"}
- **Same size:** two sets have the same size, $|A| = |B|$, when there is a bijection between them.
- **Countable:** finite, or of the same size as $\mathbb{N} = \{0, 1, 2, \dots\}$. In plain words: it can be written as a list.
- **Uncountable:** not countable. No list holds all elements.
- **Base case:** the statement that you check directly at the start of an induction.
- **Induction step:** the proof that a true statement for $k$ makes the next one true.
:::

## Where this fits

[The last lesson](lesson:functions) gave the tool: a bijection. Here it measures infinite sets. The second half collects the ways to prove a
statement, because GATE asked for complete proofs for years, and still tests whether you see a gap.

- In Theory of Computation the diagonal comes back as the proof that some languages have no machine.
- In Algorithms, induction is the reason why a loop or a recursive program is right.

:::table{#radar title="GATE radar: countability and proofs" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 8 (1991–2018) |
| Pattern 1 | Which of these sets are countable? 1994, 2018 |
| Pattern 2 | Infinite sets cut into pieces: 1993, 2001 |
| Pattern 3 | Prove by induction: 1995, 1998, 2001 |
| Pattern 4 | Prove an identity: 1991 |
| What examiners test | functions $\mathbb{N} \to \{0,1\}$ against $\{0,1\} \to \mathbb{N}$; finite subsets against all subsets; the right base case |
:::

## Countable means: it fits on a list

:::intuition{#list-intuition title="A list with a promise" depth="standard"}
A list is good when you can point at **any** element and say: "it comes, and it comes at place number so-and-so". The whole list never ends, but each element
waits only a finite time. That is the promise.

- "First all even numbers, then all odd ones" breaks it: the number 1 would wait for ever.
- "0, 1, 2, 3, …" keeps it.
:::

:::definition{#countable-def term="Countable" depth="quick"}
A set $A$ is **countable** if it is finite or if there is a bijection $\mathbb{N} \to A$. Two tests that say the same for a non-empty $A$:

- there is a **one-to-one** function $A \to \mathbb{N}$ (everybody gets a number of their own),
- there is an **onto** function $\mathbb{N} \to A$ (a list that reaches everybody, repetitions allowed).
:::

:::viz{#integers-viz spec="integers-list" mode="animate" depth="standard"}
:::

**Try it: number an endless square.** Tap a cell and read its number. Then look at the fractions, and at the rule of GATE 2001.

:::machine{#fig-walk spec="dm-03-walk" depth="quick"}
:::

- **All pairs:** row by row would never reach the second row. Along the diagonals every cell has its turn.
- **Fractions:** some cells are skipped, because $\frac22$ is $\frac11$ again. The list still reaches every fraction.
- **2001:** another numbering of the same square. Each number has exactly one odd part and one power of 2.

:::theorem{#countable-rules name="What stays countable" depth="standard"}
- Every subset of a countable set is countable.
- If $A$ and $B$ are countable, so are $A \cup B$ and $A \times B$.
- A union of **countably many** countable sets is countable.
- So $\mathbb{Z}$, $\mathbb{Q}$, all pairs and triples of integers, all **finite** strings and all **finite** subsets of $\mathbb{N}$ are countable.
:::

:::proof{#proof-countable of="what stays countable" depth="standard"}
**Idea first:** put the sets into the rows of an endless square and walk along the diagonals.

- **Subset:** walk down the list of the big set and write down only the elements of the small one. Or: keep the numbers that they have.
- **Countably many sets:** row $i$ is the list of the set $A_i$. The diagonal walk reaches place $j$ of row $i$ after finitely many steps. Skip what was there before.
- **Product:** row $i$ holds the pairs $(a_i, b_0), (a_i, b_1), \dots$
- **Finite strings, finite subsets:** for each length, or each largest element, there are only finitely many. Take them length by length.
:::

:::trick{#trick-finite title="Can one element be written down completely?" depth="standard"}
If every element has a **finite** description over a finite alphabet, the set is countable: sort the descriptions by length. A fraction, a polynomial with integer
coefficients, a program, a finite set of numbers: all of them can be written down.

**Why it works:** there are finitely many strings of each length. **When it fails:** when an element needs infinitely many free choices, such as an endless row of digits.
:::

## Worked examples: listing

::::example{#ex-ca-int level="easy" title="The integers on a list" depth="quick"}
Give a bijection from $\mathbb{N}$ to $\mathbb{Z}$, and find the place of $-50$.

:::step{why="Go to and fro, so that neither side waits for ever."}
$0, 1, -1, 2, -2, 3, -3, \dots$
:::

:::step{why="Read off the places."}
A positive $k$ stands at place $2k - 1$, and $-k$ at place $2k$ (counting from 0).
:::

:::step{why="Put in the number."}
$-50$ stands at place $100$.
:::

:::answer
$f(n) = \frac{n + 1}{2}$ for odd $n$ and $-\frac{n}{2}$ for even $n$. The number $-50$ has place 100.
:::
::::

::::example{#ex-ca-pair level="medium" title="The place of a pair" depth="standard"}
On the diagonal walk the pair $(a, b)$ gets the number $\frac{(a+b)(a+b+1)}{2} + b$. Which number has $(2, 3)$, and which pair has number 12?

:::step{why="Count the pairs on the earlier diagonals, then go along the last one."}
$a + b = 5$: $\frac{5 \cdot 6}{2} = 15$ earlier pairs, plus $b = 3$: 18.
:::

:::step{why="For 12 find the diagonal: the largest triangular number up to 12."}
$\frac{4 \cdot 5}{2} = 10$, so $a + b = 4$.
:::

:::step{why="The rest is b."}
$b = 12 - 10 = 2$ and $a = 2$.
:::

:::answer
$(2, 3)$ has number 18, and number 12 is $(2, 2)$.
:::
::::

::::example{#ex-ca-fourth level="gate" title="Four sets" depth="standard"}
Which are countable: (i) functions from $\{0, 1\}$ to $\mathbb{N}$; (ii) functions from $\mathbb{N}$ to $\{0, 1\}$; (iii) finite subsets of $\mathbb{N}$; (iv) all subsets of $\mathbb{N}$?

:::step{why="Ask how many free choices one element needs."}
(i) two numbers, $f(0)$ and $f(1)$: a pair. Countable.
:::

:::step{why="(ii) needs one digit for each natural number: endlessly many choices."}
An endless row of 0 and 1. Not countable, as the next section shows.
:::

:::step{why="(iii) can be written down completely, (iv) is again a digit for each number."}
(iii) countable; (iv) is the same as (ii).
:::

:::answer
(i) and (iii). GATE 2018 adds the rational numbers, which are countable as well.
:::
::::

::::example{#ex-ca-pieces level="gate" title="An endless set in finitely many pieces" depth="standard"}
$S$ is infinite and $S = S_1 \cup \dots \cup S_n$. What can you say about the pieces?

:::step{why="Suppose all pieces were finite."}
Then $|S| \le |S_1| + \dots + |S_n|$ would be finite: contradiction.
:::

:::step{why="Look for more. Can several be infinite, or several finite?"}
$\mathbb{N}$ is evens and odds: two infinite pieces. $\mathbb{N} \cup \{1\} \cup \{2\}$: two finite ones.
:::

:::answer
At least one piece is infinite, and nothing more (1993). With **infinitely many** pieces even that is wrong: $\mathbb{N} = \{0\} \cup \{1\} \cup \cdots$
:::
::::

**Recap.** Countable: each element has a finite waiting time on some list. Subsets, products of finitely many, and countable unions stay
countable.

## The diagonal: a set that no list can hold

:::intuition{#diagonal-intuition title="A stranger who differs from everybody" depth="standard"}
Somebody claims to have a complete list of all endless rows of 0 and 1. You build a new row like this: from row 1 take digit 1 and flip it, from row 2 take digit 2
and flip it, and so on. Could your row be on the list, say at place 57? No: it differs from row 57 at digit 57. It does not matter how clever the list is. **Every** list
misses the row that is made from it.
:::

**Try it: make a complete list.** Flip digits as you like. Then put the new row on the list and look again.

:::machine{#fig-diagonal spec="dm-03-diagonal" depth="quick"}
:::

- **Compare the next row** and see the one place where they differ.
- **Put it on the list:** the diagonal moves, and there is a new stranger at once.
- **Subsets of ℕ:** the same picture, read as sets. The new set holds exactly the $k$ that are not in set number $k$.

:::theorem{#diagonal-theorem name="Cantor's diagonal argument" depth="standard"}
The set of all endless rows of 0 and 1 is uncountable. The same holds for all functions $\mathbb{N} \to \{0, 1\}$, for $P(\mathbb{N})$ and for the real numbers.
:::

:::proof{#proof-diagonal of="Cantor's diagonal argument" depth="standard"}
**Idea first:** take any list and build one row that is not on it.

- Let $r_0, r_1, r_2, \dots$ be any list of rows. Define $d$ by $d(k) = 1 - r_k(k)$.
- $d$ is a row of 0 and 1, and $d \ne r_k$ for every $k$, because they differ at place $k$. So the list is not complete.
- A function $\mathbb{N} \to \{0, 1\}$ **is** such a row, and a subset of $\mathbb{N}$ is its row of "in or out".
- For real numbers read a row of digits 0 and 1 as the decimal number $0.d_0d_1d_2\dots$ Different rows give different numbers, so there are at least as many.
:::

:::theorem{#cantor-theorem name="A power set is always larger" depth="standard"}
For **every** set $A$ there is no onto function $f : A \to P(A)$. So $|A| < |P(A)|$.
:::

:::proof{#proof-cantor of="a power set is always larger" depth="standard"}
**Idea first:** the diagonal again, now without a drawing.

- Given $f$, let $D = \{x \in A : x \notin f(x)\}$.
- Suppose $D = f(d)$. If $d \in D$, then $d \notin f(d) = D$. If $d \notin D$, then $d \in D$ by definition. Both are impossible.
- So $D$ is never a value of $f$.
:::

:::trap{#trap-direction title="From where to where?" depth="quick"}
Functions $\{0, 1\} \to \mathbb{N}$ are pairs of numbers: countable. Functions $\mathbb{N} \to \{0, 1\}$ are endless rows: uncountable. In the same way **finite** subsets of
$\mathbb{N}$ are countable and **all** subsets are not. The 2018 question puts both next to each other.
:::

## Worked examples: uncountable or not?

::::example{#ex-un-row level="easy" title="Build the stranger" depth="quick"}
Row $k$ of a list ($k = 1, 2, 3, \dots$) has a 1 exactly at the places that are multiples of $k$. Which row does the diagonal argument build?

:::step{why="Find digit $k$ of row $k$."}
$k$ is a multiple of $k$, so it is always 1.
:::

:::step{why="Flip each."}
The new row is $0, 0, 0, \dots$
:::

:::step{why="Check that it is not on the list."}
Every row of the list has at least one 1.
:::

:::answer
The row of zeros.
:::
::::

::::example{#ex-un-irrational level="medium" title="The irrational numbers" depth="standard"}
Are the irrational numbers countable?

:::step{why="Relate them to sets whose size is known."}
$\mathbb{R}$ is the union of the rational and the irrational numbers.
:::

:::step{why="Suppose they were countable."}
Then $\mathbb{R}$ would be a union of two countable sets, so countable: contradiction.
:::

:::answer
Uncountable. Taking a countable set away from an uncountable one always leaves an uncountable one.
:::
::::

::::example{#ex-un-programs level="gate" title="More questions than programs" depth="standard"}
Show that some set of natural numbers has no program that prints "yes" exactly for its members.

:::step{why="Count the programs."}
A program is a finite text, so there are countably many.
:::

:::step{why="Count the sets of natural numbers."}
$P(\mathbb{N})$ is uncountable.
:::

:::step{why="Each program answers for one set at most."}
So the programs cover only countably many sets.
:::

:::answer
Uncountably many sets have no program. This is the first result of the chapter on undecidable problems in Theory of Computation.
:::
::::

::::example{#ex-un-mixed level="gate" title="Sort them" depth="standard"}
Countable or not: (i) the points $(x, y)$ with rational coordinates; (ii) circles with a rational centre and a real radius; (iii) endless rows of 0 and 1 with only finitely many 1s?

:::step{why="(i) is a product of two countable sets."}
Countable.
:::

:::step{why="(ii) has one free real number."}
Already the circles around $(0, 0)$ are as many as the positive real numbers: uncountable.
:::

:::step{why="(iii) A row with finitely many 1s is a finite subset of ℕ."}
Countable, although the rows are endless. The diagonal argument does not work here: the new row may have infinitely many 1s.
:::

:::answer
Countable, uncountable, countable.
:::
::::

**Recap.** Flip the diagonal and you leave every list. $P(A)$ is larger than $A$, always. One free endless choice makes a set
uncountable.

## Induction: one push and a step that reaches

:::intuition{#domino-intuition title="Dominoes need two things" depth="standard"}
A row of dominoes falls if

- **somebody pushes one** (the base case), and
- **each one, when it falls, hits the next** (the step).

If the push is missing, the best step moves nothing. If a single gap is too wide, everything behind it stays up. And if each one hits only the **third** one behind it, you
must push three.
:::

**Try it: push, and see how far it goes.** An arch is a step that is proved. A domino whose statement is false cannot be pushed.

:::machine{#fig-domino spec="dm-03-domino" depth="quick"}
:::

- **1995:** $2^n > n^2$ is true for $n = 1$, but this push reaches nothing. Push 5.
- **Stamps:** the step adds one stamp of 3 rupees. Find the three pushes that make all of them fall.
- **Horses:** the base is right, and the step has one gap, at the very start. That is enough to break the proof.

:::theorem{#induction name="Induction, and strong induction" depth="standard"}
Let $P(n)$ be a statement for each integer $n \ge n_0$.

- **Induction:** if $P(n_0)$ is true, and $P(k)$ gives $P(k + 1)$ for every $k \ge n_0$, then $P(n)$ is true for all $n \ge n_0$.
- **Strong induction:** in the step you may use **all** of $P(n_0), \dots, P(k)$. If the step goes back by $s$, you need $s$ base cases in a row.
:::

:::proof{#proof-induction of="induction" depth="standard"}
**Idea first:** look at the first domino that stays up.

- Suppose some $P(n)$ is false, and let $m$ be the smallest such $n$. It exists, because every non-empty set of natural numbers has a smallest element.
- $m \ne n_0$, since $P(n_0)$ is true. So $m - 1 \ge n_0$, and $P(m - 1)$ is true.
- The step gives $P(m)$: contradiction.
:::

:::trick{#trick-induction title="Four lines that every induction needs" depth="standard"}
1. **Say $P(n)$** as a complete sentence with $n$ in it.
2. **Base:** check the first value, or the first few.
3. **Step:** write "let $P(k)$ be true for some $k \ge n_0$", and write down what $P(k + 1)$ says **before** you compute.
4. **Use $P(k)$** visibly, and say where $k \ge n_0$ is needed.

**When it fails:** when the step is shown for $k \ge 3$ only and the base is $n = 1$. The two must meet.
:::

:::trap{#trap-horses title="All horses have the same colour" depth="quick"}
"Take $k + 1$ horses. The first $k$ have one colour, the last $k$ have one colour, and the groups overlap. So all have one colour." For $k + 1 = 2$ the groups are $\{1\}$ and
$\{2\}$: they do **not** overlap. The step from 1 to 2 fails, and with it everything.
:::

## Worked examples: induction

::::example{#ex-in-power level="easy" title="2ⁿ beats n²" depth="quick"}
Prove $2^n > n^2$ for all $n \ge 5$.

:::step{why="Base: check the first value."}
$2^5 = 32 > 25 = 5^2$.
:::

:::step{why="Step: let $2^k > k^2$ for some $k \ge 5$. The goal is $2^{k+1} > (k + 1)^2$."}
$2^{k+1} = 2 \cdot 2^k > 2k^2$.
:::

:::step{why="It is enough that $2k^2 \ge (k + 1)^2$."}
$2k^2 - (k+1)^2 = k^2 - 2k - 1 = (k - 1)^2 - 2 \ge 14$ for $k \ge 5$.
:::

:::answer
Proved. The step works from $k = 3$ on, but the statement is false for 2, 3 and 4, so 5 is the right base.
:::
::::

::::example{#ex-in-polygon level="medium" title="Diagonals of a polygon" depth="standard"}
Prove that a convex polygon with $n \ge 3$ corners has $\frac{n(n-3)}{2}$ diagonals.

:::step{why="Base: a triangle."}
No diagonals, and $\frac{3 \cdot 0}{2} = 0$.
:::

:::step{why="Step: add a corner $v$ between two neighbours $u$ and $w$ of a polygon with $k$ corners. Count what is new."}
From $v$ there are diagonals to all corners but $u$ and $w$: $k - 2$. The old side $uw$ becomes a diagonal: 1 more.
:::

:::step{why="Add the old ones, which are known."}
$\frac{k(k-3)}{2} + k - 1 = \frac{k^2 - k - 2}{2} = \frac{(k+1)(k-2)}{2}$, the formula for $k + 1$.
:::

:::answer
Proved. The old side that turns into a diagonal is what most answers of 1998 forget.
:::
::::

::::example{#ex-in-stamps level="gate" title="Stamps of 4 and 5" depth="standard"}
Which amounts can be paid with stamps of 4 and 5 rupees? Prove that from some amount on all can.

:::step{why="Try small ones."}
4, 5, 8, 9, 10, 12, 13, 14, 15, … The last gap is 11.
:::

:::step{why="Step: add one stamp of 4. It goes from $k$ to $k + 4$."}
So four base cases in a row are needed.
:::

:::step{why="Base cases."}
$12 = 4 + 4 + 4$, $13 = 4 + 4 + 5$, $14 = 4 + 5 + 5$, $15 = 5 + 5 + 5$.
:::

:::answer
All amounts from 12 on. For two values without a common factor, the last gap is $ab - a - b$; here $20 - 9 = 11$.
:::
::::

::::example{#ex-in-two level="gate" title="Two variables" depth="standard"}
Let $s(n) = 0 + 1 + \dots + n$. Prove $s(m + n) = s(m) + s(n) + mn$ for all natural $m, n$.

:::step{why="Keep $m$ fixed and do the induction over $n$."}
$P(n)$: the equation holds for this $n$ and our $m$.
:::

:::step{why="Base $n = 0$."}
$s(m) = s(m) + 0 + 0$.
:::

:::step{why="Step: the last number of the sum is split off."}
$s(m + k + 1) = s(m + k) + (m + k + 1) = s(m) + s(k) + mk + m + k + 1$.
:::

:::step{why="Collect what belongs together."}
$s(k) + (k + 1) = s(k + 1)$ and $mk + m = m(k + 1)$.
:::

:::answer
Proved for every $m$, since $m$ was any number (GATE 2001).
:::
::::

**Recap.** Base and step must meet. A step of width $s$ needs $s$ base cases. Look for the smallest case in which the step breaks.

## Other ways to prove

:::intuition{#proof-intuition title="Choose the side on which you know more" depth="standard"}
You want "if $P$, then $Q$". You may start from $P$ and walk to $Q$. You may also start from "not $Q$" and walk to "not $P$", which is the same promise. Take the side that gives
you something to compute with. "$n$ is odd" is a formula, $n = 2k + 1$. "$n^2$ is even" is hard to start from.
:::

:::table{#methods title="Five ways to prove" depth="quick"}
| Way | You do | Good for |
|:--|:--|:--|
| Direct | assume $P$, reach $Q$ | formulas |
| Contrapositive | assume $\neg Q$, reach $\neg P$ | when $\neg Q$ gives a formula |
| Contradiction | assume $P$ and $\neg Q$, reach something impossible | "there is no …", "irrational" |
| Cases | split into cases that cover everything | parity, signs, remainders |
| Example, counterexample | show one object | "there is", or refuting "for all" |
:::

:::theorem{#gcd-lcm name="gcd times lcm" depth="standard"}
For positive integers $a$ and $b$: $\gcd(a, b) \cdot \operatorname{lcm}(a, b) = a \cdot b$.
:::

:::proof{#proof-gcd of="gcd times lcm" depth="standard"}
**Idea first:** write both numbers with the same primes, and look at one prime at a time.

- Let $p$ have the exponent $x$ in $a$ and $y$ in $b$. In the gcd it has $\min(x, y)$, in the lcm $\max(x, y)$.
- One of $x, y$ is the smaller and the other the larger, so $\min(x, y) + \max(x, y) = x + y$. That is the exponent in $a \cdot b$.
- This holds for every prime, so the two products are equal. It fails for three numbers: $\gcd(2, 2, 2) \cdot \operatorname{lcm}(2, 2, 2) = 4 \ne 8$.
:::

## Worked examples: choosing a proof

::::example{#ex-pr-even level="easy" title="The contrapositive" depth="quick"}
Prove: if $n^2$ is even, then $n$ is even.

:::step{why="Start from the other end: let $n$ be odd."}
$n = 2k + 1$.
:::

:::step{why="Compute."}
$n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$ is odd.
:::

:::answer
So an even square needs an even number.
:::
::::

::::example{#ex-pr-root level="medium" title="The contradiction" depth="standard"}
Prove that $\sqrt{2}$ is irrational.

:::step{why="Assume the opposite, in lowest terms."}
$\sqrt{2} = \frac{p}{q}$ without a common factor, so $p^2 = 2q^2$.
:::

:::step{why="Use the last example twice."}
$p^2$ is even, so $p = 2r$. Then $4r^2 = 2q^2$, so $q^2 = 2r^2$ is even, and $q$ is even.
:::

:::step{why="Find the clash."}
$p$ and $q$ have the common factor 2.
:::

:::answer
The assumption was wrong: $\sqrt{2}$ is irrational.
:::
::::

::::example{#ex-pr-exists level="gate" title="One example is enough" depth="standard"}
True or false: (i) there are irrational $x$ and $y$ with $x + y$ rational; (ii) there are infinite sets $A$, $B$, $C$ with $A \cap (B \cup C)$ finite; (iii) the sum of two irrational numbers is always irrational?

:::step{why="(i) and (ii) say ‘there is’, so look for one example."}
$x = \sqrt{2}$, $y = -\sqrt{2}$: the sum is 0. True.
:::

:::step{why="For (ii) keep the sets apart."}
$A$ = even numbers, $B$ = $C$ = odd numbers: the intersection is empty. True.
:::

:::step{why="(iii) says ‘always’, so one counterexample refutes it."}
The example of (i).
:::

:::answer
True, true, false. GATE 2001 asks (i) and (ii).
:::
::::

::::example{#ex-pr-cases level="gate" title="By cases" depth="standard"}
Prove that $n^3 - n$ is divisible by 6 for every integer $n$.

:::step{why="Factor it."}
$n^3 - n = (n - 1)\,n\,(n + 1)$, three neighbours.
:::

:::step{why="Cases by the remainder modulo 2, then modulo 3."}
Among two neighbours one is even. Among three neighbours one is a multiple of 3.
:::

:::step{why="Put them together."}
2 and 3 have no common factor, so 6 divides the product.
:::

:::answer
Proved. An induction works too, but the cases show **why**.
:::
::::

::::check{#check-proofs title="Quick check" depth="quick"}
You know $P(1)$ and $P(2)$, and that $P(k)$ gives $P(k + 2)$ for all $k \ge 1$. For which $n$ is $P(n)$ proved?

:::answer
For all $n \ge 1$: 1 pushes the odd numbers, 2 the even ones.
:::
::::

:::world{#world-proofs depth="standard"}
- **Limits of computers:** the diagonal argument shows that no program can decide whether every program halts.
- **Loops:** a loop invariant is an induction. The base is "before the loop", the step is "one more round".
- **Recursive programs:** merge sort is right by strong induction over the length of the list.
- **Databases and formats:** a pairing function packs two numbers into one key and unpacks them again without loss.
:::

**Recap.** "There is": one example. "For all": a proof. If $Q$ is hard to reach, start from not $Q$.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1991-b-15-a" tests="gcd-lcm,proof-gcd" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-8-3" tests="ex-ca-pieces" depth="standard"}
:::

:::pyq{id="cse-1994-a-3-9" tests="countable-rules,proof-countable" depth="standard"}
:::

:::pyq{id="cse-1995-b-71" tests="ex-in-power" depth="standard"}
:::

:::pyq{id="cse-1998-b-62-a" tests="ex-in-polygon" depth="standard"}
:::

:::pyq{id="cse-2001-a-27" tests="ex-pr-exists" depth="standard"}
:::

:::pyq{id="cse-2001-b-51-b" tests="ex-in-two" depth="standard"}
:::

:::pyq{id="cse-2018-cs-27" tests="ex-ca-fourth,trap-direction" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-03-05-q01" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q02" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q03" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q04" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q05" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q06" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q07" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q08" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q09" depth="standard"}
:::

:::practice{id="nx-dm-03-05-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Countability and proofs on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Same size | there is a bijection |
| Countable | fits on a list; one-to-one into $\mathbb{N}$ |
| Countable sets | $\mathbb{Z}$, $\mathbb{Q}$, $\mathbb{N} \times \mathbb{N}$, finite strings, finite subsets, programs |
| Uncountable sets | $P(\mathbb{N})$, functions $\mathbb{N} \to \{0, 1\}$, $\mathbb{R}$, irrational numbers |
| Diagonal | $d(k) = 1 - r_k(k)$ is on no list |
| Cantor | $\lvert A\rvert < \lvert P(A)\rvert$ for every set |
| Pairs as numbers | $\frac{(a+b)(a+b+1)}{2} + b$, or $(2a+1)2^b - 1$ |
| Induction | base and step must meet |
| Step of width $s$ | $s$ base cases in a row |
| gcd and lcm | $\gcd(a, b) \cdot \operatorname{lcm}(a, b) = ab$, for two numbers |
:::

## Common mistakes

- Taking "infinite" for "uncountable". $\mathbb{Q}$ is infinite and countable.
- Swapping $\{0, 1\} \to \mathbb{N}$ and $\mathbb{N} \to \{0, 1\}$.
- Using the diagonal argument without checking that the new row belongs to the set.
- Starting an induction at a value from which the step does not carry.
- Proving $P(k + 1)$ without ever using $P(k)$, or assuming $P(k + 1)$ itself.
- Giving an example as the proof of a "for all" statement.
