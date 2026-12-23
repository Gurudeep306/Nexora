## Intuition
The question "how much of $P$ matches starting at $T[i]$" is exactly a Z-value, if $T$ is placed after $P$. In `P + '#' + T` the Z-value at the position of $T[i]$ compares that suffix with the start, which is $P$. The `#` occurs nowhere else, so no match can run past $P$.

## Approach
Build `S = P + '#' + T`, compute its Z-function, and print `z[m + 1 + i]` for every $i$ of $T$ ($m = |P|$).

Example `P = aab`, `T = baabaa`: `S = aab#baabaa`. The Z-values after `#` are `0 3 1 0 2 1`.

## Why it works
For a position $q > m$ in $S$, $z[q] = $ LCP$(S, S[q..])$. $S$ starts with $P\#$, and `#` appears in $S$ only at index $m$; since $S[q..]$ lies inside $T$ it contains no `#`, so the common prefix cannot include the separator and has length at most $m$. It is therefore the LCP of $P$ and $T[q - m - 1..]$.

## Complexity
$O(|P| + |T|)$ time and memory.

## Pitfalls
- Use a separator that cannot appear in either string.
- Do not print the Z-values of the $P$ part.
