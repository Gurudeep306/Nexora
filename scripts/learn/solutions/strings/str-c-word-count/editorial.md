## Intuition
A word starts wherever a non-space character follows a space (or the start of the line). Count those starts.

## Approach
Keep a flag `inWord = false`. For each character: if it is a space, set `inWord = false`; otherwise, if `inWord` was false, count a new word and set it true.

## Why it works
Each word is a maximal run of non-spaces, and every run has exactly one first character, which is exactly where the flag flips from false to true.

## Complexity
Time $O(n)$, space $O(1)$.

## Pitfalls
- Counting spaces and adding 1 fails with double spaces and with spaces at the ends.
- In Java, `s.split(" ")` returns empty strings between double spaces; `trim().split("\\s+")` avoids that (the scan above avoids it too).
