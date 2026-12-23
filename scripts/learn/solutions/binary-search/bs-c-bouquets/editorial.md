## Intuition
Waiting longer only opens more flowers, so the number of bouquets possible on day d never falls. Binary search the first day on which it reaches m. Counting bouquets for a fixed day is one pass: count runs of open flowers and cut a bouquet every k in a row.

## Approach
If m · k > n, there are not enough flowers: print −1. Otherwise search d in [min(b), max(b)] with the first-true template. check(d): walk the row with a run counter; an open flower (b ≤ d) adds 1 and, when the run reaches k, makes a bouquet and resets the run; a closed flower resets the run. It succeeds when bouquets ≥ m.

For 7 7 7 7 12 7 7, m = 2, k = 3: on day 7 the runs are 4 and 2, giving one bouquet; on day 12 all 7 flowers are open, giving 2. The answer is 12.

## Why it works
Cutting a bouquet as soon as k adjacent flowers are open is optimal: taking the leftmost possible group never blocks a later one. The count is monotone in d, and on day max(b) every flower is open, which makes ⌊n / k⌋ ≥ m bouquets, so the answer lies in the range.

## Complexity
O(n log(max b)): about 30 checks of O(n). O(n) memory.

## Pitfalls
- m · k can reach 4·10¹⁰: compute it in 64 bits before comparing with n.
- A closed flower breaks the run: the bouquet needs adjacent flowers.
- The answer is always one of the bloom days, but searching the whole range is just as fast.
