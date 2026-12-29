---
id: formula-sheet
subject: dbms
chapter: revision
title: "Every formula, and where it comes from"
order: 1
prerequisites: []
pyq_topics: []
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Written from the formula ledger, docs/gate/dbms/formulas. _checks/dbms/formulas.py proves that each entry has its derivation and its worked example."
updated: "2026-12-29"
---

You need the number of superkeys. Two versions come to mind: $2^{n-k}$ and $2^n - 2^k$. Both look right, and the clock is running.

You do not have to remember better. You can **ask a small table**: write down its superkeys, count them, and see which version gives that number.

Every formula of the course stands below, chapter by chapter. For each one:

- **when** it holds, under its name,
- the **wrong one** that lies nearest, and what it forgets,
- **how it is derived**: the figure plays right here,
- its **worked example**, with every step.

First look something up. Then press **Test me**: the formulas are covered, and you say them before you uncover them.

## All formulas

:::formulas{#sheet only="gate"}
:::

## When you are not sure of a formula

**Picture it:** a table with two columns and the key $A$. Its superkeys are $A$ and $AB$. Now try both versions: $2^{2-1} = 2$ and $2^2 - 2^1 = 2$. Nothing is decided.

Take one column more, and count again:

:::machine{#fig-doubt spec="dbms-15-sheet-doubt" depth="quick"}
:::

- Three columns, key $A$: the superkeys are $A$, $AB$, $AC$ and $ABC$. That is **4**.
- $2^{3-1} = 4$, and $2^3 - 2^1 = 6$. The second version is wrong.

**Rule:** take the smallest case in which the two versions give **different** numbers. Count that case by hand.

::::example{#ex-leaf level="medium" title="Which one is for the leaf?" depth="quick"}
Two formulas for a node of a B⁺ tree: $\lfloor (B - P)/(K + R) \rfloor$ and $\lfloor (B + K)/(P + K) \rfloor$. Which one counts the pairs in a **leaf**?

:::step{why="Draw a leaf that holds just two pairs. Take a key of 10, a record pointer of 8 and a link of 6 bytes."}
$2 \times (10 + 8) + 6 = 42$ bytes
:::

:::step{why="Now go back: a block of 42 bytes must give 2 pairs."}
First: $\lfloor 36/18 \rfloor = 2$. Second: $\lfloor 52/16 \rfloor = 3$.
:::

:::answer
The **first** one. A leaf has one link in all, so one $P$ is taken away before you divide.
:::
::::

:::machine{#fig-leaf spec="dbms-15-sheet-leaf" depth="quick"}
:::

**Spot it:** two options of a question differ by 1 or by a factor of 2, or two formulas in your head look alike.

:::trick{#trick-differ title="Test where they differ" depth="quick"}
Put one small case into both versions. The same number twice? Take the next case. As soon as the numbers differ, count that case by hand.

- **Works when:** the case is so small that you can write down everything.
- **Fails when:** you stop at a case in which both agree. It proves nothing.
- **Example:** superkeys with key $A$: two columns give 2 and 2, three columns give 4 and 6.
:::

::::example{#ex-doubt-node view="row" level="easy" title="How empty may a node be?" adds="children and keys differ by one" depth="quick"}
A B-tree has order $p$: at most $p$ children. Must a node below the root have at least $\lceil p/2 \rceil$ keys, or $\lceil p/2 \rceil - 1$?

:::step{why="Take order 3 and insert 10, 20, 30. At most 2 keys fit in a node, so it splits."}
20 goes up. 10 and 30 stand alone.
:::

:::step{why="These two nodes are legal, and each has one key."}
$\lceil 3/2 \rceil = 2$ and $\lceil 3/2 \rceil - 1 = 1$
:::

:::answer
**$\lceil p/2 \rceil - 1$** keys. The number $\lceil p/2 \rceil$ is for the children.
:::

:::machine{#fig-ex-node spec="dbms-15-sheet-ex-node" depth="quick"}
:::
::::

::::example{#ex-doubt-mix view="row" level="medium" title="Mixing two transactions" adds="the order inside each transaction is fixed" depth="quick"}
$T_1$ has $m$ steps and $T_2$ has $n$. Are there $(m+n)!$ schedules, or $\dfrac{(m+n)!}{m!\,n!}$?

:::step{why="Take two steps and one step."}
$T_1$: $a_1$ then $a_2$. $T_2$: $b$.
:::

:::step{why="b can stand before both, between them, or after both. a₁ always comes before a₂."}
3 schedules
:::

:::step{why="Put m = 2 and n = 1 into both."}
$3! = 6$, and $\dfrac{3!}{2!\,1!} = 3$
:::

:::answer
**$\dfrac{(m+n)!}{m!\,n!}$**. The other one also counts orders with $a_2$ before $a_1$.
:::

:::machine{#fig-ex-mix spec="dbms-15-sheet-ex-mix" depth="quick"}
:::
::::

::::example{#ex-doubt-frames view="row" level="gate" title="M, or M − 2?" adds="the smallest memory that can work at all" depth="quick"}
A block nested loop join has $M$ frames of memory. Is $s$ read $\lceil b_r / M \rceil$ times, or $\lceil b_r / (M - 2) \rceil$ times?

:::step{why="What must be in memory at the same moment? A block of r, a block of s, and a block for the output."}
$M = 3$ is the smallest memory that works.
:::

:::step{why="With 3 frames only one of them holds r. Let r have 2 blocks."}
$s$ is read for the first block and again for the second: 2 times.
:::

:::step{why="Put M = 3 and b_r = 2 into both."}
$\lceil 2/3 \rceil = 1$, and $\lceil 2/1 \rceil = 2$
:::

:::answer
**$\lceil b_r/(M - 2) \rceil$** times.
:::
::::

Five questions to train this:

:::practice{id="nx-dbms-15-01-q11" view="row" title="A disk that turns once in a second" depth="quick"}
:::
:::practice{id="nx-dbms-15-01-q12" view="row" title="Superkeys of six attributes" depth="quick"}
:::
:::practice{id="nx-dbms-15-01-q13" view="row" title="Pairs in a leaf" depth="quick"}
:::
:::practice{id="nx-dbms-15-01-q14" view="row" title="What one case can tell" depth="quick"}
:::
:::practice{id="nx-dbms-15-01-q15" view="row" title="Twelve frames for a join" depth="quick"}
:::

:::summary{#summary title="With a formula in doubt" depth="quick"}
- Take the smallest case, and count it by hand.
- Both versions agree there? Take the next case.
- Ask what each letter stands for: children or keys, rows or blocks, all frames or free ones.
- Only then put in the numbers of the question.
:::

Next: [Every trick, and when it fails](lesson:trick-sheet).
