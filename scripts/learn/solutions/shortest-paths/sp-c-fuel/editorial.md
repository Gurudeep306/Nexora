## Intuition
Two trips that reach the same town can still be different: one arrives with a full tank, the other empty. So the state is (town, litres in the tank). From a state you can do two things: buy one litre here (cost pᵢ, litres + 1) or drive a road of length w (cost 0, litres − w, only if you have w). Now it is a shortest path over at most 100 × 101 states, with non-negative costs: Dijkstra.

## Approach
`d[town][fuel]`, start `d[1][0] = 0`. Pop the cheapest state (u, f). If u = n, that cost is the answer. Otherwise relax:
- (u, f + 1) with cost + p_u, if f < C;
- (v, f − w) with the same cost, for every road u–v of length w ≤ f.

If the heap empties, print -1.

## Why it works
Every plan of buying and driving is a path in this state graph with the same total cost, and every path is a valid plan. Buying one litre at a time is enough, because buying k litres equals k single purchases in a row. Costs are non-negative, so the first time any (n, f) state is popped, its cost is optimal.

## Complexity
$O(S \log S)$ with $S = n(C+1) + m(C+1)$ edges in the state graph, about 10⁵ here.

## Pitfalls
- Greedy "fill up in the cheapest town": a cheap town far away may not be reachable without buying first.
- Letting the tank go above C.
- Forgetting that you may arrive at n with fuel left: any f counts.
