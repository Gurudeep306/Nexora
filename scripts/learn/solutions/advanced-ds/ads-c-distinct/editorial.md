## Intuition
There is no small summary of a range that tells how many different values it holds, so blocks and segment trees do not help directly. But a window that moves one cell at a time can keep a count per value, and the answer changes only when a count goes 0 → 1 or 1 → 0. All questions are known first, so we may answer them in any order: Mo's order keeps the window's total movement small.

## Approach
1. Compress the values to 0 … n − 1 so a plain count array works.
2. B = ⌈√n⌉. Sort the questions by the block of l (⌊l / B⌋), and inside a block by r (upwards in even blocks, downwards in odd blocks).
3. Keep a window [L, R], a count per value and `cur`, the number of values with a count above 0.
   - add(i): `cnt[a_i]++`; if it became 1, `cur++`.
   - remove(i): `cnt[a_i]--`; if it became 0, `cur--`.
4. For each question in that order, first grow the window to cover [l, r], then shrink it, and store `cur` at the question's original index.
5. Print the answers in the original order.

Sample: after the window reaches [1, 4] = 1 2 1 3, the counts are {1: 2, 2: 1, 3: 1}, so 3 values.

## Why it works
`cur` always equals the number of values with a positive count, and the counts always describe exactly the window. Growing first keeps L ≤ R + 1, so remove() is only called on cells that are inside.

## Complexity
Inside one block of l, R moves at most n cells (sorted by r), and L moves at most B cells per question. That is O(n·n/B + q·B) = O((n + q)·√n) single moves, each O(1). Sorting adds O(q log q).

## Pitfalls
- Values go up to 10⁹: compress them, or the count array is too big.
- Shrinking before growing can make counts negative.
- Remember each question's original index; the answers are printed in input order.
