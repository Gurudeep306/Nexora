## Intuition
Hold the first value as the best and replace it with any larger one: the same idea as the tallest card, with three cards.

## Approach
`best = a; if b > best: best = b; if c > best: best = c`. Values reach $10^{18}$, so use 64-bit integers (and `BigInt` in JavaScript).

## Why it works
After the two comparisons `best` is at least each of a, b and c, and it is one of them.

## Complexity
$O(1)$.

## Pitfalls
- Two values can be 9007199254740993 and 9007199254740992, which plain JavaScript numbers cannot tell apart.
- Equal values: any of them is the right answer, since they print the same.
