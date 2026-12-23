## Intuition
Pretend everyone goes to B first. Moving candidate i to A then changes the cost by `a[i] − b[i]`. We must move exactly n people, so move the n with the smallest (most negative) change.

## Approach
Sort the candidates by `a − b`. Send the first n to A and the rest to B; add the costs.

Example (10, 20), (30, 200), (400, 50), (30, 20): differences −10, −170, 350, 10. Sorted: (30,200), (10,20) → A; (30,20), (400,50) → B. Total 30 + 10 + 20 + 50 = **110**.

## Why it works
Total = Σ b + Σ over A of (a − b). The first sum is fixed, so we minimise the sum of n chosen differences, which is the sum of the n smallest.

## Complexity
$O(n \log n)$.

## Pitfalls
- The total reaches 2·10¹⁴: use 64-bit.
- Sort by the difference, not by a or b alone.
