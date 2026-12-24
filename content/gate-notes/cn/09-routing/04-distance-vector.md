---
id: distance-vector
subject: cn
chapter: routing
title: Distance vector routing
order: 4
prerequisites: [shortest-paths]
pyq_topics: [cn/routing]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and answer is worked out by _checks/cn/ch09_tricks.py and ch09_practice.py."
  - "Facts checked against Kurose and Ross, Computer Networking, section 5.2, and Tanenbaum and Wetherall, Computer Networks, section 5.2."
  - "The two methods of the ARPANET: McQuillan, Richer and Rosen, “The New Routing Algorithm for the ARPANET”, IEEE Transactions on Communications, 1980."
updated: "2026-12-24"
---

You stand in a village without a map and want to go to the hospital. You can only ask the people next door how far it is
**from their door**. Is that enough to find the shortest way?

[Dijkstra](lesson:shortest-paths) needed the whole map. Here nobody has one. Still, all routers will end up with the same shortest ways.

Scope: **GATE 2027**, named in the syllabus.

:::why{#why}
- **The problem:** A router sees only its own cables. It must know the best next hop to every place in the network, also to those it has never heard of.
- **The obvious way:** Collect the whole map in every router, then plan on it.
- **Where it hurts:** Each router must store all links of the network and compute all ways itself. When the ARPANET went over to this in 1979, its routing needed three times the memory it had needed before.
- **The idea:** Ask only the neighbours, and only one thing: “how far is it from you?” Add your own link, and keep the best offer. Then tell your neighbours your new numbers.
:::

:::terms{#terms}
- **Distance vector:** The list a router tells its neighbours: “I reach T at cost 5, U at cost 3, …”. It names costs, not ways.
- **Report:** One number from such a list.
- **Round:** Everybody sends its vector once, and everybody updates once.
- **Stable:** One more round changes nothing.
- **∞:** “I know no way.”
:::

## Three signs and no map

Three neighbour villages have a sign for the hospital. To whom do you walk?

:::machine{#fig-signs spec="cn-09-story-signs" depth="quick"}
:::

- **The nearest neighbour** can be far from the goal: $1 + 9$.
- **The neighbour with the best sign** can be far from you: $8 + 2$.
- Only the **sum** counts: the road to the neighbour plus the number on its sign.

This sum has a name, the **Bellman-Ford equation**. Here it grows step by step:

:::machine{#fig-equation spec="cn-09-equation" depth="quick"}
:::

## Where do the signs come from?

You trusted three signs. But who measured them? Start with signs that are all empty.

1. **Everyone writes only what it sees:** 0 for itself, and the cost of its own links. *Fails:* two streets away is unknown already.
2. **Tell your sign to the neighbours, once.** Now everybody knows what is two links away. *Fails:* places farther off are still missing.
3. **Do it again and again.** Each time the knowledge reaches one link farther, until nothing changes any more.
4. **Never stop.** Send your list every now and then, also when all is quiet. Then a changed cable shows itself in the next rounds.

That is **distance vector routing**: each router tells its neighbours its distances to everybody.

:::intuition{#picture title="Keep this picture" depth="quick"}
Signposts that are painted by asking next door. Every sign is right, although not one painter has seen the whole country. And every sign is only as true as
the sign next door.
:::

:::world{#world}
- **[RIP](lesson:routing-protocols):** Routers in small networks send their list to the neighbours every 30 seconds.
- **The first Internet:** Its forerunner, the ARPANET, began with a method of this kind. Later it changed to [link state](lesson:link-state).
- **Wireless mesh networks:** The protocol Babel works with distance vectors, and is used where each node knows only the nodes in radio reach.
- **Its weak side:** You must believe your neighbour. The [next lesson](lesson:count-to-infinity) shows what an old number can do.
:::

## One update from the neighbours

**Picture it:** you are router R, and it is time for an update. From each neighbour lies a fresh list on your table. Take an empty sheet and write your own new list, one destination after the other.

- For each destination: on every list, add the cost of your link to that neighbour.
- The smallest sum is your new cost, and the neighbour it came from is your next hop.
- Your old list goes into the bin. It was built on older reports.

:::machine{#fig-update spec="cn-09-update" depth="quick"}
:::

**Rule:** $D_x(y) = \min_v \{\, c(x, v) + D_v(y) \,\}$ over all neighbours $v$. The $v$ that gives the minimum is the next hop.

Read it aloud: “my distance to $y$ is the smallest, over all neighbours, of my link to the neighbour plus its distance to $y$.” Only link costs and the vectors just received go in. What the router had in its table
before plays no part.

::::example{#ex-update level="easy" title="Two neighbours" depth="quick"}
R has links to X (4) and Y (1). X reports T 2 and U 6, Y reports T 7 and U 3. Find the new table of R.

:::step{why="To T: add the link to each report."}
Over X $4+2=6$, over Y $1+7=8$. T is **6 by X**.
:::

:::step{why="To U: the same two links."}
Over X $4+6=10$, over Y $1+3=4$. U is **4 by Y**.
:::

:::step{why="Do not forget the neighbours themselves."}
X and Y are destinations too: with no better report, X 4 by X and Y 1 by Y.
:::

:::answer
T 6 by X, U 4 by Y, X 4 by X, Y 1 by Y, and 0 to itself. Check: no entry is above its direct link.
:::
::::

**Spot it:** the vectors of the neighbours, the cost of the link to each, and “the new table of R”.

:::trick{#trick-bound-entry title="Refuse options by bounds" depth="quick"}
An entry is 0 to the router itself, never above the direct link, and never below cheapest link + smallest report. Options that break a bound fall without a full table.

- **Works when:** the vectors and link costs of one moment are given.
- **Fails when:** an option passes all bounds. That proves nothing: do its sum.
- **Example:** links 4 and 1, reports 2 and 7: an entry of 2 is wrong, since $1 + 2 = 3$ is the least.
:::

::::example{#ex-larger view="row" level="easy" title="May a cost go up?" adds="the old entry is not kept, even if it was smaller" depth="quick"}
R reached T at cost 5 by Y. Links: X 4, Y 1. Now X reports T 3 and Y reports T 9. What does R write?

:::step{why="Only the new reports count."}
Over X $4+3=7$, over Y $1+9=10$.
:::

:::answer
**7 by X.** The old 5 was built on an old word of Y, and Y has taken it back.
:::

:::machine{#fig-ex-larger spec="cn-09-ex-larger" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="medium" title="Three neighbours, one tie" adds="at a tie either neighbour is a correct next hop" depth="quick"}
Links: X 2, Y 4, Z 1. Reports for P: 9, 5, 8. Reports for Q: 3, 8, 5. Costs and next hops of R?

:::step{why="P: one sum for each neighbour."}
11, 9, 9.
:::

:::step{why="Q: the same."}
5, 12, 6.
:::

:::answer
P: **9 by Y or by Z**. Q: **5 by X**.
:::

:::machine{#fig-ex-three spec="cn-09-ex-three" depth="quick"}
:::
::::

::::example{#ex-backwards view="row" level="gate" title="What did Z report?" adds="the answer limits the reports" depth="quick"}
Links: Y 2, Z 3. After the update, R reaches T at cost 8, and Y is the **only** best next hop. What is the smallest whole number Z can have reported?

:::step{why="Y gives the 8."}
Y reported 6.
:::

:::step{why="Z must be strictly worse."}
$3 + D_Z(T) > 8$, so $D_Z(T) > 5$.
:::

:::answer
**6**. With 5 there would be a tie.
:::
::::

:::pyq{id="cse-2021-2-cs-45" view="row" title="R hears X, Y and Z" tests="fig-update,ex-three" depth="quick"}
:::
:::pyq{id="it-2007-cs-60" view="row" title="The new table of F" tests="fig-update,trick-bound-entry" depth="quick"}
:::
:::practice{id="nx-cn-09-04-q01" view="row" title="Costs and next hops of R" depth="quick"}
:::
:::practice{id="nx-cn-09-04-q02" view="row" title="The way to a neighbour" depth="quick"}
:::

## Round after round

One update uses the neighbours' lists. But the neighbours are updating too, and their neighbours as well. When is it over?

**Picture it:** a new shop opens at the end of a long street. Each evening everybody talks to the people next door, and to nobody else. The news moves one house in each evening. After four evenings it is four houses away.

- In one **round** everybody sends its vector and everybody updates.
- All work with the vectors from **before** the round. What you find out tonight, the neighbour hears tomorrow.

:::machine{#fig-rounds spec="cn-09-rounds" depth="quick"}
:::

**Rule:** at the start a router knows its own links. After $k$ rounds, every shortest path of at most $k+1$ links is known.

Why $k + 1$ and not $k$? The first link is known without asking anybody.

News travels one link in each round. A shortest path never visits a router twice, so it has at most $N-1$ links. That makes at
most **$N-2$ rounds** of change, and one more in which nothing changes.

::::example{#ex-rounds level="medium" title="A line of four" depth="quick"}
A–B 1, B–C 1, C–D 1, and a direct link A–D 9. Follow the entry of A for D.

:::step{why="Round 0: only own links."}
9, on the direct link.
:::

:::step{why="Round 1: B's vector is from round 0, and B did not know D."}
Still 9.
:::

:::step{why="Round 2: B has learnt from C that D costs 2."}
$1 + 2 = 3$.
:::

:::answer
9, 9, **3**. Check: the path has 3 links, so $3 - 1 = 2$ rounds, and $N - 2 = 2$ as well.
:::
::::

**Spot it:** “all nodes exchange their vectors”, “after the tables have stabilized”, “after how many rounds”.

:::trick{#trick-links-minus-one title="Links of the slowest path, minus one" depth="quick"}
Look at the best path of each pair and count its links. The largest count, minus 1, is the number of rounds until all tables are final.

- **Works when:** routers start with their own links, and a tie is counted by its shortest path in links.
- **Fails when:** tables start **empty**. Then the first round only finds the neighbours: do not subtract 1.
- **Example:** the slowest best path has 4 links: 3 rounds.
:::

::::example{#ex-line view="row" level="easy" title="The end of a line" adds="one round for each link after the first" depth="quick"}
Five routers in a line, A to E, all links cost 1. After how many rounds does A know E?

:::step{why="Round 0: D knows E. Then C, then B, then A."}
One router further in each round.
:::

:::answer
**3 rounds**: 4 links minus 1.
:::

:::machine{#fig-ex-line spec="cn-09-ex-line" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="medium" title="A cheap path with many links" adds="costs decide the path, links decide the time" depth="quick"}
A–B, B–C, C–D and D–E cost 1 each, A–E costs 9. After how many rounds are all tables final?

:::step{why="The best path from A to E costs 4 and has 4 links."}
No other best path has more links.
:::

:::answer
**3 rounds.** Until round 3, A still uses the direct link.
:::

:::machine{#fig-ex-late spec="cn-09-ex-late" depth="quick"}
:::
::::

::::example{#ex-same-round view="row" level="gate" title="Old vector or new vector?" adds="a value written in this round may not be used in it" depth="quick"}
A–B 1, B–C 2, B–D 9, C–D 1. What does A write for D in round 1?

:::step{why="A uses B's vector from round 0."}
There B says D 9.
:::

:::step{why="In the same round B finds 2 + 1 = 3. A hears of it in round 2."}
$1 + 9 = 10$.
:::

:::answer
**10.** The final cost, 4, comes in round 2.
:::
::::

:::pyq{id="it-2005-cs-85-1" view="row" title="Which table is right?" tests="fig-rounds,ex-line" depth="quick"}
:::
:::practice{id="nx-cn-09-04-q03" view="row" title="Rounds until nothing changes" depth="quick"}
:::
:::practice{id="nx-cn-09-04-q04" view="row" title="One entry after one round" depth="quick"}
:::

## A link gets cheaper

Now all signs are right and quiet. Then something in the network changes. Take the pleasant case first: a cable is replaced by a faster one.

**Picture it:** a new bridge makes the way to the town shorter. You hear a smaller number than the one on your sign. There is nothing to think about: it is better, so you take it and tell it to the next.

- A smaller number is taken by everyone who hears it.
- So good news runs one link in each round and never comes back.

:::machine{#fig-change spec="cn-09-change" depth="quick"}
:::

**Rule:** the ends of the link change at once. A router whose best path to the link's far end crosses $k$ more links knows it after $k$ rounds.

So far-away routers send their packets the old way for a few more rounds. That does no harm: the old way still works, it only costs more.

::::example{#ex-change level="medium" title="Four in a line" depth="quick"}
P–Q 5, Q–R 1, R–S 1. The link P–Q falls to 2. When does each router know its new cost to P?

:::step{why="Q is an end of the link."}
Q: 2, at once.
:::

:::step{why="R hears Q, then S hears R."}
R: 3 after round 1. S: 4 after round 2.
:::

:::answer
**2 rounds** until all are right.
:::
::::

**Spot it:** stable tables are given, then “the cost of the link … reduces to …”.

:::trick{#trick-two-entries title="Work out only what differs" depth="quick"}
Compare the options first. Often they differ in one or two entries. Work out those with the vectors from before the round, and stop.

- **Works when:** the options agree in all other entries.
- **Fails when:** the question asks for the table two rounds later. Then you need the neighbours' new entries first.
- **Example:** options (3, 2, 0) and (7, 2, 0): only the first entry needs a sum.
:::

::::example{#ex-no-news view="row" level="easy" title="News for nobody" adds="a fall changes nothing while another path is cheaper" depth="quick"}
A–B 6, A–C 1, C–B 2. The link A–B falls to 4. Which entries change?

:::step{why="A reaches B over C at cost 3."}
4 is still more than 3.
:::

:::answer
**None.**
:::

:::machine{#fig-ex-no-news spec="cn-09-ex-no-news" depth="quick"}
:::
::::

::::example{#ex-detour view="row" level="medium" title="A direct link loses" adds="the news can move traffic off another link" depth="quick"}
X–Y 9, Y–Z 1, X–Z 5. The link X–Y falls to 2. What does Z have for X before and after?

:::step{why="Before: 5 directly against 9 + 1."}
5 by X.
:::

:::step{why="Y writes 2 at once. Z hears it in round 1."}
$1 + 2 = 3$ against 5.
:::

:::answer
Before **5 by X**, after round 1 **3 by Y**.
:::

:::machine{#fig-ex-detour spec="cn-09-ex-detour" depth="quick"}
:::
::::

::::example{#ex-only-entry view="row" level="gate" title="Only that entry changes" adds="the ends change one entry before the round, not their whole vector" depth="quick"}
A–B 2, B–C 5, C–D 1, A–D 9, tables stable. B–C falls to 1. At that moment B and C change **only** their entry for each other. D's cost to A after one round, and after two?

:::step{why="C still says A 7."}
Round 1: D writes $\min(9,\ 1+7)=8$. C finds $1+2=3$.
:::

:::step{why="Now C says A 3."}
Round 2: $1 + 3 = 4$.
:::

:::answer
**8**, then **4**.
:::
::::

:::pyq{id="cse-2011-cs-52" view="row" title="The vector of N3 after the change" tests="trick-two-entries,ex-only-entry" depth="quick"}
:::
:::practice{id="nx-cn-09-04-q05" view="row" title="When does the last router know?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A vector lists costs. It goes to direct neighbours only.
- $D_x(y) = \min_v \{ c(x, v) + D_v(y) \}$: add the link, take the smallest.
- The router's own old table plays no part.
- In a round everybody uses the vectors from before it.
- After $k$ rounds, paths of $k + 1$ links are known; at most $N-2$ rounds.
- Good news travels one link per round.
:::

Next: [counting to infinity](lesson:count-to-infinity), what happens when the news is bad.
