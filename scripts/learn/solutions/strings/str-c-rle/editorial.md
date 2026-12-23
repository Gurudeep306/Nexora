## Intuition
Walk the string in *runs*: from the start of a run, move a second pointer while the letter stays the same. The run's length is the distance between the pointers.

## Approach
`i = 0`. While `i < n`: `j = i`; advance `j` while `s[j] == s[i]`; write `s[i]` and `j − i`; set `i = j`.

## Why it works
Each outer step covers exactly one maximal run and the next one starts where it ended, so every character belongs to exactly one run. Though there are two loops, `j` only moves forward: $O(n)$ in total.

## Complexity
Time $O(n)$, space $O(n)$ for the output.

## Pitfalls
- Counts can have several digits (`a100000`): write the number, not a single digit character.
- Build the output in a builder; repeated `+=` on strings can be $O(n^2)$.
