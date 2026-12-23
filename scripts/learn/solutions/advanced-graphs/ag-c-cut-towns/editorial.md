## Intuition
Guarding a town costs w_v, so it is a cut on towns rather than roads. Split each town into in and out joined by an arc of capacity w_v; roads get infinite capacity so that cutting a road is never an option. The min cut then picks towns only.

## Approach
If towns 1 and n share a road, print −1. Otherwise, town v becomes in(v) → out(v) with capacity w_v (infinite for 1 and n), each road u–v adds out(u) → in(v) and out(v) → in(u) with infinite capacity, and the answer is the max flow from out(1) to in(n).

## Why it works
A finite cut can only use in → out arcs of middle towns, and removing exactly those towns blocks every route; any set of guarded towns blocks every route, so it is a cut of the same cost. Max-flow min-cut gives the cheapest.

## Complexity
About 2n nodes and 2n + 2m arcs: instant.

## Pitfalls
- "Infinite" must be larger than any finite cut (more than 300 · 10⁶) but must not overflow when added up: 10¹⁵ is safe in 64 bits.
- Check the direct road 1–n first; then no finite cut exists.
