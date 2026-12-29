---
id: signed-numbers
subject: dl
chapter: number-systems
title: Signed numbers and complements
order: 4
prerequisites: [place-value, power-of-two-bases, fractions-fixed-point]
pyq_topics: [dl/number]
est_minutes: 80
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and diagrams; every value is checked by content/gate-notes/_checks/dl/l04_signed.py."
  - "Coverage checklist only (internal digests, never copied): set A pp. 20–21, set B pp. 141–146, set C pp. 208–214, set E p. 405."
  - "Facts checked against standard textbooks: M. Morris Mano, Digital Design (complements, signed binary numbers); M. Morris Mano, Computer System Architecture (arithmetic shifts, overflow); D. A. Patterson and J. L. Hennessy, Computer Organization and Design (sign extension)."
  - "PYQs: src/gate/questions.json (dl/number), keys re-derived in l04_signed.py; cse-2002-a-15 width assumption noted in _errata/dl.md §3."
updated: "2026-10-17"
---

In a mall lift the ground floor is 0, and the car parks below it are −1 and −2. The display can
draw a minus sign. The chip behind it cannot: it has wires that are on or off, and nothing else.
How do you store a number **below zero** when you have no minus sign?

:::why{#why-signed title="Why signed codes exist" depth="quick"}
- **The problem:** Temperatures, bank balances and lift floors go below zero, and a register holds only 0s and 1s.
- **The obvious way:** Keep one bit as the sign, 0 for plus and 1 for minus, and write the size in the rest. This is **sign-magnitude**.
- **Where it hurts:** There are now two zeros, $+0$ and $-0$. And the adder breaks: 5 is 0101 and $-2$ is 1010, and adding them as they stand gives 1111, which reads $-7$ instead of 3.
- **The idea:** Let the counter itself say what $-1$ is: the pattern that comes **one step before zero**. Then the ordinary adder gives the right answer for signed numbers too. This is **2's complement**.
:::

:::viz{#world-meter spec="world-meter-below-zero" mode="animate" depth="standard"}
:::

:::terms{#terms-signed depth="quick"}
- **Unsigned:** every bit counts size, so there are no negative numbers.
- **Signed:** the patterns are shared between negative and non-negative numbers.
- **Width ($n$):** how many bits the register has. It never grows by itself.
- **MSB, LSB:** the most significant (leftmost) and least significant (rightmost) bit.
- **Complement:** what is missing to reach a full round. The complement of 3 on a ten-step dial is 7.
- **Overflow:** the true answer lies outside what $n$ bits can hold, so the stored answer is wrong.
:::

This is one of the two most-tested lessons of the chapter: fifteen previous-year questions. They
ask for:

- the range of an $n$-bit format, and how negative values are encoded and decoded;
- the invert-and-add-1 rule and its copy-to-the-first-1 shortcut;
- complements in any base, and the smallest width that holds a value;
- sign extension and arithmetic shifts.

## Where this fits

- [Lesson 1](lesson:place-value) gave place value. Here one place value turns negative.
- [Lesson 2](lesson:power-of-two-bases) gave the hex shorthand used for long patterns.
- [Lesson 9](lesson:code-arithmetic) does arithmetic with these patterns, and Chapter 4 builds the adder–subtractor circuit.
- The floating-point lessons ([5](lesson:floating-point-basics), [6](lesson:ieee-754) and
  [7](lesson:floating-point-arithmetic)) use the biased (excess-K) code from the end of this
  lesson for their exponents.

:::table{#radar title="GATE radar: signed numbers and complements" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 15 (1994–2025) |
| Marks | 11 one-mark, 2 two-mark, one 5-mark descriptive (1995) and one unmarked fill-in (1994) |
| Formats | 9 MCQ, 2 MSQ, 2 NAT, 1 fill-in, 1 descriptive |
| Pattern 1 | Range of $n$-bit 2's complement: 1994, 2005, 2013 |
| Pattern 2 | Encode or decode a value: 1998, 2000, 2002, 2016, 2019 |
| Pattern 3 | Two zeros and value counts: 1999, 2016 |
| Pattern 4 | Sign extension: 2002, 2025 (the 2010 question on 8·P by shifting is solved in Lesson 9) |
| Pattern 5 | Complements in hex, divisibility, a conversion routine: 1995, 2001, 2003 |
| What examiners test | Range "$-2^{n-1}$ to $2^{n-1}$" (off by one), zero-padding a negative number, and $-15$ as $1111$ |
:::

## The idea: a counter that runs backwards

:::intuition{#wheel-idea title="What does an odometer show one step before zero?" depth="standard"}
The electricity meter showed 999 just before 000. Do the same with a 4-bit binary counter:

- one step back from 0000 is 1111, so 1111 deserves to be called $-1$;
- one more step back is 1110, which is $-2$.

Bend the 16 patterns into a circle. Going clockwise adds 1 and going anticlockwise subtracts 1.
After 1111 the counter wraps to 0000, because a 4-bit register simply drops the fifth bit.

This is arithmetic **modulo 16**: 1111 (fifteen) and $-1$ leave the same remainder when divided
by 16. 2's complement only chooses, for each pattern, the name between $-8$ and $+7$.

Nothing about adding has changed, so the same adder circuit serves signed and unsigned numbers.
That one fact is why every modern processor uses it.
:::

:::viz{#wheel spec="twos-complement-wheel" mode="animate" depth="quick"}
:::

:::world{#world-where-signed title="Where you meet signed codes" depth="quick"}
- **Integers in C and Java:** a Java `int` is 32 bits in 2's complement, so it runs from $-2147483648$ to $2147483647$. One more than the largest wraps round to the smallest.
- **Sound:** a microphone's signal swings above and below zero. A 16-bit sample holds $-32768$ to $32767$.
- **Temperature sensors:** many send readings in 2's complement, so 1111 1011 in 8 bits means $-5$ °C.
- **Floating-point exponents:** these use the excess code instead, because they must be easy to **compare**.
:::

## Four ways to read n bits

A pattern such as 1011 has no meaning of its own. It is like the date 03/04: March the fourth or
the third of April, depending on who wrote it. The writer and the reader must share a rule.

Four rules matter. The first has no negative numbers. The next two are the natural first
attempts, and each has a flaw. The fourth repairs both flaws.

:::definition{#unsigned-range term="Unsigned" depth="quick"}
All $n$ bits are magnitude: value $= \sum b_i 2^i$. Range $0$ to $2^n - 1$; $2^n$ values.
:::

:::definition{#sign-magnitude term="Sign-magnitude (SM)" depth="quick"}
The top bit $b_{n-1}$ is a **sign flag** (0 = +, 1 = −) and the other $n-1$ bits are the size:

$$
\text{value} = (-1)^{b_{n-1}} \cdot (b_{n-2} \dots b_0)_2 .
$$

- Range $-(2^{n-1} - 1)$ to $+(2^{n-1} - 1)$.
- **Two zeros:** $000\dots0 = +0$ and $100\dots0 = -0$, so only $2^n - 1$ distinct values.
- Negate by flipping only the sign bit. Addition needs separate compare-and-subtract logic, which is why SM is rarely used for integers (it survives in floating-point significands).
:::

:::definition{#ones-complement term="1's complement" depth="quick"}
A negative number $-x$ is stored as $x$ with **every bit flipped**, i.e. $(2^n - 1) - x$.

- Range $-(2^{n-1} - 1)$ to $+(2^{n-1} - 1)$.
- **Two zeros:** $000\dots0$ and $111\dots1$; $2^n - 1$ distinct values.
- Addition needs an **end-around carry**: a carry out of the top bit is added back at the bottom. (Example in 4 bits: $+5 + (-2) = 0101 + 1101 = 1\,0010$; add the carry back: $0011 = +3$.)
:::

:::definition{#twos-complement term="2's complement" depth="quick"}
The top bit has a **negative weight** $-2^{n-1}$; every other bit keeps its usual weight:

$$
\text{value} = -b_{n-1}\, 2^{n-1} + \sum_{i=0}^{n-2} b_i\, 2^{i}.
$$

- Range $-2^{n-1}$ to $+2^{n-1} - 1$, with **one zero** and all $2^n$ patterns used.
- A negative $-x$ is stored as $2^n - x$; to negate, **invert every bit and add 1**.
- The most negative value $-2^{n-1}$ ($100\dots0$) has no positive partner: negating it gives itself.
- Non-negative values look exactly like unsigned ones (top bit 0).
:::

:::viz{#weights spec="msb-weight-bar" mode="static" depth="standard"}
:::

**Try it: one pattern, five readings.** Tap the bits or a place on the wheel. The list shows what each rule makes of the same four bits.

:::machine{#fig-signed spec="dl-01-signed" depth="quick"}
:::

- **1011** is 11, −3, −4, −5 or 3. Nothing in the bits says which.
- **With a 0 in front** the first four readings agree. They differ only about the negative half.
- **Sign and size:** go round the wheel. In the left half the numbers run the other way, and there are two zeros.
- **Flip all, add 1** jumps to the mirror place. Try it on 1000: −8 comes back as −8.

:::theorem{#twos-value name="Why the −2^(n−1) weight and the 2^n − x rule agree" depth="standard"}
For an $n$-bit pattern $p$ with unsigned value $U$, its 2's-complement value is $U$ if the top bit
is 0 and $U - 2^n$ if the top bit is 1. In both cases the signed value $\equiv U \pmod{2^n}$.
:::

:::proof{#proof-twos-value of="the 2's-complement value" depth="deep"}
**Idea first:** changing the top weight from $+2^{n-1}$ to $-2^{n-1}$ subtracts $2 \cdot 2^{n-1}
= 2^n$ exactly when that bit is 1.

$U = b_{n-1}2^{n-1} + R$ with $R = \sum_{i<n-1} b_i 2^i$. The signed value is
$-b_{n-1}2^{n-1} + R = U - b_{n-1}\,2^n$. If $b_{n-1} = 0$ this is $U$; if $b_{n-1} = 1$ it is
$U - 2^n$. Either way it differs from $U$ by a multiple of $2^n$, so adding patterns as unsigned
numbers (mod $2^n$) adds their signed values (mod $2^n$) too. So for a negative $-x$, the
pattern has $U - 2^n = -x$, i.e. $U = 2^n - x$.
:::

:::derivation{#negation of="invert and add 1" depth="quick"}
Let $\bar x$ be $x$ with every bit flipped. In every position exactly one of $x$, $\bar x$ has a
1, so

$$
x + \bar x = 11\dots1_2 = 2^n - 1 \quad\Rightarrow\quad \bar x + 1 = 2^n - x \equiv -x \pmod{2^n}.
$$

So invert-and-add-1 produces $2^n - x$, which is exactly the 2's-complement pattern of $-x$.
The same identity shows that 1's complement stores $-x$ as $\bar x = 2^n - 1 - x$.

**Sanity check (4 bits).** $x = 0011 = 3$: $\bar x = 1100$, $\bar x + 1 = 1101$, and
$-8 + 4 + 1 = -3$. ✓
:::

Adding 1 at the end is where hands slip, because of the carries. There is a way to write the
answer directly, in one pass from the right. Try it on 0010 1000 (40): the last four bits, 1000,
stay as they are, and every bit before them flips. That gives 1101 1000, which is $-40$.

:::derivation{#copy-first-one of="the copy-to-the-first-1 shortcut" depth="quick"}
Write $x = (\text{anything})\,1\,0\dots0$: some bits, then its **rightmost 1**, then $k$ zeros.
Flipping gives $\bar x = (\text{flipped})\,0\,1\dots1$. Adding 1 to $k$ trailing 1s turns them
into 0s and carries into the 0, which becomes 1; the carry stops there. So

$$
-x = (\text{flipped})\,1\,\underbrace{0\dots0}_{k}.
$$

**Rule:** scanning from the right, copy every bit up to and including the first 1, then flip
all the bits to its left. (For $x = 0$ there is no 1 to stop at: $-0 = 0$, which is correct.)
:::

:::viz{#negate spec="negate-invert-plus-one" mode="animate" depth="standard"}
:::

:::trick{#trick-copy title="Copy to the first 1, then flip" depth="standard"}
$-x$ in 2's complement: from the right, copy up to and including the first 1, flip the rest.
$0010\,1000 \to 1101\,1000$. **Why it works:** the +1 of invert-and-add-1 ripples through the
trailing 1s of $\bar x$ (the [derivation](#copy-first-one)). **When it fails:** it never gives a
wrong pattern, but for $-2^{n-1}$ ($1000\dots0$) it returns the same pattern, because $+2^{n-1}$
does not exist in $n$ bits.
:::

:::trick{#trick-check-sum title="Check a negative pattern by adding the positive one" depth="standard"}
The patterns of $x$ and $-x$ must add up to $2^n$: all zeros with a carry out. $0001\,1100$
($+28$) plus $1110\,0100$ gives $1\,0000\,0000$. If the low $n$ bits are not all zero, the
negative pattern is wrong.
:::

:::derivation{#ranges of="ranges and value counts" depth="quick"}
- **2's complement.** Smallest: only the negative weight, $100\dots0 = -2^{n-1}$. Largest: every
  positive weight, $011\dots1 = 2^{n-1} - 1$. All $2^n$ patterns give different values.
- **SM and 1's.** The size field has $n - 1$ bits, so the largest magnitude is $2^{n-1} - 1$ on
  both sides; two patterns mean zero, so there are $2^n - 1$ values.

| $n$-bit format | Smallest | Largest | Values | Zeros |
|:--|:--:|:--:|:--:|:--:|
| Unsigned | $0$ | $2^n - 1$ | $2^n$ | 1 |
| Sign-magnitude | $-(2^{n-1} - 1)$ | $2^{n-1} - 1$ | $2^n - 1$ | 2 |
| 1's complement | $-(2^{n-1} - 1)$ | $2^{n-1} - 1$ | $2^n - 1$ | 2 |
| 2's complement | $-2^{n-1}$ | $2^{n-1} - 1$ | $2^n$ | 1 |

**Sanity check ($n = 4$):** 2's complement $-8 \dots 7$ is 16 values; SM $-7 \dots 7$ is 15 values
plus a second zero pattern: 16 patterns. ✓
:::

::::check{#check-ranges title="Quick range check" depth="standard"}
What is the range of 6-bit 2's complement, and of 6-bit sign-magnitude?

:::answer
2's complement: $-32$ to $+31$. Sign-magnitude: $-31$ to $+31$ (with two zeros).
:::
::::

:::note{#recap-formats title="Recap" depth="quick"}
SM: sign flag + size, two zeros. 1's: flip all bits, two zeros. 2's: top weight $-2^{n-1}$,
negate = invert + 1, range $-2^{n-1} \dots 2^{n-1} - 1$, one zero, every pattern used.
:::

### Worked examples: encoding

::::example{#ex-enc-pos level="easy" title="A positive number" depth="quick"}
Write $+37$ in 8-bit 2's complement.

:::step{why="A non-negative number is stored exactly as in unsigned binary, with a 0 sign bit."}
$37 = 32 + 4 + 1 = (100101)_2$.
:::

:::step{why="Pad on the left with zeros to 8 bits; the top bit 0 marks it as non-negative."}
$0010\,0101$.
:::

:::answer
$0010\,0101$
:::
::::

::::example{#ex-enc-16 level="medium" title="A negative number in 16 bits" depth="standard"}
Write $-45$ in 16-bit 2's complement.

:::step{why="Start from the positive value in the full width."}
$+45 = 0000\,0000\,0010\,1101$.
:::

:::step{why="Invert every bit."}
$1111\,1111\,1101\,0010$.
:::

:::step{why="Add 1 to finish the negation."}
$1111\,1111\,1101\,0011$, which is $(FFD3)_{16}$.
:::

:::step{why="The copy-to-the-first-1 rule must agree: the rightmost 1 of +45 is its last bit, so copy that 1 and flip everything else."}
Same pattern. Check: as unsigned it is $65491 = 65536 - 45$. ✓
:::

:::answer
$1111\,1111\,1101\,0011 = (FFD3)_{16}$
:::
::::

::::example{#ex-enc-min level="gate" title="The minimum width" depth="standard"}
Write $-9$ in 2's complement using the fewest possible bits.

:::step{why="n bits reach down to −2ⁿ⁻¹, so find the smallest n with −2ⁿ⁻¹ ≤ −9."}
4 bits reach only $-8$; 5 bits reach $-16$. So $n = 5$.
:::

:::step{why="Encode in 5 bits: invert and add 1."}
$+9 = 01001 \to 10110 \to 10111$.
:::

:::step{why="Decode to check, using the −16 weight."}
$-16 + 4 + 2 + 1 = -9$. ✓
:::

:::answer
$10111$ (5 bits).
:::
::::

::::example{#ex-enc-edge level="gate" title="Edge case: the most negative value" depth="standard"}
Write $-128$ in 8-bit 2's complement, and negate the result.

:::step{why="+128 does not fit in 8 bits (the maximum is +127), so use the weight directly: −128 is the sign weight alone."}
$-128 = 1000\,0000$.
:::

:::step{why="Negate by invert and add 1."}
$0111\,1111 + 1 = 1000\,0000$: the same pattern.
:::

:::answer
$1000\,0000$. Negating it gives itself, because $+128$ is outside the range.
:::
::::

:::definition{#min-width term="Choosing the width" depth="quick"}
The smallest $n$ that holds every integer in $[\,L, H\,]$ in 2's complement is the smallest $n$
with $-2^{n-1} \le L$ **and** $H \le 2^{n-1} - 1$. Note the asymmetry: $-16$ fits in 5 bits but
$+16$ needs 6. A question that asks for "the" 2's-complement pattern of a value without giving
a width means the minimum width.
:::

:::trap{#trap-fifteen title="Writing −15 as 1111 or 11111" depth="quick"}
$1111$ in 4 bits is $-1$, and $11111$ in 5 bits is also $-1$ (a run of leading 1s carries no
extra value). $-15$ needs 5 bits and is $10001$: copy the last 1 of $01111$, flip the rest.
:::

### Worked examples: decoding

::::example{#ex-dec-16 level="easy" title="A 16-bit negative pattern" depth="quick"}
What is $1111\,1111\,1110\,1001$ in 16-bit 2's complement?

:::step{why="The top bit is 1, so the value is negative; its size is the negation of the pattern."}
Negate: invert to $0000\,0000\,0001\,0110$, add 1: $0000\,0000\,0001\,0111 = 23$.
:::

:::step{why="Attach the minus sign."}
The value is $-23$. Check: as unsigned it is $65513 = 65536 - 23$. ✓
:::

:::answer
$-23$
:::
::::

::::example{#ex-dec-min level="medium" title="The pattern 1000 0000" depth="standard"}
What is $1000\,0000$ in 8-bit 2's complement?

:::step{why="Only the top bit is set, and its weight is −2⁷."}
$-128 + 0 = -128$.
:::

:::step{why="The invert-and-add-1 route gives 1000 0000 back, which as unsigned is 128; with the minus sign: −128."}
Both routes agree.
:::

:::answer
$-128$, the smallest 8-bit value.
:::
::::

::::example{#ex-dec-hex level="gate" title="A hex byte read as signed" depth="standard"}
A byte holds $(B4)_{16}$. What is its value as an 8-bit signed (2's complement) integer?

:::step{why="Expand the hex digits to bits."}
$B4 = 1011\,0100$.
:::

:::step{why="Top bit 1: either use the −128 weight or subtract 256 from the unsigned value."}
$-128 + 32 + 16 + 4 = -76$, or $180 - 256 = -76$.
:::

:::answer
$-76$
:::
::::

::::example{#ex-dec-three level="gate" title="Edge case: one pattern, three meanings" depth="standard"}
Read the 4-bit pattern $1011$ as sign-magnitude, 1's complement and 2's complement.

:::step{why="SM: the top bit is the sign, the rest is the size."}
Sign 1, size $011 = 3$: $-3$.
:::

:::step{why="1's complement: flip all bits to get the size."}
$\overline{1011} = 0100 = 4$: $-4$.
:::

:::step{why="2's complement: use the −8 weight."}
$-8 + 2 + 1 = -5$.
:::

:::answer
SM $-3$, 1's $-4$, 2's $-5$. The bits mean nothing until the encoding is fixed.
:::
::::

:::definition{#decode-twos term="Decoding 2's complement quickly" depth="quick"}
For a pattern with top bit 1, any of these gives the value:
1. weighted sum with $-2^{n-1}$ for the top bit;
2. (unsigned value) $- 2^n$;
3. negate (invert + 1, or copy to the first 1) and put a minus sign in front.

Leading 1s can be dropped down to one without changing the value: $1111\,1011 = 1011 = -5$.
:::

### Worked examples: ranges and counts

::::example{#ex-rng-8 level="easy" title="The 8-bit range" depth="quick"}
What range does 8-bit 2's complement cover?

:::step{why="Smallest: only the −2⁷ weight."}
$1000\,0000 = -128$.
:::

:::step{why="Largest: every positive weight."}
$0111\,1111 = 127$.
:::

:::answer
$-128$ to $+127$.
:::
::::

::::example{#ex-rng-count level="medium" title="Counting distinct values" depth="standard"}
How many distinct integers can 8-bit 2's complement, sign-magnitude and 1's complement each hold?

:::step{why="2's complement uses every one of the 2⁸ patterns for a different value."}
$256$.
:::

:::step{why="SM and 1's each spend two patterns on zero."}
$256 - 1 = 255$ each.
:::

:::answer
256, 255, 255. The difference between 2's complement and either of the others is always exactly 1.
:::
::::

::::example{#ex-rng-zero level="gate" title="Negative zero" depth="standard"}
Which 6-bit patterns mean "negative zero" in sign-magnitude and in 1's complement? Does 2's complement have one?

:::step{why="SM: sign bit 1 with a zero size field."}
$100000$.
:::

:::step{why="1's complement: −0 is 0 with every bit flipped."}
$111111$.
:::

:::step{why="2's complement: negating 0 gives 111111 + 1 = 1000000, and the 7th bit is dropped."}
$-0 = 000000 = +0$: only one zero.
:::

:::answer
SM $100000$; 1's $111111$; 2's complement has no negative zero.
:::
::::

::::example{#ex-rng-edge level="gate" title="Edge case: 1-bit 2's complement" depth="standard"}
What does a 1-bit 2's-complement number represent?

:::step{why="With n = 1 the only bit is the sign bit, weight −2⁰ = −1."}
$0 \to 0$ and $1 \to -1$.
:::

:::step{why="The formula must agree."}
$-2^{0} = -1$ to $2^0 - 1 = 0$. ✓
:::

:::answer
The range is $\{-1, 0\}$. A lone 1 bit is $-1$, which is why "all ones" is $-1$ at every width.
:::
::::

:::trap{#trap-range title="The range '−2^(n−1) to +2^(n−1)'" depth="quick"}
The negative side reaches $-2^{n-1}$ but the positive side stops at $2^{n-1} - 1$: zero takes one
of the non-negative patterns. GATE has offered "$-2^{n-1}$ to $2^{n-1}$" as a distractor more
than once.
:::

## Complements in any base

Subtraction needs borrowing, and borrowing is slow. In a shop, ₹100 − ₹37 is usually done the
other way: "37 and 63 make 100". The 63 is what is **missing** from 37 to reach a full hundred,
its complement.

If a machine can find that missing part without borrowing, it can subtract by adding. The trick
is to measure from 99 instead of 100: $99 - 37 = 62$ needs no borrow at all, and then add 1.

:::definition{#radix-complement term="Radix and diminished-radix complements" depth="quick"}
For an $n$-digit base-$r$ number $N$:

- **$(r-1)$'s complement** (diminished radix): $(r^n - 1) - N$. Digit by digit: replace each digit $d$ by $(r - 1) - d$. (1's in binary, 9's in decimal, 7's in octal, F's in hex.)
- **$r$'s complement** (radix): $r^n - N$, which is the $(r-1)$'s complement plus 1. (2's in binary, 10's in decimal, 8's, 16's.) Shortcut: copy trailing zeros, take $r - d$ for the first non-zero digit from the right, then $(r - 1) - d$ for the rest.
- **Subtraction with an adder:** $M - N = M + (r^n - N) - r^n$. Add the $r$'s complement and drop the carry out of $n$ digits (if there is no carry, the result is negative, in complement form).
- The $r$'s complement of 0 is $r^n$, which drops back to 0 in $n$ digits.
:::

### Worked examples: complements in other bases

::::example{#ex-rc-dec level="easy" title="10's complement, and subtraction with it" depth="quick"}
Find the 10's complement of $0371$ (4 digits), and use it to compute $7520 - 0371$.

:::step{why="9's complement first: each digit d becomes 9 − d."}
$0371 \to 9628$.
:::

:::step{why="10's complement = 9's complement + 1."}
$9628 + 1 = 9629$. (Check: $10000 - 371 = 9629$.)
:::

:::step{why="M − N = M + (10⁴ − N) − 10⁴: add, then drop the carry out of 4 digits."}
$7520 + 9629 = 17149 \to 7149$. Indeed $7520 - 371 = 7149$.
:::

:::answer
$9629$; $7520 - 0371 = 7149$.
:::
::::

::::example{#ex-rc-oct level="medium" title="7's and 8's complement in octal" depth="standard"}
Find the 7's and 8's complements of $(1234)_8$.

:::step{why="7's complement: each digit d becomes 7 − d."}
$1234 \to 6543$.
:::

:::step{why="8's complement: add 1 (in base 8)."}
$6543 + 1 = (6544)_8$.
:::

:::step{why="Check: N + its 8's complement must be 8⁴ = (10000)₈."}
$(1234)_8 + (6544)_8 = (10000)_8$. ✓
:::

:::answer
7's: $(6543)_8$; 8's: $(6544)_8$.
:::
::::

::::example{#ex-rc-hex level="gate" title="A negative number as three hex digits" depth="standard"}
Write $-300$ in 12-bit 2's complement, as three hex digits.

:::step{why="12 bits are exactly 3 hex digits, and the 2's complement in 12 bits is the 16's complement in 3 hex digits."}
$300 = (12C)_{16}$.
:::

:::step{why="F's complement digit by digit: 15 − d."}
$FFF - 12C = ED3$.
:::

:::step{why="Add 1 to get the 16's complement."}
$ED3 + 1 = (ED4)_{16}$. Check: $16^3 - 300 = 4096 - 300 = 3796 = (ED4)_{16}$.
:::

:::answer
$(ED4)_{16} = 1110\,1101\,0100$
:::
::::

::::example{#ex-rc-edge level="gate" title="Edge case: the complement of zero" depth="standard"}
What is the 10's complement of $0000$, and why does it matter?

:::step{why="Apply the rule literally."}
9's complement $9999$, plus 1 is $10000$.
:::

:::step{why="In 4 digits the leading 1 is a carry out and is dropped."}
$0000$.
:::

:::answer
$0000$: the radix complement has one zero, while the diminished complement maps $0000$ to $9999$, a second "zero". Exactly the 2's vs 1's story in base 10.
:::
::::

:::trick{#trick-hex-complement title="16's complement without binary" depth="standard"}
For a hex pattern, $-N$ in $4k$ bits is $(F\dots F - N) + 1$, done digit by digit as $15 - d$
then $+1$. **Why it works:** $16^k = 2^{4k}$, so the 16's complement in $k$ digits *is* the 2's
complement in $4k$ bits. **When it fails:** when the width is not a multiple of 4 bits; then
work in binary.
:::

:::note{#recap-radix title="Recap" depth="quick"}
$(r-1)$'s complement: digit-wise $(r-1) - d$. $r$'s complement: that plus 1, or $r^n - N$.
Subtract by adding the $r$'s complement and dropping the carry.
:::

## Changing the width: sign extension

A sensor sends an 8-bit reading, and your program adds it to a 16-bit total. Eight new places
appear on the left. What goes into them?

For 5 it is clearly zeros. For $-5$, zeros would be a disaster: 1111 1011 would become 251. On
the wheel, "one step before zero" is all 1s at **every** width, so negative numbers must be
filled with 1s.

:::theorem{#sign-extension name="Sign extension preserves the value" depth="quick"}
To widen an $n$-bit 2's-complement number to $m > n$ bits, **copy the sign bit** into all
$m - n$ new places on the left. The value does not change. (Unsigned numbers are widened with
zeros; sign-magnitude moves the sign bit to the new top and fills zeros after it.)
:::

:::proof{#proof-sign-extension of="sign extension" depth="deep"}
**Idea first:** a 1 in the old sign place weighed $-2^{n-1}$; after one extension it weighs
$+2^{n-1}$ and the new sign bit weighs $-2^{n}$, and $-2^n + 2^{n-1} = -2^{n-1}$.

If the sign bit is 0, adding zeros adds nothing. If it is 1, extending by one bit changes the
weights at the top from $(-2^{n-1})$ to $(-2^{n} + 2^{n-1}) = -2^{n-1}$: the same total. Repeat
one bit at a time to reach any width.
:::

:::viz{#stretch spec="sign-extension-stretch" mode="animate" depth="standard"}
:::

:::trap{#trap-zero-pad title="Padding a negative number with zeros" depth="quick"}
$-6 = 1010$ in 4 bits. Widened with zeros it becomes $0000\,1010 = +10$; inserting zeros after
the sign bit, $1000\,1010$, gives $-118$. Only $1111\,1010$ is $-6$. Sign extension is a step in
converting a signed integer to a wider size; it is not a shift and not part of addition itself.
:::

## Arithmetic shifts

In decimal, moving every digit one place left multiplies by ten. In binary it multiplies by two,
and moving right halves. A shift costs almost nothing in hardware, so compilers use it in place
of a multiplication or division by 2, 4 or 8.

The only question is what to put into the empty place when the number may be negative.

:::derivation{#arithmetic-shift of="what shifts do to a 2's-complement value" depth="quick"}
**Arithmetic shift right by 1:** move every bit right, drop the last bit, and **copy the sign bit**
into the top. The result is $\lfloor x / 2 \rfloor$, rounding towards $-\infty$ (so $-7 \to -4$).
Reason: dropping bit $b_0$ removes $b_0$ and halves the rest, and copying the sign keeps the
negative weight at $-2^{n-1}$ (as in sign extension).

**Shift left by 1:** move every bit left, insert 0 at the right. As unsigned arithmetic this is
$2x \bmod 2^n$.

The signed value is exactly $2x$ **if and only if** the top two bits were equal
($b_{n-1} = b_{n-2}$); otherwise the new sign bit differs from the old one and the result has
overflowed. Shifting left by $k$ is exact when the top $k + 1$ bits are all equal.

**Logical shift right** inserts 0 at the top; it divides only unsigned numbers by 2.

**Sanity check.** $-7 = 1111\,1001$: arithmetic right gives $1111\,1100 = -4 = \lfloor -3.5 \rfloor$;
left gives $1111\,0010 = -14$. ✓
:::

:::viz{#shift spec="arithmetic-shift" mode="animate" depth="standard"}
:::

### Worked examples: sign extension and shifts

::::example{#ex-se-basic level="easy" title="Widening a negative and a positive number" depth="quick"}
Widen the 4-bit 2's-complement numbers $1101$ and $0101$ to 8 bits.

:::step{why="Copy the sign bit into the new places."}
$1101 \to 1111\,1101$ and $0101 \to 0000\,0101$.
:::

:::step{why="Check the values."}
$1101 = -8 + 4 + 1 = -3$ and $1111\,1101 = -128 + 125 = -3$; $0101 = 0000\,0101 = 5$.
:::

:::answer
$1111\,1101$ ($-3$) and $0000\,0101$ ($+5$).
:::
::::

::::example{#ex-se-mul4 level="medium" title="Multiplying by 4 with a shift" depth="standard"}
$P$ is a 16-bit 2's-complement number with pattern $(FFD3)_{16}$. Find the pattern of $4P$.

:::step{why="Decode P first."}
$FFD3 = 1111\,1111\,1101\,0011 = -45$.
:::

:::step{why="Multiplying by 4 = 2² is a left shift by 2; it is exact when the top three bits are equal (they are 111)."}
Shift left by 2: $1111\,1111\,0100\,1100 = (FF4C)_{16}$.
:::

:::step{why="Check the value."}
$(FF4C)_{16} - 65536 = 65356 - 65536 = -180 = 4 \times (-45)$. ✓
:::

:::answer
$(FF4C)_{16}$
:::
::::

::::example{#ex-se-asr level="gate" title="Shifting a negative number right" depth="standard"}
What does an arithmetic right shift by 1 do to $-7$ in 8 bits?

:::step{why="Encode −7."}
$-7 = 1111\,1001$.
:::

:::step{why="Move right, copy the sign bit into the top."}
$1111\,1100$.
:::

:::step{why="Decode."}
$-128 + 124 = -4$.
:::

:::answer
$-4$, not $-3$: an arithmetic right shift rounds towards $-\infty$.
:::
::::

::::example{#ex-se-edge level="gate" title="Edge case: a left shift that overflows" depth="standard"}
Shift the 4-bit number $0100$ left by 1.

:::step{why="0100 is +4; doubling should give +8."}
$0100 \to 1000$.
:::

:::step{why="+8 is outside −8 … +7; the result decodes to −8."}
$1000 = -8$. The top two bits of $0100$ were $01$, unequal, which predicts the overflow.
:::

:::answer
$1000 = -8$: overflow. Left shifts are exact only when the top two bits are equal.
:::
::::

:::trap{#trap-shift-round title="Expecting an arithmetic right shift to round towards zero" depth="standard"}
Integer division in many languages truncates towards zero ($-7 / 2 = -3$), but an arithmetic
right shift gives $\lfloor -3.5 \rfloor = -4$. Options built on $-3$ are wrong for a shift.
:::

### Worked examples: putting it together

::::example{#ex-mix-div level="easy" title="Divisibility in 2's complement" depth="quick"}
Which of the 8-bit patterns $1111\,0111$, $1111\,0110$, $1111\,1011$ is a multiple of $1111\,1101$?

:::step{why="Decode everything first; divisibility is about values, not bit patterns."}
$1111\,1101 = -3$; the candidates are $-9$, $-10$, $-5$.
:::

:::step{why="Test each value."}
$-9 = 3 \times (-3)$ ✓; $-10$ and $-5$ are not multiples of 3.
:::

:::answer
$1111\,0111$ ($-9$).
:::
::::

::::example{#ex-mix-routine level="medium" title="A conversion routine for negative inputs" depth="standard"}
A routine prints the 8-bit 2's-complement pattern of an integer $N$ in $[-128, 127]$ by repeated division by 2. What must it do first when $N < 0$, and what does it print for $N = -100$?

:::step{why="The pattern of a negative N is the unsigned number 2⁸ + N, so convert that instead."}
Replace $N$ by $N + 256$: $-100 + 256 = 156$.
:::

:::step{why="Now ordinary repeated division by 2 gives the bits."}
$156 = (1001\,1100)_2$.
:::

:::answer
Add $2^8 = 256$ first; $-100 \to 1001\,1100$.
:::
::::

::::example{#ex-mix-width level="gate" title="Minimum widths are not symmetric" depth="standard"}
Find the minimum 2's-complement width for $-64$ and for $+64$.

:::step{why="−64 = −2⁶ is the smallest value of 7-bit 2's complement."}
$-64 = 100\,0000$ in 7 bits.
:::

:::step{why="+64 exceeds the 7-bit maximum +63, so it needs 8 bits."}
$+64 = 0100\,0000$ in 8 bits.
:::

:::answer
7 bits for $-64$, 8 bits for $+64$.
:::
::::

::::example{#ex-mix-edge level="gate" title="Edge case: −128 divided by −1" depth="standard"}
In 8-bit 2's complement, what goes wrong with $(-128) \div (-1)$?

:::step{why="The true answer is +128."}
$+128 > 127$, outside the 8-bit range.
:::

:::step{why="Negation of −128 by invert and add 1 returns 1000 0000 again."}
The result pattern is $1000\,0000 = -128$: overflow (many processors raise an exception here).
:::

:::answer
It overflows; $-2^{n-1}$ is the one value whose negation does not fit.
:::
::::

## A first look at overflow

A road that is a circle has one awkward spot. Walk clockwise from $+7$ and the next pattern is
called $-8$. Any sum that crosses this seam comes out with the wrong sign, and nothing in the
bits warns you.

:::viz{#overflow spec="overflow-wheel" mode="animate" depth="standard"}
:::

**Try it: cross the seam.** Press +1 three times from 5. The red line is the only place where one step goes wrong.

:::machine{#fig-seam spec="dl-01-seam" depth="quick"}
:::

- **2's complement:** the seam lies between 7 and −8.
- **No sign:** the same circuit, the same patterns, but now the seam lies between 15 and 0. That is why a processor keeps two flags, one for each reading.
- **1's complement** has two bad places: from 7 to −7, and from −0 to 0, where a step changes nothing.

:::aside{#overflow-preview title="Overflow, in short" depth="standard"}
- A 2's-complement sum overflows exactly when two operands of the **same sign** give a result of
  the other sign: on the wheel, the sum crosses the $+7/-8$ seam.
- Operands of opposite signs never overflow in addition.
- For subtraction, $A - B = A + (-B)$, so it is the opposite-sign pairs that can overflow.
- A carry out of the top bit alone is **not** overflow for signed numbers.

[Lesson 9](lesson:code-arithmetic#overflow-theorem) proves the carry rule; Chapter 4 builds the
detector.
:::

## Biased (excess-K) codes

2's complement adds beautifully and compares badly. Read as plain binary, $-1$ is 1111 and $+1$
is 0001, so the negative number looks larger. A circuit that only has to **sort** numbers wants
small values to look small.

The cure is what the lift could have done: call the lowest basement floor 0 and count up from
there. Shift every value by the same amount $K$, so nothing is negative any more.

:::definition{#biased term="Excess-K (biased) representation" depth="quick"}
Store the value $v$ as the unsigned pattern of $v + K$, so that **value = pattern − K**. With $n$
bits and $K = 2^{n-1}$ the range is $-2^{n-1}$ to $2^{n-1} - 1$, the same as 2's complement, and
the code is just 2's complement with the top bit flipped.

Its advantage is that bigger values have bigger unsigned patterns, so comparison is plain
unsigned comparison. Examples: excess-8 in 4 bits, $1011 = 11 - 8 = 3$ and $0000 = -8$; IEEE-754
single precision stores the exponent in excess-127, so $1000\,0010 = 130 - 127 = 3$
([Lesson 6](lesson:ieee-754)).
:::

## All the representations side by side

:::table{#compare-representations title="Comparing the four encodings (n bits)" depth="quick"}
| Property | Unsigned | Sign-magnitude | 1's complement | 2's complement |
|:--|:--|:--|:--|:--|
| Range | $0 \dots 2^n - 1$ | $\pm(2^{n-1} - 1)$ | $\pm(2^{n-1} - 1)$ | $-2^{n-1} \dots 2^{n-1} - 1$ |
| Zeros | one | two ($0\dots0$, $10\dots0$) | two ($0\dots0$, $1\dots1$) | one |
| Distinct values | $2^n$ | $2^n - 1$ | $2^n - 1$ | $2^n$ |
| Negate | — | flip the sign bit | flip every bit | flip every bit, add 1 |
| Add | plain | compare signs, add or subtract sizes | add, then end-around carry | plain (drop the carry) |
| Widen | pad 0s | sign to the top, 0s after it | copy the sign bit | copy the sign bit |
| Top bit | weight $2^{n-1}$ | sign flag | weight $-(2^{n-1} - 1)$ | weight $-2^{n-1}$ |
:::

## More worked examples: drills, edge cases and GATE-hard patterns

The examples below are grouped by pattern: encoding, decoding, radix complements,
shifts and traps.
::::example{#ex2-enc-1 level="easy" title="Encode +100 in 8 bits" depth="quick"}
Write $+100$ in 8-bit 2's complement.

:::step{why="Non-negative values are stored exactly as unsigned, with a 0 top bit."}
$100 = 0110\,0100$.
:::

:::step{why="Check the top bit is 0."}
It is, so the signed and unsigned readings agree: $+100$.
:::

:::answer
$0110\,0100$
:::

::::

::::example{#ex2-enc-2 level="medium" title="Encode −100 in 8 bits and verify two ways" depth="standard"}
Write $-100$ in 8-bit 2's complement and verify the pattern two ways.

:::step{why="Start from $+100 = 01100100$; invert every bit."}
$1001\,1011$.
:::

:::step{why="Add 1."}
$1001\,1100$.
:::

:::step{why="Verify: unsigned value minus 256, and copy-to-the-first-1."}
$156 - 256 = -100$, and copy-to-first-1 of $01100100$ gives $1001\,1100$.
:::

:::answer
$1001\,1100$, i.e. $(9C)_{16}$
:::

::::

::::example{#ex2-enc-3 level="gate" title="Encode −1 at three widths" depth="standard"}
Write $-1$ in 2's complement at 4, 8 and 16 bits.

:::step{why="$-1 = 2^n - 1$: all ones at every width."}
4 bits: $1111$; 8 bits: $11111111$; 16 bits: $1111111111111111$.
:::

:::step{why="Check by negation."}
invert+1 of $1111$ is $0000 + 1 = 0001$ dropped to $0000$… more precisely $\bar{1111} + 1 = 0000 + 1 = 0001$ with the carry out dropped gives $0000$, i.e. $-(-1) = 1$.
:::

:::answer
$1111$, $11111111$, $1111111111111111$ — all ones at any width
:::

::::

::::example{#ex2-enc-4 level="gate" title="Minimum width for a range with both ends negative" depth="standard"}
What is the minimum 2's-complement width for every integer in $[-200, -130]$, and how is $-200$ encoded there?

:::step{why="Range $[-200, -130]$: need $-2^{n-1} \le -200$ and $-130 \le 2^{n-1}-1$."}
$n = 8$ gives $-128$: $-200$ does not fit. $n = 9$ gives $-256 \le -200$ and $-130 \le 255$. So $n = 9$.
:::

:::step{why="Encode $-200$ in 9 bits as a check."}
$100111000$ decodes to -200 and $-130$ is $101111110$, both inside.
:::

:::answer
9 bits
:::

::::

::::example{#ex2-dec-1 level="easy" title="Decode a positive 12-bit pattern" depth="quick"}
What is the decimal value of the 12-bit pattern $0000\,1111\,1101$?

:::step{why="$0000\,1111\,1101$ has top bit 0, so it is its unsigned value."}
$= 253 = 256 + 128 + 64 + 32 + 16 + 8 + 4 + 1 = 253$.
:::

:::step{why="A leading 0 means the signed and unsigned readings agree, so no $2^{12}$ correction is needed."}
Check: a pattern like $0111\\,1111\\,1101$ would still be positive here; only top bit 1 triggers the $-2^{12}$ correction.
:::

:::answer
$+253$
:::

::::

::::example{#ex2-dec-2 level="medium" title="Decode a hex word as signed" depth="standard"}
What is $(FE37)_{16}$ read as a 16-bit 2's-complement integer?

:::step{why="$(FE37)_{16}$ expands to $1111\,1110\,0011\,0111$."}
Unsigned: 65079. Signed: $65079 - 65536 = -457$.
:::

:::step{why="Cross-check by negation."}
invert $(FE37)_{16}$ $\to (01C8)_{16}$, add 1 $\to (01C9)_{16} = 457$, so the value is $-457$.
:::

:::answer
$-457$
:::

::::

::::example{#ex2-dec-3 level="gate" title="One pattern read three ways, 5 bits" depth="standard"}
Read the 5-bit pattern $11010$ as sign-magnitude, 1's complement and 2's complement.

:::step{why="Pattern $11010$. SM: sign 1, size $1010 = 10$ → $-10$."}
computed: -10.
:::

:::step{why="1's complement: flip all bits → $00101 = 5$ → $-5$."}
computed: -5.
:::

:::step{why="2's complement: $-16 + 8 + 2 = -6$."}
computed: -6.
:::

:::answer
SM -10, 1's -5, 2's -6
:::

::::

::::example{#ex2-dec-4 level="gate" title="Sign extension read as unsigned grows the pattern" depth="standard"}
The 4-bit pattern $1010$ is sign-extended to 8 bits. Give the new pattern, its unsigned value and its signed value.

:::step{why="$1010$ (4-bit, $-6$) extended to 8 bits."}
$1111\,1010$ = unsigned 250.
:::

:::step{why="The value is unchanged."}
-6 = -6.
:::

:::answer
$11111010$, unsigned 250, signed value $-6$
:::

::::

::::example{#ex2-rc-1 level="easy" title="9's and 10's complements of a decimal number" depth="quick"}
Find the 9's and 10's complements of the 4-digit number $2083$.

:::step{why="Number $2083$, 4 digits. 9's complement: each digit $d \to 9-d$."}
$2083 \to 7916$.
:::

:::step{why="10's complement = 9's + 1."}
$7917$. Check: $2083 + 7917 = 10000$.
:::

:::answer
9's: 7916; 10's: 7917
:::

::::

::::example{#ex2-rc-2 level="medium" title="Decimal subtraction via the 10's complement" depth="standard"}
Compute $8000 - 0456$ using the 4-digit 10's complement of $0456$.

:::step{why="Compute $8000 - 0456$ with 4 digits. 10's complement of $0456$."}
9's: $9543$, 10's: $9544$.
:::

:::step{why="Add and drop the carry out of 4 digits."}
$8000 + 9544 = 17544 \to 7544$.
:::

:::answer
7544
:::

::::

::::example{#ex2-rc-3 level="medium" title="Octal subtraction via the 8's complement" depth="standard"}
Compute $(6420)_8 - (0175)_8$ using the 8's complement.

:::step{why="Compute $(6420)_8 - (0175)_8$. 8's complement of $(0175)_8$."}
7's: $(7602)_8$; 8's: $(7603)_8$.
:::

:::step{why="Add, drop the carry."}
$(6420)_8 + (7603)_8 \to (6223)_8 = 3219 decimal.
:::

:::answer
$(6223)_8$
:::

::::

::::example{#ex2-rc-4 level="gate" title="A negative result read in complement form" depth="standard"}
Compute $0371 - 7520$ with 4-digit 10's complements, and say how a negative result is read.

:::step{why="Compute $0371 - 7520$ with 4-digit 10's complement."}
10's complement of $7520$ is $2480$; $0371 + 2480 = 2851$, no carry out of 4 digits.
:::

:::step{why="No carry means the result is negative and is itself in 10's-complement form."}
The low 4 digits are $2851$; its 10's complement is $7149$, so the value is $-7149 = -7149$.
:::

:::answer
$-7149$ (the low digits $2851$ are the 10's-complement pattern of the negative result)
:::

::::

::::example{#ex2-sh-1 level="easy" title="Arithmetic right shift of a positive number" depth="quick"}
What is $0101\,1000$ ($+88$, 8-bit 2's complement) after an arithmetic right shift by 1?

:::step{why="$0101\,1000$ ($+88$) ASR 1."}
$0010\,1100 = 44$.
:::

:::step{why="Check: $\lfloor 88/2 \rfloor = 44$."}
Yes.
:::

:::answer
$0010\,1100$ ($+44$)
:::

::::

::::example{#ex2-sh-2 level="medium" title="Arithmetic vs logical right shift of a negative" depth="standard"}
Shift $1100\,0000$ ($-64$) right by 2, arithmetically and logically. Compare the values.

:::step{why="$-64 = 1100\,0000$. ASR 2 copies the sign: $1111\,0000$."}
value -16 = $\lfloor -64/4 \rfloor$.
:::

:::step{why="LSR 2 inserts zeros: $0011\,0000$."}
value 48 unsigned.
:::

:::answer
ASR: $1111\,0000$ (-16); LSR: $0011\,0000$ (48)
:::

::::

::::example{#ex2-sh-3 level="gate" title="Left shift by 3 with the exactness test" depth="standard"}
Shift $-9$ left by 3, and $+40$ left by 3, in 8-bit 2's complement. Which is exact?

:::step{why="$-9 = 1111\,0111$ in 8 bits. Top 4 bits are all 1, so a left shift by 3 is exact."}
Shift: $10111000$, value -72 = $8 \times (-9)$.
:::

:::step{why="Contrast: $+40 = 0010\,1000$; top 4 bits $0010$ are not all equal, so ASL 3 overflows."}
Shift: $01000000$, overflow flag True, value 64 instead of 320.
:::

:::answer
$-72$ exactly; the $+40$ case overflows to 64
:::

::::

::::example{#ex2-trap-1 level="gate" title="−128 ÷ −1 overflows" depth="standard"}
In 8-bit 2's complement, what is $-(-128)$, and why is that an overflow?

:::step{why="True quotient is $+128$, outside $-128 \dots 127$."}
So the hardware result is the pattern of $-128$ again (or an exception).
:::

:::step{why="Mechanically: $-(-128)$ by invert+1 returns $1000\,0000$."}
computed: $10000000$.
:::

:::answer
Overflow: the result pattern is $1000\,0000$ ($-128$)
:::

::::

::::example{#ex2-trap-2 level="gate" title="Excess-K encode and decode round trip" depth="standard"}
Encode $-100$ in 8-bit excess-128, and decode $11001110$ in excess-128.

:::step{why="Encode $-100$ in 8-bit excess-128: pattern $= -100 + 128 = 28 = 00011100$."}
$0001\,1100$.
:::

:::step{why="Decode $11001110$ (excess-128): $206 - 128 = 78$."}
computed: 78.
:::

:::answer
$-100 \to 00011100$; $11001110 \to +78$
:::

::::

## GATE questions on this lesson

All fifteen previous-year questions for this lesson, from the easiest to the hardest.

:::pyq{id="cse-2000-a-1-6" tests="twos-complement,unsigned-range" depth="standard"}
:::

:::pyq{id="cse-2002-a-16" tests="sign-extension,trap-zero-pad" depth="standard"}
:::

:::pyq{id="cse-1999-a-42" tests="sign-magnitude,ones-complement,compare-representations" depth="standard"}
:::

:::pyq{id="cse-2013-cs-4" tests="twos-complement,ranges" depth="standard"}
:::

:::pyq{id="cse-1994-a-2-7" tests="twos-complement,ranges,trap-range" depth="standard"}
:::

:::pyq{id="cse-2005-cs-16" tests="twos-complement,ranges,trap-range" depth="standard"}
:::

:::pyq{id="cse-2019-cs-4" tests="copy-first-one,negation,twos-complement" depth="standard"}
:::

:::pyq{id="cse-2016-1-cs-7" tests="decode-twos,negation" depth="standard"}
:::

:::pyq{id="cse-2002-a-15" tests="min-width,copy-first-one,trap-fifteen" depth="standard"}
:::

:::pyq{id="cse-1998-a-17" tests="decode-twos,twos-complement" depth="standard"}
:::

:::pyq{id="cse-2025-1-cs-15" tests="sign-extension,trap-zero-pad" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-9" tests="ranges,compare-representations,sign-magnitude" depth="standard"}
:::

:::pyq{id="cse-2001-a-35" tests="radix-complement,trick-hex-complement" depth="standard"}
:::

:::pyq{id="cse-2003-cs-9" tests="decode-twos" depth="standard"}
:::

:::pyq{id="cse-1995-b-66" tests="twos-value,twos-complement,ex-mix-routine" depth="standard"}
:::

## Practice

:::practice{id="nx-dl-01-04-q01" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q02" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q03" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q04" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q05" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q06" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q07" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q08" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q09" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q10" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q11" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q12" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q13" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q14" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q15" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q16" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q17" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q18" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q19" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q20" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q21" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q22" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q23" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q24" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q25" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q26" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q27" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q28" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q29" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q30" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q31" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q32" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q33" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q34" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q35" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q36" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q37" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q38" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q39" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q40" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q41" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q42" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q43" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q44" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q45" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q46" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q47" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q48" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q49" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q50" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q51" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q52" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q53" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q54" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q55" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q56" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q57" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q58" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q59" depth="standard"}
:::

:::practice{id="nx-dl-01-04-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Signed numbers on one card" depth="quick"}
| Idea | Formula or rule |
|:--|:--|
| 2's-complement value | $-b_{n-1}2^{n-1} + \sum_{i<n-1} b_i 2^i$; or unsigned $- 2^n$ when the top bit is 1 |
| 2's range | $-2^{n-1} \dots 2^{n-1} - 1$; $2^n$ values; one zero |
| SM and 1's range | $-(2^{n-1} - 1) \dots 2^{n-1} - 1$; $2^n - 1$ values; two zeros |
| Negate (2's) | invert + 1, or copy up to the first 1 from the right and flip the rest |
| Negative pattern | $2^n - x$ (2's), $2^n - 1 - x$ (1's) |
| $r$'s / $(r-1)$'s complement | $r^n - N$ / $r^n - 1 - N$ (digit-wise $r - 1 - d$) |
| Minimum width | smallest $n$ with $-2^{n-1} \le L$ and $H \le 2^{n-1} - 1$ |
| Sign extension | copy the sign bit; value unchanged |
| Arithmetic right shift | $\lfloor x/2 \rfloor$ (towards $-\infty$) |
| Left shift | $\times 2$, exact iff the top two bits are equal |
| Excess-$K$ | value = pattern $- K$ |
| Overflow (addition) | only same-sign operands; the sum's sign differs |
:::

:::note{#further-depth title="Further depth: why 2's complement is a ring" depth="deep"}
The $n$-bit patterns with addition and multiplication mod $2^n$ form the ring
$\mathbb{Z}/2^n\mathbb{Z}$. Unsigned and 2's-complement are two choices of representatives for
the same residue classes ($0 \dots 2^n - 1$ versus $-2^{n-1} \dots 2^{n-1} - 1$), so one adder
and one (low-half) multiplier serve both.

Only operations that look at the size of a result, such as comparison, division, right shifts and
overflow detection, need to know which reading is meant; that is why instruction sets have
separate signed and unsigned compares and shifts.
:::
