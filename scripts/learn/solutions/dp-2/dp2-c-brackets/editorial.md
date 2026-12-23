## Intuition
Look at the first bracket of the piece `s[i..j)`. Either it gets an inserted partner (cost 1, and the rest is a smaller piece), or it is an opening bracket matched with some closing bracket `s[k]` of the right kind already in the piece. Then the part between them must be balanced on its own, and so must the part after `s[k]`.

## Approach
`D[i][i] = 0` (empty piece). For i going down and j going up:
`D[i][j] = 1 + D[i + 1][j]`, and if `s[i]` opens, for every k in (i, j) where `s[k]` closes it:
`D[i][j] = min(D[i][j], D[i + 1][k] + D[k + 1][j])`.
Print `D[0][n]`.

"([)]": match ( with ), insert a partner for [ inside, and one for ] after: 2.

## Why it works
In the final balanced string, the first bracket of the piece is either a new partner's match or matched with an original bracket k. Brackets nest, so nothing inside the pair can match anything outside it: the inside and the outside are independent problems.

## Complexity
$O(n^3)$ time, $O(n^2)$ memory, with n ≤ 100.

## Pitfalls
- Counting unmatched brackets with a stack is right for one kind of bracket, not for two: in "([)]" the ) meets [ on top of the stack, and no simple rule says which one to repair.
- Only an opening bracket can be matched forward, and only with its own kind.
