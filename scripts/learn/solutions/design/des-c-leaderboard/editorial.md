## Intuition
Scores change often and `top k` is asked less often, so keep the scores in a hash map (O(1) updates) and compute the top k only when asked: keep a min-heap of the k best scores seen so far while walking all scores.

## Approach
- `score[p]`: add to it; `reset` deletes it.
- `top k`: walk all scores with a min-heap of size k: push each score, and pop the smallest whenever the heap holds more than k. The heap then holds the k largest; print their sum.

## Why it works
After each step, the heap holds the k largest scores among those walked: a new score enters, and if there are too many, the smallest leaves, which cannot be among the k largest. With fewer than k players, the heap holds them all.

## Complexity
`add`, `reset`: $O(1)$. `top k`: $O(P \log k)$ for P players. If `top` were as frequent as updates, keep the scores in a balanced tree (or a sorted multiset) instead and walk its k largest.

## Pitfalls
- `reset` removes the player; a later `add` starts again from 0.
- Sums reach $10^4 \cdot$ big scores: use 64-bit integers.
