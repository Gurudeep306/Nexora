## Intuition
Distance to the origin orders points the same way as the squared distance x² + y², which stays a whole number. So this is "the k smallest keys, in order": select or sort by the pair (squared distance, number).

## Approach
For each point store (x² + y², i). Sort the pairs, or use quickselect to cut down to the k smallest first and then sort only those k. Print the numbers of the first k pairs.

For (1, 3), (−2, 2), (5, −1) and k = 2: squared distances 10, 8, 26, so the order is point 2, then point 1.

## Why it works
Comparing (distance², number) pairs gives exactly the required order: closer first, and the smaller number on a tie. The k smallest pairs are the answer, and they must be printed in that same order.

## Complexity
O(n log n) by sorting. Quickselect then sorting the k winners is O(n + k log k) on average.

## Pitfalls
- Do not take square roots: floating point can break ties wrongly.
- x² + y² reaches 2 · 10⁸, which fits in 32 bits, but 64-bit is a safe habit.
- Output must be ordered by distance, not by input number.
