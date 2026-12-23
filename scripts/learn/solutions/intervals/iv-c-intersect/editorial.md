## Intuition
This is merging two sorted lists, but for time. Look only at the front interval of each list: their common part is easy, and the one that ends first can be thrown away because nothing later can meet it.

## Approach
Keep i in A and j in B. The overlap of A[i] and B[j] is [max of the starts, min of the ends]; if its start ≤ its end, print it. Then move i if A[i] ends before B[j], otherwise move j. Stop when one list runs out.

For A = [0, 2], [5, 10] and B = [1, 5], [8, 12]: [0, 2] and [1, 5] give [1, 2]; A moves. [5, 10] and [1, 5] give [5, 5]; B moves. [5, 10] and [8, 12] give [8, 10].

## Why it works
Say A[i] ends first, at x. Every later interval of B starts after B[j] ends, which is at or after x. So none of them meets A[i], and dropping it loses nothing. The same holds the other way. Every pair that meets is therefore looked at, and each common part is printed once, in order.

## Complexity
O(n + m) time; each step moves one pointer.

## Pitfalls
- Both ends count: [1, 3] and [3, 6] share the point 3, so print [3, 3].
- On equal ends either pointer may move; moving j is fine because nothing in B after j can meet A[i] either.
- Print 0 when there is no common time.
