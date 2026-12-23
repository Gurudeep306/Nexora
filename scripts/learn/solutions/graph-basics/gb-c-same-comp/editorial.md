## Intuition
The graph never changes, so do the work once. Give every node the number of its component (a label). Then "is there a path between u and v?" is just "do u and v have the same label?", one comparison per question.

## Approach
Run the component loop, and instead of only counting, write `comp[x] = c` for every node painted in the c-th traversal. For each question, print YES if `comp[u] == comp[v]`.

## Why it works
Two nodes are joined by a path exactly when they lie in the same component, and each component gets one distinct label. u = v trivially has the same label, so the answer is YES.

## Complexity
$O(n + m)$ to label, then $O(1)$ per question: $O(n + m + q)$. A fresh BFS per question would be $O(q(n + m))$, about 3·10^10 here.

## Pitfalls
- Running a search per question: correct but far too slow at these limits.
- If edges were *added* between questions, labels would go stale. That online version needs the disjoint set union structure, coming in the MST chapter.
