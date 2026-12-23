## Intuition
The same merge walk as for distinct common values, but now each match uses up one copy from each side. A value with x copies in A and y in B is matched min(x, y) times, because the walk pairs copies one by one until one side runs out.

## Approach
i = j = 0. While both are in range: A[i] < B[j] → i += 1; A[i] > B[j] → j += 1; equal → record it and move **both** pointers by one.

For A = 1 2 2 3 and B = 2 2 2: the two 2s of A pair with two of B's 2s; print 2 then 2 2.

## Why it works
The smaller value has no partner left (as in the distinct version). On a match, pairing the current copies and moving on leaves x − 1 and y − 1 copies, so by induction the value is matched min(x, y) times. Output is in order because both arrays are.

## Complexity
O(n + m) time, O(1) extra memory besides the output.

## Pitfalls
- Moving only one pointer on a match counts the same copy twice.
- When k = 0, print only the 0 line.
