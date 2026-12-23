## Intuition
The rest day makes "not holding" two different situations: you **just sold** today (so tomorrow you may not buy), or you are **resting** and free to buy. Together with **holding**, that is three states, and each day each state takes the best allowed way in.

## Approach
Day 0: `hold = −p[0]`, `sold = −∞`, `rest = 0`. Each later day, from yesterday's values:
- `hold' = max(hold, rest − p)` (keep, or buy after resting);
- `sold' = hold + p` (sell what you held);
- `rest' = max(rest, sold)` (keep resting, or this is the day after a sale).

Print `max(sold, rest)`.

1 2 3 0 2: buy 1, sell 2, rest, buy 0, sell 2: 3.

## Why it works
At the end of each day you are in exactly one of the three states, and the arrows between them are exactly the moves the rules allow: buying needs yesterday's "rest", and "just sold" can only lead to "rest". Each state keeps the best profit of any history ending in it.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Buying from `sold` (the day right after a sale) breaks the rule.
- Use a very small number for "impossible", not 0.
