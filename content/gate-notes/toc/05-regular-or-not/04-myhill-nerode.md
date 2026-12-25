---
id: myhill-nerode
subject: toc
chapter: regular-or-not
title: "Myhill–Nerode: states are classes of strings"
order: 4
prerequisites: [dfa-design, minimise-dfa]
pyq_topics: [toc/regular]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/toc/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch05_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, problems 1.51 and 1.52; Hopcroft, Motwani and Ullman, section 4.4."
updated: "2026-12-22"
---

A ticket machine wants two things: a coin and a press of the button, in any order. You come to it and somebody was there before you. You do not ask what they did. You ask: **what is still missing?**

:::why{#why-myhill-nerode}
- **The problem:** you want the smallest number of states, or a proof that no number is enough.
- **The obvious way:** build some DFA and minimise it.
- **Where it hurts:** for a language without a DFA there is nothing to minimise. And even when there is one, you build a lot only to throw it away.
- **The idea:** look at the strings themselves. Two beginnings that need **the same endings** can share a state. Two that need different endings cannot. So count the different kinds of beginnings, and you have the number.
:::

:::viz{#story-ticket-viz spec="toc-05-story-ticket" mode="animate"}
:::

:::terms{#terms-myhill-nerode}
- **Beginning, ending:** the part that was read, and the part that may still come.
- **To separate:** an ending separates two beginnings if it makes one of them a string of the language and the other not.
- **Class:** all beginnings that nothing separates. They belong together.
- **Representative:** one string that stands for its whole class, usually the shortest.
:::

:::world{#world-myhill-nerode}
- **Learning a machine from outside:** some test tools ask an unknown device for its answers to many strings, sort the beginnings into classes, and so draw its state diagram.
- **Resuming a task:** a program that saves its work must store enough that **every** possible continuation comes out right. That is exactly the class, and nothing more.
:::

## When do two strings share a state?

**On the ticket machine,** with a for the coin and b for the button, and the language $\{ab, ba\}$:

- After `a` only b is missing. After `b` only a is missing. The ending b makes `ab`, which is in, and `bb`, which is not. So `a` and `b` are **separated**.
- After `ab` and after `ba` nothing is missing. No ending tells them apart, so they are in **one class**.

Take two strings $x$ and $y$. Add the same ending $z$ to both. If one result is in $L$ and the other is
not, then $z$ **separates** them, and no DFA may bring them to the same state.

:::definition{#class-def term="Equivalent strings" depth="quick"}
$x$ and $y$ are in the same **class** when no ending separates them: for every $z \in \Sigma^*$,
$xz \in L$ exactly when $yz \in L$.
:::

:::theorem{#mn name="Myhill–Nerode" depth="quick"}
$L$ is regular exactly when the number of classes is **finite**. That number is the number of states of
the smallest DFA, with the dead state counted.
:::

**Why this is so:**

- A machine that puts two separated beginnings into one state treats both alike from then on, and is wrong for one of them. So it needs at least one state per class.
- One per class is enough: take the classes themselves as the states.

## Name the classes

**Picture it:** you sort letters into trays. For each new letter you ask: does it need the same treatment as those in some tray? If not, you put up a new tray.

**Spot it:** “the Myhill–Nerode equivalence classes of $L$ are…”, or any “fewest states” question.

Take strings from the shortest up. For each one ask: is there an ending that tells it from the bins I
already have?

:::pattern{#fig-bins spec="toc-05-bins" depth="quick"}
:::

**Rule:** stop when no bin leads to a new bin. The count is the number of states.

::::example{#ex-classes level="medium" title="A language with two strings" depth="quick"}
How many classes does $L = \{ab, ba\}$ have?

:::step{why="Equal lists of endings mean equal classes."}
After ε: ab or ba. After `a`: b. After `b`: a. After `ab` or `ba`: only ε. After anything else: nothing.
:::

:::answer
**5 classes**, so 5 states. The last one is the dead state.
:::
::::

:::trick{#trick-endings title="Count lists of endings" depth="quick"}
Next to each prefix write **all** endings that complete it. Different lists are different classes. Add one for the empty list.

- **Works when:** the language is finite, or the lists have short names.
- **Fails when:** you compare only the shortest ending. In $\{ab, bb, bab\}$ both `a` and `b` can end with b, but `b` can also end with ab: two classes.
- **Example:** $\{aa, ba\}$: after `a` and after `b` the list is {a}. In all 4 classes.
:::

::::example{#ex-classes-blocks view="row" level="easy" title="Classes of a*b*" adds="the dead class counts" depth="quick"}
How many Myhill–Nerode classes has $a^*b^*$ over $\{a,b\}$?

:::step{why="After only a’s everything of the form `a*b*` may follow. After a b, only b’s."}
The strings ε and b are in different classes.
:::

:::step{why="After ba nothing helps any more."}
That is the dead class.
:::

:::answer
**3 classes**: of ε, b and ba.
:::

:::pattern{#fig-x-classes-blocks spec="toc-05-x-bins-blocks" depth="quick"}
:::
::::

::::example{#ex-classes-ab view="row" level="medium" title="Contains ab" adds="name a class by what is achieved so far" depth="quick"}
How many classes has “contains ab”?

:::step{why="Only the progress towards ab matters."}
There are three situations: nothing yet, an a at the end, or ab already seen.
:::

:::step{why="The ending b completes ab in one case and not in the other."}
“An a at the end” and “nothing yet” are different classes. “Already seen” accepts everything.
:::

:::answer
**3 classes.**
:::

:::pattern{#fig-x-classes-ab spec="toc-05-x-bins-ab" depth="quick"}
:::
::::

::::example{#ex-classes-finite view="row" level="gate" title="Each string is a prefix of the next" adds="compare whole lists of endings" depth="quick"}
$L = \{a, aa, aab\}$ over $\{a,b\}$. How many classes?

:::step{why="Equal lists of endings mean equal classes. These four lists are all different."}
ε: {a, aa, aab}. a: {ε, a, ab}. aa: {ε, b}. aab: {ε}.
:::

:::step{why="Every other string can never be completed."}
One more class, the empty list.
:::

:::answer
**5 classes.** Four different lists and the dead class.
:::

:::machine{#fig-x-classes-finite spec="toc-05-x-finite" depth="quick"}
:::
::::

::::example{#ex-classes-two view="row" level="gate" title="Same answer, different class" adds="two rejected strings in different classes" depth="quick"}
$L$ = strings over $\{a,b\}$ whose length is divisible by 4. a and aa are both rejected. Are they in one class?

:::step{why="The ending aa completes one of them and not the other."}
aa: aa·aa has length 4, a·aa has length 3.
:::

:::answer
**No.** There are 4 classes, one for each remainder, and three of them reject.
:::
::::

:::trap{#trap-accept title="Two groups are not two classes" depth="quick"}
“In $L$” and “not in $L$” is only the first cut, made by the ending ε. Strings that are both rejected can still be separated by a longer ending.
:::

:::pattern{#try-separate spec="toc-05-separate" depth="quick"}
:::

:::pyq{id="it-2006-cs-29" view="row" title="Classes from a regular grammar" tests="fig-bins" depth="quick"}
:::
:::practice{id="nx-toc-05-04-q01" view="row" title="Count the classes: a’s by 3, ends in b" depth="quick"}
:::
:::practice{id="nx-toc-05-04-q02" view="row" title="Which two share a class?" depth="quick"}
:::
:::practice{id="nx-toc-05-04-q03" view="row" title="What five classes tell you" depth="quick"}
:::

## Prove non-regularity with endless classes

**Picture it:** a shop where every customer waits for a different thing. With endlessly many different wishes, no finite number of shelves is enough.

**Spot it:** “prove that $L$ is not regular”, when pumping gets messy.

Find endlessly many strings, every two of them separated. No DFA is enough.

For $a^nb^n$ take the beginnings `a`, `aa`, `aaa`, and so on. After `aa` exactly `bb` is missing. After `aaa` exactly `bbb` is. No two miss the same, and the row never ends.

:::pattern{#fig-grid spec="toc-05-grid" depth="quick"}
:::

Switch to $n - m$ divisible by 3: the rows repeat, so that one is regular.

**Rule:** name the strings $x_0, x_1, x_2, \ldots$, and an ending for every pair.

::::example{#ex-palindromes level="gate" title="Palindromes in three lines" depth="quick"}
Prove that the palindromes over $\{a, b\}$ are not regular.

:::step{why="The start must be remembered, so use starts of different lengths."}
Take $x_i = a^ib$ for $i = 0, 1, 2, \ldots$
:::

:::step{why="The ending completes one start and not the other."}
For $i \ne j$ use $z = a^i$: $a^iba^i$ is a palindrome, $a^jba^i$ is not.
:::

:::answer
Endless classes: **not regular**.
:::
::::

:::trick{#trick-mn title="Finish the shorter one" depth="quick"}
Take the part that must be remembered as $x_i$. For a pair $i < j$ use the ending that **just** completes $x_i$.

- **Works when:** this ending does not complete $x_j$ as well.
- **Fails when:** you complete the longer one. For $a^nb^m$ with $n \le m$, the ending $b^j$ completes both $a^i$ and $a^j$. The ending $b^i$ completes only $a^i$.
- **Example:** $a^nb^n$: $x_i = a^i$, ending $b^i$.
:::

::::example{#ex-mn-double view="row" level="easy" title="Proof in two lines" adds="a proof in two lines" depth="quick"}
Prove with classes that $\{a^nb^{2n}\}$ is not regular.

:::step{why="Starts with different numbers of a’s must be told apart."}
$x_i = a^i$.
:::

:::step{why="The ending pays exactly for its own start."}
$b^{2i}$: $a^ib^{2i}$ is in, $a^jb^{2i}$ is out for $j \ne i$.
:::

:::answer
Endlessly many classes: **not regular**.
:::
::::

::::example{#ex-mn-ww view="row" level="medium" title="Copies" adds="a bad list of starts, and how to repair it" depth="quick"}
Prove with classes that $\{ww : w \in \{a,b\}^*\}$ is not regular.

:::step{why="Starts of a’s only are a bad list, because any even number of a’s is in L."}
Close every start with a b: $x_i = a^ib$.
:::

:::step{why="The start itself, written once more, completes only this start."}
$a^ib\,a^ib$ is in. $a^jb\,a^ib$ is not, since the halves differ.
:::

:::answer
**Not regular.**
:::

:::pattern{#fig-x-mn-ww spec="toc-05-x-mn-ww" depth="quick"}
:::
::::

::::example{#ex-mn-more view="row" level="gate" title="More a’s than b’s" adds="the ending may complete the longer start instead" depth="quick"}
Prove with classes that “more a’s than b’s” is not regular.

:::step{why="The shorter start chooses the ending, so that it just fails."}
$x_i = a^i$, and for $i < j$ the ending $b^i$.
:::

:::step{why="The longer start has more a’s than the ending has b’s."}
$a^ib^i$: equal, so out. $a^jb^i$: more a’s, so in.
:::

:::answer
**Not regular.** Here the ending completes the longer start, and that is just as good.
:::

:::pattern{#fig-x-mn-more spec="toc-05-x-mn-more" depth="quick"}
:::
::::

::::example{#ex-mn-divides view="row" level="gate" title="Divisibility between two blocks" adds="a divisor that is not fixed" depth="quick"}
Is $\{a^nb^m : n, m \ge 1,\ m \text{ is a multiple of } n\}$ regular?

:::step{why="A remainder is harmless only when the divisor is fixed. Here it is n."}
Take $x_i = a^i$ for $i \ge 1$.
:::

:::step{why="The smaller number divides itself, and a larger one never divides it."}
For $i < j$ take the ending $b^i$: i is a multiple of i, but not of j.
:::

:::answer
**Not regular.**
:::

:::pattern{#fig-x-mn-divides spec="toc-05-x-mn-divides" depth="quick"}
:::
::::

:::practice{id="nx-toc-05-04-q04" view="row" title="Which list of strings proves it?" depth="quick"}
:::
:::practice{id="nx-toc-05-04-q05" view="row" title="Separate two strings" depth="quick"}
:::

:::proof{#why-mn of="the Myhill–Nerode theorem" depth="deep"}
**A DFA gives few classes.** If $x$ and $y$ reach the same state, then $xz$ and $yz$ end in the same state for every $z$. So they are in one class, and there are at most as many classes as states.

**Few classes give a DFA.** Use the classes as states. Start in the class of ε. On symbol $c$ go from the class of $x$ to the class of $xc$. This does not depend on which $x$ you took: an ending $z$ that separates $xc$ from $yc$ would make $cz$ separate $x$ from $y$. Accept the classes of strings in $L$. By the first part no DFA is smaller.
:::

:::summary{#summary title="On one screen" depth="quick"}
- An ending $z$ separates $x$ and $y$ when exactly one of $xz$, $yz$ is in $L$.
- No separating ending: same class, same state.
- Classes = states of the smallest DFA, dead state counted.
- ε separates accepted from rejected. That is only the start.
- Endless classes: not regular.
- It works both ways. The pumping lemma does not.
:::

Next: [answer by the shape of the question](lesson:regular-shortcuts).
