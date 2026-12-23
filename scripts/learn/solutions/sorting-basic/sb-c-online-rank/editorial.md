## Intuition
Keeping a sorted list while values arrive is exactly what insertion sort does: each arrival is one insertion. The position where the new value lands is its rank.

## Approach
Keep the scores seen so far in a sorted array. For each new score x, slide every value bigger than x one cell right (equal values stay in front), put x into the gap, and print its position + 1.

For 50 20 70 20 60: 50 lands at 1; 20 at 1; 70 at 3; the second 20 lands after the first, at 2; 60 at 4.

## Why it works
The sorted array always holds the arrivals so far in order. x goes after every value ≤ x, so its position is (number of earlier values ≤ x) + 1, which is the required rank.

## Complexity
O(n²) in the worst case with n ≤ 2000: at most about 2·10⁶ shifts. In Python, `bisect.insort` does the same in C speed.

## Pitfalls
- Equal scores already present go before the new one: stop shifting at values ≤ x.
