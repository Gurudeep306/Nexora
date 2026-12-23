## Intuition
Look at the start of the word. If it begins with “pi”, the answer is “3.14” followed by the answer for the rest after those two letters. Otherwise it is the first letter followed by the answer for the rest after one letter.

## Approach
`go(i)`: if i ≥ n, stop. If s[i] = 'p' and s[i+1] = 'i', append “3.14” and call `go(i + 2)`; else append s[i] and call `go(i + 1)`. Append to one shared output buffer.

## Why it works
Reading from the left, the first two letters decide whether a “pi” starts here; whatever happens, the rest is the same problem on a shorter suffix. Skipping both letters after a match is what makes “ppii” become “p3.14i”.

## Complexity
Time $O(n)$ with a shared buffer, stack depth up to $n$ (2000).

## Pitfalls
- Returning `"3.14" + go(i + 2)` builds new strings at every level: $O(n^2)$, fine for 2000 letters but wasteful.
