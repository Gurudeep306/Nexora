## Intuition
Reversing a word swaps its first and last letters, then reverses everything between them. The middle is the same problem, two letters shorter.

## Approach
`rev(i, j)`: if i ≥ j, stop (zero or one letter is its own reverse). Otherwise swap s[i] and s[j] and call `rev(i + 1, j − 1)`. Start with `rev(0, n − 1)`.

## Why it works
After the swap the two ends are final; the inner call, trusted to be right, finishes the rest.

## Complexity
Time $O(n)$, stack depth $n/2$.

## Pitfalls
- Building a new string at every call (`rev(s[1:-1])`) copies the word each time: $O(n^2)$. Pass indices instead.
- In Java, Python and JavaScript strings cannot change: reverse a character array (or list).
