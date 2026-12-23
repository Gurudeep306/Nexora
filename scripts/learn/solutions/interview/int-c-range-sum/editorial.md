## Intuition
Adding up each asked range costs up to n per question: 10⁵ × 10⁵ = 10¹⁰ steps. Do the adding once instead. If `pre[i]` is the total of the first i overs, then overs l..r total `pre[r+1] − pre[l]`.

## Approach
Build `pre[0] = 0`, `pre[i+1] = pre[i] + a[i]`. Answer each question with one subtraction.

Example: `4 2 7 1 6` gives `pre = 0 4 6 13 14 20`; overs 1..3 are `pre[4] − pre[1] = 14 − 4 = 10`.

## Why it works
`pre[r+1]` is a[0] + … + a[r] and `pre[l]` is a[0] + … + a[l−1]; their difference leaves exactly a[l] + … + a[r].

## Complexity
O(n + q) time, O(n) memory, against O(n·q) for the direct way.

## Pitfalls
- Totals reach 10¹⁴: 64-bit prefix sums.
- The off-by-one: it is `pre[r+1] − pre[l]`, not `pre[r] − pre[l]`. Check on a range of one over.
- With 10⁵ lines of output, print through a buffer.
