---
id: forwarding
subject: cn
chapter: ip-addressing
title: Longest prefix match
order: 4
prerequisites: [cidr]
pyq_topics: [cn/ip]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch06_lessons.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (cn/ip); every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 1812, section 5.2 (forwarding), RFC 4632, and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-23"
---

A router looks at one thing, the destination address, and at one table. Several rows may match. After this lesson you can say for
any address and any table where the packet goes, and how many addresses each row really serves.

Scope: **GATE 2027** (CIDR and routing). Asked in 2023, 2024 and 2025.

## Every router decides again

The packet does not carry its way. Each router looks up the address, finds the **next hop**, and forgets the packet.

:::machine{#fig-hops spec="cn-06-hops" depth="quick"}
:::

No row names the web server itself. A row for its **network** is enough, and the last router delivers to the host.

## Which way out?

**Spot it:** a table with prefixes or masks and interfaces, and one destination address.

A row matches when **address AND mask** gives the network of the row. If several match, the **longest prefix** wins: it says the
most about this address.

:::machine{#fig-route spec="cn-06-route" depth="quick"}
:::

**Rule:** the longest match wins, wherever it stands in the table. The default route is /0: it matches everything and wins only
when nothing else does.

::::example{#ex-route level="medium" title="Four rows with masks" depth="quick"}
A packet for 172.16.40.77 arrives. Where does it go?

| Network | Mask | Out |
|---|---|---|
| 172.16.0.0 | 255.255.0.0 | e0 |
| 172.16.32.0 | 255.255.224.0 | e1 |
| 172.16.40.0 | 255.255.255.0 | e2 |
| 172.16.40.32 | 255.255.255.224 | e3 |

:::step{why="Longest first: /27 has the step 32."}
The last row holds .32 to .63. 77 is not among them.
:::

:::step{why="Then /24."}
172.16.40.0 to .255 holds it. Stop here.
:::

:::answer
**e2.** The first two rows match as well, but they are shorter.
:::
::::

:::machine{#fig-forward-task spec="cn-06-forward-task" depth="quick"}
:::

:::trick{#trick-longest-first title="Longest first, then stop" depth="quick"}
Read the rows from the longest prefix to the shortest. The first one that holds the address is the answer.

- **Works when:** there is one address, or a few.
- **Fails when:** you go by the order of the table. The first row that matches may be a short one.
- **Example:** /16, /19, /24, /27: test /27, then /24. If that holds, forget the other two.
:::

:::trick{#trick-row-range title="Turn the row into a range" depth="quick"}
Only one octet of a mask is neither 255 nor 0. Write that octet of the row as a range, from its start to start + step − 1, and look whether your number is inside.

- **Works when:** the octets before it agree.
- **Fails when:** you forget to compare those. One different octet and the row is out.
- **Example:** 172.16.32.0 with 255.255.224.0: 32 to 63 in the third octet.
:::

::::example{#ex-route-order view="row" level="easy" title="The first row is not special" adds="order in the table means nothing" depth="quick"}
Rows: 10.0.0.0/8 → R1, 10.4.0.0/16 → R2, 10.4.6.0/23 → R3, default → R4. Where does 10.4.7.9 go?

:::step{why="/23 from 6 holds the values 6 and 7."}
The third row matches.
:::

:::answer
**R3.** All four rows match, and /23 is the longest.
:::

:::machine{#fig-ex-route-order spec="cn-06-ex-route-order" depth="quick"}
:::
::::

::::example{#ex-route-none view="row" level="medium" title="No row matches" adds="without a default route the packet is dropped" depth="quick"}
Rows: 198.51.100.0/24 → R1 and 198.51.96.0/22 → R2. Where does 198.51.101.5 go?

:::step{why="/24 holds only 100. /22 from 96 holds 96 to 99."}
101 is in neither.
:::

:::answer
**Nowhere.** The router drops it and tells the sender: network unreachable.
:::

:::machine{#fig-ex-route-none spec="cn-06-ex-route-none" depth="quick"}
:::
::::

::::example{#ex-route-near view="row" level="gate" title="The nearest number loses" adds="a row can look closer and still not hold the address" depth="quick"}
Rows: 10.1.0.0/16 → A, 10.1.64.0/18 → B, 10.1.96.0/19 → C. Where does 10.1.95.1 go?

:::step{why="/19 has the step 32: 96 to 127."}
95 is just before it.
:::

:::step{why="/18 has the step 64: 64 to 127."}
95 is inside.
:::

:::answer
**B.** The number 96 is closest to 95, but a prefix is a range, not a distance.
:::

:::machine{#fig-ex-route-near spec="cn-06-ex-route-near" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-30" view="row" title="Five rows, one of them the default" tests="fig-route,trick-longest-first" depth="quick"}
:::
:::pyq{id="cse-2023-cs-55" view="row" title="Which interface ID?" tests="ex-route,trick-row-range" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-41" view="row" title="Four packets to match" tests="trick-row-range" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-26" view="row" title="Prefixes inside the second octet" tests="trick-row-range" depth="quick"}
:::
:::pyq{id="it-2006-cs-63" view="row" title="Just outside the longest row" tests="ex-route" depth="quick"}
:::
:::pyq{id="cse-2004-cs-55" view="row" title="A row for a single host" tests="trick-longest-first" depth="quick"}
:::
:::practice{id="nx-cn-06-04-q01" view="row" title="Which next hop?" depth="quick"}
:::
:::practice{id="nx-cn-06-04-q02" view="row" title="Who goes to the default?" depth="quick"}
:::
:::practice{id="nx-cn-06-04-q03" view="row" title="A new row in the table" depth="quick"}
:::

## How many addresses go this way?

**Spot it:** “how many addresses are forwarded to R1?”, or packets to several hosts and one next hop to count.

A longer prefix cuts a hole into the block around it. Look at the bars from above: only the topmost counts.

:::machine{#fig-owns spec="cn-06-owns" depth="quick"}
:::

:::theorem{#rule-owns name="What a route really serves"}
Its own block minus the blocks **directly** inside it. What lies inside those is already taken away with them.
:::

::::example{#ex-owns level="medium" title="100 packets to each of four hosts" depth="quick"}
Rows: 198.51.100.0/22 → R1, 198.51.100.0/23 → R2, 198.51.103.0/25 → R3. 100 packets each go to 198.51.100.9, 101.200, 102.1 and
103.130. How many leave to R1?

:::step{why="/23 from 100 holds 100 and 101."}
The first two go to R2.
:::

:::step{why="/25 from 103.0 holds 103.0 to 103.127."}
103.130 is not in it, and 102.1 is in no longer row.
:::

:::answer
The last two go to R1: **200 packets**.
:::
::::

:::trick{#trick-cut-line title="Cut the line at every border" depth="quick"}
Write the starts and ends of all blocks as one line of numbers. Each piece between two borders has one owner: its longest row. Then sort the hosts into the pieces.

- **Works when:** there are many hosts, or you must count addresses.
- **Fails when:** there is a single address. Then testing the rows is quicker.
- **Example:** /24, .128/25, .192/26: 0 to 127, 128 to 191, 192 to 255 have three owners.
:::

::::example{#ex-owns-hole view="row" level="easy" title="A block with a hole" adds="the longer route takes its part away" depth="quick"}
198.51.100.0/24 → R1 and 198.51.100.64/26 → R2. How many addresses go to R1?

:::step{why="/24 has 256, /26 has 64."}
256 − 64.
:::

:::answer
**192**, in two parts: 0 to 63 and 128 to 255.
:::

:::machine{#fig-ex-owns-hole spec="cn-06-ex-owns-hole" depth="quick"}
:::
::::

::::example{#ex-owns-all view="row" level="medium" title="A route that serves nobody" adds="a route can be covered completely" depth="quick"}
198.51.100.0/24 → R1, 198.51.100.0/25 → R2, 198.51.100.128/25 → R3. How many addresses go to R1?

:::step{why="The two halves together are the whole."}
256 − 128 − 128.
:::

:::answer
**0.** R1 is used only when one of the longer rows is gone.
:::

:::machine{#fig-ex-owns-all spec="cn-06-ex-owns-all" depth="quick"}
:::
::::

::::example{#ex-owns-nested view="row" level="gate" title="A block in a block in a block" adds="take away only the next layer" depth="quick"}
198.51.100.0/22 → R1, 198.51.101.0/24 → R2, 198.51.101.0/26 → R3. How many go to R1, R2 and R3?

:::step{why="The /26 lies inside the /24, so it is already gone from R1."}
R1: 1024 − 256 = 768.
:::

:::step{why="The /24 loses the /26."}
R2: 256 − 64 = 192.
:::

:::answer
**768, 192 and 64.** Together 1024 again: a good check.
:::
::::

:::pyq{id="cse-2024-1-cs-48" view="row" title="Packets through R2" tests="fig-owns,trick-cut-line" depth="quick"}
:::
:::practice{id="nx-cn-06-04-q04" view="row" title="Addresses behind R1" depth="quick"}
:::
:::practice{id="nx-cn-06-04-q05" view="row" title="Packets to six hosts" depth="quick"}
:::

:::proof{#why-longest of="the longest matching prefix is unique" depth="deep"}
Two blocks are nested or apart. Suppose $/p$ and $/q$ with $p \le q$ share an address $x$. The front of $p$ bits of $x$ is the front
of both. So every address of the $/q$ block begins with these $p$ bits and lies in the $/p$ block.

So all matching rows are nested in each other, like boxes. Among nested boxes there is exactly one smallest, and two different
rows of the same length can never both match.
:::

:::summary{#summary title="On one screen" depth="quick"}
- A router reads only the destination address, and decides alone.
- Match: address AND mask = network of the row.
- Several matches: the longest prefix wins, in any order of rows.
- Default is /0. No match and no default: dropped.
- Quick: test the longest row first and stop at the first match.
- A route serves its block minus the blocks directly inside it.
:::

Next: [how an address is given out](lesson:address-assignment), from the registry down to one laptop.
