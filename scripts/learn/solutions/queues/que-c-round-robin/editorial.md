## Intuition
Round-robin is a queue by definition: the process at the front runs for one time slice, and if it still has work, it goes to the back of the line. Follow the rule exactly with a queue of (process, time left).

## Approach
Queue every process with its burst. Keep the clock `t = 0`. Repeat: dequeue (i, left), run `r = min(q, left)` units, `t += r`. If `left > r`, enqueue (i, left − r); otherwise `finish[i] = t`. Print `finish`.

## Why it works
The queue holds the ready processes in the order the scheduler will serve them, and each step does exactly what one time slice does. A process that finishes early gives up the CPU at once, so the clock moves only by the time actually used.

## Complexity
Each turn uses at least one time unit of some process, and a process takes `⌈b/q⌉` turns: $O(n + \sum b_i / q)$ queue operations, at most about 2·10⁶ here. Memory $O(n)$.

## Pitfalls
- Advance the clock by `min(q, left)`, not always by q.
- A finished process does not go back into the queue.
