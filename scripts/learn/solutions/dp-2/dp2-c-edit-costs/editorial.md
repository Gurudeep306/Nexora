## Intuition
The plain edit distance never cared that every edit cost 1: the last-letter argument works for any prices. Only the borders and the three "+1"s change.

## Approach
`D[i][0] = i · D`, `D[0][j] = j · I`. Then
- `a[i] = b[j]`: `D[i][j] = D[i − 1][j − 1]`;
- otherwise: `min(D[i − 1][j] + D, D[i][j − 1] + I, D[i − 1][j − 1] + R)`.

Two rows of 64-bit numbers.

With I = D = 1 and R = 5, abc → adc costs 2 (delete b, insert d), not 5: a replace is never forced.

## Why it works
The same four cases as before: the last letter of a is kept, deleted or replaced, or b's last letter is inserted. Each case pays its own price plus an optimal answer for shorter prefixes. A replace that costs more than D + I is simply never chosen.

## Complexity
$O(n \cdot m)$ time, $O(m)$ memory.

## Pitfalls
- Keep the match case free and use only the diagonal there; a matching letter never needs paying for.
- The borders multiply the right price: turning a into the empty string is all deletes.
