## Intuition
Only a left-mover meeting a right-mover that came **before** it collides. The right-movers still flying sit on a stack, the nearest one on top. A new left-mover fights the top again and again until it dies or nothing is left to hit.

## Approach
For each asteroid `x`: if it moves left, while the top moves right: a smaller top explodes (pop and keep fighting); an equal top explodes with `x` (pop, `x` dies); a bigger top kills `x`. If `x` survives, push it. Print the stack.

## Why it works
The stack is always the final state of the asteroids seen so far: some left-movers at the bottom (nothing can hit them anymore) and then right-movers. A new left-mover meets the nearest right-mover first, which is the top. A new right-mover hits nothing yet, so it is pushed.

## Complexity
$O(n)$: each asteroid is pushed and popped at most once.

## Pitfalls
- Colliding `-` followed by `+`: they fly apart.
- Forgetting the equal-size case: both explode.
- Print `EMPTY` when nothing survives.
