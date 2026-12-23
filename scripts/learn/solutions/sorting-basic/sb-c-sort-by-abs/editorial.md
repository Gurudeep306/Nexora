## Intuition
Sort by the key (|x|, x): the absolute value decides, and on a tie the value itself puts the negative first.

## Approach
Sort with that key, or a comparator that compares |x| and |y| first and then x and y.

For 3 −1 −3 2 0: keys (3,3), (1,−1), (3,−3), (2,2), (0,0), so 0 −1 2 −3 3.

## Why it works
Lexicographic order on (|x|, x) is a total order; for x ≠ y with |x| = |y|, x = −y and the smaller one is the negative.

## Complexity
O(n log n) time.

## Pitfalls
- `abs` on a C int is fine here (|a| ≤ 10⁹), but use `llabs` for 64-bit values.
