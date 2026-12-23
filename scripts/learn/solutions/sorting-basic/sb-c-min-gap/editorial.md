## Intuition
Checking all pairs is O(n²). After sorting, if some value z lies between x and y, then z is closer to each of them than they are to each other. So the closest pair is always two neighbours in sorted order.

## Approach
Sort, then return the smallest a[i] − a[i − 1].

For 15 3 9 22 11: sorted 3 9 11 15 22, gaps 6 2 4 7, answer 2.

## Why it works
For any pair a[i] < a[j] with j > i + 1 in sorted order, a[i + 1] − a[i] ≤ a[j] − a[i]. So some neighbouring pair is at least as close as every pair, and the scan sees every neighbouring pair.

## Complexity
O(n log n) time.

## Pitfalls
- Differences reach 2·10⁹, beyond a 32-bit int: use 64-bit.
- Equal values give a gap of 0, which is a valid answer.
