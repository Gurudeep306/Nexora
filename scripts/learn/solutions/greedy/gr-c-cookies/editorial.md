## Intuition
Serve the least greedy child first, with the smallest cookie that satisfies them. Big cookies stay free for greedy children; tiny cookies that satisfy nobody are thrown away.

## Approach
Sort greeds and sizes. Walk the cookies from smallest; keep `i`, the least greedy child not yet served. If `s[j] ≥ g[i]`, serve child i (`i++`). Either way move to the next cookie. The answer is `i`.

## Why it works
Exchange argument: take an optimal assignment. If child 1 (least greedy) does not get the smallest sufficient cookie c, swap so that it does: whoever had c gets child 1's cookie (≥ c), or c simply moves to child 1. No happy child becomes unhappy. A cookie smaller than g[i] fits no remaining child, because all of them are at least as greedy.

## Complexity
$O(n \log n + m \log m)$ for sorting, then $O(n + m)$.

## Pitfalls
- Sort **both** lists.
- Stop matching when children run out (`i < n`).
