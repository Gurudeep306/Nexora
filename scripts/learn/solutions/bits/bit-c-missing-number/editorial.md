## Intuition
XOR all of 0, 1, …, n together with all the given numbers. Every number that is present appears twice and cancels. The missing one appears once and survives.

## Approach
x = 0 XOR 1 XOR … XOR n; then XOR in each given value. Print x.

## Complexity
Time $O(n)$, memory $O(1)$.

## Pitfalls
- The sum formula n(n + 1)/2 minus the sum also works, but needs care with overflow in other settings; XOR never overflows.
