## Intuition
Counts reach $10^9$, so the runs must never be expanded. Keep a pointer to the current run and how many copies of it are left. `next n` eats whole runs while n is bigger than what is left in them, then takes the rest from one run.

## Approach
- `i` = index of the current run, `left[i]` = its remaining count.
- `next n`: while `i` is a valid run and `n > 0`:
  - if `left[i] ≥ n`: take n from it, remember its value as the answer, set n = 0 (and step to the next run if it is now empty);
  - else: subtract `left[i]` from n and step to the next run.
- If n is still positive, the sequence ran out: print −1. Else print the remembered value.

## Why it works
The runs before `i` are used up and `left[i]` is what remains of run i, so `(i, left[i])` describes the position in the expanded sequence exactly. Skipping a whole run is the same as calling `next` once per copy.

## Complexity
The pointer only moves forward, so all operations together take $O(m + q)$ for m runs.

## Pitfalls
- Runs with count 0 must be skipped, not answered.
- After a −1 the sequence stays used up: later calls also print −1.
- Counts and n are up to $10^9$; their sums can pass $2^{31}$ only if you add them, so subtract instead.
