## Intuition
The number of meetings running only changes at a start or an end. Sweep through those moments in time order, keeping a running count, and remember when the count first reaches its highest value.

## Approach
Sort the starts and, separately, the ends. Walk the starts in order with a pointer j into the ends. Before counting a start at time s, close every meeting whose end is ≤ s (count −1 each). Then count the start (+1). If the count is now larger than the best so far, record it and the time s.

For [1, 3) and [3, 5): at time 3 the end of the first meeting is processed before the second start, so the count never goes above 1, reached first at time 1.

## Why it works
Processing ends that are ≤ s before the start at s is the same as sorting events by time with ends first, which is right for half-open meetings. The count after a start at s is the number of meetings running at time s. The maximum is always reached at some start, and because starts are visited in increasing order with a strict "larger than" test, the first time it is reached is the earliest.

## Complexity
O(n log n) for the two sorts, O(n) for the sweep.

## Pitfalls
- Ends at time s must be removed before the start at s, or the count is one too high.
- Use a strict "larger than" when updating the best, so the earliest time is kept.
