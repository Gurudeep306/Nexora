## Intuition
Read a balanced string left to right: you may open a bracket while fewer than n are open, and close one while more brackets are open than closed. Any string built by these two rules is balanced, and every balanced string can be built this way.

## Approach
`go(cur, open, close)`: if the length is 2n, print. Otherwise, if open < n, `go(cur + "(", open + 1, close)`; then, if close < open, `go(cur + ")", open, close + 1)`. Trying `(` first gives dictionary order.

## Why it works
A prefix stays valid exactly when no prefix has more `)` than `(`, which is the close < open rule; the open < n rule keeps the total at n pairs. So the leaves are exactly the balanced strings.

## Complexity
The count is the Catalan number C₉ = 4862 for n = 9; each line has 2n characters, and no branch ever dies, so the work is proportional to the output.

## Pitfalls
- Building all 2²ⁿ strings and filtering is far slower; prune while building.
