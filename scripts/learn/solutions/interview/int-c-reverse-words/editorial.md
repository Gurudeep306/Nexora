## Intuition
Most languages split a line into words in one call, which also throws away the extra spaces. Then the order is reversed and the words joined with single spaces. In C, where strings are mutable arrays, the classic in-place method is to reverse the whole line and then reverse each word back.

## Approach
Split on runs of spaces (dropping empty pieces), reverse the list, join with one space.

Example: `"  hello   world  "` → `["hello", "world"]` → `"world hello"`.

## Why it works
Splitting on runs of whitespace yields exactly the words, in order, with no empty strings; reversing and joining with single spaces produces the required form with no spaces at the ends.

## Complexity
O(n) time and memory for a line of n characters.

## Pitfalls
- Splitting on a single space (`split(' ')` in Java or JavaScript) keeps empty strings between double spaces: split on `\s+` and drop empties.
- Leading and trailing spaces must disappear.
