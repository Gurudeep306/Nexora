## Intuition
This is the next-greater problem asking for a **distance** instead of a value. Keep the days still waiting for a warmer one on a stack; a warm day answers every cooler day on top of it.

## Approach
Walk the days. While the day on top of the stack is cooler than today, pop it and write `today − thatDay`. Push today. Days left on the stack keep the answer 0.

Example: `30 32 35 31 29 33 37 34` → `1 1 4 2 1 1 0 0`.

## Why it works
The stack holds the days with no warmer day yet, and their temperatures never rise from bottom to top (a warmer day would have popped the cooler ones under it). When today is warmer than the top, today is the first warmer day for it: every day in between was popped earlier or was not warmer. Popping stops at the first day at least as warm, and all days below are warmer still.

## Complexity
Each day is pushed and popped once: O(n) time, O(n) memory.

## Pitfalls
- Equal temperatures are not warmer: pop on `<`, not `≤`.
- Push indices, not temperatures: the answer is a distance.
