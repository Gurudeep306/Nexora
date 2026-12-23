## Intuition
Every measurement fixes a difference between two weights. Inside a group of samples linked by measurements, every weight is known relative to one chosen sample (the root), so any difference inside the group is known. Across groups nothing is known.

## Approach
Keep a union-find with `off[v] = weight[v] − weight[parent(v)]`; after `find`, it is relative to the root. For `! a b w`: if a and b are in different groups with roots ra and rb, hang rb under ra with `off[rb] = off[a] + w − off[b]`. For `? a b`: if the roots differ, print UNKNOWN; otherwise print `off[b] − off[a]`.

## Why it works
After `find`, weight[a] = W(ra) + off[a] and weight[b] = W(rb) + off[b]. The measurement says weight[b] − weight[a] = w, so W(rb) − W(ra) = off[a] + w − off[b], which is exactly the offset we store for rb. Path compression keeps the meaning: a node's offset to the root is the sum of the offsets along its path.

## Complexity
$O((n + q)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Sign: the question asks how much heavier b is than a, so the answer is off[b] − off[a], not the reverse.
- Chains of measurements can add up past 2³¹: use 64-bit offsets.
