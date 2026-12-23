## Intuition
The line has 10¹⁸ points, far too many for a difference array. But the cover count only changes at s and at e + 1 of each interval. Between two neighbouring change points every whole number has the same count, so handle each gap in one step.

## Approach
Make events: +1 at s and −1 at e + 1 for each interval. Sort the event positions. Walk them in order, applying all changes at a position; the count then holds for every number from this position up to (not including) the next one. If the count equals k, add the gap length next − this.

For [1, 4], [3, 6], [5, 8] and k = 2: events +1 at 1, 3, 5 and −1 at 5, 7, 9. Counts: 1 on [1, 3), 2 on [3, 5), 2 on [5, 7), 1 on [7, 9). Numbers covered exactly twice: 2 + 2 = 4.

## Why it works
This is a difference array on compressed coordinates. The running sum after the events at position x counts intervals with s ≤ x minus those with e + 1 ≤ x, which is the cover count of x, and it stays the same until the next event. So every whole number is counted once, with its true count.

## Complexity
O(n log n) for sorting 2n events, O(n) for the walk.

## Pitfalls
- Closed intervals end with −1 at e + 1, which can be 10¹⁸ + 1: still fits in 64 bits.
- Apply every event at one position before reading the count.
- In JavaScript, values above 2⁵³ need BigInt.
