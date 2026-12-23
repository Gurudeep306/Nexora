## Intuition
Stand at the top-right corner. Everything to its left in that row is smaller, everything below it in that column is larger. So if the target is smaller, the whole column below is too big: step left. If larger, the whole row to the left is too small: step down.

## Approach
`i = 0`, `j = c − 1`. While inside: equal → YES; `g[i][j] > x` → j−−; else i++. Leaving the grid → NO.

Example: target 5 in the sample → 11 → 7 → 4 → 5: YES.

## Why it works
Each step removes one row or one column that cannot hold the target, and the target, if present, is never in a removed part.

## Complexity
O(r + c) per query, O(1) extra memory.

## Pitfalls
- Starting at the top-left fails: both moves (right and down) make the value larger, so there is no way to choose.
- Binary searching each row is O(r log c): fine, but slower and not what the round asks for.
