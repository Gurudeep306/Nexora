## Intuition
Do not decide at each station whether to stop. Drive as far as the fuel allows, remembering every station passed. Only when you would run dry, pretend you stopped at the **richest** station you passed. That is the one stop that helps most.

## Approach
Max-heap of fuel amounts. `fuel = F` (it is also the farthest point reachable). While `fuel < target`: push every station with position ≤ fuel; if the heap is empty print −1; else add the largest to `fuel` and count a stop.

## Why it works
After k stops, the reachable distance is F plus the k chosen amounts, and every station passed is a candidate. Exchange: any plan with k stops reaching at least as far could replace its stops with the k largest amounts among stations reachable in order, and the greedy picks exactly the largest one available each time, so it reaches at least as far after every number of stops. The first k at which it reaches the target is minimal.

## Complexity
$O(n \log n)$.

## Pitfalls
- Arriving with exactly 0 litres at a station or at the target is fine (`≤`).
- Fuel totals reach about 2·10¹⁴: 64-bit.
