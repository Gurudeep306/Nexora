## Intuition
A palindrome needs `s[k] == s[n−1−k]` for every mirrored pair. Each pair that differs needs exactly one change (set one side to the other); pairs that match need none.

## Approach
Walk `i` from the left and `j` from the right; count the pairs with `s[i] != s[j]`.

## Why it works
Mirrored pairs do not share characters, so fixing one pair never affects another. Each mismatched pair needs at least one change and one change is enough, so the count of mismatched pairs is the minimum.

## Complexity
Time $O(n)$, space $O(1)$.

## Pitfalls
- Counting mismatched characters instead of pairs gives twice the answer.
