## Intuition
This is the top-k method with an answer after every step. The min-heap of the k largest so far has the k-th largest at its root, so each answer is a single peek.

## Approach
For each arriving x:
1. If the heap holds fewer than k values, push x; otherwise, if x > root, replace the root.
2. Print the root if the heap holds k values, else −1.

For k = 3 and `4 5 8 2 3 5 10 9 4`: −1, −1, 4, 4, 4, 5, 5, 8, 8.

## Why it works
The invariant of "Top-k" holds after every arrival: the heap is the k largest so far. Its smallest element is the k-th largest.

## Complexity
O(log k) per value, O(n log k) total; O(k) memory.

## Pitfalls
- Print −1 until k values have arrived, even if the heap is "full enough" in your head.
- A sorted list with insertion is O(k) per value: too slow when k is large.
