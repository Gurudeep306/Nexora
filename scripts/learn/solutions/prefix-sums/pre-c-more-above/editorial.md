## Intuition
Score a heavy day +1 and a light day −1; we want the longest stretch with a positive sum. With balance B after each day, a stretch (i, j] is good when B[j] − B[i] ≥ 1. The balance moves by exactly 1 per day, which gives a shortcut.

## Approach
Walk the days keeping `bal`, and remember `first[v]`, the first day the balance was v.
- If bal > 0, the whole prefix is good: best = j + 1.
- Otherwise, look up `first[bal − 1]`: the stretch after that day has sum exactly 1. best = max(best, j − first[bal − 1]).
Record `first[bal]` if it is new.

For 9 9 6 0 6 6 9 (t = 8): balances 1 2 1 0 −1 −2 −1. Days 1–3 are positive (best 3). At the last day bal = −1, first[−2] = day 5 (0-based): length 1. Answer 3.

## Why it works
For bal ≤ 0 we need an earlier balance ≤ bal − 1. Balances start at 0 and move by ±1, so the first time any value ≤ bal − 1 appears, bal − 1 itself appears first (to go below it you must pass through it). So `first[bal − 1]` is the earliest valid left end.

## Complexity
O(n) time; the balance lies in [−n, n], so `first` can be an array of size 2n + 1.

## Pitfalls
- A day equal to t is light, not heavy.
- Do not overwrite `first[v]`: we need the earliest day.
