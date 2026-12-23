## Intuition
A letter in the pattern follows exactly one edge, just like a normal search. A dot can be any letter, so at a dot the search must try every child. Doing that depth first, a branch is dropped as soon as the next letter has no edge.

## Approach
1. `add w`: ordinary insert with a ★ on the last node.
2. `find p`: `match(node, i)`: if i = |p|, answer whether node has ★. If p[i] is a letter, follow that edge (missing → false). If it is a dot, return true if `match(child, i + 1)` holds for any child.

In the sample, `.ad` tries b, d and m at the dot; `bad` succeeds immediately. `pad` fails at the root because there is no edge p.

## Why it works
The recursion explores exactly the trie paths that spell strings matching p up to position i. Reaching the end of p on a ★ node means one of the stored words matches.

## Complexity
A pattern with no dots costs O(L). Each dot can multiply the branches by up to 26, so with at most 2 dots a find costs O(26² · L) in the worst case, and much less in practice because missing edges prune.

## Pitfalls
- Lengths must match: a ★ is needed exactly at the end of the pattern, not before.
- Return as soon as one branch succeeds.
