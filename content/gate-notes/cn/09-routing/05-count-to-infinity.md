---
id: count-to-infinity
subject: cn
chapter: routing
title: Counting to infinity
order: 5
prerequisites: [distance-vector]
pyq_topics: [cn/routing]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count and answer is worked out by _checks/cn/ch09_tricks.py and ch09_practice.py."
  - "RFC 2453, sections 3.4 to 3.4.4: infinity is 16, split horizon, poisoned reverse, triggered updates, and the loop of three routers that remains."
updated: "2026-12-24"
---

You ask a friend: “Is there still a bus tonight?” The friend says yes. You are glad, until you remember: the friend had it **from you**, yesterday.

In [distance vector routing](lesson:distance-vector) good news spreads quickly and surely. Now a cable breaks. The same routers, with the same honest
messages, will send packets in circles.

Scope: **GATE 2027**, a part of distance vector routing.

:::why{#why}
- **The problem:** A cable breaks. The router beside it needs another way at once, and a neighbour offers one.
- **The obvious way:** Take the offer, as always: link plus report.
- **Where it hurts:** The offer may be your own old way, told back to you. The neighbour names only a number, not the way behind it. So two routers send every packet to each other, and their costs climb without end.
- **The idea:** Stop the count at some number. Do not tell a neighbour what you have learnt from it. And let bad news run faster than old numbers.
:::

:::terms{#terms}
- **Loop:** Tables that send a packet in a circle. It goes round until its TTL is 0.
- **Stale:** True when it was said, and false now.
- **Counting to infinity:** Costs that climb round after round for a place nobody can reach.
- **Infinity in RIP:** The number 16. It means “no way”.
- **Triggered update:** A message sent at once when something changes, without waiting for the next round.
:::

## The sign that sent everybody back

Two villages, one bridge to the town. Both signs are honest. Watch the number 2.

:::machine{#fig-bridge spec="cn-09-story-bridge" depth="quick"}
:::

- Nobody lied. Upper really did reach the town in 2 hours, as long as the bridge stood.
- What was missing is one half-sentence: “…**through you**”.
- Good news is a smaller number, and everyone takes it. Bad news is a larger one, and every old small number looks better.

## Repair it yourself

1. **Believe the best offer, as before.** *Fails:* the two routers count up together, for ever.
2. **Call some number infinite.** At 16 the count stops. *Fails:* it still takes many rounds, and no real path may be that long.
3. **Do not tell a neighbour what you have from it.** Then nobody hears its own old way. *Fails:* with three routers in a circle, the rumour takes the way around.
4. **Shout bad news at once.** Then it mostly comes before the old numbers. *Fails:* mostly is not always.

Each repair helps, and none cures it fully. That is why exams love this topic, and why large networks use [another method](lesson:link-state).

:::intuition{#picture title="Keep this picture" depth="quick"}
An echo. You call into the mountains, a voice answers, and you believe that somebody is there. But the answer is your own call, a little later. A router that
takes back its own old number has heard an echo.
:::

:::world{#world}
- **See a loop:** In `tracert` a loop shows as two addresses that take turns until the list ends.
- **Ping in a loop:** Windows prints “TTL expired in transit”. The packet did not find the goal, and a router on the circle threw it away.
- **RIP:** It uses all the repairs above: infinity 16, split horizon and triggered updates.
- **BGP:** It tells the whole path, not only a number. So an echo is [seen at once](lesson:routing-protocols).
:::

## Bad news travels slowly

**Picture it:** two people hold a rope with a price tag for something that is sold out. Each says “I can get it from the other, for one rupee more”. The price goes up and up, and there is nothing to buy.

- After a break, A and B point at each other.
- In every round each one adds its link to the number of the other.
- So you need not follow the whole story. Find the **smallest** number, and count the rounds.

:::machine{#fig-count spec="cn-09-count" depth="quick"}
:::

This is **counting to infinity**. RIP ends it by calling **16** infinite.

**Rule:** with links of cost 1 and the destination cut off, the smallest cost left grows by 1 in each round: $\text{after round } k = \text{at the break} + k$.

Everybody writes 1 + the smallest number among its neighbours. So the smallest number itself can only become 1 larger.

A small infinity ends the misery soon. But then no true path may cost as much, so the network must stay small.

::::example{#ex-count level="medium" title="Four rounds of rumours" depth="quick"}
A – B – C, all links cost 1. B–C breaks. B takes at once the best offer it remembers: A's old “C at 2”. What do A and B say after 4 rounds?

:::step{why="At the break B believes A: 1 + 2."}
A 2, B 3.
:::

:::step{why="Each round, both use the other's last number."}
A 4, B 3. Then A 4, B 5. Then A 6, B 5.
:::

:::answer
After round 4: **A 6, B 7**. Check: the smallest is $2 + 4 = 6$. The truth is ∞.
:::
::::

Two conventions exist. In one, as here, the router at the break asks its remembered vectors at once. In the other it
first writes ∞ and waits for the next round. The question says which.

**Spot it:** a link or router goes down in a distance vector network, and “what will the cost be after … rounds”.

:::trick{#trick-smallest-plus title="Smallest number plus rounds" depth="quick"}
Take the smallest cost right after the break. After $k$ rounds the smallest is that number + $k$, and the direct neighbours of its owner have one more.

- **Works when:** all links left cost 1 and no infinity is reached.
- **Fails when:** the links cost more. Then each step adds the cost of a link in the loop.
- **Example:** smallest cost 2 at the break: after 4 rounds it is 6.
:::

::::example{#ex-sixteen view="row" level="easy" title="When does RIP give up?" adds="infinity 16 ends the count" depth="quick"}
The same line, and 16 means infinite. After how many rounds do both A and B have ∞?

:::step{why="The smallest cost is 2 at the break and grows by 1."}
It is $2 + k$ after round $k$.
:::

:::answer
$2 + k = 16$: after **14 rounds**. With an update every 30 seconds that is 7 minutes.
:::
::::

::::example{#ex-dear view="row" level="medium" title="A loop with a dear link" adds="the count climbs by the link cost" depth="quick"}
A–B costs 4, B–C 1. B–C breaks, B takes A's old number at once. What do A and B say after 2 rounds?

:::step{why="Before the break A had 5. B adds 4."}
At the break: A 5, B 9.
:::

:::step{why="Round 1: A hears 9. Round 2: B hears 13."}
A 13, B 9. Then A 13, B 17.
:::

:::answer
**A 13, B 17.** Infinity comes sooner, with fewer rounds.
:::

:::machine{#fig-ex-dear spec="cn-09-ex-dear" depth="quick"}
:::
::::

::::example{#ex-rise view="row" level="gate" title="The link still works, at 60" adds="a count can end at a true cost" depth="quick"}
X–Y 4, Y–Z 1, X–Z 50. X–Y rises to 60. Y takes the best offer it has at once. What does Y write, and where does the count end?

:::step{why="Z had said “X at 5”, over Y itself."}
Y writes $1 + 5 = 6$, a false number.
:::

:::step{why="Y and Z climb until Z's own link is better."}
Z ends at 50, on its direct link.
:::

:::answer
First **6**, at the end $1 + 50 =$ **51** through Z.
:::

:::machine{#fig-ex-rise spec="cn-09-ex-rise" depth="quick"}
:::
::::

In the 2005 question no value for infinity is given, so the count has no end. With RIP's 16 the answer would be ∞.

:::pyq{id="cse-2011-cs-53" view="row" title="N1 is cut off: what does N3 say?" tests="fig-count,ex-count" depth="quick"}
:::
:::pyq{id="it-2005-cs-85-2" view="row" title="A is down for 100 rounds" tests="trick-smallest-plus,ex-sixteen" depth="quick"}
:::
:::pyq{id="it-2005-cs-29" view="row" title="Whose problem is it?" tests="fig-count" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q01" view="row" title="The smallest cost after 9 rounds" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q02" view="row" title="Why is infinity so small?" depth="quick"}
:::

## Who speaks first?

The count does not start after every break. Sometimes nothing happens at all. What decides?

**Picture it:** you want to cancel a party. At the same time a friend invites more people, because they have not heard it yet. If your call comes first, all is well. If their invitation is out first, people come to a dark house.

- After the break two messages are waiting: the **old number** of the neighbour, and the **news**.
- The first to arrive decides, and it is a matter of clocks and chance.

:::machine{#fig-first spec="cn-09-first" depth="quick"}
:::

**Rule:** the loop forms exactly when the **stale vector** arrives before the **news**. With independent random senders, that has probability $\frac{r_P}{r_P + r_Q}$, and $1/2$ for equal rates.

Here $r_P$ is how often P sends its old number, and $r_Q$ how often Q sends the news. Who talks more often is more likely to speak first, and nothing else counts.

::::example{#ex-first level="easy" title="Two rates" depth="quick"}
P and Q send at random times, P on average 3 times a minute, Q once. Q's link to R fails. How likely is a loop?

:::step{why="Of all messages, three in four come from P."}
The next message is from P with probability $3/(3+1)$.
:::

:::answer
**0.75**. Check: a silent P (rate 0) gives 0, a silent Q gives 1.
:::
::::

**Spot it:** a failure, two routers, and “the probability that a loop forms” or “which update is sent first”.

:::trick{#trick-first-wins title="Share of the rates" depth="quick"}
The probability of a loop is the share of the sender with the old number: its rate divided by the sum of both rates.

- **Works when:** both send at random times, independent of each other and of the failure.
- **Fails when:** the router at the break sends **at once** (a triggered update). Then the news is nearly always first.
- **Example:** rates 1 and 1 give $1/2$; rates 3 and 1 give $3/4$.
:::

::::example{#ex-q-first view="row" level="easy" title="Fixed clocks, news first" adds="with known times there is no chance in it" depth="quick"}
P – Q – R. Q–R fails at time 0. Q sends next at 5 s, P at 10 s. Is there a loop?

:::step{why="At 5 s P hears ∞ and has no other way."}
P writes ∞ too.
:::

:::answer
**No loop.** At 10 s P has nothing false left to say.
:::

:::machine{#fig-ex-q-first spec="cn-09-ex-q-first" depth="quick"}
:::
::::

::::example{#ex-p-first view="row" level="medium" title="Fixed clocks, rumour first" adds="one old message is enough" depth="quick"}
The same, but P sends at 3 s and Q at 5 s. What do the tables say about R at 6 s?

:::step{why="At 3 s Q has ∞ and hears “R at 2”."}
Q writes 3, by P.
:::

:::step{why="At 5 s P hears “R at 3” from its own next hop."}
P writes 4, by Q.
:::

:::answer
**P 4 by Q, Q 3 by P**: a loop.
:::

:::machine{#fig-ex-p-first spec="cn-09-ex-p-first" depth="quick"}
:::
::::

::::example{#ex-triggered view="row" level="gate" title="The news leaves after 2 seconds" adds="a quick update makes the loop rare, not impossible" depth="quick"}
P sends every 30 s. The failure comes at a random moment of this period. Q sends its news 2 s after the failure. How likely is a loop?

:::step{why="P must send within the 2 s before the news."}
$2/30$.
:::

:::answer
$1/15 \approx$ **0.07**.
:::
::::

:::pyq{id="cse-2022-cs-47" view="row" title="The probability of a loop" tests="fig-first,trick-first-wins" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q03" view="row" title="Every 20 s against every 60 s" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q04" view="row" title="Two clocks and a failure" depth="quick"}
:::

## What does split horizon cure?

Better than hoping for the right order: never say the harmful thing.

**Picture it:** you learnt a short cut from Ben. Would you tell Ben about it? He knows it already. And on the day it is closed, your words would make him believe that there is another one.

So A should watch its mouth. A route that leads **through B** is of no use to B, and after a break it does harm. There are two ways to do it:

- **Split horizon:** do not tell a neighbour the routes you use **through it**.
- **Poison reverse:** tell it these routes with cost **∞**.

:::machine{#fig-horizon spec="cn-09-horizon" depth="quick"}
:::

**Rule:** both stop every loop of **two** routers. A loop of three or more can still form and count.

Why not three? A learnt the route from C, so A may tell it to B. B learnt it from C too, and may tell A. Each of them says something allowed, and together they build a circle.

::::example{#ex-horizon level="easy" title="What A tells B" depth="quick"}
A – B – C, all links cost 1. What does A tell B about C under each rule?

:::step{why="A's way to C leads through B."}
Plain: “C at 2”. Split horizon: nothing. Poison reverse: “C at ∞”.
:::

:::answer
In both cures, B has nothing to believe when B–C breaks.
:::
::::

**Spot it:** “split horizon”, “poison(ed) reverse”, or a claim that distance vector is free of loops.

:::trick{#trick-loop-of-two title="Look for a circle" depth="quick"}
Are the routers that lost the way on a circle of three or more? Then the count can still happen. No circle: split horizon cures it.

- **Works when:** you judge what is **possible** after a failure.
- **Fails when:** the question gives the order of messages. A triangle does not always count; follow the messages.
- **Example:** a line is safe, a triangle with a tail is not.
:::

::::example{#ex-split-line view="row" level="easy" title="A line is cured" adds="the bad news needs one round per link" depth="quick"}
A – B – C with split horizon. B–C breaks. After how many rounds does everybody know?

:::step{why="B heard nothing about C from A."}
B writes ∞ at once.
:::

:::answer
**1 round**, in place of a count.
:::

:::machine{#fig-ex-split-line spec="cn-09-ex-split-line" depth="quick"}
:::
::::

::::example{#ex-poison-triangle view="row" level="medium" title="A triangle still counts" adds="A and B believe each other, not C" depth="quick"}
A, B, C in a triangle, D behind C, unit costs, poison reverse. C–D breaks. What do A and B write in round 1?

:::step{why="C now says ∞. But A and B told each other “D at 2”, which was allowed: both go through C."}
A: $1 + 2$ by B. B: $1 + 2$ by A.
:::

:::answer
Both write **3**, and in round 2 C believes one of them: 4.
:::

:::machine{#fig-ex-poison-triangle spec="cn-09-ex-poison-triangle" depth="quick"}
:::
::::

::::example{#ex-who-hears view="row" level="gate" title="Who hears what?" adds="the rule works for each neighbour and each destination alone" depth="quick"}
B has neighbours A, C and E. It reaches D and F through C, and G through E. Which destinations does it tell to A, to C and to E under split horizon?

:::step{why="Leave out what goes through the listener."}
Nothing goes through A.
:::

:::answer
To A: **D, F, G**. To C: **G**. To E: **D, F**. Poison reverse adds D and F at ∞ for C, and G at ∞ for E.
:::
::::

:::practice{id="nx-cn-09-05-q05" view="row" title="The vectors of R" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q06" view="row" title="Where can it still count?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Good news is taken at once; bad news must beat old numbers.
- Unit links, destination gone: smallest cost + 1 in each round.
- The loop needs the old number to arrive before the news.
- Random senders: rate of the old number / sum of rates.
- Split horizon and poison reverse stop loops of two, not of three.
- RIP ends the count at 16.
:::

Next: [link state routing](lesson:link-state), where nobody has to believe a rumour.
