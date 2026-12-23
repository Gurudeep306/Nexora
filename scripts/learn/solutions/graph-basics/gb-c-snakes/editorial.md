## Intuition
Each square is a node. From square u, one turn reaches u + 1 … u + 6, except that landing on a snake or ladder sends you straight to its other end. So the edges from u go to `jump[u + d]` for d = 1 … 6. Every turn costs one, so fewest turns is BFS from square 1.

## Approach
Make `jump[x] = x` for every square, then set `jump[a] = b` for each snake or ladder. BFS from 1: pop u, and for d = 1 … 6 with u + d ≤ N, let v = `jump[u + d]`. If v is unseen, set `dist[v] = dist[u] + 1` and push it. Print `dist[N]`.

## Why it works
A turn is "pick d, move, and maybe jump". That is a single edge from u to `jump[u + d]`, all of cost one, so BFS gives the fewest turns. The square you land on before a jump is never a place you can stand, which is why we mark v (where you end up) and not u + d. Snakes can make the answer worse but never break BFS: going backwards is just another edge, and seen squares are not pushed again.

## Complexity
$O(6N)$ = $O(N)$.

## Pitfalls
- Marking `u + d` as visited instead of `jump[u + d]`: the square under a ladder's foot is never a resting place, and marking it can block other ways in.
- Moving past N: the rule says you cannot, so stop at u + d ≤ N.
- Greedy "always take the biggest ladder": a smaller ladder can lead to a better one. BFS checks all choices.
