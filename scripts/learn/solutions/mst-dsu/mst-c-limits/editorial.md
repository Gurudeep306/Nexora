## Intuition
A bigger limit L only ever allows **more** roads. So if we answer the questions from the smallest L to the largest, the set of usable roads only grows, and union-find handles growing sets perfectly.

## Approach
Sort the roads by w and the questions by L, keeping each question's original position. Walk the questions in order; before answering one, union every road with w < L that hasn't been added yet (one pointer into the sorted roads). The answer is 1 if `find(a) = find(b)`, else 0. Write it at the question's original position.

## Why it works
When we answer a question with limit L, the union-find contains exactly the roads with w < L: we added all of them, and none with w ≥ L, because the pointer stops at the first road that is not strictly lighter. a and b can travel using those roads exactly when they are in one group.

## Complexity
$O(m \log m + q \log q + (n + m + q)\,\alpha(n))$ time, $O(n + m + q)$ memory.

## Pitfalls
- "Strictly less": a road with w = L is not allowed.
- Answer in the input order, not the sorted order.
- a = b is always 1.
