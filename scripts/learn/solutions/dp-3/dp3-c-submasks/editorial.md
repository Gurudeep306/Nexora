## Intuition
Counting down from the mask and keeping only numbers that fit inside it wastes time on every number that does not. The trick `sub = (sub − 1) & mask` jumps straight to the next smaller subset: subtracting 1 turns the lowest one-bit into 0 and every bit below it into 1, and the AND keeps only the bits the mask allows.

## Approach
- Start with `sub = mask` and record it.
- While `sub > 0`: set `sub = (sub − 1) & mask` and record it.
- The last recorded value is 0, the empty set. A mask with k one-bits has 2ᵏ subsets.

For mask 11 (binary 1011): 11, 10, 9, 8, 3, 2, 1, 0: eight subsets.

## Why it works
Think of the mask's one-bits squeezed together into a k-bit counter. Subtracting 1 from that counter is exactly "lowest set bit off, all lower allowed bits on", which is what `(sub − 1) & mask` does on the spread-out bits. So the loop counts the k-bit counter down from 2ᵏ − 1 to 0, visiting each subset once, in decreasing order.

## Complexity
$O(2^k)$ time for a mask with k one-bits, which is the size of the output.

## Pitfalls
- Stop after printing 0; `(0 − 1) & mask` is the mask again, so a loop on `sub != mask` never ends.
- Don't forget the empty set: it is a subset of every mask.
