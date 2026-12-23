---
id: inclusion-exclusion
subject: dm
chapter: inclusion-pigeonhole-sums
title: Inclusion–exclusion and derangements
order: 1
prerequisites: []
pyq_topics: [dm/combinatorics]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out twice, by formula and by listing, in _checks/dm/ch09_lessons.py and ch09_practice.py."
  - "PYQs: src/gate/questions.json (dm/combinatorics); every key derived again in _checks/dm/ch09_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, sections 8.5 and 8.6."
updated: "2026-12-23"
---

“How many are in at least one group?” sounds like an addition, but people in two groups are then counted twice.
Take the overlaps off, give back what you took too often, and every one is counted once. That one idea also counts
numbers, functions and mixed-up letters.

## Two or three overlapping groups

**Spot it:** sizes of groups, sizes of their overlaps, and “how many in none”, “in all” or “in exactly two”.

Add the groups: a person in two groups counts twice. Subtract the pairs: a person in all three was added three
times and is now taken off three times. So add the middle once more.

:::machine{#fig-groups spec="dm-09-groups" depth="quick"}
:::

**Rule:** |A ∪ B ∪ C| = groups − pairs + all three. In none = total − that.

:::trap{#trap-exactly-two title="“Exactly two” is not “at least two”" depth="quick"}
A given pair such as |A ∩ B| **includes** the people in all three. “At least two” counts them once, “exactly two” leaves them out.
:::

::::example{#ex-groups level="medium" title="Three newspapers" depth="quick"}
Of 100 people, 60 read A, 50 read B and 40 read C. The pairs AB, BC and CA have 25, 20 and 22 readers, and 10 people
read all three. How many read none?

:::step{why="Groups first, then pairs, then the middle."}
$150 - 67 + 10 = 93$ read at least one.
:::

:::answer
$100 - 93 =$ **7**
:::
::::

:::trick{#trick-middle-out title="Fill from the middle outwards" depth="quick"}
Draw three circles. Write “all three” in the middle, then take it off each pair, then take what is inside off each
group. Every region is now known.

- **Works when:** the question asks for “only A”, “exactly one” or several things at once.
- **Fails when:** “all three” is not given. Then the formula must find it first.
- **Example:** A = 30 with pairs 10 and 8 and middle 3: only A is 30 − 7 − 5 − 3 = 15.
:::

:::trick{#trick-exactly title="Exactly two in one line" depth="quick"}
With P the sum of the pairs and T all three: **exactly two = P − 3T**, **at least two = P − 2T**.

- **Works when:** each pair counts everybody in both groups.
- **Fails when:** the question says “only A and B”. Those numbers already leave the middle out.
- **Example:** pairs 10, 8, 7 and middle 3: exactly two is 25 − 9 = 16.
:::

::::example{#ex-two-groups view="row" level="easy" title="Tea and coffee" adds="two groups need only one correction" depth="quick"}
Of 30 people, 18 drink tea, 12 drink coffee and 5 drink both. How many drink neither?

:::machine{#fig-two-groups spec="dm-09-two-groups" depth="quick"}
:::

:::step{why="The 5 were counted with tea and again with coffee."}
$18 + 12 - 5 = 25$ drink at least one.
:::

:::answer
$30 - 25 =$ **5**
:::
::::

::::example{#ex-fill view="row" level="medium" title="Exactly one language" adds="every region is found, not only the total" depth="quick"}
Of 60 students, 30 know C, 25 know Java and 20 know Python. C and Java: 10, C and Python: 8, Java and Python: 7, all
three: 3. How many know exactly one?

:::machine{#fig-fill spec="dm-09-fill" depth="quick"}
:::

:::step{why="Inside C lie 7, 5 and 3 people who know more than C."}
Only C is $30 - 15 = 15$. In the same way only Java is 11 and only Python is 8.
:::

:::answer
$15 + 11 + 8 =$ **34**
:::
::::

::::example{#ex-exactly view="row" level="medium" title="Exactly two" adds="how often each formula counts each region" depth="quick"}
The same numbers. How many know exactly two languages, and how many at least two?

:::machine{#fig-exactly spec="dm-09-exactly" depth="quick"}
:::

:::step{why="The middle lies in all three pairs, so 25 holds it three times."}
Exactly two: $25 - 3 \cdot 3 = 16$.
:::

:::answer
**16**, and at least two is $16 + 3 =$ **19**.
:::
::::

::::example{#ex-solve-all view="row" level="medium" title="The middle is missing" adds="the formula solved for the triple overlap" depth="quick"}
Everyone of 50 people is in at least one of three clubs with 30, 25 and 20 members. The pairs have 14, 9 and 7. How many
are in all three?

:::step{why="All numbers but one are known, so write the formula as an equation."}
$50 = 75 - 30 + T$
:::

:::answer
$T =$ **5**. Check: 5 is not larger than any pair.
:::
::::

::::example{#ex-overlap view="row" level="gate" title="Only the sizes are given" adds="without the overlaps there is only a range" depth="quick"}
Of 10 people, 7 like A and 6 like B. How many can like both?

:::machine{#fig-overlap spec="dm-09-overlap" depth="quick"}
:::

:::step{why="3 do not like A and 4 do not like B, so at most 7 miss one of them."}
At least $10 - 7 = 3$ like both.
:::

:::step{why="Everyone who likes both likes B."}
At most 6 like both.
:::

:::answer
Any number from **3 to 6**. The data do not fix it.
:::
::::

::::example{#ex-overlap-three view="row" level="gate" title="Three groups must meet" adds="the smallest triple overlap" depth="quick"}
Of 10 people, 8 like A, 7 like B and 9 like C. How many like all three at the least?

:::machine{#fig-overlap-three spec="dm-09-overlap-three" depth="quick"}
:::

:::step{why="Count who misses something: 2, 3 and 1 people, all different at worst."}
At most 6 people miss one of the three.
:::

:::answer
At least $10 - 6 =$ **4**. In short: $8 + 7 + 9 - 2 \cdot 10$.
:::
::::

:::pyq{id="it-2004-it-2" view="row" title="Three courses, 200 students" tests="ex-groups" depth="quick"}
:::
:::pyq{id="cse-1998-a-39" view="row" title="English, Hindi and Kannada" tests="ex-solve-all" depth="quick"}
:::
:::pyq{id="cse-1993-ii-b-17" view="row" title="At least two of three dishes" tests="ex-overlap" depth="quick"}
:::

:::note{#note-dishes title="The 1993 question has no single answer" depth="quick"}
Its data allow every number from 5 to 10: the pairs are not given. In an exam today, write the range and the reason.
:::

:::practice{id="nx-dm-09-01-q01" view="row" title="Sports club" depth="quick"}
:::
:::practice{id="nx-dm-09-01-q02" view="row" title="How many regions agree?" depth="quick"}
:::

## Divisible by one of, or by none

**Spot it:** “integers from 1 to N divisible by 3, 5 or 7”, or “by none of them”.

The multiples of d up to N number ⌊N/d⌋. The groups are now sets of multiples, and an overlap holds the numbers
divisible by **both**: the multiples of the lcm.

:::machine{#fig-strike spec="dm-09-strike" depth="quick"}
:::

**Rule:** at least one = Σ⌊N/d⌋ − Σ⌊N/lcm of two⌋ + ⌊N/lcm of three⌋. None = N − that.

:::trap{#trap-product-lcm title="The product is not always the lcm" depth="quick"}
Divisible by 4 and by 6 means divisible by 12, not by 24. Multiply only when the numbers share no factor.
:::

::::example{#ex-lcm-thousand level="medium" title="By 4 or by 6, up to 1000" depth="quick"}
How many integers from 1 to 1000 are divisible by 4 or by 6?

:::step{why="Round each quotient down on its own."}
$\lfloor 1000/4 \rfloor + \lfloor 1000/6 \rfloor = 250 + 166$
:::

:::step{why="The lcm of 4 and 6 is 12."}
Subtract $\lfloor 1000/12 \rfloor = 83$.
:::

:::answer
**333**
:::
::::

:::trick{#trick-full-block title="Whole blocks, then a short rest" depth="quick"}
The free numbers repeat with the period lcm. For primes, **free = N · (1 − 1/p)(1 − 1/q)…** when N is a multiple of that
period. Count the rest by hand.

- **Works when:** the divisors are different primes.
- **Fails when:** N is no multiple of the period and you round the product at the end.
- **Example:** up to 720, none of 2, 3, 5: 720 · 1/2 · 2/3 · 4/5 = 192.
:::

:::trick{#trick-to-minus-to title="From a to b: count twice" depth="quick"}
For a range that does not start at 1, count up to b and subtract the count up to **a − 1**.

- **Works when:** both ends belong to the range.
- **Fails when:** you subtract the count up to a. Then a itself is lost if it is a multiple.
- **Example:** multiples of 5 from 20 to 60: 12 − 3 = 9.
:::

Your turn:

:::machine{#fig-count-task spec="dm-09-count-task" depth="quick"}
:::

::::example{#ex-lcm view="row" level="easy" title="By 4 or by 6, up to 100" adds="the overlap uses the lcm" depth="quick"}
How many integers from 1 to 100 are divisible by 4 or by 6?

:::machine{#fig-lcm spec="dm-09-lcm" depth="quick"}
:::

:::step{why="Numbers struck twice are the multiples of 12."}
$25 + 16 - 8$
:::

:::answer
**33**
:::
::::

::::example{#ex-none view="row" level="medium" title="By neither 3 nor 5" adds="none is everything minus at least one" depth="quick"}
How many integers from 1 to 200 are divisible by neither 3 nor 5?

:::machine{#fig-none spec="dm-09-none" depth="quick"}
:::

:::step{why="3 and 5 share no factor, so the overlap is the multiples of 15."}
At least one: $66 + 40 - 13 = 93$
:::

:::answer
$200 - 93 =$ **107**
:::
::::

::::example{#ex-blocks view="row" level="medium" title="The same pattern every 15" adds="free numbers repeat with the lcm" depth="quick"}
Do the same count without inclusion–exclusion.

:::machine{#fig-blocks spec="dm-09-blocks" depth="quick"}
:::

:::step{why="Whether n is free depends only on its remainder by 15."}
Each block of 15 has 8 free numbers.
:::

:::step{why="200 is 13 blocks and 5 more."}
$13 \cdot 8 = 104$, and among the last five the first, second and fourth are free.
:::

:::answer
$104 + 3 =$ **107**
:::
::::

::::example{#ex-range view="row" level="medium" title="From 101 to 300" adds="a range that does not start at 1" depth="quick"}
How many integers from 101 to 300 are divisible by 3 or 5?

:::step{why="Count up to 300 and up to 100, in the same way."}
Up to 300: $100 + 60 - 20 = 140$. Up to 100: $33 + 20 - 6 = 47$.
:::

:::answer
$140 - 47 =$ **93**
:::
::::

::::example{#ex-floors view="row" level="gate" title="By 6, 10 or 15" adds="all three pairs have the same lcm" depth="quick"}
How many integers from 1 to 1000 are divisible by 6, 10 or 15?

:::machine{#fig-floors spec="dm-09-floors" depth="quick"}
:::

:::step{why="The lcm of 6 and 10, of 10 and 15, of 6 and 15, and of all three is 30."}
$166 + 100 + 66 - 3 \cdot 33 + 33$
:::

:::answer
**266**
:::
::::

::::example{#ex-squares view="row" level="gate" title="Neither a square nor a cube" adds="groups that are not multiples" depth="quick"}
How many integers from 1 to 1000 are neither a perfect square nor a perfect cube?

:::step{why="A number that is both is a sixth power: 1, 64, 729."}
$31 + 10 - 3 = 38$ are a square or a cube.
:::

:::answer
$1000 - 38 =$ **962**
:::
::::

:::pyq{id="cse-2017-1-cs-47" view="row" title="By 3, 5 or 7, up to 500" tests="ex-floors" depth="quick"}
:::
:::pyq{id="it-2006-cs-24" view="row" title="By none of 2, 3, 5, up to 123" tests="ex-blocks" depth="quick"}
:::
:::pyq{id="cse-1995-b-73-b" view="row" title="By none of 2, 3, 5, up to 720" tests="ex-none" depth="quick"}
:::
:::practice{id="nx-dm-09-01-q03" view="row" title="None of 2, 3 and 7" depth="quick"}
:::
:::practice{id="nx-dm-09-01-q04" view="row" title="Which counts are right?" depth="quick"}
:::

## Euler's φ

**Spot it:** “how many m from 1 to n with gcd(m, n) = 1”, or φ(n).

A number shares a factor with n as soon as one **prime** of n divides it. Strike out the multiples of each prime. The
share that stays is 1 − 1/p for each prime p, and these shares multiply.

:::machine{#fig-totient spec="dm-09-totient" depth="quick"}
:::

**Rule:** φ(n) = n · (1 − 1/p)(1 − 1/q)…, with each different prime of n once.

:::trap{#trap-prime-once title="A prime counts once" depth="quick"}
φ(4) is 4 · 1/2 = 2, not (2 − 1)(2 − 1) = 1. φ(ab) = φ(a)φ(b) needs a and b without a common factor.
:::

::::example{#ex-phi level="medium" title="φ(360)" depth="quick"}
How many integers from 1 to 360 share no factor with 360?

:::step{why="Only the different primes matter."}
$360 = 2^3 \cdot 3^2 \cdot 5$
:::

:::step{why="Half stay, two thirds of them, four fifths of those."}
$360 \cdot \frac12 \cdot \frac23 \cdot \frac45$
:::

:::answer
**96**
:::
::::

:::trick{#trick-phi-power title="Prime power by prime power" depth="quick"}
Each factor $p^k$ of n gives $p^{k-1}(p-1)$. Multiply these.

- **Works when:** n is written in primes, with letters or numbers.
- **Fails when:** you use p − 1 for a square. The square keeps one factor p.
- **Example:** n = p²q gives p(p − 1) · (q − 1).
:::

:::trick{#trick-phi-test title="Test the options with small primes" depth="quick"}
Put p = 2 and q = 3 into the options and count by hand.

- **Works when:** the options give different numbers there.
- **Fails when:** two options agree. For p = 2, p and p(p − 1) are equal, so take p = 3 as well.
- **Example:** n = 12: free are 1, 5, 7, 11, so the answer must give 4.
:::

::::example{#ex-totient-prime view="row" level="easy" title="φ(27)" adds="a power of one prime" depth="quick"}
How many integers from 1 to 27 share no factor with 27?

:::machine{#fig-totient-prime spec="dm-09-totient-prime" depth="quick"}
:::

:::step{why="Only the multiples of 3 are out, and that is every third number."}
$27 - 9$
:::

:::answer
**18**
:::
::::

::::example{#ex-mesh view="row" level="medium" title="φ(15) as a grid" adds="why φ of coprime parts multiplies" depth="quick"}
Why is φ(15) = φ(3) · φ(5)?

:::machine{#fig-mesh spec="dm-09-mesh" depth="quick"}
:::

:::step{why="Each number from 1 to 15 has its own pair of remainders by 3 and by 5."}
Free for 15 means: neither remainder is 0.
:::

:::answer
2 rows times 4 columns: **8**
:::
::::

::::example{#ex-gcds view="row" level="medium" title="gcd exactly 3" adds="sorting by gcd turns every question into φ" depth="quick"}
How many integers m from 1 to 12 have gcd(m, 12) = 3?

:::machine{#fig-gcds spec="dm-09-gcds" depth="quick"}
:::

:::step{why="Divide m and 12 by 3: what is left must share no factor."}
Count the free numbers for 4: $\varphi(4) = 2$.
:::

:::answer
**2** (3 and 9). In general there are φ(n/d) numbers with gcd d.
:::
::::

::::example{#ex-phi-third view="row" level="gate" title="When is φ(n) = n/3?" adds="reading the primes from the share" depth="quick"}
For how many n up to 50 is φ(n) exactly n/3?

:::step{why="The share must be 1/3, and 1/2 · 2/3 is 1/3."}
n has the primes 2 and 3 and no other: a further prime makes the share smaller.
:::

:::answer
6, 12, 18, 24, 36, 48: **6** numbers.
:::
::::

::::example{#ex-phi-sum view="row" level="gate" title="The sum of the free numbers" adds="m and n − m are free together" depth="quick"}
Add all integers from 1 to 36 that share no factor with 36.

:::step{why="If m is free, then 36 − m is free too, and the two add up to 36."}
The 12 free numbers make 6 such pairs.
:::

:::answer
$6 \cdot 36 =$ **216**. In general the sum is n · φ(n)/2 for n > 2.
:::
::::

:::pyq{id="it-2005-cs-34" view="row" title="n = p²q" tests="ex-phi" depth="quick"}
:::
:::practice{id="nx-dm-09-01-q05" view="row" title="φ of a larger number" depth="quick"}
:::

## Onto functions

**Spot it:** “onto”, “surjective”, or “every person gets at least one of the **different** jobs”.

Of all kⁿ functions, take off those that miss an output. A function that misses two outputs was taken off
twice, so give it back once.

:::machine{#fig-onto spec="dm-09-onto" depth="quick"}
:::

**Rule:** onto functions from n to k things = $k^n - \binom{k}{1}(k-1)^n + \binom{k}{2}(k-2)^n - \dots$

:::trap{#trap-onto-extra title="Do not hand out one each first" depth="quick"}
“Give each output one input, then the rest freely” counts a function several times: it does not matter which input came first.
:::

::::example{#ex-onto level="medium" title="Six jobs, three people" depth="quick"}
Six different jobs go to three people, and nobody stays without a job. In how many ways?

:::step{why="Each job picks a person, and every person must be picked."}
$3^6 - 3 \cdot 2^6 + 3 \cdot 1^6 = 729 - 192 + 3$
:::

:::answer
**540**
:::
::::

:::trick{#trick-onto-two title="Two outputs" depth="quick"}
Onto a set of 2: all functions but the two constant ones, **2ⁿ − 2**.

- **Works when:** there are exactly 2 outputs with names.
- **Fails when:** the two groups have no names. Then divide by 2.
- **Example:** 5 people into rooms A and B, none empty: 32 − 2 = 30.
:::

:::trick{#trick-onto-one-more title="One input more than outputs" depth="quick"}
From k + 1 inputs onto k outputs, exactly one output is used twice. Choose the pair, then give out the k groups:
**C(k + 1, 2) · k!**

- **Works when:** there is exactly one input more.
- **Fails when:** there are two more: then one output may be used three times, or two outputs twice.
- **Example:** 4 onto 3: 6 · 6 = 36.
:::

::::example{#ex-onto-two view="row" level="easy" title="Four inputs, two outputs" adds="only the constant functions are out" depth="quick"}
How many functions from a 4-element set to {a, b} are onto?

:::machine{#fig-onto-two spec="dm-09-onto-two" depth="quick"}
:::

:::step{why="Only aaaa and bbbb miss an output."}
$2^4 - 2$
:::

:::answer
**14**
:::
::::

::::example{#ex-onto-sum view="row" level="medium" title="Five inputs, three outputs" adds="the signed sum as a table" depth="quick"}
How many functions from a 5-element set to a 3-element set are onto?

:::machine{#fig-onto-sum spec="dm-09-onto-sum" depth="quick"}
:::

:::step{why="Choose the missed outputs, then map into the others."}
$243 - 3 \cdot 32 + 3 \cdot 1$
:::

:::answer
**150**
:::
::::

::::example{#ex-stirling view="row" level="medium" title="Groups without names" adds="the same number by splitting first" depth="quick"}
How many functions from 5 elements onto 4? Count by splitting the inputs into groups.

:::machine{#fig-stirling spec="dm-09-stirling" depth="quick"}
:::

:::step{why="One group has two elements, so choose that pair."}
$S(5, 4) = \binom{5}{2} = 10$ splits
:::

:::step{why="Now the groups get the 4 outputs as names."}
$10 \cdot 4!$
:::

:::answer
**240**. $S(n, k)$ is called a Stirling number of the second kind.
:::
::::

::::example{#ex-exact-image view="row" level="gate" title="Exactly two values are used" adds="choose the image, then map onto it" depth="quick"}
How many functions from 5 elements to 4 elements have an image of exactly 2 elements?

:::step{why="The image is one of the pairs of outputs."}
$\binom{4}{2} = 6$
:::

:::step{why="Onto that pair, not just into it."}
$2^5 - 2 = 30$
:::

:::answer
$6 \cdot 30 =$ **180**
:::
::::

:::pyq{id="cse-2015-2-cs-40" view="row" title="From 4 elements onto 3" tests="ex-onto-sum" depth="quick"}
:::
:::practice{id="nx-dm-09-01-q06" view="row" title="Seven tasks, two servers" depth="quick"}
:::

## Nobody in the right place

**Spot it:** “no letter in its own envelope”, “no object in its original position”.

Such an arrangement is called a **derangement**, and D(n) is their number. Person A has n − 1 places to go. If A takes
the place of B, then either B takes A's place, or not.

:::machine{#fig-nobody spec="dm-09-nobody" depth="quick"}
:::

**Rule:** D(n) = (n − 1)(D(n − 1) + D(n − 2)). Learn the row from n = 0: **1, 0, 1, 2, 9, 44, 265**.

:::trap{#trap-one-right title="“At least one right” and “exactly one right”" depth="quick"}
At least one: n! − D(n). Exactly one: choose who is right, and derange the rest, n · D(n − 1).
:::

::::example{#ex-two-right level="medium" title="Exactly two letters right" depth="quick"}
Six letters go into six addressed envelopes. In how many ways are exactly two letters in the right one?

:::step{why="First choose the two that are right."}
$\binom{6}{2} = 15$
:::

:::step{why="The other four must **all** be wrong."}
$D(4) = 9$
:::

:::answer
$15 \cdot 9 =$ **135**
:::
::::

:::trick{#trick-n-over-e title="D(n) is n!/e, rounded" depth="quick"}
If the table is forgotten, divide n! by 2.718 and round to the nearest whole number.

- **Works when:** all things are different and each has exactly one closed place.
- **Fails when:** letters repeat, or only some of the people have a closed place.
- **Example:** 120/2.718 = 44.1, so D(5) = 44.
:::

:::trick{#trick-equal-first title="Place the equal letters first" depth="quick"}
With a letter that repeats, choose places for its copies outside their own places. Then fill the rest and check them.

- **Works when:** the copies cannot be told apart, so a choice of places is enough.
- **Fails when:** you use D(n) and divide by 2. Swapping the copies does not keep the condition.
- **Example:** DATA: both A's must go to places 1 and 3, then D and T fit in 2 ways.
:::

::::example{#ex-fixed view="row" level="easy" title="Exactly one of four" adds="sorting all arrangements by how many are right" depth="quick"}
Four hats go back to four people at random. In how many ways does exactly one person get the right hat?

:::machine{#fig-fixed spec="dm-09-fixed" depth="quick"}
:::

:::step{why="Choose the lucky one, and derange the other three."}
$4 \cdot D(3) = 4 \cdot 2$
:::

:::answer
**8**
:::
::::

::::example{#ex-all-but-one view="row" level="medium" title="All but one right" adds="one wrong place alone is impossible" depth="quick"}
Five letters, five envelopes. In how many ways are exactly four letters right?

:::step{why="When four are right, only the right envelope is left for the fifth."}
$\binom{5}{4} \cdot D(1) = 5 \cdot 0$
:::

:::answer
**0**
:::
::::

::::example{#ex-word-short view="row" level="medium" title="The letters of DATA" adds="equal letters" depth="quick"}
In how many arrangements of DATA is no place filled with its old letter?

:::machine{#fig-word-short spec="dm-09-word-short" depth="quick"}
:::

:::step{why="Places 2 and 4 held an A, so the two A's must go to places 1 and 3."}
One choice.
:::

:::step{why="D and T go to places 2 and 4, which were not theirs."}
2 ways
:::

:::answer
**2**
:::
::::

::::example{#ex-word view="row" level="gate" title="The letters of LEVEL" adds="two pairs of equal letters" depth="quick"}
The same question for LEVEL.

:::machine{#fig-word spec="dm-09-word" depth="quick"}
:::

:::step{why="L may not stand at places 1 and 5, so it takes two of the places 2, 3, 4."}
3 choices
:::

:::step{why="E may not stand at 2 and 4. Fill the rest for each choice."}
$1 + 2 + 1$
:::

:::answer
**4**
:::
::::

::::example{#ex-only-some view="row" level="gate" title="Only three are picky" adds="a closed place for some of the people" depth="quick"}
Five people sit down on five chairs. Three of them must not get their own chair; the other two take any. How many ways?

:::step{why="Take off the arrangements where a picky person sits right, and correct with signs."}
$5! - 3 \cdot 4! + 3 \cdot 3! - 1 \cdot 2!$
:::

:::answer
$120 - 72 + 18 - 2 =$ **64**, not D(5) and not D(3).
:::
::::

:::pyq{id="cse-2020-cs-42" view="row" title="The letters of LILAC" tests="ex-word" depth="quick"}
:::
:::pyq{id="it-2004-it-35" view="row" title="Five balls, five cells" tests="ex-two-right" depth="quick"}
:::
:::practice{id="nx-dm-09-01-q07" view="row" title="At least one parcel right" depth="quick"}
:::
:::practice{id="nx-dm-09-01-q08" view="row" title="The letters of BANANA" depth="quick"}
:::

:::proof{#proof-union of="a member of k groups is counted exactly once" depth="deep"}
Take someone who is in exactly k groups, k ≥ 1. The groups count them $\binom{k}{1}$ times, the pairs $\binom{k}{2}$ times,
the triples $\binom{k}{3}$ times, and so on. With signs the total is
$\binom{k}{1} - \binom{k}{2} + \binom{k}{3} - \dots$ By the binomial theorem
$0 = (1 - 1)^k = 1 - \binom{k}{1} + \binom{k}{2} - \dots$, so that total is 1. Someone in no group is never counted.

For arrangements, let group i hold those with thing i in its place. An overlap of j groups has (n − j)! members, and there are
$\binom{n}{j}$ of them. So $D(n) = \sum_j (-1)^j \binom{n}{j}(n-j)! = n!\sum_j (-1)^j/j!$, which is n!/e up to an error below 1/2.
:::

:::summary{#summary title="On one screen" depth="quick"}
- At least one = groups − pairs + triples. None = total − that.
- Exactly two = pairs − 3 · middle. A given pair includes the middle.
- Divisible by a and b: use the lcm. Round each quotient down.
- φ(n) = n · (1 − 1/p) for each different prime p.
- Onto: kⁿ − C(k, 1)(k − 1)ⁿ + C(k, 2)(k − 2)ⁿ − …
- Derangements: 1, 0, 1, 2, 9, 44, 265. Equal letters: place them first.
:::

Next: [boxes that must hold two, the pigeonhole principle](lesson:pigeonhole).
