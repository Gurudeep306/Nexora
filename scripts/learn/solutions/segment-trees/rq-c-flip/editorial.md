## Intuition
Flipping every switch in a range turns its count of ones into (length − ones). So a fully covered node can flip at once and keep a tag "my children are flipped". Two flips cancel, so the tag is one bit that toggles.

## Approach
1. Each node keeps ones (how many switches are on in its range) and flip (a pending flip for its children).
2. apply(v, len): ones[v] = len − ones[v]; flip[v] ^= 1.
3. push(v): if flip[v], apply both children and clear it.
4. Flip l r and count l r are the usual lazy walks: push before going down, ones = left + right on the way back.

In the sample `101100`, flipping 2 … 5 gives `110010`, which has 3 ones.

## Why it works
After a flip every 0 in the range is a 1 and every 1 is a 0, so the number of ones becomes length − ones. Composition is XOR: flipping twice is no change, so one bit per node records everything pending.

## Complexity
O(n) build, O(log n) per operation.

## Pitfalls
- Toggle the tag (^= 1); setting it to 1 breaks two flips in a row.
- Read the switches as one string, not as separate numbers.
