## Intuition
Moving a block to the front of an array shifts everything: O(n) per operation. In an implicit treap, a block is one subtree after two splits, and gluing pieces in another order is two merges. No values move at all; only O(log n) links change.

## Approach
1. Build an implicit treap of the playlist (ordered by position, with subtree sizes).
2. For each (l, r): split into A = the first l − 1 songs, B = the next r − l + 1, and C = the rest.
3. Merge them in the order B, A, C.
4. Print the in-order walk.

Sample: 1 2 3 4 5 6, move 3..4 → 3 4 1 2 5 6, move 5..6 → 5 6 3 4 1 2, move 2..2 → 6 5 3 4 1 2.

## Why it works
split(t, k) returns the first k elements and the rest, each as a valid treap in the same order. merge(x, y) returns a treap whose order is all of x followed by all of y. So merge(merge(B, A), C) has exactly the order B, A, C, which is the playlist after moving the block to the front.

## Complexity
Two splits and two merges: expected O(log n) per operation. O((n + m) log n) in total.

## Pitfalls
- Positions are 1-based in the input: the first piece has l − 1 songs.
- split by size, never by value: the values are only carried along.
- Merging in the wrong order (A, B, C) puts the block back where it was.
