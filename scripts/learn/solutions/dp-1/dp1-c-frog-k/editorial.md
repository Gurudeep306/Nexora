## Intuition
The same state as the two-jump frog, `cost[j]` = least cost to reach stone j, but now the last jump may come from any of the k stones before j.

## Approach
`cost[0] = 0`. For j = 1 … n − 1: `cost[j] = min over i in [max(0, j − k), j − 1] of cost[i] + |h[j] − h[i]|`. Print `cost[n − 1]`.

h = 10 30 40 50 20, k = 3: cost = 0, 20, 30, 40, 30.

## Why it works
A cheapest route to j has a last jump from some i within k stones; the part before must be a cheapest route to i. Taking the minimum over all k possible i covers every route, and all of them are to the left, so already final.

## Complexity
$O(n \cdot k)$ time, $O(n)$ memory. With n = $10^5$ and k = 100 that is $10^7$ steps: fine in compiled languages.

## Pitfalls
- Clamp the window at stone 0: `max(0, j − k)`.
- k ≥ n just means every earlier stone is allowed.
