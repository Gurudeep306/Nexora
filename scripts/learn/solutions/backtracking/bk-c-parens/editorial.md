## Intuition
Build the string left to right. An opening bracket is allowed while fewer than n have been used; a closing bracket is allowed only while it has something to close (closed < opened). Those two rules never build a prefix that cannot be finished.

## Approach
`go(open, close)`: if the length is 2n, save the string. If `open < n`, append `(` and recurse. If `close < open`, append `)` and recurse. Trying `(` first gives dictionary order.

## Why it works
A string is balanced exactly when every prefix has at least as many `(` as `)` and the totals are equal. The rules keep the first property at every step and the length limit with `open ≤ n` forces the second, so every leaf is balanced; any balanced string satisfies the rules at every prefix, so it is reached.

## Complexity
The number of answers is the Catalan number $C_n$ (4862 for n = 9). Every node lies on a path to an answer, so the time is $O(C_n \cdot n)$.

## Pitfalls
- The condition for `)` is `close < open`, not `close < n`.
