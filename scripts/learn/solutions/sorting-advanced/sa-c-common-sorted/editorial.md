## Intuition
Walk both sorted lists together, as in a merge. Whichever front is smaller cannot appear in the other list any more (everything left there is bigger), so skip it. Equal fronts are a common value.

## Approach
Pointers i and j. If a[i] < b[j], move i; if a[i] > b[j], move j; if they are equal, output the value and move both. Print `NONE` if nothing was output.

For 1 2 2 3 5 and 2 2 2 5 8: skip 1, match 2, match 2, skip 2 from b, skip 3, match 5. Output 2 2 5.

## Why it works
When a[i] < b[j], every remaining value of b is ≥ b[j] > a[i], so a[i] has no partner left and can be dropped; the same holds the other way. A match pairs one copy from each list, so each value is output min(count in a, count in b) times.

## Complexity
O(n + m) time, O(1) extra memory besides the output.

## Pitfalls
- Move **both** pointers on a match, or a single copy is counted many times.
- Remember the `NONE` case.
