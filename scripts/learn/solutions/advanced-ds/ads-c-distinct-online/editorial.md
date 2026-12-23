## Intuition
Count each value of a[l..r] at one chosen position only: its **last** position inside the range. In the prefix a[1..r], put a mark at the last position of every value. A value appears in a[l..r] exactly when its last position up to r is at least l. So the answer is "how many marks are at positions ≥ l" in the marking for prefix r. A persistent tree stores that marking for every r.

## Approach
1. Version 0 has no marks. Going from version i to version i + 1 (adding a[i]): if a[i] appeared before at position p, remove the mark at p (add −1 there), then add a mark at i. Each step makes O(log n) new nodes.
2. Decode l and r with the previous answer.
3. In version r, sum the marks at positions l − 1 … n − 1 (0-based): walk down, adding whole right halves that lie inside.

Sample: a = 1 2 1 3 2 2 4 1. Up to r = 4 the last positions are 1 → 2, 2 → 1, 3 → 3 (0-based), all ≥ 0, so a[1..4] has 3 values. Then 1 5 decodes to (2, 6): marks for 1 (2), 3 (3), 2 (5) are all ≥ 1: 3 again.

## Why it works
In version r, each value present in a[0..r−1] has exactly one mark, at its last position before r. That position is at least l − 1 (0-based) exactly when the value occurs somewhere in a[l..r]. So counting marks at positions ≥ l − 1 counts each value of the range once.

## Complexity
Two updates per element: O(n log n) time and memory. Each question O(log n).

## Pitfalls
- The tree is over **positions**, not values; values only decide which old mark to remove.
- Allocate memory for two updates per element (about 2n·(log₂ n + 2) nodes).
- Decode with the previous answer before using l and r.
