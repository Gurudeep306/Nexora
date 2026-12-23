## Intuition
Comparing subtrees as long strings costs O(n) per subtree. Instead give every **distinct** subtree a small id. A subtree is fully described by three things: its left subtree's id, its value, and its right subtree's id. So working bottom-up, look that triple up in a map: seen before → same id; new → next id.

## Approach
1. Empty child → id 0.
2. In postorder, for each node x: `key = (id(L[x]), val[x], id(R[x]))`. If `key` is new, give it the next id. Set `id(x)` and increase `count[id(x)]`.
3. Print how many ids have `count ≥ 2`.

On `2 1 1`: both leaves `1` get the same id, which occurs twice → answer 1.

## Why it works
By induction: two subtrees are identical exactly when their roots' values match and their left and right subtrees are identical, that is, when their triples are equal. So equal ids ⇔ identical subtrees.

## Complexity
O(n) expected time with a hash map, O(n) memory.

## Pitfalls
- Counting occurrences instead of distinct shapes: three copies of a subtree still count once.
- String keys built by concatenating child strings grow to O(n²) total length on a chain; ids keep each key at three numbers.
