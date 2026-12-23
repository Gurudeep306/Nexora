## Intuition
With the total known, the right side of i is total − left − a[i]. So one running "left" sum gives both sides in O(1) per index.

## Approach
1. total = sum of a.
2. Walk i from 0: right = total − left − a[i]; print |left − right|; then left += a[i].

For 10 4 8 3 (total 25): i = 0: |0 − 15| = 15; i = 1: |10 − 11| = 1; i = 2: |14 − 3| = 11; i = 3: |22 − 0| = 22.

## Why it works
`left` is the sum of a[0..i − 1] at step i (it gains each value after its index is processed), and the three parts left, a[i], right add up to the total.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Sides reach 2·10¹⁴ and their difference 4·10¹⁴: 64-bit integers.
- Two nested loops are O(n²).
