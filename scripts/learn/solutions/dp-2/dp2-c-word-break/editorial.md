## Intuition
If s can be cut into words, the last word ends at the end of s and starts somewhere. Before it lies a shorter prefix that must itself be cuttable. So one yes/no answer per prefix is enough: `can[j]` says whether the first j letters split into words.

## Approach
`can[0] = T`. For j = 1 … n: `can[j] = T` if some word w ends at j (that is, `s[j − |w| .. j − 1] = w`) and `can[j − |w|]` is T. Print YES if `can[n]`.

catsandog with cat cats and sand dog og: can[3] (cat), can[4] (cats), can[7] (cats and), can[9] (… og): YES.

## Why it works
Every cutting has a last word, and removing it leaves a cutting of a shorter prefix; adding a word to a cuttable prefix gives a longer cuttable prefix. So `can[j]` is exactly "some last word works", and prefixes are filled shortest first.

## Complexity
$O(n \cdot k \cdot L)$ with direct comparisons, or $O(n \cdot L)$ substring lookups in a hash set over the different word lengths (L ≤ 20).

## Pitfalls
- Greedy "longest word first" fails: with a, aa, aab on "aaab" it takes aa, a, and is stuck on b.
- Plain recursion without remembering prefixes is exponential on "aaaa…ab".
