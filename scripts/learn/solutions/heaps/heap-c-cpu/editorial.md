## Intuition
Two orders are in play: tasks *arrive* by time, and the CPU *chooses* by duration. Sort by arrival to know which tasks are available, and keep the available ones in a min-heap by (duration, index) to make each choice.

## Approach
1. Sort task indices by arrival time. Set the clock t = 0 and a pointer j into the sorted list.
2. While tasks remain: if the heap is empty and the next task arrives after t, jump t to its arrival. Push every task with arrival ≤ t. Pop the best (duration, index), output its index, and advance t by its duration.

For `(1,2) (2,4) (3,2) (4,1)`: T0 runs 1–3; at 3, T1 and T2 wait and T2 is shorter; at 5, T3 (1) beats T1 (4); then T1.

## Why it works
At every decision the heap holds exactly the tasks that have arrived and not run, so its minimum under (duration, index) is the task the rule picks. Jumping the clock when nothing is waiting models the idle CPU.

## Complexity
O(n log n). O(n) memory.

## Pitfalls
- The clock reaches about 2·10¹⁴: 64-bit.
- Do not jump the clock while tasks are waiting.
- Push *all* tasks that have arrived by the current time before choosing, including ones that arrived while the previous task ran.
