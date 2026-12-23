## Intuition
The digit-square-sum of any number up to 10⁹ is at most 9² · 10 = 810, so after one step the values live in a small range and must eventually repeat. Either the sequence reaches 1, or it enters a loop. A set of values seen so far detects the loop.

## Approach
Repeat: if x = 1, answer HAPPY; if x is in the set, answer SAD; otherwise add x and replace it by the sum of the squares of its digits.

19 → 82 → 68 → 100 → 1: HAPPY. 2 → 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4: SAD (4 repeats).

## Why it works
The sequence is deterministic: once a value repeats, everything after repeats forever, so 1 can never be reached (1 maps to itself, so a loop not containing 1 never meets it).

## Complexity
Each sequence has at most about 810 + 1 distinct values, so O(810 · digits) per query.

## Pitfalls
- Without the set the program loops forever on sad numbers.
- Floyd's slow/fast pointers also work and need no memory.
