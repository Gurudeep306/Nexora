---
id: modular-rings-fields
subject: dm
chapter: algebraic-structures
title: Modular arithmetic, rings and fields
order: 4
prerequisites: [groups]
pyq_topics: [dm/groups]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every remainder, inverse, order, power, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l5_04_modular.py."
  - "Coverage from the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (number theory); J. A. Gallian, Contemporary Abstract Algebra (rings, integral domains, fields)."
updated: "2026-12-29"
---

What is the remainder of $13^{99}$ when you divide it by 17? The number $13^{99}$ has 111 digits. In 2016 you had about two minutes and only the calculator on the screen, which cannot hold 111 digits.
The answer is 4, and you can find it with three small multiplications. The powers of a number modulo 17 run in a circle, and once you know how long the circle is, 99 steps are the same as 3.

:::why{#why-modular depth="quick"}
- **The problem:** Computers have words of fixed length. Secure messages need calculations with numbers of 600 digits. Both must stay within a finite set.
- **The obvious way:** Calculate with the full numbers and take the remainder at the end.
- **Where it hurts:** $13^{99}$ has 111 digits, and a power as used in encryption would not fit into the universe.
- **The idea:** Take the remainder after **every** step. The result is the same, and no number ever gets large. The remainders form a small world with its own $+$ and $\times$. In some of these worlds you can even divide.
:::

:::terms{#terms-modular depth="quick"}
- **$a \equiv b \pmod n$:** $a$ and $b$ leave the same remainder modulo $n$, that is, $n$ divides $a - b$.
- **Inverse of $a$ modulo $n$:** a number $b$ with $ab \equiv 1$.
- **Order of $a$ modulo $n$:** the smallest $k \ge 1$ with $a^k \equiv 1$.
- **Ring:** a set with two operations, $+$ and $\times$, in which $+$ gives an abelian group.
- **Zero divisors:** $a \ne 0$ and $b \ne 0$ with $ab = 0$.
- **Field:** a ring in which you can divide by everything except 0.
:::

## Where this fits

- "Same remainder" is an [equivalence relation](lesson:equivalence-relations), and its classes are the cosets of the last lesson.
- That powers return to 1 is [Lagrange's theorem](lesson:subgroups-lagrange) for the group of numbers modulo $n$ that have an inverse.
- Error-correcting codes, hashing and RSA are built on this lesson.

:::table{#radar title="GATE radar: modular arithmetic, rings, fields" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 5 (1994–2019) |
| Pattern 1 | A large power modulo a prime: 2016, 2019 |
| Pattern 2 | The order of a number: IT 2007 |
| Pattern 3 | Ring or field: 1994, IT 2008 |
| What examiners test | reduce the exponent modulo $p - 1$, **not** modulo $p$ |
| In other subjects | RSA in Computer Networks, hash functions, cyclic codes |
:::

## Counting on a clock

:::intuition{#clock-intuition title="Remainders may be taken at any time" depth="standard"}
It is 10 o'clock. In 27 hours it is 1 o'clock, and you did not count to 37. You threw away two full rounds first. Full rounds never matter, so you may throw them away before you add, after you add, before you multiply, after you multiply. The result is always the same.
:::

:::theorem{#congruence-laws name="Calculating with remainders" depth="standard"}
If $a \equiv a'$ and $b \equiv b' \pmod n$, then $a + b \equiv a' + b'$, $a - b \equiv a' - b'$, $ab \equiv a'b'$ and $a^k \equiv a'^k$ for $k \ge 0$.
:::

:::proof{#proof-congruence-laws of="calculating with remainders" depth="standard"}
**Idea first:** write $a' = a + sn$ and $b' = b + tn$.

- $a' + b' = a + b + (s + t)n$.
- $a'b' = ab + (at + sb + stn)n$.
- The power is $k$ multiplications.
:::

:::trap{#trap-exponent title="The exponent is not a remainder" depth="quick"}
You may replace the **base** by its remainder, but not the exponent. $2^5 = 32 \equiv 2 \pmod 5$, but $2^0 = 1$, although $5 \equiv 0$. Exponents live on another clock: the one with as many hours as the order of the base.
:::

:::theorem{#inverse-mod name="Who has an inverse?" depth="standard"}
- $a$ has an inverse modulo $n$ exactly if $\gcd(a, n) = 1$.
- $ax \equiv b \pmod n$ has a solution exactly if $d = \gcd(a, n)$ divides $b$. Then it has exactly $d$ solutions among $0, \dots, n - 1$.
:::

:::proof{#proof-inverse-mod of="who has an inverse?" depth="standard"}
**Idea first:** Euclid's algorithm finds $x$ and $y$ with $ax + ny = \gcd(a, n)$.

- If the gcd is 1, then $ax = 1 - ny \equiv 1$. So $x$ is the inverse.
- If $d > 1$ divides $a$ and $n$, then $d$ divides $ax - kn$ for all $x$ and $k$. So $ax$ is never 1 modulo $n$, and $ax \equiv b$ needs $d \mid b$.
- $x \mapsto ax$ is a homomorphism on $\mathbb{Z}_n$. Its kernel has $d$ elements, so each value is taken $d$ times.
:::

:::theorem{#cancel-mod name="Cancelling modulo n" depth="standard"}
From $cx \equiv cy \pmod n$ it follows that $x \equiv y \pmod{\frac{n}{\gcd(c, n)}}$. If $c$ and $n$ share no factor, you may simply cancel $c$.
:::

:::proof{#proof-cancel-mod of="cancelling modulo n" depth="standard"}
**Idea first:** $n$ divides $c(x - y)$. Take the common factor out of both.

- Let $d = \gcd(c, n)$. Then $\frac{n}{d}$ divides $\frac{c}{d}(x - y)$.
- $\frac{n}{d}$ and $\frac{c}{d}$ share no factor any more. So $\frac{n}{d}$ divides $x - y$.
:::

**Example:** $6x \equiv 6 \cdot 5 \pmod{15}$. Here $d = 3$, so you know only that $x \equiv 5 \pmod 5$, that is, $x \equiv 0 \pmod 5$. And indeed $x = 0, 5, 10$ all work. If you cancel carelessly, you lose two of the three solutions, and in an exam this is the difference between 1 and 3.

:::trick{#trick-euclid title="The inverse by hand" depth="standard"}
Small $n$: look for a number of the form $1 + kn$ that $a$ divides. For $7^{-1}$ modulo 15: $16, 31, 46, 61, 76, 91 = 7 \cdot 13$.

Large $n$: run Euclid and go back up. For $17^{-1}$ modulo 60:

- $60 = 3 \cdot 17 + 9$, then $17 = 1 \cdot 9 + 8$, then $9 = 1 \cdot 8 + 1$.
- Back: $1 = 9 - 8 = 9 - (17 - 9) = 2 \cdot 9 - 17 = 2(60 - 3 \cdot 17) - 17 = 2 \cdot 60 - 7 \cdot 17$.
- So $17 \cdot (-7) \equiv 1$, and the inverse is $-7 \equiv 53$.

**When it fails:** if the last remainder before 0 is not 1. Then there is no inverse.
:::

:::theorem{#crt name="Chinese remainder theorem" depth="standard"}
Let $\gcd(m, n) = 1$. For each pair of remainders $r$ modulo $m$ and $s$ modulo $n$ there is **exactly one** $x$ with $0 \le x < mn$, $x \equiv r \pmod m$ and $x \equiv s \pmod n$.
:::

:::proof{#proof-crt of="chinese remainder theorem" depth="standard"}
**Idea first:** count, and show that no two numbers collide.

- There are $mn$ numbers and $mn$ pairs of remainders.
- If $x$ and $y$ give the same pair, then $m$ and $n$ both divide $x - y$. They share no factor, so $mn$ divides $x - y$.
- Both lie below $mn$, so $x = y$. So each pair is hit exactly once.
:::

In the language of groups: $\mathbb{Z}_{mn}$ is the same as $\mathbb{Z}_m \times \mathbb{Z}_n$. A number has an inverse modulo $mn$ exactly if it has one in both places, so $\varphi(mn) = \varphi(m)\varphi(n)$.

:::trick{#trick-split title="Split the modulus" depth="standard"}
For a modulus with two parts, work with each part alone and join at the end.

**Example:** the last two digits of $7^{222}$. $100 = 4 \cdot 25$. Modulo 4: $7 \equiv -1$, even exponent, so 1. Modulo 25: $7^2 = 49 \equiv -1$, so $7^{222} = (7^2)^{111} \equiv -1 \equiv 24$. The number below 100 that leaves 24 modulo 25 and 1 modulo 4 is 49.
**When it fails:** the parts must not share a factor. $100 = 10 \cdot 10$ is no use.
:::

## Worked examples: remainders

::::example{#ex-md-day level="easy" title="Which day?" depth="quick"}
Today is Tuesday. Which day is it in 1000 days?

:::step{why="Throw away full weeks."}
$1000 = 142 \cdot 7 + 6$.
:::

:::step{why="Six days after Tuesday is one day before."}
Monday.
:::

:::answer
Monday.
:::
::::

::::example{#ex-md-linear level="medium" title="A linear equation" depth="standard"}
Find all solutions of $14x \equiv 8 \pmod{30}$ from 0 to 29.

:::step{why="$\gcd(14, 30) = 2$ divides 8."}
So there are 2 solutions.
:::

:::step{why="Divide everything by 2."}
$7x \equiv 4 \pmod{15}$.
:::

:::step{why="Multiply by $7^{-1} = 13$."}
$x \equiv 52 \equiv 7 \pmod{15}$.
:::

:::answer
$x = 7$ and $x = 22$.
:::
::::

::::example{#ex-md-crt level="gate" title="Two clocks at once" depth="standard"}
A number leaves 2 modulo 5 and 3 modulo 7. Which numbers below 35 are possible?

:::step{why="List the numbers for the larger modulus."}
$3, 10, 17, 24, 31$.
:::

:::step{why="Take their remainders modulo 5."}
$3, 0, 2, 4, 1$: each one appears exactly once.
:::

:::answer
Only 17. This is the Chinese remainder theorem at work.
:::
::::

::::example{#ex-md-digits level="gate" title="The rule of nine" depth="standard"}
Why does a number leave the same remainder modulo 9 as the sum of its digits? What is the remainder of $123456789$ modulo 11?

:::step{why="$10 \equiv 1 \pmod 9$."}
So every power of 10 is 1, and only the digits stay.
:::

:::step{why="$10 \equiv -1 \pmod{11}$."}
The digits count with alternating signs, starting with $+$ on the right.
:::

:::step{why="$9 - 8 + 7 - 6 + 5 - 4 + 3 - 2 + 1$."}
5.
:::

:::answer
The remainder modulo 11 is 5.
:::
::::

**Recap.** Take remainders whenever you like, but never in the exponent. An inverse exists exactly without a common factor.

## Huge powers

:::intuition{#circle-intuition title="Powers run in a circle" depth="standard"}
Multiply by 3 again and again modulo 17: $1, 3, 9, 10, 13, 5, \dots$ There are only 16 numbers besides 0, so the walk must return, and it returns to 1. From there everything repeats, in the same order. For a huge exponent only one thing matters: how many steps are left after the last full round.
:::

**Try it: walk through the powers.**

:::machine{#fig-cycle spec="dm-05-cycle" depth="quick"}
:::

- **2007, modulo 17:** 3 needs all 16 steps. Then try 13: it needs only 4.
- **Modulo 7, number 2:** back after 3 steps. 3 divides 6, as Lagrange demands.
- **Every length you find** divides $p - 1$. Look for one that does not.

:::theorem{#fermat-euler name="Fermat and Euler" depth="standard"}
- **Fermat:** if $p$ is prime and does not divide $a$, then $a^{p - 1} \equiv 1 \pmod p$.
- **Euler:** if $\gcd(a, n) = 1$, then $a^{\varphi(n)} \equiv 1 \pmod n$.
:::

:::proof{#proof-fermat-euler of="fermat and euler" depth="standard"}
**Idea first:** Lagrange has done the work.

- The numbers from 1 to $n$ without a common factor with $n$ form a group under multiplication modulo $n$. It has $\varphi(n)$ elements.
- In a group with $m$ elements, $a^m = e$ for every $a$.
- For a prime, $\varphi(p) = p - 1$.
:::

:::trick{#trick-power title="A large power in three lines" depth="standard"}
For $a^k$ modulo a prime $p$:

1. Make the **base** small. A negative number is often best: $13 \equiv -4 \pmod{17}$.
2. Reduce the **exponent** modulo $p - 1$, or modulo the order if you see it earlier.
3. Work out the small power.

**Example (2016):** $13^{99}$: $(-4)^2 = 16 \equiv -1$, so $(-4)^4 \equiv 1$. $99 = 4 \cdot 24 + 3$, and $(-4)^3 = -64 \equiv 4$.
**When it fails:** if $a$ and the modulus share a factor, as in $6^{13}$ modulo 10. Then list the powers until they repeat; the walk never comes back to 1.
:::

**Try it: compute a large power.** Step through the three lines, or write your own numbers.

:::machine{#fig-power spec="dm-05-power" depth="quick"}
:::

:::viz{#viz-square spec="square-and-multiply" mode="animate" depth="standard"}
:::

:::definition{#sqm-def term="Square and multiply" depth="quick"}
To compute $a^k$ modulo $n$:

1. Write $k$ in binary.
2. Square again and again: $a, a^2, a^4, a^8, \dots$, with a remainder after each step.
3. Multiply those squares together whose bit is 1.

If $k$ has $b$ bits, this takes $b - 1$ squarings and at most $b - 1$ further multiplications. So the work grows with the **length** of the exponent, in $O(\log k)$ steps, and not with the exponent itself.
:::

- For $k = 99 = 1100011_2$: 6 squarings and 3 multiplications, instead of 98.
- For an RSA exponent of 2048 bits: at most $2 \cdot 2047 = 4094$ multiplications. One after the other it would be about $2^{2048}$.
- The way back is the hard part. Given $a$, $n$ and $a^k$, nobody knows a fast way to find $k$ in general. This **discrete logarithm** protects the Diffie-Hellman key exchange.

:::trick{#trick-order title="Find an order quickly" depth="standard"}
The order divides $p - 1$, so test **only the divisors**. For 3 modulo 17 the candidates are 1, 2, 4, 8, 16. Squaring is enough: $3^2 = 9$, $3^4 = 81 \equiv 13$, $3^8 \equiv 169 \equiv 16$. None is 1, so the order is 16 (IT 2007).

**When it fails:** options like 5 or 12 look possible, but they do not divide 16. Cross them out at once.
:::

:::theorem{#primitive name="Generators modulo a prime" depth="standard"}
For a prime $p$ the group $\{1, \dots, p - 1\}$ under multiplication is **cyclic**. So it has $\varphi(p - 1)$ generators, which are called **primitive roots**, and for each divisor $d$ of $p - 1$ exactly $\varphi(d)$ numbers have order $d$.
:::

- Modulo 17 there are $\varphi(16) = 8$ primitive roots, and 3 is one of them.
- Modulo 7 there are $\varphi(6) = 2$: the numbers 3 and 5.
- For a modulus that is not prime this can fail: modulo 8 every square is 1, so nobody generates the four numbers 1, 3, 5, 7.

:::trap{#trap-fermat-back title="Fermat does not prove that a number is prime" depth="quick"}
If $a^{n - 1} \not\equiv 1 \pmod n$ for some $a$ without a common factor with $n$, then $n$ is **not** prime. The reverse is wrong: $2^{340} \equiv 1 \pmod{341}$, although $341 = 11 \cdot 31$. Some numbers, such as $561 = 3 \cdot 11 \cdot 17$, pass for **every** $a$ without a common factor. They are called Carmichael numbers, and real tests for primes look more closely.
:::

:::table{#which-tool title="Which tool for which power?" depth="quick"}
| You see | Do this |
|:--|:--|
| a prime modulus | exponent modulo $p - 1$ |
| no common factor, modulus not prime | exponent modulo $\varphi(n)$ |
| a power close to 1 or $-1$, such as $2^5 = 32$ modulo 31 or 33 | use it at once, and forget the theorems |
| a common factor of base and modulus | list the powers until they repeat, or split the modulus |
| modulus 10 or 100 | split into 2 and 5, or into 4 and 25 |
| "the smallest $k$ with $a^k \equiv 1$" | test the divisors of $p - 1$, starting with the small ones |
:::

::::check{#check-wilson title="Quick check" depth="quick"}
Which numbers are their own inverse modulo a prime $p > 2$? What does this say about the product $1 \cdot 2 \cdots (p - 1)$?

:::answer
$x^2 \equiv 1$ means that $p$ divides $(x - 1)(x + 1)$, so $x = 1$ or $x = p - 1$. All others pair up with their inverses, and each pair gives 1. So the product is $1 \cdot (p - 1) \equiv -1$. This is Wilson's theorem. For $p = 7$: $720 = 721 - 1$, and $721 = 7 \cdot 103$.
:::
::::

## Worked examples: powers

::::example{#ex-pw-last level="easy" title="The last digit" depth="quick"}
What is the last digit of $7^{2026}$?

:::step{why="Modulo 10 the powers of 7 are $7, 9, 3, 1$."}
The circle has 4 steps.
:::

:::step{why="$2026 = 4 \cdot 506 + 2$."}
$7^2 = 49$.
:::

:::answer
9.
:::
::::

::::example{#ex-pw-prime level="medium" title="Exponent modulo p − 1" depth="standard"}
Work out $5^{200}$ modulo 13.

:::step{why="Fermat: $5^{12} \equiv 1$."}
$200 = 12 \cdot 16 + 8$, so $5^8$ is left.
:::

:::step{why="$5^2 = 25 \equiv -1$."}
$5^8 = (5^2)^4 \equiv 1$.
:::

:::answer
1. The order of 5 is only 4, and 4 divides 200.
:::
::::

::::example{#ex-pw-inverse level="gate" title="The inverse as a power" depth="standard"}
Find $6^{-1}$ modulo 11 with a power.

:::step{why="$6^{10} \equiv 1$."}
So $6 \cdot 6^9 \equiv 1$, and $6^{-1} \equiv 6^9$.
:::

:::step{why="$6^2 = 36 \equiv 3$, $6^4 \equiv 9$, $6^8 \equiv 81 \equiv 4$."}
$6^9 \equiv 4 \cdot 6 = 24 \equiv 2$.
:::

:::answer
2. Check: $6 \cdot 2 = 12 \equiv 1$. In general $a^{-1} \equiv a^{p - 2}$.
:::
::::

::::example{#ex-pw-rsa level="gate" title="A small RSA" depth="standard"}
RSA with $n = 33 = 3 \cdot 11$ and the public key $e = 3$. Which private key $d$ undoes it? Encrypt 4 and decrypt it again.

:::step{why="$\varphi(33) = 2 \cdot 10 = 20$."}
$d$ is the inverse of 3 modulo 20: $3 \cdot 7 = 21$, so $d = 7$.
:::

:::step{why="Encrypt."}
$4^3 = 64 \equiv 31 \equiv -2$.
:::

:::step{why="Decrypt."}
$(-2)^7 = -128 \equiv 4$, because $-128 + 132 = 4$.
:::

:::answer
$d = 7$, and the message 4 comes back. It works because $4^{21} = 4^{20} \cdot 4 \equiv 4$.
:::
::::

**Recap.** Base modulo $p$, exponent modulo $p - 1$. Orders divide $p - 1$. An inverse is the power $p - 2$.

## Two operations: rings and fields

:::intuition{#ring-intuition title="How far does school algebra go?" depth="standard"}
In school you add, subtract, multiply, and divide by everything except 0. Which sets allow all of this?

- **Integers:** adding, subtracting and multiplying work. Dividing does not. That is a **ring**.
- **Fractions:** everything works. That is a **field**.
- **Remainders modulo 6:** strange things happen. $2 \cdot 3 = 0$, although neither is 0. So you cannot cancel, and $2x = 4$ has two solutions.
- **Remainders modulo 7:** everything works again.
:::

**Try it: change $n$, and tap a row.** Which rows hold a 1? Which rows hold a 0 that should not be there?

:::machine{#fig-ring spec="dm-05-ring" depth="quick"}
:::

- **Modulo 6:** the row of 2 never reaches 1, and it is 0 too early.
- **Modulo 7:** every row except 0 is a shuffle. This is a field.
- **Try 4, 8 and 9:** they are powers of a prime, but not prime. Still no field.

:::definition{#ring-def term="Ring, integral domain, field" depth="quick"}
$(R, +, \times)$ is a **ring** if

- $(R, +)$ is an abelian group with identity 0,
- $\times$ is closed and associative,
- $\times$ is distributive over $+$, from both sides.

It is **commutative** if $ab = ba$, and it **has a 1** if $\times$ has an identity.

An **integral domain** is a commutative ring with $1 \ne 0$ and without zero divisors: from $ab = 0$ it follows that $a = 0$ or $b = 0$.

A **field** is a commutative ring with $1 \ne 0$ in which every $a \ne 0$ has an inverse. In short: $(F, +)$ and $(F - \{0\}, \times)$ are both abelian groups, and $\times$ is distributive over $+$.
:::

:::table{#ring-ladder title="Rings, domains, fields" depth="quick"}
| Set with $+$ and $\times$ | Ring | Commutative | Integral domain | Field |
|:--|:--|:--|:--|:--|
| even integers | yes, without a 1 | yes | no, a 1 is missing | no |
| $n \times n$ matrices, $n \ge 2$ | yes | no | no | no |
| $\mathbb{Z}_6$ | yes | yes | no: $2 \cdot 3 = 0$ | no |
| subsets of $X$ with $\Delta$ and $\cap$, $\lvert X \rvert \ge 2$ | yes | yes | no | no |
| $\mathbb{Z}$, polynomials over $\mathbb{R}$ | yes | yes | yes | no |
| $\mathbb{Z}_p$ with $p$ prime | yes | yes | yes | **yes** |
| $\mathbb{Q}, \mathbb{R}, \mathbb{C}$ | yes | yes | yes | **yes** |
| $\{0, 1, 2, \dots\}$ | **no**: 1 has no negative | | | |
:::

:::theorem{#field-facts name="When is it a field?" depth="standard"}
- Every field is an integral domain.
- Every **finite** integral domain is a field.
- $\mathbb{Z}_n$ is a field exactly if $n$ is prime.
- A finite field has $p^k$ elements for a prime $p$, and for every such number there is exactly one, up to names.
:::

:::proof{#proof-field-facts of="when is it a field? (the first three)" depth="standard"}
**Idea first:** without zero divisors you may cancel, and cancelling makes rows into shuffles.

- In a field, let $ab = 0$ and $a \ne 0$. Multiply by $a^{-1}$: $b = 0$.
- In a finite domain fix $a \ne 0$. From $ax = ay$ follows $a(x - y) = 0$, so $x = y$. So the products $ax$ are all different, and one of them is 1.
- If $n = rs$ with $1 < r, s < n$, then $r \cdot s = 0$ in $\mathbb{Z}_n$: no domain. If $n$ is prime, every $a \ne 0$ has no common factor with $n$, so it has an inverse.
:::

:::trap{#trap-four title="A field with four elements" depth="quick"}
There is a field with 4 elements, but it is **not** $\mathbb{Z}_4$, because $2 \cdot 2 = 0$ there. Its addition is the exclusive or of two bits, and its multiplication uses polynomials. "Finite field with 8 elements" means $\mathrm{GF}(2^3)$, never $\mathbb{Z}_8$.
:::

:::trick{#trick-subfield title="Test for a subfield" depth="standard"}
A subset $S$ of a field, with at least one element other than 0, is a subfield exactly if $a - b \in S$ and, for $b \ne 0$, $\frac{a}{b} \in S$, for all $a, b \in S$.

**Example (IT 2008):** real numbers pass. Numbers $a + ib$ with rational $a, b$ pass, because $\frac{1}{a + ib} = \frac{a - ib}{a^2 + b^2}$ has rational parts again. The disc $a^2 + b^2 \le 1$ fails: $1 + 1 = 2$ lies outside.
**When it fails:** do not test only closure of $+$ and $\times$. The integers pass this and are no field.
:::

## Worked examples: rings and fields

::::example{#ex-rf-boolean level="easy" title="Everything is its own square" depth="quick"}
In a ring every $a$ satisfies $a \cdot a = a$. Is it commutative?

:::step{why="Square $a + a$."}
$(a + a)^2 = 4a$, and it must be $2a$. So $2a = 0$: every element is its own negative.
:::

:::step{why="Square $a + b$."}
$a + ab + ba + b = a + b$, so $ab + ba = 0$.
:::

:::step{why="Combine."}
$ab = -ba = ba$.
:::

:::answer
Yes (1994). The subsets of a set with $\Delta$ and $\cap$ are such a **Boolean ring**.
:::
::::

::::example{#ex-rf-solutions level="medium" title="A quadratic with four roots" depth="standard"}
How many solutions has $x^2 = 1$ in $\mathbb{Z}_8$, and how many in $\mathbb{Z}_7$?

:::step{why="Modulo 8."}
$1, 9, 25, 49$ all leave 1. So $x = 1, 3, 5, 7$.
:::

:::step{why="Modulo 7: $(x - 1)(x + 1) = 0$."}
In a field one factor must be 0: $x = 1$ or $x = 6$.
:::

:::answer
4 and 2. "A quadratic has at most two roots" holds only without zero divisors.
:::
::::

::::example{#ex-rf-count level="gate" title="Units and zero divisors" depth="standard"}
How many zero divisors does $\mathbb{Z}_{20}$ have?

:::step{why="Elements with an inverse."}
$\varphi(20) = 20 \cdot \frac12 \cdot \frac45 = 8$.
:::

:::step{why="Everything else except 0 shares a factor $d$ with 20, and then $a \cdot \frac{20}{d} = 0$."}
$20 - 8 - 1$.
:::

:::answer
11. In $\mathbb{Z}_n$ each element is 0, or has an inverse, or is a zero divisor.
:::
::::

::::example{#ex-rf-sqrt level="gate" title="Adding a root" depth="standard"}
Is $\{a + b\sqrt2 \mid a, b \text{ rational}\}$ a field? What about $a, b$ integers?

:::step{why="Differences and products keep the form."}
$(a + b\sqrt2)(c + d\sqrt2) = (ac + 2bd) + (ad + bc)\sqrt2$.
:::

:::step{why="Inverse."}
$\frac{1}{a + b\sqrt2} = \frac{a - b\sqrt2}{a^2 - 2b^2}$. The bottom is not 0, because $\sqrt2$ is not rational.
:::

:::step{why="With integers, 2 has no inverse."}
$\frac12$ is not an integer.
:::

:::answer
A field for rational $a, b$. For integers it is only an integral domain.
:::
::::

**Recap.** Ring: add, subtract, multiply. Domain: no zero divisors. Field: also divide. $\mathbb{Z}_n$ is a field only for a prime $n$.

## A field made of bits

:::intuition{#gf-intuition title="Polynomials instead of numbers" depth="standard"}
A byte has 256 values. You would like to divide by any byte except 0, but $\mathbb{Z}_{256}$ does not allow it. The way out: read the bits as a **polynomial** whose coefficients are 0 or 1. $1011$ is $x^3 + x + 1$. Then do with polynomials what you did with numbers: calculate, and take the remainder. Instead of a prime number you divide by a polynomial that cannot be split.
:::

:::definition{#gf-def term="The field with 2ᵏ elements" depth="quick"}
Take all polynomials of degree less than $k$ with coefficients in $\mathbb{Z}_2$, and a polynomial $m(x)$ of degree $k$ that is **irreducible**: it is not a product of two polynomials of smaller degree, except constants.

- Add coefficient by coefficient modulo 2. That is the exclusive or of the bits.
- Multiply, then take the remainder modulo $m(x)$.

The result is the field $\mathrm{GF}(2^k)$.
:::

:::table{#gf4 title="GF(4): all products modulo x² + x + 1" depth="quick"}
| $\times$ | $0$ | $1$ | $x$ | $x + 1$ |
|:--|:--|:--|:--|:--|
| $0$ | $0$ | $0$ | $0$ | $0$ |
| $1$ | $0$ | $1$ | $x$ | $x + 1$ |
| $x$ | $0$ | $x$ | $x + 1$ | $1$ |
| $x + 1$ | $0$ | $x + 1$ | $1$ | $x$ |
:::

Every row except the first holds each element once: it is a field. The three elements other than 0 are $x$, $x^2 = x + 1$ and $x^3 = 1$, a cyclic group. This is no accident: in **every** finite field the elements other than 0 form a cyclic group.

:::trick{#trick-irreducible title="Can it be split?" depth="standard"}
Over $\mathbb{Z}_2$ a polynomial $p(x)$ has the factor $x$ if $p(0) = 0$, and the factor $x + 1$ if $p(1) = 0$, that is, if it has an even number of terms. For degree 2 and 3 that is the whole test: if neither happens, it is irreducible.

**Example:** $x^3 + x + 1$ has $p(0) = 1$ and three terms: irreducible. $x^3 + 1$ has two terms, so $x + 1$ divides it.
**When it fails:** from degree 4 on. $x^4 + x^2 + 1$ passes both tests, but it is $(x^2 + x + 1)^2$.
:::

## Worked examples: arithmetic with bits

::::example{#ex-gf-add level="easy" title="Add and subtract" depth="quick"}
Work out $(x^3 + x + 1) + (x^3 + x^2 + 1)$ over $\mathbb{Z}_2$. What is the difference of the two?

:::step{why="Write the bits."}
$1011 \oplus 1101 = 0110$.
:::

:::step{why="Read them back."}
$x^2 + x$.
:::

:::step{why="Subtracting is the same as adding, because $1 + 1 = 0$."}
The difference is $x^2 + x$, too.
:::

:::answer
$x^2 + x$ both times.
:::
::::

::::example{#ex-gf-mul level="medium" title="A product in GF(8)" depth="standard"}
In $\mathrm{GF}(8)$ with $m(x) = x^3 + x + 1$ work out $(x^2 + 1) \cdot (x + 1)$.

:::step{why="Multiply."}
$x^3 + x^2 + x + 1$.
:::

:::step{why="Replace $x^3$ by $x + 1$."}
$(x + 1) + x^2 + x + 1 = x^2$.
:::

:::answer
$x^2$. In bits: $101 \cdot 011 = 100$.
:::
::::

::::example{#ex-gf-inverse level="gate" title="An inverse in GF(8)" depth="standard"}
Find $x^{-1}$ in the same field.

:::step{why="Look at $x^3 + x + 1 = 0$."}
So $x^3 + x = 1$.
:::

:::step{why="Take out $x$."}
$x \cdot (x^2 + 1) = 1$.
:::

:::answer
$x^{-1} = x^2 + 1$. In $\mathbb{Z}_8$ the number 2, with the same bits $010$, has no inverse at all.
:::
::::

::::example{#ex-gf-crc level="gate" title="The check bits of a message" depth="standard"}
A CRC with the generator $x^3 + x + 1$ protects the message $1101$. Which three check bits are added?

:::step{why="Move the message three places to the left."}
$1101000$, that is $x^6 + x^5 + x^3$.
:::

:::step{why="Divide $1101000$ by $1011$ with exclusive or."}
$1101000 \oplus 1011000 = 0110000$, then $\oplus\ 0101100 = 0011100$, then $\oplus\ 0010110 = 0001010$, then $\oplus\ 0001011 = 0000001$.
:::

:::step{why="The remainder is the check."}
$001$.
:::

:::answer
$001$, so $1101001$ is sent. It is a multiple of the generator, and the receiver tests just that.
:::
::::

:::world{#world-modular depth="standard"}
- **RSA and Diffie-Hellman:** encryption is one large power modulo $n$. Each web page you open with a lock in the address bar uses arithmetic like this.
- **QR codes, disks and satellites:** Reed-Solomon codes calculate in the field with 256 elements. One element is one byte. That is why a scratched QR code can still be read.
- **AES:** the most used cipher mixes its bytes with multiplications in the same kind of field, $\mathrm{GF}(2^8)$.
- **Unsigned integers in C:** they form the ring $\mathbb{Z}_{2^{32}}$. Overflow is no error there, it is a full round.
- **Hash tables:** a prime table size is popular because then every step size visits all places.
:::

**Recap.** Bits are polynomials, adding is exclusive or, and an irreducible polynomial plays the part of the prime number.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1994-b-38" tests="ex-rf-boolean" depth="standard"}
:::

:::pyq{id="it-2007-cs-16" tests="trick-order,fermat-euler" depth="standard"}
:::

:::pyq{id="it-2008-it-26" tests="trick-subfield,ring-def" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-29" tests="trick-power" depth="standard"}
:::

:::pyq{id="cse-2019-cs-21" tests="trick-power,trap-exponent" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-05-04-q01" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q02" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q03" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q04" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q05" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q06" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q07" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q08" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q09" depth="standard"}
:::

:::practice{id="nx-dm-05-04-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Modular arithmetic, rings and fields on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Remainders | take them after every $+$, $-$, $\times$; never in the exponent |
| Inverse of $a$ modulo $n$ | exists exactly if $\gcd(a, n) = 1$; find it with Euclid |
| $ax \equiv b \pmod n$ | solvable if $d = \gcd(a, n)$ divides $b$; then $d$ solutions |
| Fermat, Euler | $a^{p - 1} \equiv 1 \pmod p$; $a^{\varphi(n)} \equiv 1 \pmod n$ |
| Large power | base modulo $p$, exponent modulo $p - 1$ |
| Order | divides $p - 1$: test only the divisors |
| Ring | $+$ an abelian group, $\times$ associative and distributive |
| Integral domain | commutative, with 1, no zero divisors |
| Field | every $a \ne 0$ has an inverse; finite ones have $p^k$ elements |
| $\mathbb{Z}_n$ | a field exactly if $n$ is prime |
| Chinese remainder theorem | one number below $mn$ for each pair of remainders, if $\gcd(m, n) = 1$ |
| $\mathrm{GF}(2^k)$ | polynomials with bits, modulo an irreducible polynomial of degree $k$ |
:::

## Common mistakes

- Reducing the exponent modulo $p$ instead of modulo $p - 1$.
- Using Fermat when the base and the modulus share a factor, or when the modulus is not prime.
- Cancelling modulo $n$ although the factor shares something with $n$: $2 \cdot 1 \equiv 2 \cdot 4 \pmod 6$, but $1 \not\equiv 4$.
- Taking $\mathbb{Z}_4$ for the field with 4 elements.
- Forgetting that a ring need not be commutative, and need not have a 1.
- Accepting a set as a subfield because it is closed under $+$ and $\times$ only.
