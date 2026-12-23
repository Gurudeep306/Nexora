## Intuition
The lower median is the value at position ⌈(n + m) / 2⌉ of the merged order. A merge produces values in exactly that order, so run it and stop when that position comes up. Nothing needs to be stored.

## Approach
need = (n + m + 1) / 2 (integer division). i = j = 0. Repeat need times: take the smaller of A[i] and B[j] (or the array that still has values) and remember it. The last value taken is the answer.

For A = 1 3 8 and B = 2 7: need = 3; the merge takes 1, 2, 3, so the answer is 3.

## Why it works
After k steps, the values taken are the k smallest of A and B together, in order (the merge invariant). So the value taken at step need is the one at position need of the merged order.

## Complexity
O(n + m) time in the worst case, O(1) extra memory. (A binary search can do it in O(log(n + m)); that comes in the binary search chapter.)

## Pitfalls
- Check whether an array is used up before reading from it.
- ⌈(n + m) / 2⌉ is (n + m + 1) / 2 with integer division.
