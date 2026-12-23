## Intuition
Let `cost[j]` be the least total cost to reach stone j. The last jump into j came from j − 1 or j − 2, so `cost[j]` is the cheaper of the two ways in.

## Approach
`cost[0] = 0`, `cost[1] = |h1 − h0|`, and for j ≥ 2:
`cost[j] = min(cost[j − 1] + |h[j] − h[j − 1]|, cost[j − 2] + |h[j] − h[j − 2]|)`. Print `cost[n − 1]`.

10 30 40 20: cost = 0, 20, 30, 30.

## Why it works
A cheapest route to j ends with one jump; before it, the route must be a cheapest route to where the jump started, or a cheaper one could replace it. So the minimum over the two last jumps is exact, and stones are filled left to right, inputs first.

## Complexity
$O(n)$ time, $O(n)$ memory (two values would do).

## Pitfalls
- Jumping only to the lower neighbour is greedy and wrong: 30 10 60 10 60 50 shows it.
- n = 1: the frog is already there, cost 0.
