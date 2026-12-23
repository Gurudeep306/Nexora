## Intuition
Same state as the O(n²) LIS, but store a sum instead of a length: `best[i]` = the largest sum of a strictly increasing subsequence that ends at a[i]. a[i] may follow any earlier smaller a[j], and should follow the heaviest such run.

## Approach
`best[i] = a[i] + max(best[j])` over j < i with a[j] < a[i] (or just a[i]). Print the largest best[i].

1 101 2 3 100 4 5: best = 1 102 3 6 106 10 15. Answer 106 (1 2 3 100).

## Why it works
A heaviest run ending at a[i] minus its last element is an increasing run ending at some smaller earlier a[j], and it must be the heaviest such, or the whole could be heavier. Every run ends somewhere, so the maximum over i is the answer.

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- The longest run is not the heaviest: 1 2 3 4 5 (sum 15) loses to 1 2 3 100.
- The tails trick does not apply to sums; the O(n²) DP (or a Fenwick tree over values, later in the course) is needed.
- Sums reach $2.5 \cdot 10^9$: use 64-bit integers.
