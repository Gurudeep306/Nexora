---
id: myhill-nerode
subject: toc
chapter: regular-or-not
title: "Myhill–Nerode: states are classes of strings"
order: 4
prerequisites: [dfa-design]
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

Every “minimum number of states” question has the same hidden answer: count the kinds of strings that
must be kept apart. With this idea you can find the number **before** you draw anything.

## When do two strings share a state?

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

## Name the classes

**Spot it:** “the Myhill–Nerode equivalence classes of $L$ are…”, or any “fewest states” question.

Take strings from the shortest up. For each one ask: is there an ending that tells it from the bins I
already have?

:::pattern{#fig-bins spec="toc-05-bins" depth="quick"}
:::

**Rule:** stop when no bin leads to a new bin. The count is the number of states.

::::example{#ex-classes level="medium" title="A language with two strings" depth="quick"}
How many classes does $L = \{ab, ba\}$ have?

:::step{why="Write what may still follow. Equal lists mean equal classes."}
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

**Spot it:** “prove that $L$ is not regular”, when pumping gets messy.

Find an endless list of strings in which every two are separated. Then no finite number of states is
enough.

:::pattern{#fig-grid spec="toc-05-grid" depth="quick"}
:::

Switch to $n - m$ divisible by 3. The rows start to repeat, and that is a regular language.

**Rule:** name the strings $x_0, x_1, x_2, \ldots$, and for every pair the ending that separates it.

::::example{#ex-palindromes level="gate" title="Palindromes in three lines" depth="quick"}
Prove that the palindromes over $\{a, b\}$ are not regular.

:::step{why="The start must be remembered exactly, so use starts of different lengths, closed by a b."}
Take $x_i = a^ib$ for $i = 0, 1, 2, \ldots$
:::

:::step{why="Complete one of the two to a palindrome."}
For $i \ne j$ use $z = a^i$: $a^iba^i$ is a palindrome, $a^jba^i$ is not.
:::

:::answer
Endless classes, so **not regular**. No $p$, no cuts.
:::
::::

:::trick{#trick-mn title="Finish the shorter one" depth="quick"}
Take the part that must be remembered as $x_i$. For a pair $i < j$ use the ending that **just** completes $x_i$.

- **Works when:** this ending does not complete $x_j$ as well.
- **Fails when:** you complete the longer one. For $a^nb^m$ with $n \le m$, the ending $b^j$ completes both $a^i$ and $a^j$. The ending $b^i$ completes only $a^i$.
- **Example:** $a^nb^n$: $x_i = a^i$, ending $b^i$.
:::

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
