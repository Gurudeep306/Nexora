## Intuition
At each stall there are only two situations worth remembering: the best total if you **run** this stall, and the best if you **skip** it. Running it means the previous one was skipped.

## Approach
`take = skip = 0`. For each earning x: `take, skip = skip + x, max(take, skip)`. Print `max(take, skip)`.

Example: `2 7 9 3 1`: run 2, 9 and 1 for 12.

## Why it works
Let take(i) be the best total over stalls 0..i that runs stall i, and skip(i) the best that does not. Running i forbids i − 1, so take(i) = skip(i−1) + a[i]; skipping i leaves i − 1 free, so skip(i) = max(take(i−1), skip(i−1)). Every valid choice is one of the two, so the larger at the end is the answer.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Updating `take` first and then using the new `take` for `skip`: update both from the old values.
- Totals reach 10¹⁴: 64-bit.
