## Intuition
Function calls nest, so the call stack is a stack. Only the function on top is running. Every log line tells us how long the top has been running since the last event, so charge that time to it.

## Approach
Keep the stack of running ids and `prev`, the first time unit not yet charged.
- `start t`: if a function is running, charge it `t − prev`. Push the id; `prev = t`.
- `end t`: charge the top `t − prev + 1` (the end is at the **end** of unit t) and pop; `prev = t + 1`.

## Why it works
Between two consecutive events exactly one function runs: the top of the stack. The `+1` on an end, and `prev = t + 1` after it, make the time units add up exactly.

## Complexity
$O(m)$ time, $O(m)$ memory for the stack.

## Pitfalls
- Treating `end t` as the start of unit t: you lose one unit per call.
- Forgetting to pause the caller when a new function starts.
- Recursive calls: the same id may be on the stack many times; that is fine.
