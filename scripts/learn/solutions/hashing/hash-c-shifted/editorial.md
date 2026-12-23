## Intuition
Shifting changes every letter by the same amount, so the **gaps** between neighbouring letters (mod 26) never change. Simplest key: shift the word so it starts with 'a'. "bcd" → "abc", "xyz" → "abc", "az" → "az", "ba" → "az".

## Approach
1. key(w) = w shifted back by (w[0] − 'a'), with wrap-around.
2. Group words by key in a map.
3. Sort each group, sort the groups word by word, print the count and the groups.

## Why it works
If v is w shifted by d, both shift back to the same word starting with 'a'. Conversely, two words with the same key are each a shift of that key, so of each other.

## Complexity
O(n · L) for the keys plus the output sorting.

## Pitfalls
- Wrap-around: compute (c − d + 26) mod 26, never a negative letter.
- Words of different lengths can never be in one group (the keys have different lengths).
