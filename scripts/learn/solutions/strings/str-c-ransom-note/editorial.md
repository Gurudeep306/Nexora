## Intuition
The magazine is a bag of letters. Count what the bag holds, then spend from it for each letter of the note; if any count goes below zero, the note cannot be made.

## Approach
`cnt[26]`: add 1 for each magazine letter. For each note letter, subtract 1; if the counter becomes negative, answer NO. Otherwise YES.

## Why it works
A note can be built exactly when, for every letter, the note needs no more copies than the magazine has. The counters check that letter by letter.

## Complexity
Time $O(n + m)$, space $O(26)$.

## Pitfalls
- Order does not matter, so no searching or two pointers are needed.
- Searching the magazine for each note letter and deleting it is $O(nm)$.
