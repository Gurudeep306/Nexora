## Intuition
Same walk as the yes/no version, but now you must **show** each path, so keep the current path in a list: push a value on the way down, pop it on the way back up (backtracking). Whenever a leaf finishes with nothing left over, copy the list out.

## Approach
`walk(x, rest)`:
1. Push `val[x]`; `rest -= val[x]`.
2. If x is a leaf and `rest == 0`, save a copy of the path.
3. Recurse into the left child, then the right child (that gives leaves left to right).
4. Pop `val[x]`.

Print the number of saved paths, then the paths.

## Why it works
The list always holds the root-to-x path, because every push is matched by a pop when the call returns. Visiting the left subtree before the right meets leaves in left-to-right order.

## Complexity
O(n · h) time in the worst case (copying a path of length h for each matching leaf), O(h) extra memory besides the output. With h ≤ 30 here that is small.

## Pitfalls
- Saving a reference to the path list instead of a copy: later pops would empty it.
- Forgetting to pop: the path grows forever and later paths come out wrong.
