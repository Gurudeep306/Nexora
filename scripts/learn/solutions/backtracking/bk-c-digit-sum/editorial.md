## Intuition
Choose digits left to right. Two quick tests refuse a digit early: it cannot be bigger than the sum still needed, and the digits still to come (at most 9 each) must be able to make up what is left.

## Approach
`go(len, left)`: at length n, save the number if `left == 0`. Otherwise for d from (1 if len == 0 else 0) to 9: stop if d > left; skip if `left − d > 9 · (n − len − 1)`; else place d and recurse. Print the count and the numbers, or just 0.

## Why it works
Digits are tried in increasing order and all numbers have n digits, so leaves come out in increasing numeric order. Both prunes only remove branches that cannot reach sum S: a digit bigger than `left` overshoots, and if the remaining positions cannot reach `left` even with all 9s, no completion works.

## Complexity
With both prunes every node lies on a path to an answer, so the time is $O(\text{answers} \cdot n)$ plus up to 10 refused digits per node.

## Pitfalls
- The first digit may not be 0 (but for n = 1 the number 0 would have sum 0, and S ≥ 1, so it never matters).
- Print only `0` when there are no numbers.
