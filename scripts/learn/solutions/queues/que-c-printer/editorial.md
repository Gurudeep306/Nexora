## Intuition
Do exactly what the printer does, with a queue of (priority, job). The only question at each step is "is any waiting job more urgent?". Priorities are only 1 to 9, so keep a count per priority and the answer is instant.

## Approach
Queue every job and count each priority. Repeat: dequeue (p, i). If some priority above p still has a count, enqueue (p, i) again. Otherwise print it: one more minute, lower `count[p]`, and stop if i is job m.

## Why it works
The counts always describe the jobs still waiting, so the check matches the rule. While the highest waiting priority is P, every turn either prints a job of priority P or moves a lower one back, and all priority-P jobs are printed within one trip round the queue.

## Complexity
At most one trip round the queue per priority level: about 9n queue operations, $O(n)$ with the check over 9 counts. Memory $O(n)$.

## Pitfalls
- Compare with the jobs still waiting, not with the starting list.
- Equal priority does not send a job back: only a strictly higher one does.
