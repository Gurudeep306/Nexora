## Intuition
The order of the values does not change which pairs fit, so sort them. In a sorted list, if the smallest value plus the largest fits the budget, then the smallest value fits with **every** value in between too: that is j − i pairs counted in one step.

## Approach
Sort. Put `i` at the start and `j` at the end. While `i < j`: if `a[i] + a[j] ≤ T`, add `j − i` and move `i` right; otherwise move `j` left (`a[j]` is too big even beside `a[i]`, and every later `a[i]` is larger).

Example: `1 2 3 4 5`, T = 6: (1,5) fits → 4 pairs; (2,5) no; (2,4) fits → 2; (3,4) no. Total 6.

## Why it works
When `a[i] + a[j] ≤ T`, every `a[k]` with i < k ≤ j is at most `a[j]`, so all j − i pairs (i, k) fit, and `a[i]` has no other partner left to count. When `a[i] + a[j] > T`, every later `a[i']` is at least `a[i]`, so `a[j]` fits with none of them and can be dropped. Each step settles one value.

## Complexity
O(n log n) for the sort, then O(n) for the scan. Say this out loud: "the brute force is O(n²), about 5·10⁹ checks at n = 10⁵, too slow; sorting gets it to O(n log n)."

## Pitfalls
- The count reaches about 5·10⁹: 64-bit.
- a[i] + a[j] reaches 2·10⁹, past a 32-bit int: add in 64-bit.
