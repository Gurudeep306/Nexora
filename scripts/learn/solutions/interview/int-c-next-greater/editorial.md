## Intuition
Looking right from every student is O(n²) on a falling line. Turn it round: walk left to right and keep the students who are **still waiting** for someone taller. A newcomer answers everyone shorter at the top of that waiting stack.

## Approach
Keep a stack of indices whose answer is not known yet; their heights never rise from bottom to top. For each i: while the top is shorter than a[i], pop it and set its answer to a[i]. Push i. Whoever is left at the end gets −1.

Example: `4 5 2 25 7 8`: 5 answers 4; 25 answers 2 and 5; 8 answers 7. Output `5 25 25 -1 8 -1`.

## Why it works
When a[i] arrives, the stack holds, in order, every earlier student with nobody taller between them and i. The first of those that a[i] beats has its first taller student at i, since nobody between was taller (they would have popped it). The pops stop at the first student at least as tall, and everyone below is taller still, so nothing is missed.

## Complexity
Each index is pushed and popped at most once: O(n) time, O(n) memory.

## Pitfalls
- "Strictly taller": pop only when the top is **smaller**, so equal heights keep waiting.
- Storing heights instead of indices loses where to write the answer.
