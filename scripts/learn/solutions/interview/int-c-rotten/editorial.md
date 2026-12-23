## Intuition
All spoilt mangoes spread at the same time, so this is one breadth-first search that starts from **every** spoilt mango at once. Each BFS layer is one minute.

## Approach
Put every 2 in a queue and count the 1s. While the queue is not empty and fresh mangoes remain: one minute passes; pop the whole current layer and spoil each fresh neighbour (mark it 2, push it, `fresh −= 1`). At the end print the minutes if `fresh == 0`, else −1.

Example: `2 1 1 / 1 1 0 / 0 1 1` takes 4 minutes.

## Why it works
A multi-source BFS visits cells in order of their distance to the **nearest** source, and layer d is exactly the cells at distance d. A mango spoils at minute d precisely when its nearest spoilt mango is d steps away, so the last layer's number is the answer. Cells never reached are walled off by empty spots.

## Complexity
O(R·C) time and memory.

## Pitfalls
- Running a separate BFS from each spoilt mango is O((R·C)²).
- Counting a minute for the last layer even when it spoils nothing: the loop stops as soon as `fresh` is 0.
- No fresh mango at the start: the answer is 0, even with no spoilt one.
