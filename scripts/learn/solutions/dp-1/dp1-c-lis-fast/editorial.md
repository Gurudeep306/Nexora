## Intuition
For each length L, many runs of length L may exist, but only one matters for the future: the one with the **smallest last value**, since anything that extends another run of length L also extends it. Keep `tails[L − 1]` = the smallest possible last value of an increasing run of length L. This list is always strictly increasing.

## Approach
For each x: find the first position p with `tails[p] ≥ x` (binary search, lower bound).
- If there is none, x extends the longest run: append it.
- Otherwise set `tails[p] = x`: a run of length p + 1 can now end lower.
The answer is the length of tails.

10 9 2 5 3 7 101 18 → [10] → [9] → [2] → [2 5] → [2 3] → [2 3 7] → [2 3 7 101] → [2 3 7 18]. Length 4.

## Why it works
tails stays sorted: replacing the first value ≥ x by x keeps it above the previous entry (< x) and not above the next. x can extend exactly the runs whose last value is < x, the longest of which has length p, so x creates a run of length p + 1 ending at x, which is the new best end for that length. Its length grows only when x beats every tail.

## Complexity
$O(n \log n)$ time, $O(n)$ memory.

## Pitfalls
- tails is **not** an actual subsequence of the input; only its length is the answer.
- Lower bound (first ≥ x) gives strictly increasing; upper bound would allow equal values.
