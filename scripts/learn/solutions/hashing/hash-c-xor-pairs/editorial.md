## Intuition
XOR undoes itself: a ⊕ b = x exactly when b = a ⊕ x. So each value has exactly **one** partner value, just like two sum's t − a.

## Approach
Walk the array with `seen[value] = count so far`. For each a: add `seen[a ⊕ x]` to the answer, then increase `seen[a]`.

For 0 1 2 3 and x = 3: partners are 0↔3 and 1↔2: answer 2.

## Why it works
Pair (i, j), i < j, is counted once, at step j, because a[i] = a[j] ⊕ x was already counted in `seen`. The update after the lookup prevents pairing a[j] with itself when x = 0.

## Complexity
O(n) expected time, O(n) memory.

## Pitfalls
- The answer can reach about 2·10¹⁰ (all values equal, x = 0): 64-bit counter.
- In some languages `^` binds weaker than `==` or `+`: add brackets.
