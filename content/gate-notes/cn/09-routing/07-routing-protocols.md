---
id: routing-protocols
subject: cn
chapter: routing
title: RIP, OSPF and BGP
order: 7
prerequisites: [link-state]
pyq_topics: [cn/routing]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count is worked out by _checks/cn/ch09_tricks.py and ch09_practice.py."
  - "RFC 2453 (RIP): UDP port 520, updates every 30 s, timeout 180 s, infinity 16. RFC 2328 (OSPF): protocol 89, areas, designated router. RFC 4271 (BGP): TCP port 179, AS_PATH, LOCAL_PREF."
  - "The outage of 4 October 2021: Meta Engineering, “More details about the October 4 outage”. Number of networks: G. Huston, “BGP in 2025”, APNIC."
updated: "2026-12-24"
---

On 4 October 2021, Facebook, Instagram and WhatsApp were gone for about six hours, all over the world. The company's name servers were running all the time. But nobody told the other
networks any more that their addresses exist, and so **no table on earth** had a way there.

You know the two methods: [distance vector](lesson:distance-vector) and [link state](lesson:link-state). This lesson shows where real networks use them, and why the Internet needs a third.

Scope: **GATE support**. Not named in the 2027 syllabus, but asked in 2014, 2017 and 2023.

:::why{#why}
- **The problem:** The Internet joins about 78,000 networks. Each belongs to somebody else: a provider, a university, a company.
- **The obvious way:** One method for all, for example one large map with OSPF.
- **Where it hurts:** The map would be too large for any router, and it would change every second. Worse, companies do not want one common shortest way. Each has its own contracts and its own costs.
- **The idea:** Cut the world into pieces. Inside a piece, its owner chooses the method. Between the pieces the owners tell each other only which addresses they can reach, and through whom.
:::

:::terms{#terms}
- **Autonomous system (AS):** A set of networks under one administration. It has a number of its own.
- **Inside protocol:** Finds short ways within one AS: RIP or OSPF.
- **Between protocol:** Carries news from one AS to the next: BGP. Exams call it inter-domain.
- **Policy:** The wishes of an owner: “rather through this partner, because it is cheaper for us.”
- **Area:** A part of a large AS whose map stays inside.
:::

## A letter to Osaka

You post a letter in Pune. Does the office in Pune know the street of your friend in Japan?

:::machine{#fig-letter spec="cn-09-story-letter" depth="quick"}
:::

- Nobody keeps a list of the whole world. Each office knows its **own city in detail** and the rest in a few rows.
- Inside a country the post may choose the fastest way. Between countries **contracts** decide.
- The Internet is cut in the same way. An address has a front part and a rest too, and far routers read [only the front](lesson:cidr).

## From one office to the Internet

Let a network grow, and watch when the old tool breaks.

1. **Ten routers in one office.** Everybody tells the neighbours a list of hop counts, every 30 seconds. This is **RIP**. *Fails:* a hop over a slow line counts as much as one over a fast one, and [bad news is slow](lesson:count-to-infinity).
2. **Hundreds of routers in one company.** Give each link a cost, and give every router the map. This is **OSPF**. *Fails:* the map gets too large.
3. **Cut the company into areas.** Each area keeps its map to itself. *Fails:* at the border to another company nobody shares maps or costs.
4. **Many companies.** Tell each other: “these addresses, by this list of networks”. The list shows loops, and each owner chooses freely. This is **BGP**.

:::intuition{#picture title="Keep this picture" depth="quick"}
RIP is asking the neighbours. OSPF is a town map at every corner. BGP is diplomacy: no common map, no common price, only promises about who passes on whose
letters.
:::

:::world{#world}
- **Your home router:** It needs none of the three. One row leads everything to the provider.
- **A campus:** OSPF between the buildings, and BGP or a fixed entry towards the provider.
- **Look into BGP:** Public “looking glass” pages of providers show the list of AS numbers to any address.
- **When BGP goes silent:** On that day in 2021 a wrong maintenance command cut the company off from its own data centres. Its name servers noticed, and took back their routes themselves.
:::

## Which protocol is it?

**Picture it:** you listen to a cable and catch three messages. One comes every 30 seconds, whether anything happened or not. One comes only after a change, and is then sent on to all. One runs over a connection that has been open for weeks.

You can name them without reading a single word.

Each habit follows from the method:

- **RIP** repeats everything every 30 seconds. A lost message does little harm, so **UDP** is enough.
- **BGP** says each thing **once**. Nothing may be lost, so it needs **TCP**.
- **OSPF** floods to the neighbours and asks for its own receipts. It needs neither, and sits on **IP** itself.

| | RIP | OSPF | BGP |
|---|---|---|---|
| Method | distance vector | link state | path vector |
| Computes with | Bellman-Ford | Dijkstra | policy, then short paths |
| Cost | hops, at most 15 | set by the operator | not one number |
| Carried by | **UDP**, port 520 | **IP** directly, protocol 89 | **TCP**, port 179 |
| Place | inside an AS | inside an AS, with areas | between ASes |
| Sends | its table every 30 s | changes, by flooding | changes only |

:::machine{#fig-inside spec="cn-09-inside" depth="quick"}
:::

**Rule:** RIP on UDP, BGP on TCP, OSPF on IP itself.

The numbers are addresses inside a machine: 520 and 179 tell UDP and TCP which program gets the data, and 89 tells IP the same without any port.

::::example{#ex-which level="easy" title="Three captured packets" depth="quick"}
Packet 1: IP protocol 89. Packet 2: UDP, port 520. Packet 3: TCP, port 179. Which protocols are they, and which one crosses between two providers?

:::step{why="89 is OSPF's own number in the IP header."}
1 is OSPF.
:::

:::step{why="Ports name the program."}
2 is RIP, 3 is BGP.
:::

:::answer
OSPF, RIP, BGP. **BGP** runs between providers.
:::
::::

**Spot it:** statements with RIP, OSPF or BGP and the words “uses”, “runs over”, “inter-domain”.

:::trick{#trick-carriers title="U, T or nothing" depth="quick"}
RIP: **U**DP, because it repeats. BGP: **T**CP, because it says things once. OSPF: neither. A statement with OSPF and a transport protocol is false.

- **Works when:** the statement is about the carrier.
- **Fails when:** it asks for the layer of the job. All three do network layer work, whatever carries them.
- **Example:** “OSPF packets are sent using TCP”: false.
:::

::::example{#ex-rip-hops view="row" level="easy" title="One hop too many" adds="RIP cannot name a cost above 15" depth="quick"}
A neighbour tells R by RIP: “network N at 15”. What does R store?

:::step{why="R adds one hop."}
$15 + 1 = 16$, which means infinite.
:::

:::answer
**N cannot be reached.** RIP is for small networks.
:::

:::machine{#fig-ex-rip-hops spec="cn-09-ex-rip-hops" depth="quick"}
:::
::::

::::example{#ex-hops-cost view="row" level="medium" title="RIP and OSPF disagree" adds="hops and costs can choose different ways" depth="quick"}
A–D is a slow link of cost 10. A–B, B–C and C–D cost 1 each. Which way does A take to D under RIP, and under OSPF?

:::step{why="RIP counts hops: 1 against 3."}
RIP: directly.
:::

:::step{why="OSPF adds the costs: 10 against 3."}
OSPF: A – B – C – D.
:::

:::answer
RIP takes the **slow link**, OSPF the **three fast ones**.
:::

:::machine{#fig-ex-hops-cost spec="cn-09-ex-hops-cost" depth="quick"}
:::
::::

::::example{#ex-designated view="row" level="gate" title="Ten OSPF routers on one LAN" adds="a designated router saves neighbour relations" depth="quick"}
Every pair could keep its databases in step. OSPF lets each router do so only with a designated router and its backup. How many pairs are saved?

:::step{why="All pairs: n(n − 1)/2."}
$10 \cdot 9 / 2 = 45$.
:::

:::step{why="9 pairs with the designated router, 8 more with the backup: 2n − 3."}
$9 + 8 = 17$.
:::

:::answer
$45 - 17 =$ **28**. Check: with 3 routers both counts give 3, and nothing is saved.
:::

:::machine{#fig-lan spec="cn-09-lan" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-15" view="row" title="What is wrong about OSPF?" tests="ex-which,fig-levels" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-9" view="row" title="RIP and OSPF: four statements" tests="fig-inside,trick-carriers" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-23" view="row" title="Which method does each use?" tests="fig-inside,ex-which" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q01" view="row" title="Which statements are true?" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q02" view="row" title="When does the route expire?" depth="quick"}
:::

## Between networks: the path in BGP

OSPF ends at the border of a company. What do two companies tell each other there?

**Picture it:** a parcel firm asks its partner: “can you deliver to Osaka?” The answer “yes, cost 7” says nothing. Seven what? But “yes, by Tokyo Post and Osaka Post” says a lot.

If your own name is on the list, the offer is nonsense. If a firm on it is one you do not trust, you can refuse.

So there is no common cost between companies. BGP announces a block of addresses with the **list of ASes** on the way to it.

:::machine{#fig-paths spec="cn-09-paths" depth="quick"}
:::

**Rule:** an AS puts its own name in front of the path before it tells a neighbour AS. It does not use a path that already holds its own name.

Compare it with [counting to infinity](lesson:count-to-infinity). There the words “through you” were missing. In BGP they stand in every message.

::::example{#ex-prepend level="easy" title="What does C hear?" depth="quick"}
AS A owns a block. The networks stand in a line A – B – C – D. What path does D get, and what if C offers that block back to B?

:::step{why="Each AS puts its name in front."}
B hears “A”, C hears “B A”, D hears “C B A”.
:::

:::step{why="B finds B in the path."}
B does not use “C B A”.
:::

:::answer
D gets **C B A**. B refuses it, so no loop can form this way.
:::
::::

**Spot it:** “AS path”, “inter-domain”, or how BGP avoids loops.

:::trick{#trick-own-name title="Look for your own name" depth="quick"}
To see whether an AS may use an offered path, look for its own name in the list. Found: refused. Not found: allowed, and then policy decides.

- **Works when:** the question is about loops between ASes.
- **Fails when:** it asks which path is **chosen**. The shortest list need not win: local preference is compared first.
- **Example:** B is offered “C B A”: refused.
:::

::::example{#ex-own-name view="row" level="easy" title="A triangle of networks" adds="the check works where split horizon fails" depth="quick"}
P, Q and R are linked in a triangle. P announces its block. R tells Q the path “R P”. May Q use it? May P use “Q P”?

:::step{why="Look for the own name."}
Q is not in “R P”. P is in “Q P”.
:::

:::answer
**Q may, P may not.** Q keeps its shorter path “P”.
:::

:::machine{#fig-ex-own-name spec="cn-09-ex-own-name" depth="quick"}
:::
::::

::::example{#ex-as-ring view="row" level="medium" title="Two ways round" adds="without policy, the shorter list wins" depth="quick"}
Five networks in a ring A, B, C, D, E. A announces a block. With no special policy, which path does D use?

:::step{why="D is offered “C B A” and “E A”."}
Three names against two.
:::

:::answer
**E A.**
:::

:::machine{#fig-ex-as-ring spec="cn-09-ex-as-ring" depth="quick"}
:::
::::

::::example{#ex-policy view="row" level="gate" title="The longer path wins" adds="local preference comes before length" depth="quick"}
AS 5 is offered “7 9” and “3 4 9” for one block. AS 3 pays AS 5 for service, so AS 5 gives its paths a higher local preference. What does AS 5 announce, and may AS 4 use it?

:::step{why="Preference is compared before the number of names."}
AS 5 uses “3 4 9”.
:::

:::step{why="It puts its own name in front."}
It announces “5 3 4 9”.
:::

:::answer
**5 3 4 9.** AS 4 finds itself in it and refuses.
:::
::::

:::practice{id="nx-cn-09-07-q03" view="row" title="Who may use this path?" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q04" view="row" title="Statements about BGP" depth="quick"}
:::

## Why routing is split into levels

Paths between companies are settled. One trouble is left, and it is plain size, even inside one company.

**Picture it:** the Pune office again. If it had a row for every street in India, somebody would search for minutes. With one row for each other city the list is short, and a new street in Delhi does not bother Pune at all.

- One flat map would be too large to store, to flood and to compute.
- So a router knows its **own area** in full and every other area as **one row**.

:::machine{#fig-levels spec="cn-09-levels" depth="quick"}
:::

**Rule:** with $a$ areas of $m$ networks each, $\text{rows} = m + (a - 1)$ in place of $a \cdot m$.

Read it: the $m$ networks of your own area one by one, and one row for each of the $a - 1$ others. Few large areas make $m$ long, many small ones make $a$ long. The best lies between.

The same idea works twice: OSPF splits an AS into areas around a **backbone area**, and BGP sees a whole AS as one name.

::::example{#ex-levels level="easy" title="Twelve networks" depth="quick"}
12 networks in 3 areas of 4. How many rows does a router need with and without areas?

:::step{why="Flat: one row for each network."}
12.
:::

:::step{why="Own area in full, two other areas."}
$4 + 2$.
:::

:::answer
**6** in place of 12. Check: one area of 12 would give $12 + 0$. The price: a path into another area may be longer than the best one.
:::
::::

**Spot it:** “hierarchical routing”, areas or regions, and “how many entries does the table have”.

:::trick{#trick-equal-parts title="Make both parts equal" depth="quick"}
For $n$ networks the rows are $n/a + a - 1$. The sum is smallest when both parts are equal: $a = \sqrt{n}$.

- **Works when:** all areas have the same size and there are two levels.
- **Fails when:** $\sqrt{n}$ is not a whole number. Then try the divisors on both sides of it.
- **Example:** 100 networks: 10 areas of 10 give 19 rows.
:::

::::example{#ex-two-areas view="row" level="easy" title="Two areas of five" adds="do not count your own area twice" depth="quick"}
10 networks in 2 equal areas. How many rows?

:::step{why="Five of the own area, one for the other."}
$5 + (2 - 1)$.
:::

:::answer
**6**, not 7: the own area has no row of its own.
:::

:::machine{#fig-ex-two-areas spec="cn-09-ex-two-areas" depth="quick"}
:::
::::

::::example{#ex-three-levels view="row" level="medium" title="Three levels" adds="each level adds its size minus one" depth="quick"}
100 networks: 5 regions, each with 5 areas, each with 4 networks. How many rows does a router need?

:::step{why="Own area in full."}
4.
:::

:::step{why="The other areas of its region, then the other regions."}
$(5 - 1) + (5 - 1)$.
:::

:::answer
$4 + 4 + 4 =$ **12**.
:::
::::

::::example{#ex-best-areas view="row" level="gate" title="The best number of areas" adds="when the root is not a whole number, try both sides" depth="quick"}
12 networks are split into equal areas. Which numbers of areas give the smallest table?

:::step{why="The root of 12 lies between 3 and 4. Both divide 12."}
3 areas: $4 + 2 = 6$. 4 areas: $3 + 3 = 6$.
:::

:::step{why="Farther away it grows."}
2 areas: $6 + 1 = 7$. 6 areas: $2 + 5 = 7$.
:::

:::answer
**3 or 4 areas**, 6 rows. Check: $2\sqrt{12} - 1 \approx 5.9$, and 6 is the first whole number above it.
:::

:::machine{#fig-best-areas spec="cn-09-best-areas" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-07-q05" view="row" title="Rows with areas" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- RIP: distance vector, hops up to 15, UDP 520, every 30 s.
- OSPF: link state, Dijkstra, directly on IP (89), areas.
- BGP: path vector between ASes, TCP 179, policy first.
- An AS refuses a path with its own name in it.
- $a$ areas of $m$ networks: $m + a - 1$ rows.
:::

Now play [the whole story](lesson:forwarding-and-routing) once more. You can explain every step of it.
