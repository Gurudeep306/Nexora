## Intuition
Lomuto's partition keeps a front zone a[0..i] of values ≤ the pivot. Scanning left to right, each value that belongs in the zone grows it by one and is swapped in. At the end the pivot goes right after the zone, into its final sorted place.

## Approach
Follow the pseudocode exactly: p = a[n − 1], i = −1; for j from 0 to n − 2, if a[j] ≤ p then i++ and swap a[i] with a[j]. Finally swap a[i + 1] with a[n − 1] and print i + 1 and the array.

For 3 8 2 5 1 4: 3 stays, 2 swaps with 8, 1 swaps with 8 again, then the pivot swaps with 5: index 3, array 3 2 1 4 8 5.

## Why it works
Invariant before each j: a[0..i] ≤ p and a[i + 1..j − 1] > p. A value ≤ p is swapped with the first value of the "> p" block, which keeps both blocks intact. At the end a[0..i] ≤ p < a[i + 1..n − 2], so putting p at i + 1 places it between the two groups.

## Complexity
O(n) time: n − 1 comparisons and at most n swaps. O(1) extra memory.

## Pitfalls
- The order inside the two groups is fixed by these exact swaps; another partition scheme gives a different (also valid) array, which this problem does not accept.
- Use ≤, not <, to match the statement.
