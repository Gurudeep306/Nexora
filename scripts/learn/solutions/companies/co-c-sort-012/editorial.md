## Intuition
Only three values exist, so a general sort is overkill. Count how many 0s, 1s and 2s there are, then write that many of each.

## Approach
`cnt[0..2]`; add one per value. Print cnt[0] zeros, cnt[1] ones, cnt[2] twos.

The one-pass alternative is the Dutch national flag: pointers `lo`, `mid`, `hi`; a 0 at mid swaps to lo (both move), a 1 just moves mid, a 2 swaps to hi (hi moves back, mid stays).

## Why it works
A sorted array of 0s, 1s and 2s is fully described by the three counts.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- In the Dutch flag pass, after swapping a 2 to the end, do not move mid: the value that came back has not been checked yet.
