## Intuition
A map from word to count does the counting; then the words must come out in dictionary order. A sorted map (C++ `map`, Java `TreeMap`) gives both at once; with a hash map, sort the keys at the end.

## Approach
For each word, `count[w] += 1`. Then print every key in sorted order with its count. `to be or not to be` → `be 2`, `not 1`, `or 1`, `to 2`.

## Why it works
Each word adds exactly 1 to its own key, so after all n words each key holds how often it appeared.

## Complexity
$O(n \log n)$ with a sorted map or with sorting the keys; words are at most 10 letters, so comparisons are cheap.

## Pitfalls
- Dictionary order compares letter by letter: `a` < `ab` < `b` < `ba`.
- In C there is no map: sort the words with `strcmp`, then count runs of equal words.
