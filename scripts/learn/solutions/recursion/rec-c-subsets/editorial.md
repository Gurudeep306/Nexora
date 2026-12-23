## Intuition
Every non-empty subset, written in alphabetical order, starts with some letter and continues with a subset of the letters after it. So from the current word, try each later letter as the next one: print the new word, then extend it further. Words come out in dictionary order because shorter prefixes are printed before their extensions and letters are tried in order.

## Approach
`go(start, cur)`: for i from start to n − 1, let w = cur + s[i]; print w; call `go(i + 1, w)`. Start with `go(0, "")`.

## Why it works
Each subset has exactly one path in this recursion tree (its letters in order), so it is printed once. A word is printed before every word that extends it, and siblings are tried in alphabetical order, which is dictionary order.

## Complexity
2ⁿ − 1 words of length up to n: $O(n \cdot 2^n)$ time; the depth is n.

## Pitfalls
- Collect output in a buffer: 4095 lines.
- The empty subset is not printed.
