## Intuition
Give every road capacity 1 in each direction. A flow of k from town 1 to town n splits into k trips that never share a road, and any k such trips give a flow of k. So the answer is the maximum flow (Menger's theorem).

## Approach
Add each two-way road u–v as one arc pair with capacity 1 both ways (add(u, v, 1, 1)). Run Dinic from 1 to n and print the flow.

## Why it works
Each unit of flow follows a route from 1 to n; a road carries at most one unit in total, because sending one unit back along it simply cancels the first. So unit routes use different roads. Conversely k road-disjoint trips push k units.

## Complexity
Dinic on unit capacities: $O(E \sqrt{E})$, instant at these sizes.

## Pitfalls
- Adding two separate arc pairs for one two-way road lets it carry 2 units: one pair with capacity 1 both ways is right.
- Trips may share towns; only roads are limited here.
