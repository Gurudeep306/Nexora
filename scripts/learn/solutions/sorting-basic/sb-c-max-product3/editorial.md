## Intuition
With only positive numbers the answer would be the three largest. Negatives change that: two negatives multiply to a positive, so the two smallest (most negative) values times the largest can win.

## Approach
Sort. The answer is the larger of a[n−1]·a[n−2]·a[n−3] and a[0]·a[1]·a[n−1].

For −10 −10 1 3 2: sorted −10 −10 1 2 3; the three largest give 6, the two smallest with the largest give 300.

## Why it works
A best triple uses either zero or two negative factors when the product can be positive; with two negatives it should use the two of largest size (the two smallest values) and the largest value; with none it uses the three largest. When every choice is negative (all values negative and n = 3, say), the three largest are the closest to zero and the first candidate wins. Checking both candidates covers every case.

## Complexity
O(n log n), or O(n) by tracking the three largest and two smallest in one pass.

## Pitfalls
- The product reaches 10¹⁸: use 64-bit.
- Do not forget the case with two negatives.
