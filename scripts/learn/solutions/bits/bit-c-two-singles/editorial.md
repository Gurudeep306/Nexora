## Intuition
XOR everything and the pairs cancel, leaving p XOR q. That is not p and q yet, but it tells you where they differ: any 1 bit of p XOR q is a bit where one of them has 1 and the other 0.

## Approach
1. x = XOR of all numbers = p XOR q (non-zero, since p ≠ q).
2. low = x & −x, one bit where p and q differ.
3. XOR the numbers that have that bit into one total and the rest into another. Each total is one of the singles: both copies of every pair land in the same group and cancel.
4. Print the two totals, smaller first.

## Complexity
Time $O(n)$, memory $O(1)$.

## Pitfalls
- Any set bit of x works; the lowest one is just the easiest to get.
