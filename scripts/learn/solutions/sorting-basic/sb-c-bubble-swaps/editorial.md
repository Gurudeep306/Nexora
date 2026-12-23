## Intuition
A neighbour swap changes the order of exactly one pair: the two values swapped. Every other pair keeps its order. So each bubble sort swap removes exactly one inversion, and the total number of swaps is the number of inversions.

## Approach
Count pairs i < j with a[i] > a[j]. With n ≤ 2000 a double loop (about 2·10⁶ checks) is fast. You could also simply run bubble sort and count, which is also O(n²).

For 3 5 1 4 2: the pairs (3,1), (3,2), (5,1), (5,4), (5,2), (4,2) give 6.

## Why it works
Bubble sort only swaps a pair that is an inversion, each swap removes exactly that inversion, and it stops when the array is sorted, which is when no inversion is left. So it makes exactly as many swaps as there were inversions.

## Complexity
O(n²) time, O(1) extra memory. Merge sort (next chapter) counts inversions in O(n log n).

## Pitfalls
- Equal values are not an inversion: use a strict >.
- The count reaches about 2·10⁶ here, but for large n it needs 64 bits.
