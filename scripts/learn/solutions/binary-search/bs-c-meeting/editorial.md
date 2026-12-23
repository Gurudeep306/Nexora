## Intuition
In time T person i can reach any point of [xᵢ − vᵢT, xᵢ + vᵢT]. Everyone can meet if these intervals share a point, which happens when the largest left end is at most the smallest right end. More time only widens every interval, so bisect T.

## Approach
lo = 0, hi = 2·10⁹ (enough for the two farthest people at the slowest speed). Repeat 100 times: mid = (lo + hi) / 2; L = max(xᵢ − vᵢ·mid), R = min(xᵢ + vᵢ·mid). If L ≤ R, time mid is enough: hi = mid. Otherwise lo = mid. Print hi with 6 decimals.

For people at −1 and 1, both with speed 1, they meet at 0 after 1 second.

## Why it works
Intervals on a line share a point exactly when max(left ends) ≤ min(right ends). Each interval grows with T, so once they share a point they always will: the good times form a suffix, and bisection homes in on its start. Invariant: hi is enough, lo is not (or is 0).

## Complexity
O(100 · n), O(n) memory.

## Pitfalls
- Printing hi (a time that works) rather than lo is the safe choice; after 100 steps they agree to far more than 6 decimals.
- vᵢ·mid reaches 2·10¹⁸: compute in doubles, not 64-bit integers.
