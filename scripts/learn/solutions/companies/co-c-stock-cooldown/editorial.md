## Intuition
At the end of each day you are in one of three states: holding a share, just sold today, or resting with no share (free to buy tomorrow). Each state's best profit follows from yesterday's three.

## Approach
Start with `hold = −∞`, `sold = 0`, `rest = 0`. For each price x:
- `hold' = max(hold, rest − x)` (keep holding, or buy today from rest);
- `sold' = hold + x` (sell today);
- `rest' = max(rest, sold)` (stay out, or yesterday's sale finishes its cooldown).

Answer `max(sold, rest)` after the last day.

Example: `1 2 3 0 2` → buy 1, sell 2, rest, buy 0, sell 2 → 3.

## Why it works
The three states cover every situation, and each move follows the rules: a buy comes only from rest, which a sale reaches only one day later. So the cooldown is built into the transitions.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Update all three from yesterday's values (use temporaries); updating in place mixes today into today.
- Profit can reach about 10¹⁴: use 64-bit.
