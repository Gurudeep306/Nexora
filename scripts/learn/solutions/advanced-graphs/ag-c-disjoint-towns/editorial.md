## Intuition
Flow limits arcs, not stations. To limit a town, split it in two: an "in" node and an "out" node joined by one arc of capacity 1. Every road enters a town's in node and leaves from its out node, so at most one escort passes each town.

## Approach
Town v becomes nodes 2v (in) and 2v + 1 (out) with arc capacity 1, except towns 1 and n, which get a large capacity. Each road u–v adds out(u) → in(v) and out(v) → in(u) with capacity 1. Run Dinic from out(1) to in(n).

## Why it works
A unit of flow through town v must cross its in → out arc, which holds one unit, so unit routes share no middle town; road arcs have capacity 1, so they share no road either. Any set of town-disjoint trips is such a flow. By max-flow min-cut, this is also the fewest towns that must be removed to separate 1 from n (when they share no road).

## Complexity
About 2n nodes and 2n + 2m arcs: Dinic runs in well under a second.

## Pitfalls
- Forgetting to split: then two escorts may cross in the same town.
- A direct road 1–n is used by one escort only (its capacity is 1).
