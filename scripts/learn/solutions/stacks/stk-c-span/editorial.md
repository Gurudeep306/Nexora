## Intuition
The span of day `i` stretches back to the previous day with a **strictly higher** price. That is a "previous greater" question, so it is a monotonic stack: keep indices of days with decreasing prices.

## Approach
For each day `i`: pop while the price on top is `≤ a[i]`. Then the span is `i − top` (or `i + 1` if the stack is empty). Push `i`.

## Why it works
Popped days are no higher than today, so for any later day, today blocks them or covers them: they can never be the "previous higher day" again. After popping, the top is the nearest earlier day with a higher price, and every day after it up to today counts.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Using `<` instead of `≤`: equal prices are part of the span.
- Storing prices instead of indices: you need the distance.
