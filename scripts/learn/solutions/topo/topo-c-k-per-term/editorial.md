## Intuition
With a limit of k courses, the greedy "take any k free courses" can fail: picking a course that unlocks a long chain matters. With n ≤ 15 we can afford to remember exactly which courses are done (a bitmask) and search over all choices.

## Approach
Let `need[x]` be the mask of courses x requires. `dp[mask]` is the fewest semesters after which exactly the courses in `mask` are done. From a reachable mask, find the free courses `avail` (not done, all requirements in `mask`). If there are at most k, take them all. Otherwise try every subset of `avail` with exactly k courses. Each choice leads to `mask | chosen` with one more semester. Process masks in increasing order; the answer is `dp[full]`.

## Why it works
Taking a free course earlier never hurts: it only makes more courses free later, and any plan that delays it can swap it in without breaking a rule or the limit. So each semester takes min(k, |avail|) courses, and trying every way to choose them covers every sensible plan. Masks only grow, so increasing order processes each mask after everything that leads to it.

## Complexity
At most $O(3^n)$ subset steps over all masks in the worst case, and far fewer in practice, since only reachable masks are expanded. For n = 15 this is well within limits.

## Pitfalls
- Greedy by "most dependants" or "smallest number": there are small cases where both lose a semester.
- Taking fewer than k courses when more are free: never better, and it blows up the search.
- Enumerating every subset of all n courses instead of subsets of `avail`.
