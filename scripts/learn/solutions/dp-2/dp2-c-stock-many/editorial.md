## Intuition
Each evening you either hold a share or you don't. Two numbers describe the best you can have in each case, and each day's pair comes from yesterday's pair. With unlimited trades this simplifies further: collect every rise from one day to the next.

## Approach
State machine: `free = 0`, `hold = −p[0]`; each day
`hold' = max(hold, free − p)`, `free' = max(free, hold + p)`. Print `free`.
Equivalently, print the sum of `max(0, p[d] − p[d − 1])`.

7 1 5 3 6 4: rises 4 and 3, total 7.

## Why it works
The two states cover every situation at the end of a day, and the allowed moves are exactly buy (free → hold) and sell (hold → free). For the shortcut: any trade from day a to day b earns p[b] − p[a], which equals the sum of the daily changes in between, and leaving out the falling days only helps; holding through exactly the rising days is a valid plan.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Compute both new values from **yesterday's** values.
- The answer can be about $5 \cdot 10^8$; fine in 32 bits, safer in 64.
