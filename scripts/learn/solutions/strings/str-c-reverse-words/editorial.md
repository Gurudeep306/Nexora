## Intuition
Split the line into words (ignoring any number of spaces), then write them out from last to first with one space between.

## Approach
Scan the line and collect each maximal run of non-spaces as a word. Print the list backwards, joined by single spaces.

In-place variant for a character array: reverse the whole array, then reverse each word back; then squeeze the extra spaces out.

## Why it works
Collecting maximal runs throws away every space, however many there are, so the output has exactly one space between words and none at the ends.

## Complexity
Time $O(n)$, space $O(n)$.

## Pitfalls
- `split(" ")` on `"a  b"` gives an empty word between the spaces; split on runs of whitespace instead.
