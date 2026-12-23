## Intuition
Three pointers split the array into four zones: smaller than p, equal to p, not yet looked at, and bigger than p. mid looks at the first unknown value and sends it to its zone.

## Approach
lo = mid = 0, hi = n − 1. While mid ≤ hi:
- a[mid] < p: swap a[lo] and a[mid], lo += 1, mid += 1.
- a[mid] = p: mid += 1.
- a[mid] > p: swap a[mid] and a[hi], hi −= 1 (mid stays: the value that arrived is unknown).
Print lo and mid, then the array.

For 4 9 4 1 7 4 2 with p = 4: the walk ends with 1 2 4 4 4 7 9, lo = 2, mid = 5.

## Why it works
Invariant: a[0..lo − 1] < p, a[lo..mid − 1] = p, a[mid..hi] unknown, a[hi + 1..] > p. Each case keeps it and shrinks the unknown zone by one, so the loop ends after n steps with no unknown values left.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- After swapping with hi, do not move mid: the new a[mid] has not been checked.
- After swapping with lo, mid can move: a[lo] was already known to equal p (or lo = mid).
