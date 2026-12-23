## Intuition
The numbers never restart: keep one counter that runs through the whole triangle, and let row i take the next i of them.

## Approach
`k = 1`. For i from 1 to n: print k, k+1, …, k+i−1 separated by spaces; then `k += i`.

## Why it works
Before row i, the rows above have used 1 + 2 + … + (i−1) numbers, so k is the next unused number. Row i prints exactly i of them.

## Complexity
O(n²) numbers printed; the largest is n(n+1)/2 = 5050 for n = 100.

## Pitfalls
- Restarting the counter at 1 each row prints the counting triangle instead.
