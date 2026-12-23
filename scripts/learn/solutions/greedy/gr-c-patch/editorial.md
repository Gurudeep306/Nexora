## Intuition
Keep `miss`: every amount below `miss` can already be paid, and `miss` itself cannot. If the next coin is ≤ miss, adding it extends the payable range to below miss + coin. If it is bigger, there is a hole at `miss`, and the best coin to add is `miss` itself, which doubles the range.

## Approach
`miss = 1, i = 0, patches = 0`. While `miss ≤ N`: if `i < n` and `a[i] ≤ miss`, then `miss += a[i]`, `i++`; else `miss += miss`, `patches++`.

Example a = 1, 3, N = 6: miss 1 → 2 (coin 1); coin 3 > 2, patch 2 → miss 4; coin 3 → miss 7 > 6. One patch.

## Why it works
Invariant: amounts 1 … miss − 1 are payable with the coins used so far. A coin x ≤ miss keeps it gapless up to miss + x − 1. When the next coin is > miss, the amount miss can only be paid with a new coin ≤ miss; the largest such coin, miss itself, extends the range the most, so it is never worse than any other patch.

## Complexity
$O(n + \log N)$: each patch doubles miss.

## Pitfalls
- N is up to 10¹⁸ and miss can reach about 2·10¹⁸: 64-bit signed still fits (JavaScript needs BigInt).
- The coin list can be empty (n = 0, an empty line).
