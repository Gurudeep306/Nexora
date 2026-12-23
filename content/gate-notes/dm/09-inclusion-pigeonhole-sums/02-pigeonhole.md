---
id: pigeonhole
subject: dm
chapter: inclusion-pigeonhole-sums
title: The pigeonhole principle
order: 2
prerequisites: []
pyq_topics: [dm/combinatorics]
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out twice, by formula and by listing, in _checks/dm/ch09_lessons.py and ch09_practice.py."
  - "PYQs: src/gate/questions.json (dm/combinatorics); every key derived again in _checks/dm/ch09_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, section 6.2."
updated: "2026-12-23"
---

Four letters in three boxes: some box holds two. Nobody doubts that, and yet it answers questions that look hard. The
work is never the counting. It is to see what the boxes are.

## How many to guarantee?

**Spot it:** “the minimum number that must be drawn **to guarantee**”, “to be sure”, “to ensure”.

Imagine the worst luck. Every draw goes where it helps least, until each box is one below the goal. The next item, wherever
it goes, finishes a box.

:::machine{#fig-fill-boxes spec="dm-09-fill-boxes" depth="quick"}
:::

**Rule:** for r alike among k kinds: $k(r - 1) + 1$. This needs at least r − 1 of every kind in stock.

:::trap{#trap-guarantee title="“To guarantee” is not “it can happen”" depth="quick"}
Three cards of one suit can come with three draws. They are only **sure** after nine.
:::

::::example{#ex-guarantee level="medium" title="Five cards of one suit" depth="quick"}
How many cards must be dealt from a pack of 52 to be sure of five cards of one suit?

:::step{why="In the worst case each of the 4 suits stops at 4 cards."}
$4 \cdot 4 = 16$ cards without success
:::

:::step{why="The next card must be a fifth of some suit."}
$16 + 1$
:::

:::answer
**17**
:::
::::

:::trick{#trick-worst-plus-one title="Largest failure plus one" depth="quick"}
Ask: how many can I hold and **still fail**? Take the largest such number and add 1.

- **Works when:** the question says “guarantee”, for any goal and any stock.
- **Fails when:** you take just some failure. It must be the largest one.
- **Example:** all four suits: 39 cards can miss one suit, so 40.
:::

:::trick{#trick-ceil title="Turn it round: N items, k boxes" depth="quick"}
When the items are given, **some box holds at least ⌈N/k⌉**, and some box holds at most ⌊N/k⌋.

- **Works when:** every item goes into exactly one box.
- **Fails when:** you name the box. Nobody knows which one it is.
- **Example:** 100 people, 12 months: some month has at least 9 birthdays.
:::

::::example{#ex-months view="row" level="easy" title="Six kinds, two alike" adds="the plain case: one more than the boxes" depth="quick"}
A shelf has socks of 6 colours, many of each. How many must be taken in the dark for two of one colour?

:::machine{#fig-months spec="dm-09-months" depth="quick"}
:::

:::step{why="Six socks can all differ."}
$6 \cdot (2 - 1) + 1$
:::

:::answer
**7**
:::
::::

::::example{#ex-one-kind view="row" level="medium" title="Two of one named kind" adds="the other kinds are all bad luck" depth="quick"}
A box holds 8 black, 6 white and 4 grey balls. How many must be drawn to be sure of two **black** ones?

:::machine{#fig-one-kind spec="dm-09-one-kind" depth="quick"}
:::

:::step{why="All white and all grey balls may come first, and then one black."}
$6 + 4 + 1 = 11$ draws can still fail.
:::

:::answer
**12**
:::
::::

::::example{#ex-short-stock view="row" level="medium" title="A kind that runs out" adds="the formula fails when a kind is too small" depth="quick"}
A box holds 9 blue, 2 red and 7 green pens. How many must be drawn to be sure of four of one colour?

:::machine{#fig-short-stock spec="dm-09-short-stock" depth="quick"}
:::

:::step{why="Only 2 red pens exist, so red cannot give 3 bad draws."}
$3 + 2 + 3 = 8$ draws can still fail.
:::

:::answer
**9**, not $3 \cdot 3 + 1 = 10$.
:::
::::

::::example{#ex-each-kind view="row" level="gate" title="One of every kind" adds="the smallest kind stays away longest" depth="quick"}
Of 5 pens, 8 books and 3 keys, how many things must be taken to be sure of one of each?

:::machine{#fig-each-kind spec="dm-09-each-kind" depth="quick"}
:::

:::step{why="The worst case misses one kind and takes everything else. Missing the smallest kind lasts longest."}
$5 + 8 = 13$ things without a key
:::

:::answer
**14**
:::
::::

::::example{#ex-midpoint view="row" level="gate" title="A midpoint with whole coordinates" adds="the boxes are pairs of remainders" depth="quick"}
How many points with integer coordinates are needed so that some two of them have a midpoint with integer coordinates?

:::step{why="The midpoint is whole when both x agree in odd or even, and both y as well."}
The boxes are (even, even), (even, odd), (odd, even), (odd, odd).
:::

:::answer
$4 + 1 =$ **5**. The points (0,0), (0,1), (1,0), (1,1) show that 4 are not enough.
:::
::::

:::pyq{id="cse-2005-cs-44" view="row" title="Pairs that agree mod 3 and mod 5" tests="ex-midpoint" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-1" view="row" title="Three cards of one suit" tests="ex-guarantee" depth="quick"}
:::
:::practice{id="nx-dm-09-02-q01" view="row" title="Three of one flavour" depth="quick"}
:::
:::practice{id="nx-dm-09-02-q02" view="row" title="One named colour" depth="quick"}
:::
:::practice{id="nx-dm-09-02-q03" view="row" title="Remainders in pairs" depth="quick"}
:::

## There must be two alike

**Spot it:** “show that among any n + 1 …, two …”, or “which is the smallest number that forces a pair?”

No boxes are given here. Invent boxes with one property: **any two things in the same box form the pair you want**. Then
count the boxes.

:::machine{#fig-runs spec="dm-09-runs" depth="quick"}
:::

**Rule:** m boxes, so m + 1 things force a pair.

:::trap{#trap-too-many-boxes title="The boxes must cover everything" depth="quick"}
A thing that fits no box gets a box of its own. Count that one too.
:::

::::example{#ex-difference level="medium" title="A difference divisible by 6" depth="quick"}
Show that among any 7 integers there are two whose difference is divisible by 6.

:::step{why="The difference is divisible by 6 exactly when both leave the same remainder."}
The boxes are the remainders 0, 1, 2, 3, 4, 5.
:::

:::step{why="7 numbers, 6 boxes."}
Two of the numbers share a remainder.
:::

:::answer
Their difference is divisible by 6. With 6 numbers it can fail: 0, 1, 2, 3, 4, 5.
:::
::::

:::trick{#trick-name-boxes title="Start from the pair you want" depth="quick"}
Write down when two things form the wanted pair. Same remainder, same sum partner, same odd part, same square of the
board: **that sameness is the box**.

- **Works when:** every two things in a box are a wanted pair.
- **Fails when:** a box can hold two things that are no such pair. Cut it into smaller boxes.
- **Example:** two numbers from 1 to 12 with sum 13: the boxes are {1, 12}, {2, 11}, …, {6, 7}.
:::

:::trick{#trick-breaker title="Show the best set that fails" depth="quick"}
For “the **smallest** number that forces it”, take one thing from each box. If no pair appears, the number of boxes plus one is
the answer.

- **Works when:** one choice from every box avoids all pairs.
- **Fails when:** things from different boxes still form a pair. Then fewer may be enough.
- **Example:** 7, 8, 9, 10, 11, 12: no two add up to 13, so 7 numbers are needed.
:::

Your turn:

:::machine{#fig-pick-task spec="dm-09-pick-task" depth="quick"}
:::

::::example{#ex-pairs-sum view="row" level="easy" title="Two numbers with sum 13" adds="partners share a box" depth="quick"}
How many different numbers from 1 to 12 must be picked so that two of them surely add up to 13?

:::machine{#fig-pairs-sum spec="dm-09-pairs-sum" depth="quick"}
:::

:::step{why="Each number has exactly one partner."}
6 boxes: {1, 12}, {2, 11}, {3, 10}, {4, 9}, {5, 8}, {6, 7}
:::

:::answer
**7**
:::
::::

::::example{#ex-pairs-next view="row" level="medium" title="Two numbers without a common factor" adds="neighbours are a pair of the wanted kind" depth="quick"}
Six different numbers from 1 to 10 are picked. Why do two of them share no factor?

:::machine{#fig-pairs-next spec="dm-09-pairs-next" depth="quick"}
:::

:::step{why="Neighbours n and n + 1 share no factor, because it would divide their difference 1."}
Boxes: {1, 2}, {3, 4}, {5, 6}, {7, 8}, {9, 10}
:::

:::answer
6 numbers in 5 boxes: two are neighbours. Five are not enough: 2, 4, 6, 8, 10.
:::
::::

::::example{#ex-friends view="row" level="medium" title="Equally many friends" adds="two boxes that cannot both be used" depth="quick"}
In any group of two or more people, two have equally many friends in the group. Why?

:::machine{#fig-friends spec="dm-09-friends" depth="quick"}
:::

:::step{why="With n people, someone has 0 to n − 1 friends: n boxes for n people."}
That alone proves nothing.
:::

:::step{why="Someone with 0 friends and someone with n − 1 friends cannot both be there."}
Only n − 1 boxes can be used at once.
:::

:::answer
n people, n − 1 boxes: **two share a number**.
:::
::::

::::example{#ex-pairs-divide view="row" level="gate" title="One number divides another" adds="the odd part as a box" depth="quick"}
Six different numbers from 1 to 10 are picked. Why does one of them divide another?

:::machine{#fig-pairs-divide spec="dm-09-pairs-divide" depth="quick"}
:::

:::step{why="Write each number as odd · power of 2. With the same odd part, the smaller divides the larger."}
The odd parts are 1, 3, 5, 7, 9.
:::

:::answer
6 numbers in 5 boxes. In general **n + 1** numbers from 1 to 2n are enough, and n + 1, …, 2n show that n are not.
:::
::::

::::example{#ex-subset-sums view="row" level="gate" title="Two sets with the same sum" adds="the things are sets, not numbers" depth="quick"}
Ten different two-digit numbers are given. Show that two different sets of them have the same sum.

:::step{why="The things are the non-empty subsets."}
$2^{10} - 1 = 1023$
:::

:::step{why="The boxes are the possible sums, from 10 up to 90 + 91 + … + 99."}
At most 945 sums
:::

:::answer
1023 > 945, so two sets share a sum. Take common numbers out of both, and the sets have no member in common.
:::
::::

:::practice{id="nx-dm-09-02-q04" view="row" title="Sum of a run" depth="quick"}
:::
:::practice{id="nx-dm-09-02-q05" view="row" title="Which numbers force it?" depth="quick"}
:::
:::practice{id="nx-dm-09-02-q06" view="row" title="Numbers from 1 to 20" depth="quick"}
:::

:::proof{#proof-boxes of="the general form holds" depth="deep"}
Suppose each of k boxes held at most r − 1 things. Then there would be at most k(r − 1) things. So with k(r − 1) + 1 things
some box holds at least r. With N things, some box holds at least ⌈N/k⌉: otherwise every box holds fewer than N/k, and all
boxes together fewer than N.
:::

:::summary{#summary title="On one screen" depth="quick"}
- To guarantee = the largest number that can still fail, plus one.
- r alike among k kinds: k(r − 1) + 1, if every kind has enough items.
- A small kind gives only what it has. One of each kind: all but the smallest kind, plus one.
- N items in k boxes: some box has at least ⌈N/k⌉.
- Choose boxes so that any two things in one box are the pair you want.
- Prove “smallest” with a set that takes one thing from each box and fails.
:::

Next: [sums you must know](lesson:sums).
