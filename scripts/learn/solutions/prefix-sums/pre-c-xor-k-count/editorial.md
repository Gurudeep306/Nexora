## Intuition
The XOR of a[i..j] is X[j + 1] ⊕ X[i]. It equals k exactly when X[i] = X[j + 1] ⊕ k: the "count subarrays with sum k" pattern with ⊕ in place of + and −.

## Approach
Keep counts of earlier prefix XORs, starting with {0: 1}. For each value: x ^= a[j]; add `seen[x ^ k]`; then `seen[x] += 1`.

For 4 2 2 6 4 with k = 6: prefixes 0 4 6 4 2 6; matches give 4 subarrays: [4, 2], [4, 2, 2, 6, 4], [2, 2, 6], [6].

## Why it works
Each subarray is one pair i < j + 1 of prefix positions, and X[i] ⊕ X[j + 1] = k ⇔ X[i] = X[j + 1] ⊕ k (XOR both sides by X[j + 1]). The loop counts every valid left end for each right end exactly once.

## Complexity
O(n) expected with a hash map, O(n) memory. (Values below 2³⁰ are too many for a plain array; sorting pairs also works.)

## Pitfalls
- Start with seen[0] = 1 so subarrays from index 0 count.
- k = 0 asks for subarrays with XOR 0: the same code works.
- 64-bit count.
