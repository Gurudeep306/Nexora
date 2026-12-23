## Intuition
Keys are small whole numbers, so counting sort can place every record directly. To keep records with equal keys in input order, each key needs its block of output positions, filled from left to right in input order.

## Approach
Count the keys. Turn counts into **start** positions with a running sum: start[v] = number of keys smaller than v. Then walk the records in input order and put record i at start[a[i]], increasing start[a[i]] afterwards.

For keys 3 1 3 0 1: start positions are 0 for key 0, 1 for key 1, 3 for key 3. Placing gives records 4, 2, 5, 1, 3.

## Why it works
Records with key v occupy exactly positions start[v] … start[v] + cnt[v] − 1, after all smaller keys. Filling that block in input order keeps equal keys in their original order, so the sort is stable. (The lesson's version uses end positions and walks from the right; it is the same idea mirrored.)

## Complexity
O(n + K) time and memory, with K = 10⁶ + 1 possible keys.

## Pitfalls
- Running sums must be exclusive (start positions) when placing left to right, or inclusive (end positions) when placing right to left; mixing them breaks stability.
- Print 1-based record numbers.
