## Intuition
Library heaps cannot change a key in place, because they do not tell you where an entry sits. Instead, push the item again with its new key and leave the old entry where it is. When an entry reaches the top, compare it with the item's current key: if they differ, it is outdated, so throw it away.

## Approach
1. Push (key[i], i) for every item (heapify).
2. `set i v`: key[i] = v; push (v, i).
3. `min`: while the top (k, i) has k ≠ key[i], pop it. Print the top's i and k.

The heap orders by (key, item), so ties go to the smaller item.

## Why it works
Each item's current key has an entry in the heap (pushed by its last `set`, or at the start). An outdated entry is never reported, because it is checked against key[i] at the top. So the top after cleaning is the smallest (key, item) among current entries. An outdated entry with the same key as the current one is harmless: it reports the right pair.

## Complexity
O(log(n + q)) per `set`, amortised O(log(n + q)) per `min`, since each entry is popped once. Memory O(n + q).

An *indexed heap* (keeping each item's position) does the same in place with sift-up or sift-down; this is "decrease-key" in Dijkstra and Prim.

## Pitfalls
- Never pop the top during `min` once it is valid: the minimum is still in the set.
- Raising a key also creates an outdated entry, this time a too-small one: the check handles both directions.
