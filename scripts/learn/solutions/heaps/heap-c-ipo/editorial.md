## Intuition
Capital never goes down, so once a project becomes affordable it stays affordable. At each step the best move is the most profitable project you can afford right now: it raises your capital the most, which can only unlock more projects. Keep projects sorted by required capital, and move the affordable ones into a max-heap by profit.

## Approach
1. Sort projects by capital needed. j = 0.
2. Up to k times: while project j needs ≤ w, push its profit into a max-heap and advance j. If the heap is empty, stop. Otherwise pop the largest profit and add it to w.
3. Print w.

For profits `1 2 3`, capital `0 1 1`, k = 2, w = 0: only project 0 is affordable, w becomes 1; then projects 1 and 2 are, take 3: w = 4.

## Why it works
Exchange argument: suppose an optimal plan's first project is not the most profitable affordable one, P. Swap its first project with P (or, if P is not in the plan, replace the first project with P). Capital after each step is at least as large as before, so every later project stays affordable, and the final capital does not decrease. Repeat for each step.

## Complexity
O(n log n). O(n) memory.

## Pitfalls
- Stop early when nothing is affordable; do not pop from an empty heap.
- A project's capital is a threshold, not a cost: do not subtract it.
- Final capital fits in 64 bits (10⁹ + 10⁵ · 10⁴).
