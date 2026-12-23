## Intuition
After sorting meetings by start, two meetings that clash always include a pair of neighbours that clash. So one look at each neighbouring pair decides the answer.

## Approach
Sort by start (ties by end). For every i ≥ 1, if meeting i starts before meeting i − 1 ends (s_i < e_{i−1}), print NO. If no pair clashes, print YES. A start equal to the previous end is fine, because meetings are half-open.

For [0, 30], [5, 10], [15, 20]: sorted, 5 < 30, so NO.

## Why it works
Suppose meetings A and C clash, with A first in sorted order. Then C starts before A ends. Look at the meeting B right after A: B starts no later than C, so it also starts before A ends. Hence A and B, neighbours, clash too. If no neighbours clash, no pair does.

## Complexity
O(n log n) for the sort, O(n) for the check.

## Pitfalls
- Use s_i < e_{i−1}, not ≤: [1, 3) and [3, 5) do not clash.
- Comparing only with the previous meeting is right only after sorting by start.
