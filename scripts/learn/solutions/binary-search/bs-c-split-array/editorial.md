## Intuition
Fix a limit L on the part sums. The fewest parts needed is found greedily: keep adding values to the current part until the next one would exceed L, then start a new part. A bigger limit never needs more parts, so search the smallest L whose greedy count is at most k.

## Approach
Search L in [max(a), sum(a)] with the first-true template. check(L): parts = 1, cur = 0; for each x, if cur + x > L then parts++ and cur = 0; cur += x. It succeeds when parts ≤ k. Using fewer than k parts is fine, because any part with two or more values can be split further without raising the maximum (and zeros allow empty-looking splits).

For 7 2 5 10 8 and k = 2: L = 18 gives 7 2 5 | 10 8; L = 17 needs 3 parts. The answer is 18.

## Why it works
Greedy packing is optimal for a fixed limit: closing a part earlier than needed never helps the remaining values. So check(L) is exact, it is monotone in L, and the template finds the first L that works. L ≥ max(a) guarantees every single value fits in a part.

## Complexity
O(n log(sum a)): about 48 checks of O(n). O(n) memory.

## Pitfalls
- The sum reaches 2·10¹⁴: use 64-bit integers.
- Do not start below max(a): the greedy would put a too-large value in a part on its own and still count it as fitting.
- This is the same problem as allocating books to students or boards to painters.
