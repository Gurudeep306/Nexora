## Intuition
This is next greater element, but the answer is the **distance** to it, not its value. Keep indices on the stack and subtract.

## Approach
For each day `i`: while the temperature on top is lower than `a[i]`, pop `j` and set `res[j] = i − j`. Push `i`. Days never popped keep 0.

## Why it works
Exactly as in next greater element: the day that pops `j` is the first strictly warmer day after it, because every day in between was not warmer than `j` (otherwise it would have popped `j` first).

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Popping on `≤`: a day of equal temperature is not warmer.
- Defaulting to −1 instead of 0.
