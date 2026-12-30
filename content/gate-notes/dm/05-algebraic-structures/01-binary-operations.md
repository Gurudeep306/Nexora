---
id: binary-operations
subject: dm
chapter: algebraic-structures
title: Operations, semigroups and monoids
order: 1
prerequisites: [functions]
pyq_topics: [dm/groups]
est_minutes: 55
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every table, triple, identity, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l5_01_operations.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications; J. A. Gallian, Contemporary Abstract Algebra (binary operations)."
updated: "2026-12-29"
---

You must add a column of a million numbers, and you have eight computers. So you cut the column into eight parts, let each computer add its own part, and add the eight results.
Nobody doubts that this gives the right total. Now replace "add" by "subtract". The same plan gives nonsense. What does addition have that subtraction does not have?

:::why{#why-operations depth="quick"}
- **The problem:** A program combines things in pairs: numbers, strings, tables, colours, access rights. It combines thousands of them, one pair after the other.
- **The obvious way:** Work strictly from left to right.
- **Where it hurts:** That is slow, and it cannot be shared between computers. But who says that another grouping gives the same?
- **The idea:** Do not look at what the things are. Look only at the **laws** that the combining obeys. One law, associativity, allows every grouping. A second one, an identity, gives a safe value to start with. Then one plan works for numbers, strings and everything else that obeys the laws.
:::

:::terms{#terms-operations depth="quick"}
- **Binary operation:** a rule that takes two elements of a set and gives back one element **of the same set**. We write $a * b$.
- **Closed:** the result never leaves the set.
- **Associative:** the brackets do not matter: $(a * b) * c = a * (b * c)$.
- **Commutative:** the order of the two does not matter: $a * b = b * a$.
- **Identity:** an element that changes nothing, like 0 for $+$ and 1 for $\times$.
- **Inverse of $a$:** the element that undoes $a$ and leads back to the identity.
:::

## Where this fits

- An operation on $S$ is a [function](lesson:functions) $S \times S \to S$. "Closed" says no more than that every value lies in $S$.
- The [next lesson](lesson:groups) asks for all laws together. That is a group.
- Strings under concatenation come back in every lesson on languages and automata.

:::table{#radar title="GATE radar: operations" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 12 (1993–2025) |
| Pattern 1 | A new rule: is it associative, commutative? 1994, 2013, 2024 |
| Pattern 2 | Is there an identity? 1997, IT 2006 |
| Pattern 3 | Monoid or group? 1997, 2003, 2025 |
| Pattern 4 | A proof with nothing but associativity: 1993, 1998 |
| Pattern 5 | Equations read from a table: 2003 |
| What examiners test | an identity must work on **both** sides, and must lie **in the set** |
:::

## Five questions about an operation

:::intuition{#table-intuition title="An operation is a table" depth="standard"}
On a small set you can write the whole operation down: rows for the first element, columns for the second, results in the cells. Then every law is something you can **see**, or at least check with a finger:

- **Closed:** every cell holds an element of the set.
- **Identity:** one row repeats the head of the table, and the column of the same element repeats the side.
- **Commutative:** the table is its own mirror image in the falling diagonal.
- **Inverse:** the identity stands in the cell of $a$ and $b$, and also in the cell of $b$ and $a$.

Only associativity cannot be seen. It is about three elements, and a table shows two.
:::

**Try it: tap a law to see the evidence, or tap a result and break the law.**

:::machine{#fig-table spec="dm-05-table" depth="quick"}
:::

- **Left one wins:** it is associative, but not commutative. That is one possible answer to the 1994 question.
- **2003, +:** a set can have an identity and inverses, and still fail to be associative.
- **2006, × modulo 10:** seven numbers, and most products leave the set. No other question makes sense then.

:::definition{#laws-def term="The laws of an operation" depth="quick"}
Let $*$ be an operation on a set $S$, that is, a function $S \times S \to S$.

- **Associative:** $(a * b) * c = a * (b * c)$ for **all** $a, b, c \in S$.
- **Commutative:** $a * b = b * a$ for all $a, b \in S$.
- **Identity:** an $e \in S$ with $e * a = a$ **and** $a * e = a$ for all $a \in S$.
- **Inverse of $a$:** a $b \in S$ with $a * b = e$ **and** $b * a = e$. It needs an identity first.
- **Idempotent:** an element with $a * a = a$.
:::

:::table{#ladder title="The ladder of structures" depth="quick"}
| Name | Closed | Associative | Identity | Inverses | Example |
|:--|:--|:--|:--|:--|:--|
| Semigroup | yes | yes | | | positive integers under $+$ |
| Monoid | yes | yes | yes | | all strings under concatenation |
| Group | yes | yes | yes | yes | all integers under $+$ |
| Abelian group | yes | yes | yes | yes | the same, because $+$ is also commutative |
:::

Each step keeps everything below it. Every group is a monoid, and every monoid is a semigroup. A monoid or semigroup is called **abelian** or commutative as well if $a * b = b * a$ always holds.

:::theorem{#one-identity name="Never two identities, never two inverses" depth="standard"}
- An operation has at most one identity.
- In a monoid each element has at most one inverse.
:::

:::proof{#proof-one-identity of="never two identities, never two inverses" depth="standard"}
**Idea first:** let the two candidates meet.

- Let $e$ and $f$ both be identities. Then $e * f = f$, because $e$ changes nothing, and $e * f = e$, because $f$ changes nothing. So $e = f$.
- Let $b$ and $c$ both be inverses of $a$. Then $b = b * e = b * (a * c) = (b * a) * c = e * c = c$. The brackets moved in the middle: here associativity is used.
:::

:::trap{#trap-one-side title="One side is not enough" depth="quick"}
For $a * b = a^b$ on the positive integers, $a^1 = a$ for every $a$. So 1 works from the right. But $1^a = 1$, not $a$. So 1 does not work from the left, and there is **no** identity. This is item 3 of the IT 2006 question.
:::

:::trick{#trick-solve-identity title="Solve for the identity" depth="standard"}
Do not guess the identity. Write $a * e = a$ and solve for $e$.

- If the answer contains $a$, there is no identity, because $e$ must be the same for all $a$.
- If it is a fixed number, check that it lies in the set, and check the other side.

**Example:** $a * e = a + e - 3 = a$ gives $e = 3$. **When it fails:** never, but for rules like max, solving means thinking: $\max(a, e) = a$ needs $e \le a$ for all $a$, so $e$ must be the smallest element of the set.
:::

## Worked examples: laws and identities

::::example{#ex-op-minus level="easy" title="Subtraction" depth="quick"}
Which laws does $a * b = a - b$ have on the integers?

:::step{why="Closed?"}
The difference of two integers is an integer. Yes.
:::

:::step{why="Commutative?"}
$5 - 3 = 2$, but $3 - 5 = -2$. No.
:::

:::step{why="Associative?"}
$(5 - 3) - 1 = 1$, but $5 - (3 - 1) = 3$. No.
:::

:::step{why="Identity?"}
$a - 0 = a$, but $0 - a = -a$. Only from the right, so no.
:::

:::answer
Only closed. That is why the eight computers fail with subtraction.
:::
::::

::::example{#ex-op-hidden level="medium" title="A hidden multiplication" depth="standard"}
On the integers let $a * b = a + b - ab$. Is it associative? Is there an identity? Which elements have an inverse?

:::step{why="Rewrite the rule."}
$1 - a * b = 1 - a - b + ab = (1 - a)(1 - b)$. So if we write $a' = 1 - a$, the operation multiplies the numbers with a prime.
:::

:::step{why="Associative?"}
Multiplication is, so this is too: $1 - (a * b) * c = (1 - a)(1 - b)(1 - c)$, the same for both groupings.
:::

:::step{why="Identity: solve $a + e - ae = a$."}
$e(1 - a) = 0$ for all $a$ gives $e = 0$.
:::

:::step{why="Inverse: solve $a + b - ab = 0$."}
$(1 - a)(1 - b) = 1$ in integers needs $1 - a = 1$ or $1 - a = -1$. So $a = 0$ or $a = 2$.
:::

:::answer
Associative and commutative, with identity 0. Only 0 and 2 have an inverse, each its own. So it is an abelian monoid, not a group.
:::
::::

::::example{#ex-op-max level="gate" title="The maximum" depth="standard"}
Is $(S, \max)$ a monoid for $S$ the integers, for $S$ the non-negative integers, for $S = \{1, \dots, 9\}$?

:::step{why="Associative in all three."}
Both sides are the greatest of the three numbers.
:::

:::step{why="Identity: $\max(a, e) = a$ for all $a$ means that $e$ is the smallest element."}
The integers have none. The others have 0 and 1.
:::

:::step{why="Inverses: $\max(a, b) = e$ forces $a = b = e$."}
So only $e$ has one.
:::

:::answer
A semigroup only, a monoid, a monoid. None is a group. The first is the answer of 1997: "none of the above".
:::
::::

::::example{#ex-op-count level="gate" title="Count the operations" depth="standard"}
How many operations are there on a set with 3 elements? How many of them are commutative? How many have a given element $e$ as identity?

:::step{why="A table has $3^2 = 9$ cells with 3 choices each."}
$3^9 = 19683$.
:::

:::step{why="Commutative: the cells on the diagonal and above it are free, the others copy them."}
$3 + 3 = 6$ cells: $3^6 = 729$.
:::

:::step{why="The row and the column of $e$ are fixed."}
That leaves $2 \cdot 2 = 4$ cells: $3^4 = 81$.
:::

:::answer
$19683$, $729$ and $81$. For $n$ elements: $n^{n^2}$, $n^{n(n+1)/2}$ and $n^{(n-1)^2}$.
:::
::::

**Recap.** Ask in this order: closed, associative, identity, inverses. An identity works from both sides, lies in the set, and there is at most one.

## Do the brackets matter?

:::intuition{#assoc-intuition title="Two trees with the same leaves" depth="standard"}
$(a * b) * c$ and $a * (b * c)$ use the same three elements in the same order. Only the tree above them differs: one joins the left pair first, the other the right pair. "Associative" says that both trees always end in the same value.

- To **refute** it, one triple is enough. Try small numbers, and take the third one different from the first.
- To **prove** it, work out both sides with letters. A million correct examples prove nothing.
:::

**Try it: change the three numbers, or write your own rule.** The figure searches for a triple that fails.

:::machine{#fig-rule spec="dm-05-rule" depth="quick"}
:::

- **2013, $a^2 + b^2$:** order does not matter, grouping does. So commutative does not give associative.
- **2024, two rules:** the second operation joins the picture. Look at the last two lines.
- **Your own rule:** try `a + b + ab`, `|a - b|` and `a`. One of the three is not associative.

:::trick{#trick-assoc title="Compare how often each letter is touched" depth="standard"}
For rules like $a * b = xa + yb$ with fixed numbers $x, y$, look at the outer letters:

$$(a * b) * c = x^2 a + xy\,b + y\,c, \qquad a * (b * c) = x\,a + xy\,b + y^2 c.$$

They agree for all numbers only if $x^2 = x$ and $y^2 = y$. So $x$ and $y$ must be 0 or 1. This answers $a + 2b$ (2024), $a - b$ and $2a + 2b$ at one glance.

**When it fails:** for rules with other terms, such as $a + b - ab$. There, expand both sides.
:::

:::table{#four-cases title="Associative and commutative do not follow from each other" depth="quick"}
| | commutative | not commutative |
|:--|:--|:--|
| **associative** | $a + b$, $ab$, $\max(a, b)$, $\gcd(a, b)$ | concatenation of strings, composition of functions, product of matrices, "left one wins" |
| **not associative** | $a^2 + b^2$, $\lvert a - b \rvert$, the average $\frac{a + b}{2}$ | $a - b$, $a^b$, $a + 2b$ |
:::

:::definition{#distributive-ops term="One operation spreads over another" depth="quick"}
$\circ$ is **distributive over** $*$ if for all $a, b, c$

$$a \circ (b * c) = (a \circ b) * (a \circ c) \quad\text{and}\quad (b * c) \circ a = (b \circ a) * (c \circ a).$$

The order of the names matters: $\times$ is distributive over $+$, but $+$ is not distributive over $\times$, because $2 + 3 \cdot 4 = 14$ and $(2 + 3)(2 + 4) = 30$.
:::

## Worked examples: brackets

::::example{#ex-br-diff level="easy" title="The distance" depth="quick"}
Is $a * b = |a - b|$ associative on the integers?

:::step{why="Try three small numbers."}
$a = 1, b = 2, c = 3$: $(1 * 2) * 3 = |1 - 3| = 2$.
:::

:::step{why="The other grouping."}
$1 * (2 * 3) = |1 - 1| = 0$.
:::

:::answer
No. It is commutative, and $0$ satisfies $a * 0 = |a|$, so 0 is an identity only on the non-negative integers.
:::
::::

::::example{#ex-br-spread level="medium" title="Which one spreads?" depth="standard"}
On the positive integers let $a \circ b = 3ab$ and $a * b = a + b$. Is $\circ$ associative? Is it distributive over $*$?

:::step{why="Associative: work out both sides."}
$(a \circ b) \circ c = 3(3ab)c = 9abc$ and $a \circ (b \circ c) = 3a(3bc) = 9abc$.
:::

:::step{why="Distributive: put $b + c$ in."}
$a \circ (b + c) = 3ab + 3ac$, which is $(a \circ b) + (a \circ c)$. The other side works too, because $\circ$ is commutative.
:::

:::answer
Yes, both. But it has no identity: $3ae = a$ needs $e = \frac13$, which is not in the set.
:::
::::

::::example{#ex-br-table level="gate" title="Solve equations in a table" depth="standard"}
On $\{a, b, c\}$ an operation is given by the rows $a$: $a\ b\ c$, $b$: $b\ c\ a$, $c$: $c\ a\ b$. How many pairs $(x, y)$ satisfy $(b * x) * y = a$?

:::step{why="Read the row of $b$."}
$b * x$ is $b, c, a$ for $x = a, b, c$.
:::

:::step{why="For each value look for $a$ in its row."}
Row $b$ has an $a$ under $c$, row $c$ under $b$, row $a$ under $a$. Exactly one $y$ each time.
:::

:::answer
3 pairs: $(a, c), (b, b), (c, a)$. In a table whose rows hold every element once, the last unknown always has exactly one solution. The table of 2003 is not like that, so there you must try all 9 pairs.
:::
::::

::::example{#ex-br-matrix level="gate" title="Two by two" depth="standard"}
How many of the 16 operations on $\{0, 1\}$ are commutative? Is NAND, with $a * b = \neg(a \wedge b)$, associative?

:::step{why="Commutative: the cells for $01$ and $10$ agree."}
3 free cells: $2^3 = 8$.
:::

:::step{why="NAND: try $0, 0, 1$."}
$(0 * 0) * 1 = 1 * 1 = 0$, but $0 * (0 * 1) = 0 * 1 = 1$.
:::

:::answer
8 are commutative. NAND is commutative, but not associative: a NAND gate with three inputs is **not** two NAND gates in a row.
:::
::::

:::viz{#viz-brackets spec="five-brackets" mode="animate" depth="standard"}
:::

:::theorem{#general-assoc name="One law for all lengths" depth="standard"}
If $*$ is associative, then every way to put brackets into $a_1 * a_2 * \dots * a_n$ gives the same result. So we may leave the brackets out.
:::

:::proof{#proof-general-assoc of="one law for all lengths" depth="standard"}
**Idea first:** push every bracket to the left. By induction on $n$, with $n = 3$ given.

- Some last step joins two parts: $X * Y$, where $Y$ ends with $a_n$.
- If $Y = a_n$ alone, then $X$ has $n - 1$ elements, and by the induction hypothesis its brackets may be put to the left.
- Otherwise, by the hypothesis, $Y = Y' * a_n$. Then $X * (Y' * a_n) = (X * Y') * a_n$ by the law for three, and we are in the first case.
- So each grouping equals the one that goes strictly from left to right.
:::

::::check{#check-power title="Quick check" depth="quick"}
In a semigroup we write $a^3$ for $a * a * a$. Why is $a * a^2 = a^2 * a$, even if $*$ is not commutative?

:::answer
Both are $a * a * a$ with different brackets: $a * (a * a) = (a * a) * a$. So powers of **one** element always commute with each other. This single line solves the 1993 question and the first part of 1998.
:::
::::

**Recap.** Refute with one triple, prove with letters. Commutative and associative are independent. "Spreads over" has a direction.

## Semigroups and monoids at work

:::intuition{#monoid-intuition title="Starting values" depth="standard"}
A loop that adds starts with 0. A loop that multiplies starts with 1. A loop that glues strings starts with the empty string. These are the identities, and a loop over an **empty** list returns exactly this value. A loop for the maximum of integers has no good starting value, and now you know why: there is no identity.
:::

:::table{#famous-monoids title="Monoids you will meet" depth="quick"}
| Set and operation | Identity | Commutative | Which elements have an inverse |
|:--|:--|:--|:--|
| $\Sigma^*$, concatenation | $\varepsilon$, the empty string | only if $\lvert\Sigma\rvert = 1$ | only $\varepsilon$ |
| all functions $S \to S$, composition | the function that changes nothing | only if $\lvert S \rvert \le 1$ | the bijections |
| $n \times n$ matrices, product | $I$ | only if $n = 1$ | those with determinant $\ne 0$ |
| $P(S)$, $\cup$ | $\varnothing$ | yes | only $\varnothing$ |
| $P(S)$, $\cap$ | $S$ | yes | only $S$ |
| functions to $\{0, 1, 2, \dots\}$, added value by value | the zero function | yes | only the zero function |
:::

- **2003:** strings under concatenation form no group. Lengths add up, so nothing glued to "ab" can give $\varepsilon$ again.
- **2025:** the last line of the table. $f_1(n) + f_2(n) = 0$ for non-negative numbers forces both to be 0.

:::theorem{#units-monoid name="The part that can be undone" depth="standard"}
In every monoid the elements that have an inverse form a group under the same operation. In particular $(a * b)^{-1} = b^{-1} * a^{-1}$.
:::

:::proof{#proof-units-monoid of="the part that can be undone" depth="standard"}
**Idea first:** socks and shoes. You put on socks, then shoes. You take off the shoes first.

- Let $a$ and $b$ have inverses. Then $(a * b) * (b^{-1} * a^{-1}) = a * (b * b^{-1}) * a^{-1} = a * a^{-1} = e$. The other order works in the same way.
- So $a * b$ has an inverse: the part is closed.
- $e$ is its own inverse, and $a^{-1}$ has the inverse $a$. Associativity is inherited.
:::

:::trick{#trick-proof-semigroup title="Proofs with nothing but associativity" depth="standard"}
If the question gives you only a semigroup, you have exactly one tool: write one product in two ways.

1. Take the element whose square is known, and put a third copy next to it: $a * (a * a) = (a * a) * a$.
2. Replace what is known on both sides.
3. In a small set, use that every product must be one of the few elements, and go through the cases.

**Why it works:** there is no identity and no inverse to cancel with. **When it fails:** do not cancel. From $a * x = a * y$ nothing follows in a semigroup.
:::

## Worked examples: semigroups and monoids

::::example{#ex-sg-two level="easy" title="Two elements" depth="quick"}
In a semigroup $\{p, q\}$ we know $p * p = q$. Show that $p * q = q * p$.

:::step{why="Replace $q$ by $p * p$."}
$p * q = p * (p * p)$.
:::

:::step{why="Move the brackets."}
$p * (p * p) = (p * p) * p = q * p$.
:::

:::answer
They are equal. This is part (a) of the 1993 question.
:::
::::

::::example{#ex-sg-two-b level="medium" title="The square of q" depth="standard"}
In the same semigroup show that $q * q = q$.

:::step{why="How many cases are there?"}
Two: the set is closed, so $p * q$ is $p$ or $q$.
:::

:::step{why="Case $p * q = p$."}
Then $q * q = (p * p) * q = p * (p * q) = p * p = q$.
:::

:::step{why="Case $p * q = q$."}
Then $q * q = p * (p * q) = p * q = q$.
:::

:::answer
In both cases $q * q = q$.
:::
::::

::::example{#ex-sg-never level="gate" title="Elements that never commute" depth="standard"}
In a semigroup, $a * b \ne b * a$ whenever $a \ne b$. Show $a * a = a$ and $a * b * a = a$.

:::step{why="Read the condition backwards."}
If $x * y = y * x$, then $x = y$. So look for things that commute.
:::

:::step{why="$a$ and $a * a$ commute."}
So $a * a = a$.
:::

:::step{why="Let $x = a * b * a$. Compare $a * x$ and $x * a$."}
$a * x = (a * a) * b * a = x$, and $x * a = a * b * (a * a) = x$.
:::

:::step{why="They commute."}
So $x = a$.
:::

:::answer
$a * b * a = a$. In the third part of 1998 the same idea shows $a * b * c = a * c$. An example of such a semigroup is "left one wins".
:::
::::

::::example{#ex-sg-functions level="gate" title="Functions on three elements" depth="standard"}
How many elements does the monoid of all functions $\{1, 2, 3\} \to \{1, 2, 3\}$ under composition have? How many have an inverse? How many are idempotent?

:::step{why="All functions."}
$3^3 = 27$.
:::

:::step{why="An inverse exists exactly for bijections."}
$3! = 6$.
:::

:::step{why="Idempotent: $f(f(x)) = f(x)$. So every value is sent to itself. Choose the set of values first, then send the others into it."}
With $k$ values: $\binom{3}{k} \cdot k^{3 - k}$, so $3 \cdot 1 + 3 \cdot 2 + 1 \cdot 1 = 10$.
:::

:::answer
27, 6 and 10.
:::
::::

:::world{#world-operations depth="standard"}
- **Adding up on many machines:** systems for big data split the work into parts and join the results. That is allowed exactly because the joining is associative, and an empty part returns the identity.
- **Undo in an editor:** changes to a text form a monoid under "one after the other". Only changes that can be undone have an inverse, so programs store what was deleted.
- **Graphics:** moving, turning and scaling a picture are matrices. Because their product is associative, a hundred steps are multiplied once and used for a million points.
- **Shared counters:** if the operation is also commutative, messages may arrive in any order.
- **Pattern matching:** strings under concatenation are the monoid on which all of automata theory stands.
:::

**Recap.** Semigroup: closed and associative. Monoid: also an identity. The elements with an inverse form a group inside.

## New structures from old ones

:::intuition{#carry-intuition title="Laws travel for free" depth="standard"}
You rarely have to check associativity from the start. If a rule is associative on a big set, it is associative on every part of that set: the part has fewer triples, and none of them is new. The same holds for pairs, for functions, and for a set whose elements only got new names.

What does **not** travel for free is what must **exist**: the part has to be closed, and it needs its own identity and inverses.
:::

:::definition{#homomorphism-def term="Homomorphism and isomorphism" depth="quick"}
Let $*$ be an operation on $S$ and $\circ$ one on $T$. A function $h: S \to T$ is a **homomorphism** if

$$h(a * b) = h(a) \circ h(b) \quad\text{for all } a, b \in S.$$

In words: first combine and then translate, or first translate and then combine. The result is the same. If $h$ is also a [bijection](lesson:functions), it is an **isomorphism**: both structures are the same table with other names.
:::

:::table{#travel title="What a new structure keeps" depth="quick"}
| New structure | Associative, commutative | Identity | Inverses |
|:--|:--|:--|:--|
| a closed part of $S$ | kept | must be checked | must be checked |
| pairs $(a, b)$, combined place by place | kept if both have it | $(e_1, e_2)$ | $(a^{-1}, b^{-1})$ |
| functions into $S$, combined value by value | kept | the function that is always $e$ | value by value |
| all images $h(a)$ of a homomorphism | kept | $h(e)$ | $h(a^{-1})$ |
:::

The third line answers the 2025 question at once: the functions to $\{0, 1, 2, \dots\}$ are as good as the numbers themselves. Those form an abelian monoid without inverses, and so do the functions.

:::trick{#trick-disguise title="Look for the disguise" depth="standard"}
Before you expand brackets, ask whether the rule is a known one with new names. Find $h$ with $h(a * b) = h(a) + h(b)$ or $h(a * b) = h(a) \cdot h(b)$.

- $a + b + 5$: with $h(a) = a + 5$ the numbers are added.
- $a + b + ab$: with $h(a) = 1 + a$ the numbers are multiplied.

If $h$ is one-to-one, the rule is associative and commutative without any more work. **When it fails:** many rules, like $a - b$, have no such $h$. Not finding one proves nothing.
:::

## Worked examples: carried over

::::example{#ex-new-part level="easy" title="A part with its own identity" depth="quick"}
Take multiplication modulo 6 on $\{0, 2, 4\}$. Is this a monoid, although 1 is missing?

:::step{why="Closed?"}
$2 \cdot 2 = 4$, $2 \cdot 4 = 8 \to 2$, $4 \cdot 4 = 16 \to 4$. Yes.
:::

:::step{why="Associative?"}
Inherited from multiplication modulo 6.
:::

:::step{why="Identity: look for a row that repeats the head."}
$4 \cdot 0 = 0$, $4 \cdot 2 = 2$, $4 \cdot 4 = 4$. So 4 is the identity.
:::

:::answer
Yes, with identity 4. A part can have another identity than the whole set.
:::
::::

::::example{#ex-new-length level="medium" title="Length is a homomorphism" depth="standard"}
Let $h(w)$ be the length of the string $w$ over $\{0, 1\}$. Is $h$ a homomorphism from strings under concatenation to numbers under $+$? Is it an isomorphism?

:::step{why="Combine, then translate."}
$h(uv) = \lvert uv \rvert = \lvert u \rvert + \lvert v \rvert$.
:::

:::step{why="Translate, then combine."}
$h(u) + h(v)$, the same.
:::

:::step{why="One-to-one?"}
$01$ and $10$ both have length 2.
:::

:::answer
A homomorphism, but no isomorphism. Over an alphabet with a single letter it is one: there a string is nothing but its length.
:::
::::

::::example{#ex-new-pairs level="gate" title="Pairs" depth="standard"}
On pairs of integers let $(a, b) * (c, d) = (a + c, \max(b, d))$. Which is the best name for this structure?

:::step{why="Each place is associative and commutative."}
So the pairs are too.
:::

:::step{why="Identity: it would be $(0, e)$ with $\max(b, e) = b$ for all integers $b$."}
There is no smallest integer, so there is none.
:::

:::answer
An abelian semigroup, not a monoid. With $b, d \ge 0$ it would be a monoid with identity $(0, 0)$.
:::
::::

::::example{#ex-new-log level="gate" title="Slide rule" depth="standard"}
Show that the positive real numbers under $\times$ and all real numbers under $+$ are isomorphic.

:::step{why="Which function turns a product into a sum?"}
$h(x) = \log_2 x$, because $\log_2(xy) = \log_2 x + \log_2 y$.
:::

:::step{why="Is it a bijection?"}
Yes, $y \mapsto 2^y$ undoes it.
:::

:::step{why="Check the identities."}
$h(1) = 0$.
:::

:::answer
They are isomorphic. For centuries people multiplied in this way: look up two logarithms, add them, look back.
:::
::::

**Recap.** Laws that hold for all elements are inherited. Things that must exist have to be found again.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1993-ii-c-28" tests="ex-sg-two,ex-sg-two-b" depth="standard"}
:::

:::pyq{id="cse-1994-a-2-2" tests="four-cases,laws-def" depth="standard"}
:::

:::pyq{id="cse-1997-a-16" tests="ex-op-max,trick-solve-identity" depth="standard"}
:::

:::pyq{id="cse-1998-b-64-a" tests="check-power,trick-proof-semigroup" depth="standard"}
:::

:::pyq{id="cse-1998-b-64-b" tests="ex-sg-never,trick-proof-semigroup" depth="standard"}
:::

:::pyq{id="cse-1998-b-64-c" tests="ex-sg-never,trick-proof-semigroup" depth="standard"}
:::

:::pyq{id="cse-2003-cs-38" tests="ex-br-table,table-intuition" depth="standard"}
:::

:::pyq{id="cse-2003-cs-7" tests="famous-monoids,ladder" depth="standard"}
:::

:::pyq{id="it-2006-cs-2" tests="trick-solve-identity,trap-one-side" depth="standard"}
:::

:::pyq{id="cse-2013-cs-1" tests="four-cases,assoc-intuition" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-42" tests="trick-assoc,distributive-ops" depth="standard"}
:::

:::pyq{id="cse-2025-1-cs-39" tests="travel,famous-monoids" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-05-01-q01" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q02" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q03" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q04" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q05" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q06" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q07" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q08" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q09" depth="standard"}
:::

:::practice{id="nx-dm-05-01-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Operations on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Operation | a function $S \times S \to S$; the result stays in $S$ |
| Associative | refute with one triple, prove with letters |
| $xa + yb$ | associative only if $x, y \in \{0, 1\}$ |
| Identity | solve $a * e = a$; the same $e$ for all $a$, in the set, from both sides |
| At most one | one identity, and in a monoid one inverse for each element |
| Semigroup | closed and associative |
| Monoid | also an identity |
| Group | also an inverse for every element |
| $(a * b)^{-1}$ | $b^{-1} * a^{-1}$: shoes before socks |
| Operations on $n$ elements | $n^{n^2}$, commutative $n^{n(n+1)/2}$ |
| Strings | a monoid, not a group |
| Homomorphism | $h(a * b) = h(a) \circ h(b)$ |
:::

## Common mistakes

- Checking the identity from one side only.
- Finding an $e$ that depends on $a$, or that lies outside the set.
- Believing that commutative implies associative. $a^2 + b^2$ is the counterexample.
- Calling something a group because it has an identity. Ask for the inverses.
- Cancelling in a semigroup.
- Mixing up which operation spreads over which.
