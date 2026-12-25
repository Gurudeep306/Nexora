---
id: block-dag
subject: cd
chapter: local-optimisation
title: The DAG of a basic block
order: 2
prerequisites: [basic-blocks]
pyq_topics: [cd/optimization, cd/icg]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every DAG and rewritten block is worked out by _checks/cd/ch11_lessons.py and ch11_practice.py."
  - "PYQs: src/gate/questions.json (cd/optimization, cd/icg); every key derived again in _checks/cd/ch11_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 8.5."
updated: "2026-12-24"
---

You go through a pile of bills and add 18 per cent tax to 500. Three bills later the same sum is asked again, only in another person's words. If you notice it, you copy the result. If not, you calculate it again.

The compiler's code is full of such repeats. In a list of lines they are hard to see, because names change on the way. So we draw the block in a form where the same value cannot appear twice.

:::why{#why-dag}
- **The problem:** within one block the same value is often calculated several times under different names.
- **The obvious way:** compare the text of the lines. Two times `b + c`, so drop the second.
- **Where it hurts:** the text lies in both directions. `b + c` may mean something new if b was changed in between. And `x + c` may be the same value, if x is a copy of b.
- **The idea:** forget the names and draw the **values**. Each value gets one point, and names are only labels stuck on it.
:::

:::viz{#story-tax-viz spec="cd-story-tax" mode="animate"}
:::

:::terms{#terms-dag}
- **Graph:** points joined by arrows.
- **Directed and acyclic:** the arrows have a direction, and no way leads back to where you started.
- **DAG:** short for directed acyclic graph.
- **Leaf:** a value that was there before the block began.
- **Label:** a name stuck on a point. It can be moved to another point.
- **Common subexpression:** a calculation that is needed more than once.
:::

## Draw four lines by hand

```
a = b + c
d = b + c
b = 7
e = b + c
```

1. **Line 1.** b and c come from outside, so draw two leaves. Above them a `+`. Stick the label a on it.
2. **Line 2.** The same operator over the same two points. There is already a `+` there. Draw nothing, only stick d beside a. **The repeat is found.**
3. **Line 3.** The name b moves to a new point, 7. The old point stays where it was, for a and d are built on it.
4. **Line 4.** It reads `b + c`, letter by letter like line 1. But b now sits on 7. So this is another pair of points, and a new `+` is drawn. Label e.

Line 2 and line 4 have the same text. One was a repeat, the other was not. **The picture knew the difference, because it asks where a name sits now, not how it is spelt.**

From a tree this differs in one point: a value may have several arrows coming from above. In a tree the shared part would be drawn twice.

:::world{#world-dag}
- **Git:** stores each version of a project as a point with arrows to the versions before it. That is a DAG, and equal files are stored once.
- **Spreadsheets:** many cells may use the same cell, and none may use itself in a circle. The program complains about a “circular reference”.
- **Build tools:** know that two programs need the same library, and build it once.
:::

## Build it and count

**Picture it:** a family tree in which two cousins share grandparents. You draw the grandparents once, with two lines down. If you drew them twice, you would count four people where there are two.

**Spot it:** a few assignments and “how many nodes and edges in the DAG?”

In a DAG (directed acyclic graph), a **leaf** is a number, or a variable's value **before** the block. An
**inner node** is an operator, with an edge to each operand. Names are labels on the node that holds their value now.

For a line `x = y op z`:

1. Find the nodes that y and z sit on now, or make a leaf.
2. Is there an `op` node over the same two children? Use it. If not, draw it.
3. Move the label x to it.

:::machine{#fig-dag spec="cd-11-dag" depth="quick"}
:::

**Rule:** a copy `x = y` draws nothing. It only moves a label.

:::trap{#trap-old-name title="Same letters, different value" depth="quick"}
`b + c` on two lines is one node only if neither b nor c was written in between. After `b = …`, it is a new value.
:::

::::example{#ex-dag level="medium" title="Six lines, seven nodes" depth="quick"}
Count the nodes and edges.

```
x = p + q
y = x * r
p = y
z = p + q
w = x * r
u = z - w
```

:::step{why="p, q and r are read before the block writes them."}
Leaves: p, q, r.
:::

:::step{why="p now labels the product, so p + q is a new value."}
New nodes for x, y, z and u. p and w only add labels.
:::

:::answer
3 + 4 = **7 nodes** and 4 × 2 = **8 edges**.
:::
::::

:::trick{#trick-count-parts title="Leaves plus new operators" depth="quick"}
Do not draw. **Nodes = leaves + new operator nodes. Edges = 2 × operator nodes.**

- **Works when:** every operator has two operands.
- **Fails when:** a line is `x = -y` (one edge) or a store `a[i] = x` (three edges).
- **Example:** 3 leaves and 4 new operators give 7 nodes and 8 edges.
:::

:::trick{#trick-start-values title="“Minimum” means: put in the formulas" depth="quick"}
When the question says **minimum**, write each value with start values only. Equal formulas share a node.

- **Works when:** the numbers are integers and the question asks for the smallest DAG.
- **Fails when:** it asks only for “the DAG”. Then lines are compared as written, and algebra is not used.
- **Example:** x = a + b, y = x − b is just a: no new node.
:::

Your turn:

```
u = a + b
v = u * c
b = v - a
w = a + b
x = u * c
```

:::machine{#fig-count-task spec="cd-11-count" depth="quick"}
:::

::::example{#ex-dag-square view="row" level="easy" title="Two edges to one node" adds="an operator that uses one value twice still has two edges" depth="quick"}
How many edges has the DAG of `x = a * a` and `y = x + a`?

:::machine{#fig-dag-square spec="cd-11-dag-square" depth="quick"}
:::

:::step{why="Both operands of the product are a, and each operand is an edge."}
The `×` node has two edges to the same leaf.
:::

:::answer
3 nodes and 2 + 2 = **4 edges**.
:::
::::

::::example{#ex-dag-rewritten view="row" level="medium" title="The same words twice" adds="a rewritten operand makes the same text a new value" depth="quick"}
Lines 1 and 3 both compute `b + c`. Do they share a node?

:::machine{#fig-dag-rewritten spec="cd-11-dag-rewritten" depth="quick"}
:::

:::step{why="Line 2 writes b, so its label moves off the leaf."}
Write versions: line 1 is b0 + c0, line 3 is b1 + c0.
:::

:::answer
**No.** 6 nodes and 6 edges, not 5 and 4.
:::
::::

::::example{#ex-dag-order view="row" level="medium" title="a + b and b + a" adds="the order of operands matters for minus, not for plus" depth="quick"}
Four lines use only a and b: `a + b`, `b + a`, `a - b`, `b - a`. How many operator nodes?

:::machine{#fig-dag-order spec="cd-11-dag-order" depth="quick"}
:::

:::step{why="a + b equals b + a for every a and b, while a − b and b − a differ."}
The two sums share one node. The two differences do not.
:::

:::answer
**3** operator nodes, so 5 nodes and 6 edges.
:::
::::

::::example{#ex-dag-reads view="row" level="medium" title="What else the DAG tells" adds="leaves are the values the block needs from outside" depth="quick"}
Look at the DAG of `p = q + r`, `q = p * s`, `t = q + r`, `r = p * s`. Which values must be there before the block starts?

:::step{why="A leaf is a value the block did not compute itself."}
The leaves are q, r and s.
:::

:::answer
**q, r and s.** The names p and t are only written. So the DAG shows three things: what is computed twice, what
the block reads from outside, and which nodes can hand a value to later blocks. Finding a node by operator and
children is also called **local value numbering**.
:::
::::

::::example{#ex-dag-disguise view="row" level="gate" title="The smallest DAG" adds="for the minimum, equal formulas count as equal values" depth="quick"}
Find the **minimum** number of nodes and edges for `x = a + b`, `y = x - b`, `z = y + b`.

:::machine{#fig-dag-disguise spec="cd-11-dag-disguise" depth="quick"}
:::

:::step{why="Put a + b in for x: (a + b) − b is a."}
y is a label on the leaf a.
:::

:::step{why="Then y + b is a + b, which is there."}
z is a label on the first sum.
:::

:::answer
**3 nodes, 2 edges.** Read as written it would be 5 and 6.
:::
::::

::::example{#ex-dag-store view="row" level="gate" title="A store in between" adds="after a store, an array element must be read again" depth="quick"}
`x = a[i]`, `a[j] = y`, `z = a[i]`. May z share the node of x?

:::machine{#fig-dag-store spec="cd-11-dag-store" depth="quick"}
:::

:::step{why="If i equals j, the store changes the very element that was read."}
The compiler cannot tell, so the first read is closed.
:::

:::answer
**No.** Two read nodes and one store node with three edges: 7 nodes and 7 edges.
:::
::::

:::pyq{id="cse-2021-1-cs-50" view="row" title="Five lines of C" tests="ex-dag" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-34" view="row" title="The minimum DAG" tests="ex-dag-disguise" depth="quick"}
:::
:::practice{id="nx-cd-11-02-q01" view="row" title="Count both" depth="quick"}
:::
:::practice{id="nx-cd-11-02-q02" view="row" title="Which lines draw a new node?" depth="quick"}
:::
:::practice{id="nx-cd-11-02-q03" view="row" title="Written and smallest" depth="quick"}
:::

## Write the block back

**Picture it:** a cook reads the finished plan and cooks from it. What no dish needs is not cooked. What two dishes need is cooked once. And the sauce is made before it is poured.

**Spot it:** “the optimised code of the block”, “how many instructions are left”, or “which order is valid?”

Mark the names that are **needed after the block**. Drop every node that no needed name uses. Then write the rest, children first.

:::machine{#fig-rebuild spec="cd-11-rebuild" depth="quick"}
:::

**Rule:** lines = operator nodes that are still needed, plus one copy for each extra name that a node
must hand on.

::::example{#ex-rebuild level="medium" title="Six lines become four" depth="quick"}
The six lines of the first example again. Only u is needed later. Write the shortest block.

:::step{why="u needs the difference, that needs the second sum and the product, and the product needs the first sum."}
All four operator nodes are needed.
:::

:::step{why="y, p and w sit on one node, so one name is enough."}
```
x = p + q
y = x * r
z = y + q
u = z - y
```
:::

:::answer
**4 lines** in place of 6.
:::
::::

:::trick{#trick-strike-roots title="Strike the useless tops" depth="quick"}
Look at the nodes no edge leads to. If none of their names is needed later, strike the node out. Repeat with the
nodes that are now on top.

- **Works when:** you know which names are needed after the block.
- **Fails when:** the top node is a store into an array. It has no name, but it must stay.
- **Example:** t = a * b, u = t + c with only x needed: strike u, then t.
:::

:::trick{#trick-valid-order title="Is this order allowed?" depth="quick"}
An order is allowed when every node comes **after its children**. Check only the edges.

- **Works when:** each node writes a name of its own, such as t1, t2, t3.
- **Fails when:** a line writes a variable whose old value is still read later. Then that read must come first.
- **Example:** t1 = a + b, t2 = c − d, t3 = t1 * t2: t1 and t2 may swap, and t3 is last.
:::

::::example{#ex-rebuild-copy view="row" level="easy" title="Two names, one value" adds="a second needed name costs a copy, not a computation" depth="quick"}
x and y are both a + b, and both are needed later. What is the best code?

:::machine{#fig-rebuild-copy spec="cd-11-rebuild-copy" depth="quick"}
:::

:::step{why="One operator node means one addition."}
`x = a + b`, then `y = x`.
:::

:::answer
Still **2 lines**, but only one addition. If only y is needed, one line is enough.
:::
::::

::::example{#ex-rebuild-running view="row" level="medium" title="position = initial + rate * 60" adds="the temporaries of simple code disappear in the DAG" depth="quick"}
Simple translation gives four lines for this statement. Only `position` is needed later.

:::machine{#fig-rebuild-running spec="cd-11-rebuild-running" depth="quick"}
:::

:::step{why="t1 is a label on the leaf 60, and t3 sits on the same node as position."}
Two operator nodes remain: a product and a sum.
:::

:::answer
**2 lines**: `t2 = rate * 60` and `position = initial + t2`.
:::
::::

::::example{#ex-rebuild-dead view="row" level="medium" title="What is needed decides" adds="the same DAG gives different code when other names are needed" depth="quick"}
The block computes t, u and x. Which lines stay if only x is needed? And if u is needed too?

:::machine{#fig-rebuild-dead spec="cd-11-rebuild-dead" depth="quick"}
:::

:::step{why="x uses only a and c, so nothing leads from it to the nodes of t and u."}
With only x: strike u, then t.
:::

:::answer
**1 line** with only x, and all **3** when u is needed as well.
:::
::::

::::example{#ex-rebuild-orders view="row" level="medium" title="How many orders?" adds="lines without an edge between them may be swapped" depth="quick"}
In how many orders can `t1 = a + b`, `t2 = c - d`, `t3 = t1 * t2`, `t4 = t3 + t1` be computed?

:::step{why="t3 needs both, and t4 needs t3."}
t3 and then t4 must be the last two.
:::

:::answer
Only t1 and t2 can swap: **2** orders.
:::
::::

::::example{#ex-rebuild-busy view="row" level="gate" title="Do not overwrite too early" adds="a value must be read before its name is written again" depth="quick"}
`t = a`, `a = b + c`, `d = t + 1`, with a and d needed. The sum belongs to a. Can the first line be `a = b + c`?

:::machine{#fig-rebuild-busy spec="cd-11-rebuild-busy" depth="quick"}
:::

:::step{why="d is the old a plus 1, and the old a lives only in the variable a."}
Writing a first would destroy the value that d needs.
:::

:::answer
**No.** Turn the two lines round: `d = a + 1`, then `a = b + c`. If each value needed the other's old name, a
temporary would be needed.
:::
::::

:::practice{id="nx-cd-11-02-q04" view="row" title="How many lines are left?" depth="quick"}
:::
:::practice{id="nx-cd-11-02-q05" view="row" title="Which order is allowed?" depth="quick"}
:::

:::proof{#proof-dag of="two names on one node hold the same value" depth="deep"}
Give every node the value its operator yields from its children. Go line by line and claim: after each line, each name
holds the value of the node it sits on. At the start a name sits on its leaf, so the claim is true. A line
`x = y op z` computes op on the values of the nodes of y and z. That is the value of the `op` node over them, found or
new, and x is moved there. No other name changes. So two names on one node always hold the same value. With array
stores the claim stays true, because a store closes every earlier read of that array.
:::

:::summary{#summary title="On one screen" depth="quick"}
- One value, one node. Names are labels that move.
- Look for the same operator over the same children, then draw. A copy draws nothing.
- Nodes = leaves + new operators. Edges = 2 × operators, if all have two operands.
- An operand that was written in between makes a new value.
- “Minimum” means algebra is allowed: compare formulas over the start values.
- A store closes every earlier read of that array.
- Writing back: needed nodes only, children first, one line each.
:::

Next: [name, check and count each optimisation](lesson:local-optimisations).
