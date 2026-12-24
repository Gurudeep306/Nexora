## Intuition
The inorder gives the keys sorted, and on a sorted list the two-pointer trick finds a pair with a given sum in one pass: start with the smallest and the largest key; if their sum is too small, the smallest key cannot be in any pair, so move it up; if too big, move the largest down.

## Approach
1. Walk the tree in inorder to get the keys sorted.
2. For each target x: i at the start, j at the end. While i < j: if the sum equals x answer `YES`; if it is smaller move i right; else move j left.
3. If the pointers meet, answer `NO`.

The same idea works on the tree itself with two stack iterators (one walking inorder forward, one backward), using O(h) memory instead of O(n).

Sample: target 100 in `20 30 40 50 60 70 80`: 20 + 80 = 100, `YES`. 160 would need 80 twice: `NO`.

## Why it works
When `a[i] + a[j] < x`, every pair using a[i] has a partner ≤ a[j], so its sum is also < x: a[i] can be dropped. The mirror holds when the sum is too big. Nothing that could form the pair is ever thrown away.

## Complexity
O(n·h) to build, O(n) per target.

## Pitfalls
- The two keys must be different: i < j, never i = j.
- Targets up to 2·10⁹: sums need 64-bit integers in C, C++ and Java.
