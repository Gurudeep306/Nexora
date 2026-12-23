## Intuition
Every group must reach `target = total / k`. Put the numbers into k buckets one by one, biggest first, never letting a bucket pass the target. Three prunes make it fast: biggest first (dead ends show up early), and if two buckets hold the same amount, trying the second is pointless, because it is the same situation as the first.

## Approach
1. If `total % k != 0` or the largest number exceeds the target, answer NO.
2. Sort the numbers in decreasing order. `go(i)`: if `i == n`, return true (every bucket is exactly full). For each bucket j: skip it if `bucket[j] + a[i] > target`, or if an earlier bucket in this loop had the same load; else add a[i], recurse, remove it.

## Why it works
A YES answer is an assignment of every number to a bucket with no bucket over the target; since loads sum to total = k · target, no bucket over means every bucket exactly full. The search tries every assignment except ones that are copies of tried ones: two buckets with equal loads are interchangeable, so the second gives the same outcomes as the first.

## Complexity
Exponential in the worst case ($k^n$), but with n ≤ 16 and the prunes it finishes quickly. $O(n + k)$ space.

## Pitfalls
- The equal-load rule includes empty buckets: a number is tried in only one empty bucket.
- Check divisibility first: no search can fix a total that does not split evenly.
