## Intuition
Two ways, both standard. Put every value in a **set** (which keeps one copy of each) and print its size. Or **sort** and count the places where a value differs from the one before it.

## Approach
Hash set: insert all values, print the size. Sorting: after sorting, equal values sit together, so count positions $i$ where $i = 0$ or $a_i \ne a_{i-1}$.

## Why it works
A set stores each distinct value once. In a sorted array each distinct value forms one run, and each run has exactly one first position.

## Complexity
Hash set: $O(n)$ on average. Sorting: $O(n \log n)$. Both pass easily.

## Pitfalls
- Comparing every pair is $O(n^2)$: too slow for $2\cdot10^5$.
- In C there is no set: sort, then count runs.
