## Intuition
When a new value x enters the window, every older value smaller than or equal to x can never be the maximum again: x is at least as big and stays in the window longer. Throw those away. What is left, from front to back, is a decreasing list of candidates, and the front is the maximum.

## Approach
Keep a deque of indices whose values decrease from front to back. For each index i:
1. Pop from the back while the back's value ≤ a[i]. Push i at the back.
2. If the front index has left the window (≤ i − k), pop it from the front.
3. Once i ≥ k − 1, the front's value is the window's maximum.

## Why it works
Every index removed from the back is dominated by a newer, at-least-as-big value, so it is never needed. The deque therefore stays decreasing and holds every value that could still be a maximum; the front is the largest of them. Old indices only leave from the front, because the front is always the oldest.

## Complexity
Each index is pushed once and popped at most once: $O(n)$ time, $O(k)$ memory.

## Pitfalls
- Store indices, not values: you need them to know when the front leaves the window.
- Using `<` instead of `≤` when popping also works but keeps equal values; either way, check the front by index.
- A heap gives $O(n \log n)$; recomputing each window is $O(nk)$ and too slow.
