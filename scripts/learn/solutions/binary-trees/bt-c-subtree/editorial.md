## Intuition
T is a subtree of S when, at some node x of S, "the tree hanging from x" is the same tree as T. So reuse **Same tree?**: try every node of S as the starting point.

## Approach
1. Write `same(x, y)` exactly as in Same tree? (x in S, y in T).
2. For every node x of S, if `same(x, 1)` is true, print YES.
3. Otherwise print NO.

Because `same` also demands that empty slots match, a match with extra nodes below is rejected automatically.

## Why it works
"Some node of S together with all its descendants equals T" is literally "there is an x with same(x, root of T)". Checking every x covers every candidate.

## Complexity
O(|S| · |T|) time in the worst case (about 4·10⁶ here), O(h) stack. For huge trees, serialise every subtree of S into a canonical string or hash (postorder, with markers for empty children) and look T's code up in a set: O(|S| + |T|) expected.

## Pitfalls
- Serialising without empty-child markers: `1 2` could be `2` as a left or a right child.
- Plain string search on a serialisation without separators: `12` would match inside `112`. Wrap each value, for example `(12)`.
