## Intuition
The O(n²) DP asks, for each position, the longest rising run ending there. At n = 2·10⁵ that is too slow. Keep a smaller summary instead: for each length L, the **smallest possible last value** of a rising run of length L. A smaller ending is always better, because it leaves more room to grow.

## Approach
`tails` starts empty and stays sorted. For each x: find the first tail ≥ x (binary search). If there is none, append x (a longer run exists); otherwise replace that tail with x. The answer is `len(tails)`.

Example: `10 9 2 5 3 7 101 18`: tails go `10 → 9 → 2 → 2 5 → 2 3 → 2 3 7 → 2 3 7 101 → 2 3 7 18`. Length 4.

## Why it works
`tails[L−1]` is the smallest ending of any rising run of length L among the values seen; these endings rise with L, so the array stays sorted. A new x extends the longest run whose ending is below x, which is exactly the position the binary search finds, and lowering that tail keeps every entry the smallest possible. `tails` is not itself a valid run, only its length is meaningful.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- Strictly rising means searching for the first tail **≥** x (lower bound); using > (upper bound) counts equal values as rising.
- Printing `tails` as the sequence: it is not one.
