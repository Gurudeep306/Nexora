## Intuition
Count the palindromic subsequences of `s[i..j]` by what happens at the two ends. Those that avoid s[i] plus those that avoid s[j] counts the ones avoiding both twice, so subtract them once (inclusion and exclusion). If the ends are equal, there are also the ones that use **both** ends: each palindrome inside, wrapped in the pair, plus the pair alone.

## Approach
`C[i][i] = 1`, and an empty range counts 0. For i going down and j going up:

`C[i][j] = C[i + 1][j] + C[i][j − 1] − C[i + 1][j − 1] + (s[i] = s[j] ? C[i + 1][j − 1] + 1 : 0)`

all modulo M (add M before taking the remainder, because of the subtraction). Two rows are enough.

"aab": a, a, b, aa: 4.

## Why it works
Split the subsequences of `s[i..j]` by whether they use position i and position j. "Not i" is `C[i + 1][j]`, "not j" is `C[i][j − 1]`, and their overlap "neither" is `C[i + 1][j − 1]`. A palindrome that uses both ends needs `s[i] = s[j]`, and then it is that pair around any palindrome strictly inside, or around nothing.

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- The subtraction can make the value negative in modular arithmetic: add M.
- When the ends match, the pair alone ("+1") is a palindrome too.
