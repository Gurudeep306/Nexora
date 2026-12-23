# Computer Networks, routing: outline, derivations and figures

The design of the routing part. The shared course structure (folder, chapter number, benchmark) belongs to the
course base; this page fits into it and does not replace it. Every number below is worked out by
`content/gate-notes/_checks/cn/routing_pyqs.py` or `tests/routing-engine.test.js`.

**Syllabus line:** "Routing protocols: shortest path, flooding, distance vector and link state routing."
**Past questions:** 16 in the bank under `cn/routing`. RIP, OSPF and BGP are taught because questions name them.
**Left to other parts:** longest prefix match and masks (IP addressing), spanning tree (Ethernet).

## Lessons

| # | Slug | Goal | PYQs |
|---|---|---|---|
| 1 | `forwarding-and-routing` | Say who fills a table and who reads it; follow a packet hop by hop | none; `cse-2020-cs-15` belongs to IP, link it |
| 2 | `shortest-path-routing` | Run Dijkstra, build the forwarding table, find links that carry nothing | `cse-2010-cs-54` `cse-2010-cs-55` |
| 3 | `flooding` | Count the copies, with and without a memory | none |
| 4 | `distance-vector` | Do one update, do one round, say when it ends | `cse-2021-2-cs-45` `it-2007-cs-60` `it-2005-cs-85-1` `cse-2011-cs-52` |
| 5 | `count-to-infinity` | Follow bad news round by round; say what split horizon cures and what it does not | `cse-2022-cs-47` `cse-2011-cs-53` `it-2005-cs-29` `it-2005-cs-85-2` |
| 6 | `link-state` | From own links to the same map to a table; compare the two methods | `cse-2025-2-cs-7` `cse-2014-1-cs-23` `it-2008-it-67` |
| 7 | `rip-ospf-bgp` | Match protocol, method, carrier and scope | `cse-2023-cs-15` `cse-2017-2-cs-9` `cse-2014-2-cs-23` |

## Kinds of question in each lesson

| Lesson | Category | Figure (`network/routing/pictures.ts`) |
|---|---|---|
| 1 | Who does what: routing fills, forwarding looks up | `journey`, scenes 1 and 2 |
| 1 | Follow a packet through the tables; spot a loop | `forward` |
| 2 | Dijkstra step by step | `dijkstra`, the reader's own network |
| 2 | Which links are never used? | `idle` |
| 3 | How many copies, each router forwarding once? | `flood`, Remembered |
| 3 | How many copies with a hop limit only? | `flood`, Hop limit only |
| 4 | One update at one router | `update` |
| 4 | Rounds until the tables are stable | `rounds` |
| 4 | A cost falls: good news | to build: `change`, two rounds beside `loss` |
| 5 | A link breaks: the count | `loss`, Everything |
| 5 | Who speaks first? | to build: `race`, both orders on P – Q – R |
| 5 | Split horizon and poison reverse, and the triangle they fail on | `loss`, the other two rules |
| 6 | What is in a link-state packet, and where does it go? | `map` |
| 6 | Distance vector or link state? | to build: the same change under both, messages counted |
| 7 | RIP and OSPF facts | to build: `inside`, a message opened down to its carrier |
| 7 | Between networks: BGP and its path | to build: `paths`, a prefix announced from AS to AS, a loop refused |

## The main animation

`journey` is one run on one network, to pause and step through: **1 Learn** (tables fill), **2 Deliver** (a packet uses
them), **3 Break** (a link is lost and the routers mislead each other), **4 Draw a map** (link-state packets spread),
**5 Plan** (Dijkstra on the map). The network never moves; only the table beside it changes. Its scenes are the small
figures themselves, so the course's final animation can take them one by one: `roundSteps`, `forwardSteps`,
`lossSteps`, `mapSteps`, `dijkstraSteps`, each a function from a network to a list of steps.

## Derivations

1. **Bellman-Ford equation.** A path from x to y starts with one link, to some neighbour v. The best path that starts
   with v costs c(x, v) + D_v(y), so D_x(y) = min over v of c(x, v) + D_v(y).
2. **Why Dijkstra may close the cheapest open router u.** Any other way to u leaves the closed set through some open
   router w, which already costs at least as much as u. With no negative cost, the rest of the way cannot help.
3. **A link a–b is never used exactly when a cheaper way joins a and b.** If so, every path over the link can swap it for
   the cheaper way. If not, the link itself is a best path from a to b. So test the two ends only, not all pairs. At a
   tie the link can be used.
4. **Copies in one flood, each router forwarding once: 2E − N + 1.** The source sends on all its links, every other router
   on all but the one the packet came on. The degrees add up to 2E; subtract 1 for each of the N − 1 others. Every
   router floods its own packet in link state: N(2E − N + 1).
5. **Rounds.** A round lets news travel one link further. A router starts with its own links, so a best path of h links is
   known after h − 1 rounds: at most N − 2 rounds of change, and one more that changes nothing.
6. **The count.** With link costs 1 and the destination gone, cost after round k = the smallest over walks of k links of
   (k + the old cost at the walk's end). In `it-2005-cs-85-2` the smallest old cost is 1, so F says k + 1: **101** after 100 rounds.
7. **One half.** On P – Q – R the loop needs P to speak before Q. Both send at the same average rate, so each is first
   with probability 1/2 (`cse-2022-cs-47`).
8. **Why a designated router.** n routers on one LAN would keep n(n − 1)/2 adjacencies. With a designated router and a
   backup it is (n − 1) + (n − 2) = 2n − 3.

## Traps

- One update uses only link costs and the vectors just received. The router's **old** table plays no part.
- In a round everybody uses the vectors from **before** the round. Do not use a value written in the same round.
- Two conventions after a break: a question may say the end of the link writes ∞ (`cse-2011-cs-53`), while a router that
  remembers its neighbours' vectors may at once switch to a false route. The figure does the second and says so.
- Split horizon stops loops of two routers. On the triangle A, B, C with D behind C it still counts.
- "In link state the algorithm runs at one node" is false: it runs at every node.
- OSPF is not inter-domain, and its messages are carried directly by IP, not by TCP or UDP. RIP uses UDP, BGP uses TCP.

## Facts and their sources

- RIP: UDP port 520, updates every 30 s, a route expires after 180 s, 16 means infinite, at most 15 hops, 25 routes a
  message ([RFC 2453](https://www.rfc-editor.org/rfc/rfc2453.txt)).
- OSPF: identical database, a shortest path tree with the router itself as root, areas joined by a backbone, a designated
  router to save adjacencies ([RFC 2328](https://datatracker.ietf.org/doc/html/rfc2328)).
- BGP: TCP port 179, the whole table once and then only changes, AS_PATH names the networks passed
  ([RFC 4271](https://datatracker.ietf.org/doc/html/rfc4271)).
- **Still to check at the source** before a lesson states them: OSPF's IP protocol number, its refresh time, and the exact
  loop rule for AS_PATH. The copies read so far were cut short.
- For wording and order only, never copied: Kurose and Ross, *Computer Networking*, chapter 5; Tanenbaum and Wetherall,
  *Computer Networks*, chapter 5; Peterson and Davie, *Computer Networks: A Systems Approach*, chapters 3 and 4.

## What the bank needs

The stored solutions of all 16 questions are filler: subnetting formulas under Dijkstra questions, two labelled SQL or
aptitude, options called wrong without a reason. Each needs a real solution and trick, in `src/gate/solutions/`.
