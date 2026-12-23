## Intuition
Walk the happy strings in dictionary order with backtracking (letters a, b, c, skipping a letter equal to the previous one) and stop at the k-th leaf. There are only $3 \cdot 2^{n-1} \le 1536$ of them.

## Approach
`go(len)`: at full length, increase a counter; if it reaches k, keep this string and stop. Otherwise try a, b, c in order, skipping the letter equal to `path[len − 1]`. A global flag stops the search once found. If the counter never reaches k, print −1.

## Why it works
Trying letters in increasing order lists leaves in dictionary order, and the skip rule produces exactly the happy strings. So the k-th leaf visited is the k-th happy string.

## Complexity
$O(\min(k, 3 \cdot 2^{n-1}) \cdot n)$ time, $O(n)$ space.

## Pitfalls
- k can exceed the number of happy strings: print −1.
- A faster method skips whole subtrees: each subtree below depth d holds $2^{n-d-1}$ strings, so the answer can be built letter by letter in $O(n)$.
