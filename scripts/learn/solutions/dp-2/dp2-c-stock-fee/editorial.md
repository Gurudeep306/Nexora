## Intuition
Two states again, holding or free. The fee only changes the sell arrow: selling earns the price minus the fee. Now small rises are not worth a trade, and the state machine decides that by itself.

## Approach
`hold = −p[0]`, `free = 0`. Each day:
`hold' = max(hold, free − p)`, `free' = max(free, hold + p − f)`. Print `free`.

1 3 2 8 4 9 with f = 2: buy 1, sell 8 (+5), buy 4, sell 9 (+3): 8.

## Why it works
The states and moves describe every plan exactly, with the fee attached to each sale; each state keeps the best profit over all histories that end in it. Summing all rises would pay the fee once per rise, which is wrong here.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Charge the fee once per trade (on the sale), not on both buy and sell.
- Don't use the "sum of rises" shortcut: with a fee, merging neighbouring trades saves fees.
