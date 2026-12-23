## Intuition
All rotten oranges spread at the same time. That is BFS with **many starting points**: put every rotten orange in the queue at minute 0, and the BFS rings become minutes. Ring 1 is every fresh orange next to any rotten one, ring 2 the next layer, and so on. The answer is the number of rings needed to reach the last fresh orange.

## Approach
1. Push every rotten cell; count the fresh ones.
2. While the queue is not empty and fresh oranges remain: add one minute, then process exactly the cells currently in the queue (one ring). Each fresh neighbour turns rotten, is pushed, and lowers the fresh count.
3. Print the minutes if no fresh orange is left, otherwise -1.

## Why it works
Multi-source BFS is ordinary BFS from an imaginary super-source joined to every rotten orange. So each orange is reached at its distance to the **nearest** rotten one, which is exactly the minute it rots. Processing the queue ring by ring counts those minutes. Oranges cut off by empty cells are never reached, and the leftover fresh count reveals them.

## Complexity
$O(RC)$.

## Pitfalls
- Running a separate BFS from each rotten orange and taking minimums: correct but $O((RC)^2)$ in the worst case.
- Counting the last ring as an extra minute: stop as soon as no fresh orange remains (that is why the loop also checks `fresh`).
- No fresh oranges at the start: the answer is 0, even if there are no rotten ones either.
