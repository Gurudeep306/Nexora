## Intuition
The same pass as finding the maximum, but remember **where** you found it. To keep the first position on ties, replace only when a value is **strictly** larger.

## Approach
`best = a[1]`, `pos = 1`. For $i = 2..n$: if $a_i > best$, set `best = a[i]`, `pos = i`. Print `pos`.

`5 3 9 2 9 4`: the first 9 is at position 3; the second 9 is not larger, so `pos` stays 3.

## Why it works
After looking at the first $k$ values, `pos` is the first position holding their maximum. A later equal value never moves it because the test is `>`.

## Complexity
$O(n)$ time, $O(1)$ extra space.

## Pitfalls
- Using `>=` returns the **last** maximum.
- Positions are counted from 1 here, not 0.
