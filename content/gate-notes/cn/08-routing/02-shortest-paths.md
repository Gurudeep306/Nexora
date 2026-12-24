---
id: shortest-paths
subject: cn
chapter: routing
title: Shortest paths
order: 2
prerequisites: [forwarding-and-routing]
pyq_topics: [cn/routing]
est_minutes: 40
difficulty: core
status: draft
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every path, cost and answer is worked out by _checks/cn/ch08_tricks.py and ch08_practice.py."
  - "Facts checked against Kurose and Ross, Computer Networking, section 5.2, and Tanenbaum and Wetherall, Computer Networks, section 5.2."
updated: "2026-12-23"
---

A router with a map of the whole network can work out the cheapest way to everybody. You will do it by hand, **one router
at a time**, and turn the result into a table. Then you will find the links that no packet ever crosses.

Scope: **GATE 2027**, named in the syllabus.

## Dijkstra by hand

Keep one row for each router: the cheapest cost known so far, and the router before it. Then repeat two moves.

1. Take the open router with the **smallest cost**. It is final.
2. Try its links: cost of this router + cost of the link. Write the sum if it is smaller.

:::machine{#fig-dijkstra spec="cn-08-dijkstra" depth="quick"}
:::

**Rule:** $D(v) = \min\{\,D(v),\ D(u) + c(u, v)\,\}$ for each open neighbour $v$ of the router $u$ that has just become final.

Why may the cheapest open router be closed? Any other way to it must leave the closed part through some open router, and
that one already costs at least as much. The rest of the way cannot make it cheaper.

:::proof{#proof-dijkstra of="the cheapest open router is final" depth="deep"}
Let $u$ be the open router with the smallest $D(u)$, and take any path from the start to $u$. Let $w$ be its first open
router. The part up to $w$ runs through final routers only, so it costs at least $D(w)$. The rest costs at least 0, because
no link has a negative cost. So the path costs at least $D(w) \ge D(u)$. With a negative link the second step fails.
:::

::::example{#ex-dijkstra level="medium" title="From picture to table" depth="quick"}
Links: S–A 4, S–B 1, A–B 2, A–C 1, B–C 6. Find the costs from S and the forwarding table of S.

:::step{why="Try the links of S."}
A 4, **B 1**. B is the smallest: final.
:::

:::step{why="Try the links of B, starting from cost 1."}
A: $1+2=3$, better than 4. C: $1+6=7$. Now A is final at 3.
:::

:::step{why="Try the links of A."}
C: $3+1=4$, better than 7. C is final at 4.
:::

:::answer
B 1, A 3, C 4. The path to C is S – B – A – C, so **all three entries of S name B**. Check: $1 + 2 + 1 = 4$.
:::
::::

**Spot it:** a picture with costs on the links, and “shortest path from…”, “in which order…”, “the table of router A”.

:::trick{#trick-cost-order title="The order is the order of the costs" depth="quick"}
Routers become final from the cheapest to the dearest. So find the final costs in any way you like and sort them: that is the order.

- **Works when:** no link has a negative cost.
- **Fails when:** two routers cost the same. Then either may come first, and both orders are right.
- **Example:** final costs S 0, B 1, A 3, C 4 give the order S, B, A, C.
:::

:::trick{#trick-link-test title="Test an option link by link" depth="quick"}
Across a link of cost $w$, two final costs differ by at most $w$. One link that breaks this proves that the list is wrong.

- **Works when:** each link costs the same in both directions.
- **Fails when:** you take a passed test as a proof. All costs 0 passes everywhere.
- **Example:** A 3 and C 7 with a link A–C of cost 1: wrong, C can be at most 4.
:::

::::example{#ex-order view="row" level="easy" title="Which router is final third?" adds="the first cost written need not be the last one" depth="quick"}
S–A 2, S–B 3, A–C 4, B–C 2. Start at S, which is the first final router. Which one is the third?

:::step{why="A gives C a cost of 6, but B is cheaper than that."}
S 0, A 2, B 3.
:::

:::answer
**B**. Then C becomes final at $3+2=5$, not at 6.
:::

:::machine{#fig-ex-order spec="cn-08-ex-order" depth="quick"}
:::
::::

::::example{#ex-table view="row" level="medium" title="A link that its own router avoids" adds="the first router of the path goes into the table, and a direct link can lose" depth="quick"}
A–B 2, A–C 5, B–C 1, B–D 7, C–D 3, D–E 1. How many of the four entries of A name B?

:::step{why="Costs from A: B 2, C 3, D 6, E 7."}
C is reached by B, D by C, E by D. All these paths begin with A–B.
:::

:::answer
**All 4.** A never sends anything on its own link to C.
:::
::::

::::example{#ex-twice view="row" level="gate" title="How often is the entry written?" adds="one entry can improve more than once" depth="quick"}
S–D 10, S–A 3, A–D 5, S–B 4, B–D 3. How many different finite costs does the row of D hold during the run?

:::step{why="S is final first and gives its own link."}
D is 10.
:::

:::step{why="A is final at 3, then B at 4."}
D becomes $3+5=8$, then $4+3=7$.
:::

:::answer
**3**: 10, 8 and 7.
:::

:::machine{#fig-ex-twice spec="cn-08-ex-twice" depth="quick"}
:::
::::

:::practice{id="nx-cn-08-02-q01" view="row" title="The cost from A to E" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q02" view="row" title="The order of a run" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q03" view="row" title="How many entries name C?" depth="quick"}
:::

## Which links are never used?

You could work out all paths between all pairs. There is a shorter way: ask each link about **its own two ends**.

:::machine{#fig-idle spec="cn-08-idle" depth="quick"}
:::

**Rule:** a link is never used exactly when its own two ends have a **cheaper** way around it.

If there is one, every path over the link can take that way instead and becomes cheaper. If there is none, the link itself
is a best path between its ends, so at least they can use it.

::::example{#ex-idle level="medium" title="Four links, four questions" depth="quick"}
A–B 2, B–C 3, A–C 6, C–D 1. Which links are never used?

:::step{why="Only links that lie on a circle have a way around. C–D has none, so D needs it."}
C–D is used.
:::

:::step{why="In the circle A – B – C compare each link with the other two."}
A–B: $2 < 9$. B–C: $3 < 8$. A–C: $6 > 5$.
:::

:::answer
Only **A–C**: the way over B costs 5.
:::
::::

**Spot it:** “how many links will never carry data”, “which links remain unused after the tables are stable”.

:::trick{#trick-own-ends title="Ask only the two ends" depth="quick"}
For each link that looks dear, find the best way between its own ends without it. Cheaper: never used. No need to look at other pairs.

- **Works when:** every router may send to every other one.
- **Fails when:** the question counts the traffic of one pair only. Then a link that is best for its ends can still be empty.
- **Example:** a link of cost 6 beside a way of $2+3$ is never used.
:::

::::example{#ex-tie view="row" level="easy" title="Exactly as cheap" adds="at a tie the link can be used" depth="quick"}
A–B 2, B–C 3, A–C 5. Will A–C **never** be used?

:::step{why="The way around costs 2 + 3 = 5, the same."}
Both ways are shortest paths.
:::

:::answer
It can be used. “Never” needs a way that is strictly cheaper. **0 links** are never used.
:::

:::machine{#fig-ex-tie spec="cn-08-ex-tie" depth="quick"}
:::
::::

::::example{#ex-when-unused view="row" level="medium" title="From which cost on is it empty?" adds="the way around sets the limit" depth="quick"}
A–B 2, B–C 4, A–C $x$, with $x$ a whole number from 1 to 10. For how many values of $x$ is A–C never used?

:::step{why="The way around costs 6."}
Never used means $x > 6$.
:::

:::answer
$x$ = 7, 8, 9, 10: **4 values**.
:::
::::

::::example{#ex-pair view="row" level="gate" title="One pair or all pairs?" adds="the traffic of one pair uses far fewer links" depth="quick"}
S–A 1, A–T 1, S–B 1, B–T 2, A–B 5. How many links carry nothing (i) if only S sends to T, (ii) if everyone sends to everyone?

:::step{why="S – A – T costs 2, S – B – T costs 3."}
(i) Only S–A and A–T carry packets, so 3 links are empty.
:::

:::step{why="Ask each link about its own ends."}
(ii) Only A–B loses: 5 against $1+1=2$.
:::

:::answer
**3** and **1**.
:::

:::machine{#fig-ex-pair spec="cn-08-ex-pair" depth="quick"}
:::
::::

:::pyq{id="cse-2010-cs-54" view="row" title="How many links never carry data?" tests="fig-idle,trick-own-ends" depth="quick"}
:::
:::pyq{id="cse-2010-cs-55" view="row" title="Two costs fall: how many now?" tests="trick-own-ends,ex-when-unused" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q04" view="row" title="Count the empty links" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q05" view="row" title="Which costs make it empty?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Take the cheapest open router, make it final, try its links. Repeat.
- Final costs come out in rising order.
- The table keeps only the first router of each path.
- Dijkstra needs costs that are not negative.
- A link is never used when its own ends have a cheaper way around.
- At a tie, the link can be used.
:::

Next: [flooding](lesson:flooding), how a packet reaches everybody without any table.
