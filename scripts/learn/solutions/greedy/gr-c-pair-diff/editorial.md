## Intuition
Matching the leftmost student with the leftmost seat, the second with the second, and so on, never makes two paths cross. Crossing paths always waste distance.

## Approach
Sort both arrays and add `|a[i] − b[i]|`.

## Why it works
Take a₁ ≤ a₂ and b₁ ≤ b₂. Check every arrangement of the four points: |a₁ − b₁| + |a₂ − b₂| ≤ |a₁ − b₂| + |a₂ − b₁|. So any matching with a crossing pair can be uncrossed without increasing the cost. Repeating removes every crossing and gives the sorted matching.

## Complexity
$O(n \log n)$.

## Pitfalls
- Each difference can be 2·10⁹, and the total 4·10¹⁴: use 64-bit.
