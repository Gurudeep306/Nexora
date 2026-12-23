## Intuition
In a circle, the answer for an element near the end may be near the start. Walk the array **twice**: the second lap lets late elements see the early ones. Only push during the first lap, so each element is answered at most once.

## Approach
Loop `k` from 0 to `2n − 1` with `i = k mod n`. Pop and answer every waiting index whose value is smaller than `a[i]`. Push `i` only when `k < n`.

## Why it works
After the first lap, every element still waiting needs a greater value further around the circle, which must lie among the first elements again; the second lap shows them in circular order. An element that is the maximum is never answered and keeps −1.

## Complexity
$O(n)$: $2n$ steps, at most $n$ pushes and $n$ pops.

## Pitfalls
- Pushing in the second lap too: harmless for the answer but doubles the stack.
- Copying the array to length $2n$ works but wastes memory; `k mod n` does the same.
