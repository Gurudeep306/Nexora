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
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every path, cost and answer is worked out by _checks/cn/ch09_tricks.py and ch09_practice.py."
  - "Facts checked against Kurose and Ross, Computer Networking, section 5.2, and Tanenbaum and Wetherall, Computer Networks, section 5.2."
updated: "2026-12-24"
---

It is five to five, and the post office closes at five. One road is short but leads to a long one. Another is a detour with
quick roads. **Which way do you take?** A router asks this for every destination it knows.

You can [follow a packet](lesson:forwarding-and-routing) through given tables by now. This lesson finds out what a **good** table says.

Scope: **GATE 2027**, named in the syllabus.

:::why{#why}
- **The problem:** From one router to another there are many ways. A fast cable and a slow one, two hops and five. Every packet for years will take the way you choose.
- **The obvious way:** Write down all ways, add up each, and take the best one.
- **Where it hurts:** With 4 places you have 4 ways. With 10 places that are all joined to each other, there are 109,601 ways between two of them. A network has hundreds of routers.
- **The idea:** Do not look at ways. Look at **places**, the nearest one first. Once a place is reached in the best way, everything behind it can build on that.
:::

:::terms{#terms}
- **Graph:** The drawing of a network: dots for routers, lines for links.
- **Cost:** A number on a link that says how much we dislike using it: time, money, or simply 1 for each link.
- **Path:** A chain of links from the start to the destination. Its cost is the sum of its links.
- **Shortest path:** The path with the smallest sum. It need not have the fewest links.
- **Neighbour:** A router at the other end of one of your links.
:::

## What makes one way better than another?

Before any method, find the way with your eyes. Guess first, then play it.

:::machine{#fig-ways spec="cn-09-story-ways" depth="quick"}
:::

Three things you would try first, and what they do here:

- **The shortest first road** leads to the library, and then a road of 6 waits. A good beginning says nothing about the rest.
- **The fewest roads** give 5 minutes. A road can be long, so counting roads is not counting minutes.
- **The sum of all roads** decides: 4 minutes, with three roads.

## Let water do the search

You found the best way by trying all four. That does not work in a large town. So let something else do the search: water runs into every road at
once, one minute of road each minute.

:::machine{#fig-water spec="cn-09-story-water" depth="quick"}
:::

- The water reaches the **nearest** place first, then the next nearest. So the places get wet in the order of their distance.
- The first water at a place has taken the shortest way. Water that comes later has taken a longer one, and changes nothing.
- When the market is wet, nobody cares about ways any more. Its time, 3 minutes, is all you need to go on from there.

## From water to a method

A computer has no water. But it can jump from one wet place to the next.

1. **Write 0 at the start** and ∞ (not reached yet) everywhere else.
2. **Which place gets wet next?** The one with the smallest number that is still dry. *Its number is now final.*
3. **Let the water run on from there.** For each road: number here + road. Is it smaller than what the other end has written? Then write it.
4. **Go back to step 2** until every place is wet.

This is **Dijkstra's algorithm**, named after Edsger Dijkstra, who published it in 1959.

:::intuition{#picture title="Keep this picture" depth="quick"}
A wet patch that grows around the start. Inside the patch everything is settled. Only at its edge something can still change, and the next place to join is the
nearest one outside.
:::

:::world{#world}
- **OSPF:** Every router in such a network runs this method itself, with itself as the start. You will meet it in [link state routing](lesson:link-state).
- **A map app:** It searches a road map with minutes as costs, in the same spirit, with shortcuts for speed. More traffic means a higher cost, and the way changes.
- **Cheap flights:** Cities are the dots and prices the costs. The cheapest trip often has more stops.
- **Not with negative costs:** Water cannot arrive before it leaves. If a link could give something back, the method would settle a place too early.
:::

## Dijkstra by hand

**Picture it:** you plan on paper for a router. Its table must say where packets for each of the others go. So for each destination you need two things: how far it is, and over whom you got there.

Keep one row for each router: the cheapest cost known so far, and the router before it.

A router is **open** while its number may still fall, and **final** once the water is there. Repeat two moves.

1. Take the open router with the **smallest cost**. It is final.
2. Try its links: cost of this router + cost of the link. Write the sum if it is smaller.

:::machine{#fig-dijkstra spec="cn-09-dijkstra" depth="quick"}
:::

**Rule:** $D(v) = \min\{\,D(v),\ D(u) + c(u, v)\,\}$ for each open neighbour $v$ of the router $u$ that has just become final.

Read it aloud: “$v$ keeps its old number, unless the way over $u$ is cheaper.” $D(v)$ is the best cost to $v$ known so far, and $c(u, v)$ is the cost of the link between them. A number can only fall, never rise.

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

:::machine{#fig-ex-order spec="cn-09-ex-order" depth="quick"}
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

:::machine{#fig-ex-twice spec="cn-09-ex-twice" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-02-q01" view="row" title="The cost from A to E" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q02" view="row" title="The order of a run" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q03" view="row" title="How many entries name C?" depth="quick"}
:::

## Which links are never used?

With the best ways known, you can also turn the question round: is there a link that **nobody** needs?

**Picture it:** a narrow old road joins two villages in 6 minutes. A new road over the next village takes 5. Who still drives on the old one?

Not the people of the two villages. And nobody who passes through them either, for they too save a minute on the new road.

So you need not work out all paths between all pairs. Ask each link about **its own two ends**.

:::machine{#fig-idle spec="cn-09-idle" depth="quick"}
:::

**Rule:** a link is never used exactly when its own two ends have a **cheaper** way around it.

If there is one, every path over the link can take that way instead and becomes cheaper. If there is none, the link itself
is a best path between its ends, so at least they can use it.

Such a link is not useless. It is a spare: when one of the others breaks, it may become the best way.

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

:::machine{#fig-ex-tie spec="cn-09-ex-tie" depth="quick"}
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

:::machine{#fig-ex-pair spec="cn-09-ex-pair" depth="quick"}
:::
::::

:::pyq{id="cse-2010-cs-54" view="row" title="How many links never carry data?" tests="fig-idle,trick-own-ends" depth="quick"}
:::
:::pyq{id="cse-2010-cs-55" view="row" title="Two costs fall: how many now?" tests="trick-own-ends,ex-when-unused" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q04" view="row" title="Count the empty links" depth="quick"}
:::
:::practice{id="nx-cn-09-02-q05" view="row" title="Which costs make it empty?" depth="quick"}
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
