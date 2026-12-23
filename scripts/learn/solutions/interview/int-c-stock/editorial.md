## Intuition
Brute force tries every buy day i and every later sell day j: O(n²). Fix the sell day j instead. The best buy day for it is simply **the cheapest day before j**, so one running minimum replaces the inner loop.

## Approach
Keep `low` (cheapest price so far) and `best` (best profit so far, starting at 0). For each later price x: if x is below `low`, it becomes the new `low`; otherwise selling today earns x − low, which may beat `best`.

Example: `7 2 5 1 6 4 3 8 2 9 5`. The minimum drops to 1 on day 3; selling at 9 on day 9 gives 8.

## Why it works
Any trade (i, j) earns p[j] − p[i] ≤ p[j] − min(p[0..j−1]), and the scan computes exactly that bound for every j. So the maximum over j of the bound is both reachable and an upper limit on every trade.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Start `best` at 0, not at p[1] − p[0]: when prices only fall, the right answer is "don't trade".
- Buying and selling on the same day is not a trade, but it gives profit 0 anyway, so it never changes the answer.
- n = 1 must print 0.
