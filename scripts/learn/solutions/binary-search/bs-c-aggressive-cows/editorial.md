## Intuition
Fix a gap g and ask: can k cows all be at least g apart? Place the first cow in the leftmost stall and each next cow in the first stall at least g past the previous one. A smaller gap is always easier, so the answers are yes, yes, …, no: binary search the last yes.

## Approach
Sort the positions. Search g in [1, p[n − 1] − p[0]] with the last-true template (mid rounds up). check(g): count = 1, last = p[0]; for each later stall x, if x − last ≥ g, place a cow there (count++, last = x). It succeeds when count ≥ k.

For stalls 1 2 4 8 9 and k = 3: g = 3 places cows at 1, 4, 8; g = 4 places only 1 and 8 (9 is too close). The answer is 3.

## Why it works
Greedy placement fits the most cows for a fixed gap: by an exchange argument, moving any cow of an optimal placement left to the greedy stall never breaks a gap. So check is exact, and since it is monotone, the template finds the largest g that works. g = 1 always works because positions differ.

## Complexity
O(n log n) to sort, then O(n log(range)) for about 30 checks. O(n) memory.

## Pitfalls
- Sort the positions first; the input is in any order.
- The last-true template needs mid to round up.
- Counting cows past k can stop early; it does not change the answer.
