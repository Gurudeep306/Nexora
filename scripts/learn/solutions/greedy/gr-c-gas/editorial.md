## Intuition
Let dᵢ = gᵢ − cᵢ, the fuel gained over station i and the road after it. Drive from a start; if the tank goes negative after station i, then no station from the start up to i can be a start either (they would arrive at i with even less fuel). Restart at i + 1.

## Approach
One pass with `tank`, `total` and `start = 0`. Add dᵢ to both; if `tank < 0`, set `start = i + 1, tank = 0`. At the end, if `total < 0` print −1, else print `start`.

## Why it works
1. If Σd < 0, one lap needs more fuel than exists: no start.
2. If the tank first goes negative at i when starting from s, any s′ in (s, i] arrives at i with less fuel (it skips a prefix with non-negative sum), so it fails too. So every station before the final `start` is ruled out, which also makes `start` the **smallest** valid one.
3. If Σd ≥ 0, the final start works: from it to the end the tank never dips, and it carries enough to cover the earlier stretches, whose sums total at least −(fuel carried).

## Complexity
$O(n)$ time, $O(1)$ space.

## Pitfalls
- Sums reach 2·10¹⁴: 64-bit.
- When several starts work, the scan's start is the smallest, as asked.
