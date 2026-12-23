## Intuition
With unlimited workers, a task starts the moment its last requirement finishes. So its start time is the **latest** finish time among the tasks pointing into it. Work through the tasks in topological order and the times fall out one by one. The project ends with the latest finish, along the so-called **critical path**.

## Approach
Run Kahn's algorithm. Keep `start[v]`, initially 0. When task u is removed, its finish is `start[u] + d[u]`; update the answer with it, and for each arrow `u → v` set `start[v] = max(start[v], finish)`. Print the largest finish.

## Why it works
A task is removed only after all tasks pointing into it, so its `start` already holds the maximum of their finish times: the earliest moment it can begin. Starting any earlier would break a rule, and nothing forces it later because workers are unlimited. The largest finish is therefore the earliest moment everything is done.

## Complexity
$O(n + m)$ time and memory. The answer can reach 2·10^9, beyond 32-bit signed range, so use 64 bits.

## Pitfalls
- Adding durations along the first path found: you need the longest, which is a maximum over all predecessors.
- Summing all durations: that is the time for one worker, not unlimited ones.
- 32-bit overflow on a long chain.
