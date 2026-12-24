# Computer Networks, routing: outline, derivations and figures

The design of the routing part. The shared course structure (folder, chapter number, benchmark) belongs to the
course base; this page fits into it and does not replace it. Every number below is worked out by
`content/gate-notes/_checks/cn/ch08_*.py` or `tests/network-routing.test.js`.

**Syllabus line:** "Routing protocols: shortest path, flooding, distance vector and link state routing."
**Past questions:** 16 in the bank under `cn/routing`. RIP, OSPF and BGP are taught because questions name them.
**Left to other parts:** longest prefix match and masks (IP addressing), spanning tree (Ethernet).

The seven lessons and their categories are in `docs/gate/cn/OUTLINE.md`, chapter 8.

## Where things are

| What | Where |
|---|---|
| Rules (no drawing) | `client/src/motion/network/rules/routing.ts` |
| Steps of the figures | `client/src/motion/network/routing/` (`paths.ts`: the whole map; `vectors.ts`: vectors, messages, levels) |
| Views | `client/src/motion/network/views/routing.ts` |
| Figure files | `content/gate-notes/cn/machines/cn-08-*.json` |
| Proofs | `content/gate-notes/_checks/cn/ch08_*.py`, `_lib_routing.py`; `tests/network-routing.test.js` compares it with the rules |

## The main animation

`cn-08-routing` is five acts in the course's network, shown whole in lesson 1: **Fill the tables** (`act-learn`), **Deliver a
packet** (`act-deliver`), **Lose a link** (`act-break`), **Draw the map** (`act-map`), **Plan on the map** (`act-plan`). Home, R1, R2, R3 and the server's network keep the
same costs in all five, so the way found in act 1 is the one the packet takes in act 2 and Dijkstra finds again in act 5.
The finale can take any act alone.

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

9. **Smallest table.** With a·m = n fixed, (√m − √a)² ≥ 0 gives m + a ≥ 2√n, equal at a = m = √n (`best` view).

The ledger with the figure and the worked example of each formula is `docs/gate/cn/formulas/08.json`.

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
- OSPF is IP protocol 89 and refreshes its link states every 30 minutes; BGP refuses a route whose AS_PATH holds the own AS
  number (RFC 2328, RFC 4271 section 9.1.2).
- For wording and order only, never copied: Kurose and Ross, *Computer Networking*, chapter 5; Tanenbaum and Wetherall,
  *Computer Networks*, chapter 5; Peterson and Davie, *Computer Networks: A Systems Approach*, chapters 3 and 4.
