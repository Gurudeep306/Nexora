## Intuition
Each digit is one decision with 3 or 4 letters. Pick a letter for the first digit, then for the second, and so on: a tree with one level per digit. The keypad letters are already in alphabetical order, so a depth-first walk prints the words in dictionary order.

## Approach
`go(i)`: if `i == len(digits)`, save the word. Otherwise for each letter of the key `digits[i]`: set `path[i]`, recurse with i + 1. The count is the product of the key sizes.

## Why it works
Each leaf picks one letter per digit, and every combination has exactly one path. Letters are tried in increasing order at every level, so leaves come out sorted.

## Complexity
$O(4^L \cdot L)$ for L ≤ 7 (at most 16384 words). $O(L)$ extra space.

## Pitfalls
- 7 and 9 have four letters.
