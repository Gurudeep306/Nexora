## Intuition
Keep a letter only when it differs from the letter before it. Recursively: the answer for the suffix from i is s[i] (if it differs from s[i−1], or i = 0) followed by the answer for the suffix from i + 1.

## Approach
`go(i)`: if i = n stop; if i = 0 or s[i] ≠ s[i−1], append s[i]; call `go(i + 1)`.

## Why it works
Each run of equal letters keeps exactly its first letter, the only one whose left neighbour differs.

## Complexity
Time $O(n)$, stack depth $n$ (2000).

## Pitfalls
- Compare with the previous letter of the **input**, not of the output; with this rule both are the same, but a variant that deletes letters must be careful.
