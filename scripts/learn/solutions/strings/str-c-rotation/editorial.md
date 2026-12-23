## Intuition
Write a twice in a row: `waterbottlewaterbottle`. Every rotation of a appears inside it as a block of length n, and nothing else of that length does.

## Approach
If the lengths differ, NO. Otherwise search for b inside `a + a`; YES if found.

## Why it works
Rotating a by k gives `a[k..n−1] + a[0..k−1]`, which is exactly the length-n block of `a + a` starting at k. Conversely every length-n block of `a + a` starting at k < n is such a rotation.

## Complexity
With the library search: $O(n^2)$ worst case here, fine for n ≤ 2000. KMP (String algorithms chapter) makes it $O(n)$.

## Pitfalls
- The length check matters in general: `a` is inside `aa + aa` but is not a rotation of `aa`.
