## Intuition
Give every letter of a the position it must reach in b. Then turning a into b with neighbour swaps is sorting that list of positions with neighbour swaps, and the fewest neighbour swaps that sort a list is its number of inversions (each swap fixes at most one).

## Approach
For equal letters, never let two copies cross: the k-th copy of a letter in a goes to the k-th copy of that letter in b. Build p[i] = target position of a[i], then count pairs i < j with p[i] > p[j]. With length ≤ 2000, O(n²) is fine.

For a = abc, b = cab: p = 1 2 0, inversions (1,0) and (2,0): 2.

## Why it works
Any neighbour swap changes the number of inversions of p by exactly one, so at least inv(p) swaps are needed, and bubble sort on p achieves exactly inv(p). Matching copies in order is optimal because making two equal letters cross only adds inversions.

## Complexity
O(n²) time here, O(n log n) with merge sort counting. O(n) memory.

## Pitfalls
- Matching equal letters in any other order overcounts.
- The answer can reach about 2·10⁶; use 64 bits for longer strings.
