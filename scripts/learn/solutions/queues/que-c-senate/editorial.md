## Intuition
Whoever acts next should ban the opponent who would act soonest: that opponent is the biggest threat. Put each party's senators in their own queue by turn order. Compare the two fronts: the earlier one bans the other and then waits for the next round.

## Approach
Queue the positions of R senators in `r` and of D senators in `d`. While both are non-empty: dequeue a from `r` and b from `d`. If a < b, R acts first: b is banned, and a goes back as `a + n` (its turn in the next round). Otherwise d gets `b + n`. When one queue is empty, the other party wins.

## Why it works
Banning the nearest upcoming opponent is never worse than banning a later one: the nearest one would act first, and banning a later one leaves that early threat in play. With this rule, each comparison of the two fronts is exactly one ban. Adding n keeps the senator in turn order behind everyone else of this round.

## Complexity
Every comparison removes one senator for good: $O(n)$ time and $O(n)$ memory.

## Pitfalls
- Banning the first opponent in the string (instead of the next one to act) gives wrong answers.
- Re-queue the winner with position + n, not its old position, or it acts twice in one round.
