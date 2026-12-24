## Intuition
The score of a prefix p is the number of words passing through p's node. A word's total is the sum of the scores of its prefixes, which are exactly the nodes on its own path. So: insert everything with pass counts, then walk each word again and add up the counts along its path.

## Approach
1. Insert every word, adding 1 to `pass` at each node on its path.
2. For each word, walk its path again and sum `pass` over the nodes.

For `abc ab bc b`: pass(a) = 2, pass(ab) = 2, pass(abc) = 1, pass(b) = 2, pass(bc) = 1. So abc scores 2 + 2 + 1 = 5, ab 4, bc 3 and b 2.

## Why it works
pass(node) counts the words with that node's prefix, which is the score of that prefix. The prefixes of a word are the nodes on its path, so the sum along the path is the requested total.

## Complexity
O(S) time for total length S; the totals reach S · n, so use 64-bit integers.

## Pitfalls
- Overflow: a long word repeated many times gives totals above 2³¹.
- Two passes are needed: the counts must be final before summing.
