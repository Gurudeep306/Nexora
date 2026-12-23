## Intuition
Same prefixes as word break, but now we count. Every cutting of the first j letters ends with one particular word, and the cuttings that end with word w are exactly the cuttings of the prefix before it. Different last words give different cuttings, so add them up.

## Approach
`ways[0] = 1`. For j = 1 … n: `ways[j] = Σ ways[j − |w|]` over words w that end at j. Take the remainder each time; print `ways[n]`.

catsanddog: ways[3] = 1 (cat), ways[4] = 1 (cats), ways[7] = 2 (cat sand, cats and), ways[10] = 2.

## Why it works
Each cutting of a prefix is counted once: under its own last word, through the cutting of the prefix before that word. Since the dictionary words are different, two words ending at j have different lengths, so they never describe the same cutting.

## Complexity
$O(n \cdot L)$ substring lookups (L ≤ 20 lengths), $O(n)$ memory.

## Pitfalls
- "aaaa…" with a, aa, …: the counts grow like Fibonacci numbers, so take the remainder at every addition.
- Don't stop at the first word that fits, as the yes/no version may.
