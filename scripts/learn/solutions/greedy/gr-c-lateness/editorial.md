## Intuition
Jobs run without gaps, so only the order matters. A job with an early deadline is in a hurry: run jobs by deadline, earliest first.

## Approach
Sort by deadline. Keep a clock; after each job, `clock += t` and `worst = max(worst, clock − d)`. Start `worst` at 0 (lateness is never negative).

Example (3, 6), (2, 8), (1, 9), (4, 9), (3, 14): finishes 3, 5, 6, 10, 13 → worst 10 − 9 = **1**.

## Why it works
Call two neighbours an inversion if the first has the later deadline. Swapping them: the second job now ends earlier (its lateness falls) and the first now ends when the pair used to end, at time f. Its new lateness f − d₁ is below the old lateness of the other job, f − d₂, because d₁ > d₂. So the maximum never grows. Each swap removes an inversion, ending at the deadline order.

## Complexity
$O(n \log n)$.

## Pitfalls
- The clock reaches 2·10¹⁴ and deadlines 10¹⁴: 64-bit throughout.
- "Shortest first" and "least slack first" are both wrong here.
