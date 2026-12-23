## Intuition
Build the renaming as you go, in both directions: what a's letter maps to, and which a-letter each b-letter came from. A conflict in either table means no renaming exists.

## Approach
Two arrays of 26, `f` (a → b) and `g` (b → a), all empty. For each position: if `f[x]` is set and is not `y`, or `g[y]` is set and is not `x`, answer NO; otherwise set `f[x] = y`, `g[y] = x`.

## Why it works
`f` checks that one letter always gets the same new letter; `g` checks that two different letters never get the same one. Together they say the renaming is a one-to-one function, which is the definition.

## Complexity
Time $O(n)$, space $O(26)$.

## Pitfalls
- One table is not enough: with only `f`, `ab → aa` looks fine (a→a, b→a), but two letters share a target.
