## Intuition
Hoare's partition walks two pointers towards each other. i stops at a value that should not be on the left (≥ p) and j at a value that should not be on the right (≤ p). Swapping them fixes both at once. When the pointers meet or cross, the array is split.

## Approach
Follow the pseudocode exactly, with p = a[0], i = −1, j = n: move j left until a[j] ≤ p, move i right until a[i] ≥ p; if i < j swap, otherwise return j. Print j and the array.

For 5 3 8 4 9 1 6 2 7: swap 5 and 2, then 8 and 1; then i stops at 9 (index 4) and j at 4 (index 3), so j = 3 and the array is 2 3 1 4 9 8 6 5 7.

## Why it works
Values passed by i are < p and values passed by j are > p, and each swap leaves a value ≤ p behind i and a value ≥ p behind j. When i ≥ j, everything at or left of j is ≤ p and everything right of j is ≥ p. The pointers never run off the ends: the pivot itself stops i in the first round, and after any swap the swapped values act as stoppers.

## Complexity
O(n) time and O(1) extra memory, with about three times fewer swaps than Lomuto on random input.

## Pitfalls
- Use the "do … while" form: move first, then test. Testing first loops forever on equal values.
- The pivot does not necessarily end at index j; Hoare only splits the array.
- Values equal to p stop both pointers. That is what keeps splits balanced when there are many duplicates.
