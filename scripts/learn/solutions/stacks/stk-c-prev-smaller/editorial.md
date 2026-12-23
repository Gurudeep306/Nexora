## Intuition
Look left from each element. Anything at least as big as the current value can never be the answer for later elements either: the current one is nearer and smaller. So throw those away and keep a stack whose values increase from bottom to top.

## Approach
For each `x`: pop while `top >= x`. Now the top (if any) is the nearest smaller value to the left, so record it (or −1). Push `x`.

## Why it works
The stack holds exactly the values that could still be "previous smaller" for something to the right. A popped value `y ≥ x` is hidden behind `x` forever: for any later element, `x` is closer and no bigger. After popping, the top is the nearest value left of `x` that is smaller.

## Complexity
$O(n)$ time (each value pushed and popped once), $O(n)$ memory.

## Pitfalls
- Popping on `>` only: then an equal value stays and is wrongly reported as "smaller".
- Answering before popping.
