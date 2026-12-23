## Intuition
You do not need the inversion count, only whether it is even. Swapping any two values of a permutation changes the number of inversions by an odd amount, so every swap flips the parity. Count the swaps needed to sort, using cycles.

## Approach
Follow the cycles of the permutation: from i go to p[i], until you return to i. A cycle of length L can be sorted with L − 1 swaps. With c cycles in total, n − c swaps sort the whole permutation, so the parity of the inversion count is the parity of n − c.

For 3 1 2: one cycle 1 → 3 → 2 → 1, so n − c = 3 − 1 = 2: even. Indeed it has 2 inversions.

## Why it works
The sorted permutation has 0 inversions (even). Each swap flips the parity, so a permutation that needs s swaps to sort has inversions with the parity of s, whichever s swaps are used. Sorting by cycles uses exactly n − c swaps.

## Complexity
O(n) time and memory. Counting inversions by merge sort also works in O(n log n).

## Pitfalls
- A fixed point (p[i] = i) is a cycle of length 1 and needs no swap; it still counts in c.
- Mark visited positions so each cycle is followed only once.
