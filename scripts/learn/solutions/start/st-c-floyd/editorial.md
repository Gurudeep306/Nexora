## Intuition
Keep one counter $k$ that never resets. Row $i$ prints the next $i$ values of $k$.

## Approach
`k = 1`; for $i = 1..n$: print $i$ numbers $k, k+1, \dots$ (incrementing $k$ after each), then a line break.

## Why it works
$k$ counts every number printed so far plus one, so the rows continue where the last one stopped. Row $i$ ends at $1 + 2 + \dots + i = i(i+1)/2$.

## Complexity
$O(n^2)$ numbers; the largest is $n(n+1)/2 = 5050$ for n = 100.

## Pitfalls
- Resetting $k$ inside the outer loop gives the number triangle instead.
