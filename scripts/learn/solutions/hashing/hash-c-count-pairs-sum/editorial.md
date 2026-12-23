## Intuition
Same idea as two sum, but instead of stopping at the first pair we **count**: when a[j] arrives, every earlier copy of k − a[j] forms one pair with it.

## Approach
Keep `seen[value] = how many times seen so far`. For each x: add `seen[k − x]` to the answer, then increase `seen[x]`.

For 1 1 1 1 and k = 2: the four values add 0, 1, 2, 3 pairs: 6 in total.

## Why it works
Each pair (i, j) with i < j is counted exactly once: at step j, when a[i] is already in `seen`. Updating after the lookup stops x pairing with itself.

## Complexity
O(n) expected time, O(n) memory.

## Pitfalls
- The answer reaches n(n − 1)/2 ≈ 2·10¹⁰: use a 64-bit counter.
- Counting both (i, j) and (j, i) doubles the answer.
