## Intuition
This is the digit-sum walk again, but the sum can reach 162 while we only care about it modulo k. So the free-tail table is indexed by the remainder: `free[t][r]` = strings of t digits whose sum is ≡ r (mod k). Because k changes per query, build the table per query; it is small.

## Approach
For each query, answer `f(B) − f(A − 1)` where `f(N)` counts [0, N]:
1. `free[0][0] = 1`; `free[t][(r + d) mod k] += free[t−1][r]` for every digit d.
2. Walk N's digits with `used` = the prefix's digit sum. For each smaller digit d, the tail must bring the remainder to 0: add `free[tail][(−(used + d)) mod k]`.
3. N itself counts if `used mod k = 0`.

f(0) = 1 counts the number 0 (its sum 0 is divisible by every k), but it cancels in f(B) − f(A − 1) because A ≥ 1.

## Why it works
As in every digit DP, each number ≤ N either equals N or first goes below N at one position, after which its tail is free. Only the tail's remainder matters for divisibility, so the remainder table counts each group exactly.

## Complexity
Per query, the table is $O(19 \cdot k \cdot 10)$ and the walk $O(19 \cdot 10)$: about 2 · 10⁴ steps for k = 100, so 4 · 10⁶ in total.

## Pitfalls
- In C, C++ and Java, `%` of a negative number is negative: use `((x % k) + k) % k`.
- k = 1: every number counts, so the answer is B − A + 1. The formula gives that without a special case.
- Counts of 18 free digits reach 10¹⁸; still inside 64 bits.
