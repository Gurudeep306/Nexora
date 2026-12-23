## Intuition
Look at the last move onto step n: it came from step n − 1, n − 2 or n − 3. So ways(n) = ways(n − 1) + ways(n − 2) + ways(n − 3), with ways(0) = 1 (standing at the bottom is one way) and ways(negative) = 0. Without a memo this tree has about 1.84ⁿ nodes; with one, n + 1 values.

## Approach
Recursive `ways(i)` with a memo array: return 1 for i = 0, 0 for i < 0, the stored value if any, else the sum of the three smaller calls mod 10⁹ + 7, stored.

## Why it works
Every climb is counted once, by its last move. The memo turns the tree into n + 1 computations.

## Complexity
Time and space $O(n)$; the recursion is at most n = 1000 deep.

## Pitfalls
- Take the mod after each addition so the sum of three values stays small.
