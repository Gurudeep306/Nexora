## Intuition
Listing the numbers one by one takes up to 4·10¹³ steps. Counting is easy instead: the numbers ≤ x divisible by a or b number cnt(x) = ⌊x/a⌋ + ⌊x/b⌋ − ⌊x/lcm⌋, by inclusion and exclusion. cnt only grows with x, so the k-th number is the first x with cnt(x) ≥ k.

## Approach
lcm = a / gcd(a, b) · b. Binary search x in [1, k · min(a, b)] with the first-true template and the check cnt(x) ≥ k. Print the result.

For a = 2, b = 3, k = 4: the list is 2 3 4 6 …; cnt(5) = 2 + 1 − 0 = 3 and cnt(6) = 3 + 2 − 1 = 4, so the answer is 6.

## Why it works
Multiples of both a and b are counted in ⌊x/a⌋ and in ⌊x/b⌋; they are exactly the multiples of lcm, so subtracting ⌊x/lcm⌋ counts each number once. The k-th number y has cnt(y) = k and cnt(y − 1) = k − 1, so it is the first x reaching k. The k-th multiple of the smaller of a and b, k · min(a, b), is surely at or past it, so it is a safe upper end.

## Complexity
About 46 steps, each O(1). O(1) memory.

## Pitfalls
- k · min(a, b) reaches 4·10¹³: use 64-bit integers.
- Compute the lcm as a / gcd · b to keep intermediate values small.
- When a = b, the lcm is a and the formula still works.
