## Intuition
Do not guess the deck: replay the reveal on positions instead of cards. Put positions 0 … n−1 in a queue and run the reveal rule on them. The first position revealed must hold the smallest card, the second revealed the next smallest, and so on.

## Approach
Sort the cards. Queue the positions 0, 1, …, n−1. For each card in increasing order: dequeue a position p and put the card there; then, if the queue is not empty, move its front position to the back (the "next card goes to the bottom" step).

## Why it works
The reveal process only depends on positions, not on the values in them. Running it on positions tells us the exact order in which positions are revealed. Filling those positions with the sorted cards makes the revealed sequence sorted.

## Complexity
Sorting is $O(n \log n)$; the queue simulation is $O(n)$. Memory $O(n)$.

## Pitfalls
- Skip the "move to bottom" step after the last card: the queue is empty.
- Simulating on values and searching for the arrangement by trial is exponential.
