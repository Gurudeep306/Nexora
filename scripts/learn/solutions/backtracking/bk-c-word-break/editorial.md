## Intuition
Pick the first word: any dictionary word that is a prefix. Then split the rest the same way. To avoid exploring suffixes that can never be split, first compute `can[i]`: can `s[i..]` be split at all? Then only step to positions j with `can[j]`, so every branch reaches an answer.

## Approach
1. `can[n] = true`; for i from n − 1 down: `can[i]` is true if some word `s[i..j)` is in the dictionary and `can[j]`.
2. `go(i, parts)`: if `i == n`, save the words joined by spaces. For j from i + 1 to n: if `s[i..j)` is a word and `can[j]`, recurse.
3. Sort the lines and print the count, or 0.

## Why it works
Every split is a first word followed by a split of the rest, so the search lists each split once. The `can` table only removes positions from which no split exists; it never removes a real answer. With it, the search does no wasted work, which matters on inputs like "aaaa…ab" where plain backtracking explodes and finds nothing.

## Complexity
$O(n^2)$ substring checks for `can`, plus $O(\text{answers} \cdot n)$ for the listing.

## Pitfalls
- Sort the final lines: generation order is by first-word length, not dictionary order.
- Without the `can` check, "aaaaaaaaaaaaaaab" with words a, aa, aaa, aaaa tries thousands of dead branches.
