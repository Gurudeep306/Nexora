---
id: basic-blocks
subject: cd
chapter: local-optimisation
title: Leaders, basic blocks and the flow graph
order: 1
prerequisites: [control-flow-code]
pyq_topics: [cd/icg, cd/optimization]
est_minutes: 35
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every block, arrow and path is worked out by _checks/cd/ch11_lessons.py and ch11_practice.py."
  - "PYQs: src/gate/questions.json (cd/icg, cd/optimization); every key derived again in _checks/cd/ch11_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, sections 8.4 and 8.5."
updated: "2026-12-24"
---

A tourist wants to save time in a city. Before any clever plan, a map is needed: where are the crossings, and which streets run straight without a turn? On a straight street nothing can surprise you. At a crossing you must think.

Your program works now. This chapter makes it **faster**, and it starts in the same way: with a map of the code.

:::why{#why-blocks}
- **The problem:** the code that comes from the tree is correct but clumsy. It calculates the same thing twice, and copies values for nothing. We want to improve it without changing any result.
- **The obvious way:** look at two lines, and if both calculate `a + b`, drop the second.
- **Where it hurts:** a jump may lead between the two lines. Then the first one was never run, and the value is missing.
- **The idea:** cut the code into pieces in which all lines run together, always, from the first to the last. Inside such a piece no jump can disturb you.
:::

:::viz{#story-streets-viz spec="cd-story-streets" mode="animate"}
:::

:::terms{#terms-blocks}
- **Optimisation:** changing code so that it does less work and gives the same results.
- **Jump:** `goto L` or `if … goto L`. The next line that runs need not be the next one in the text.
- **Target:** the line a jump leads to.
- **Leader:** the first line of a block.
- **Flow graph (CFG):** the blocks with arrows between them. A map of all ways through the code.
- **Node and edge:** a point and an arrow of a graph.
:::

## Cut a small loop by hand

```
1  i = 1
2  s = 0
3  s = s + i
4  i = i + 1
5  if i <= 3 goto 3
6  print s
```

Walk through it with your finger, and ask at each line: **can somebody arrive here from elsewhere?** And after each line: **can somebody leave here?**

1. Line 1 is the entrance. A block starts.
2. Line 2: you can only come from line 1. Same block.
3. Line 3: careful. Line 5 jumps here. So you may arrive from two places, and a new block starts.
4. Line 4: only from line 3. Same block.
5. Line 5 can leave in two directions. The block ends after it.
6. Line 6 is reached only when the test fails. A new block.

Three blocks: lines 1 to 2, lines 3 to 5, line 6. If line 3 runs, lines 4 and 5 run too, without exception. That is the promise of a block.

Now the arrows. From the first into the second. From the second back to itself (test true) or on to the third (test false).

The arrow that leads back is the loop. **You see the loop in the picture, though the code is only a list.**

:::world{#world-blocks}
- **Test tools:** a coverage report shows which lines of your program were ever run. Such tools often count by basic blocks.
- **GCC and LLVM:** keep each function as a flow graph of blocks from here to the end.
- **Reading foreign programs:** tools for security research draw a program without source code as such a graph, to make its loops and branches visible.
:::

## Count the basic blocks

**Picture it:** a train line. Between two stations nobody gets on or off, so everyone in the train rides the whole piece. Stations are where people arrive or leave. Mark the stations, and the pieces count themselves.

**Spot it:** numbered three-address lines with `goto`, and “how many basic blocks?”

A **basic block** is a run of lines that is entered only at its first line, the **leader**, and left only at its last.

:::machine{#fig-cut spec="cd-11-cut" depth="quick"}
:::

**Rule:** the leaders are

1. the first line of the program,
2. every line that some jump goes to,
3. every line right after a jump, with or without a condition.

Each block runs up to the next leader. So blocks = leaders.

:::trap{#trap-after-goto title="After a plain goto, too" depth="quick"}
The line after `goto L` starts a block even if nothing jumps to it, because a jump always **ends** its
block. A procedure call comes back to the next line, so it stays inside its block.
:::

::::example{#ex-blocks level="medium" title="A loop with a test inside" depth="quick"}
How many basic blocks, and how many lines in the largest?

```
1  s = 0
2  i = 1
3  if i > n goto 9
4  t = a[i]
5  if t < 0 goto 7
6  s = s + t
7  i = i + 1
8  goto 3
9  print s
```

:::step{why="These are the lines the three jumps name."}
Targets: 9, 7, 3.
:::

:::step{why="A jump ends its block, so the next line opens one. The jumps stand at 3, 5 and 8."}
Right after a jump: 4, 6, 9.
:::

:::answer
Leaders 1, 3, 4, 6, 7, 9: **6 blocks**. The largest have **2** lines.
:::
::::

:::trick{#trick-one-set title="One set of numbers" depth="quick"}
Do not cut the code. Read only the jumps. For each, write its target and its own number plus 1, in one
set together with line 1. The size of the set is the answer.

- **Works when:** the lines are numbered one after another.
- **Fails when:** a number is written twice or lies past the last line. Count it once, or not at all.
- **Example:** jumps 3→9, 5→7, 8→3 give {1, 9, 4, 7, 6, 3}: six blocks.
:::

:::trick{#trick-largest-gap title="The largest gap" depth="quick"}
Sort the leaders and write “last line + 1” behind them. The largest gap between neighbours is the size
of the largest block.

- **Works when:** you have all leaders, sorted.
- **Fails when:** you forget the number behind the last line. Then the last block is never measured.
- **Example:** 1, 3, 4, 6, 7, 9, 10 has gaps 2, 1, 2, 1, 2, 1. Largest: 2.
:::

Your turn:

```
1  n = 10
2  f = 1
3  if n < 2 goto 8
4  f = f * n
5  n = n - 1
6  if n > 1 goto 4
7  print n
8  print f
```

:::machine{#fig-leaders-task spec="cd-11-leaders" depth="quick"}
:::

::::example{#ex-blocks-straight view="row" level="easy" title="Four lines, no jump" adds="without a jump there is one leader, the first line" depth="quick"}
How many blocks does this code have?

:::machine{#fig-cut-straight spec="cd-11-cut-straight" depth="quick"}
:::

:::step{why="Rules 2 and 3 need a jump, and there is none."}
Only line 1 is a leader.
:::

:::answer
**One** block, however long the code is.
:::
::::

::::example{#ex-blocks-same view="row" level="medium" title="A line marked twice" adds="one line can be a leader for two reasons and still counts once" depth="quick"}
Line 2 is `if a < b goto 3`. How many blocks?

:::machine{#fig-cut-same spec="cd-11-cut-same" depth="quick"}
:::

:::step{why="Line 3 is the target of the jump and also the line after it."}
Line 3 gets two marks but is one leader.
:::

:::answer
**2** blocks: lines 1 to 2 and lines 3 to 4.
:::
::::

::::example{#ex-blocks-unreached view="row" level="medium" title="The line nobody reaches" adds="a block exists in the count even if control never gets there" depth="quick"}
Line 2 is `goto 4`, and no jump goes to line 3. Is line 3 a block?

:::machine{#fig-cut-unreached spec="cd-11-cut-unreached" depth="quick"}
:::

:::step{why="Rule 3 asks only what stands before the line, not whether control gets there."}
Line 3 follows a jump, so it is a leader.
:::

:::answer
Yes. There are **3** blocks. An optimiser may delete the middle one later, but the cut still counts it.
:::
::::

::::example{#ex-blocks-max view="row" level="gate" title="Two jumps to one line" adds="many jumps to one target still make one leader" depth="quick"}
This code finds the largest element. Lines 6 and 8 both jump to line 3. Count the blocks.

:::machine{#fig-cut-max spec="cd-11-cut-max" depth="quick"}
:::

:::step{why="Jumps at 4, 6, 8 name 9, 3 and 3."}
Targets: 3 and 9.
:::

:::step{why="The lines after the jumps at 4, 6 and 8."}
5, 7 and 9.
:::

:::answer
{1, 3, 5, 7, 9}: **5** blocks. Lines 3 and 9 are marked twice or more and counted once.
:::
::::

:::pyq{id="cse-2025-1-cs-42" view="row" title="Three loops, 17 lines" tests="ex-blocks" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-29" view="row" title="Blocks, and the largest one" tests="ex-blocks" depth="quick"}
:::
:::practice{id="nx-cd-11-01-q01" view="row" title="Bubble sort, 15 lines" depth="quick"}
:::
:::practice{id="nx-cd-11-01-q02" view="row" title="Which lines are leaders?" depth="quick"}
:::

## Count nodes and edges

**Picture it:** at the end of a street stands one sign. It shows one direction, or two, or a dead end. You need not look at the houses along the street. Only the last line of a block decides where the arrows go.

**Spot it:** the same kind of code, and “nodes and edges in the control flow graph”.

Blocks become nodes. An arrow goes from X to Y when Y can run right after X. Only the **last line** of
X decides:

- `goto L`: one arrow, to the block of L.
- `if … goto L`: two arrows, to L and to the next block.
- any other line: one arrow, to the next block.
- `return`, or the end of the code: no arrow.

:::machine{#fig-graph spec="cd-11-graph" depth="quick"}
:::

**Rule:** some questions add two empty nodes, **ENTRY** and **EXIT**. ENTRY points to the first block.
Every block that can end the program points to EXIT. The question or its options tell you which picture is meant.

:::trick{#trick-edges title="Edges without drawing" depth="quick"}
With ENTRY and EXIT: **edges = blocks + conditional jumps + 1**. Every block has one way out, a
condition adds one, and ENTRY adds one.

- **Works when:** no conditional jump goes to the very next line.
- **Fails when:** one does. Both ways out are then the same arrow, so take 1 off for each.
- **Example:** 6 blocks and 2 conditions give 6 + 2 + 1 = 9 edges.
:::

:::trick{#trick-two-more title="No option fits? Add 2 and 2" depth="quick"}
If no option has your number of blocks as its nodes, ENTRY and EXIT are meant: add 2 nodes and 2 edges.

- **Works when:** exactly one block can end the program.
- **Fails when:** there are two `return`s. Each has its own arrow to EXIT, so add 3 edges.
- **Example:** 4 blocks and 5 edges become 6 nodes and 7 edges.
:::

::::example{#ex-edges level="medium" title="Six blocks, how many arrows?" depth="quick"}
Take the nine-line loop from above, with blocks B1 (1–2), B2 (3), B3 (4–5), B4 (6), B5 (7–8), B6 (9).

:::step{why="Lines 2 and 6 are ordinary, so control moves on to the next block."}
B1 → B2 and B4 → B5.
:::

:::step{why="Lines 3 and 5 have a condition, so each has two ways out."}
B2 → B3, B2 → B6, B3 → B4, B3 → B5.
:::

:::step{why="Line 8 is `goto 3`, which has one way out, back to the test."}
B5 → B2.
:::

:::answer
**6 nodes and 7 edges**. With ENTRY and EXIT: **8 and 9**.
:::
::::

::::example{#ex-edges-diamond view="row" level="easy" title="If and else" adds="an if with else is a diamond: four blocks, four arrows" depth="quick"}
Count nodes and edges, without ENTRY and EXIT.

:::machine{#fig-graph-diamond spec="cd-11-graph-diamond" depth="quick"}
:::

:::step{why="The test has two ways out, and each side has one way on."}
2 + 1 + 1 arrows. The last block has none.
:::

:::answer
**4 nodes, 4 edges.**
:::
::::

::::example{#ex-edges-same view="row" level="medium" title="A condition with one arrow" adds="two ways to the same block are one edge" depth="quick"}
`if a < b goto 3` stands on line 2. How many edges leave its block?

:::machine{#fig-graph-same spec="cd-11-graph-same" depth="quick"}
:::

:::step{why="Whether the test holds or not, line 3 runs next."}
The jump and the fall both reach B2.
:::

:::answer
**One** edge. The rule “blocks + conditions + 1” would give 4 with ENTRY and EXIT; the graph has 3.
:::
::::

::::example{#ex-edges-returns view="row" level="gate" title="Two ways to finish" adds="every return has its own arrow to EXIT" depth="quick"}
Count nodes and edges with ENTRY and EXIT.

:::machine{#fig-graph-returns spec="cd-11-graph-returns" depth="quick"}
:::

:::step{why="3 blocks and the two extra nodes."}
5 nodes.
:::

:::step{why="One from ENTRY, two from the test, one from each return."}
1 + 2 + 2 = 5 edges.
:::

:::answer
**5 and 5**. Without the extra nodes it is 3 and 2, so here 3 edges are added, not 2.
:::
::::

:::pyq{id="cse-2015-2-cs-29" view="row" title="Two nested loops" tests="ex-edges" depth="quick"}
:::
:::practice{id="nx-cd-11-01-q03" view="row" title="With ENTRY and EXIT" depth="quick"}
:::

## Count the paths

**Picture it:** two shirts and three trousers make six outfits. You do not lay them all out. But if you go **either** to the beach with 2 outfits **or** to work with 3, that makes 5. In a row you multiply, side by side you add.

**Spot it:** “how many control flow paths”, for code with `if` and no loop.

Do not list the paths. Put a number on every block: in how many ways can control arrive here? The first
block gets 1. Every other block gets the **sum over its incoming arrows**.

:::machine{#fig-paths spec="cd-11-paths" depth="quick"}
:::

**Rule:** the answer is the number at the end, or the sum if the program can end in several blocks.
With a loop there is no largest number, because each extra turn is one more path.

:::trick{#trick-row-inside title="In a row multiply, inside add" depth="quick"}
Read the paths off the program text. Two `if`s one after the other: multiply. An `if` inside a branch:
replace that branch's 1 by the inner count, then add the two branches.

- **Works when:** every choice is free, so no test repeats an earlier one.
- **Fails when:** a branch returns early. It then skips what follows and must not be multiplied.
- **Example:** three plain `if`s in a row have 2 × 2 × 2 = 8 paths. One inside another has 2 + 1 = 3.
:::

::::example{#ex-paths level="medium" title="Four ifs, one of them inside" depth="quick"}
Three `if … else` stand in a row. The `then` part of the second holds one more `if … else`. How many paths?

:::step{why="Its then part has 2 ways and its else part has 1, and only one of them runs."}
The second `if`: 2 + 1 = 3.
:::

:::step{why="The three stand in a row, and each choice is free."}
2 × 3 × 2.
:::

:::answer
**12** paths.
:::
::::

::::example{#ex-paths-noelse view="row" level="easy" title="No else, still two paths" adds="a missing else is a path that does nothing" depth="quick"}
How many paths does `if (a >= b) x = 1; print x;` have?

:::machine{#fig-paths-noelse spec="cd-11-paths-noelse" depth="quick"}
:::

:::step{why="The test can fail, and then control skips the assignment."}
B3 is reached from B1 and from B2.
:::

:::answer
1 + 1 = **2**.
:::
::::

::::example{#ex-paths-row view="row" level="medium" title="With else, then without" adds="where branches meet, the count adds up and starts the next choice" depth="quick"}
First an `if` with `else`, then an `if` without. Watch the number at the block where they meet.

:::machine{#fig-paths-in-row spec="cd-11-paths-row" depth="quick"}
:::

:::step{why="Both sides of the first choice arrive at the second test."}
The second test is reached in 2 ways.
:::

:::answer
Each of these 2 splits in 2 again: **4**.
:::
::::

::::example{#ex-paths-nested view="row" level="medium" title="Inside, not after" adds="an inner if adds paths to its own branch only" depth="quick"}
One `if … else` sits inside the `then` part of another. Is it 4 again?

:::machine{#fig-paths-nested spec="cd-11-paths-nested" depth="quick"}
:::

:::step{why="The inner choice is met only on one side of the outer choice."}
2 ways on one side, 1 on the other.
:::

:::answer
No: 2 + 1 = **3**.
:::
::::

::::example{#ex-paths-three view="row" level="gate" title="Three ways, then two" adds="a chain of else-if gives one path for each branch" depth="quick"}
`k` is tested for 1, for 2, and everything else. Then comes a plain `if`. Count the paths.

:::machine{#fig-paths-three spec="cd-11-paths-three" depth="quick"}
:::

:::step{why="Each value of k takes exactly one of the three branches."}
3 ways to reach the last test.
:::

:::answer
3 × 2 = **6**.
:::
::::

:::pyq{id="cse-2017-1-cs-43" view="row" title="Ten ifs from a grammar" tests="ex-paths" depth="quick"}
:::
:::practice{id="nx-cd-11-01-q04" view="row" title="An early return" depth="quick"}
:::
:::practice{id="nx-cd-11-01-q05" view="row" title="Five ifs, two shapes" depth="quick"}
:::

## Syntax tree or flow graph?

**Picture it:** a book has a table of contents and a plot. The contents say which section belongs to which chapter.

The plot says what happens after what, and may come back to the same place. The syntax tree is the contents, the flow graph the plot.

**Spot it:** sentences about AST and CFG.

The **syntax tree** (AST) says what is part
of what. The **flow graph** (CFG) says what can run after what.

:::machine{#fig-tree spec="cd-11-tree" depth="quick"}
:::

|  | Syntax tree | Flow graph |
|---|---|---|
| A node is | one construct | one block, often many statements |
| Successors | its parts | the blocks that can run next |
| Cycles | never | one for each loop |

:::trick{#trick-test-loop title="Test it on a loop and a switch" depth="quick"}
Try every sentence on two tiny programs: a `while` with two statements inside, and a `switch` with many
cases. One of them breaks each false sentence.

- **Works when:** the sentence says “any”, “every”, “never” or “at most”.
- **Fails when:** both programs agree with it. That is not a proof, so check the definition.
- **Example:** “no cycle in either” breaks at once on the `while`.
:::

::::example{#ex-tree level="medium" title="True or false?" depth="quick"}
“A node of a flow graph has at most two successors.” True?

:::step{why="One program with more ways out is enough."}
A `switch` can go to each case, or past them all.
:::

:::answer
**False.** A `switch` with three cases has four. With only `if … goto`, two is the most.
:::
::::

::::example{#ex-tree-together view="row" level="easy" title="Three statements, one node" adds="straight code is one node in the graph and many in the tree" depth="quick"}
How many nodes does the flow graph of three assignments have?

:::machine{#fig-tree-together spec="cd-11-tree-together" depth="quick"}
:::

:::step{why="There is no jump, so nothing separates the lines."}
All three are in one block.
:::

:::answer
**One.** The tree still has a node for each statement.
:::
::::

::::example{#ex-tree-back view="row" level="medium" title="Does the successor stand later?" adds="a successor in the graph can stand earlier in the program" depth="quick"}
“If N2 is a successor of N1, the code of N2 stands after the code of N1.” Test it on `while (s < n) s = s + 1;`.

:::step{why="After the body, control goes back to the test."}
The body's successor is the test, and the test is written first.
:::

:::answer
**False** for the flow graph. One backward arrow is enough.
:::
::::

::::example{#ex-tree-switch view="row" level="gate" title="Does the program set the limit?" adds="the largest number of successors depends on the program in both pictures" depth="quick"}
Is there one fixed limit on children in the tree, or on arrows out of a block?

:::machine{#fig-tree-switch spec="cd-11-tree-switch" depth="quick"}
:::

:::step{why="One more case adds a child to the switch node and an arrow to its block."}
Both numbers grow with the number of cases.
:::

:::answer
**No.** In both pictures the largest number of successors depends on the input program.
:::
::::

:::pyq{id="cse-2015-2-cs-14" view="row" title="AST and CFG: one is true" tests="ex-tree" depth="quick"}
:::
:::practice{id="nx-cd-11-01-q06" view="row" title="Sentences about both pictures" depth="quick"}
:::

:::proof{#proof-edges of="edges = blocks + conditional jumps + 1" depth="deep"}
Count each arrow at the block it leaves, in the graph with ENTRY and EXIT. A block that ends in a conditional
jump has two arrows. Every other block has one: to its target, to the next block, or to EXIT. A last
line with a condition also has two, one of them to EXIT. So the blocks give blocks + conditions, and
ENTRY gives one more. If a condition jumps to the next line, its two arrows are one, and the sum is one too large.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Leaders: the first line, every target, every line after a jump. Blocks = leaders.
- Fast: put 1, all targets and all “jump + 1” in one set, and count it.
- Largest block: the largest gap between sorted leaders, with “last + 1” at the end.
- The last line of a block decides its arrows: condition 2, `return` 0, the rest 1.
- With ENTRY and EXIT: edges = blocks + conditions + 1.
- Paths: add where arrows meet. In a row multiply, inside add.
- The tree says “part of” and has no cycle. The graph says “runs next” and has one for each loop.
:::

Next: [draw the DAG of one block](lesson:block-dag).
