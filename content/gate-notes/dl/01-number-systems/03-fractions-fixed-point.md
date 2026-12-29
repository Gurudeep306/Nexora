---
id: fractions-fixed-point
subject: dl
chapter: number-systems
title: Fractions and fixed-point numbers
order: 3
prerequisites: [place-value, power-of-two-bases]
pyq_topics: [dl/number]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and diagrams; every value is checked by content/gate-notes/_checks/dl/l03_fractions.py."
  - "Coverage checklist only (internal digests, never copied): set A pp. 8–14 and 21–22, set B p. 150, set C pp. 203–207. Set A's fixed-point minimum slip is recorded in _errata/dl.md."
  - "Facts checked against standard textbooks: M. Morris Mano, Computer System Architecture (fixed-point representation); D. E. Knuth, TAOCP vol. 2 §4.1 (radix fractions)."
  - "PYQs: src/gate/questions.json (dl/number), keys re-derived in l03_fractions.py."
updated: "2026-10-17"
---

A shopkeeper weighs 0.3 kg of sweets. Every weight in the shop is half of the one before it:
½ kg, ¼ kg, ⅛ kg, and so on. Which weights must go on the pan? And will the pan ever balance
exactly?

:::why{#why-fractions title="Why binary fractions need care" depth="quick"}
- **The problem:** Prices, weights and temperatures have digits after the point, and a chip has only bits to hold them.
- **The obvious way:** Give the places after the point the values ½, ¼, ⅛, … and pick the ones that add up to the number.
- **Where it hurts:** For 0.3 they never add up. ¼ + 1/32 + 1/64 gives 0.296875, and more pieces come closer without ever arriving. A register holds only a few bits, so something must be cut off.
- **The idea:** Learn to **predict** which values fit exactly, limit the error of those that do not, and agree once where the point sits. That agreement is a **fixed-point format**.
:::

:::viz{#world-weights spec="world-halving-weights" mode="animate" depth="standard"}
:::

:::terms{#terms-fractions depth="quick"}
- **Terminating:** the digits after the point stop, like 0.25.
- **Recurring:** the digits repeat for ever, like 0.333…
- **Truncation:** cutting the extra digits off. **Rounding** goes to the nearest value that fits.
- **Fixed point:** a format where the point always sits at the same place in the word.
- **Resolution:** the smallest step a format can show, such as 0.125.
- **Range:** the smallest and the largest value it can hold.
:::

By the end you can do the four things GATE asks here:

1. convert a fraction into any base;
2. say **before you start** whether the digits stop or repeat;
3. bound the error when they are cut off;
4. read and design fixed-point formats.

## Where this fits

[Lesson 1](lesson:place-value) showed that the digits after the point are worth
$b^{-1}, b^{-2}, \dots$, and [Lesson 2](lesson:power-of-two-bases) grouped fraction bits
rightward from the point. Here we go the other way, from a decimal fraction to its digits.

Fixed point is the simplest way real numbers live in hardware;
[Lesson 5](lesson:floating-point-basics) replaces it with floating point, where the point moves.
The question "is this value exactly representable?" comes back there in the same form.

:::table{#radar title="GATE radar: fractions and fixed point" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 5 (2002–2021) |
| Marks | 3 one-mark, 2 two-mark |
| Formats | 4 MCQ, 1 NAT |
| Pattern 1 | Convert a fraction between binary and decimal: 2002, 2021 |
| Pattern 2 | Range of an unsigned fixed-point format: 2017 |
| Pattern 3 | Which values are exactly representable in a given format: 2018 |
| Pattern 4 | Mixed-base subtraction with fractions, answer in octal: IT 2007 |
| What examiners test | The maximum $2^i - 2^{-f}$ (not $2^i$), and "0.25 is exact but 0.1 is not" |
:::

## The idea: cutting a cake in halves

:::intuition{#cake title="Halves of halves of halves" depth="standard"}
A cake may be cut only in half, and each piece in half again, and so on. You can serve exactly a
half, a quarter, three-eighths, five-sixteenths: any sum of these pieces.

You can never serve *exactly* one fifth, however many times you cut. A quarter is too much and
three-sixteenths is too little; you only get closer.

- The binary pieces are $\tfrac12, \tfrac14, \tfrac18, \dots$ A value is exact only if it is a
  finite sum of them.
- A base-10 cake is cut in tenths, so it serves one fifth (0.2) easily. It cannot serve one third.
- So **the base decides which fractions come out exactly**. The number itself is not to blame.
:::

## Converting a fraction into base b

In the shop you found the bits by trying each weight. That works, but the weights get awkward:
is 0.28125 + 0.015625 more than 0.3? There is a way with no weights at all.

**Ask one question again and again: is there a half in it?** Double 0.3 and you get 0.6. It has
not reached 1, so there was no half in 0.3, and the first bit is 0. Double 0.6 to get 1.2: now
there is a 1, so the next bit is 1. Keep the 0.2 and go on.

:::derivation{#repeated-multiplication of="why repeated multiplication gives the digits" depth="quick"}
Let $x = (0.d_1 d_2 d_3 \dots)_b$, a fraction with $0 \le x < 1$. Multiply by $b$: every digit
moves one place left, so

$$
b \cdot x = (d_1 . d_2 d_3 \dots)_b = d_1 + (0.d_2 d_3 \dots)_b .
$$

The integer part of $b\,x$ is the first digit $d_1$, and the fraction part is a new fraction
whose first digit is $d_2$. Repeat on the fraction part.

**Rule:** multiply the fraction by $b$, peel off the integer part as the next digit, keep the
fraction part, repeat. The digits come out **first to last**, so read them **top to bottom**
(the opposite of repeated division). Stop when the fraction part is 0, or when it repeats.

**Sanity check.** $0.625 \times 2 = 1.25$ (digit 1), $0.25 \times 2 = 0.5$ (digit 0),
$0.5 \times 2 = 1.0$ (digit 1), fraction 0: $(0.101)_2 = \tfrac12 + \tfrac18 = 0.625$. ✓

**Mixed numbers:** convert the integer part by repeated division and the fraction part by
repeated multiplication, then join them at the point.
:::

Why multiply here when integers needed division? For an integer, the digit you can see
immediately is the **last** one (the remainder), so you peel from the right by dividing.

For a fraction, the digit you can expose immediately is the **first** one after the point: one
multiplication by $b$ pushes it across the point into the integer part. Each method attacks the
end of the numeral that is next to the point, and moves away from it.

A practical habit: write the fraction you keep at the end of each row in a column. The moment a
value in that column repeats, stop, because every later row is already known. For decimal inputs
the kept fractions are always "something over 10, 100, …", so with a little practice you spot the
repeat after a handful of rows.

:::viz{#peel spec="doubling-peel" mode="animate" depth="standard"}
:::

When the fraction part comes back to a value it had before, the same rows repeat for ever and
so do the digits. That is a **recurring** expansion. Watch it happen for 0.1:

:::viz{#loop spec="recurring-loop" mode="animate" depth="standard"}
:::

:::trap{#trap-read-order title="Reading the peeled digits bottom-up" depth="quick"}
Repeated **division** (integers) is read from the bottom up; repeated **multiplication**
(fractions) is read from the top down. Mixing them up reverses the fraction digits:
$0.625$ would come out as $0.101$ either way, but $0.8125 = (0.1101)_2$ would be misread as
$(0.1011)_2 = 0.6875$.
:::

### Worked examples: fractions to binary and other bases

::::example{#ex-frac-easy level="easy" title="A fraction that stops" depth="quick"}
Write $0.40625$ in binary.

:::step{why="Doubling moves the first bit after the point into the integer place, where it can be read."}
$0.40625 \times 2 = 0.8125$ → bit 0. Keep $0.8125$.
:::

:::step{why="Repeat on the fraction part each time."}
$0.8125 \times 2 = 1.625$ → bit 1, keep $0.625$. Then $0.625 \times 2 = 1.25$ → bit 1, keep $0.25$.
:::

:::step{why="Continue until the fraction part is exactly 0."}
$0.25 \times 2 = 0.5$ → bit 0. $0.5 \times 2 = 1.0$ → bit 1, fraction 0: stop.
:::

:::step{why="Bits are produced first to last, so read top to bottom. Check with place values."}
$(0.01101)_2 = \tfrac14 + \tfrac18 + \tfrac1{32} = \tfrac{13}{32} = 0.40625$.
:::

:::answer
$0.40625 = (0.01101)_2$
:::
::::

::::example{#ex-frac-mixed level="easy" title="A mixed number" depth="standard"}
Write $13.375$ in binary.

:::step{why="The integer and fraction parts are converted separately and joined at the point."}
Integer: $13 = 8 + 4 + 1 = (1101)_2$ (by repeated division or by powers of 2).
:::

:::step{why="Fraction by repeated doubling."}
$0.375 \times 2 = 0.75$ → 0; $0.75 \times 2 = 1.5$ → 1; $0.5 \times 2 = 1.0$ → 1, stop. So $0.375 = (0.011)_2$.
:::

:::step{why="Join the two parts."}
$13.375 = (1101.011)_2$.
:::

:::answer
$(1101.011)_2$
:::
::::

::::example{#ex-frac-recur level="medium" title="A fraction that recurs" depth="standard"}
Write $0.3$ in binary, keep six bits, and bound the error.

:::step{why="Double and peel, watching the fraction parts for a repeat."}
$0.3 \to 0.6$ (0), $0.6 \to 1.2$ (1), $0.2 \to 0.4$ (0), $0.4 \to 0.8$ (0), $0.8 \to 1.6$ (1), $0.6 \to 1.2$ (1), …
:::

:::step{why="The fraction 0.6 appeared after the first row and again after the fifth, so the rows from there repeat."}
$0.3 = (0.0\overline{1001})_2 = 0.0\,1001\,1001\,1001\dots$
:::

:::step{why="Truncation keeps the first six bits; every dropped bit is worth less than the last kept place 2⁻⁶."}
Six bits: $(0.010011)_2 = \tfrac{19}{64} = 0.296875$. The error is $0.3 - 0.296875 = 0.003125 < 2^{-6} = 0.015625$.
:::

:::answer
$0.3 = (0.0\overline{1001})_2 \approx (0.010011)_2$, with truncation error $0.003125$.
:::
::::

::::example{#ex-frac-hex level="gate" title="Decimal to hex with a fraction" depth="standard"}
Write $45.8125$ in hexadecimal.

:::step{why="Integer part by repeated division by 16."}
$45 = 16 \cdot 2 + 13$, $2 = 16\cdot 0 + 2$: $(2D)_{16}$.
:::

:::step{why="Fraction part by repeated multiplication by 16 (not 2): each product's integer part is a hex digit."}
$0.8125 \times 16 = 13.0$ → digit D, fraction 0: stop.
:::

:::step{why="Join and check."}
$(2D.D)_{16} = 45 + \tfrac{13}{16} = 45.8125$.
:::

:::answer
$45.8125 = (2D.D)_{16}$
:::
::::

::::example{#ex-frac-octal level="gate" title="Edge case: a long recurring octal fraction" depth="standard"}
Write $0.7$ in octal.

:::step{why="Multiply by 8 each time."}
$0.7 \to 5.6$ (5), $0.6 \to 4.8$ (4), $0.8 \to 6.4$ (6), $0.4 \to 3.2$ (3), $0.2 \to 1.6$ (1), $0.6 \to 4.8$ (4), …
:::

:::step{why="The fraction 0.6 is first kept after row 1 and comes back after row 5, so everything from the second digit repeats."}
$0.7 = (0.5\overline{4631})_8$: one non-repeating digit, then a period of four.
:::

:::answer
$(0.5\overline{4631})_8$. A recurring expansion may start after some non-repeating digits.
:::
::::

::::example{#ex-frac-base3 level="medium" title="A fraction in base 3" depth="standard"}
Write $5/9$ in base 3.

:::step{why="The repeated-multiplication rule works in any base, not just 2 and 16."}
$\tfrac59 \times 3 = \tfrac53 = 1.666\dots$ → digit 1, keep $\tfrac23$.
:::

:::step{why="One more multiplication: the fraction part becomes exactly 0."}
$\tfrac23 \times 3 = 2.0$ → digit 2, stop.
:::

:::step{why="Check with place values in base 3."}
$(0.12)_3 = \tfrac13 + \tfrac29 = \tfrac59$.
:::

:::answer
$5/9 = (0.12)_3$.
:::
::::

::::example{#ex-frac-octal2 level="medium" title="One tenth in octal" depth="standard"}
Write $0.1$ in octal and find the period.

:::step{why="Multiply by 8 and peel."}
$0.1 \to 0.8$ (0), $0.8 \to 6.4$ (6), $0.4 \to 3.2$ (3), $0.2 \to 1.6$ (1), $0.6 \to 4.8$ (4), $0.8 \to 6.4$ (6), …
:::

:::step{why="The kept fraction 0.8 returns after five rows, so the digits 6314 repeat for ever."}
$0.1 = (0.0\overline{6314})_8$.
:::

:::answer
$(0.0\overline{6314})_8$, period 4 after a one-digit prefix.
:::
::::

::::example{#ex-frac-hex2 level="medium" title="A hex fraction in one digit" depth="standard"}
Write $0.6875$ in hexadecimal.

:::step{why="Multiply by 16, not 2."}
$0.6875 \times 16 = 11.0$ → digit B (11), fraction 0: stop.
:::

:::step{why="Check."}
$(0.B)_{16} = \tfrac{11}{16} = 0.6875$.
:::

:::answer
$(0.B)_{16}$.
:::
::::

::::example{#ex-frac-mixed-octal level="gate" title="A mixed number in octal" depth="standard"}
Write $2.6$ in octal.

:::step{why="Integer part by division: $2$ stays $2$."}
Fraction $\tfrac35$: $0.6 \times 8 = 4.8$ → 4, keep $0.8$; $0.8 \times 8 = 6.4$ → 6, keep $0.4$; $0.4 \times 8 = 3.2$ → 3, keep $0.2$; $0.2 \times 8 = 1.6$ → 1, keep $0.6$.
:::

:::step{why="The kept fraction 0.6 is back: the digits 4631 repeat."}
$2.6 = (2.\overline{4631})_8$.
:::

:::answer
$(2.\overline{4631})_8$. Check the prefix: $\tfrac48 + \tfrac6{64} + \tfrac3{512} + \tfrac1{4096} = 0.5996…$, converging to $0.6$.
:::
::::

:::note{#recap-mult title="Recap" depth="quick"}
Fraction → base $b$: multiply by $b$, peel the integer part, keep the fraction, read top to
bottom. It stops when the fraction becomes 0 and recurs when a fraction part repeats.
:::

## Which fractions stop?

If digits can repeat for ever, you want to know that **before** filling a page with them.

A hint comes from the cake. Halving can give eighths and sixteenths, and nothing it does ever
brings in a 5. One tenth has a 5 hidden in its denominator ($10 = 2 \cdot 5$), so halves can
never build it. The denominator alone gives the answer.

:::theorem{#terminates name="When a fraction terminates in base b" depth="quick"}
Write a rational number in lowest terms as $p/q$. Its base-$b$ expansion **terminates** if and
only if every prime factor of $q$ divides $b$. Otherwise it is **recurring**.

- Base 2: $p/q$ terminates exactly when $q$ is a power of 2. So $0.25 = 1/4$ and $0.375 = 3/8$ are exact; $0.1 = 1/10$, $0.2 = 1/5$ and $1/3$ recur.
- Base 10: $q$ may have only the primes 2 and 5. So $1/8 = 0.125$ terminates but $1/3$ does not.
:::

:::proof{#proof-terminates of="the termination test" depth="deep"}
**Idea first:** a terminating base-$b$ fraction is an integer divided by a power of $b$, so it
can only have denominators built from the primes of $b$.

($\Rightarrow$) If $x = (0.d_1 \dots d_k)_b$, then $x = m / b^k$ with $m = (d_1 \dots d_k)_b$ an
integer. So $p/q = m/b^k$, i.e. $p\, b^k = m\, q$. Since $\gcd(p, q) = 1$, $q$ divides $b^k$,
so every prime factor of $q$ is a prime factor of $b$.

($\Leftarrow$) If every prime of $q$ divides $b$, choose $k$ at least as large as every exponent
in $q$'s factorisation. Then $q$ divides $b^k$, say $b^k = q\,s$, and
$p/q = p\,s / b^k$, which is an integer divided by $b^k$: a numeral with at most $k$ digits
after the point.
:::

:::trick{#trick-power-of-two title="The power-of-two test for decimals" depth="standard"}
To ask "is this decimal exact in binary?", write it as a fraction in lowest terms and look at
the denominator. $0.375 = 3/8$: power of 2, exact. $0.05 = 1/20$: has a 5, recurs.
**Why it works:** the [theorem](#terminates) with $b = 2$. **When it fails:** never, but you must
reduce first: $0.5 = 5/10$ looks bad until it becomes $1/2$.
:::

### Worked examples: terminating or recurring?

::::example{#ex-term-easy level="easy" title="Three-eighths in binary" depth="quick"}
Does $0.375$ terminate in binary?

:::step{why="Write the decimal as a fraction and reduce it."}
$0.375 = 375/1000 = 3/8$.
:::

:::step{why="Apply the test: the denominator must be a power of 2."}
$8 = 2^3$, so yes. Indeed $0.375 = (0.011)_2$, three bits because $8 = 2^3$.
:::

:::answer
Yes: $(0.011)_2$.
:::
::::

::::example{#ex-term-fifth level="medium" title="One fifth" depth="standard"}
Does $0.2$ terminate in binary? In base 10? In base 5?

:::step{why="Reduce: 0.2 = 1/5."}
The denominator is 5.
:::

:::step{why="Base 2 has only the prime 2, which does not divide 5."}
Binary: recurring, $(0.\overline{0011})_2$.
:::

:::step{why="Bases 10 and 5 both contain the prime 5."}
Base 10: $0.2$. Base 5: $1/5 = (0.1)_5$.
:::

:::answer
Recurring in binary; terminating in bases 10 and 5.
:::
::::

::::example{#ex-term-base6 level="gate" title="A base where twelfths terminate" depth="standard"}
Write $7/12$ in base 6.

:::step{why="Check the test first: 12 = 2²·3, and both 2 and 3 divide 6."}
It terminates, in at most 2 digits (the largest exponent in $12 = 2^2\cdot 3$ is 2).
:::

:::step{why="Multiply by 6 and peel."}
$\tfrac{7}{12} \times 6 = 3.5$ → digit 3, keep $0.5$; $0.5 \times 6 = 3.0$ → digit 3, stop.
:::

:::answer
$7/12 = (0.33)_6$. Check: $\tfrac36 + \tfrac3{36} = \tfrac{21}{36} = \tfrac7{12}$.
:::
::::

::::example{#ex-term-edge level="gate" title="Edge case: one third is exact in base 3" depth="standard"}
Compare $1/3$ in base 3 and in base 2.

:::step{why="Base 3 contains the prime 3."}
Base 3: $\tfrac13 \times 3 = 1.0$ → $(0.1)_3$, exact in one digit.
:::

:::step{why="Base 2 lacks the prime 3, so the expansion must recur."}
Base 2: $\tfrac13 \to \tfrac23$ (0) $\to \tfrac13$ (1) $\to$ repeat: $(0.\overline{01})_2$.
:::

:::answer
$1/3 = (0.1)_3 = (0.\overline{01})_2$. "Exact" is a property of the number **and** the base.
:::
::::

::::example{#ex-term-base4 level="medium" title="One fifth in base 4" depth="standard"}
Write $0.2$ in base 4 and give the period.

:::step{why="$0.2 = 1/5$; 5 does not divide 4, so it must recur."}
$\tfrac15 \times 4 = 0.8$ → 0, keep $0.8$; $0.8 \times 4 = 3.2$ → 3, keep $0.2$; $0.2 \times 4 = 0.8$ → 0, and $0.8$ has been seen.
:::

:::step{why="The kept fraction repeats, so the digits 03 repeat."}
$0.2 = (0.\overline{03})_4$.
:::

:::answer
$(0.\overline{03})_4$, period 2. Check: $\tfrac{0}{4} + \tfrac{3}{16} + \tfrac{0}{64} + \tfrac{3}{256} + \dots = \tfrac{3/16}{1 - 1/16} = \tfrac{3}{15} = \tfrac15$.
:::
::::

::::example{#ex-period level="gate" title="Period lengths: 1/7 and 1/10 in binary" depth="standard"}
Find the period of $1/7$ and of $1/10$ in binary.

:::step{why=" Peel until a kept fraction repeats."}
$1/7$: $\tfrac17\to\tfrac27$ (0), $\tfrac27\to\tfrac47$ (0), $\tfrac47\to\tfrac17$ (1): the fraction $\tfrac17$ is back after three rows.
:::

:::step{why="So $1/7 = (0.\overline{001})_2$, period 3 — the order of 2 modulo 7, since $2^3 = 8 \equiv 1 \pmod 7$."}
$1/10 = 1/(2\cdot5)$: the factor 2 gives a one-digit prefix, then the odd part 5 rules: $2^4 = 16 \equiv 1 \pmod 5$, so the period is 4: $(0.0\overline{0011})_2$.
:::

:::answer
$1/7$: period 3. $1/10$: period 4 (after one non-repeating digit).
:::
::::

:::trap{#trap-not-exact title="0.1 recurs, so 0.25 must too" depth="quick"}
Students who remember "decimal fractions are not exact in binary" wrongly reject $0.25$ or
$0.375$. Only denominators with a prime other than 2 cause recurrence: $0.25 = 1/4 = (0.01)_2$
is exact.
:::

:::note{#recap-term title="Recap" depth="quick"}
In lowest terms $p/q$ terminates in base $b$ exactly when the primes of $q$ divide $b$. In
binary: the denominator must be a power of 2.
:::

## Truncation error

When the digits do not stop, the register cuts them. So 0.3 becomes 0.296875, and every later
sum starts slightly wrong. How wrong can it be?

Think of a ruler marked in centimetres. If you always read the mark on the left, you are never
off by a full centimetre. If you read the **nearest** mark, never by more than half of one.

:::derivation{#truncation of="the error from keeping k digits" depth="quick"}
Keep the first $k$ digits of $x = (0.d_1 d_2 \dots)_b$ and drop the rest. The dropped tail is
$(0.00\dots0\,d_{k+1} d_{k+2}\dots)_b$, which is at least 0 and **less than** $b^{-k}$. (Only a
tail of $b - 1$ digits repeated for ever would reach $b^{-k}$, and the expansion produced by
repeated multiplication never ends that way: $0.0111\dots_2$ is written $0.1_2$.) So

$$
0 \le x - x_{\text{truncated}} < b^{-k}.
$$

Rounding to the nearest $k$-digit value halves the bound: the error is at most $\tfrac12 b^{-k}$.

**Sanity check.** $0.3$ truncated to 6 bits had error $0.003125 < 2^{-6} = 0.015625$. ✓
:::

:::viz{#trunc-err spec="truncation-error" mode="animate" depth="standard"}
:::

### Worked examples: truncation and rounding

::::example{#ex-trunc-13 level="gate" title="Truncating 1/3 to five bits" depth="standard"}
$\tfrac13$ is truncated to five binary digits. Find the truncated value and the error.

:::step{why="Peel five bits."}
$\tfrac13 \to \tfrac23$ (0), $\tfrac23 \to \tfrac13$ (1), then the cycle 01 repeats: digits $01010$.
:::

:::step{why="The truncated value is $(0.01010)_2 = \tfrac{10}{32} = \tfrac5{16} = 0.3125$."}
Error $= \tfrac13 - \tfrac5{16} = \tfrac{16 - 15}{48} = \tfrac1{48} \approx 0.0208$.
:::

:::step{why="Check the bound: the error must be less than $2^{-5} = 0.03125$."}
$1/48 \approx 0.0208 < 0.03125$. ✓
:::

:::answer
Truncated value $0.3125$; error $\tfrac1{48} \approx 0.0208 < 2^{-5}$.
:::
::::

::::example{#ex-round level="medium" title="Rounding 0.3 to four bits (vs truncating)" depth="standard"}
Round $0.3$ to the nearest value with four binary digits; compare with truncation.

:::step{why="$0.3 = (0.0100\overline{1100})_2$. The two neighbouring 4-bit values are $(0.0100)_2 = 0.25$ and $(0.0101)_2 = 0.3125$."}
Errors: $|0.3 - 0.25| = 0.05$; $|0.3 - 0.3125| = 0.0125$.
:::

:::step{why="The nearer value wins: rounding gives $(0.0101)_2 = 0.3125$."}
Rounding error $0.0125 \le \tfrac12 \cdot 2^{-4} = 0.03125$. ✓ Truncation would have given $0.25$ with error $0.05 < 2^{-4} = 0.0625$.
:::

:::answer
Rounded: $(0.0101)_2 = 0.3125$ (error 0.0125); truncated: $(0.0100)_2 = 0.25$ (error 0.05).
:::
::::

::::example{#ex-trunc-085 level="medium" title="Truncating 0.85 to eight bits" depth="standard"}
$0.85$ is truncated to eight binary digits. Find the truncated value and the error.

:::step{why="Peel eight bits."}
$0.85 = (0.11011001\dots)_2$: doubling gives bits $1,1,0,1,1,0,0,1$.
:::

:::step{why="The truncated value is $(0.11011001)_2 = \tfrac{217}{256} = 0.84765625$."}
Error $= 0.85 - 0.84765625 = \tfrac{3}{1280} = 0.00234375$.
:::

:::step{why="Check the bound."}
$0.00234375 < 2^{-8} = 0.00390625$. ✓
:::

:::answer
Truncated value $0.84765625$; error $0.00234375 < 2^{-8}$.
:::
::::

::::example{#ex-round-13 level="gate" title="Rounding 1/3 to four bits" depth="standard"}
Round $\tfrac13$ to the nearest four-bit binary fraction.

:::step{why="$\tfrac13 = (0.\overline{01})_2 = 0.01010101\dots$ The 4-bit neighbours are $(0.0101)_2 = 0.3125$ and $(0.0110)_2 = 0.375$."}
Errors: $|\tfrac13 - 0.3125| = \tfrac1{48} \approx 0.0208$; $|\tfrac13 - 0.375| = \tfrac1{24} \approx 0.0417$.
:::

:::step{why="The nearer value is $0.0101_2$; its error satisfies the rounding bound."}
$\tfrac1{48} \le \tfrac12 \cdot 2^{-4} = 0.03125$. ✓
:::

:::answer
$(0.0101)_2 = 0.3125$.
:::
::::

## Fixed-point numbers

A price tag printed as ₹ _ _ _ . _ _ has five boxes and a dot that never moves. Everyone reads
it the same way, and the largest price it can show is ₹999.99.

A computer word is such a row of boxes for bits. A **fixed-point** format agrees, once and for
all, where the binary point sits inside the word. The point is not stored anywhere; it is only
an agreement between those who write the word and those who read it.

:::definition{#fixed-point term="Unsigned fixed point (i.f format)" depth="quick"}
An $n$-bit unsigned fixed-point number has $i$ integer bits and $f = n - i$ fraction bits:
$b_{n-1} \dots b_f \,.\, b_{f-1} \dots b_0$. Its value is the plain unsigned integer read from
all $n$ bits, scaled by $2^{-f}$:

$$
X = \Big(\sum_{j=0}^{n-1} b_j 2^{j}\Big) \cdot 2^{-f}.
$$

- **Resolution** (the step between neighbours): $2^{-f}$.
- **Range:** from $0$ (all zeros) to $2^{i} - 2^{-f}$ (all ones).
- **Number of values:** $2^n$, whatever the split.
:::

:::derivation{#fixed-max of="the largest fixed-point value" depth="quick"}
All ones is the integer $2^n - 1$. Scale it by $2^{-f}$:

$$
X_{\max} = (2^n - 1)\, 2^{-f} = 2^{n-f} - 2^{-f} = 2^{i} - 2^{-f}.
$$

Another view: the integer bits alone reach $2^i - 1$, and the fraction bits alone reach
$1 - 2^{-f}$; together $2^i - 1 + 1 - 2^{-f} = 2^i - 2^{-f}$.

**Sanity check.** $i = 5$, $f = 3$: $11111.111_2 = 31 + 0.875 = 31.875 = 32 - \tfrac18$. ✓
The format can never reach $2^i$ itself; that needs one more integer bit.
:::

The picture to keep in mind is a ruler with $2^n$ tick marks. The number of bits fixes how many
ticks there are; the position of the point fixes how far apart they are.

Moving the point one place left halves the spacing (finer resolution) and halves the reach
(smaller range). Nothing is free: with a fixed word length, **range × resolution trade off
exactly**. The animation below moves the point through a 4-bit word.

:::viz{#ruler spec="fixed-point-ruler" mode="animate" depth="standard"}
:::

**Try it: six bits, seven rulers.** The green part is what the format reaches, each mark is one number it can hold. The red arrow is the number
you want.

:::machine{#fig-ruler spec="dl-01-ruler" depth="quick"}
:::

- **From 4.2 to 3.3:** the marks stand twice as close, 0.125 instead of 0.25, and the reach falls from 15.75 to 7.875.
- **3.3 is on no ruler.** The format 2.4 comes closest, with an error of 0.0125. With 1.5 the number is out of reach.
- **Slide the arrow:** the error never gets larger than half a step, as long as the number is in the green part.

:::derivation{#choose-format of="choosing i and f for a required range and resolution" depth="standard"}
Suppose values from $0$ up to $M$ must be stored with a step no coarser than $r$.

- **Fraction bits:** the step $2^{-f}$ must satisfy $2^{-f} \le r$, so $f = \lceil \log_2 (1/r) \rceil$.
- **Integer bits:** the maximum $2^i - 2^{-f}$ must reach $M$, so take the smallest $i$ with $2^i - 2^{-f} \ge M$ (usually $2^i > M$ is enough).

**Sanity check.** $M = 100$, $r = 0.01$: $2^{-6} = 0.015625$ is too coarse and $2^{-7} = 0.0078125$
is fine, so $f = 7$; $2^6 = 64$ is too small and $2^7 = 128$ is enough, so $i = 7$. A 14-bit
7.7 format covers $0$ to $127.9921875$ in steps of $0.0078125$.
:::

:::viz{#fmt-design spec="format-design" mode="animate" depth="standard"}
:::

:::viz{#fp-bits spec="fixed-point-bits" mode="static" depth="standard"}
:::

:::definition{#representable term="Exactly representable in i.f" depth="quick"}
A value $x$ is stored exactly in unsigned $i.f$ fixed point if and only if

1. $x \cdot 2^{f}$ is a whole number (the fraction needs no more than $f$ bits), and
2. $0 \le x \le 2^i - 2^{-f}$ (it fits in the range).

Condition 1 is the termination theorem with a deadline: the denominator of $x$ in lowest terms
must be a power of 2 no bigger than $2^f$.
:::

:::aside{#signed-q title="Signed fixed point, briefly" depth="standard"}
If the $n$ bits are read as a **2's-complement** integer (Lesson 4) and scaled by $2^{-f}$, the
format (often called Q$i$.$f$, with the sign inside the $i$ integer bits) covers
$[-2^{i-1},\; 2^{i-1} - 2^{-f}]$ with the same resolution $2^{-f}$. For example, 8 bits as
Q4.4 cover $-8$ to $7.9375$ in steps of $0.0625$. Sign-magnitude fixed point instead covers
$\pm(2^{i-1} - 2^{-f})$.
:::

:::world{#world-where-fixed title="Where fixed point is used" depth="quick"}
- **Money in software:** amounts are often kept as a whole number of paise. ₹94.72 is stored as 9472, so 0.72 is never cut.
- **Audio samples:** a CD stores each sample as a 16-bit signed number. Read as a fraction it runs from $-1$ to just under $+1$ in steps of $2^{-15}$.
- **Small microcontrollers:** many have no floating-point unit. Sensor values and control loops then run on fixed-point integers.
- **When not to use it:** when values range from very small to very large. [Floating point](lesson:floating-point-basics) is for those.
:::

### Worked examples: fixed-point range

::::example{#ex-fx-range level="easy" title="Range of 8-bit 5.3 fixed point" depth="quick"}
An unsigned 8-bit format has 3 fraction bits. Give its range, resolution and number of values.

:::step{why="i = n − f."}
$i = 8 - 3 = 5$.
:::

:::step{why="Resolution is the weight of the last fraction bit; the maximum is all ones."}
Resolution $2^{-3} = 0.125$. Maximum $2^5 - 2^{-3} = 31.875$.
:::

:::step{why="Every one of the 2⁸ patterns is a different value."}
Values: $2^8 = 256$, namely $0, 0.125, 0.25, \dots, 31.875$.
:::

:::answer
$[0, 31.875]$ in steps of $0.125$; 256 values.
:::
::::

::::example{#ex-fx-12 level="medium" title="A 12-bit format" depth="standard"}
An unsigned 12-bit fixed-point format has 4 fraction bits. Find its largest value.

:::step{why="i = 12 − 4."}
$i = 8$, $f = 4$.
:::

:::step{why="Apply X_max = 2^i − 2^−f."}
$2^8 - 2^{-4} = 256 - 0.0625 = 255.9375$.
:::

:::answer
$255.9375$ (bit pattern $11111111.1111$).
:::
::::

::::example{#ex-fx-general level="gate" title="The general range, in symbols" depth="standard"}
An unsigned $n$-bit fixed-point number has $f$ fraction bits and $i = n - f$. What is its range?

:::step{why="The smallest pattern is all zeros."}
Minimum $0$.
:::

:::step{why="The largest pattern is all ones, which is the integer 2ⁿ − 1 scaled by 2⁻ᶠ."}
Maximum $(2^n - 1)2^{-f} = 2^{i} - 2^{-f}$.
:::

:::answer
$0$ to $2^i - 2^{-f}$.
:::
::::

::::example{#ex-fx-design level="gate" title="Design a format for a sensor" depth="standard"}
A temperature from $0$ to $50$ degrees must be stored unsigned with a resolution of at least $0.1$ degree. What is the smallest fixed-point format?

:::step{why="The step 2⁻ᶠ must be at most 0.1."}
$2^{-3} = 0.125$ is too coarse; $2^{-4} = 0.0625 \le 0.1$. So $f = 4$.
:::

:::step{why="The maximum 2ⁱ − 2⁻ᶠ must reach 50."}
$i = 5$ gives $32 - 0.0625 = 31.9375 < 50$; $i = 6$ gives $64 - 0.0625 = 63.9375 \ge 50$. So $i = 6$.
:::

:::step{why="The word length is the sum."}
$n = i + f = 10$ bits, format 6.4: range $0$ to $63.9375$, step $0.0625$.
:::

:::answer
10 bits as unsigned 6.4 fixed point.
:::
::::

::::example{#ex-fx-edge level="gate" title="Edge case: why the maximum is not 2 to the i" depth="standard"}
A student claims a 4.2 format reaches $2^4 = 16$. Show why it does not.

:::step{why="Write the largest pattern."}
$1111.11_2 = 15 + 0.75 = 15.75$.
:::

:::step{why="16 would be 10000.00, which needs a fifth integer bit."}
$16 = (10000)_2$ does not fit in 4 integer bits.
:::

:::answer
The maximum is $16 - 0.25 = 15.75 = 2^4 - 2^{-2}$; one step short of $2^i$.
:::
::::

### Worked examples: exactly representable?

::::example{#ex-rep-easy level="easy" title="2.375 in 4.4" depth="quick"}
Is $2.375$ exactly representable in unsigned 4.4 fixed point? If so, give the bits.

:::step{why="Scale by 2^f = 16 and see whether the result is a whole number."}
$2.375 \times 16 = 38$, a whole number.
:::

:::step{why="Check the range: the 4.4 maximum is 16 − 1/16 = 15.9375."}
$2.375 \le 15.9375$. Fits.
:::

:::step{why="The bits are 38 in 8-bit binary, with the point after four bits."}
$38 = (00100110)_2$, so the pattern is $0010.0110$.
:::

:::answer
Yes: $0010.0110$.
:::
::::

::::example{#ex-rep-mix level="medium" title="Four values in 5.3" depth="standard"}
Which of $20.625$, $7.3$, $40$ and $0.0625$ are exact in unsigned 5.3 fixed point?

:::step{why="Multiply each by 2³ = 8; it must be a whole number."}
$20.625 \cdot 8 = 165$ ✓, $7.3 \cdot 8 = 58.4$ ✗, $40 \cdot 8 = 320$ ✓, $0.0625 \cdot 8 = 0.5$ ✗.
:::

:::step{why="The range check: values must not exceed 31.875."}
$20.625$ fits; $40 > 31.875$ does not.
:::

:::answer
Only $20.625$. ($7.3$ and $0.0625$ need more fraction bits; $40$ is out of range.)
:::
::::

::::example{#ex-rep-gate level="gate" title="A tenth in any binary fixed-point format" depth="standard"}
Is there any unsigned fixed-point format (any $i$, any $f$) that stores $0.1$ exactly?

:::step{why="Exactness needs 0.1 · 2^f to be a whole number."}
$0.1 \cdot 2^f = 2^f / 10 = 2^{f-1}/5$.
:::

:::step{why="A power of 2 is never divisible by 5."}
$2^{f-1}/5$ is never a whole number, for any $f$.
:::

:::answer
No. $0.1$ recurs in binary, so no finite number of fraction bits holds it exactly.
:::
::::

::::example{#ex-rep-edge level="gate" title="Edge case: the top of the range" depth="standard"}
Is $31.875$ exact in unsigned 5.3? Is $31.9$?

:::step{why="Scale by 8."}
$31.875 \cdot 8 = 255$, whole, and $255 = 2^8 - 1$ is the all-ones pattern.
:::

:::step{why="31.9 · 8 = 255.2 is not whole, and in any case it exceeds the maximum."}
$31.9$ fails both conditions.
:::

:::answer
$31.875$ is exact (it is the maximum, $11111.111$); $31.9$ is not.
:::
::::

::::example{#ex-fx-16bit level="easy" title="A 16-bit 8.8 format" depth="standard"}
An unsigned 16-bit format has 8 fraction bits. Give its range, resolution and value count.

:::step{why="$i = 16 - 8 = 8$."}
Resolution $2^{-8} = 1/256 = 0.00390625$.
:::

:::step{why="Max $= 2^8 - 2^{-8} = 65535/256 = 255.99609375$."}
Values: $2^{16} = 65536$.
:::

:::answer
$[0, 255.99609375]$ in steps of $0.00390625$; 65536 values.
:::
::::

::::example{#ex-fx-design2 level="gate" title="Design for a bigger spec: range 1000, step 0.001" depth="standard"}
Values up to $1000$ must be stored unsigned with step at most $0.001$. Find the smallest format.

:::step{why="$2^{-9} = 1/512 \approx 0.00195$ is too coarse; $2^{-10} = 1/1024 \approx 0.000977 \le 0.001$. So $f = 10$."}
:::

:::step{why="Need $2^i - 2^{-10} \ge 1000$: $i = 9$ gives $511.999 < 1000$; $i = 10$ gives $1023.999 \ge 1000$."}
:::

:::step{why="Total $n = 10 + 10 = 20$ bits, format 10.10: max $1048575/1024 = 1023.9990234375$, step $1/1024$."}
:::

:::answer
20-bit unsigned 10.10 fixed point.
:::
::::

::::example{#ex-q-signed level="gate" title="Encoding −2.5 in Q4.4" depth="standard"}
Encode $-2.5$ in 8-bit 2's-complement Q4.4 and check the range.

:::step{why="Scale: $-2.5 \times 2^4 = -40$."}
:::

:::step{why="8-bit 2's complement of $-40$ is $256 - 40 = 216 = (11011000)_2$."}
As Q4.4 the pattern reads $1101.1000$.
:::

:::step{why="Range check: Q4.4 covers $[-2^3, 2^3 - 2^{-4}] = [-8, 7.9375]$; $-2.5$ is inside. Decode: $1101.1000$ as 2's complement is $-40$, scaled by $2^{-4}$ gives $-2.5$. ✓"}
:::

:::answer
$1101.1000$ (unsigned integer 216).
:::
::::

::::example{#ex-hex-frac-read level="medium" title="Reading the fraction part of a hex number" depth="standard"}
What is the decimal value of the fraction part of $(C012.25)_{16}$?

:::step{why="The digits after the point belong to the numeral's own base, so they weigh $16^{-1}$ and $16^{-2}$, not $10^{-1}$ and $10^{-2}$."}
$\tfrac{2}{16} + \tfrac{5}{256}$.
:::

:::step{why="Put over a common denominator and convert."}
$\tfrac{2}{16} + \tfrac{5}{256} = \tfrac{32 + 5}{256} = \tfrac{37}{256} = 0.14453125$.
:::

:::answer
$0.14453125$ — not $0.25$.
:::
::::

::::example{#ex-octal-sub level="gate" title="Subtracting octal fractions" depth="standard"}
Compute $(0.5)_8 - (0.25)_8$ and give the octal result.

:::step{why="Convert to fractions: $(0.5)_8 = 5/8$, $(0.25)_8 = 2/8 + 5/64 = 21/64$."}
Difference $= 40/64 - 21/64 = 19/64$.
:::

:::step{why="Convert back to octal by repeated multiplication: $19/64 \times 8 = 2.375$ → 2; $0.375 \times 8 = 3.0$ → 3, stop."}
:::

:::answer
$(0.23)_8$. Check: $\tfrac28 + \tfrac3{64} = \tfrac{19}{64}$.
:::
::::

:::trap{#trap-max title="Giving 2^i as the fixed-point maximum" depth="quick"}
The all-ones pattern is $2^i - 2^{-f}$, one resolution step below $2^i$. GATE 2017 offers "0 to
$2^i$" as a distractor. Also, the smallest value of an unsigned format is $0$, not $2^{-f}$
($2^{-f}$ is the smallest **positive** value).
:::

:::trap{#trap-hex-fraction title="Reading a hex fraction as decimal" depth="quick"}
In $(C012.25)_{16}$ the fraction is $\tfrac{2}{16} + \tfrac{5}{256} = 0.14453125$, not $0.25$.
Digits after the point belong to the numeral's own base.
:::

:::note{#recap-fixed title="Recap" depth="quick"}
Unsigned $i.f$: values $k\cdot 2^{-f}$ for $k = 0 \dots 2^n - 1$, so range $[0, 2^i - 2^{-f}]$,
resolution $2^{-f}$, $2^n$ values. $x$ is exact iff $x\cdot 2^f$ is a whole number in range.
:::

## GATE questions on this lesson

All five previous-year questions for this lesson, from the easiest to the hardest.

:::pyq{id="cse-2002-a-14" tests="repeated-multiplication,terminates,trap-not-exact" depth="standard"}
:::

:::pyq{id="cse-2021-2-cs-18" tests="repeated-multiplication" depth="standard"}
:::

:::pyq{id="cse-2017-1-cs-7" tests="fixed-point,fixed-max,trap-max" depth="standard"}
:::

:::pyq{id="cse-2018-cs-33" tests="representable,fixed-point" depth="standard"}
:::

:::pyq{id="it-2007-cs-42" tests="repeated-multiplication,trap-hex-fraction" depth="standard"}
:::

## Practice

:::practice{id="nx-dl-01-03-q01" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q02" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q03" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q04" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q05" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q06" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q07" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q08" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q09" depth="standard"}
:::
:::practice{id="nx-dl-01-03-q10" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q11" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q12" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q13" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q14" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q15" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q16" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q17" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q18" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q19" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q20" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q21" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q22" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q23" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q24" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q25" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q26" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q27" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q28" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q29" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q30" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q31" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q32" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q33" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q34" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q35" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q36" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q37" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q38" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q39" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q40" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q41" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q42" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q43" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q44" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q45" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q46" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q47" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q48" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q49" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q50" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q51" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q52" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q53" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q54" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q55" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q56" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q57" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q58" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q59" depth="standard"}
:::

:::practice{id="nx-dl-01-03-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Fractions and fixed point on one card" depth="quick"}
| Idea | Formula or rule |
|:--|:--|
| Fraction → base $b$ | multiply by $b$, peel the integer part, read **top to bottom** |
| Mixed number | integer part by division, fraction part by multiplication |
| Terminates in base $b$ | lowest-terms denominator has only primes of $b$ (binary: a power of 2) |
| Recurs | a fraction part repeats; the digits from there repeat |
| Truncation to $k$ digits | error $< b^{-k}$ (rounding: $\le \tfrac12 b^{-k}$) |
| Unsigned $i.f$ value | (unsigned integer of all $n$ bits) $\times 2^{-f}$ |
| Range, resolution, count | $[0,\; 2^i - 2^{-f}]$, step $2^{-f}$, $2^n$ values |
| Exactly representable | $x \cdot 2^f$ is a whole number and $x \le 2^i - 2^{-f}$ |
| Signed (2's complement) Q$i.f$ | $[-2^{i-1},\; 2^{i-1} - 2^{-f}]$ |
:::

:::note{#further-depth title="Further depth: the length of a recurring period" depth="deep"}
For $1/q$ with $q$ odd and coprime to the base $b$, the period of the expansion is the smallest
$k$ with $b^k \equiv 1 \pmod q$ (the multiplicative order of $b$ mod $q$). In binary, $1/5$ has
period 4 because $2^4 = 16 \equiv 1 \pmod 5$, and $1/7$ has period 3 because $2^3 = 8 \equiv 1
\pmod 7$: $1/7 = (0.\overline{001})_2$. Factors of $b$ in the denominator only add a
non-repeating prefix, as in $1/10 = (0.0\overline{0011})_2$.
:::
