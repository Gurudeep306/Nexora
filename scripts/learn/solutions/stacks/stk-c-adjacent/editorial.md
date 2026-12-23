## Intuition
Deleting a group can make the letters on both sides touch and form a new group. A stack handles that chain reaction for free: keep runs as `(letter, count)` pairs, and when a run reaches `k` it disappears, which uncovers the run below it to keep growing.

## Approach
For each letter: if it matches the top run, add 1 to its count, and pop the run when the count reaches `k`. Otherwise push `(letter, 1)`. At the end, write each run out.

## Why it works
The stack always holds the string left after removing every group that can be removed from the prefix read so far, as runs where no run reaches `k`. A new letter can only join the last run, so only the top can ever reach `k`.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Rescanning the whole string after every deletion: $O(n^2)$ or worse.
- Storing single letters: you then cannot tell when a run reaches `k` without looking back.
- Print `EMPTY` when nothing is left.
