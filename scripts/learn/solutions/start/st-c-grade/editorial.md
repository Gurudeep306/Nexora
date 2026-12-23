## Intuition
Grades are bands. Check the highest band first; the first condition that holds is the answer.

## Approach
`if m ≥ 90: A, else if m ≥ 75: B, else if m ≥ 60: C, else if m ≥ 40: D, else F`. For 68: not ≥ 90, not ≥ 75, ≥ 60, so C.

## Why it works
An else-if chain stops at the first true test. Because the thresholds are checked from high to low, reaching the test `m ≥ 60` means $m < 75$ already, so each branch matches exactly one band.

## Complexity
$O(1)$.

## Pitfalls
- Checking `m ≥ 40` first gives D to 95.
- Boundaries: 90 is A, 89 is B, 40 is D, 39 is F.
