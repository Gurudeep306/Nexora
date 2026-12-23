## Intuition
The statement describes selection sort exactly, so simulate it. With n ≤ 2000 the n(n − 1)/2 comparisons, about 2·10⁶, are fast.

## Approach
For i = 0 … n − 2: scan a[i + 1 … n − 1] for a strictly smaller value than the current minimum (so the leftmost minimum wins ties). If the minimum's index m differs from i, swap and count.

For 29 10 14 37 13: rounds swap 10↔29, 13↔29, then 14 stays, then 29↔37: 3 swaps.

## Why it works
It runs the specified algorithm, including its tie rule, and counts only the swaps that move something.

## Complexity
O(n²) time, O(1) extra memory.

## Pitfalls
- Use a strict < when scanning, so the leftmost minimum is chosen; ≤ picks the rightmost and can change the count.
- Do not count a swap when m = i.
