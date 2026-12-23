## Intuition
Split the line into two lines: the first half waits in a second queue, the second half stays where it is. Then take one person from each line in turn.

## Approach
Dequeue the first n/2 values into a helper queue `first`. Now the main queue holds the second half. Repeat n/2 times: move the front of `first` to the back of the main queue, then move the front of the main queue to its own back.

## Why it works
Each round places a<sub>i</sub> and then b<sub>i</sub> behind everything still waiting. After n/2 rounds every b has been moved exactly once, so the main queue holds a₁ b₁ a₂ b₂ … in order.

## Complexity
Every value moves at most twice: $O(n)$ time and $O(n)$ extra memory for the helper queue.

## Pitfalls
- Move the b value in the same round as its a value; moving all a values first gives a₁ a₂ … b₁ b₂ … again.
- The count n is even, so both halves have n/2 values.
