## Intuition
Read the array as arrows: from position i go to position a[i]. Every value is between 1 and n, so the walk from position 0 never leaves the array, and since n + 1 positions point into only n targets, the walk ends in a cycle. The repeated value is where two arrows enter the same position: the entrance of the cycle. Floyd's tortoise and hare finds it without extra memory.

## Approach
Phase 1: slow moves one arrow, fast two, until they meet inside the cycle. Phase 2: put slow back at position 0 and move both one arrow at a time; where they meet is the entrance, which is the repeated value.

## Why it works
Let the start be μ steps before the cycle entrance and the cycle have length λ. When they meet, fast has gone k·λ more steps than slow, so slow is k·λ steps from the start. Walking μ more steps from the meeting point lands on the entrance, and so does walking μ steps from the start.

## Complexity
O(n) time, O(1) extra memory, and the array is not changed.

## Pitfalls
- Sorting or marking with negative signs changes the array, which the follow-up forbids.
- A count array is O(n) memory: it passes the tests but not the follow-up.
- Starting the second phase from a[0] instead of from position 0 is off by one step.
