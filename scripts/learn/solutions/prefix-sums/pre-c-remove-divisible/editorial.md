## Intuition
If the total leaves remainder r mod p, removing a stretch with sum ≡ r leaves a multiple of p. A stretch (i, j] has sum ≡ r when P[i] ≡ P[j] − r. To make it **short**, pair each j with the **latest** such i.

## Approach
1. r = total mod p. If r = 0, print 0.
2. Walk j with cur = P[j] mod p, storing `last[remainder] = position` (overwritten each time, so it keeps the latest), starting with last[0] = −1.
3. At each j look up want = (cur − r) mod p; if present, best = min(best, j − last[want]). Then set last[cur] = j.
4. Removing the whole array is not allowed: if best = n, print −1.

For 3 1 4 2 with p = 6: total 10, r = 4. Prefix remainders 3, 4, 2, 4. At j = 2 (cur = 2) want = 4 at j = 1: remove [4], length 1.

## Why it works
For each right end j, the shortest valid stretch uses the largest i < j with the right remainder, and `last` always holds the largest seen. Taking the minimum over all j covers every stretch.

## Complexity
O(n) expected with a hash map, O(n) memory.

## Pitfalls
- Keep the latest position, not the first (the opposite of "longest" problems).
- (cur − r) can be negative: normalise mod p.
- Totals reach 2·10¹⁴: reduce mod p as you go or use 64-bit.
